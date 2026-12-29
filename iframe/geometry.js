// All coordinates/lengths are in mil. DOM-free so the shipped code is testable.
const TraceChecks = (() => {
    'use strict';
    const EPS = 1e-7;
    const length = a => a.arcLength ?? Math.hypot(a.x2-a.x1, a.y2-a.y1);
    const total = list => list.reduce((v,s)=>v+length(s),0);
    const point = (a,t) => ({ x:a.x1+t*(a.x2-a.x1), y:a.y1+t*(a.y2-a.y1) });

    // A run is a linear gap distribution, not one observation per CAD primitive.
    function quantile(runs) {
        if (!runs.length) return null;
        let low=Infinity, high=-Infinity, weight=0;
        for(const r of runs){
            low=Math.min(low,r.min); high=Math.max(high,r.max); weight+=r.length;
        }
        if(!(weight>0)) return null;
        for(let i=0;i<48;i++){
            const x=(low+high)/2;
            let mass=0;
            for(const r of runs){
                if(x>=r.max) mass+=r.length;
                else if(x>r.min) mass+=r.length*(x-r.min)/(r.max-r.min);
            }
            if(mass+1e-12*weight>=weight/2) high=x; else low=x;
        }
        return Math.round(high*1e8)/1e8;
    }
    function width(segs){
        return quantile(segs.filter(s=>s.width>0).map(s=>({min:s.width,max:s.width,length:length(s)})));
    }

    // Intersect projected extents. Split at centre-line crossings; evaluate both
    // ends so neck-downs do not disappear at the midpoint of a tapered pair.
    function candidates(a,others){
        const l=length(a), runs=[];
        if(a.arcLength || l<EPS) return runs;
        const ux=(a.x2-a.x1)/l, uy=(a.y2-a.y1)/l;
        for(const b of others){
            if(a.layer!==b.layer || b.arcLength) continue;
            const v=length(b);
            if(v<EPS) continue;
            const vx=(b.x2-b.x1)/v, vy=(b.y2-b.y1)/v;
            const m=uy*vx-ux*vy;
            if(Math.abs(m)>Math.sin(Math.PI/12)) continue;
            const t1=(b.x1-a.x1)*ux+(b.y1-a.y1)*uy, t2=(b.x2-a.x1)*ux+(b.y2-a.y1)*uy;
            const lo=Math.max(0,Math.min(t1,t2)), hi=Math.min(l,Math.max(t1,t2));
            if(hi-lo<EPS) continue;
            const q=(a.y1-b.y1)*vx-(a.x1-b.x1)*vy, offset=(a.width+b.width)/2;
            const root=-q/m;
            const cuts=root>lo && root<hi?[lo,root,hi]:[lo,hi];
            for(let k=1;k<cuts.length;k++){
                const x=cuts[k-1],y=cuts[k], sign=m*(x+y)/2+q<0?-1:1;
                runs.push({lo:x,hi:y,m:sign*m,b:sign*q-offset});
            }
        }
        return runs;
    }

    // Piecewise lower envelope of possible mates. Each projected interval is
    // counted once even at bends and where several parallel tracks overlap.
    function measureSide(segs,others,cap){
        const out=[];
        let covered=0,far=0;
        for(const a of segs){
            const list=candidates(a,others).sort((a,b)=>a.lo-b.lo);
            const cuts=new Set();
            for(let i=0;i<list.length;i++){
                const r=list[i];
                cuts.add(r.lo); cuts.add(r.hi);
                const hit=(cap-r.b)/r.m;
                if(hit>r.lo && hit<r.hi) cuts.add(hit);
                for(let j=i+1;j<list.length && list[j].lo<r.hi;j++){
                    const s=list[j], cross=(s.b-r.b)/(r.m-s.m);
                    if(cross>s.lo && cross<Math.min(r.hi,s.hi)) cuts.add(cross);
                }
            }
            const positions=[...cuts].sort((x,y)=>x-y);
            let active=[],j=0;
            for(let i=1;i<positions.length;i++){
                const x=positions[i-1],y=positions[i],mid=(x+y)/2;
                while(j<list.length && list[j].lo<=x) active.push(list[j++]);
                active=active.filter(r=>r.hi>x);
                if(!active.length || y-x<EPS) continue;
                const r=active.reduce((p,q)=>p.m*mid+p.b<=q.m*mid+q.b?p:q);
                if(r.m*mid+r.b>cap+EPS){far+=y-x;continue;}
                const first=r.m*x+r.b,last=r.m*y+r.b;
                covered+=y-x;
                out.push({layer:a.layer,start:point(a,x/length(a)),end:point(a,y/length(a)),
                    length:y-x,min:Math.min(first,last),max:Math.max(first,last),first,last,width:a.width});
            }
        }
        return {out,covered,far,fraction:Math.min(1,covered/(total(segs)||1))};
    }
    function spacing(p,n,ruleGap){
        const cap=Math.max(ruleGap*4,20);
        const a=measureSide(p,n,cap), b=measureSide(n,p,cap);
        const runs=a.out.concat(b.out);
        let narrow=null,wide=null;
        for(const r of runs){
            if(!narrow || r.min<narrow.min) narrow=r;
            if(!wide || r.max>wide.max) wide=r;
        }
        return {min:narrow?.min??null,max:wide?.max??null,typ:quantile(runs),count:runs.length,
            coverage:Math.min(a.fraction,b.fraction),coveredP:a.covered,coveredN:b.covered,
            distantMil:Math.max(a.far,b.far),cap,narrow,wide};
    }
    function pointDist(p,s){
        const dx=s.x2-s.x1,dy=s.y2-s.y1;
        const t=Math.min(1,Math.max(0,((p.x1-s.x1)*dx+(p.y1-s.y1)*dy)/(dx*dx+dy*dy||1)));
        return Math.hypot(s.x1+t*dx-p.x1,s.y1+t*dy-p.y1);
    }
    function touches(a,b){
        if(a.layer!==b.layer && a.layer!==12 && b.layer!==12) return false;
        const cross=(p,q,x,y)=>(p.x2-p.x1)*(y-p.y1)-(p.y2-p.y1)*(x-p.x1);
        const straddles=(p,q)=>cross(p,q,q.x1,q.y1)*cross(p,q,q.x2,q.y2)<0;
        if(straddles(a,b)&&straddles(b,a)) return true;
        const end=s=>({x1:s.x2,y1:s.y2});
        return Math.min(pointDist(a,b),pointDist(b,a),pointDist(end(a),b),pointDist(end(b),a))<=(a.width+b.width)/2+EPS;
    }
    // Union of same-net copper. Never bridge an arc with a fictional chord.
    // Use the inscribed circle for simple pads; irregular lands need native DRC.
    function topology(segs,anchors=[],rats=[]){
        const objects=[],parent=[];
        function add(a){
            const id=objects.length;parent.push(id);
            objects.push({...a,id,left:Math.min(a.x1,a.x2)-a.width/2,right:Math.max(a.x1,a.x2)+a.width/2});
            return id;
        }
        function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}
        function join(i,j){parent[root(i)]=root(j);}
        for(const a of segs){
            if(a.arcLength) join(add({...a,x2:a.x1,y2:a.y1}),add({...a,x1:a.x2,y1:a.y2}));
            else add(a);
        }
        for(const a of anchors) add({layer:a.layer,x1:a.x,y1:a.y,x2:a.x,y2:a.y,width:a.diameter});
        objects.sort((a,b)=>a.left-b.left);
        for(let i=0;i<objects.length;i++){
            const a=objects[i];
            for(let j=i+1;j<objects.length && objects[j].left<=a.right+EPS;j++){
                if(touches(a,objects[j]))join(a.id,objects[j].id);
            }
        }
        const roots=new Map();
        for(const a of objects) if(!roots.has(root(a.id))) roots.set(root(a.id),point(a,0));
        return {components:roots.size,anchors:anchors.length,ratlines:rats.length,
            example:rats[0]?.start || [...roots.values()][1] || null};
    }
    function overlap(p,n){
        return p.some(a=>!a.arcLength && n.some(b=>!b.arcLength && a.layer===b.layer && touches(a,b)));
    }
    return {length,width,spacing,topology,overlap};
})();

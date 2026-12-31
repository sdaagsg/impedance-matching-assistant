// A single cross section for measured values, the trial dialog and inverse calculations.
// Input geometry in mil. Cache numerical solves across duplicate pairs and rescans.
const Section=(()=>{
    const cache=new Map();
    function numerical(args){
        const key=args.join('/');
        if(cache.has(key))return cache.get(key);
        const fine=Field.solve(args,1),coarse=Field.solve(args,.75);
        const value=fine+(fine-coarse)*9/7; // second-order Richardson estimate
        if(!Number.isFinite(value)||value<=0)return null;
        if(cache.size>=1500)cache.delete(cache.keys().next().value);
        cache.set(key,value);
        return value;
    }
    function create(p){
        const inner=p.model==='stripline',h=inner?p.h1Mil:p.hMil,e=inner?p.er1:p.er;
        const ref=inner?Math.min(h,p.h2Mil):h;
        if(p.stackMissing||![ref,h,e,p.tMil].every(Number.isFinite)||ref<=0||e<=1||p.tMil<=0||
            (inner&&!(Number.isFinite(p.h2Mil)&&Number.isFinite(p.er2)&&p.er2>1)))return null;
        const mm=h*.0254,t=p.tMil*.0254;
        // Blend over a 0.1 mm transition band to avoid a jump at a hard cutoff.
        const blend=Math.min(1,Math.max(0,(mm-.25)/.10));
        // Thin outer dielectric with relatively thick copper: empirical microstrip
        // under-estimates coupling and ground proximity. Use the 2D solver for the
        // default value in this regime (e.g. OSH Park 6-layer 4.36 mil / 1.8 mil).
        const thinOuter2d=!inner && p.tMil>=1.5 && p.tMil/h>=.30 && mm>=.04 && mm<=.25+1e-9;
        if(thinOuter2d){
            const maxGap=30,limit=80;
            return {grid:true,label:'外层 · 二维估算（薄介质/厚铜）',w:[3,limit],s:[3,maxGap],
                z(w,s){
                    if(![w,s].every(Number.isFinite)||w<3||w>limit||s<3||s>maxGap+1e-9)return null;
                    return numerical([mm,e,Math.max(.0254,t),w,s]);
                },
                fine(w,s){return this.z(w,s);}};
        }
        if(inner||mm>.25+1e-9&&t>=.0254-1e-9){
            if(mm>2||ref*.0254<.04||t>.08||e>10||t<(inner ? .009 : .0254)-1e-9||
                (inner&&(p.h2Mil*.0254>2||p.er2>10)))return null;
            const reverse=inner&&(p.h2Mil<h||(p.h2Mil===h&&p.er2<e));
            const hybrid=!inner&&blend<1-1e-9;
            const limit=inner?30:hybrid?2*h:80;
            const maxGap=hybrid?Math.min(30,2.5*h):30;
            return {grid:true,label:inner?'内层 · 二维估算':hybrid?'外层 · 混合估算':'外层 · 二维估算',
                w:[3,limit],s:[3,maxGap],
                z(w,s){
                    if(![w,s].every(Number.isFinite)||w<3||w>limit||s<3||s>maxGap+1e-9)return null;
                    if(!inner){
                        const z=numerical([mm,e,Math.max(.0254,t),w,s]);
                        if(!hybrid||z==null)return z;
                        const approx=zDiff(h,w,s,p.tMil,e,p.model);
                        return approx==null?null:approx*(1-blend)+z*blend;
                    }
                    return numerical(reverse?[p.h2Mil*.0254,p.er2,t,w,s,mm,e]:[mm,e,t,w,s,p.h2Mil*.0254,p.er2]);
                },
                fine(w,s){return this.z(w,s);}};
        }
        if(mm>=.35||mm<.02||t<.005||t>.2||e>10)return null;
        return {grid:false,label:'外层 · 微带近似',w:[Math.max(1,.1*ref),Math.min(80,2*ref)],s:[.2*ref,2.5*ref],
            z(w,s){
                if(![w,s].every(Number.isFinite)||!inRange(w,s,h,p.model))return null;
                return zDiff(h,w,s,p.tMil,e,p.model);
            },
            fine(w,s){
                if(![w,s].every(Number.isFinite)||mm<.04||t>.08||e>10)return null;
                return numerical([mm,e,Math.max(.0254,t),w,s]);
            }};
    }
    // Search on the actual manufacturing lattice. Compare estimated impedance on
    // either side of the root, including step sizes that cannot land on a boundary.
    function inverse(m,target,gap,step=.01){
        if(!m||![target,gap,step].every(x=>Number.isFinite(x)&&x>0)||step<.0001)return null;
        const [min,max]=m.w;
        const top=m.z(min,gap),bottom=m.z(max,gap);
        if(min>=max||top==null||bottom==null||target>top+1e-8||target<bottom-1e-8)return null;
        let lo=Math.ceil(min/step-1e-9),hi=Math.floor(max/step+1e-9);
        if(lo>hi)return null;
        const width=n=>Number((n*step).toFixed(8));
        while(hi-lo>1){
            const mid=Math.floor((lo+hi)/2),z=m.z(width(mid),gap);
            if(z==null)return null;
            if(z>target)lo=mid;else hi=mid;
        }
        const rows=[width(lo),width(hi)].map(w=>({w,z:m.z(w,gap),gap,clamped:false})).filter(r=>r.z!=null);
        return rows.sort((a,b)=>Math.abs(a.z-target)-Math.abs(b.z-target))[0]||null;
    }
    return {create,inverse};
})();

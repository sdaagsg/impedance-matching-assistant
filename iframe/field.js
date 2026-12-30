// Electrostatic odd-mode approximation. Distance in mm, trace width and edge gap in mil.
// Rectangular copper with continuous planes. Outer mask 1 mil on substrate, 0.6 mil on copper.
const Field=(()=>{
function axis(points,fine){
    // Fixed grading for each region maintains continuity as the dimension changes.
    const out=[points[0]];
    for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],d=b-a;
        if(!d)continue;
        const left=i===1,right=i===points.length-1;
        const n=Math.round((left?12:right?16:points.length===6?4:8)*fine);
        if(left||right){
            for(let j=1;j<=n;j++)out.push(left?b-d*(1-j/n)**3:a+d*(j/n)**3);
        }else{
            for(let j=1;j<=n;j++)out.push(a+.5*d*(j/n)**2.5);
            for(let j=n-1;j>=0;j--)out.push(b-.5*d*(j/n)**2.5);
        }
    }
    return out;
}
function solve([h,e,t,width,gap,h2,e2],fine=1.5,span=8){
    const a=gap*.0254/2,b=a+width*.0254,far=span*Math.max(h,h2||0,b);
    const x=axis([0,a,b,b+far],fine),y=axis(h2?[-h2,0,t,t+h]:[-h,0,.0254,t,t+.01524,t+far],fine);
    // Short dimension as matrix bandwidth. Dirichlet nodes eliminated via RHS.
    const nx=x.length,ny=y.length,N=nx*ny,k=Math.min(nx,ny),B=k+1;
    const idx=nx<ny?(i,j)=>i+j*nx:(i,j)=>i*ny+j;
    const fixed=new Int8Array(N);
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        if(i===0||j===0||(h2&&j===ny-1))fixed[idx(i,j)]=-1;
        else if(x[i]>=a-1e-10&&x[i]<=b+1e-10&&y[j]>=-1e-10&&y[j]<=t+1e-10)fixed[idx(i,j)]=1;
    }
    const A=new Float64Array(N*B);
    function capacitance(air){
        A.fill(0);
        const rhs=new Float64Array(N);
        let energy=0;
        function edge(i,j,g){
            if(fixed[i]===1&&fixed[j]!==1){energy+=g;if(!fixed[j])rhs[j]+=g}
            if(fixed[j]===1&&fixed[i]!==1){energy+=g;if(!fixed[i])rhs[i]+=g}
            if(!fixed[i])A[i*B]+=g;
            if(!fixed[j])A[j*B]+=g;
            if(!fixed[i]&&!fixed[j])A[i*B+j-i]-=g;
        }
        for(let i=1;i<nx;i++)for(let j=1;j<ny;j++){
            const dx=x[i]-x[i-1],dy=y[j]-y[j-1],u=x[i]-dx/2,v=y[j]-dy/2;
            const mask=u>a&&u<b?t+.01524:.0254;
            const eps=air?1:h2?(v<t/2?e2:e):(v<0?e:v<mask?3.8:1);
            const gx=.5*eps*dy/dx,gy=.5*eps*dx/dy;
            const p=idx(i-1,j-1),q=idx(i,j-1),r=idx(i-1,j),d=idx(i,j);
            edge(p,q,gx);edge(r,d,gx);edge(p,r,gy);edge(q,d,gy);
        }
        // Banded symmetric elimination. Schur complement gives charge at 1 V.
        for(let i=0;i<N;i++){
            if(fixed[i])continue;
            const base=i*B,inv=1/A[base],n=Math.min(k,N-i-1);
            energy-=rhs[i]*rhs[i]*inv;
            for(let j=1;j<=n;j++){
                const f=A[base+j]*inv;
                if(f===0)continue;
                rhs[i+j]-=f*rhs[i];
                const r=base+j*k;
                for(let l=j;l<=n;l++)A[r+l]-=f*A[base+l];
            }
        }
        if(!(energy>0))throw Error('invalid capacitance');
        return 8.8541878128e-12*energy;
    }
    return 2/(299792458*Math.sqrt(capacitance(false)*capacitance(true)));
}

return {solve};
})();

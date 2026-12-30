// Test the actual extension model against the archived calculator rows and finer meshes.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const stack=JSON.parse(read('data/jlc_stackups.json'));
const api=vm.runInNewContext(['impedance','field','section-model'].map(n=>read('iframe/'+n+'.js')).join('\n')+';({Section,Field,zDiff})');
const {Section,Field,zDiff}=api;
const mil=x=>x/.0254;
const model=([h,e,t,w,s,h2,e2])=>Section.create({model:h2?'stripline':'microstrip',tMil:mil(t),
    hMil:mil(h),er:e,h1Mil:mil(h),h2Mil:mil(h2),er1:e,er2:e2});
function stats(name,rows){
    const mean=rows.reduce((a,b)=>a+b,0)/rows.length,max=Math.max(...rows);
    console.log(name,rows.length,'MAPE',mean.toFixed(3),'max',max.toFixed(3));
    return max;
}
const official=[],widthErrors=[];
for(const r of JSON.parse(read('data/official_samples.json'))){
    const st=stack.find(x=>x.name===r.stackup);
    assert.equal(st.layerCount,4);
    const m=model([st.h1Mm,st.er1,st.copperOuterMm]),z=m.z(r.wMil,r.sMil);
    if(z==null){console.log('outside',r.stackup,r.wMil,r.sMil,m.w,m.s);continue}
    const inv=Section.inverse(m,r.officialZ,r.sMil);
    if(inv)widthErrors.push(Math.abs(inv.w-r.wMil));
    official.push(100*Math.abs(z/r.officialZ-1));
}
console.log('width delta (mil)',widthErrors.length,widthErrors.reduce((a,b)=>a+b,0)/widthErrors.length,Math.max(...widthErrors));
assert(stats('four-layer outer vs archived JLC',official)<3.14);
assert(official.reduce((a,b)=>a+b,0)/official.length<1);
assert(Math.max(...widthErrors)<.64);
for(const h of [.25,.35]){
    const before=model([h-1e-6,4.2,.035]).z(8,6);
    const after=model([h+1e-6,4.2,.035]).z(8,6);
    assert(Math.abs(before-after)<.01);
}
assert.equal(official.length,21);assert.equal(widthErrors.length,21);
const two=[1.53,4.2,.035,6,6];
const m=model(two);
console.log('2L',m.z(6,6),Section.inverse(m,90,6,.1),Section.inverse(m,90,6,.01));
assert.equal(Section.inverse(m,1,6),null);
assert.equal(Section.inverse(m,90,2),null);
assert.equal(Section.inverse(m,m.z(3,6),6).w,3);
assert.equal(Section.inverse(m,m.z(80,6),6).w,80);
assert.equal(Section.inverse(m,90,6,0),null);
assert.equal(Section.create({stackMissing:true}),null);
const inner=stack.filter(x=>x.layerCount===4).map(a=>[a.h1Mm,a.er1,a.copperInnerMm,6,6,a.h2Mm,a.er2]);
for(const a of [two,...inner]){
    const [h,e,t,w,s,h2,e2]=a,section=model(a);
    let previous=Infinity;
    for(const width of [3,4,6,8,12,18,30]){
        const z=section.z(width,s);
        assert(z>0&&z<previous);
        previous=z;
    }
    if(h2)assert.equal(section.z(w,s),model([h2,e2,t,w,s,h,e]).z(w,s));
}
const groups=[
    [two,[.73,3.8,.035,3,3],[1.13,4.4,.035,10,8],[1.53,4.2,.035,16.2,6],[1.53,4.2,.035,50,15]],
    [inner[0],inner[1],inner[5],inner[13],inner[18]]];
for(const [i,group] of groups.entries()){
    const err=[];
    for(const a of group){
        const [h,e,t,w,s,h2,e2]=a;
        const fine=Field.solve(a,2,12),coarse=Field.solve(a,1.5,12),ref=fine+(fine-coarse)*9/7;
        const z=model(a).z(w,s);
        const old=zDiff(mil(h),w,s,mil(t),e,h2?'stripline':'microstrip',mil(h2),e2);
        err.push(Math.abs(z/ref-1)*100);
        console.log(i,h,w,s,'old',old?.toFixed(3),'runtime',z.toFixed(3),'ref',ref.toFixed(3));
    }
    assert(stats(i?'inner vs refined':'outer vs refined',err)<1);
}

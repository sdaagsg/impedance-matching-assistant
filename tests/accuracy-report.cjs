/* Run with node tests/accuracy-report.cjs [report.csv]. No external dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const stacks=JSON.parse(read('data/jlc_stackups.json'));
const rows=JSON.parse(read('data/official_samples.json'));
const api=vm.runInNewContext(['impedance','field','section-model'].map(n=>read('iframe/'+n+'.js')).join('\n')+';Section');
const result=rows.map(r=>{
  const st=stacks.find(s=>s.name===r.stackup);
  assert(st?.layerCount===4&&r.model==='diff_outer'&&r.officialZ>0);
  const h=st.h1Mm/.0254,er=st.er1;
  const m=api.create({model:'microstrip',tMil:st.copperOuterMm/.0254,hMil:h,h1Mil:h,er,er1:er});
  const z=m.z(r.wMil,r.sMil),inv=api.inverse(m,r.officialZ,r.sMil,.01);
  assert(z>0&&Number.isFinite(z)&&inv?.w>0,r.stackup);
  return {stack:r.stackup,layer:r.layer,target:r.target,w:r.wMil,s:r.sMil,ref:r.officialZ,z,
    ohms:z-r.officialZ,pct:100*(z/r.officialZ-1),width:inv.w,dw:inv.w-r.wMil};
});
assert.equal(result.length,21);
for(const key of ['pct','ohms','dw']){
  const ranked=[...result].sort((a,b)=>Math.abs(b[key])-Math.abs(a[key]));
  const mean=result.reduce((s,r)=>s+Math.abs(r[key]),0)/result.length;
  console.log(key,'mean abs',mean.toFixed(4),'max abs',Math.abs(ranked[0][key]).toFixed(4),ranked[0].stack);
}
console.log('within 2%',result.filter(r=>Math.abs(r.pct)<=2).length,'of',result.length);
console.log('targets',result.map(r=>r.target).join(','));
if(process.argv[2]){
  const header='叠层,信号层,标称目标Ω,原线宽mil,间距mil,存档计算器Ω,插件估算Ω,差值Ω,相对偏差%,按存档阻抗反推线宽mil,线宽差mil';
  const data=result.map(r=>Object.values(r).map(v=>typeof v==='number'?+v.toFixed(5):v).join(','));
  fs.writeFileSync(process.argv[2],'\ufeff'+[header,...data].join('\r\n')+'\r\n','utf8');
}

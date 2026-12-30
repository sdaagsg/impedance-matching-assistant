// Execute the actual extension JS with an in-memory DOM and mocked EDA APIs.
// No file writes and no running editor required.
const fs=require('fs'), path=require('path'), vm=require('vm'), assert=require('assert/strict');
const root=process.argv[2]||path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('iframe/index.html');
const ui={}, document={
    getElementById(id){
        return ui[id]??={value:'',style:{},events:{},classList:{toggle(){},add(){},remove(){}},
            showModal(){this.open=true},close(){this.open=false},addEventListener(t,fn){this.events[t]=fn},querySelectorAll(){return []}};
    },addEventListener(){},querySelectorAll(){return []}
};
const cases=[];
for(const dir of fs.readdirSync(path.join(__dirname,'cases')).sort()){
    const nets=[],lines=[];
    for(const row of fs.readFileSync(path.join(__dirname,'cases',dir,'pcb/main.epcb2'),'utf8').split(/\r?\n/)){
        if(!row.includes('||'))continue;
        const [a,b]=row.split('||'),meta=JSON.parse(a);
        if(meta.type==='NET')nets.push(JSON.parse(meta.id)[1]);
        if(meta.type==='LINE'){
            const v=JSON.parse(b.replace(/\|$/,'')), line={};
            for(const [k,key] of Object.entries({Net:'netName',Layer:'layerId',StartX:'startX',StartY:'startY',EndX:'endX',EndY:'endY',LineWidth:'width'}))
                line['getState_'+k]=()=>v[key];
            lines.push(line);
        }
    }
    cases.push({dir,nets,lines});
}
const context=vm.createContext({document,ui,window:{},assert,console,eda:{},cases,
    setTimeout:()=>{},clearTimeout:()=>{},navigator:{},Blob,URL});
for(const [,file] of html.matchAll(/<script src="([^"]+)"/g))
    vm.runInContext(read('iframe/'+file),context,{filename:file});
const code=html.split('<script>')[1].split('</script>')[0];
new vm.Script(code);
new vm.Script(read('dist/index.js'));
vm.runInContext(code.split('init();')[0]+fs.readFileSync(path.join(__dirname,'checks.js'),'utf8'),context)
.catch(e=>{console.error(e);process.exitCode=1});

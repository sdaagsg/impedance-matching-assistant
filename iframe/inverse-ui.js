// Read-only calculator. Opening it does not require a routed or selected pair.
const InverseUI=(()=>{
    const set=(id,value)=>{$(id).textContent=value};
    const mm=v=>Number((v*.0254).toFixed(4));
    function calculate(){
        for(const id of ['invWidth','invDiff','invZ','invRange','invMeta'])set(id,'');
        const layer=Number($('invLayer').value),lp=layerParams(layer);
        const inner=state.layerInfo?.get(layer)?.inner===true;
        const separate=missingStack(layer,lp);
        const m=Section.create({...lp,model:inner?'stripline':'microstrip',stackMissing:state.stackSrc!=='manual'&&lp.source==='手填'});
        if(state.stackSrc==='manual'&&state.unconfirmed)return set('invDiff','请先在左侧填写实际介质厚度，或选择两层、四层预设。');
        if(!m)return set('invDiff','请核对板层数、介质厚度和铜厚，或选择匹配的叠层。');
        const h=inner?mm(lp.h1Mil)+' / '+mm(lp.h2Mil):mm(lp.hMil);
        const er=inner?lp.er1+' / '+lp.er2:lp.er;
        set('invMeta',m.label+' · h '+h+' mm · εr '+er+' · 铜厚 '+mm(lp.tMil)+' mm');
        const target=Number($('invTarget').value),s=Number($('invGap').value),step=Number($('invStep').value);
        if(![s,target,step].every(x=>Number.isFinite(x)&&x>0))return set('invDiff','请填写正数目标阻抗和间距。');
        if(s<m.s[0]-1e-9||s>m.s[1]+1e-9)
            return set('invDiff','当前截面的间距范围为 '+Math.ceil(m.s[0]*100-1e-9)/100+'–'+Math.floor(m.s[1]*100+1e-9)/100+' mil。');
        const r=Section.inverse(m,target,s,step);
        if(!r){
            const lo=m.z(m.w[1],s),hi=m.z(m.w[0],s);
            return set('invDiff',lo!=null&&hi!=null?'当前线宽范围内约 '+lo.toFixed(1)+'–'+hi.toFixed(1)+' Ω。请调整间距、步进或叠层。':'无法反推，请核对截面参数。');
        }
        const p=state.selected;
        set('invWidth',num(r.w)+' mil  /  '+(r.w*.0254).toFixed(4)+' mm');
        const compare=!separate&&p&&p.layer===layer&&p.width>0&&!p.widthChange&&!p.mixed&&p.z!=null;
        const d=compare?r.w-p.width:0;
        set('invDiff',!compare?'每根线的试算宽度':Math.abs(d)<.005?'与当前线宽一致':
            '从 '+num(p.width)+' mil 起，每根线'+(d>0?'加宽 ':'收窄 ')+num(Math.abs(d))+' mil');
        set('invZ','回算 '+r.z.toFixed(2)+' Ω · 与目标相差 '+signed(r.z-target,2)+' Ω');
        const a=m.z(r.w+.2,s),b=m.z(r.w-.2,s);
        if(a!=null&&b!=null)set('invRange','仅改变线宽 ±0.2 mil，约 '+a.toFixed(1)+'–'+b.toFixed(1)+' Ω');
    }
    let timer;
    function open(){
        try{readParams()}catch(err){setStatus(err.message);return}
        const p=state.selected;
        const layers=state.stackSrc==='manual'?[[1,{layerNo:1}],[2,{layerNo:2}]]:[...state.layerInfo];
        $('invLayer').innerHTML=layers.map(([id,l])=>'<option value="'+Number(id)+'">L'+Number(l.layerNo)+(l.inner?' 内层':' 外层')+'</option>').join('');
        const selected=layers.some(([id])=>id===p?.layer);
        $('invLayer').value=String(selected?p.layer:layers[0]?.[0]);
        $('invTarget').value=p?.target||90;
        const independent=!selected||missingStack(p.layer,layerParams(p.layer));
        const measured=!independent&&p?.spacing?.typ>0&&!p.mixed&&p.spacing.coverage>=.8;
        $('invGap').value=measured?Number(p.spacing.typ.toFixed(6)):state.ruleGap;
        set('invContext',(p?p.name+' · ':'')+(independent?'独立试算 · ':'')+(measured?'带入实测间距':'带入规则间距')+' · '+(state.stackSrc==='jlc'?state.jlcName:state.stackSrc==='eda'?'EDA 叠层':$('preset').value==='2'?'双面板示例':'手填截面'));
        calculate();
        $('inverseDialog').showModal();
    }
    function bind(){
        $('inverseBtn').addEventListener('click',open);
        $('invClose').addEventListener('click',()=>$('inverseDialog').close());
        for(const id of ['invLayer','invTarget','invGap','invStep']){
            $(id).addEventListener('change',()=>{clearTimeout(timer);calculate()});
            if(id==='invTarget'||id==='invGap')$(id).addEventListener('input',()=>{
                clearTimeout(timer);
                for(const k of ['invWidth','invDiff','invZ','invRange'])set(k,'');
                timer=setTimeout(calculate,150);
            });
        }
    }
    return {bind};
})();

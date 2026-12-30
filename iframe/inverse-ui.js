// Local, read-only tuning. All geometry in mil. Use the scan model for every sample.
const InverseUI=(()=>{
    const set=(id,value)=>{$(id).textContent=value};
    const mm=v=>Number((v*.0254).toFixed(4));
    const round=v=>+v.toFixed(8);
    const modes=['modeW','modeS','modeBoth'];
    let mode=0,seq=0,base,timer,move;
    const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
    function clear(){
        clearTimeout(timer);seq++;move=null;
        $('invChart').hidden=true;
        for(const id of ['invWidth','invDiff','invZ','invRange','invMeta'])set(id,'');
    }
    // Impedance increases with gap. Negate the ordering for width search.
    function best(m,target,fixed,step,gap,span=Infinity){
        const [min,max]=gap?m.s:m.w;
        const val=x=>gap?m.z(fixed,x):m.z(x,fixed);
        let l=Math.ceil(min/step-1e-8),h=Math.floor(Math.min(max,(span-fixed)/2)/step+1e-8);
        if(l>h)return null;
        while(h-l>1){
            const i=Math.floor((l+h)/2),z=val(round(i*step));
            if(z==null)return null;
            if(gap?z<target:z>target)l=i;else h=i;
        }
        const a=[l,h].map(i=>round(i*step)).map(x=>({w:gap?fixed:x,s:gap?x:fixed,z:val(x)}))
            .filter(r=>r.z!=null).sort((a,b)=>Math.abs(a.z-target)-Math.abs(b.z-target));
        return a[0]||null;
    }
    async function combo(m,target,step,span,start,alive,pause){
        const low=Math.ceil(Math.max(3,m.s[0])/step-1e-8);
        const high=Math.floor(Math.min(m.s[1],span-2*Math.max(m.w[0],3))/step+1e-8);
        if(high<low)return null;
        const gaps=new Set([Math.max(low,Math.min(high,Math.round(start.s/step)))]);
        for(let i=0;i<=12;i++)gaps.add(Math.round(low+(high-low)*i/12));
        const rows=[],bounded={...m,w:[Math.max(3,m.w[0]),m.w[1]]};
        for(const i of gaps){
            if(!alive())return null;
            const r=best(bounded,target,round(i*step),step,false,span);
            if(r){
                r.err=Math.abs(r.z-target);
                r.edit=Math.abs(r.w-start.w)*2+Math.abs(r.s-start.s);
                rows.push(r);
            }
            if(m.grid&&pause)await pause();
        }
        // Within 0.5 ohm, prefer less geometric change; otherwise closest impedance.
        return rows.sort((a,b)=>Math.max(0,a.err-.5)-Math.max(0,b.err-.5)||a.edit-b.edit||a.err-b.err)[0]||null;
    }
    // Use a fixed scale throughout a drag so only the selected dimension changes.
    function tracks(w,s,scale){
        const width=w*scale,g=s*scale,left=72-g/2,right=72+g/2;
        $('invTracks').innerHTML='<svg viewBox="0 0 144 120" role="img" aria-label="双线俯视图，线宽 '+num(w)+' mil，边间距 '+num(s)+' mil">'+
            '<rect x="1" y="2" width="142" height="82" rx="9" fill="#e8f4f1"/>'+
            '<path stroke="#178475" stroke-width="'+width+'" d="M'+(left-width/2)+' 10v66 M'+(right+width/2)+' 10v66"/>'+
            '<path stroke="#164466" stroke-width="1.6" fill="none" d="M'+left+' 37v12m0 -6h'+g+'m0 -6v12"/>'+
            '<g text-anchor="middle" font-size="13" fill="#23546b"><text x="72" y="100">线宽 '+num(w)+' mil</text>'+
            '<text x="72" y="116">间距 '+num(s)+' mil</text></g></svg>';
    }
    async function chart(m,r,target,step,id,span){
        const gap=mode===1,center=gap?r.s:r.w;
        const val=x=>gap?m.z(r.w,x):m.z(x,r.s);
        const [min,max]=gap?m.s:m.w;
        const size=Math.ceil(Math.max(2,center*.35)/step);
        const lo=Math.max(Math.ceil((mode===2?Math.max(3,min):min)/step-1e-8),Math.round(center/step)-size);
        const hi=Math.min(Math.floor(Math.min(max,(span-r.s)/2)/step+1e-8),Math.round(center/step)+size);
        if(hi<=lo)return;
        const pts=[],n=Math.min(16,hi-lo);
        for(let k=0;k<=n;k++){
            if(id!==seq)return;
            const i=Math.round(lo+(hi-lo)*k/n),z=val(round(i*step));
            if(z==null)return;
            pts.push([i,z]);
            if(m.grid&&k%3===2)await tick();
        }
        if(id!==seq)return;
        const a=Math.min(target,...pts.map(p=>p[1])),b=Math.max(target,...pts.map(p=>p[1]));
        const X=i=>48+363*(i-lo)/(hi-lo),Y=z=>86-65*(z-a)/Math.max(.001,b-a);
        const path=pts.map(([i,z])=>X(i)+','+Y(z)).join(' ');
        const slide=$('invSlide');
        slide.min=lo;slide.max=hi;slide.step=1;slide.value=Math.round(center/step);
        move=()=>{
            const i=+slide.value,v=round(i*step),z=val(v);
            if(z==null)return;
            tracks(gap?r.w:v,gap?v:r.s,124/(gap?2*r.w+hi*step:2*hi*step+r.s));
            set('invLegend','拖动'+(gap?'间距':'线宽')+' '+num(v)+' mil　'+z.toFixed(2)+' Ω　差 '+signed(z-target,2)+' Ω');
            slide.setAttribute?.('aria-valuetext',num(v)+' mil，'+z.toFixed(2)+' Ω');
            $('invPlot').innerHTML='<svg viewBox="0 0 460 112" role="img" aria-label="蓝色为估算阻抗，绿色虚线为目标阻抗">'+
                '<g font-size="14" fill="#536880"><text x="3" y="24">'+b.toFixed(1)+'</text><text x="3" y="89">'+a.toFixed(1)+'</text>'+
                '<text x="48" y="108">'+num(lo*step)+' mil</text><text x="411" text-anchor="end" y="108">'+num(hi*step)+' mil</text></g>'+
                '<path d="M48 21H411 M48 86H411" stroke="#dbe6f0"/>'+
                '<path d="M48 '+Y(target)+'H411" stroke="#148565" stroke-dasharray="5 4"/>'+
                '<text x="417" y="'+(Y(target)+4)+'" fill="#14765e" font-size="14">目标</text>'+
                '<polyline points="'+path+'" stroke="#116eca" stroke-width="2.5" fill="none"/>'+
                '<circle cx="'+X(i)+'" cy="'+Y(z)+'" r="5" fill="#0868bf" stroke="white" stroke-width="2"/></svg>';
        };
        $('invChart').hidden=false;move();
    }
    async function calculate(){
        clear();
        const id=seq,layer=Number($('invLayer').value),lp=layerParams(layer);
        const inner=state.layerInfo?.get(layer)?.inner===true;
        const m=Section.create({...lp,model:inner?'stripline':'microstrip',stackMissing:state.stackSrc!=='manual'&&lp.source==='手填'});
        if(state.stackSrc==='manual'&&state.unconfirmed)return set('invDiff','请先选择叠层或填写实际介质厚度。');
        if(!m)return set('invDiff','请核对介质厚度和铜厚。');
        const h=inner?mm(lp.h1Mil)+' / '+mm(lp.h2Mil):mm(lp.hMil);
        const er=inner?lp.er1+' / '+lp.er2:lp.er;
        set('invMeta',m.label+' · h '+h+' mm · εr '+er+' · 铜厚 '+mm(lp.tMil)+' mm');
        const target=Number($('invTarget').value),s=Number($('invGap').value),step=Number($('invStep').value);
        const span=mode===2&&$('invGap').value!==''?s:Infinity;
        if(![target,step].every(x=>Number.isFinite(x)&&x>0)||step<.01||!(mode===2?span>0:s>0))
            return set('invDiff','请填写正数目标阻抗和尺寸。');
        const p=state.selected,compare=!missingStack(layer,lp)&&p&&p.layer===layer&&p.width>0&&!p.widthChange&&!p.mixed&&(p.z!=null||p.parallelZ!=null);
        const start=compare?{w:p.width,s:p.spacing.typ}:{w:state.ruleWidth,s:state.ruleGap};
        let r;
        if(mode===2){
            set('invDiff','正在比较宽距组合…');
            r=await combo(m,target,step,span,start,()=>id===seq,tick);
            if(id!==seq)return;
            if(!r)return set('invDiff','空间不足，请扩大总占宽或减小步进。');
        }else{
            const gap=mode===1,range=gap?m.w:m.s;
            if(s<range[0]-1e-9||s>range[1]+1e-9)
                return set('invDiff',(gap?'线宽':'间距')+'范围为 '+Math.ceil(range[0]*100-1e-9)/100+'–'+Math.floor(range[1]*100+1e-9)/100+' mil。');
            const lo=gap?m.z(s,m.s[0]):m.z(m.w[1],s),hi=gap?m.z(s,m.s[1]):m.z(m.w[0],s);
            if(lo==null||hi==null)return set('invDiff','请核对截面参数。');
            if(target<lo-1e-8||target>hi+1e-8)return set('invDiff','固定该尺寸时约 '+lo.toFixed(1)+'–'+hi.toFixed(1)+' Ω，试试推荐组合。');
            if(gap)r=best(m,target,s,step,true);
            else{
                const w=Section.inverse(m,target,s,step);
                if(w)r={...w,s};
            }
            if(!r)return set('invDiff','当前步进无可用尺寸。');
        }
        const v=mode===1?r.s:r.w;
        set('invWidth',mode===2?'线宽 '+num(r.w)+'　间距 '+num(r.s)+' mil':(mode?'间距 ':'线宽 ')+num(v)+' mil  /  '+(v*.0254).toFixed(4)+' mm');
        const diff=(x,y,plus,minus)=>Math.abs(x-y)<.005?'不变':(x>y?plus:minus)+num(Math.abs(x-y))+' mil';
        set('invDiff',compare?'每根线'+diff(r.w,start.w,'加宽 ','收窄 ')+' · 间距'+diff(r.s,start.s,'增加 ','减小 '):'双线总占宽 '+num(2*r.w+r.s)+' mil');
        set('invZ',(mode===2&&r.err>.5?'候选最接近值 ':'回算 ')+r.z.toFixed(2)+' Ω · 与目标相差 '+signed(r.z-target,2)+' Ω');
        const a=m.z(r.w+.2,r.s),b=m.z(r.w-.2,r.s);
        if(mode===2)set('invRange',(compare?'总占宽 '+num(2*r.w+r.s)+' mil · ':'')+'线宽与间距均 ≥ 3 mil，按候选值比较');
        else if(a!=null&&b!=null)set('invRange','仅改变线宽 ±0.2 mil，约 '+a.toFixed(1)+'–'+b.toFixed(1)+' Ω');
        await chart(m,r,target,step,id,span);
    }
    function switchMode(i){
        mode=i;
        modes.forEach((k,j)=>$(k).setAttribute?.('aria-pressed',String(j===i)));
        set('invFix',['固定边间距 · mil','固定单线宽 · mil','最大总占宽 · mil'][i]);
        $('invGap').placeholder=i===2?'两线宽＋间距，可留空':'';
        $('invGap').value=[base.s,base.w,''][i];
        return calculate();
    }
    function open(){
        try{readParams()}catch(err){setStatus(err.message);return}
        const p=state.selected;
        const layers=state.stackSrc==='manual'?[[1,{layerNo:1}],[2,{layerNo:2}]]:[...state.layerInfo];
        $('invLayer').innerHTML=layers.map(([id,l])=>'<option value="'+Number(id)+'">L'+Number(l.layerNo)+(l.inner?' 内层':' 外层')+'</option>').join('');
        const selected=layers.some(([id])=>id===p?.layer);
        $('invLayer').value=String(selected?p.layer:layers[0]?.[0]);
        $('invTarget').value=p?.target||90;
        const measured=selected&&!missingStack(p.layer,layerParams(p.layer))&&p.spacing?.typ>0&&!p.mixed&&(p.z!=null||p.parallelZ!=null)&&!p.widthChange&&p.width>0;
        base=measured?{s:+p.spacing.typ.toFixed(6),w:+p.width.toFixed(6)}:{s:state.ruleGap,w:state.ruleWidth};
        set('invContext',(p?p.name+' · ':'')+(measured?(p.parallelZ!=null?'局部平行段':'原始'):'独立试算 · 规则')+'宽 / 距 '+num(base.w)+' / '+num(base.s)+' mil · '+(state.stackSrc==='jlc'?state.jlcName:state.stackSrc==='eda'?'EDA 叠层':$('preset').value==='2'?'双面板示例':'手填截面'));
        switchMode(0);
        $('inverseDialog').showModal();
    }
    function bind(){
        $('inverseBtn').addEventListener('click',open);
        $('invClose').addEventListener('click',()=>$('inverseDialog').close());
        $('inverseDialog').addEventListener('close',clear);
        $('invSlide').addEventListener('input',()=>move?.());
        modes.forEach((key,i)=>$(key).addEventListener('click',()=>switchMode(i)));
        for(const id of ['invLayer','invTarget','invGap','invStep']){
            $(id).addEventListener('change',calculate);
            if(id==='invTarget'||id==='invGap')$(id).addEventListener('input',()=>{
                clear();timer=setTimeout(calculate,150);
            });
        }
    }
    return {bind,combo};
})();

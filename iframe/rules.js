// Never infer the write target from object insertion order. All values exposed in mil.
const RuleIO = (() => {
    'use strict';
    function scale(unit){
        const u=String(unit||'').trim().toLowerCase();
        if(u==='mm') return .0254;
        if(u==='mil') return 1;
        throw Error('差分规则缺少可识别的单位');
    }
    function select(config){
        const entries=config?.Physics?.['Differential Pair'];
        if(!entries) throw Error('未找到差分规则');
        const keys=Object.keys(entries);
        const flagged=keys.filter(k=>entries[k]?.isDefault===true);
        const named=keys.filter(k=>/^(default|默认|默认规则|initial|differentialPair)$/i.test(k));
        const options=flagged.length?flagged:named;
        if(options.length!==1)throw Error('无法唯一确定默认差分规则，已停止写入');
        const key=options[0], entry=entries[key], form=entry?.form;
        if(!form||entry.isDefault===false)throw Error('默认规则标记或内容无效');
        return {key,form,unit:form.unit||entry.unit};
    }
    function rows(table,unit){
        const data=table?.data;
        if(!data || !Object.keys(data).length)throw Error('规则表为空');
        return Object.entries(data).map(([layer,row])=>{
            const r=Array.isArray(row?.value)&&row.defaultValue==null?row.value:row;
            const [lo,mid,hi]=Array.isArray(r)?[0,1,2]:['minValue','defaultValue','maxValue'];
            const factor=scale(row?.unit||table.unit||unit);
            if(!Number.isFinite(r?.[mid])||r[mid]<=0)throw Error('无法确认规则典型值');
            const bound=k=>r[k]==null?null:r[k]/factor;
            return {layer,value:r[mid]/factor,min:bound(lo),max:bound(hi),set(mil){
                const value=mil*factor;
                if(!(Number.isFinite(value)&&value>0))throw Error('非法规则值');
                for(const k of [lo,hi])if(r[k]!=null&&!Number.isFinite(r[k]))throw Error('规则上下限无效');
                if((r[lo]!=null && value<r[lo]-1e-9)||(r[hi]!=null && value>r[hi]+1e-9))
                    throw Error('层 '+layer+' 超出原规则上下限，未写入');
                r[mid]=Number(value.toFixed(9));
            }};
        });
    }
    function read(config){
        const {key,form,unit}=select(config);
        const widths=rows(form.strokeWidthTables,unit), gaps=rows(form.diffPairSpacingTables,unit);
        const tol=form.differentailPairLenTolerMax/scale(form.toleranceUnit||unit);
        if(!(tol>=0 && Number.isFinite(tol)) || form.differentailPairLenTolerMax==null)
            throw Error('等长公差缺失');
        return {key,width:widths[0].value,gap:gaps[0].value,tol,unit,widths,gaps};
    }
    function plan(config,width,gap,tol){
        if(![width,gap,tol].every(x=>Number.isFinite(x)&&x>0))throw Error('规则参数无效');
        const copy=JSON.parse(JSON.stringify(config)), old=read(copy);
        for(const entries of [old.widths,old.gaps]){
            if(entries.some(v=>Math.abs(v.value-entries[0].value)>1e-6))
                throw Error('各层默认值不同，请在 EDA 中逐层调整，未覆盖原设置');
        }
        for(const row of old.widths)row.set(width);
        for(const row of old.gaps)row.set(gap);
        const {form,unit}=select(copy);
        form.differentailPairLenTolerMax=Number((tol*scale(form.toleranceUnit||unit)).toFixed(9));
        return {config:copy,old};
    }
    function verify(expected,actual){
        const e=read(expected),a=read(actual);
        const bound=(x,y)=>x===y || (Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-6);
        const ok=(x,y)=>x.length===y.length && x.every(v=>y.some(w=>v.layer===w.layer && bound(v.min,w.min) && bound(v.max,w.max) && Math.abs(v.value-w.value)<.005));
        if(e.key!==a.key || !ok(e.widths,a.widths) || !ok(e.gaps,a.gaps) || Math.abs(e.tol-a.tol)>=.005)
            throw Error('逐层回读不一致，未自动保存，请检查当前 PCB 规则');
    }
    return {read,plan,verify};
})();

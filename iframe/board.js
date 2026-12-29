// Optional APIs must degrade to explicit review, never to an empty "all clear".
const BoardEvidence = (() => {
    'use strict';
    async function identity(eda) {
        const doc=await eda.dmt_SelectControl?.getCurrentDocumentInfo?.();
        return doc?.uuid ? JSON.stringify([doc.parentProjectUuid||'',doc.uuid,doc.tabId||'']) : null;
    }
    async function ratlines(doc){
        if(!doc?.getRatlines) throw Error('不支持飞线接口');
        if(doc.getCalculatingRatlineStatus && await doc.getCalculatingRatlineStatus()!=='active')
            throw Error('飞线计算未启用');
        const result=[],seen=new Set();
        let cursor;
        do {
            const page=await doc.getRatlines({limit:200,...(cursor?{cursor}:{})});
            if(!Array.isArray(page?.items)||typeof page.hasMore!=='boolean') throw Error('飞线分页无效');
            result.push(...page.items);
            if(!page.hasMore){
                if(page.total!=null && page.total!==result.length)throw Error('飞线数量变化');
                break;
            }
            cursor=page.nextCursor;
            if(!cursor || seen.has(cursor) || seen.size>=500) throw Error('飞线分页不完整');
            seen.add(cursor);
        } while(true);
        return result;
    }
    async function read(eda,vias){
        const incomplete=new Map(),anchors=new Map(),rats=new Map(),problems=new Set(),blind=new Set();
        const add=(map,net,item)=>{if(!map.has(net))map.set(net,[]); map.get(net).push(item);};
        const optional=async(label,fetch)=>{
            try{const data=await fetch();if(Array.isArray(data))return data;}catch(e){/* reported below */}
            problems.add(label); return [];
        };
        const [wires,pads,parts,arcs]=await Promise.all([
            optional('飞线',()=>ratlines(eda.pcb_Document)),
            optional('焊盘',()=>eda.pcb_PrimitivePad.getAll()),
            optional('器件',()=>eda.pcb_PrimitiveComponent.getAll()),
            optional('圆弧',()=>eda.pcb_PrimitiveArc.getAll())
        ]);
        if(!vias)problems.add('过孔');
        for(const w of wires) if(w?.net)add(rats,w.net,w);else problems.add('飞线');
        function collect(p,via=false){
            let net;
            try{
                net=p.getState_Net();
                if(!net)return;
                if(via && p.getState_ViaType?.()!==0){blind.add(net);return;}
                const x=Number(p.getState_X()),y=Number(p.getState_Y());
                const layer=via?12:Number(p.getState_Layer());
                const shape=via?null:p.getState_Pad?.();
                const diameter=via?Number(p.getState_Diameter()):Math.min(Number(shape?.[1]),Number(shape?.[2]));
                if(![x,y,layer].every(Number.isFinite))throw Error();
                if(!(diameter>0 && Number.isFinite(diameter)))add(incomplete,net,via?'过孔尺寸':'焊盘形状');
                add(anchors,net,{x,y,layer,diameter:diameter>0?diameter:0,via});
            } catch(e){const kind=via?'过孔':'焊盘';if(net)add(incomplete,net,kind);else problems.add(kind);}
        }
        for(const v of vias||[])collect(v,true);
        for(const p of pads)collect(p);
        // Bound concurrent RPC calls even on large boards.
        for(let i=0;i<parts.length;i+=8){
            const batch=await Promise.all(parts.slice(i,i+8).map(c=>optional('器件引脚',()=>c.getAllPins())));
            for(const pins of batch)for(const p of pins)collect(p);
        }
        return {incomplete,anchors,rats,arcs,problems:[...problems],blind};
    }
    function stackMil(stack){
        if(!stack)return null;
        const scale={mm:1/.0254,mil:1,mils:1,um:1/25.4,'μm':1/25.4,'µm':1/25.4}[String(stack.unit||'').trim().toLowerCase()];
        if(!Number.isFinite(scale))return null;
        return {...stack,unit:'mil',totalThickness:Number(stack.totalThickness)*scale,
            layers:(stack.layers||[]).map(l=>({...l,thickness:Number(l.thickness)*scale}))};
    }
    return {identity,read,ratlines,stackMil};
})();

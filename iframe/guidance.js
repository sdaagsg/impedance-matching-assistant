// Compact view. The scanner's diagnostics and severity remain available in full.
function needsAction(p){
    return p.status==='fail'||p.action.kind==='stop'||p.action.kind==='adjust';
}
function canTrySection(p){
    return p.spacing.coverage<.8 && !p.short && !p.stackMissing && !p.mixed && !p.widthChange &&
        p.posSegs.length>0 && p.negSegs.length>0 && p.width>0 && !!p.section;
}
function guide(p,ruleUncertain=false) {
    const g=p.spacing, t=p.topology;
    const side=(a,b)=>a&&b?'P、N':a?'P':'N';
    const result=(title,body,kind='adjust',after=null)=>({title,body,kind,after});
    const verify=(title,body)=>result(title,body,'check');
    if(p.short)return result('分开 P/N 线','同层铜线有接触。移开交叉段后，运行短路检查。','stop');
    if(!p.posSegs.length||!p.negSegs.length)
        return result('补齐走线','先布通 '+side(!p.posSegs.length,!p.negSegs.length)+' 线，再重新扫描。','stop');
    if(t.pos.ratlines||t.neg.ratlines)
        return result('连接飞线',side(t.pos.ratlines,t.neg.ratlines)+' 线还有 '+(t.pos.ratlines+t.neg.ratlines)+' 条飞线。','stop');
    if(t.pos.components>1||t.neg.components>1)
        return result('检查断点',side(t.pos.components>1,t.neg.components>1)+' 线有分离铜段，定位后检查焊盘和过孔。','adjust');
    if(!ruleUncertain&&g.min!=null&&g.min<p.ruleGap*.35)
        return result('拉开最窄处','局部间距 '+num(g.min)+' → '+num(p.ruleGap)+' mil，按当前设置还差 '+num(p.ruleGap-g.min)+' mil。','stop');
    const length=()=>result('补长 '+(p.lenPos<p.lenNeg?'P':'N')+' 线',
        '相差 '+num(p.delta)+' mil，容差 '+num(p.tol)+' mil。短线至少补 '+num(Math.ceil((p.delta-p.tol)*100-1e-9)/100)+' mil。');
    if(p.delta>2*p.tol)return length();
    if(g.coverage<.8 && p.delta>p.tol)return length();
    if(p.parallelZ!=null)return verify('仅看平行段','按典型间距 '+num(g.typ)+' mil 估算，不含非平行段及蛇形自耦。');
    if(g.typ==null&&canTrySection(p))return verify('手填间距试算','未找到有效平行段，可展开下方试算或使用宽距试算。');
    if(p.stackMissing)return verify('补齐叠层','填写本层的介质厚度、介电常数和铜厚。');
    if(p.z==null)return verify('核对截面','无法估算。检查线宽、间距和介质厚度。');
    if(p.delta>p.tol)return length();
    if(!ruleUncertain&&g.min!=null&&g.min<p.ruleGap*.85)return result('拉开最窄处','局部间距 '+num(g.min)+' → '+num(p.ruleGap)+' mil，增加 '+num(p.ruleGap-g.min)+' mil。');
    if(g.max-g.min>p.swingTol||g.distantMil>1e-6)
        return result('统一间距','检查间距突变段，尽量保持 '+num(g.typ)+' mil 的典型间距。');
    if(p.interface==='USB 候选'||p.group==='通用 / 未识别')return verify('确认目标值','暂按 '+p.target+' Ω 估算，请核对芯片手册。');
    if(p.mixed)return verify('按层检查','仅显示主层估值。请核对换层前后的截面。');
    if(p.widthChange)return verify('检查变宽段','典型线宽 '+num(p.width)+' mil，检查局部变宽或缩窄处。');
    if(t.blind)return verify('核对过孔','确认过孔起止层，再比较长度差。');
    if(t.missing.length||ruleUncertain)return result(p.status==='fail'?'核对阻抗':'仅供估算','请核对'+[...t.missing,...(ruleUncertain?['默认规则']:[])].join('、')+'。','limited');
    if(!p.section?.grid&&!inRange(p.width,g.typ,p.h1Mil,p.model,p.h2Mil))return verify('复算截面','截面超出建议范围，请用板厂计算器复算。');
    if(Math.abs((p.z-p.target)/p.target*100)<=10){
        if(p.model==='stripline')return {...verify('暂留原尺寸','估值在目标 ±10% 内，内层请用板厂叠层复算。'),allowTrial:true};
        return result('保持现状','估值在目标 ±10% 内，长度差和间距都在当前阈值内。','keep');
    }
    const w=p.solve?.w, z=w?estimateAt(p,w,g.typ):null;
    if(w>=2&&w<=(p.section?.grid?80:30)&&z!=null&&Math.abs(z-p.target)<Math.abs(p.z-p.target)){
        const dir=w>p.width?'加宽':'收窄';
        return result('两线'+dir,'保持间距 '+num(g.typ)+' mil，每根线'+dir+' '+num(Math.abs(w-p.width))+' mil。','adjust',{w,s:g.typ,z});
    }
    if(p.rec&&Math.abs(p.rec.z-p.target)<Math.abs(p.z-p.target))
        return result('调整宽距','按下方尺寸试算，并核对板厂工艺。','adjust',p.rec);
    return verify('复核叠层','当前范围内没有合适组合，请核对参考层距离和铜厚。');
}
function estimateAt(p,w,s){return p.section?.z(w,s)??null;}
function num(x){return x==null?'—':String(Number(x.toFixed(2)))}
function signed(v,digits=1){
    const text=Math.abs(v).toFixed(digits);
    return Number(text)===0?text:(v>0?'+':'−')+text;
}
function difference(p){return p.z==null?'—':signed(p.z-p.target)+' Ω'}

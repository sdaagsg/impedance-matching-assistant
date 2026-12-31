(async()=>{
    const tests=[];
    const check=(label,condition)=>{assert.ok(condition,label);tests.push(label);};
    const set=(id,value)=>{$(id).value=String(value)};
    for(const [k,v] of Object.entries({h:.12,t:.035,er:4.2,tol:5,swing:2,ruleWidth:6,ruleGap:6,stackSrc:'manual',preset:'custom'}))set(k,v);
    state.stackSrc='manual';readParams();
    state.nets=['USB_DP','USB_DM'];
    const seg=(x1,x2,y1,y2=y1,layer=1)=>({x1,x2,y1,y2,width:6,layer});
    const a=[seg(0,800,0)],b=[seg(0,800,12)];
    function pair(p,n){
        state.segments=new Map([['USB_DP',p],['USB_DM',n]]);
        return detectPairs()[0];
    }
    check('baseline',pair(a,b).status==='pass');
    const open=pair(a,[seg(0,400,12),seg(500,900,12)]);
    check('100 mil break',open.status!=='pass'&&open.topology.neg.components===2&&!open.rec);
    const short=pair(a,[seg(799,1599,12)]);
    check('1/800 overlap',short.z==null&&short.status!=='pass'&&short.spacing.coverage===1/800);
    check('5.4 skew',pair(a,[seg(0,805.4,12)]).status==='warn');
    check('open trace first',open.action.title==='检查断点'&&!open.action.after);
    check('suppressed on short span',short.action.title==='仅看平行段'&&short.parallelZ>0&&!short.action.after);
    check('short circuit precedence',pair(a,[seg(0,760,4)]).action.kind==='stop');
    check('no copper',pair(a,[]).action.title==='补齐走线');
    const skew=pair(a,[seg(0,805.4,12)]);
    check('short side and fractional amount',skew.action.title==='补长 P 线'&&skew.action.body.includes('0.4 mil'));
    check('threshold equality',pair(a,[seg(0,805,12)]).action.kind==='keep');
    check('uncertain default suppresses dimension',guide(pair(a,b),true).kind==='limited');
    const wide=pair([seg(0,816,0)],[seg(0,700,12),seg(700,700,12,28),seg(700,800,28)]);
    check('6 to 22',wide.spacing.max===22&&wide.status!=='pass');
    const same=[seg(700,700,12,20),seg(700,800,20)];
    const p=pair([seg(0,808,0)],[seg(0,700,12),...same]);
    const q=pair([seg(0,808,0)],[seg(0,350,12),seg(350,700,12),...same]);
    check('segmentation invariance',p.spacing.typ===6&&p.z>93&&p.z===q.z);
    const t=pair(a,[seg(0,800,8,16)]);
    check('taper',t.spacing.min<=2.001&&t.spacing.max>=9.99&&t.status!=='pass');
    // Equal length, opposite tuning bumps. Main runs have 7 mil edge gap.
    const bump=(x,y,d)=>[seg(0,x,y),seg(x,x,y,y+d),seg(x,x+100,y+d),seg(x+100,x+100,y+d,y),seg(x+100,800,y)];
    const straight=pair(a,[seg(0,800,13)]);
    const tuned=pair(bump(200,0,-100),bump(500,13,100));
    check('serpentine: 60% coverage, zero skew',tuned.delta===0&&tuned.spacing.coverage===.6);
    check('parallel cross section only',tuned.parallelZ===straight.z&&straight.z>0&&tuned.z==null&&tuned.status!=='pass'&&!tuned.solve&&!tuned.action.after);
    const apart=pair(a,[seg(0,800,120)]);
    check('no invented spacing',apart.parallelZ==null&&apart.z==null&&canTrySection(apart));
    check('contact blocks local estimate',pair(a,[seg(0,100,4)]).parallelZ==null);
    check('reverse direction',pair(a,[seg(800,0,12)]).spacing.coverage===1);
    check('far projected span',pair(a,[seg(0,650,12),seg(650,800,39)]).spacing.distantMil===150);
    check('no double count',TraceChecks.spacing(a,b.concat(b),6).coveredP===800);
    check('different layers',pair(a,[seg(0,800,12,12,2)]).z===null);
    check('touching traces',pair(a,[seg(0,800,5)]).status==='fail');
    check('right angle short',pair(a,[...b,seg(20,20,12,-10)]).status==='fail');
    check('different layer crossing',!TraceChecks.overlap(a,[seg(20,20,12,-10,2)]));
    const curve={getState_Net:()=>'net',getState_StartX:()=>0,getState_StartY:()=>0,
        getState_EndX:()=>20,getState_EndY:()=>0,getState_LineWidth:()=>6,getState_Layer:()=>1,getState_ArcAngle:()=>180};
    const arc=buildSegments([curve]).get('net')[0];
    check('semicircle',Math.abs(arc.arcLength-10*Math.PI)<1e-9);
    check('no fictitious chord',TraceChecks.topology([arc,seg(9,11,0)]).components===2);
    const composite={layers:[{layerId:1,kind:'copper',thickness:1,zIndex:0},
        {kind:'dielectric',zIndex:1,thickness:2,permittivity:4},
        {kind:'dielectric',zIndex:2,thickness:3,permittivity:3},
        {layerId:2,kind:'copper',thickness:1,zIndex:3}]};
    const lm=buildLayerInfo(composite).get(1);
    check('two dielectrics',lm.hMil===5&&Math.abs(lm.er-5/1.5)<1e-9);
    delete composite.layers[2].permittivity;
    check('missing er',!buildLayerInfo(composite).get(2).hMil);
    const layers=[seg(0,50,0),seg(50,100,0,0,2)];
    check('through via bridge',TraceChecks.topology(layers,[{layer:12,x:50,y:0,diameter:12}]).components===1);
    check('surface pad not a via',TraceChecks.topology(layers,[{layer:1,x:50,y:0,diameter:12}]).components===2);
    check('pad bridge',TraceChecks.topology([seg(0,30,0),seg(40,70,0)],[{layer:1,x:35,y:0,diameter:14}]).components===1);
    const doc={getRatlines:async({cursor})=>cursor?{items:[{net:'b'}],hasMore:false,total:2}:{items:[{net:'a'}],hasMore:true,nextCursor:'next'}};
    check('pagination',(await BoardEvidence.ratlines(doc)).length===2);
    await assert.rejects(BoardEvidence.ratlines({getRatlines:async()=>({items:[],hasMore:true})}));
    const stack=buildJlcLayerInfo(JLC_STACKUPS[0]);
    check('JLC copper IDs',stack.get(15).inner&&stack.get(16).inner&&!stack.get(2).inner&&!stack.has(3));
    check('stack conversion',Math.abs(BoardEvidence.stackMil({unit:'mm',totalThickness:.8128}).totalThickness-32)<1e-7);
    for(const [names,target] of [['USB1_DP USB1_DM',90],['CAN_H CAN_L',120],['CAN1_H CAN1_L',120],['SCAN_H SCAN_L',null],['RS-485_P RS-485_N',120],['TX_P tx_p TX_N',null]]){
        state.nets=names.split(' ');check(names,(detectPairs()[0]?.target??null)===target);
    }
    const m=mockEda(),orig=(await m.pcb_Drc.getCurrentRuleConfiguration()).config;
    const clone=x=>JSON.parse(JSON.stringify(x));
    const alt=clone(orig),form=alt.Physics['Differential Pair'].differentialPair.form;
    form.strokeWidthTables.data[1]=[.11,.254,.5];form.diffPairSpacingTables.data[1]=[.1,.1524,.6];
    const plan=RuleIO.plan(alt,8,7,5);
    check('mm arrays',RuleIO.read(alt).width===10 && Math.abs(RuleIO.read(plan.config).gap-7)<1e-6);
    check('bounds preserved',plan.config.Physics['Differential Pair'].differentialPair.form.strokeWidthTables.data[1][0]===.11);
    assert.throws(()=>RuleIO.plan(alt,2,7,5));assert.throws(()=>RuleIO.verify(plan.config,alt));
    const altered=clone(plan.config);
    altered.Physics['Differential Pair'].differentialPair.form.strokeWidthTables.data[1][0]=.05;
    assert.throws(()=>RuleIO.verify(plan.config,altered));
    const un=clone(orig);un.Physics['Differential Pair']={unknown:un.Physics['Differential Pair'].differentialPair};
    assert.throws(()=>RuleIO.plan(un,10,6,5));
    const het=clone(orig);het.Physics['Differential Pair'].differentialPair.form.strokeWidthTables.data[2]={defaultValue:.3};
    assert.throws(()=>RuleIO.plan(het,10,6,5));
    let board='A',rat=[],rule=clone(orig),saved=0,writes=0,success=true,events=[],current=cases[0],configured=[];
    Object.assign(eda,m,{
        dmt_SelectControl:{getCurrentDocumentInfo:async()=>({uuid:board})},
        pcb_Net:{getAllNetsName:async()=>current.nets},
        pcb_PrimitiveLine:{getAll:async()=>current.lines},
        pcb_PrimitiveComponent:{getAll:async()=>[]},pcb_PrimitivePad:{getAll:async()=>[]},
        pcb_PrimitiveVia:{getAll:async()=>[]},pcb_PrimitiveArc:{getAll:async()=>[]},
        pcb_Document:{getRatlines:async()=>({items:rat,hasMore:false}),save:async()=>{saved++;return success}},
        pcb_Layer:{getStackup:async()=>({unit:'mil',totalThickness:32,layers:[
            {layerId:1,zIndex:1,kind:'copper',thickness:1.35},
            {zIndex:2,kind:'dielectric',thickness:5,permittivity:4.1},
            {layerId:2,zIndex:3,kind:'copper',thickness:1.35}]})}
    });
    Object.assign(eda.pcb_Drc,{
        getAllDifferentialPairs:async()=>configured,
        createDifferentialPair:async(name,positiveNet,negativeNet)=>{configured.push({name,positiveNet,negativeNet});return true},
        getCurrentRuleConfiguration:async()=>({config:clone(rule)}),
        overwriteCurrentRuleConfiguration:async cfg=>{writes++;rule=cfg;return true}
    });
    window.eda=eda;toast=x=>events.push(x);confirmDialog=async()=>true;
    bind();
    state.pairs=[tuned];state.selected=tuned;
    renderDetail();
    check('local detail and trial',$('detail').innerHTML.includes('覆盖 60%')&&$('detail').innerHTML.includes('tryW'));
    check('local report',reportText().includes('仅平行段 '+tuned.parallelZ.toFixed(1)));
    check('local CSV',csvText().includes('仅平行段估算Ω')&&csvText().trim().endsWith('"'+tuned.parallelZ.toFixed(2)+'"'));
    const partialSnap=aiSnapshot().pairs[0];
    check('local snapshot',partialSnap.estimatedOhm==null&&partialSnap.parallelOnlyOhm>0);
    set('invStep',.1);$('inverseBtn').events.click();
    check('preserve measured 7 mil not default 6',$('invContext').textContent.includes('局部平行段')&&Number($('invGap').value)===7);
    state.selected=apart;renderDetail();
    check('manual gap offered',$('detail').innerHTML.includes('手填间距'));
    $('tryW').value='6';$('tryS').value='7';$('tryS').events.input();
    check('manual trial independent',$('tryZ').textContent.includes(straight.z.toFixed(1))&&apart.z==null);
    state.pairs=[];state.selected=null;
    set('h',.2);await scan();
    const pin={getState_Net:()=>'NET',getState_X:()=>2,getState_Y:()=>4,getState_Layer:()=>1,getState_Pad:()=>['RECT',10,6,0]};
    const via={...pin,getState_ViaType:()=>0,getState_Diameter:()=>12};
    const proof=await BoardEvidence.read({...eda,pcb_PrimitiveComponent:{getAll:async()=>[{getAllPins:async()=>[pin]}]}},[via]);
    check('component and via API',proof.anchors.get('NET')[1].diameter===6&&proof.anchors.get('NET')[0].layer===12);
    const blind=await BoardEvidence.read(eda,[{...via,getState_ViaType:()=>1}]);
    check('blind via',blind.blind.has('NET') && !blind.anchors.size);
    check('manual + thickness',state.hMm===.2 && state.boardThicknessMil===32);
    set('preset',2);$('preset').events.change();
    check('two-layer dielectric',state.hMm===1.53&&state.tMm===.035&&state.boardThicknessMil===32);
    check('thick board solver',Math.abs(state.pairs[0].z-120.269)<.01);
    set('tol',5);$('tol').events.change();check('preserve preset',$('preset').value==='2');
    set('invStep',.1);$('inverseBtn').events.click();
    check('2L inverse', $('inverseDialog').open&&$('invWidth').textContent.includes('21.9 mil')&&$('invZ').textContent.includes('90.02'));
    check('width variation',$('invRange').textContent.includes('89.8'));
    set('invTarget',999);$('invTarget').events.change();
    check('unreachable clears stale result',!$('invWidth').textContent&&!$('invZ').textContent);
    set('invTarget',90);set('invGap',2);$('invGap').events.change();
    check('unsupported gap',!$('invWidth').textContent&&$('invDiff').textContent.includes('范围'));
    $('invClose').events.click();
    set('preset',4);$('preset').events.change();
    check('4L selected',state.stackSrc==='jlc'&&state.layerInfo.size===4&&state.hMm===.2064);
    check('different board layer count',state.pairs[0].z==null&&state.pairs[0].stackMissing);
    state.selected=null;set('ruleGap',6);$('inverseBtn').events.click();
    check('4L standalone', $('invWidth').textContent.includes('9.8 mil')&&$('invContext').textContent.includes('独立试算'));
    set('invLayer',15);$('invLayer').events.change();
    check('4L inner', $('invWidth').textContent.includes('7.3 mil')&&$('invMeta').textContent.includes('0.2064 / 1.065'));
    set('invLayer',16);$('invLayer').events.change();
    check('4L mirror',$('invWidth').textContent.includes('7.3 mil')&&$('invMeta').textContent.includes('1.065 / 0.2064'));
    set('invLayer',2);$('invLayer').events.change();
    check('4L bottom',$('invWidth').textContent.includes('9.8 mil'));
    set('invStep',1);$('invStep').events.change();
    check('lattice', $('invWidth').textContent.includes('10 mil')&&!writes&&!saved);
    $('invClose').events.click();set('stackSrc','manual');$('stackSrc').events.change();
    set('h',.12);set('ruleWidth',6);$('ruleWidth').events.change();
    check('inverse option',state.pairs[0].options.some(o=>o.label==='按规则线宽'));
    check('updated recommendation',state.pairs[0].rec.s<=2*state.hMil);
    set('invStep',.1);$('inverseBtn').events.click();
    set('invTarget',90);await $('modeS').events.click();
    const model174=Section.create({model:'microstrip',...layerParams(1)});
    const g174=Number($('invWidth').textContent.split(' ')[1]);
    const err174=s=>Math.abs(model174.z(6,s)-90);
    check('gap solver',g174>0&&err174(g174)<=err174(g174-.1)&&err174(g174)<=err174(g174+.1));
    check('curve drawn',!$('invChart').hidden&&$('invPlot').innerHTML.includes('polyline'));
    const before174=$('invLegend').textContent;
    set('invSlide',$('invSlide').min);$('invSlide').events.input();
    check('drag recalculates',before174!==$('invLegend').textContent&&$('invLegend').textContent.includes(model174.z(6,$('invSlide').min*.1).toFixed(2)));
    check('tracks follow slider',$('invTracks').innerHTML.includes('间距 '+num($('invSlide').min*.1)+' mil'));
    set('invTarget',999);await $('invTarget').events.change();
    check('unreachable gap',!$('invWidth').textContent&&$('invChart').hidden);
    set('invTarget',90);await $('modeBoth').events.click();
    check('candidate display',$('invWidth').textContent.includes('间距')&&$('invRange').textContent.includes('候选'));
    set('invGap',8);await $('invGap').events.change();
    check('span too small',!$('invWidth').textContent&&$('invDiff').textContent.includes('空间不足'));
    const constrained=await InverseUI.combo(model174,90,.1,17,{w:6,s:6},()=>true);
    check('span enforced',constrained.w>=3&&constrained.s>=3&&2*constrained.w+constrained.s<=17.00001&&constrained.z===model174.z(constrained.w,constrained.s));
    const two174=Section.create({model:'microstrip',hMil:1.53/.0254,tMil:.035/.0254,er:4.2});
    const pair174=await InverseUI.combo(two174,90,.1,52,{w:6,s:6},()=>true);
    check('2L combo',pair174.err<.5&&pair174.w*2+pair174.s<=52.0001);
    check('cancel stale calculation',(await InverseUI.combo(two174,90,.1,52,{w:6,s:6},()=>false))===null);
    check('no writes',!writes&&!saved);
    $('invClose').events.click();
    $('showConfigured').checked=true;
    const oldEventCount=events.length;
    for(const [i,c] of cases.entries()){
        current=c;await scan();
        const rows=state.pairs.map(p=>[p.name,p.status,p.z]);
        console.log(c.dir,JSON.stringify(rows));
        check(c.dir,state.pairs.length===[3,2,4][i]);
        const snap=aiSnapshot();
        check('snapshot '+i,snap.plugin.version==='1.7.6' && snap.pairs.every(p=>p.connectivity));
        check('text '+i,reportText().includes('平行覆盖率'));
        check('one next step '+i,snap.pairs.every(p=>p.nextAction?.title));
        check('compact table '+i,($('tableWrap').innerHTML.match(/<th>/g)||[]).length===5);
        check('one primary action '+i,($('detail').innerHTML.match(/class="advice /g)||[]).length===1);
        check('details collapsed '+i,$('detail').innerHTML.includes('<summary>检查明细')&&!$('detail').innerHTML.includes('details open'));
        if(i===0){
            check('stable USB',state.pairs.every(p=>p.action.kind==='keep'&&difference(p)==='+3.5 Ω'));
            $('onlyBad').checked=true;renderAll();
            check('empty filter clears selected pair',!state.selected&&!$('detail').innerHTML.includes('USB'));
            $('onlyBad').checked=false;renderAll();
        }
        if(i===1){
            check('actionable length',state.selected.name==='ETH_TX'&&state.selected.action.body.includes('20 mil'));
            check('length summary',reportText().includes('20 mil')&&!reportText().includes('高风险'));
            $('onlyBad').checked=true;renderAll();
            check('action filter',visiblePairs().length===1&&visiblePairs()[0].name==='ETH_TX');
            $('onlyBad').checked=false;renderAll();
        }
        if(i===2){
            const pc=state.pairs.find(p=>p.name==='PCIE_TX'),can=state.pairs.find(p=>p.name==='CAN');
            check('fixed gap widen',pc.action.after.w===7.15&&pc.action.after.s===6&&pc.action.title==='两线加宽');
            check('fixed gap narrow',can.action.after.w<can.width&&can.action.title==='两线收窄');
            check('rounded width recomputed',pc.action.after.z===estimateAt(pc,7.15,6));
            check('rule and geometry preserved',pc.width===6&&pc.spacing.typ===6);
            state.selected=pc;renderDetail();
            set('tryW',6);set('tryS',6);$('tryW').events.input();
            check('live preview',$('tryZ').textContent.includes('93.5 Ω')&&pc.action.after.w===7.15&&!writes&&!saved);
            set('tryS',0);$('tryS').events.input();
            check('invalid preview',$('tryZ').textContent==='超出模型范围');
            const broken=state.pairs.find(p=>p.name==='RS485');
            state.selected=broken;renderDetail();
            check('no stale preview',!$('detail').innerHTML.includes('tryW')&&broken.action.title==='检查断点');
            check('csv includes adjustment',csvText().includes('调整后Ω')&&csvText().includes('两线加宽'));
        }
        if(i===0)check('USB all green',snap.summary.pass===3);
        if(i===1)check('ETH length',snap.summary.highRisk===1);
        if(i===2)check('RS485 break',snap.pairs.find(r=>r.name==='RS485').connectivity.neg.components===2);
    }
    check('no per-pair popups',events.length===oldEventCount);
    check('CSV coverage',csvText().includes('平行覆盖率%')&&csvText().includes('RS485')&&!csvText().includes('"null"'));
    current=cases[0];rat=[{net:'USB_DP',start:{x:0,y:0}}];await scan();
    check('ratline priority',state.selected.action.title==='连接飞线'&&!state.selected.action.after);
    check('native ratline',state.pairs.find(p=>p.name==='USB').status==='fail');
    rat=[];await scan();set('ruleGap',9);$('ruleGap').events.change();
    check('live rule',state.pairs[0].ruleGap===9);
    set('stackSrc','eda');await scan();check('EDA layer',state.pairs[0].paramsSource==='EDA叠层');
    set('tol',-3);assert.throws(readParams);set('tol',5);
    set('ruleWidth',8);set('ruleGap',7);
    board='B';await applyRule();check('wrong document',writes===0);
    board='A';confirmDialog=async()=>{rule=RuleIO.plan(rule,8,6,5).config;return true};
    await applyRule();check('rule changed during confirmation',writes===0&&saved===0);
    confirmDialog=async()=>true;
    await applyRule();check('write + save',writes===1&&saved===1&&events.at(-1).includes('已逐层回读并保存'));
    success=false;await applyRule();check('save false',events.at(-1).includes('未确认保存'));
    await applyPairs();check('pairs save false',events.at(-1).includes('未确认保存')&&configured.length===3);
    success=true;await applyPairs();check('no duplicates',configured.length===3);
    rule=RuleIO.plan(rule,9,6,5).config;await scan();
    check('external rule change',state.ruleWidth===9&&state.ruleGap===6);
    set('tol',-1);$('tol').events.change();
    check('invalid input clears stale actions',!state.pairs.length&&$('ruleBtn').disabled&&$('csvBtn').disabled);
    set('tol',5);
    delete eda.pcb_Document.getRatlines;await scan();
    check('unavailable evidence',state.pairs.every(p=>p.status!=='pass'&&!p.rec));
    eda.pcb_Net.getAllNetsName=async()=>{throw Error('simulated offline')};
    const origError=console.error;console.error=()=>{};
    try{await scan()}finally{console.error=origError}
    check('failed scan clears state',!state.pairs.length && !state.scannedAt && $('applyBtn').disabled);
    console.log('PASS',tests.length,'checks + invalid input assertions');
})();

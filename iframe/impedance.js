// All geometry in mil. No EDA or browser dependencies.
'use strict';
function zSingle(h, w, t, er) {
    if (!(t>=0 && Number.isFinite(t))) return null;
    const denom = 0.8 * w + t;
    if (!(h > 0 && w > 0 && er > 1 && denom > 0)) return null;
    const z = (87 / Math.sqrt(er + 1.41)) * Math.log((5.98 * h) / denom);
    return Number.isFinite(z) && z > 0 ? z : null;
}

function striplineZ0(h, w, t, er) {
    if (!(h>0 && t>=0 && w>0)) return null;
    const b = 2 * h + t;
    const denom = 0.67 * Math.PI * w * (0.8 + t / w);
    if (!(b > 0 && w > 0 && er > 1 && denom > 0)) return null;
    const z = (60 / Math.sqrt(er)) * Math.log((4 * b) / denom) * 1.093;
    return Number.isFinite(z) && z > 0 ? z : null;
}

function striplineZ0Asym(h1, h2, w, t, er1, er2) {
    const z1 = striplineZ0(h1, w, t, er1);
    const z2 = striplineZ0(h2, w, t, er2);
    if (z1 == null || z2 == null || z1 + z2 <= 0) return null;
    const z = (2 * z1 * z2) / (z1 + z2);
    return Number.isFinite(z) && z > 0 ? z : null;
}

// Updated FEM coefficients taper back to the previous model for offset planes.
function coupling(h,h2,er,er2,model){
    if(model!=='stripline') return [1,.55,.96];
    const b=h2>0?h2:h, e=er2>1?er2:er;
    const f=Math.max(0,1-4*Math.abs(h-b)/(h+b)-4*Math.abs(er-e)/(er+e));
    return [1+f*(1.07343/1.093-1),.42+f*(.65239-.42),1.45+f*(1.56959-1.45)];
}

function inRange(w,s,h,model,h2){
    const ref=model==='stripline' && h2>0?Math.min(h,h2):h;
    return ref>0 && w/ref>=.1-1e-10 && w/ref<=2+1e-10 && s/ref>=.2-1e-10 && s/ref<=(model==='stripline'?2:2.5)+1e-10;
}

function zDiff(h, w, s, t, er, model, h2, er2) {
    let z0;
    let hCoupling = h;
    if (model === 'stripline') {
        const hb = h2 > 0 ? h2 : h;
        const erb = er2 > 1 ? er2 : er;
        z0 = striplineZ0Asym(h, hb, w, t, er, erb);
        hCoupling = (h + hb) / 2;
    } else {
        z0 = zSingle(h, w, t, er);
    }
    if (z0 == null || !(s > 0) || !(hCoupling > 0)) return null;
    const [factor,k,beta]=coupling(h,h2,er,er2,model);
    return 2*z0*factor*(1-k*Math.exp(-beta*s/hCoupling));
}

function solveGap(target, w, h, er, t, model, h2, er2) {
    let z0;
    let hCoupling = h;
    if (model === 'stripline') {
        const hb = h2 > 0 ? h2 : h;
        const erb = er2 > 1 ? er2 : er;
        z0 = striplineZ0Asym(h, hb, w, t, er, erb);
        hCoupling = (h + hb) / 2;
    } else {
        z0 = zSingle(h, w, t, er);
    }
    const [factor,k,beta]=coupling(h,h2,er,er2,model);
    if (!(z0>0 && target>0 && target<2*z0*factor)) return null;
    const q=1-target/(2*z0*factor);
    if (!(q > 0) || q >= k) return null;
    const s = -(hCoupling / beta) * Math.log(q / k);
    if (!(s > 0) || !Number.isFinite(s)) return null;
    return { s, z: zDiff(h, w, s, t, er, model, h2, er2) };
}

function sensitivity(p) {
    if (p.z == null) return null;
    const base = p.z;
    const zAt = (w, h, er, t) => zDiff(h, w, p.solveGap, t, er, p.model, p.h2Mil, p.er2)??NaN;
    const items = [
        { label: '线宽 w', pct: Math.abs(zAt(p.width * 1.1, p.h1Mil || p.hMil, p.er1 || p.er, p.tMil) - base) / base * 100 },
        { label: '介质 h', pct: Math.abs(zAt(p.width, (p.h1Mil || p.hMil) * 1.1, p.er1 || p.er, p.tMil) - base) / base * 100 },
        { label: 'εr', pct: Math.abs(zAt(p.width, p.h1Mil || p.hMil, (p.er1 || p.er) * 1.1, p.tMil) - base) / base * 100 },
        { label: '铜厚 t', pct: Math.abs(zAt(p.width, p.h1Mil || p.hMil, p.er1 || p.er, p.tMil * 1.1) - base) / base * 100 },
    ].filter((x) => Number.isFinite(x.pct));
    items.sort((a, b) => b.pct - a.pct);
    return items.length?items:null;
}

function recommend(target, h, er, t, model, h2, er2) {
    let best = null;
    for (let w = 4; w <= 20; w += 0.5) {
        for (let s = 4; s <= 20; s += 0.5) {
            if(!inRange(w,s,h,model,h2)) continue;
            const z = zDiff(h, w, s, t, er, model, h2, er2);
            if (z == null) continue;
            const err = Math.abs(z - target);
            const score = err + (w < 5 ? 0.4 : 0) + (s < 5 ? 0.4 : 0);
            if (!best || score < best.score) best = { w, s, z, err, score };
        }
    }
    if (!best) return null;
    if (best.err > target * 0.04) return null;
    return { w: best.w, s: best.s, z: best.z };
}

function solveWidth(target, gap, h, er, t, model, h2, er2) {
    if (!(target > 0) || !(gap > 0)) return null;
    const calc = (w) => zDiff(h, w, gap, t, er, model, h2, er2);
    const zMinW = calc(1);
    if (zMinW == null) return null;
    // 先收缩到公式有效（各单端阻抗与差分阻抗均 >0）的线宽区间，再做二分。
    let hi = 80;
    if(calc(hi)==null){
        let valid=1;
        for(let i=0;i<54;i++){
            const mid=(hi+valid)/2;
            if(calc(mid)==null)hi=mid;else valid=mid;
        }
        hi=valid;
    }
    if (hi <= 1) return null;
    const zMaxW = calc(hi);
    // 线宽越大，差分阻抗越低；目标超出有效范围时给出限幅结果。
    if (target >= zMinW) return { w: 1, z: zMinW, gap, clamped: true };
    if (target <= zMaxW) return { w: hi, z: zMaxW, gap, clamped: true };
    let lo = 1;
    for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        const z = calc(mid);
        if (z == null) return null;
        if (z > target) lo = mid;
        else hi = mid;
    }
    const w = (lo + hi) / 2;
    const z = calc(w);
    return z == null ? null : { w, z, gap, clamped: false };
}

"""Offline inner-layer experiment. Run from repository root with solver dependencies."""
from pathlib import Path
import itertools, json, math, sys
import numpy as np
from scipy.optimize import least_squares
from fem2d import fem_diff_inner
dest=Path(__file__).resolve().parents[2]/'data/inner_validation.json'
def samples():
    for h,(w,s),t in itertools.product((120,200,300),((6,6),(8,8),(10,7),(5,10),(7,4)),(35,)):
        yield 'fit',h,h,4.2,4.2,t,w,s
    for h,(w,s),t in itertools.product((150,240),((5,5),(7,8),(9,6),(6,12)),(35,18)):
        yield 'holdout',h,h,4.1,4.1,t,w,s
    for (a,b),(w,s) in itertools.product(((80,160),(140,260),(180,500)),((6,6),(8,8),(10,7))):
        yield 'offset',a,b,4.2,4.5,35,w,s

def predict(args,coef):
    h,h2,e,e2,t,w,s=args
    w*=25.4
    s*=25.4
    scale,k,beta=coef
    def single(h,e):
        return scale*60/math.sqrt(e)*math.log(4*(2*h+t)/(.67*math.pi*(.8*w+t)))
    z1,z2=single(h,e),single(h2,e2)
    return 4*z1*z2/(z1+z2)*(1-k*math.exp(-beta*s/((h+h2)/2)))
def compare(rows):
    old=[1.093,.42,1.45]
    def residual(x,group):
        return np.array([predict(r['input'],x)/r['fem']-1 for r in rows if r['set']==group])
    new=least_squares(residual,old,args=('fit',),bounds=([.75,.05,.4],[1.3,.8,3])).x.round(5)
    for c in (old,new):
        print('coefficients',c)
        for group in ['fit','holdout','offset']:
            err=np.abs(residual(c,group))*100
            print(group,len(err), 'MAPE %.3f%% max %.3f%%'%(err.mean(),err.max()))
    sys.path.insert(0,str(dest.parents[1]))
    from scripts.impedance_reference import differential_z
    print('deployed blend')
    for group in ['fit','holdout','offset']:
        errors=[]
        for r in rows:
            if r['set']!=group: continue
            a,b,e,f,t,w,s=r['input']
            z=differential_z(a/25.4,w,s,t/25.4,e,'stripline',b/25.4,f)
            errors.append(100*abs(z/r['fem']-1))
        print(group,len(errors), 'MAPE %.3f%% max %.3f%%'%(np.mean(errors),max(errors)))
if __name__=='__main__':
    if '--solve' in sys.argv:
        rows=[]
        for i,(group,*args) in enumerate(samples()):
            z=fem_diff_inner(*args,resolution=12)['z']
            rows.append(dict(set=group,input=args,fem=z,resolution=12))
            print(i+1,group,z,flush=True)
        dest.write_text(json.dumps(rows,indent=2)+'\n',encoding='utf8')
    compare(json.loads(dest.read_text(encoding='utf8')))

"""هيكل كرتوني جديد ياخذ حركات اللاعبين القديمة: راس كبير، أطراف قصيرة وناعمة"""
import json,struct,numpy as np
D=open('/home/claude/bl/player72.glb','rb').read();n=struct.unpack('<I',D[12:16])[0];J=json.loads(D[20:20+n]);BIN=D[20+n+8:]
CT={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i];b=J['bufferViews'][a['bufferView']];o=b.get('byteOffset',0)+a.get('byteOffset',0);k=NC[a['type']];st=b.get('byteStride',0);t=CT[a['componentType']]
    if st and st!=k*np.dtype(t).itemsize:return np.stack([np.frombuffer(BIN,t,k,o+q*st) for q in range(a['count'])])
    return np.frombuffer(BIN,t,a['count']*k,o).reshape(a['count'],k).copy()
def qm(q):
    q=np.asarray(q,float);x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def mq(M):
    from scipy.spatial.transform import Rotation as R
    s=M.shape[:-2];return R.from_matrix(M.reshape(-1,3,3)).as_quat().reshape(*s,4)
N=J['nodes'];name={i:x['name'] for i,x in enumerate(N) if i<31};idx={v:k for k,v in name.items()};par={}
for i in range(31):
    for c in N[i].get('children',[]):par[name[c]]=name[i]
order=[];
def walk(i):
    order.append(name[i]);[walk(c) for c in N[i].get('children',[])]
walk(idx['Hips'])
T0={b:np.array(N[idx[b]].get('translation',[0,0,0]),float) for b in order};Q0={b:qm(N[idx[b]].get('rotation',[0,0,0,1])) for b in order}
# وضعية الراحة القديمة
RW={};RP={}
for b in order:
    p=par.get(b)
    RW[b]=Q0[b] if p is None else RW[p]@Q0[b];RP[b]=T0[b] if p is None else RP[p]+RW[p]@T0[b]
def clips():
    out={}
    for a in J['animations']:
        L={};tr=None;t=None
        for c in a['channels']:
            s=a['samplers'][c['sampler']];v=acc(s['output']).astype(float);b=name.get(c['target']['node'])
            if b is None:continue
            if c['target']['path']=='rotation':L[b]=v
            elif b=='Hips':tr=v
            t=acc(s['input'])[:,0]
        F=len(t);W={}
        for b in order:
            q=L.get(b);q=np.tile(Q0[b],(F,1,1)) if q is None else (np.tile(qm(q[0]),(F,1,1)) if len(q)!=F else qm(q))
            p=par.get(b);W[b]=q if p is None else W[p]@q
        out[a['name']]=dict(t=t,D={b:W[b]@RW[b].T for b in order},r=tr if tr is not None and len(tr)==F else np.tile(T0['Hips'],(F,1)))
    return out
if __name__=='__main__':
    for b in order:print(b,par.get(b),RP[b].round(3))
    C=clips()
    for k,c in C.items():print(k,len(c['t']),c['r'].min(0).round(2),c['r'].max(0).round(2))

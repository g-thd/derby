from mesh import *
def main(out='toon.glb'):
    J={'asset':{'version':'2.0','generator':'hosa'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'rig','children':[]}],'meshes':[],'accessors':[],'bufferViews':[],'materials':[],'skins':[],'animations':[]};buf=bytearray()
    def add(a,typ,ct,target=None,mm=False):
        a=np.ascontiguousarray(a);
        while len(buf)%4:buf.append(0)
        J['bufferViews'].append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,**({'target':target} if target else {})});buf.extend(a.tobytes());x={'bufferView':len(J['bufferViews'])-1,'componentType':ct,'count':len(a),'type':typ}
        if mm:x['min']=[float(v) for v in np.atleast_1d(a.min(0))];x['max']=[float(v) for v in np.atleast_1d(a.max(0))]
        J['accessors'].append(x);return len(J['accessors'])-1
    NI={}
    for b in BN:NI[b]=len(J['nodes']);J['nodes'].append({'name':b,'translation':[float(x) for x in BP[b]-(BP[PA[b]] if PA[b] else 0)]})
    for b in BN:
        if PA[b]:J['nodes'][NI[PA[b]]].setdefault('children',[]).append(NI[b])
    J['nodes'][0]['children'].append(NI['Hips']);ib=np.tile(np.eye(4,dtype=np.float32),(len(BN),1,1))
    for i,b in enumerate(BN):
        if b in LEAF:A=arm_frame(b);ib[i,:3,:3]=A;ib[i,3,:3]=-(A.T@BP[b]);J['nodes'][NI[b]]['rotation']=[float(x) for x in mq(A[None])[0]]
        else:ib[i,3,:3]=-BP[b]
    J['skins'].append({'joints':[NI[b] for b in BN],'skeleton':NI['Hips'],'inverseBindMatrices':add(ib.reshape(-1,16),'MAT4',5126)})
    G,H=build()
    for k,m in{**G,**H}.items():
        J['materials'].append({'name':k});at={'POSITION':add(m.V.astype(np.float32),'VEC3',5126,34962,True),'NORMAL':add(m.N.astype(np.float32),'VEC3',5126,34962)}
        if m.UV is not None:at['TEXCOORD_0']=add(m.UV.astype(np.float32),'VEC2',5126,34962)
        if m.bone is None:
            o=np.argsort(-m.W,1)[:,:4];w=np.take_along_axis(m.W,o,1);w/=w.sum(1,keepdims=True);o[w<1e-5]=0;w[w<1e-5]=0;at['JOINTS_0']=add(o.astype(np.uint8),'VEC4',5121,34962);at['WEIGHTS_0']=add(w.astype(np.float32),'VEC4',5126,34962)
        J['meshes'].append({'name':k,'primitives':[{'attributes':at,'indices':add(m.T.astype(np.uint32).reshape(-1),'SCALAR',5125,34963),'material':len(J['materials'])-1}]});n=len(J['nodes']);J['nodes'].append({'name':k,'mesh':len(J['meshes'])-1,**({'skin':0} if m.bone is None else {})})
        J['nodes'][0 if m.bone is None else NI[m.bone]].setdefault('children',[]).append(n)
    C=clips();import skel;skel.ALL=C
    for nm,c in C.items():
        o=conv(c,nm);W,P=o['W'],o['P'];ti=add(o['t'].astype(np.float32),'SCALAR',5126,None,True);A={'name':nm,'channels':[],'samplers':[]}
        def ch(b,path,v):
            A['samplers'].append({'input':ti,'output':add(v.astype(np.float32),'VEC4' if path=='rotation' else 'VEC3',5126),'interpolation':'LINEAR'});A['channels'].append({'sampler':len(A['samplers'])-1,'target':{'node':NI[b],'path':path}})
        for b in BN:
            if b.endswith('Shoulder'):continue
            if b in LEAF:
                if nm[0]=='d':k=o['st']['Left' if b[0]=='L' else 'Right'][1 if 'Fore' in b else 0];ch(b,'scale',np.stack([1/np.sqrt(np.maximum(k,1))*.35+.65,k,1/np.sqrt(np.maximum(k,1))*.35+.65],1))
                continue
            L=W[b] if not PA[b] else np.swapaxes(W[PA[b]],1,2)@W[b];q=mq(L);d=(q[1:]*q[:-1]).sum(1);s=np.concatenate([[1],np.cumprod(np.where(d<0,-1,1))]);ch(b,'rotation',q*s[:,None])
            if b=='Hips':ch(b,'translation',P[b])
            elif (b.endswith('Arm') and not b.endswith('ForeArm')) or (nm[0]=='d' and b.endswith(('ForeArm','Hand'))):ch(b,'translation',ap(np.swapaxes(W[PA[b]],1,2),P[b]-P[PA[b]]))
        J['animations'].append(A)
        if nm=='kick':
            i=int(round(1.88*90));
            for s in('Right','Left'):
                tip=P[s+'ToeBase'][i]+W[s+'ToeBase'][i]@np.array([0,0,.07]);print('kick contact',s,'tip',tip.round(3),'foot',P[s+'Foot'][i].round(3))
    while len(buf)%4:buf.append(0)
    J['buffers']=[{'byteLength':len(buf)}];j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(out,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(j)+8+len(buf))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(buf))+b'BIN\0'+bytes(buf))
main()

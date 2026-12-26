from rig import *
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def minrot(a,b):
    """دوران أقصر من a إلى b (مصفوفات)"""
    a=nz(np.asarray(a,float));b=nz(np.asarray(b,float));a=np.broadcast_to(a,b.shape);v=np.cross(a,b);c=(a*b).sum(-1);k=1/np.maximum(1+c,1e-4)
    K=np.zeros(b.shape[:-1]+(3,3));K[...,0,1]=-v[...,2];K[...,0,2]=v[...,1];K[...,1,0]=v[...,2];K[...,1,2]=-v[...,0];K[...,2,0]=-v[...,1];K[...,2,1]=v[...,0];return np.eye(3)+K+(K@K)*k[...,None,None]
ap=lambda M,v:np.einsum('...ij,...j->...i',M,v)
# أبعاد الشخصية بالمتر
LT,LS,HA=.285,.275,.115;HX=.088;HIPY=HA+LS+LT   # فخذ، ساق، ارتفاع الكاحل
SX,SY=.165,1.055;LU,LF=.235,.225;NY=1.115;HC=np.array([0,.305,.0])
Y={'Hips':HIPY+.01,'LowerBack':HIPY+.08,'Spine':HIPY+.18,'Spine1':HIPY+.28,'Neck':NY-.03,'Head':NY}
AD=nz(np.array([.62,-.785,0.]))  # اتجاه اليد بوضعية الراحة
BONES=[('Hips',None,(0,Y['Hips'],0)),('LowerBack','Hips',(0,Y['LowerBack'],0)),('Spine','LowerBack',(0,Y['Spine'],0)),('Spine1','Spine',(0,Y['Spine1'],0)),('Neck','Spine1',(0,Y['Neck'],0)),('Head','Neck',(0,Y['Head'],0))]
for s,g in(('Left',1),('Right',-1)):
    S=np.array([g*SX,SY,0]);d=AD*[g,1,1];H=np.array([g*HX,HIPY,0])
    BONES+=[(s+'Shoulder','Spine1',(g*.05,SY,0)),(s+'Arm',s+'Shoulder',S),(s+'ForeArm',s+'Arm',S+d*LU),(s+'Hand',s+'ForeArm',S+d*(LU+LF))]
    BONES+=[(s+'UpLeg','Hips',H),(s+'Leg',s+'UpLeg',H-[0,LT,0]),(s+'Foot',s+'Leg',H-[0,LT+LS,0]),(s+'ToeBase',s+'Foot',(H-[0,LT+LS,0])*[1,0,1]+[0,.05,.115])]
BONES+=[(s+b+'S',s+b,None) for s in('Left','Right') for b in('Arm','ForeArm')]
_p={b:p for b,_,p in BONES};BONES=[(b,q,p if p is not None else _p[q]) for b,q,p in BONES];LEAF=[b for b,_,_ in BONES if b.endswith('ArmS')]
def arm_frame(b):
    g=1 if b.startswith('Left') else -1;y=nz(AD*[g,1,1]);z=np.array([0,0,1.]);x=np.cross(y,z);return np.stack([x,y,z],1)
BP={b:np.array(p,float) for b,_,p in BONES};PA={b:p for b,p,_ in BONES};BN=[b for b,_,_ in BONES]
K=(LT+LS)/( .489+.479)  # نسبة الطول
def frame(f,t):f=nz(f);t=nz(t-f*(t@f));return np.stack([f,t,np.cross(f,t)],1)
ALL=None
def SADC(c):
    '''زعلان: راس نازل ويدين مرخية'''
    I=ALL['idle'];n=len(c['t']);D={b:v[:n].copy() for b,v in I['D'].items()};r=I['r'][:n].copy();t=np.linspace(0,2*np.pi,n);r=r-0
    def rx(a):a=np.radians(a);z=0*a;o=z+1;return np.stack([np.stack([o,z,z],-1),np.stack([z,np.cos(a),-np.sin(a)],-1),np.stack([z,np.sin(a),np.cos(a)],-1)],-2)
    def ry(a):a=np.radians(a);z=0*a;o=z+1;return np.stack([np.stack([np.cos(a),z,np.sin(a)],-1),np.stack([z,o,z],-1),np.stack([-np.sin(a),z,np.cos(a)],-1)],-2)
    k=dict(LowerBack=4,Spine=9,Spine1=14,LeftShoulder=14,RightShoulder=14,LeftArm=-2,RightArm=-2,LeftForeArm=-10,RightForeArm=-10,LeftHand=-6,RightHand=-6,Neck=20,Head=26)
    for b,a in k.items():
        for q in ([b] if b in D else []):D[q]=rx(np.full(n,float(a))+1.5*np.sin(t))@(ry(9*np.sin(2*t)) if b=='Head' else np.eye(3))@I['D'][q][:1]
    for b in D:
        if b not in k:D[b]=np.repeat(I['D'][b][:1],n,0)
    r=np.repeat(I['r'][:1],n,0);return dict(t=c['t'],D=D,r=r)
def conv(c,nm):
    if nm=='sad':c=SADC(c)
    D,r=c['D'],c['r'];F=len(r);W={}
    for b in('Hips','LowerBack','Spine','Spine1'):W[b]=D[b]
    W['Neck']=D['Neck'];W['Head']=D['Head']
    P={};root=r*K;root[:,1]=r[:,1]*K+(HA+.012-.079*K)
    off=lambda b:BP[b]-BP[PA[b]]
    dive=nm[0]=='d' and nm!='dance';fr=np.arange(F)/90.
    for pas in range(2):
        P['Hips']=root+0
        for b in('LowerBack','Spine','Spine1','Neck','Head'):P[b]=P[PA[b]]+ap(W[PA[b]],off(b))
        if pas==0:
            lo=(P['Head']+ap(W['Head'],HC))[:,1]-.37;lift=np.maximum(0,-lo+.0)
            if dive or nm=='flip':
                k=np.exp(-.5*(np.arange(-10,11)/4.)**2);k/=k.sum();lift=np.convolve(np.pad(np.maximum.accumulate(lift) if dive else lift,10,'edge'),k,'valid');root=root+np.stack([0*lift,lift,0*lift],1)
    hc=P['Head']+ap(W['Head'],HC);fw=ap(W['Head'],np.array([0,0,1.]))
    E={}
    for s,g in(('Left',1),('Right',-1)):
        W[s+'Shoulder']=W['Spine1'];P[s+'Shoulder']=P['Spine1']+ap(W['Spine1'],off(s+'Shoulder'));S=P[s+'Shoulder']+ap(W['Spine1'],off(s+'Arm'));P[s+'Arm']=S
        # حركة الكتف القديمة تطلع كإزاحة بسيطة
        sh=ap(D[s+'Shoulder'],RP[s+'Arm']-RP[s+'Shoulder'])-ap(D['Spine1'],RP[s+'Arm']-RP[s+'Shoulder']);S=S+sh*.45;P[s+'Arm']=S
        u=ap(D[s+'Arm'],nz(RP[s+'ForeArm']-RP[s+'Arm']));f=ap(D[s+'ForeArm'],nz(RP[s+'Hand']-RP[s+'ForeArm']))
        st=np.zeros(F)
        if dive:st=np.clip((fr-.14)/.30,0,1);st=st*st*(3-2*st);en=np.clip((fr-.95)/.5,0,1);en=en*en*(3-2*en);st=st*(1-en*.75)*.80
        lu=(LU*(1+st))[:,None];lf=(LF*(1+st))[:,None];X=ap(W['Head'],np.array([g*1.,0,0]))
        def push(p,c,R,bias):
            d=p-c;L=np.linalg.norm(d,axis=1,keepdims=True);n=nz(d+bias*.10);k=np.maximum(0,R-L);k=(k+np.sqrt(k*k+0))/2;return p+n*k
        ch=P['Spine']+ap(W['Spine'],np.array([0,.09,0]))
        for q in range(8):
            Ep=S+u*lu;Ep=push(Ep,hc,.405,X+fw*.7);
            # الجذع كبسولة
            ax=P['Neck']-P['Hips'];t=np.clip(((Ep-P['Hips'])*ax).sum(1)/(ax*ax).sum(1),0,1)[:,None];Ep=push(Ep,P['Hips']+ax*t,.235,ap(W['Spine'],np.array([g*1.,0,0]))*2);u=nz(Ep-S);Ep=S+u*lu
            H=Ep+f*lf;H=push(H,hc,.445,X+fw*1.2);t=np.clip(((H-P['Hips'])*ax).sum(1)/(ax*ax).sum(1),-.1,1)[:,None];H=push(H,P['Hips']+ax*t,.245,ap(W['Spine'],np.array([g*.8,0,1.])))
            m=(Ep+H)/2;m2=push(m,hc,.41,X+fw);H=H+(m2-m)*1.4;f=nz(H-Ep)
        Lu,Lf=lu[:,0],lf[:,0]
        if dive:
            tr={'dLH':.64,'dRH':.64,'dLL':.60,'dRL':.60,'dCH':.52,'dCL':.42}[nm];s1=lambda a,b:(lambda x:x*x*(3-2*x))(np.clip((fr-a)/(b-a),0,1));w=(s1(.08,tr-.05)*(1-s1(tr+.20,tr+.55)))[:,None];Up=ap(W['Head'],np.array([0,1.,0]));low=nm=='dCL'
            Q=hc+(Up*.50+fw*.20 if not low else -Up*.42+fw*.44)+X*.115;H=H*(1-w)+Q*w;E2=(S+H)/2+nz(X*1.+fw*.35-Up*(.1 if not low else -.1))*np.maximum(.10,.30-np.linalg.norm(H-S,axis=1)[:,None]*.18)
            Ep=Ep*(1-w)+E2*w
            for q in range(3):Ep=push(Ep,hc,.42,X+fw*.5)
            Lu=np.linalg.norm(Ep-S,axis=1);Lf=np.linalg.norm(H-Ep,axis=1);u=nz(Ep-S);f=nz(H-Ep);lu=Lu[:,None];lf=Lf[:,None]
        E[s]=(Lu/LU,Lf/LF)
        W[s+'Arm']=minrot(ap(W['Spine1'],AD*[g,1,1]),u)@W['Spine1'];W[s+'ForeArm']=minrot(u,f)@W[s+'Arm'];P[s+'ForeArm']=S+u*lu;P[s+'Hand']=P[s+'ForeArm']+f*lf
        fr0=frame(RP[s+'HandFinger1']-RP[s+'Hand'],RP[s[0]+'Thumb']-RP[s+'Hand']);fr1=frame(AD*[g,1,1],np.array([0,0,1.]))
        # اليد القديمة بعد تصحيح اتجاه الساعد
        f0=ap(D[s+'ForeArm'],nz(RP[s+'Hand']-RP[s+'ForeArm']));Wh=minrot(f0,f)@(D[s+'Hand']@(fr0@fr1.T));W[s+'Hand']=Wh
        H0=P['Hips']+ap(W['Hips'],off(s+'UpLeg'));P[s+'UpLeg']=H0;a=ap(D[s+'UpLeg'],nz(RP[s+'Leg']-RP[s+'UpLeg']));b=ap(D[s+'Leg'],nz(RP[s+'Foot']-RP[s+'Leg']));dn=np.array([0,-1.,0])
        W[s+'UpLeg']=minrot(ap(W['Hips'],dn),a)@W['Hips'];W[s+'Leg']=minrot(a,b)@W[s+'UpLeg'];P[s+'Leg']=H0+a*LT;P[s+'Foot']=P[s+'Leg']+b*LS
        t=RP[s+'ToeBase']-RP[s+'Foot'];yw=np.arctan2(t[0],t[2]);Ry=np.array([[np.cos(yw),0,np.sin(yw)],[0,1,0],[-np.sin(yw),0,np.cos(yw)]]);W[s+'Foot']=D[s+'Foot']@Ry;W[s+'ToeBase']=D[s+'ToeBase']@Ry;P[s+'ToeBase']=P[s+'Foot']+ap(W[s+'Foot'],off(s+'ToeBase'))
    if dive:
        # الكف توصل للكورة بالضبط لحظة الصد
        tr={'dLH':.64,'dRH':.64,'dLL':.60,'dRL':.60,'dCH':.52,'dCL':.42}[nm];i=int(round(tr*90));M=(P['LeftHand'][i]+P['RightHand'][i])/2;T=np.array([{'L':2.74,'R':-2.74,'C':0}[nm[1]],{'LH':1.93,'RH':1.93,'LL':.31,'RL':.31,'CH':2.12,'CL':.38}[nm[1:]],M[2]])-M
        ss=lambda a,b:(lambda x:x*x*(3-2*x))(np.clip((fr-a)/(b-a),0,1));ex=ss(.10,tr);ey=ss(.14,tr)*(1-ss(tr+.02,tr+.42));mv=np.stack([T[0]*ex,T[1]*ey,0*ex],1);print(nm,'offset',T.round(2),'hands',M.round(2),'gap',np.linalg.norm(P['LeftHand'][i]-P['RightHand'][i]).round(2))
        for b in P:P[b]=P[b]+mv
    # الأرض: أوطى نقطة من الجزمة
    lo=np.full(F,9.)
    for s in('Left','Right'):
        for q in((0,-HA,-.075),(0,-HA,.10),(.05,-HA,.05),(-.05,-HA,.05)):lo=np.minimum(lo,(P[s+'Foot']+ap(W[s+'Foot'],np.array(q)))[:,1])
        for q in((0,-.05,.10),(.04,-.05,.05)):lo=np.minimum(lo,(P[s+'ToeBase']+ap(W[s+'ToeBase'],np.array(q)))[:,1])
    up=np.maximum(0,-lo);k=np.exp(-.5*(np.arange(-8,9)/3.)**2);k/=k.sum();up=np.maximum(up,np.convolve(np.pad(up,8,'edge'),k,'valid'))
    if nm in('idle','walk','cheer','sad','pump','kidle','run','fly'):up=np.convolve(np.pad(-lo,8,'wrap' if nm!='x' else 'edge'),k,'valid') if nm in('idle','sad','pump','kidle') else up
    sh=np.zeros((F,3));sh[:,1]=up
    for b in P:P[b]=P[b]+sh
    return dict(t=(c['t']-c['t'][0])*.8,W=W,P=P,st=E)

import sys;sys.path.insert(0,'/home/claude/mz')
from skel import *
from sculpt import Sdf,rot,look,lin
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def smooth_normals(V,T):
    n=np.zeros_like(V);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);[np.add.at(n,T[:,k],f) for k in range(3)];return nz(n)
class M:
    def __init__(s,V,T,N=None,UV=None,C=None,W=None,bone=None):s.V=np.asarray(V,float);s.T=np.asarray(T,int);s.N=smooth_normals(s.V,s.T) if N is None else N;s.UV=UV;s.C=C;s.W=W;s.bone=bone
def join(*L):
    o=0;V,T,N,U,C,W=[],[],[],[],[],[]
    for m in L:V.append(m.V);T.append(m.T+o);N.append(m.N);U.append(m.UV);C.append(m.C);W.append(m.W);o+=len(m.V)
    c=lambda x:None if any(i is None for i in x) else np.concatenate(x);return M(np.concatenate(V),np.concatenate(T),np.concatenate(N),c(U),c(C),c(W))
def tube(path,rad,seg=20,cap0=True,cap1=True,sq=None,U=None):
    """أنبوب ناعم حول مسار، بأغطية مدورة. rad: (n,) أو (n,2). يرجع أيضًا نسبة الموضع لكل راس"""
    P=np.asarray(path,float);n=len(P);r=np.asarray(rad,float);r=np.stack([r,r],1) if r.ndim==1 else r;t=nz(np.gradient(P,axis=0));a=np.array([0,0,1.]) if U is None else np.array(U,float);u=nz(a-t*(t@a)[:,None]);w=np.cross(t,u);th=np.linspace(0,2*np.pi,seg,endpoint=False);R=[];S=[]
    def ring(p,u,w,rx,ry,s):
        c,d=np.cos(th),np.sin(th)
        if sq:c,d=np.sign(c)*np.abs(c)**sq,np.sign(d)*np.abs(d)**sq
        R.append(p+np.outer(d*rx,w)+np.outer(c*ry,u));S.append(np.full(seg,s))
    if cap0:
        for q in (.98,.8,.5):ring(P[0]-t[0]*r[0].min()*q*cap0,u[0],w[0],r[0,0]*np.sqrt(1-q*q),r[0,1]*np.sqrt(1-q*q),0.)
    for i in range(n):ring(P[i],u[i],w[i],r[i,0],r[i,1],i/(n-1))
    if cap1:
        for q in (.5,.8,.98):ring(P[-1]+t[-1]*r[-1].min()*q*cap1,u[-1],w[-1],r[-1,0]*np.sqrt(1-q*q),r[-1,1]*np.sqrt(1-q*q),1.)
    m=len(R);V=np.concatenate(R+[[R[0].mean(0)],[R[-1].mean(0)]]);S=np.concatenate(S+[[0.],[1.]]);T=[];k=seg
    for i in range(m-1):
        for j in range(k):a,b,c,d=i*k+j,i*k+(j+1)%k,(i+1)*k+j,(i+1)*k+(j+1)%k;T+=[(a,b,c),(b,d,c)]
    for j in range(k):T+=[(m*k,(j+1)%k,j),(m*k+1,(m-1)*k+j,(m-1)*k+(j+1)%k)]
    V=np.array(V);T=np.array(T);c=V.mean(0);vol=np.einsum('ij,ij->i',V[T[:,0]]-c,np.cross(V[T[:,1]]-c,V[T[:,2]]-c)).sum()
    if vol<0:T=T[:,::-1]
    return M(V,T),S
def wts(n,d):
    W=np.zeros((n,len(BN)))
    for b,v in d.items():W[:,BN.index(b)]=v
    return W/np.maximum(W.sum(1,keepdims=True),1e-9)
def spline(P,k=9):
    """منحنى ناعم يمر بالنقاط"""
    from scipy.interpolate import PchipInterpolator as I
    P=np.asarray(P,float);t=np.arange(len(P));return np.stack([I(t,P[:,i])(np.linspace(0,len(P)-1,(len(P)-1)*k+1)) for i in range(P.shape[1])],1)
def sdfm(s,h,bone=None,mirror=False):
    V,T,C,_=s.mesh(h);V=V.astype(float);e=1e-3;G=np.stack([s.ev((V+np.eye(3)[i]*e).astype(np.float32))-s.ev((V-np.eye(3)[i]*e).astype(np.float32)) for i in range(3)],1);N=nz(G);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    if (np.einsum('ij,ij->i',f,N[T[:,0]])).mean()<0:T=T[:,::-1]
    return M(V,T,N,C=np.clip(C,0,1),bone=bone)
# ---------- الجسم ----------
y0,y1=HIPY-.055,NY+.0
def torso_w(y):
    k=[('Hips',HIPY),('LowerBack',HIPY+.10),('Spine',HIPY+.20),('Spine1',HIPY+.31)];d={};ys=[a for _,a in k]
    for i,(b,c) in enumerate(k):
        w=np.ones_like(y)
        if i:w=w*np.clip((y-ys[i-1])/(c-ys[i-1]),0,1)
        if i<len(k)-1:w=w*np.clip((ys[i+1]-y)/(ys[i+1]-c),0,1)
        d[b]=w
    return d
def torso():
    q=spline([(HIPY-.070,.168,.132),(HIPY-.045,.186,.150),(HIPY+.06,.186,.152),(HIPY+.18,.182,.150),(HIPY+.29,.176,.143),(NY-.055,.150,.125),(NY-.012,.100,.088),(NY+.02,.055,.05)],5);m,_=tube(np.stack([0*q[:,0],q[:,0],0*q[:,0]],1),q[:,1:],36,.25,.3,sq=.88);y=m.V[:,1];m.W=wts(len(y),torso_w(y))
    # خريطة: النصف الأول قدام والثاني ورا
    fr=m.V[:,2]>=0;sx=.21;u=np.where(fr,.25+m.V[:,0]/sx*.25*.98,.75-m.V[:,0]/sx*.25*.98);v=1-np.clip((y-(HIPY-.09))/(NY+.03-(HIPY-.09)),0,1);m.UV=np.stack([u,v],1);return split(m)
def split(m,key=None):
    """نفصل المثلثات اللي بين الوجه والظهر عشان الخريطة ما تنسحب"""
    z=m.V[m.T][:,:,2].mean(1)>=0;V,T,N,U,W=[],[],[],[],[];o=0
    for side in(True,False):
        t=m.T[z==side];i,inv=np.unique(t,return_inverse=True);x=m.V[i];u=m.UV[i].copy();sx=.21;u[:,0]=(.25+x[:,0]/sx*.245) if side else (.75-x[:,0]/sx*.245);V.append(x);N.append(m.N[i]);U.append(u);W.append(m.W[i]);T.append(inv.reshape(-1,3)+o);o+=len(i)
    return M(np.concatenate(V),np.concatenate(T),np.concatenate(N),np.concatenate(U),None,np.concatenate(W))
def arm(s,g,a,b,ra,rb,seg=16,c0=1,c1=1,n=22,jw=.055):
    d=AD*[g,1,1];S=BP[s+'Arm'];L=np.linspace(a,b,n);r=np.interp(L,[a,b],[ra,rb]);m,t=tube(S+L[:,None]*d,r,seg,c0,c1);x=(m.V-S)@d;e=ss(LU-jw,LU+jw,x);sh=ss(-.07,.045,x);m.W=wts(len(x),{'Spine1':(1-sh)*.8,s+'ArmS':sh*(1-e)+(1-sh)*.2,s+'ForeArmS':e});return m
def sleeve(s,g,b=.150,r=(.066,.088)):m=arm(s,g,-.030,b,*r,18,1,.10,12);return m
def leg(s,g,a,b,rad,seg=18,c0=1,c1=1,n=26,jw=.065,hip=False):
    H=BP[s+'UpLeg'];d=np.array([0,-1.,0]);L=np.linspace(a,b,n);r=np.interp(L,np.linspace(a,b,len(rad)),rad);m,_=tube(H+L[:,None]*d,r,seg,c0,c1);x=(m.V-H)@d;k=ss(LT-jw,LT+jw,x);f=ss(LT+LS-.035,LT+LS+.035,x);h=ss(-.06,.06,x) if hip else np.ones_like(x);m.W=wts(len(x),{'Hips':1-h,s+'UpLeg':h*(1-k),s+'Leg':k*(1-f),s+'Foot':f*1.});return m
def shorts():
    q=spline([(HIPY-.085,.06,.05),(HIPY-.075,.150,.115),(HIPY-.03,.178,.140),(HIPY+.05,.172,.138)],5);m,_=tube(np.stack([0*q[:,0],q[:,0],0*q[:,0]],1),q[:,1:],30,.1,.1,sq=.9);m.W=wts(len(m.V),{'Hips':1.});return join(m,*[leg(s,g,-.03,.165,(.088,.096,.104,.108),20,.3,.08,12,hip=True) for s,g in(('Left',1),('Right',-1))])
def shoe(g):
    s=Sdf();s.col='#ffffff';a=.0
    # المقاس: الكاحل عند الصفر، النعل عند -HA
    b=-HA
    s.ell((0,b+.052,.075),(.072,.056,.098));s.ell((0,b+.056,-.020),(.060,.060,.062),k=.05);s.cone((0,b+.06,-.012),(0,b+.125,-.008),.055,.050,k=.04)
    s._a(2,(0,b-.03,.03),(.3,.045,.4),.0,op=1,k=.004)
    return s
def sole(g):
    s=Sdf();s.col='#ffffff';b=-HA
    s.ell((0,b+.018,.078),(.082,.030,.108));s.ell((0,b+.018,-.026),(.068,.030,.070),k=.05);s._a(2,(0,b-.05,.03),(.3,.05,.4),.0,op=1,k=.006);s._a(2,(0,b+.09,.03),(.3,.058,.4),.0,op=1,k=.010);return s
def foot_w(m,s):
    V=m.V;t=ss(.075,.150,V[:,2]);m.V=V+BP[s+'Foot'];m.W=wts(len(V),{s+'Foot':1-t,s+'ToeBase':t});return m
def hand(g,k=1.,glove=False):
    """كف كرتوني: الأصابع على امتداد اليد والابهام قدام"""
    s=Sdf();s.col='#ffffff';d=AD*[g,1,1];f=np.array([0,0,1.]);n=np.cross(d,f);R=np.stack([n,f,d],1);q=lambda x,y,z:tuple(R@np.array([x,y,z])*k)
    s._a(0,q(0,.0,.052),(.034*k,.058*k,.058*k),R=R)
    for y,L,r in((.036,.112,.0205),(.0,.122,.0215),(-.036,.108,.0200)):s.cone(q(0,y,.06),q(-.012*g*0,y*1.28,L),r*k,r*.95*k,k=.012*k)
    s.cone(q(0,.040,.028),q(0,.088,.066),.021*k,.0195*k,k=.016*k)
    if glove:s.cone(q(0,0,-.045),q(0,0,.005),.054*k,.050*k,k=.012)
    return s
# ---------- الراس ----------
def head():
    s=Sdf();s.col='#ffffff';s.ell((0,.335,-.005),(.340,.325,.305));s.ell((0,.185,.012),(.292,.200,.268),k=.10)
    for x in(1,-1):s.ell((x*.335,.215,-.030),(.052,.080,.040),R=rot(0,0,-x*8),k=.012)
    return s
def skull(s,g=.02,back=0,**k):s.ell((0,.335,-.005),(.340+g,.325+g,.305+g),**k)
HW='#ffffff'
def carve(s,y=.36,z=.10,rx=.30,ry=.30,k=.02,zz=.60):
    """نفتح مكان الوجه: نقص بيضاوي قدام"""
    s._a(0,(0,y-.13,z+zz*.5),(rx,ry,zz*.62),op=1,k=k)
def H_crop(c,cH):  # شعر مرتب
    s=Sdf();s.col=c;skull(s,.030);s.ell((0,.30,-.08),(.36,.26,.262),k=.05);carve(s,.33,.12,.315,.245);s._a(2,(0,-.055,0),(.6,.20,.6),.0,op=1,k=.03)
    for a in np.linspace(-1,1,5):s.cone((a*.20-.05,.585,.18),(a*.24+.06,.560,.285-abs(a)*.03),.062,.034,k=.035,col=c)
    for x in(1,-1):s.cone((x*.352,.33,.045),(x*.348,.235,.050),.024,.014,k=.02)
    return s
def H_boy(c,cH):  # مثل رسمة موسى: فرق وخصل
    s=Sdf();s.col=c;skull(s,.034);s.ell((0,.30,-.08),(.365,.26,.262),k=.05);carve(s,.32,.12,.318,.25);s._a(2,(0,-.055,0),(.6,.20,.6),.0,op=1,k=.03)
    s.cone((-.10,.62,.16),(-.02,.500,.300),.085,.030,k=.04);s.cone((.02,.62,.16),(.20,.525,.270),.085,.032,k=.04);s.cone((.14,.58,.14),(.315,.470,.175),.075,.030,k=.04);s.cone((-.20,.58,.12),(-.24,.480,.215),.075,.035,k=.04)
    for a,b,r in(((-.20,.62,.0),(-.33,.71,.04),.04),((.10,.67,0),(.27,.72,.06),.045),((.24,.56,-.02),(.41,.57,.05),.04)):s.cone(a,b,r*1.5,r*.35,k=.05)
    for x in(1,-1):s.cone((x*.352,.33,.045),(x*.348,.225,.050),.026,.014,k=.02)
    return s
def H_curl(c,cH):
    s=Sdf();s.col=c;skull(s,.012);s.ell((0,.30,-.08),(.35,.26,.25),k=.05);carve(s,.31,.12,.318,.25);s._a(2,(0,-.045,0),(.6,.20,.6),.0,op=1,k=.03);R=np.random.default_rng(4);n=0
    G=(1+5**.5)/2
    for i in range(150):
        z=1-2*(i+.5)/150;a=2*np.pi*i/G;p=np.array([np.sqrt(1-z*z)*np.cos(a),z,np.sqrt(1-z*z)*np.sin(a)])
        q=np.array([0,.335,-.005])+p*[.350,.335,.315]
        if q[1]<.18 or (q[2]>.10 and q[1]<.505 and abs(q[0])<.33) or(q[2]>.02 and q[1]<.32):continue
        r=.062+R.random()*.022;s.ell(tuple(q),(r,r,r),k=.004,col=c)
    return s
def H_buzz(c,cH):
    s=Sdf();s.col=c;skull(s,.013);s.ell((0,.31,-.06),(.352,.25,.262),k=.04);carve(s,.335,.12,.322,.262,k=.012);s._a(2,(0,-.03,0),(.6,.20,.6),.0,op=1,k=.03)
    for x in(1,-1):s.cone((x*.345,.33,.040),(x*.343,.24,.045),.018,.012,k=.02)
    return s
def H_spike(c,cH):
    s=Sdf();s.col=c;skull(s,.024);s.ell((0,.30,-.08),(.358,.26,.262),k=.05);carve(s,.32,.12,.318,.25);s._a(2,(0,-.05,0),(.6,.20,.6),.0,op=1,k=.03);R=np.random.default_rng(2)
    for az,el,L in[(0,82,.24),(50,66,.24),(-50,66,.24),(115,60,.23),(-115,60,.23),(180,60,.22),(25,36,.21),(-25,36,.21),(75,40,.24),(-75,40,.24),(118,32,.23),(-118,32,.23),(160,28,.22),(-160,28,.22),(95,12,.18),(-95,12,.18),(140,2,.18),(-140,2,.18),(180,4,.18)]:
        a,e=np.radians(az),np.radians(el);p=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);c0=np.array([0,.335,-.01]);b=c0+p*[.30,.29,.27];s.cone(tuple(b),tuple(b+p*L+[0,.03,0]),.095,.010,k=.035)
    for x in(-.17,-.055,.06,.175):s.cone((x*.8,.565,.20),(x*1.25,.445,.290),.055,.012,k=.03)
    for x in(1,-1):s.cone((x*.352,.33,.045),(x*.348,.235,.050),.024,.012,k=.02)
    return s
def H_ghutra():
    s=Sdf();s.col='#ffffff';skull(s,.040);s.ell((0,.27,-.10),(.385,.33,.275),k=.06)
    # أطراف الغترة على الكتوف والظهر
    for x in(1,-1):s.cone((x*.345,.34,.02),(x*.375,.02,.045),.055,.075,k=.08);s.cone((x*.375,.02,.045),(x*.33,-.20,.10),.075,.045,k=.05)
    s.cone((0,.20,-.25),(0,-.16,-.21),.20,.16,k=.10);s._a(0,(0,.215,.36),(.300,.255,.42),op=1,k=.018);s._a(0,(0,-.06,.05),(.30,.24,.24),op=1,k=.03);s._a(0,(0,-.34,.0),(.245,.30,.20),op=1,k=.03)
    s.cone((-.13,.525,.292),(.0,.500,.318),.030,.026,k=.04);s.cone((.13,.525,.292),(.0,.500,.318),.030,.026,k=.04)
    return s
def H_agal():
    s=Sdf();s.col='#1f1c24'
    for y,r in((.535,.0),(.585,-.026)):
        n=40
        for i in range(n):
            a,b=2*np.pi*i/n,2*np.pi*(i+1)/n;p=lambda t:(np.sin(t)*(.326+r),y-.035*np.cos(t)*1.0,np.cos(t)*(.300+r)-.010);s.cone(p(a),p(b),.030,.030)
    return s
def H_cap(front='#ffffff'):
    s=Sdf();s.col='#ffffff';skull(s,.036);s._a(2,(0,.10,0),(.6,.285,.6),.0,op=1,k=.012);return s
def H_brim():
    s=Sdf();s.col='#ffffff';s._a(4,(0,.415,.235),(.265,.265,.022),.018,R=rot(80,0,0));s._a(2,(0,.42,-.01),(.5,.2,.215),.0,op=1,k=.01);s.ell((0,.695,-.005),(.035,.025,.035));return s
def H_capside(c):
    s=Sdf();s.col=c;skull(s,.012);s.ell((0,.30,-.08),(.348,.26,.255),k=.05);carve(s,.33,.10,.320,.30,k=.012);s._a(2,(0,-.05,0),(.6,.20,.6),.0,op=1,k=.03);s._a(2,(0,.68,0),(.6,.24,.6),.0,op=1,k=.01)
    for x in(1,-1):s.cone((x*.348,.37,.045),(x*.345,.235,.050),.022,.012,k=.02)
    return s
def H_bald(c):
    s=Sdf();s.col=c;s.ell((0,.27,-.045),(.358,.17,.285));s._a(0,(0,.25,.25),(.330,.30,.270),op=1,k=.015);s._a(2,(0,-.015,0),(.6,.17,.6),.0,op=1,k=.03);return s
def specs():
    s=Sdf();s.col='#ee2438';z=.300
    for x in(1,-1):
        n=28;p=lambda t:(x*.107+np.sign(np.cos(t))*abs(np.cos(t))**.75*.092,.317+np.sign(np.sin(t))*abs(np.sin(t))**.75*.082,z+.012-abs(x*.107+np.cos(t)*.092)**2*.9)
        for i in range(n):s.cone(p(2*np.pi*i/n),p(2*np.pi*(i+1)/n),.0135,.0135)
        s.cone((x*.197,.335,z-.022),(x*.352,.300,.03),.012,.012)
    s.cone((-.018,.33,z+.016),(.018,.33,z+.016),.012,.012);return s
# ---------- البنات ----------
def arc(s,P,r0,r1=None,n=6,**k):
    """خصلة أو طرف قماش يمشي على نقاط"""
    q=spline(P,n);R=np.linspace(r0,r1 if r1 is not None else r0,len(q))
    for i in range(len(q)-1):s.cone(tuple(q[i]),tuple(q[i+1]),float(R[i]),float(R[i+1]),**k)
def body_off(s,k=.03):s._a(0,(0,-.36,.0),(.235,.33,.195),op=1,k=k)
def part(s,top=.625,k=.035):  # فرق بالنص وخصلتين على الجنب
    for x in(1,-1):arc(s,[(x*.004,top,.150),(x*.105,.560,.262),(x*.225,.455,.262),(x*.318,.330,.165)],.062,.046,4,k=k)
def G_long():
    s=Sdf();s.col='#ffffff';skull(s,.036);s.ell((0,.28,-.09),(.375,.30,.275),k=.05);ears(s,.016);carve(s,.33,.12,.312,.262)
    s.cone((0,.24,-.20),(0,-.22,-.235),.225,.200,k=.12);s.ell((0,-.27,-.235),(.255,.13,.100),k=.08)
    for x in(1,-1):arc(s,[(x*.325,.40,.03),(x*.372,.18,.055),(x*.338,-.02,.085),(x*.378,-.20,.075),(x*.325,-.335,.07)],.066,.078,5,k=.05);s.cone((x*.33,.05,-.06),(x*.32,-.26,-.08),.10,.105,k=.09)
    body_off(s);s._a(0,(0,.13,.34),(.285,.22,.30),op=1,k=.03);part(s);return s
def G_afro():
    s=Sdf();s.col='#ffffff';skull(s,.030);s.ell((0,.30,-.08),(.36,.28,.265),k=.05);carve(s,.31,.12,.318,.25);s._a(2,(0,-.045,0),(.6,.16,.6),.0,op=1,k=.03);R=np.random.default_rng(7);G=(1+5**.5)/2
    for i in range(230):
        z=1-2*(i+.5)/230;a=2*np.pi*i/G;p=np.array([np.sqrt(1-z*z)*np.cos(a),z,np.sqrt(1-z*z)*np.sin(a)]);q=np.array([0,.375,-.035])+p*[.425,.395,.365]
        if q[1]<.045 or(q[2]>.06 and q[1]<.555 and abs(q[0])<.335) or(q[2]>.02 and q[1]<.16):continue
        t=np.arctan2(q[0],q[2]);yb=.400+.150*max(np.cos(t),-.2)
        if q[2]>-.05 and abs(q[1]-yb)<.085:
            if q[1]<yb:continue
            q[1]=yb+.085
        r=.066+R.random()*.022;s.ell(tuple(q),(r,r,r),k=.005)
    return s
def G_band():
    s=Sdf();s.col='#ffffff';T=np.radians(np.linspace(-104,104,30));p=[(np.sin(t)*.402,.400+.150*max(np.cos(t),-.2),np.cos(t)*.352-.008) for t in T]
    for a,b in zip(p[:-1],p[1:]):s.cone(a,b,.031,.031)
    return s
BRD=[(-.325,.190,.040),(-.352,.090,.085),(-.335,-.020,.135),(-.305,-.130,.170),(-.285,-.240,.180),(-.275,-.330,.178)]
def G_braidtop():
    s=Sdf();s.col='#ffffff';skull(s,.032);s.ell((0,.24,-.10),(.362,.29,.262),k=.05);carve(s,.33,.12,.314,.258);s._a(2,(0,-.135,0),(.6,.16,.6),.0,op=1,k=.03);part(s)
    q=spline(BRD,4)
    for i,p in enumerate(q[::2]):
        g=1 if i%2 else -1;s.ell((p[0]+g*.020,p[1],p[2]),(.058,.044,.050),R=rot(0,0,g*28),k=.006)
    e=np.array(BRD[-1]);s.cone(tuple(e+[0,-.045,0]),tuple(e+[.0,-.13,.0]),.040,.012,k=.004);return s
def G_tie(p,r,ax=(0,1,0),w=.020):
    s=Sdf();s.col='#ffffff';p=np.array(p);a=nz(np.array(ax,float));s.cone(tuple(p-a*w*.5),tuple(p+a*w*.5),r,r);return s
def ears(s,g=.03):
    for x in(1,-1):s.ell((x*.335,.215,-.030),(.060+g,.105+g,.070+g),k=.07)
def G_shell(g,low,neck,face,k=.02):
    s=Sdf();s.col='#ffffff';skull(s,g);s.ell(*low,k=.06);ears(s,.024);s.cone(*neck,k=.09);s._a(0,face[0],face[1],op=1,k=k);return s
def G_sport():
    s=G_shell(.034,((0,.20,-.010),(.352,.265,.312)),((0,.06,-.02),(0,-.085,-.02),.215,.185),((0,.250,.40),(.262,.272,.44)));s._a(2,(0,-.26,0),(.6,.13,.6),.0,op=1,k=.03);return s
def G_stripe():
    s=Sdf();s.col='#ffffff';T=np.radians(np.linspace(-34,46,16))
    for x in(1,-1):
        for i in range(15):
            p=lambda t:(x*(.385*np.cos(t*.62)),.300+.30*np.sin(t),.035-.02*np.sin(t));s.cone(p(T[i]),p(T[i+1]),.0125,.0125)
    return s
def G_shayla():
    s=G_shell(.046,((0,.17,-.010),(.372,.300,.330)),((0,.06,-.03),(0,-.13,-.02),.270,.235),((0,.262,.42),(.285,.300,.455)));s._a(2,(0,-.33,0),(.6,.14,.6),.0,op=1,k=.04)
    arc(s,[(-.20,.03,.215),(.0,-.045,.262),(.20,.02,.225)],.046,.046,5,k=.03)
    arc(s,[(.165,-.02,.205),(.205,-.16,.215),(.200,-.30,.215),(.215,-.40,.205)],.056,.066,5,k=.03);return s
def G_line():
    s=Sdf();s.col='#ffffff';skull(s,.016);s._a(0,(0,.215,.32),(.300,.305,.40),op=1,k=.012);s._a(2,(0,.10,0),(.6,.27,.6),.0,op=1,k=.02);s._a(2,(0,.4,-.42),(.6,.6,.45),.0,op=1,k=.02);return s
def G_niqab():
    s=G_shell(.044,((0,.12,.010),(.368,.330,.325)),((0,.02,-.02),(0,-.15,-.02),.285,.255),((0,.322,.42),(.268,.112,.44)),.014);s._a(2,(0,-.36,0),(.6,.145,.6),.0,op=1,k=.04)
    arc(s,[(-.275,.470,.185),(-.12,.485,.292),(.12,.485,.292),(.275,.470,.185)],.016,.016,6,k=.014);return s
def G_pony():
    s=Sdf();s.col='#ffffff';skull(s,.026);s.ell((0,.30,-.08),(.358,.26,.262),k=.05);carve(s,.33,.12,.316,.262);s._a(2,(0,-.055,0),(.6,.20,.6),.0,op=1,k=.03)
    arc(s,[(.10,.620,.150),(-.03,.575,.262),(-.19,.480,.262),(-.325,.330,.120)],.070,.040,5,k=.04);arc(s,[(.10,.620,.150),(.17,.560,.245),(.265,.455,.225),(.335,.330,.105)],.060,.036,5,k=.04)
    for x in(1,-1):s.cone((x*.350,.33,.060),(x*.338,.150,.085),.026,.010,k=.02)
    arc(s,[(-.10,.640,-.20),(-.24,.780,-.27),(-.40,.720,-.30),(-.445,.520,-.29),(-.415,.330,-.27)],.052,.030,6,k=.02);s.ell((-.375,.660,-.29),(.105,.130,.085),k=.06);s.ell((-.430,.520,-.285),(.075,.130,.070),k=.05);return s
def G_studs():
    s=Sdf();s.col='#ffffff'
    for x in(1,-1):s.ell((x*.365,.128,-.012),(.021,.021,.021))
    return s
def G_bob():
    s=Sdf();s.col='#ffffff';skull(s,.044);s.ell((0,.22,-.035),(.392,.275,.315),k=.06);ears(s,.030);s._a(0,(0,.150,.34),(.292,.285,.34),op=1,k=.018);s._a(2,(0,-.26,0),(.6,.225,.6),.0,op=1,k=.025)
    s.ell((0,.500,.180),(.285,.092,.130),k=.04)
    for x in(1,-1):arc(s,[(x*.335,.36,.09),(x*.358,.18,.115),(x*.322,.02,.130)],.050,.046,4,k=.03)
    return s
def G_round():
    s=Sdf();s.col='#ffffff';z=.300
    for x in(1,-1):
        n=30;p=lambda t:(x*.107+np.cos(t)*.092,.300+np.sin(t)*.098,z+.014-abs(x*.107+np.cos(t)*.092)**2*.9)
        for i in range(n):s.cone(p(2*np.pi*i/n),p(2*np.pi*(i+1)/n),.0135,.0135)
        s.cone((x*.197,.315,z-.022),(x*.375,.300,.04),.012,.012)
    s.cone((-.016,.315,z+.018),(.016,.315,z+.018),.012,.012);return s
def backskin(m):
    z=m.V[m.T][:,:,2].mean(1)>=-.02;V,T,N,U=[],[],[],[];o=0
    for side in(True,False):
        t=m.T[z==side];i,inv=np.unique(t,return_inverse=True);V.append(m.V[i]);N.append(m.N[i]);U.append(m.UV[i] if side else np.full((len(i),2),.015));T.append(inv.reshape(-1,3)+o);o+=len(i)
    return M(np.concatenate(V),np.concatenate(T),np.concatenate(N),np.concatenate(U))
def build():
    G={}
    G['jersey']=torso();G['sleeves']=join(*[sleeve(s,g) for s,g in(('Left',1),('Right',-1))]);G['longsl']=join(*[arm(s,g,.05,LU+LF-.012,.060,.056,16,.3,.3) for s,g in(('Left',1),('Right',-1))])
    G['arms']=join(*[arm(s,g,.02,LU+LF+.01,.0475,.042) for s,g in(('Left',1),('Right',-1))]);G['legs']=join(*[leg(s,g,.03,LT+LS-.02,(.060,.058,.054,.052)) for s,g in(('Left',1),('Right',-1))])
    G['shorts']=shorts();G['socks']=join(*[leg(s,g,LT+.085,LT+LS+.03,(.066,.064,.058,.056),18,.12,.3,14) for s,g in(('Left',1),('Right',-1))])
    G['band']=join(*[leg(s,g,LT+.082,LT+.112,(.0675,.0675),18,.12,.12,4) for s,g in(('Left',1),('Right',-1))])
    S0,S1=sdfm(shoe(1),.0095),sdfm(sole(1),.0095);cp=lambda m:M(m.V.copy(),m.T.copy(),m.N.copy())
    G['shoes']=join(*[foot_w(cp(S0),s) for s in('Left','Right')]);G['soles']=join(*[foot_w(cp(S1),s) for s in('Left','Right')])
    for nm,k,gl in(('hands',.92,False),('gloves',1.22,True)):
        L=[]
        for s,g in(('Left',1),('Right',-1)):m=sdfm(hand(g,k,gl),.0082*k);m.V=m.V+BP[s+'Hand'];m.W=wts(len(m.V),{s+'Hand':1.});m.C=None;L.append(m)
        G[nm]=join(*L)
    H={'head':sdfm(head(),.019)}
    v=H['head'];sc=.001545;uv=np.stack([.5+v.V[:,0]/(sc*560),.5-(v.V[:,1]-.300)/(sc*560)],1);v.UV=uv;v=H['head']=backskin(v)
    H['h0']=sdfm(H_crop('#2c2926',''),.0165);H['h1']=sdfm(H_curl('#5b3a22',''),.0155);H['h2']=sdfm(H_buzz('#221b19',''),.0165);H['h3']=sdfm(H_ghutra(),.0165);H['h3b']=sdfm(H_agal(),.013);H['h4']=sdfm(H_spike('#b86a2a',''),.0155);H['h5']=sdfm(H_boy('#25222b',''),.0165);H['h5b']=sdfm(specs(),.0085);H['h6']=sdfm(H_cap(),.0185);H['h6b']=sdfm(H_brim(),.0155);H['h6c']=sdfm(H_capside('#2b2523'),.0165);H['h7']=sdfm(H_bald('#3a332f'),.0165);H['h8']=sdfm(H_boy('#4d4c4a',''),.0165)
    q=np.array(BRD[-1])
    for k,f,h in(('g0',G_long,.0215),('g1',G_afro,.0195),('g1b',G_band,.0115),('g2',G_braidtop,.0180),('g2b',lambda:G_tie(q+[0,-.038,0],.044),.0105),('g3',G_sport,.0215),('g3b',G_stripe,.0085),('g4',G_pony,.0190),('g4b',lambda:G_tie((-.125,.668,-.205),.062,(-.55,.55,-.25),.03),.0115),('g4c',G_studs,.0085),('g5',G_bob,.0205),('g5b',G_round,.0085),('g6',G_shayla,.0205),('g6b',G_line,.0175),('g7',G_niqab,.0190)):H[k]=sdfm(f(),h)
    for k,m in H.items():m.bone='Head';m.C=None
    return G,H
if __name__=='__main__':
    G,H=build()
    for k,m in{**G,**H}.items():print(k,len(m.V),len(m.T))

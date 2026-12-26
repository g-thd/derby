/* التميمة: هيكل حركة كامل مبني على رسمة موسى */
import {el,NS,TAU,INK,O,R,lerp,clamp,sin,cos,PI,sm,pulse,limb,poly,ext,off,cr,uid,ballArt} from './help.js';
import {SK as SK0,FACE,EAR,EARL,HAIR,HH,HD,EL,ER,NOSE,FS,FH} from './head.js';
import {OUT} from './outfits.js';
import {ACTS,PROPS} from './acts.js';
import {LOOK,teamKit} from './looks.js';
import * as OF from './outfits.js';
export {ACTS,OUT,LOOK};
const HIP=-92,TL=110;
export const REST={x:0,y:0,rot:0,sq:1,dir:1,hx:0,hy:0,lean:0,hr:0,yaw:0,pit:0,hyo:0,
 ax:-13,ay:88,ar:0,ae:.6,bx:9,by:86,br:0,be:.6,fax:-24,fay:0,far:0,fbx:24,fby:0,fbr:0,
 la:.53,lb:.47,lt:.05,ua:0,ub:0,px:.95,py:.08,ps:1,es:1,ba:0,bb:0,baa:0,bba:0,mo:0,mw:15,mc:-.55,ms:0,mx:0,blush:0,sweat:0,tear:0,zz:0,note:0,ce:1,shadow:1,al:1};
export const STEP={ah:'rest',bh:'rest',az:'f',bz:'b',ap:null,bp:null,aw:null,bw:null,prop:null};
const STIFF={px:700,py:700,la:620,lb:620,mo:700,mw:520,mc:420,x:240,y:900,rot:420,yaw:210,pit:210,sq:520,ax:320,ay:320,bx:320,by:320,ar:320,br:320,fax:700,fay:900,fbx:700,fby:900,far:500,fbr:500,hr:210,dir:260,shadow:900,es:420,ps:420};
const disp=(p,w,b)=>p.map(q=>{const k=q[3]||0;return[q[0]+w*k*46,q[1]-b*k*42-Math.abs(w)*k*6,q[2]]});
export class Mascot{
 constructor(svg,o={}){this.svg=svg;this.host=el('g',{},svg);this.V={};for(const k in REST)this.V[k]={x:REST[k],v:0};this.S={...STEP};this.T=Math.random()*9;this.at=0;this.act='idle';this.opt={};this.gaze=null;this.k=o.k||1;this.sway={x:0,v:0};this.bob={x:0,v:0};this.nextBlink=2;this.blink=0;this.home=0;this.face=1;this.rnd=Math.random;this.on=o.on||(()=>{});if(o.look!=null)this.as(o.look,o.kit,o.num);else this.wear(o.outfit||'sweater')}
 as(look,kit,num){this.look=LOOK[look%LOOK.length];this.lookId=look;this.kit=kit;this.num=num;this.wear(null,teamKit(kit,num,OF));this.restP={la:this.look.lids[0],lb:this.look.lids[1],px:.35,py:.05,mc:.2,mw:18}}
 wear(name,out){this.oname=name;this.numT=this.nd=null;const d=this.d=out||OUT[name]||OUT.sweater,K=this.look;this.sk=K?K.sk:SK0;const SK=this.sk;this.host.replaceChildren();const id=this.id='m'+uid();this.g=el('g',{},this.host);this.defs=el('defs',{},this.g);
  this.sh=el('ellipse',{cx:4,cy:3,rx:66,ry:9,fill:'#000',opacity:.2},this.g);this.root=el('g',{'stroke-linecap':'round','stroke-linejoin':'round'},this.g);
  this.gBack=el('g',{},this.root);this.gLeg=el('g',{},this.root);this.gTor=el('g',{},this.root);this.gCol=el('g',{},this.root);this.gHead=el('g',{},this.root);this.gFront0=el('g',{},this.root);this.gFront=el('g',{},this.root);this.gFx=el('g',{},this.root);
  this.legs=[1,0].map(i=>this.mkLeg(i)).reverse();this.arms=[0,1].map(i=>this.mkArm(i));this.thB=null;d.torso(this,this.gTor);this.mkHead();
  this.ball=el('g',{display:'none'},this.g);ballArt(this.ball,24);this.draw()}
 two(p,fill,w,cap='round'){const g=el('g',{'stroke-linecap':cap},p),a=el('path',{fill:'none',stroke:INK,'stroke-width':w+2*O},g),b=el('path',{fill:'none',stroke:fill,'stroke-width':w},g);return{g,set:(d,d2)=>{a.setAttribute('d',d);b.setAttribute('d',d2||d)}}}
 lines(p,d,h,w){const s=el('path',{fill:'none',stroke:d,'stroke-width':w,'stroke-linecap':'butt'},p),l=el('path',{fill:'none',stroke:h,'stroke-width':w,'stroke-linecap':'butt'},p);return(pts,W)=>{const m=pts[Math.floor(pts.length/2)],n=pts[Math.floor(pts.length/2)+1]||pts[pts.length-1],q=pts[Math.floor(pts.length/2)-1]||pts[0],nx=-(n[1]-q[1])/(Math.hypot(n[0]-q[0],n[1]-q[1])||1),e=(W-w)/2,sg=nx>=0?1:-1;l.setAttribute('d',poly(off(pts,e*sg)));s.setAttribute('d',poly(off(pts,-e*sg)))}}
 mkLeg(i){const SK=this.sk;const g=el('g',{},this.gLeg),d=this.d,L={g};L.skin=this.two(g,SK.skin,20);if(d.sock)L.sock=this.two(g,d.sock[i],22);if(d.pants){L.pants=this.two(g,d.pants[i],d.pantsW||34,'butt');L.sh=this.lines(g,d.pD,d.pH,5)}L.foot=el('g',{},g);d.shoe(L.foot,i);return L}
 mkArm(i){const SK=this.sk;const g=el('g',{},this.gFront),d=this.d,A={g},W=A.W=d.sleeveW||25;A.skin=this.two(g,SK.skin,19);A.sc=el('circle',{r:W/2+O,fill:INK},g);A.sl=this.two(g,d.sleeve[i],W,'butt');A.ls=this.lines(g,d.slD,d.slH,5);A.cap=el('path',{fill:'none',stroke:d.sleeve[i],'stroke-width':W,'stroke-linecap':'round'},g);A.hand=el('g',{},g);A.kind='';return A}
 hand(A,kind,s,prop){const key=kind+'|'+prop+'|'+s;if(A.kind===key)return;A.kind=key;const SK=this.sk;const g=A.hand;g.replaceChildren();const sk=this.d.glove||SK.skin,T=-s;
  const ln=d=>el('path',{d,fill:'none',stroke:INK,'stroke-width':3,'stroke-linecap':'round'},g),multi=list=>{const a=el('g',{stroke:INK,'stroke-linecap':'round',fill:'none'},g),b=el('g',{stroke:sk,'stroke-linecap':'round',fill:'none'},g);for(const[x1,y1,x2,y2,w]of list){const d=`M${x1} ${y1}L${x2} ${y2}`;el('path',{d,'stroke-width':w+2*O},a);el('path',{d,'stroke-width':w},b)}};
  A.pg=null;if(prop&&PROPS[prop]){A.pg=el('g',{},g);PROPS[prop](A.pg,this,s)}
  if(kind==='rest'){multi([[3,0,7,0,23],[11,-4,19,-3,11],[11,4,19,4,11],[2,8*T,13,14*T,9]]);ln('M16 .5L22 .5')}
  else if(kind==='open'){multi([[4,0,6,0,25],[9,-8,22,-19,9.500],[12,-3,29,-7,9.500],[12,3.500,29,6,9.500],[9,8,22,18,9.500],[0,9*T,3,23*T,9.500]])}
  else if(kind==='flat'){multi([[4,0,7,0,24],[11,-7,25,-8,9.500],[12,0,28,0,9.500],[11,7,25,8,9.500],[2,9*T,13,18*T,9]]);ln('M20 -4L27 -4M20 4L27 4')}
  else if(kind==='fist'){multi([[5,0,10,0,26],[9,-7,12,-7,12],[9,7,12,7,12]]);ln(`M12 -3.500L18 -3.500M12 4L18 4M3 ${7*T}L10 ${9*T}`)}
  else if(kind==='point'){multi([[5,0,8,0,26],[9,6*s,11,6*s,12],[9,7*T,34,6*T,10.500],[2,9*T,8,14*T,9]]);ln(`M10 ${1.500*s}L17 ${1.500*s}`)}
  else if(kind==='thumb'){multi([[5,0,10,0,26],[5,8*T,2,26*T,11]]);ln('M11 -5L18 -5M12 2L19 2M11 8L18 8')}
  else if(kind==='two'){multi([[5,0,8,0,26],[10,-5,32,-12,10],[10,5,32,10,10]]);ln(`M5 ${6*T}L12 ${4*T}`)}}
 mkHead(){const SK=this.sk,K=this.look,h=this.gHead,d=this.d,id=this.id,bare=d.noHair||K?.noHair||(K&&!0);this.hBack=el('g',{},h);const E=(g,a)=>el('path',{fill:'none',...a},g),ink=(w=11)=>({stroke:INK,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
    const cp=el('clipPath',{id:id+'h'},this.defs);E(cp,{d:cr(FACE),fill:'#000'});this.fc=el('g',{},h);E(this.fc,{d:cr(FACE),fill:SK.skin});
  this.fs=el('g',{'clip-path':`url(#${id}h)`},this.fc);FS.forEach((p,i)=>{if(!(bare&&i!==1))E(this.fs,{d:cr(p),fill:SK.dk})});FH.forEach(p=>E(this.fs,{d:cr(p),fill:SK.hi}));this.fb=el('g',{'clip-path':`url(#${id}h)`},this.fc);this.cheeks=el('g',{opacity:0},this.fs);E(this.fc,{d:cr(FACE),...ink(10.5)});el('ellipse',{cx:290,cy:455,rx:38,ry:22,fill:'#ff5d5d',opacity:.55},this.cheeks);el('ellipse',{cx:530,cy:450,rx:30,ry:21,fill:'#ff5d5d',opacity:.55},this.cheeks);
  this.ear=el('g',{},h);E(this.ear,{d:cr(EAR),fill:SK.skin});E(this.ear,{d:cr([[157,393,1],[165,398],[158,415],[157,435],[165,455],[176,466,1],[160,466],[145,450],[141,425],[146,404]]),fill:SK.dk});E(this.ear,{d:cr(EARL,false),...ink()});
  // العيون
  this.eyes=[EL,ER].map((P,i)=>{const g=el('g',{},h),dd=cr(P),c=el('clipPath',{id:id+'e'+i},this.defs);E(c,{d:dd,fill:'#000'});const o={g};E(g,{d:dd,fill:'#fff'});const k=el('g',{'clip-path':`url(#${id}e${i})`},g);o.pup=el('circle',{r:i?13.500:16,fill:INK},k);o.gl=el('circle',{r:4.500,fill:'#fff',opacity:0},k);const lc=el('clipPath',{id:id+'l'+i},this.defs);o.lcr=el('rect',{x:-90,y:-190,width:180,height:190},lc);o.lid=el('g',{'clip-path':`url(#${id}l${i})`},k);el('circle',{r:60,fill:SK.lid},o.lid);E(o.lid,{d:'M-60 0A60 60 0 0 1 0 -60L6 -56C-22 -44 -38 -22 -38 2C-38 26 -26 44 -4 56L0 60A60 60 0 0 1 -60 0Z',fill:SK.lidD});E(o.lid,{d:'M60 0A60 60 0 0 0 0 -60L10 -52C28 -40 37 -20 37 2C37 24 28 40 12 52L0 60A60 60 0 0 0 60 0Z',fill:SK.lidH});o.ll=E(k,{d:'M-75 0L75 0',...ink(9)});o.arc=E(k,{...ink(9),opacity:0});o.low=el('g',{},k);E(o.low,{d:'M-75 120V6Q0 -16 75 6V120Z',fill:SK.skin,...ink(9)});E(g,{d:dd,...ink(11)});return o});
  this.ge=el('g',{},h);
  this.nose=el('g',{},h);E(this.nose,{d:cr(NOSE,false),...ink(8.500)});
  const mc=el('clipPath',{id:id+'m'},this.defs);this.mClip=E(mc,{fill:'#000'});this.gM=el('g',{},h);this.mF=E(this.gM,{fill:'#7a1226'});const mi=el('g',{'clip-path':`url(#${id}m)`},this.gM);this.tong=el('ellipse',{fill:'#ff6b7d'},mi);this.teeth=E(mi,{fill:'#fff',...ink(5)});this.mL=E(this.gM,{...ink(9)});
  // الشعر
  this.gHair=el('g',{},h);if(!bare){this.hairP=E(this.gHair,{fill:SK.hair,...ink(11)});this.hD=HD.map(()=>E(this.gHair,{fill:SK.hairD}));this.hH=HH.map(()=>E(this.gHair,{fill:SK.hairH}));this.hairL=E(this.gHair,{...ink(11)})}else this.hairP=null;
  const hg={back:this.hBack,front:el('g',{},h),defs:this.defs,id};this.hFront=hg.front;this.hat=d.hat?d.hat(hg):null;this.xt=[];if(K){hg.sk=SK;hg.c1=this.kit?.c1;hg.c2=this.kit?.c2;hg.lips=K.lips;hg.face=this.fb;hg.nose=this.nose;hg.eyes=this.ge;this.hat=K.hair(hg);for(const f of K.face||[])this.xt.push(['f',f(hg)]);for(const f of K.nose||[])f(hg);for(const f of K.eyes||[])this.xt.push(['e',f(hg)])}
  this.brows=[0,1].map(()=>E(h,{...ink(K?15:9),...(K?{stroke:K.brow}:{})}));
  this.sweatP=E(h,{d:'M0 -30C16 -8 20 4 20 13A20 20 0 0 1 -20 13C-20 4 -16 -8 0 -30Z',fill:'#7fd3ff',...ink(8),opacity:0});this.tears=[0,1].map(()=>E(h,{d:'M0 -26C15 -6 18 4 18 11A18 18 0 0 1 -18 11C-18 4 -15 -6 0 -26Z',fill:'#7fd3ff',...ink(8),opacity:0}));
  this.z=[0,1,2].map(()=>E(this.gFx,{d:'M-7 -8H7L-7 8H7',...ink(5),opacity:0}));this.notes=[0,1,2].map(i=>{const n=el('g',{opacity:0},this.gFx);E(n,{d:i%2?'M-6 10V-14L12 -18V6':'M4 10V-16C6 -8 14 -8 13 0',...ink(4.500)});el('ellipse',{cx:i%2?-10:0,cy:11,rx:6,ry:4.600,fill:INK,transform:'rotate(-15)'},n);if(i%2)el('ellipse',{cx:8,cy:7,rx:6,ry:4.600,fill:INK},n);return n})}
 /* تحكم */
 do(name,opt={}){if(!ACTS[name])return Promise.resolve();const od=this.done;this.done=null;od&&od();this.act=name;this.at=0;this.opt=opt;this.S={...STEP};this.flag={};return new Promise(r=>this.done=r)}
 stop(){const d=this.done;this.done=null;this.act=this.base||'idle';this.at=0;this.opt={};this.S={...STEP};this.flag={};d&&d()}
 turn(d){this.face=d}
 go(x,run){const from=this.V.x.x;if(Math.abs(x-from)<8)return Promise.resolve();this.face=x>from?1:-1;return this.do(run?'run':'walk',{from,to:x})}
 say(sec){this.talk=sec}
 step(dt){dt=Math.min(dt,.05);this.T+=dt;this.at+=dt;const P={...REST,...this.restP},T=this.T;P.x=this.home;P.dir=this.face;this.stiff=1;
  const br=sin(T*2.1);P.hyo=br*1.3;P.sq=1+br*.006;P.ay+=br*1.2;P.by+=br*1.2;P.hx=sin(T*.62)*3;P.lean=sin(T*.62)*.014;P.hr=sin(T*.62+.6)*.022;
  const A=ACTS[this.act]||ACTS.idle;A.f.call(this,this.at,P,this.S,this.opt||{});
  if(this.gaze&&!A.look){const g=this.gaze,s=this.face,dx=clamp((g.x-this.V.x.x)/(300)*s,-1,1),dy=clamp((g.y+320)/300,-1,1),w=g.w??1;P.px=lerp(P.px,dx,w);P.py=lerp(P.py,dy*.9,w);if(!A.head){P.yaw+=dx*.7*w;P.pit+=dy*.45*w}}
  if(this.talk>0){this.talk-=dt;const w=T*13;P.mo=Math.max(P.mo,9+17*Math.abs(sin(w))*(.55+.45*sin(w*.37+1)));P.mw=Math.max(P.mw,24+7*sin(w*.8));P.mc+=.3;P.pit+=.12*sin(w*.33);P.hr+=.035*sin(w*.27);if(this.act==='idle'||this.act==='sit'){P.bx=58+7*sin(w*.21);P.by=20+13*sin(w*.33);this.S.bh='open';this.S.bz='f';P.be=.7;P.br=-.4+.3*sin(w*.25);this._t=1}}else if(this._t){this._t=0;this.S={...STEP}}
  this.nextBlink-=dt;if(this.nextBlink<0){this.nextBlink=1.700+Math.random()*3.600;this.blink=.15}if(this.blink>0){this.blink-=dt;P.la=P.lb=1}
  const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++)for(const k in P){const s=this.V[k],K=(STIFF[k]||240)*this.stiff,c=2*Math.sqrt(K)*(.62+(this.stiff>1?.25:0));s.v+=((P[k]-s.x)*K-s.v*c)*h;s.x+=s.v*h}
  const v=this.V,hv=(v.x.v*Math.sign(v.dir.x||1))+v.hx.v*1.2+v.yaw.v*30+v.hr.v*170+v.rot.v*90+v.lean.v*120+Math.abs(v.dir.v)*20,vv=v.y.v+v.hyo.v+v.hy.v;for(let i=0;i<n;i++){let s=this.sway;s.v+=((clamp(-hv*.0017,-1,1)-s.x)*150-s.v*9)*h;s.x+=s.v*h;s=this.bob;s.v+=((clamp(-vv*.0013,-1,1)-s.x)*190-s.v*10)*h;s.x+=s.v*h}
  if(A.d&&this.at>A.d&&!(A.loop&&!this.opt.once))this.stop();if(this.bl)this.ballStep(dt);this.draw()}
 /* إطار ثابت لوضعية: للأغلفة والأيقونات */
 pose(name,t,o={}){this.do(name,o.opt);const T0=this.T=o.T??3;this.nextBlink=99;this.blink=0;if(o.face)this.face=o.face;for(let q=0;q<t;q+=1/60)this.step(1/60);if(o.freeze!==false)this.draw();return this}
 kick(){const s=this.face;this.bl={x:this.V.x.x+56*s,y:-24,vx:900*s,vy:-680,r:0,t:0};this.on('kick')}
 ballStep(dt){const b=this.bl;b.t+=dt;b.vy+=1900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.vx*dt*2;if(b.y>-24){b.y=-24;b.vy*=-.62;b.vx*=.82}const L=this.bound||700;if(Math.abs(b.x)>L){b.x=Math.sign(b.x)*L;b.vx*=-.75}if(b.t>2.4)this.bl=null}
 draw(){const v={};for(const k in this.V)v[k]=this.V[k].x;const d=this.d,S=this.S,sq=clamp(v.sq,.45,1.6),D=(v.dir<0?-1:1)*Math.max(.12,Math.min(1,Math.abs(v.dir))),sx=1/Math.sqrt(sq);this.now=v;
  this.g.setAttribute('transform',`scale(${this.k})`);this.g.setAttribute('opacity',clamp(v.al));this.root.setAttribute('transform',`translate(${R(v.x)},${R(v.y)}) scale(${(sx*D).toFixed(3)},${sq.toFixed(3)}) rotate(${R(v.rot*57.3)},0,-150)`);
  const alt=clamp(1+v.y/380,.3,1);this.sh.setAttribute('transform',`translate(${R(v.x+v.hx*.4)},0) scale(${alt.toFixed(2)},${alt.toFixed(2)})`);this.sh.setAttribute('opacity',(.2*alt*clamp(v.shadow)).toFixed(3));
  const hip=[v.hx,HIP+v.hy],cl=cos(v.lean),sl=sin(v.lean),up=(x,y)=>[hip[0]+x*cl-y*sl,hip[1]+x*sl+y*cl];this.gTor.setAttribute('transform',`translate(${R(hip[0])},${R(hip[1])}) rotate(${R(v.lean*57.3)})`);if(this.numT&&this.nd!==D<0){this.nd=D<0;this.numT.setAttribute('transform',D<0?`translate(${2*+this.numT.getAttribute('x')},0) scale(-1,1)`:'')}
  this.legs.forEach((L,i)=>{const s=i?1:-1,H=up(s*23+1,1),fx=i?v.fbx:v.fax,fy=i?v.fby:v.fay,fr=i?v.fbr:v.far,an=[fx-2-sin(fr)*14,-26+fy],pts=limb(H,an,34.5,34.5,-1);L.pts=pts;const dd=poly(pts);L.skin.set(dd);if(L.sock)L.sock.set(poly(pts.slice(7)));if(L.pants){const e=d.pantsTo||11,q=pts.slice(0,e+1);L.pants.set(poly(ext(q,O*.9)),poly(q));L.sh(q,d.pantsW||34)}L.foot.setAttribute('transform',`translate(${R(fx-2)},${R(-24+fy)}) rotate(${R(fr*57.3)})`)});
  d.body&&d.body(this,v,hip,up,this.legs);
  this.arms.forEach((A,i)=>{const S0=i?up(38,-TL+18):up(-37,-TL+13),hx=S0[0]+(i?v.bx:v.ax),hy=S0[1]+(i?v.by:v.ay),bd=i?v.be:v.ae,pts=limb(S0,[hx,hy],47,46,-bd),par=(i?S.bz:S.az)==='b'?this.gBack:this.gFront;if(A.g.parentNode!==par)par.append(A.g);
   A.skin.set(poly(pts.slice(5)));const e=d.sleeveTo||11,q=pts.slice(0,e+1);A.sl.set(poly(ext(q,O*.9)),poly(q));A.ls(pts.slice(1,e+1),A.W);const s=i?1:-1;{const cx=-s*6,q3=pts[3];A.cap.setAttribute('d',`M${R(S0[0]-s*12)} ${R(S0[1]+5)}L${R(S0[0])} ${R(S0[1])}L${R(q3[0]+cx*.8)} ${R(q3[1])}`)};A.sc.setAttribute('cx',R(S0[0]));A.sc.setAttribute('cy',R(S0[1]));
   const a=pts[14],p=pts[12],an=Math.atan2(a[1]-p[1],a[0]-p[0])+(i?v.br:v.ar);{const c=cos(an);if(c<-.45)A.T=-1;else if(c>-.2||!A.T)A.T=1}this.hand(A,i?S.bh:S.ah,A.T,i?S.bp:S.ap);A.hand.setAttribute('transform',`translate(${R(a[0])},${R(a[1])}) rotate(${R(an*57.3)})`);{const w=i?S.bw:S.aw;if(A.pg)A.pg.setAttribute('transform',w==null?'':`rotate(${R((w-an)*57.3+(A.T<0?180:0))})`)}A.end=[a[0],a[1],an]});
  // الرأس بإحداثيات الصورة
  const N=up(0,-TL);this.neck=N;this.gHead.setAttribute('transform',`translate(${R(N[0])},${R(N[1]+v.hyo)}) rotate(${R((v.lean*.5+v.hr)*57.3)}) scale(.5) translate(-334,-580)`);
  const y=clamp(v.yaw,-1,1),p=clamp(v.pit,-1,1),ex=y>0?y*13:y*58,ey=p*17,w=this.sway.x,b=this.bob.x;
  this.ear.setAttribute('transform',`translate(${R(y<0?-y*7:0)},${R(-p*9)})`);this.fs.setAttribute('transform',`translate(${R(y*2)},0)`);
  const C=[[362,368],[500.500,367.500]];this.eyes.forEach((o,i)=>{const far=i?1-.16*Math.max(0,y)+.04*Math.max(0,-y):1+.02*y,E=clamp(v.es,.3,1.35);o.g.setAttribute('transform',`translate(${R(C[i][0]+ex)},${R(C[i][1]+ey)}) scale(${(far*E).toFixed(3)},${E.toFixed(3)})`);const px=clamp(v.px,-1.15,1.25)*(i?28:28)+(i?6:3),py=clamp(v.py,-1.15,1.15)*27,ps=clamp(v.ps,.35,1.3);o.pup.setAttribute('transform',`translate(${R(px)},${R(py)}) scale(${ps.toFixed(2)})`);const l=clamp(i?v.lb:v.la,-.05,1.02);o.gl.setAttribute('transform',`translate(${R(px-5)},${R(py-6)})`);o.gl.setAttribute('opacity',l<.3?1:0);const ang=(i?-v.bba-v.lt*1.100:v.baa-v.lt*.2)*13+(i?-4:-1);const cz=l>.9,lt=cz?'translate(0,70)':`translate(0,${R(-57+l*104)}) rotate(${R(ang)})`;o.lcr.setAttribute('transform',lt);o.ll.setAttribute('transform',lt);o.arc.setAttribute('opacity',cz?1:0);if(cz)o.arc.setAttribute('d',v.ce>0?'M-52 6Q0 38 52 6':'M-52 20Q0 -34 52 20');const u=clamp(i?v.ub:v.ua,0,1);o.low.setAttribute('transform',`translate(0,${R(60-u*66)})`)});
  const BR=[[[313,313],[320,302],[336,292],[363,281]],[[497,273],[514,273],[530,283],[541,300]]],bc=[[338,297],[519,284]];this.brows.forEach((B,i)=>{const up_=(i?v.bb:v.ba)*30,a=(i?-v.bba:v.baa)*.55,c=cos(a),s=sin(a),k=bc[i];B.setAttribute('d',cr(BR[i].map(q=>{const x=q[0]-k[0],yy=q[1]-k[1];return[k[0]+x*c-yy*s+ex*.9,k[1]+x*s+yy*c-up_+ey*.8]}),false))});
  this.nose.setAttribute('transform',`translate(${R(433+(y>0?y*18:y*72))},${R(438+p*22)})`);
  const mw=Math.max(9,v.mw),mo=Math.max(0,v.mo),mc=v.mc*mw*.62,ms=v.ms*mw*.16,mx=375+(mw-15)*.62+(y>0?y*16:y*34)+v.mx,my=517+p*18-mo*.35;this.gM.setAttribute('transform',`translate(${R(mx)},${R(my)})`);const top=`M${R(-mw)} ${R(-mc*.5+ms)}Q0 ${R(mc*.9)} ${R(mw)} ${R(-mc*.5-ms)}`;
  if(mo>4){const bt=mo*1.7+Math.max(0,mc)*.5,Dp=`${top}C${R(mw*.95)} ${R(bt*.62)} ${R(mw*.55)} ${R(bt)} 0 ${R(bt)}C${R(-mw*.55)} ${R(bt)} ${R(-mw*.95)} ${R(bt*.62)} ${R(-mw)} ${R(-mc*.5+ms)}Z`;this.mF.setAttribute('d',Dp);this.mClip.setAttribute('d',Dp);this.mL.setAttribute('d',Dp);this.mF.style.display=this.teeth.style.display=this.tong.style.display='';const th=Math.min(17,mo*.5);this.teeth.setAttribute('d',`M${R(-mw-12)} -70H${R(mw+12)}V${R(-mc*.5+th*.35)}Q0 ${R(mc*.9+th*1.300)} ${R(-mw-12)} ${R(-mc*.5+th*.35)}Z`);this.tong.setAttribute('cx',R(mw*.1));this.tong.setAttribute('cy',R(bt*1.02));this.tong.setAttribute('rx',R(mw*.6));this.tong.setAttribute('ry',R(Math.min(26,bt*.42)))}
  else{this.mF.style.display=this.teeth.style.display=this.tong.style.display='none';this.mL.setAttribute('d',top)}
  this.cheeks.setAttribute('opacity',clamp(v.blush));
  if(this.hairP){const H=cr(disp(HAIR,w,b));this.hairP.setAttribute('d',H);this.hairL.setAttribute('d',H);HH.forEach((q,i)=>this.hH[i].setAttribute('d',cr(disp(q,w,b))));HD.forEach((q,i)=>this.hD[i].setAttribute('d',cr(disp(q,w,b))))}this.gHair.setAttribute('transform',`translate(${R(y*3)},${R(p*4)})`);
  this.hat&&this.hat(y,p,v,this);for(const[k,f]of this.xt)k==='f'?f(y,p):f(ex*.95,ey);
  this.sweatP.setAttribute('opacity',clamp(v.sweat));this.sweatP.setAttribute('transform',`translate(596,${R(300+(this.T*90%80)*clamp(v.sweat))})`);
  this.tears.forEach((t,i)=>{const q=(this.T*.9+i*.5)%1;t.setAttribute('opacity',v.tear>.1&&q<.93?1:0);t.setAttribute('transform',`translate(${R(C[i][0]+ex+(i?26:-24))},${R(425+ey+q*130)}) scale(${R(.7+q*.45)})`)});
  this.z.forEach((z,i)=>{const q=(this.T*.42+i/3)%1;z.setAttribute('opacity',(clamp(v.zz)*sin(q*PI)).toFixed(2));z.setAttribute('transform',`translate(${R(N[0]+88+q*44+sin(q*7)*7)},${R(N[1]-150-q*110)}) scale(${(.7+q).toFixed(2)}) rotate(${R(sin(q*6)*14)})`)});
  this.notes.forEach((z,i)=>{const q=(this.T*.55+i/3)%1;z.setAttribute('opacity',(clamp(v.note)*sin(q*PI)).toFixed(2));z.setAttribute('transform',`translate(${R(N[0]+(i%2?-1:1)*(100+q*50)+sin(q*8+i)*8)},${R(N[1]-90-q*130)}) scale(${(.9+q*.7).toFixed(2)}) rotate(${R(sin(q*6+i)*18)})`)});
  if(this.bl){this.ball.setAttribute('display','');this.ball.setAttribute('transform',`translate(${R(this.bl.x)},${R(this.bl.y)}) rotate(${R(this.bl.r*.4)})`)}else if(S.prop==='ball'&&this.bp){this.ball.setAttribute('display','');const q=this.bp;this.ball.setAttribute('transform',`translate(${R(v.x+q.x*Math.sign(D))},${R(q.y)}) rotate(${R(q.r)})`)}else this.ball.setAttribute('display','none')}
}

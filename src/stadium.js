// استاد حوسة الكرتوني: عشب مخطط، مدرجات ملونة، جمهور مرسوم، زينة وغيوم. الألوان تتغير مع الثيم
// الاحداثيات: منتصف خط المرمى = الاصل، والملعب يمتد على +z، ونقطة الجزاء z=11
import * as THREE from 'three';
import {toon,flat,inkMat,outline,ctex,cv,INK} from './toon3d.js';
export const PI=Math.PI,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const V3=THREE.Vector3,C=c=>new THREE.Color(c),canvas=(w,h,f)=>cv(w,h,f);
export const tex=(c,o={})=>{const t=ctex(c,{rep:o.rep,an:o.an});if(o.data)t.colorSpace=THREE.NoColorSpace;return t};
const LINES=`
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float box(vec2 p,vec2 a,vec2 b){return min(min(seg(p,a,vec2(a.x,b.y)),seg(p,vec2(b.x,a.y),b)),min(seg(p,a,vec2(b.x,a.y)),seg(p,vec2(a.x,b.y),b)));}
float lines(vec2 p){vec2 q=vec2(abs(p.x),p.y>52.5?105.-p.y:p.y);
 float d=box(vec2(q.x,p.y),vec2(-34.,0.),vec2(34.,105.));
 d=min(d,box(q,vec2(-20.16,0.),vec2(20.16,16.5)));d=min(d,box(q,vec2(-9.16,0.),vec2(9.16,5.5)));
 d=min(d,abs(p.y-52.5)+step(34.,q.x)*9.);d=min(d,abs(length(p-vec2(0.,52.5))-9.15));
 d=min(d,abs(length(q-vec2(0.,11.))-9.15)+step(q.y,16.5)*9.);d=min(d,abs(length(q-vec2(34.,0.))-1.)+step(34.,q.x)*9.);
 return min(d,max(length(q-vec2(0.,11.))-.05,0.));}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
export function pitch(){const u={gA:{value:C('#7fd35a')},gB:{value:C('#6cc44c')}},m=toon({color:'#ffffff',sh:0,hi:0});const f0=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f0(s,r);Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vW;uniform vec3 gA,gB;\n'+LINES+s.fragmentShader.replace('#include <map_fragment>',`vec2 P=vW.xz;float sy=sin(P.y*3.14159/5.5),wy=fwidth(P.y)*.7+.02;vec3 col=mix(gA,gB,smoothstep(-wy,wy,sy));float dist=length(cameraPosition-vW);
   {vec2 g=P*2.6;vec2 id=floor(g);float h=h21(id);vec2 q=fract(g)-.5-vec2(h-.5,fract(h*7.)-.5)*.5;float k=step(.55,fract(h*13.));float s1=min(seg(q,vec2(-.09,.05),vec2(-.03,-.10)),seg(q,vec2(.07,.05),vec2(.03,-.12)));float w=fwidth(q.x)+.004;col=mix(col,gB*.80,k*(1.-smoothstep(.016-w,.016+w,s1))*smoothstep(22.,7.,dist));}
   {float b=smoothstep(.46,.5,vn(P*.33))*.06;col*=1.-b;}
   float dl=lines(P),fw=max(fwidth(dl),.004);col=mix(col,vec3(1.),1.-smoothstep(.066-fw,.066+fw,dl));diffuseColor.rgb=col;`)};m.customProgramCacheKey=()=>'pitch';
 const o=new THREE.Mesh(new THREE.PlaneGeometry(150,170),m);o.rotation.x=-PI/2;o.position.set(0,0,52.5);o.receiveShadow=true;o.userData.u=u;return o}
export function goal(){
 const G=new THREE.Group(),W=7.32/2,H=2.44,r=.075,post=toon({color:'#ffffff'}),iK=inkMat(.02,1.4);
 for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(r,r,H+r,24),post);p.position.set(s*(W+r),(H+r)/2,-r);G.add(p);const b=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,1,12),post);const A=new V3(s*(W+r),H,-r),B=new V3(s*(W+r),H-.10,-1.0);b.position.copy(A).lerp(B,.5);b.scale.y=A.distanceTo(B);b.quaternion.setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize());G.add(b);const c=b.clone(),D=new V3(s*(W+r),0,-2.05);c.position.copy(B).lerp(D,.5);c.scale.y=B.distanceTo(D);c.quaternion.setFromUnitVectors(new V3(0,1,0),D.clone().sub(B).normalize());G.add(c)}
 const x=new THREE.Mesh(new THREE.CylinderGeometry(r,r,7.32+r*4,24),post);x.rotation.z=PI/2;x.position.set(0,H+r,-r);G.add(x);
 const bb=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,7.32+r*2,12),post);bb.rotation.z=PI/2;bb.position.set(0,.03,-2.05);G.add(bb);[...G.children].forEach(o=>{o.castShadow=true;outline(o,iK)});
 // الشبكة
 const nt=canvas(128,128,(c,w)=>{c.clearRect(0,0,w,w);c.strokeStyle='#fff';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.moveTo(0,w);c.lineTo(w,w);c.moveTo(0,0);c.lineTo(0,w);c.moveTo(w,0);c.lineTo(w,w);c.stroke();c.fillStyle='#fff';for(const[X,Y]of[[0,0],[w,0],[0,w],[w,w]]){c.beginPath();c.arc(X,Y,13,0,7);c.fill()}});
 const T=tex(nt,{rep:[1,1],an:16});const u={uH:{value:new V3(0,1,-9)},uA:{value:0},uTm:{value:0},uW:{value:0}};
 const nm=new THREE.MeshBasicMaterial({map:T,transparent:true,side:THREE.DoubleSide,color:0xffffff,alphaTest:.12,depthWrite:false});
 nm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float aP;uniform vec3 uH;uniform float uA,uTm,uW;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;float pin=smoothstep(0.,.35,uv.y)*smoothstep(0.,.12,1.-abs(position.x)/3.75+.12)*aP;float r_=distance(position,uH);float g=exp(-r_*r_*1.35);
   float wv=exp(-r_*.75)*sin(r_*4.2-uTm*13.)*exp(-uTm*2.6);transformed+=normalize(uH-vec3(uH.x,uH.y*.55,1.2))*(uA*g+wv*.16*step(.001,uTm))*pin;transformed.z+=sin(position.x*1.7+uW)*.012*pin+sin(position.y*3.+uW*1.6)*.010*pin;`)};
 
 const P=[[0,H,-.02],[0,H-.08,-1.0],[0,H-.42,-1.13],[0,.05,-2.03]];
 const strip=(nx,ny,f)=>{const g=new THREE.PlaneGeometry(1,1,nx,ny),p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count);for(let i=0;i<p.count;i++){const a=uv.getX(i),b=1-uv.getY(i),[X,Y,Z,U,V,k]=f(a,b);p.setXYZ(i,X,Y,Z);uv.setXY(i,U,V);c[i]=k}g.setAttribute('aP',new THREE.BufferAttribute(c,1));g.computeVertexNormals();return g};
 const path=b=>{const L=[1.003,.364,2.055],S=L[0]+L[1]+L[2];let d=b*S;for(let i=0;i<3;i++){if(d<=L[i]||i===2){const t=Math.min(d/L[i],1);return[P[i][1]+(P[i+1][1]-P[i][1])*t,P[i][2]+(P[i+1][2]-P[i][2])*t]}d-=L[i]}},cell=.17;
 const main=new THREE.Mesh(strip(72,40,(a,b)=>{const[Y,Z]=path(b);return[(a-.5)*2*(W+r),Y,Z,a*7.44/cell,b*3.42/cell,1]}),nm);
 // نلون بالابيض الكامل ونستخدم اللون كتثبيت
 G.add(main);for(const s of[-1,1]){const g=strip(14,20,(a,b)=>{const Y=H*(1-b),zb=Y>H-.42?-1.0-(H-Y)*.3:-1.13-(H-.42-Y)/(H-.47)*.9,Z=-.03+a*(zb+.03);return[s*(W+r),Y,Z,a*2/cell,b*H/cell,.12]});G.add(new THREE.Mesh(g,nm))}
 G.children.forEach(o=>{if(o.material===nm){o.castShadow=false;o.renderOrder=3}});G.userData={u};return G}


export function ball(){
 const f=(1+5**.5)/2,ic=[];for(const a of[-1,1])for(const b of[-f,f])ic.push([0,a,b],[a,b,0],[b,0,a]);const pen=ic.map(v=>new V3(...v).normalize());const m=toon({color:'#ffffff',sh:.20,hi:0}),f0=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{f0(s,r);s.uniforms.uP={value:pen};s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=normalize(position);');
  s.fragmentShader='varying vec3 vO;uniform vec3 uP[12];\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 o=normalize(vO);float b1=-1.,b2=-1.;vec3 c1=uP[0],c2=uP[1];for(int i=0;i<12;i++){float d=dot(o,uP[i]);if(d>b1){b2=b1;c2=c1;b1=d;c1=uP[i];}else if(d>b2){b2=d;c2=uP[i];}}
   vec3 t=normalize(c2-c1*dot(c2,c1)),q=normalize(o-c1*b1);float r=acos(clamp(b1,-1.,1.)),a=acos(clamp(dot(t,q),-1.,1.));float pr=.36*cos(.6283)/cos(a-.0);float w=fwidth(r)*1.2+.004;float pn=1.-smoothstep(pr-w,pr+w,r);float ln=(1.-smoothstep(.035-w,.035+w,abs(sin(a)*r)))*step(cos(1.0),dot(t,q));diffuseColor.rgb=mix(vec3(1.),vec3(.015,0.,.004),max(pn,ln));`)};m.customProgramCacheKey=()=>'ball';
 const G=new THREE.Group(),o=new THREE.Mesh(new THREE.SphereGeometry(.142,40,28),m);o.castShadow=true;G.add(o);outline(o,inkMat(.014,1.4));return G}

// مسار المدرجات: مستطيل بحواف مدورة
function ring(d,n){const a=39.5+d,b=61.5+d,r=15+d*.9,L=[];const S=[2*(b-r),PI*r/2,2*(a-r),PI*r/2],T=2*(S[0]+S[1]+S[2]+S[3]);
 for(let i=0;i<n;i++){let s=i/n*T,k=0;while(s>S[k%4]){s-=S[k%4];k++}let x,z,nx,nz;const cx=a-r,cz=b-r;
  if(k===0){x=a;z=-cz+s;nx=1;nz=0}else if(k===1){const t=s/r;x=cx+Math.cos(t)*r;z=cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}else if(k===2){x=cx-s;z=b;nx=0;nz=1}else if(k===3){const t=PI/2+s/r;x=-cx+Math.cos(t)*r;z=cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}
  else if(k===4){x=-a;z=cz-s;nx=-1;nz=0}else if(k===5){const t=PI+s/r;x=-cx+Math.cos(t)*r;z=-cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}else if(k===6){x=-cx+s;z=-b;nx=0;nz=-1}else{const t=PI*1.5+s/r;x=cx+Math.cos(t)*r;z=-cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}
  L.push([x,z+52.5,nx,nz])}L.len=T;return L}
function loft(prof,n,mat,uvS){const rs=prof.map(p=>ring(p[0],n)),pos=[],uv=[],ix=[];prof.forEach((p,j)=>{rs[j].concat([rs[j][0]]).forEach((q,i)=>{pos.push(q[0],p[1],q[1]);uv.push(i/n*(uvS||1),p[2]??j/(prof.length-1))})});const w=n+1;for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return new THREE.Mesh(g,mat)}
export const TIERS=[{d:1.6,y:1.9,rows:14,run:1.2,rise:.72},{d:20.8,y:14.6,rows:14,run:1.2,rise:.92}];
export function bowl(Q,atlas){
 const G=new THREE.Group(),N=200,wall=flat('#fff',{side:THREE.DoubleSide}),edge=flat('#ccc',{side:THREE.DoubleSide}),ink=flat(INK,{side:THREE.DoubleSide}),st=canvas(256,1120,()=>{}),stT=tex(st,{rep:[1,1]}),seat=flat('#fff',{map:stT,side:THREE.DoubleSide}),rc=canvas(128,8,()=>{}),rT=tex(rc,{rep:[1,1]}),roof=flat('#fff',{map:rT,side:THREE.DoubleSide}),T=TIERS,e=t=>[t.d+t.rows*t.run,t.y+t.rows*t.rise],[e0x,e0y]=e(T[0]),[e1x,e1y]=e(T[1]);
 const line=(d,y,h=.16)=>loft([[d,y],[d,y+h]],N,ink);
 G.add(loft([[0,0],[0,1.5]],N,wall),loft([[0,1.5],[T[0].d,T[0].y-.2]],N,edge),line(-.02,1.42),line(-.02,0,.12),loft([[T[0].d,T[0].y-.22,0],[e0x,e0y-.22,1]],N,seat,86),loft([[e0x,e0y-.2],[e0x+1.2,e0y-.2]],N,edge),loft([[e0x+1.2,e0y-.2],[e0x+1.2,e0y+1.1],[T[1].d-.4,T[1].y-2.2]],N,edge),loft([[T[1].d-.4,T[1].y-2.2],[T[1].d-.4,T[1].y+.5]],N,wall),line(T[1].d-.42,T[1].y+.40,.20),line(T[1].d-.42,T[1].y-2.25,.18),loft([[T[1].d-.4,T[1].y+.5],[T[1].d,T[1].y-.2]],N,edge),loft([[T[1].d,T[1].y-.22,0],[e1x,e1y-.22,1]],N,seat,110),loft([[e1x,e1y-.2],[e1x+1.4,e1y+6]],N,wall));
 // سقف مخطط مثل المظلات
 G.add(loft([[e1x+2.4,e1y+5.2],[e1x-8,e1y+8.6],[T[1].d-1.5,e1y+9.6],[T[1].d-3.0,e1y+8.9]],N,roof,64),line(T[1].d-3.04,e1y+8.86,.30),line(e1x+2.44,e1y+5.1,.3));
 // شريط الشاشات بين الدورين
 const rib=canvas(4096,96,()=>{}),rt=tex(rib,{rep:[4,1]}),R=loft([[T[1].d-.46,T[1].y-1.95,0],[T[1].d-.46,T[1].y+.12,1]],N,flat('#fff',{map:rt,side:THREE.DoubleSide}),1);G.add(R);
 // زينة مثلثات على طرف السقف وقدام المدرج
 const bt=new THREE.BufferGeometry();bt.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,0,-1,0],3));const flags=[],bm=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),bk=flat(INK,{side:THREE.DoubleSide});for(const[d,y,w,h,n]of[[T[1].d-3.1,e1y+8.8,1.5,2.0,250],[T[1].d-.55,T[1].y-2.15,1.0,1.25,320]]){const I=new THREE.InstancedMesh(bt,bm,n),B=new THREE.InstancedMesh(bt,bk,n),M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new V3(0,1,0);ring(d,n).forEach((p,i)=>{q.setFromAxisAngle(up,Math.atan2(-p[2],-p[3]));M.compose(new V3(p[0]-p[2]*.03,y,p[1]-p[3]*.03),q,new V3(w,h,1));I.setMatrixAt(i,M);M.compose(new V3(p[0]+p[2]*.02,y+.1,p[1]+p[3]*.02),q,new V3(w*1.28,h*1.24,1));B.setMatrixAt(i,M);I.setColorAt(i,C('#fff'))});G.add(I,B);I.frustumCulled=B.frustumCulled=false;flags.push(I)}
 // الجمهور
 const seats=[];T.forEach((t,k)=>{for(let r=0;r<t.rows;r++){const d=t.d+(r+.5)*t.run,y=t.y+r*t.rise,p=ring(d,1),n=Math.floor(p.len/Q.seat),L=ring(d,n);L.forEach((q,i)=>{if(i%34<2)return;if(Math.random()<.05)return;seats.push([q[0]+rnd(-.10,.10),y,q[1]+rnd(-.10,.10),i/n])})}});
 const n=seats.length,g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1);b.translate(0,.5,0);g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);const P=new Float32Array(n*3),A=new Float32Array(n*4);seats.forEach((s,i)=>{P.set([s[0],s[1],s[2]],i*3);A.set([rnd(16)|0,Math.random(),Math.random(),s[3]],i*4)});g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,3));g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=n;
 const mk=(c,d)=>{const t=tex(c,{data:1,an:4});t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t},u={tC:{value:mk(atlas.map)},tM:{value:mk(atlas.mask)},uT:{value:0},uEx:{value:.25},uSad:{value:0},uSide:{value:0},cA:{value:C('#e8202f')},cB:{value:C('#1f56ea')},cX:{value:C('#ffc021')},uW:{value:-1},uL:{value:1},fogC:{value:C('#fff')},uF:{value:.002}};
 const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:`attribute vec3 iP;attribute vec4 iA;uniform float uT,uEx,uSad,uSide,uW;uniform vec3 cA,cB,cX;varying vec2 vU;varying vec3 vC;varying float vD,vS;
  void main(){float sd=step(0.,iP.x);float mine=uSide<-.5?1.-sd:uSide>.5?sd:1.;float ph=iA.y,t=uT*(.9+ph*.7)+ph*17.;float ex=clamp(uEx*mix(.35,1.,mine),0.,1.);float sad=uSad*(1.-mine);
   float wv=uW<0.?0.:exp(-pow((fract(iA.w-uW+.5)-.5)*26.,2.));float on=step(1.-max(ex,wv),fract(ph*7.31+floor(t*.55)*.37));float col=on>.5?floor(mod(t*1.6+ph*3.,3.)):(fract(ph*3.7)<.35+ex*.4?3.:4.);if(sad>fract(ph*5.1))col=5.;
   float j=on*abs(sin(t*5.2))*.26*max(ex,wv);vec3 p=iP;p.y+=j-.05;vec3 to=normalize(vec3(cameraPosition.x-p.x,0.,cameraPosition.z-p.z));vec3 r=vec3(to.z,0.,-to.x);float s=.95+.12*fract(ph*9.);
   vec3 w=p+r*position.x*1.52*s+vec3(0.,position.y*1.92*s,0.);vU=vec2((col+uv.x)/6.,1.-(iA.x+1.-uv.y)/16.);float k=iA.z;vC=k<.66?mix(cA,cB,sd):k<.80?vec3(1.):k<.92?cX:vec3(.17,.72,.45);vS=.93+.07*fract(ph*13.);vec4 mv=viewMatrix*vec4(w,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tC,tM;uniform vec3 fogC;uniform float uL,uF;varying vec2 vU;varying vec3 vC;varying float vD,vS;void main(){vec4 t=texture2D(tC,vU);if(t.a<.5)discard;float m=texture2D(tM,vU).r;vec3 a=t.rgb/max(t.a,.5);vec3 c=pow(a,vec3(2.2));c=mix(c,c*vC,smoothstep(.15,.5,m));c*=vS*uL;c=mix(c,fogC,1.-exp(-vD*uF));gl_FragColor=vec4(c,1.);}`});
 const cr=new THREE.Mesh(g,m);cr.frustumCulled=false;G.add(cr);
 const paint=(s,a,b2)=>{wall.color.set(s.wall);edge.color.set(s.edge);const x=st.getContext('2d'),W=256,H=1120,R=14;for(let r=0;r<R;r++){const h=H/R,y=H-(r+1)*h;x.fillStyle=s.edge;x.fillRect(0,y,W,h);x.fillStyle=s.wall;x.fillRect(0,y+h*.80,W,h*.20);for(let i=0;i<4;i++){const X=i*W/4+7,w=W/4-14;x.fillStyle=INK;x.beginPath();x.roundRect(X-3,y+5,w+6,h*.70,12);x.fill();x.fillStyle=s.seat[(i+r)%2];x.beginPath();x.roundRect(X+1,y+9,w-2,h*.70-8,9);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X+w-11,y+13,5,h*.70-18)}}stT.needsUpdate=true;
  const y=rc.getContext('2d');y.fillStyle=s.roof[0];y.fillRect(0,0,64,8);y.fillStyle=s.roof[1];y.fillRect(64,0,64,8);y.fillStyle=INK;y.fillRect(0,0,3,8);y.fillRect(62,0,4,8);y.fillRect(125,0,3,8);rT.needsUpdate=true;const F=[a.c1,'#ffffff','#ffc021',b2.c1,'#ffffff','#2bb673'];flags.forEach(I=>{for(let i=0;i<I.count;i++)I.setColorAt(i,C(F[i%6]));I.instanceColor.needsUpdate=true});u.fogC.value.set(s.sky[1]);u.uL.value=s.night?.80:1;u.uF.value=s.night?.0042:.0030};
 G.userData={u,rib,rt,n,paint};return G}

export function boards(){ // لوحات إعلانات حول الملعب
 const G=new THREE.Group(),c=canvas(4096,128,()=>{}),t=tex(c,{rep:[1,1],an:16}),iK=inkMat(.05,1.4),sd=flat('#fffdf6');const mk=(len,x,z,ry,o)=>{const T=t.clone();T.needsUpdate=true;T.repeat.set(len/30,1);T.offset.x=o;const b=new THREE.Mesh(new THREE.BoxGeometry(len,.95,.16),[sd,sd,sd,sd,flat('#fff',{map:T}),sd]);b.position.set(x,.52,z);b.rotation.y=ry;b.rotation.order='YXZ';b.rotation.x=-.06;G.add(b);const l=new THREE.Mesh(new THREE.BoxGeometry(len+.14,1.09,.08),flat(INK));l.position.copy(b.position);l.rotation.copy(b.rotation);G.add(l);const v=new V3(0,0,-.06).applyEuler(b.rotation);l.position.add(v);b.castShadow=true;return T};
 const L=[mk(27,-18.5,-4.6,0,0),mk(27,18.5,-4.6,0,.45),mk(9.2,0,-5.4,0,.2),mk(100,-37.4,52,PI/2,0),mk(100,37.4,52,-PI/2,.3),mk(68,0,109.8,PI,0)];G.userData={c,L,t};return G}

export function screen(){const c=canvas(1024,420,()=>{}),t=tex(c),G=new THREE.Group(),m=flat('#fff',{map:t}),fr=flat('#ffc021'),ik=flat(INK);
 for(const[x,z,r,s]of[[0,-22,0,1],[0,131,PI,1.25]]){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(22.6,10.8,.5),ik),new THREE.Mesh(new THREE.BoxGeometry(21.9,10.1,.8),fr),new THREE.Mesh(new THREE.BoxGeometry(20.7,8.9,.9),ik));const p=new THREE.Mesh(new THREE.PlaneGeometry(20,8.2),m);p.position.z=.48;g.add(p);g.position.set(x,30.5,z);g.rotation.y=r;g.rotation.order='YXZ';g.rotation.x=.16;g.scale.setScalar(s);G.add(g)}G.userData={c,t};return G}

export function lamps(){ // كشافات، وتتوهج بالثيمات الليلية
 const G=new THREE.Group(),sp=canvas(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.2,'rgba(255,244,200,.45)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}),T=tex(sp),bm=flat('#fff6cf'),hs=flat('#3a3f52'),ik=flat(INK),gl=new THREE.SpriteMaterial({map:T,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.0,fog:false});
 for(const[x,z]of[[-36,-6],[-14,-13.2],[14,-13.2],[36,-6],[-44,24],[44,24],[-44,80],[44,80],[-24,117],[24,117]]){const g=new THREE.Group();g.position.set(x,33,z);g.lookAt(0,0,z<0?26:z>105?80:z);g.add(new THREE.Mesh(new THREE.BoxGeometry(7.6,2.6,.3),ik),new THREE.Mesh(new THREE.BoxGeometry(7.2,2.2,.4),hs));for(let i=0;i<6;i++)for(let j=0;j<2;j++){const k=new THREE.Mesh(new THREE.CircleGeometry(.50,16),ik),l=new THREE.Mesh(new THREE.CircleGeometry(.40,16),bm);k.position.set(-2.95+i*1.18,-.52+j*1.04,.22);l.position.copy(k.position).setZ(.24);g.add(k,l)}const s=new THREE.Sprite(gl);s.scale.setScalar(20);s.position.z=.8;g.add(s);G.add(g)}G.userData={gl};return G}

export function sky(){const G=new THREE.Group(),u={a:{value:C('#4fb4f2')},b:{value:C('#a9defb')},c:{value:C('#fff')},n:{value:0}};const d=new THREE.Mesh(new THREE.SphereGeometry(390,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 a,b,c;uniform float n;varying vec3 v;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){float y=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.06,.10,y));k=mix(k,a,smoothstep(.08,.55,y));if(n>.5){vec3 g=normalize(v)*46.;vec3 i=floor(g);float s=h(i);vec3 q=fract(g)-.5;k+=step(.94,s)*smoothstep(.24,.10,length(q))*vec3(1.,.95,.7)*smoothstep(.1,.3,y);}gl_FragColor=vec4(k,1.);}`}));d.renderOrder=-10;d.frustumCulled=false;G.add(d);
 const cc=canvas(512,300,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(70,250);x.bezierCurveTo(-10,250,0,150,80,150);x.bezierCurveTo(80,60,200,30,250,95);x.bezierCurveTo(300,10,450,40,430,140);x.bezierCurveTo(530,130,540,250,450,250);x.closePath();x.fill();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,214,512,60)}),cm=new THREE.SpriteMaterial({map:tex(cc),transparent:true,depthWrite:false,fog:false}),cl=[];for(const[x,y,z,s]of[[-120,74,-210,70],[60,92,-240,90],[170,66,-150,60],[-210,80,-40,80],[210,86,60,80],[-150,72,190,70],[90,88,230,90],[-20,120,-250,60]]){const p=new THREE.Sprite(cm);p.position.set(x,y,z);p.scale.set(s,s*.58,1);p.renderOrder=-9;G.add(p);cl.push(p)}
 G.userData={u,cm,cl};return G}

export function confetti(n){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0]),3));g.setIndex([0,1,2,2,1,3]);const a=new Float32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n*4;i++){a[i]=Math.random();b[i]=Math.random()}g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=n;
 const u={uT:{value:99},uC:{value:new V3()},c1:{value:new THREE.Color(1,.8,.3)},c2:{value:new THREE.Color(1,1,1)},c3:{value:new THREE.Color(.8,.1,.15)},uS:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:`attribute vec4 a,b;uniform float uT,uS;uniform vec3 uC,c1,c2,c3;varying vec3 vC;varying float vN;void main(){float sd=step(.5,b.w)*2.-1.;float t=max(uT-a.w*.5,0.);vec3 o=uC+vec3(sd*5.5*uS,0.,(b.z-.5)*3.);vec3 v=vec3(-sd*(1.5+a.x*6.),9.+a.y*7.,(a.z-.5)*7.)*uS;float k=1.7;vec3 p=o+v*(1.-exp(-k*t))/k;p.y-=1.05*t+.55*t*t*exp(-.5*t);p.x+=sin(t*3.+b.x*20.)*.22;p.z+=cos(t*2.6+b.y*20.)*.22;p.y=max(p.y,.02+b.x*.02);
  float s=p.y>.06?1.:0.;float r=t*(5.+b.x*9.)*s+b.y*6.;vec3 q=vec3(position.x*.10,position.y*.17,0.);float c=cos(r),n=sin(r);q=vec3(q.x*c-q.y*n*.2,q.y*c,q.y*n+q.x*n);if(s<.5)q=vec3(position.x*.10,0.,position.y*.17);vN=abs(c);vC=b.z<.4?c1:b.z<.7?c2:c3;gl_Position=projectionMatrix*viewMatrix*vec4(p+q*step(.001,t)*step(uT,11.),1.);}`,fragmentShader:`varying vec3 vC;varying float vN;void main(){gl_FragColor=vec4(vC*(.72+.33*vN),1.);}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.userData.u=u;return o}

// الاستاد: عشب، خطوط، مرمى وشبكة، مدرجات، شاشات، إضاءة ومطر
// الاحداثيات: منتصف خط المرمى = الاصل، والملعب يمتد على +z، ونقطة الجزاء z=11
import * as THREE from 'three';
export const PI=Math.PI,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const V3=THREE.Vector3;
function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h,c);return c}
export function tex(c,o={}){const t=c instanceof HTMLCanvasElement?new THREE.CanvasTexture(c):c;t.colorSpace=o.data?THREE.NoColorSpace:THREE.SRGBColorSpace;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...o.rep)}t.anisotropy=o.an??8;return t}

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
vec3 turf(vec2 p){float a=clamp(sin(p.y*3.14159/5.5)*9.,-1.,1.),b=clamp(sin((p.x+2.75)*3.14159/5.5)*9.,-1.,1.);
 float s=.5+.5*(a*.62+b*.38);float m=vn(p*.16)*.5+vn(p*.9)*.3+vn(p*4.)*.2;vec3 c=mix(vec3(.022,.082,.014),vec3(.046,.142,.022),s);
 c*=.70+.55*m;float worn=smoothstep(3.2,.4,length((p-vec2(0.,1.2))*vec2(.62,1.)))*.55+smoothstep(1.1,.1,length(p-vec2(0.,11.1)))*.40;return mix(c,vec3(.105,.105,.036),worn*vn(p*7.));}
`;
export function pitch(Q){
 const g=canvas(1024,1024,(x,w)=>{x.fillStyle='#777';x.fillRect(0,0,w,w);for(let i=0;i<26000;i++){const v=60+rnd(175)|0,a=rnd(PI*2),l=5+rnd(13),X=rnd(w),Y=rnd(w);x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.lineWidth=.8+rnd(1.6);for(const[ox,oy]of[[0,0],[w,0],[-w,0],[0,w],[0,-w]]){if(X+ox<-20||X+ox>w+20||Y+oy<-20||Y+oy>w+20)continue;x.beginPath();x.moveTo(X+ox,Y+oy);x.lineTo(X+ox+Math.cos(a)*l,Y+oy+Math.sin(a)*l);x.stroke()}}});
 const t=tex(g,{data:1,rep:[1,1],an:16}),m=new THREE.MeshStandardMaterial({roughness:.86,metalness:0,envMapIntensity:.35});
 m.onBeforeCompile=s=>{s.uniforms.tG={value:t};s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vW;uniform sampler2D tG;\n'+LINES+s.fragmentShader.replace('#include <map_fragment>',`vec2 P=vW.xz;float g1=texture2D(tG,P*.55).r,g2=texture2D(tG,P*.171+.3).r,g3=texture2D(tG,P*2.1).r;vec3 col=turf(P)*(.38+1.25*(g1*.42+g2*.34+g3*.24));
   float dl=lines(P),fw=max(fwidth(dl),.004);float ln=1.-smoothstep(.058-fw,.058+fw,dl);col=mix(col,vec3(.80,.84,.80)*(.72+.42*g3),ln*(.90));diffuseColor.rgb=col;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-.26*vn(P*.35)-.10*g3;')
   .replace('#include <normal_fragment_maps>',`{float e=.006;float hx=texture2D(tG,(P+vec2(e,0.))*.55).r-g1,hz=texture2D(tG,(P+vec2(0.,e))*.55).r-g1;vec3 nW=normalize(vec3(-hx*1.6,1.,-hz*1.6));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}`)};
 const o=new THREE.Mesh(new THREE.PlaneGeometry(150,160),m);o.rotation.x=-PI/2;o.position.set(0,0,52.5);o.receiveShadow=true;return o}

export function blades(Q){ // عشب حقيقي قريب من الكاميرا
 const n=Q.blades,b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,-.32,.55,0,.32,.55,0,0,1,0]),3));b.setIndex([0,1,2,2,1,3,2,3,4]);
 const g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);const a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=rnd(-1,1);a[i*4+1]=rnd(-1,1);a[i*4+2]=rnd(PI);a[i*4+3]=rnd()}g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
 const u={uC:{value:new THREE.Vector2(0,11)},uR:{value:7},uT:{value:0},uL:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:`attribute vec4 a;uniform vec2 uC;uniform float uR,uT;varying vec2 vP;varying float vH;varying vec3 vN;varying float vF;varying float vQ;
  void main(){vec2 p=uC+mod(a.xy*uR+uR-uC,2.*uR)-uR;float d=length(p-uC)/uR,cd=distance(cameraPosition,vec3(p.x,0.,p.y));vQ=smoothstep(3.5,10.,cd);vF=smoothstep(1.,.72,d)*(1.-smoothstep(9.,14.,cd));float h=(.022+.020*a.w)*vF;float c=cos(a.z),s=sin(a.z);float w=.0052+.0022*a.w;
  float bend=(.35+.9*fract(a.w*7.))*h;float wind=sin(uT*1.7+p.x*1.3+p.y*.9)*.0035;vec3 q=vec3(position.x*w*c,position.y*h,position.x*w*s);q.x+=(-s*bend+wind)*position.y*position.y;q.z+=(c*bend)*position.y*position.y;
  vP=p;vH=position.y;vN=normalize(vec3(-s,.9,c));gl_Position=projectionMatrix*viewMatrix*vec4(p.x+q.x,q.y,p.y+q.z,1.);}`,
  fragmentShader:LINES+`uniform float uL;varying vec2 vP;varying float vH;varying vec3 vN;varying float vF;varying float vQ;void main(){if(vF<.03)discard;vec3 c=turf(vP)*mix(.62+1.05*vH,1.+.12*vH,vQ);float ln=1.-smoothstep(.05,.062,lines(vP));c=mix(c,vec3(.78,.82,.78)*(.55+.6*vH),ln*.9);gl_FragColor=vec4(c*uL,1.);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.userData.u=u;return o}

export function goal(){
 const G=new THREE.Group(),W=7.32/2,H=2.44,r=.06,post=new THREE.MeshPhysicalMaterial({color:0xf4f6f8,roughness:.22,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:1.1});
 for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(r,r,H+r,24),post);p.position.set(s*(W+r),(H+r)/2,-r);G.add(p);const b=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,1,12),post);const A=new V3(s*(W+r),H,-r),B=new V3(s*(W+r),H-.10,-1.0);b.position.copy(A).lerp(B,.5);b.scale.y=A.distanceTo(B);b.quaternion.setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize());G.add(b);const c=b.clone(),D=new V3(s*(W+r),0,-2.05);c.position.copy(B).lerp(D,.5);c.scale.y=B.distanceTo(D);c.quaternion.setFromUnitVectors(new V3(0,1,0),D.clone().sub(B).normalize());G.add(c)}
 const x=new THREE.Mesh(new THREE.CylinderGeometry(r,r,7.32+r*4,24),post);x.rotation.z=PI/2;x.position.set(0,H+r,-r);G.add(x);
 const bb=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,7.32+r*2,12),post);bb.rotation.z=PI/2;bb.position.set(0,.03,-2.05);G.add(bb);G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 // الشبكة
 const nt=canvas(128,128,(c,w)=>{c.clearRect(0,0,w,w);c.strokeStyle='#fff';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.moveTo(0,w);c.lineTo(w,w);c.moveTo(0,0);c.lineTo(0,w);c.moveTo(w,0);c.lineTo(w,w);c.stroke();c.fillStyle='#fff';for(const[X,Y]of[[0,0],[w,0],[0,w],[w,w]]){c.beginPath();c.arc(X,Y,10,0,7);c.fill()}});
 const T=tex(nt,{rep:[1,1],an:16});const u={uH:{value:new V3(0,1,-9)},uA:{value:0},uTm:{value:0},uW:{value:0}};
 const nm=new THREE.MeshStandardMaterial({map:T,transparent:true,side:THREE.DoubleSide,roughness:.9,color:0xffffff,alphaTest:.12,depthWrite:false});
 nm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='uniform vec3 uH;uniform float uA,uTm,uW;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;float pin=smoothstep(0.,.35,uv.y)*smoothstep(0.,.12,1.-abs(position.x)/3.75+.12)*color.r;float r_=distance(position,uH);float g=exp(-r_*r_*1.35);
   float wv=exp(-r_*.75)*sin(r_*4.2-uTm*13.)*exp(-uTm*2.6);transformed+=normalize(uH-vec3(uH.x,uH.y*.55,1.2))*(uA*g+wv*.16*step(.001,uTm))*pin;transformed.z+=sin(position.x*1.7+uW)*.012*pin+sin(position.y*3.+uW*1.6)*.010*pin;`)};
 nm.vertexColors=true;
 const P=[[0,H,-.02],[0,H-.08,-1.0],[0,H-.42,-1.13],[0,.05,-2.03]];
 const strip=(nx,ny,f)=>{const g=new THREE.PlaneGeometry(1,1,nx,ny),p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const a=uv.getX(i),b=1-uv.getY(i),[X,Y,Z,U,V,k]=f(a,b);p.setXYZ(i,X,Y,Z);uv.setXY(i,U,V);c[i*3]=c[i*3+1]=c[i*3+2]=k}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g};
 const path=b=>{const L=[1.003,.364,2.055],S=L[0]+L[1]+L[2];let d=b*S;for(let i=0;i<3;i++){if(d<=L[i]||i===2){const t=Math.min(d/L[i],1);return[P[i][1]+(P[i+1][1]-P[i][1])*t,P[i][2]+(P[i+1][2]-P[i][2])*t]}d-=L[i]}},cell=.125;
 const main=new THREE.Mesh(strip(72,40,(a,b)=>{const[Y,Z]=path(b);return[(a-.5)*2*(W+r),Y,Z,a*7.44/cell,b*3.42/cell,1]}),nm);
 // نلون بالابيض الكامل ونستخدم اللون كتثبيت
 G.add(main);for(const s of[-1,1]){const g=strip(14,20,(a,b)=>{const Y=H*(1-b),zb=Y>H-.42?-1.0-(H-Y)*.3:-1.13-(H-.42-Y)/(H-.47)*.9,Z=-.03+a*(zb+.03);return[s*(W+r),Y,Z,a*2/cell,b*H/cell,.12]});G.add(new THREE.Mesh(g,nm))}
 G.children.forEach(o=>{if(o.material===nm){o.castShadow=false;o.renderOrder=3}});G.userData={u};return G}

export function ball(){
 const f=(1+5**.5)/2,ic=[];for(const a of[-1,1])for(const b of[-f,f])ic.push([0,a,b],[a,b,0],[b,0,a]);const pen=ic.map(v=>new V3(...v).normalize()),hex=[];
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(pen[i].dot(pen[j])>.4&&pen[j].dot(pen[k])>.4&&pen[i].dot(pen[k])>.4)hex.push(pen[i].clone().add(pen[j]).add(pen[k]).normalize());
 const all=[...pen,...hex],m=new THREE.MeshPhysicalMaterial({roughness:.34,clearcoat:.55,clearcoatRoughness:.28,envMapIntensity:.9});
 m.onBeforeCompile=s=>{s.uniforms.uP={value:all};s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=normalize(position);');
  s.fragmentShader='varying vec3 vO;uniform vec3 uP[32];\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 o=normalize(vO);float b1=-1.,b2=-1.;int id=0;for(int i=0;i<32;i++){float d=dot(o,uP[i])*(i<12?1.018:1.);if(d>b1){b2=b1;b1=d;id=i;}else if(d>b2)b2=d;}float sm=smoothstep(.0045,.016,b1-b2);diffuseColor.rgb=mix(vec3(.02),id<12?vec3(.018,.02,.024):vec3(.90,.91,.92),sm*.92+.08);`)};
 const o=new THREE.Mesh(new THREE.SphereGeometry(.112,48,32),m);o.castShadow=true;return o}

// مسار المدرجات: مستطيل بحواف مدورة
function ring(d,n){const a=39.5+d,b=61.5+d,r=15+d*.9,L=[];const S=[2*(b-r),PI*r/2,2*(a-r),PI*r/2],T=2*(S[0]+S[1]+S[2]+S[3]);
 for(let i=0;i<n;i++){let s=i/n*T,k=0;while(s>S[k%4]){s-=S[k%4];k++}let x,z,nx,nz;const cx=a-r,cz=b-r;
  if(k===0){x=a;z=-cz+s;nx=1;nz=0}else if(k===1){const t=s/r;x=cx+Math.cos(t)*r;z=cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}else if(k===2){x=cx-s;z=b;nx=0;nz=1}else if(k===3){const t=PI/2+s/r;x=-cx+Math.cos(t)*r;z=cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}
  else if(k===4){x=-a;z=cz-s;nx=-1;nz=0}else if(k===5){const t=PI+s/r;x=-cx+Math.cos(t)*r;z=-cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}else if(k===6){x=-cx+s;z=-b;nx=0;nz=-1}else{const t=PI*1.5+s/r;x=cx+Math.cos(t)*r;z=-cz+Math.sin(t)*r;nx=Math.cos(t);nz=Math.sin(t)}
  L.push([x,z+52.5,nx,nz])}L.len=T;return L}
function loft(prof,n,mat,uvS){const rs=prof.map(p=>ring(p[0],n)),pos=[],uv=[],ix=[];prof.forEach((p,j)=>{rs[j].concat([rs[j][0]]).forEach((q,i)=>{pos.push(q[0],p[1],q[1]);uv.push(i/n*(uvS||1),p[2]??j/(prof.length-1))})});const w=n+1;for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return new THREE.Mesh(g,mat)}
export const TIERS=[{d:1.6,y:1.9,rows:20,run:.82,rise:.46},{d:20.2,y:13.6,rows:21,run:.80,rise:.60}];
export function bowl(Q,crowdTex,maskTex){
 const G=new THREE.Group(),con=new THREE.MeshStandardMaterial({color:0x20242a,roughness:.95,side:THREE.DoubleSide}),st=canvas(256,1024,(x,w,h)=>{const R=20;for(let r=0;r<R;r++){const y=h-(r+1)*h/R;x.fillStyle='#0d0f13';x.fillRect(0,y,w,h/R);for(let i=0;i<8;i++){x.fillStyle=(i+r)%7===0?'#262b33':'#1b1f26';x.fillRect(i*w/8+3,y+8,w/8-6,h/R*.52);x.fillStyle='#2c323b';x.fillRect(i*w/8+3,y+8,w/8-6,3)}}}),stT=tex(st,{rep:[1,1]}),seat=new THREE.MeshStandardMaterial({map:stT,roughness:.7,side:THREE.DoubleSide}),dk=new THREE.MeshStandardMaterial({color:0x0c0e12,roughness:.8,side:THREE.DoubleSide}),N=220;
 const T=TIERS,e=t=>[t.d+t.rows*t.run,t.y+t.rows*t.rise];const[e0x,e0y]=e(T[0]),[e1x,e1y]=e(T[1]);
 G.add(loft([[0,0],[0,1.5],[T[0].d,T[0].y-.2]],N,con),loft([[T[0].d,T[0].y-.22,0],[e0x,e0y-.22,1]],N,seat,92),loft([[e0x,e0y-.2],[e0x+1.2,e0y-.2],[e0x+1.2,e0y+1.3],[T[1].d-.4,T[1].y-1.7]],N,con));G.add(loft([[T[1].d-.4,T[1].y-1.7],[T[1].d-.4,T[1].y+.5],[T[1].d,T[1].y-.2]],N,dk),loft([[T[1].d,T[1].y-.22,0],[e1x,e1y-.22,1]],N,seat,120),loft([[e1x,e1y-.2],[e1x+1.4,e1y+5.5]],N,dk));
 // سقف
 const rf=new THREE.MeshStandardMaterial({color:0x14181d,roughness:.55,metalness:.6,side:THREE.DoubleSide});G.add(loft([[e1x+1.6,e1y+5.4],[e1x-9,e1y+8.4],[T[1].d-3.5,e1y+9.6],[T[1].d-3.5,e1y+8.9],[e1x-9,e1y+7.6],[e1x+1.6,e1y+4.7]],N,rf));
 const glow=(c,i)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide});
 G.add(loft([[T[1].d-3.52,e1y+9.35],[T[1].d-3.52,e1y+9.12]],N,glow(0xdfeeff,3.2)));
 // شريط شاشات بين الدورين
 const rib=canvas(4096,64,()=>{}),rt=tex(rib,{rep:[4,1]}),rm=new THREE.MeshBasicMaterial({map:rt,side:THREE.DoubleSide});rm.color.setScalar(1.15);const R=loft([[T[1].d-.45,T[1].y-1.45,0],[T[1].d-.45,T[1].y-.35,1]],N,rm,1);G.add(R);
 // الجمهور
 const seats=[];T.forEach((t,k)=>{for(let r=0;r<t.rows;r++){const d=t.d+(r+.5)*t.run,y=t.y+r*t.rise,p=ring(d,1),n=Math.floor(p.len/Q.seat),L=ring(d,n);L.forEach((q,i)=>{if(i%46<2||(k===0&&r===0&&i%9===0))return;if(Math.random()<.055)return;seats.push([q[0]+rnd(-.09,.09),y,q[1]+rnd(-.09,.09),i/n,r+k*20])})}});
 const n=seats.length,g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1);b.translate(0,.5,0);g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);const P=new Float32Array(n*3),A=new Float32Array(n*4);
 seats.forEach((s,i)=>{P.set([s[0],s[1],s[2]],i*3);const q=Math.random(),kd=q<.30?2:q<.50?3:q<.58?5:[0,1,4][rnd(3)|0];A.set([kd,Math.random(),Math.random(),s[3]],i*4)});g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,3));g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=n;
 const u={tC:{value:crowdTex},tM:{value:maskTex},uT:{value:0},uEx:{value:.25},uSad:{value:0},uSide:{value:0},cA:{value:new THREE.Color(0xc4122a)},cB:{value:new THREE.Color(0x1247c9)},uW:{value:-1},uLit:{value:1},fogC:{value:new THREE.Color(0x0a0e14)}};
 const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:`attribute vec3 iP;attribute vec4 iA;uniform float uT,uEx,uSad,uSide,uW;uniform vec3 cA,cB;varying vec2 vU;varying vec3 vC;varying float vD,vS,vL;
  void main(){float sd=step(0.,iP.x);float mine=uSide<-.5?1.-sd:uSide>.5?sd:1.;float ph=iA.y,t=uT*(.9+ph*.7)+ph*17.;float ex=clamp(uEx*mix(.35,1.,mine),0.,1.);float sad=uSad*(1.-mine);
   float wv=uW<0.?0.:exp(-pow((fract(iA.w-uW+.5)-.5)*26.,2.));float on=step(1.-max(ex,wv),fract(ph*7.31+floor(t*.55)*.37));float col=on>.5?floor(mod(t*1.4+ph*3.,3.)):(fract(ph*3.7)<.35+ex*.4?3.:4.);if(sad>fract(ph*5.1))col=5.;
   float j=on*abs(sin(t*5.2))*.20*max(ex,wv);vec3 p=iP;p.y+=j-.10;vec3 to=normalize(vec3(cameraPosition.x-p.x,0.,cameraPosition.z-p.z));vec3 r=vec3(to.z,0.,-to.x);float s=.94+.12*fract(ph*9.);
   vec3 w=p+r*position.x*.98*s+vec3(0.,position.y*1.24*s,0.);vU=vec2((col+uv.x)/6.,1.-(iA.x+1.-uv.y)/6.);float k=iA.z;vec3 team=mix(cA,cB,sd);vec3 nt=k<.86?vec3(.85):k<.92?vec3(.10,.11,.14):vec3(.55,.50,.42);vC=k<.70?team:nt;vS=.70+.30*fract(ph*13.);vL=smoothstep(34.,2.,iP.y);
   vec4 mv=viewMatrix*vec4(w,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tC,tM;uniform vec3 fogC;uniform float uLit,uT;varying vec2 vU;varying vec3 vC;varying float vD,vS,vL;void main(){vec4 t=texture2D(tC,vU);if(t.a<.45)discard;float m=texture2D(tM,vU).r;vec3 c=t.rgb*t.rgb;c*=mix(vec3(1.),vC,m);c*=vS*(.13+.40*vL)*uLit;c=mix(vec3(dot(c,vec3(.33))),c,1.12);float fl=step(.9985,fract(sin(dot(vec2(vS*91.7,floor(uT*9.)),vec2(12.98,78.2)))*43758.5));c+=vec3(2.6,2.8,3.2)*fl*smoothstep(.55,.0,distance(vU*vec2(6.,6.)-floor(vU*vec2(6.,6.)),vec2(.5,.72)))*step(14.,vD);c=mix(c,fogC,1.-exp(-vD*.0052));gl_FragColor=vec4(c,1.);}`});
 const cr=new THREE.Mesh(g,m);cr.frustumCulled=false;G.add(cr);G.userData={u,rib,rt,n};return G}

export function boards(){ // لوحات إعلانات حول الملعب
 const G=new THREE.Group(),c=canvas(4096,128,()=>{}),t=tex(c,{rep:[1,1],an:16});const mk=(len,x,z,ry,o)=>{const T=t.clone();T.needsUpdate=true;T.repeat.set(len/30,1);T.offset.x=o;const m=new THREE.MeshBasicMaterial({map:T});m.color.setScalar(.95);const b=new THREE.Mesh(new THREE.BoxGeometry(len,.95,.14),[0,1,2,3].map(()=>new THREE.MeshStandardMaterial({color:0x0b0d10,roughness:.5})).concat([m,new THREE.MeshStandardMaterial({color:0x111417})]));b.position.set(x,.50,z);b.rotation.y=ry;b.rotation.order='YXZ';b.rotation.x=-.06;G.add(b);return T};
 const L=[mk(27,-18.5,-4.6,0,0),mk(27,18.5,-4.6,0,.45),mk(9.2,0,-5.4,0,.2),mk(100,-37.4,52,PI/2,0),mk(100,37.4,52,-PI/2,.3),mk(68,0,109.8,PI,0)];G.userData={c,L,t};return G}

export function screen(){const c=canvas(1024,420,()=>{}),t=tex(c),G=new THREE.Group(),m=new THREE.MeshBasicMaterial({map:t});m.color.setScalar(1.0);
 for(const[x,z,r,s]of[[0,-22,0,1],[0,131,PI,1.25]]){const g=new THREE.Group(),f=new THREE.Mesh(new THREE.BoxGeometry(20.6,8.8,.7),new THREE.MeshStandardMaterial({color:0x0a0c0f,roughness:.6}));const p=new THREE.Mesh(new THREE.PlaneGeometry(20,8.2),m);p.position.z=.37;g.add(f,p);g.position.set(x,30.5,z);g.rotation.y=r;g.rotation.order='YXZ';g.rotation.x=.16;g.scale.setScalar(s);G.add(g)}G.userData={c,t};return G}

export function lamps(){ // كشافات مع توهج
 const G=new THREE.Group(),sp=canvas(256,256,(x,w)=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(225,238,255,.55)');g.addColorStop(.4,'rgba(160,195,255,.12)');g.addColorStop(1,'rgba(120,160,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}),T=tex(sp);
 const bm=new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(9)}),hs=new THREE.MeshStandardMaterial({color:0x16191e,roughness:.6}),pos=[];
 for(const[x,z]of[[-36,-6],[-13,-13.2],[13,-13.2],[36,-6],[-44,24],[44,24],[-44,80],[44,80],[-24,117],[24,117]]){const g=new THREE.Group(),y=32.4;g.position.set(x,y,z);g.lookAt(0,0,z<0?26:z>105?80:z);const b=new THREE.Mesh(new THREE.BoxGeometry(7.2,2.0,.4),hs);g.add(b);for(let i=0;i<8;i++)for(let j=0;j<2;j++){const l=new THREE.Mesh(new THREE.CircleGeometry(.34,14),bm);l.position.set(-3.1+i*.885,-.45+j*.9,.22);g.add(l)}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.75,color:0xcfe2ff,fog:false}));s.scale.setScalar(24);s.position.z=.6;g.add(s);G.add(g);pos.push(g.position)}
 G.userData={T};return G}

export function rain(n){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0]),3));g.setIndex([0,1,2,2,1,3]);const a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=Math.random();g.setAttribute('a',new THREE.InstancedBufferAttribute(a,3));g.instanceCount=n;const u={uT:{value:0},uO:{value:.32}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec3 a;uniform float uT;varying float vA;void main(){vec3 b=vec3(34.,20.,34.);vec3 p=a*b;p.y-=uT*(13.+a.x*4.);p.x-=uT*1.6;p=mod(p-cameraPosition,b)-b*.5+cameraPosition;vec3 f=normalize(cameraPosition-p);vec3 r=normalize(cross(vec3(.12,1.,0.),f));float d=distance(p,cameraPosition);vec3 w=p+r*position.x*.010+vec3(.05,.44,0.)*position.y;vA=smoothstep(17.,6.,d)*smoothstep(.6,2.,d);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`uniform float uO;varying float vA;void main(){gl_FragColor=vec4(vec3(.62,.72,.85)*vA*uO,1.);}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=9;o.userData.u=u;return o}

export function confetti(n){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0]),3));g.setIndex([0,1,2,2,1,3]);const a=new Float32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n*4;i++){a[i]=Math.random();b[i]=Math.random()}g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=n;
 const u={uT:{value:99},uC:{value:new V3()},c1:{value:new THREE.Color(1,.8,.3)},c2:{value:new THREE.Color(1,1,1)},c3:{value:new THREE.Color(.8,.1,.15)},uS:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:`attribute vec4 a,b;uniform float uT,uS;uniform vec3 uC,c1,c2,c3;varying vec3 vC;varying float vN;void main(){float sd=step(.5,b.w)*2.-1.;float t=max(uT-a.w*.5,0.);vec3 o=uC+vec3(sd*5.5*uS,0.,(b.z-.5)*3.);vec3 v=vec3(-sd*(1.5+a.x*6.),9.+a.y*7.,(a.z-.5)*7.)*uS;float k=1.7;vec3 p=o+v*(1.-exp(-k*t))/k;p.y-=1.05*t+.55*t*t*exp(-.5*t);p.x+=sin(t*3.+b.x*20.)*.22;p.z+=cos(t*2.6+b.y*20.)*.22;p.y=max(p.y,.02+b.x*.02);
  float s=p.y>.06?1.:0.;float r=t*(5.+b.x*9.)*s+b.y*6.;vec3 q=vec3(position.x*.055,position.y*.10,0.);float c=cos(r),n=sin(r);q=vec3(q.x*c-q.y*n*.2,q.y*c,q.y*n+q.x*n);if(s<.5)q=vec3(position.x*.055,0.,position.y*.10);vN=abs(c);vC=b.z<.4?c1:b.z<.7?c2:c3;gl_Position=projectionMatrix*viewMatrix*vec4(p+q*step(.001,t)*step(uT,11.),1.);}`,fragmentShader:`varying vec3 vC;varying float vN;void main(){gl_FragColor=vec4(vC*(.35+.85*vN),1.);}`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.userData.u=u;return o}

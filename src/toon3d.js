// خامات كرتونية ولاعبين ثلاثي الأبعاد بنفس رسمة موسى: خط أسود، ظل يسار، لمعة يمين
import * as THREE from 'three';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {Mascot} from './toon/char.js';
import {LOOK} from './toon/looks.js';
export const INK='#0c0004';
const FONT='Alexandria,Tahoma,sans-serif',WHITE=(()=>{const t=new THREE.DataTexture(new Uint8Array([255,255]),2,1,THREE.RedFormat);t.needsUpdate=true;return t})();
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h,c);return c};
export const ctex=(c,o={})=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=o.an??8;t.flipY=o.flip??true;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...o.rep)}return t};
/* خامة: لون صافي، ظل على يسار الشكل ولمعة على يمينه (بالنسبة للكاميرا) */
export function toon(o={}){const{sh=.24,hi=.30,...q}=o,m=new THREE.MeshToonMaterial({gradientMap:WHITE,...q});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 nn=normalize(vNormal)*(gl_FrontFacing?1.:-1.);float a=dot(nn,normalize(vec3(-.86,-.34,.10))),b=dot(nn,normalize(vec3(.80,.42,.30)));float w=fwidth(a)*1.2+.004,w2=fwidth(b)*1.2+.004;outgoingLight*=1.-${sh.toFixed(3)}*smoothstep(.46-w,.46+w,a);outgoingLight=mix(outgoingLight,vec3(1.),${hi.toFixed(3)}*smoothstep(.915-w2,.915+w2,b));}
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'t'+sh+hi;return m}
export const flat=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
/* الخط الأسود حول الأشكال: نسخة مقلوبة أكبر شوي */
export function inkMat(w=.013,px=1.5){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:w},uP:INKPX,uC:{value:new THREE.Color(INK)}},vertexShader:`#include <common>
#include <skinning_pars_vertex>
uniform float uW,uP;void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 mv=modelViewMatrix*vec4(transformed,1.);float m=uP*${px.toFixed(2)}*max(-mv.z,.1)/projectionMatrix[1][1];mv.xyz-=normalize(transformedNormal)*max(uW,m);gl_Position=projectionMatrix*mv;}`,fragmentShader:'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}'})}
export const INKPX={value:2/1080};
export const outline=(m,mat)=>{const q=m.isSkinnedMesh?new THREE.SkinnedMesh(m.geometry,mat):new THREE.Mesh(m.geometry,mat);if(m.isSkinnedMesh)q.bind(m.skeleton,m.bindMatrix);else{q.position.copy(m.position);q.quaternion.copy(m.quaternion);q.scale.copy(m.scale)}q.frustumCulled=false;q.castShadow=false;q.userData.ink=1;m.parent.add(q);m.userData.line=q;return q};
/* ---------- الوجه: نفس عيون ورسمة الشخصية المسطحة ---------- */
const FC={},host=()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');return s};
const MOOD={idle:['idle',1,{}],blink:['idle',1,{la:1,lb:1}],focus:['idle',1,{la:.34,lb:.34,baa:.42,bba:.42,ba:-.55,bb:-.55,mc:-.25,mw:17,mo:0}],happy:['cheer',.6,{}],sad:['sad',1.4,{}],shock:['shock',.5,{}],cry:['cry',1.2,{}]};
export function faceTex(look,mood='idle'){const key=look+mood;if(FC[key])return FC[key];const K=LOOK[look%LOOK.length],N=768,c=cv(N,N,(x,w)=>{x.fillStyle=K.sk.skin;x.fillRect(0,0,w,w)}),t=ctex(c,{flip:false,an:16});FC[key]=t;
 const s=host(),m=new Mascot(s,{look,kit:{c1:'#fff',c2:'#fff',sh:'#fff',so:'#fff',pat:'pin'},num:1}),[a,at,o]=MOOD[mood]||MOOD.idle;m.pose(a,at);for(const k in m.V)m.V[k].v=0;const V=(k,v)=>{if(m.V[k])m.V[k].x=v};V('yaw',0);V('pit',0);V('px',0);V('py',.04);for(const k in o)V(k,o[k]);V('mx',50-(Math.max(9,m.V.mw.x)-15)*.62);m.draw();
 for(const g of[m.hBack,m.hFront,m.ear,m.gHair,m.fs,look<8&&m.ge,m.fb])g&&g.remove();m.ge?.querySelectorAll('[data-sp]').forEach(g=>g.remove());m.fc.firstChild?.remove();m.fc.lastChild?.remove();const st=m.nose.querySelector('g');st?.setAttribute('transform','translate(4,4)');m.sweatP?.remove();
 const h=m.gHead;h.removeAttribute('transform');const beard=look===7?['#3a332f',1]:look===2?['#2a1c14',.30]:null,B=beard?`<path d="M186 392C196 470 230 560 330 604C390 626 470 626 532 604C632 560 666 470 676 392C664 442 640 474 596 482C548 488 520 470 431 470C342 470 314 488 266 482C222 474 198 442 186 392Z" fill="${beard[0]}" opacity="${beard[1]}"/>${beard[1]>.8?'<path d="M186 392C196 470 230 560 330 604C390 626 470 626 532 604C632 560 666 470 676 392C664 442 640 474 596 482C548 488 520 470 431 470C342 470 314 488 266 482C222 474 198 442 186 392Z" fill="none" stroke="#0c0004" stroke-width="9"/><ellipse cx="431" cy="520" rx="46" ry="26" fill="'+K.sk.skin+'"/>':''}`:'';
 const x=new XMLSerializer(),src=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${431-280} ${368-280} 560 560" width="${N}" height="${N}">${x.serializeToString(m.defs)}${B}${x.serializeToString(h)}</svg>`,im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0,N,N);t.needsUpdate=true};im.onerror=()=>console.warn('face',key);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);return t}
/* ---------- القميص ---------- */
const fit=(x,t,max,size,w=900)=>{do{x.font=`${w} ${size}px ${FONT}`;size-=2}while(x.measureText(t).width>max&&size>12);return size};
export function jersey(k,name,num,logo='حوسة'){return cv(2048,1024,(x,W,H)=>{x.fillStyle=k.c1;x.fillRect(0,0,W,H);for(const h of[0,1]){const L=h*W/2,cx=L+W/4;x.save();x.beginPath();x.rect(L,0,W/2,H);x.clip();x.fillStyle=k.c2;
  if(k.pat==='stripes')for(let i=-4;i<5;i++)x.fillRect(cx+(i*2-.5)*88,0,88,H);
  if(k.pat==='hoops')for(let y=170;y<H;y+=250)x.fillRect(L,y,W/2,120);
  if(k.pat==='half')h?x.fillRect(L,0,W/4,H):x.fillRect(cx,0,W/4,H);
  if(k.pat==='sash'){const d=h?-1:1;x.beginPath();x.moveTo(cx-d*520,40);x.lineTo(cx-d*250,40);x.lineTo(cx+d*520,840);x.lineTo(cx+d*520,H);x.lineTo(cx+d*330,H);x.closePath();x.fill()}
  if(k.pat==='chev'){for(let i=0;i<2;i++){const y=250+i*250;x.beginPath();x.moveTo(L,y);x.lineTo(cx,y+170);x.lineTo(L+W/2,y);x.lineTo(L+W/2,y+110);x.lineTo(cx,y+280);x.lineTo(L,y+110);x.fill()}}
  if(k.pat==='pin'){x.fillStyle='#dfe5ee';for(let i=-9;i<10;i++)x.fillRect(cx+i*66-8,0,16,H)}
  x.fillStyle=INK;x.fillRect(L,H*.905,W/2,18);x.fillStyle=k.c3||'#fff';x.fillRect(L,H*.922,W/2,H*.08);x.restore()}
 const T=(t,X,Y,mw,z,c,d)=>{x.direction=d;x.textAlign='center';x.textBaseline='middle';const s=fit(x,t,mw,z);x.lineJoin='round';x.lineWidth=s*.20;x.strokeStyle=INK;x.strokeText(t,X,Y);x.fillStyle=c;x.fillText(t,X,Y)};const ink=k.pat==='pin'?'#1f5bff':'#fff';
 T(String(num),W*.25,H*.60,560,400,ink,'ltr');T(logo,W*.25,H*.30,420,118,'#ffc021','rtl');if(name)T(name,W*.75,H*.27,640,150,'#ffc021','rtl');T(String(num),W*.75,H*.60,640,470,ink,'ltr')})}
export const GK=[{c1:'#ff8f1f',c2:'#ffb867',c3:'#23242c',sh:'#23242c',so:'#ff8f1f',pat:'hoops'},{c1:'#19c3b1',c2:'#7ee3d6',c3:'#0c1a1c',sh:'#12313a',so:'#19c3b1',pat:'hoops'}];
/* أي شعر يطلع مع أي شكل: [المجسم، اللون] */
const HR=[['h0','#2c2926'],['h1','#5b3a22'],['h2','#221b19'],['h3','#ffffff','h3b','#1f1c24'],['h4','#b86a2a'],['h5','#25222b','h5b','#ee2438'],['h6','c1','h6b','c2','h6c','#2b2523'],['h7','#3a332f'],
 ['g0','#5a3420'],['g1','#43281a','g1b','#ffc021'],['g2','#231d22','g2b','#ffc021'],['g3','#3a3846','g3b','c1'],['g4','#d08a35','g4b','c1','g4c','#ffc021'],['g5','#7c2440','g5b','#ffc021'],['g6','#f3b0bd','g6b','#4a2c1b'],['g7','#33313d']];
const COVER='#2f2d39';
const SHOE=['#ffffff','#ffc021','#2b2f3d','#ff6a3d'];
export function makePlayer(glb,o){const root=clone(glb.scene),g=new THREE.Group();g.add(root);const p={g,root,o,mx:new THREE.AnimationMixer(root),act:{},parts:{},bones:{},ink:inkMat()};const M=[];root.traverse(m=>{if(m.isBone)p.bones[m.name]=m;if(m.isMesh)M.push(m)});for(const m of M){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=false;const n=m.name||m.parent.name;p.parts[n]=m;m.userData.own=1;outline(m,p.ink)}return p}
export function dressPlayer(p,o){p.o=o;const P=p.parts,look=(o.look??0)%LOOK.length,K=LOOK[look],k=o.gk?GK[o.gk-1]:o.kit,skin=K.sk.skin,limb=[11,14,15].includes(look)?COVER:skin,mt=[];const set=(n,q)=>{const m=P[n];if(!m)return;m.material?.dispose?.();m.material=toon(q);mt.push(m.material)};p.jt?.dispose();p.jt=ctex(jersey(k,o.name,String(o.num??'')),{flip:false,an:16});
 set('jersey',{map:p.jt,side:THREE.DoubleSide});set('sleeves',{color:k.c1});set('longsl',{color:k.c1});set('arms',{color:limb});set('hands',{color:skin});set('legs',{color:limb});set('shorts',{color:k.sh});set('socks',{color:k.so});set('band',{color:k.so===(k.c3||'#fff')?k.c1:k.c3||'#fff'});const sh=SHOE[(o.num||0)%4];set('shoes',{color:sh});set('soles',{color:sh==='#ffffff'?'#ee2438':'#ffffff'});set('gloves',{color:'#ffffff'});set('head',{map:faceTex(look,p.md||'idle')});
 const H=HR[look],vis={};for(let i=0;i<H.length;i+=2){vis[H[i]]=1;set(H[i],{color:H[i+1]==='c1'?(o.gk?'#ee2438':k.c1):H[i+1]==='c2'?(o.gk?'#a80f22':k.pat==='sash'?'#ffffff':k.c2):H[i+1],hi:look===3?0:look===1?.10:.13})}
 const show=(n,v)=>{const m=P[n];if(m){m.visible=v;m.userData.line.visible=v}};for(const n in P)if(/^[hg]\d/.test(n))show(n,!!vis[n]);show('gloves',!!o.gk);show('hands',!o.gk);show('longsl',!!o.gk);show('arms',!o.gk);show('sleeves',!o.gk);if(o.gk){show('sleeves',true)}for(const m of['blink','focus','happy','sad','shock'])faceTex(look,m);p.look=look;p.mats=mt}
export const mood=(p,m)=>{p.md=m;const h=p.parts.head;if(h)h.material.map=faceTex(p.look,m)};
/* ---------- الجمهور: 16 شكل × 6 حركات من نفس الرسمة ---------- */
export async function crowdAtlas(){const F=[['cheer',.25],['cheer',.5],['clap',.4],['idle',.6],['think',.8],['sad',1.2]],CW=128,CH=162,mk=async(c1)=>{let out='';const x=new XMLSerializer();for(let r=0;r<16;r++)for(let i=0;i<6;i++){const s=host(),m=new Mascot(s,{look:r,kit:{c1,c2:c1,sh:c1,so:c1,pat:'x'},num:''});m.pose(F[i][0],F[i][1]);m.sh.remove();m.V.y.x=Math.max(-20,m.V.y.x);m.draw();if([0,2,5,7].includes(r)){const h=document.createElementNS('http://www.w3.org/2000/svg','g');h.innerHTML=`<path d="M236 150L${r%2?330:384} -92L512 146C430 104 318 104 236 150Z" fill="${c1}" stroke="#0c0004" stroke-width="12" stroke-linejoin="round"/><path d="M286 40Q356 14 430 36" fill="none" stroke="#ffc021" stroke-width="26"/><circle cx="${r%2?330:384}" cy="-96" r="34" fill="#ffc021" stroke="#0c0004" stroke-width="12"/>`;m.gHead.append(h)}out+=`<svg x="${i*CW}" y="${r*CH}" width="${CW}" height="${CH}" viewBox="-190 -560 380 481">${x.serializeToString(m.host)}</svg>`}const im=new Image();await new Promise((a,b)=>{im.onload=a;im.onerror=b;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW*6}" height="${CH*16}">${out}</svg>`)});const c=cv(CW*6,CH*16,x=>x.drawImage(im,0,0));return c};
 const a=await mk('#ffffff'),b=await mk('#000000'),W=a.width,H=a.height,A=a.getContext('2d').getImageData(0,0,W,H),B=b.getContext('2d').getImageData(0,0,W,H),k=cv(W,H,()=>{}),kx=k.getContext('2d'),D=kx.createImageData(W,H);for(let i=0;i<A.data.length;i+=4){const d=Math.max(0,A.data[i]-B.data[i]);D.data[i]=D.data[i+1]=D.data[i+2]=d;D.data[i+3]=255}kx.putImageData(D,0,0);return{map:a,mask:k}}

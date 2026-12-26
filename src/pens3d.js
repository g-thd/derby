// ركلة الجزاء: التصوير والحركة والفيزياء
import * as THREE from 'three';
import {World} from './world.js';
const V3=THREE.Vector3,v3=(x,y,z)=>new V3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const K=1,TC=1.88,FL=.47,TA=TC+FL; // لحظة لمس الكورة ومدة طيرانها
export const zone=z=>({c:(z-1)%3,top:z<4});
export const target=z=>{const{c,top}=zone(z);return v3([-2.74,0,2.74][c],top?(c===1?2.12:1.93):(c===1?.38:.31),0)};
const DIVE=z=>{const{c,top}=zone(z);return'd'+(c===0?'R':c===2?'L':'C')+(top?'H':'L')},REACH={dLH:.64,dRH:.64,dLL:.60,dRL:.60,dCH:.52,dCL:.42};
Object.assign(World.prototype,{
 penSetup(k,g){this.scale=1;this.sim=null;this.k=k;this.g=g;this.players.forEach(p=>p.g.visible=p===k||p===g);this.focus(0,6,10);k.g.position.set(-.45,0,11.24+1.70);k.g.rotation.y=PI;k.play('idle',{fade:0,at:1});k.mood?.('focus');g.mood?.('idle');g.g.position.set(0,0,.28);g.g.rotation.y=0;g.play('kidle',{fade:0});this.ball.visible=true;this.ball.position.set(0,.125,11);this.goal.userData.u.uA.value=0;this.goal.userData.u.uTm.value=9;this.exT=.42;this.sadT=0;this.bowl.userData.u.uSide.value=0;this.conf.userData.u.uT.value=99},
 penAim(){const t0=this.t;this.amt=1;this.shot=()=>{const t=this.t-t0;this.pos.set(2.15-Math.min(t,14)*.05,1.80,20.3-Math.min(t,14)*.08);this.look.set(.10,.74,0);this.fov=26.5}},
 penFace(who){const p=who==='g'?this.g:this.k,t0=this.t,s=who==='g'?1:-1;this.amt=1.1;this.shot=()=>{const t=this.t-t0,q=p.g.position;this.pos.set(q.x+s*(1.0-t*.10),1.50,q.z+s*(2.55-t*.05));this.look.set(q.x-s*.10,1.18,q.z);this.fov=34}},
 async take(o,{from=0,cam,speed=()=>1,until=TA+1}){const{k,g}=this,T=target(o.k),b=this.ball,res=o.res,cz=zone(o.k),d=DIVE(o.s||5),td=TA-(REACH[d]||.6)+(o.s?0:.25),n=this.goal.userData.u,sg=Math.sign(T.x)||(o.seed>.5?1:-1);const bend=(cz.c===1?.22:-.42)*sg*(o.seed>.35?1:-.6);
  k.g.position.set(.02,0,11+.20);k.g.rotation.y=PI;k.play('kick',{once:1,fade:0,at:from});g.g.position.set(0,0,.28);g.g.rotation.y=0;g.play('kidle',{fade:0,at:.3});n.uA.value=0;n.uTm.value=9;b.position.set(0,.125,11);k.mood?.('focus');g.mood?.('focus');this.ck=from;this.waits=[];let dv=0,st=0,vel=v3(0,0,0);const P0=v3(0,.125,11),spin=v3(-22,bend*20,3);
  const path=s=>v3(mix(P0.x,T.x,s)+Math.sin(PI*s)*bend,mix(P0.y,T.y,s)+Math.sin(PI*s)*(cz.top?.34:.10),mix(P0.z,T.z,s));
  const zs=(res==='save'||res==='tip')?.955:1,Tz=res==='over'?v3(T.x,3.1,0):null;
  this.sim=dt=>{const t=this.ck;if(!dv&&t>=td){dv=1;g.mood?.('shock');g.play(d,{once:1,fade:.07,at:Math.max(0,t-td)});if(cz.c===1&&o.s===o.k&&cz.top)g.hop=1}
   if(t<TC)return;if(st===0){st=1;this.on('kick',o)}
   if(st===1){const s=(t-TC)/FL;if(s<zs){const p=path(s);if(Tz)p.y=mix(.125,3.1,s)+Math.sin(PI*s)*.2;b.position.copy(p)}else{st=2;const p=path(zs);if(Tz)p.y=3.1;b.position.copy(p);
     if(res==='goal'){vel.copy(path(1)).sub(path(.97)).divideScalar(.03*FL);vel.y=Math.min(vel.y,3)}
     else if(res==='save'){if(cz.c!==1)vel.set(sg*(cz.top?4.6:5.2),cz.top?2.3:1.7,cz.top?2.6:3.6);else if(cz.top)vel.set(.7,5.0,-3.6);else st=9;this.on('save',o)}
     else if(res==='tip'){vel.set(sg*3.2,cz.top?3.6:1.4,-4.2);this.on('save',o)}else{vel.set(T.x*.3,3,-20)}}}
   else if(st<9){vel.y-=9.81*dt;const p=b.position;p.addScaledVector(vel,dt);
     if(res==='goal'&&st===2){const y=p.y,zn=y>2.02?-1-(2.44-y)*.3:-1.13-(2.02-y)/1.97*.9;if(p.z<zn+.12){st=3;n.uH.value.set(p.x,p.y,zn);n.uA.value=.80;n.uTm.value=0;vel.set(vel.x*.03,vel.y*.05,-1.3);this.on('net',o)}}
     else if(res==='goal'&&st===3){const lim=-1.13-(2.02-Math.min(2.02,p.y))/1.97*.9-n.uA.value*.75;if(p.z<lim){p.z=lim;vel.z=Math.abs(vel.z)*.35}if(Math.abs(p.x)>3.55){p.x=Math.sign(p.x)*3.55;vel.x*=-.3}}
     if(res==='tip'&&st===2&&Math.abs(p.x)>=3.60&&p.y<2.5&&p.z>-.25){st=4;p.x=sg*3.60;vel.set(-sg*2.4,1.2,5.4);this.on('post',o)}
     if(p.y<.125){p.y=.125;if(vel.y<-1)this.on('bounce',-vel.y);vel.y=Math.abs(vel.y)*.52;if(vel.y<.5)vel.y=0;vel.x*=.8;vel.z*=.8}if(p.y<=.113){vel.x*=Math.exp(-dt*1.1);vel.z*=Math.exp(-dt*1.1)}}
   else if(st===9){const a=this.bone(g,'LeftHand'),c=this.bone(g,'RightHand');b.position.lerp(a.add(c).multiplyScalar(.5).add(v3(0,-.03,.10)),1-Math.exp(-dt*30))}
   const sp=st===1?1:cl(vel.length()/14,0,1);if(st&&st<9){b.rotation.x+=spin.x*dt*sp;b.rotation.y+=spin.y*dt*sp}};
  let cur=-1;this.shot=(t,dt,rt)=>{this.scale=speed(t);const i=cam.findLastIndex(c=>t>=c.t);if(i!==cur){cur=i;this.shake=0;this.on('cut',i)}cam[i].f(t,t-cam[i].t,rt)};
  await this.at(until)},
 async penKick(o){ // o:{k,s,res,seed}
  const T=target(o.k),k=this.k,g=this.g,goal=o.res==='goal',hit=TA+(goal?.09:0),b=this.ball,b0=v3(0,1.15,0);o.seed??=Math.random();this.on('run',o);this.exT=.55;
  const slow=t=>t<TC+.10?1:t<hit+.10?mix(.26,.26,1):t<hit+.34?.34:.8;
  await this.take(o,{from:.18,speed:slow,until:hit+(goal?1.05:.62),cam:[
   {t:0,f:(t,s)=>{this.amt=1.4;this.pos.set(.95-s*.12,.62+s*.05,8.9);this.look.set(-.38+s*.05,1.22,13.4);this.fov=30}},
   {t:.98,f:(t,s)=>{const e=sm(0,TC-.98+FL,s);this.amt=1.2;this.pos.set(mix(1.7,1.0,e),mix(2.35,2.75,e),mix(18.0,15.6,e));b0.lerp(t>TC?v3(b.position.x*.42,.72+b.position.y*.16,0):v3(0,.8,2),.08);this.look.copy(b0);this.fov=mix(34,29,e)}},
   ...(goal?[{t:hit+.30,f:(t,s)=>{this.amt=.8;this.pos.set(T.x*.80,mix(1.05,T.y,.28),-3.05-s*.10);this.look.set(T.x*.62,1.12,4.5);this.fov=56}}]:[])]});
  this.on('result',o);this.scale=1;this.waits=[];
  if(goal){k.mood?.('happy');g.mood?.('sad');this.exT=1;this.sadT=1;this.bowl.userData.u.uSide.value=o.side||0;const p=k.g;p.position.set(-.6,0,8.6);const dir=v3(-.86,0,-.51).normalize();if(T.x<0)dir.x*=-1,p.position.x=.6;p.rotation.y=Math.atan2(dir.x,dir.z);k.play('fly',{fade:0,speed:1.05});this.party(p.position.x+dir.x*6.5,p.position.z+dir.z*6.5,o.conf);const t0=this.ck;let ph=0;
   this.sim=dt=>{const s=this.ck-t0;if(ph===0){p.position.addScaledVector(dir,3.3*dt*sm(0,.25,s+.1));if(s>1.55){ph=1;k.play(o.seed>.45?'flip':'cheer',{once:o.seed>.45,fade:.12})}}else if(ph===1&&s>(o.seed>.45?2.72:9)){ph=2;k.play('cheer',{fade:.22})}};const c=v3();
   this.shot=(t,dt,rt)=>{const s=t-t0;this.amt=1.5;const q=p.position;c.copy(q).addScaledVector(dir,3.7-Math.min(s,3)*.12).add(v3(dir.z*.9,0,-dir.x*.9));this.pos.set(c.x,1.12+Math.min(s,3)*.10,c.z);this.look.set(q.x,1.18,q.z);this.fov=36;this.focus(q.x,q.z,7)};
   await this.wait(3.9)}
  else{k.mood?.('sad');g.mood?.('happy');this.exT=.9;this.sadT=1;this.bowl.userData.u.uSide.value=-(o.side||0);const p=g.g;p.position.set(0,0,1.6);p.rotation.y=.12;g.play('pump',{fade:0});if(this.ball.position.z>-1)this.ball.position.set(1.4,.125,3.2);k.g.position.set(-.1,0,10.6);k.play('sad',{fade:0});const t0=this.ck;this.sim=null;
   this.shot=(t)=>{const s=t-t0;this.amt=1.5;if(s<2.1){this.focus(0,2,7);this.pos.set(.95-s*.12,1.28,4.75-s*.14);this.look.set(0,1.22,1.6);this.fov=36}else{this.focus(0,10,7);this.pos.set(-.75+(s-2.1)*.10,1.52,7.75);this.look.set(-.05,1.34,10.6);this.fov=33}};
   await this.wait(3.7)}
  this.on('done',o)},
 async penReplay(o){const T=target(o.k),goal=o.res==='goal',hit=TA+(goal?.09:0),s=T.x<=0?1:-1;this.exT=.6;this.sadT=0;this.gr.uniforms.uF.value=.8;await this.take(o,{from:1.42,speed:t=>t<TC?.55:.22,until:hit+(goal?.42:.36),cam:[{t:0,f:(t,q)=>{this.amt=.5;this.focus(0,5,10);this.pos.set(s*(5.9-q*.5),.95,4.9-q*.4);this.look.set(s*.2,1.15,mix(6.2,.8,sm(TC-.1,hit,t)));this.fov=mix(50,42,sm(1.4,hit,t))}}]})}
});
export {World};

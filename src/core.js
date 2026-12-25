// قلب الشاشة الكبيرة: الحالة، المسرح، الجوالات، والملعب ثلاثي الأبعاد
import gsap from 'gsap';
import {HostLink,BROKER,rid} from './net.js';
import {QR} from './qr.js';
import {World,KITS} from './world.js';
import './pens3d.js';
import {snd} from './sound.js';
import {img,PH,page,urls} from './photos.js';
gsap.ticker.lagSmoothing(0);
export {gsap,KITS,snd,img,PH,page,urls,rid};
export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a},cl=(x,a,b)=>Math.min(b,Math.max(a,x)),fmt=n=>Number(n).toLocaleString('en-US'),idx=n=>Array.from({length:n},(_,i)=>i);
export const LOOKS=[{s:1,h:0,t:0},{s:0,h:1,t:2},{s:2,h:2,t:0},{s:2,h:0,t:2},{s:1,h:1,t:1},{s:0,h:2,t:1},{s:0,h:0,t:3},{s:2,h:1,t:4}];
/* ---------- الحالة ---------- */
const KEY='derby-night-1',fresh=()=>({code:String(10000+rnd(90000)),teams:[{n:'الصقور',kit:0,pts:0},{n:'النمور',kit:1,pts:0}],players:[],used:{},opt:{},log:[]});
export const S=(()=>{try{const s=JSON.parse(localStorage[KEY]);if(s?.code&&s.teams)return{...fresh(),...s}}catch{}return fresh()})();
export const save=()=>{try{localStorage[KEY]=JSON.stringify(S)}catch{}};
export const kit=t=>KITS[S.teams[t].kit],team=t=>S.teams[t],by=id=>S.players.find(p=>p.id===id),of=t=>S.players.filter(p=>p.t===t);
export const take=(key,items,n=1,id=x=>x)=>{const u=new Set(S.used[key]||[]);let L=items.map((x,i)=>[x,String(id(x,i))]),f=L.filter(x=>!u.has(x[1]));if(f.length<n){const keep=new Set(L.map(x=>x[1]));S.used[key]=[...u].filter(x=>!keep.has(x));f=L}const r=shuf(f).slice(0,n);S.used[key]=[...(S.used[key]||[]),...r.map(x=>x[1])];save();return r.map(x=>x[0])};
export const peek=(key,items,n,id)=>{const u=new Set(S.used[key]||[]);const f=shuf(items.filter(x=>!u.has(String(id(x))))),r=shuf(items.filter(x=>u.has(String(id(x)))));return[...f,...r].slice(0,n)};
export const mark=(key,v)=>{const a=(S.used[key]||[]).filter(x=>x!==String(v));a.push(String(v));S.used[key]=a.slice(-400);save()};
export function paint(){const r=document.documentElement.style;['A','B'].forEach((k,t)=>{const q=kit(t);r.setProperty('--'+k,q.c1);r.setProperty('--'+k+'2',q.pat==='pin'?'#c9ced6':q.c2);r.setProperty('--'+k+'f',q.pat==='pin'||q.id===2?q.c3:q.c3==='#f2b705'?q.c3:'#fff');r.setProperty('--'+k+'l',q.led)});W?.bowl&&W.colors(kit(0),kit(1))}
/* ---------- الواجهة ---------- */
export const stage=$('#stage'),hud=$('#hud'),fx=$('#fx');
export const face=(p,c='')=>`<span class="face ${c}" style="--c:var(--${p.t?'B':'A'})"><img src="assets/f${p.face}.webp" alt=""></span>`;
export const pic=(k,c='',w=960)=>k?.startsWith('f:')?`<span class="ph flag ${c}"><img src="assets/fl/${k.slice(2)}.svg" alt=""></span>`:k?.startsWith('s:')?shirt(k,c):`<span class="ph ${c}"><img src="${img(k,w)}" data-k="${k}" data-w="${w}" alt="" onerror="PX(this)"></span>`;
export function shirt(k,c=''){const[,f,n]=k.split(':');return`<span class="ph shirt ${c}" style="background-image:url(assets/fl/${f}.svg)"><svg viewBox="0 0 200 200"><path d="M62 22 82 14q18 16 36 0l20 8 44 34-24 34-20-12v104q-38 10-76 0V78L42 90 18 56z" fill="#f6f7f9" stroke="#0b0d12" stroke-width="3" stroke-linejoin="round"/><path d="M82 14q18 16 36 0l4 2q-22 22-44 0z" fill="#0b0d12"/><path d="M62 182q38 10 76 0v-8q-38 10-76 0z" fill="#0b0d12" opacity=".14"/><text x="100" y="138" text-anchor="middle" font-size="${n.length>1?66:78}" font-weight="900" fill="#0b0d12">${n}</text></svg></span>`}
export function qr(text,c=''){const q=QR(text,3);return`<span class="qr ${c}"><svg viewBox="0 0 ${q.n} ${q.n}" shape-rendering="crispEdges"><path d="${q.path}"/></svg></span>`}
const base=location.origin+location.pathname.replace(/index\.html$/,'');
export const link=h=>base+(BROKER?'?b='+encodeURIComponent(BROKER):'')+'#'+h,nice=base.replace(/^https?:\/\//,'').replace(/\/$/,'');
export const wordLink=(set,c,i)=>base+'#w'+((((set*16+c)*64+i)^0x2b5)+4096).toString(36);
export function show(html,cls=''){stage.className=cls;stage.innerHTML=html;const el=$$('[data-in]',stage);if(el.length)gsap.from(el,{y:34,opacity:0,duration:.55,ease:'power3.out',stagger:.05,clearProps:'transform,opacity'});return stage}
export const wipe=fn=>new Promise(r=>{const w=$('#wipe');snd.wipe();gsap.killTweensOf(w.children);w.style.display='block';gsap.set(w.children,{xPercent:125});gsap.timeline({onComplete(){w.style.display='none'}}).to(w.children,{xPercent:0,duration:.42,ease:'power3.inOut',stagger:.06}).add(()=>{fn?.();r()}).to(w.children,{xPercent:-125,duration:.46,ease:'power3.inOut',stagger:.06},'+=.10')});
export const team3=t=>t?'B':'A';
export function bug(o){if(!o){hud.innerHTML='';return}const s=o.s||[0,0];hud.innerHTML=`<div class="bug"><b class="tm a"><i>${esc(team(0).n)}</i></b><b class="sc a"><i id="s0">${fmt(s[0])}</i></b><b class="ttl"><i>${esc(o.t)}</i></b><b class="sc b"><i id="s1">${fmt(s[1])}</i></b><b class="tm b"><i>${esc(team(1).n)}</i></b></div><nav class="tools">${o.noexit?'':'<button data-a="exit">إنهاء اللعبة</button>'}<button data-a="snd" id="sndb">${snd.on?'الصوت شغال':'الصوت مقفل'}</button><button data-a="full">ملء الشاشة</button></nav>`}
export function score(s){[0,1].forEach(t=>{const e=$('#s'+t);if(!e)return;const o={v:Number(e.textContent.replace(/,/g,''))||0};if(o.v===s[t])return;gsap.to(o,{v:s[t],duration:.7,ease:'power2.out',onUpdate(){e.textContent=fmt(Math.round(o.v))}});gsap.fromTo(e.parentNode,{scale:1.35},{scale:1,duration:.6,ease:'back.out(2)'})})}
export async function banner(txt,sub='',t=-1,hold=1.5){const d=document.createElement('div');d.className='ban '+(t<0?'n':t?'b':'a');txt=String(txt).replace(/^\+/,'\u200e+');d.innerHTML=`<i class="b1"></i><i class="b2"></i><div><b>${esc(txt)}</b>${sub?`<span>${esc(sub)}</span>`:''}</div>`;fx.append(d);const q=gsap.timeline();q.from($$('i',d),{scaleX:0,transformOrigin:'100% 50%',duration:.38,ease:'power4.out',stagger:.07}).from($('b',d),{xPercent:40,opacity:0,duration:.34,ease:'power3.out'},'-=.18');if(sub)q.from($('span',d),{y:20,opacity:0,duration:.25},'-=.1');q.to(d,{duration:.3,opacity:0,delay:hold,onComplete(){d.remove()}});await nap(hold+.75)}
export function lower(html,cls=''){const o=$('#low');o?.remove();if(!html)return;const d=document.createElement('div');d.id='low';d.className=cls;d.innerHTML=html;fx.append(d);gsap.from(d,{xPercent:60,opacity:0,duration:.45,ease:'power4.out'});return d}
export function bits(t){const c=t==null?['#ffd36b','#fff']:[kit(t).c1,'#fff',kit(t).c2];const d=document.createElement('div');d.className='bits';fx.append(d);for(let i=0;i<70;i++){const s=document.createElement('i');s.style.cssText=`left:${rnd(100)}%;background:${pick(c)};width:${.5+Math.random()*.7}em;height:${.9+Math.random()}em`;d.append(s);gsap.fromTo(s,{y:'-12vh',rotation:rnd(360),rotationX:rnd(360)},{y:'112vh',x:(Math.random()-.5)*260,rotation:'+='+(rnd(900)-450),rotationX:'+='+rnd(1400),duration:1.9+Math.random()*1.6,delay:Math.random()*.5,ease:'none'})}setTimeout(()=>d.remove(),4600)}
/* ---------- الانتظار والتحكم ---------- */
export class Exit extends Error{}
const stk=[];let dead=false;const top=()=>{for(let i=stk.length-1;i>=0;i--)if(stk[i].o.on)return stk[i]};
export function ask(o={}){return new Promise((res,rej)=>{if(dead)return rej(new Exit());const tm=[];let last=-1,over=false;const end=o.t?Date.now()+o.t*1000:0,c={o,end,done(v){if(over)return;clean();res(v)},fail(){if(over)return;clean();rej(new Exit())}};
 const iv=setInterval(()=>{if(!end)return;const l=Math.max(0,end-Date.now());o.tick?.(l,l/(o.t*1000));const s=Math.ceil(l/1000);if(s!==last){last=s;if(s<=(o.beep??0)&&s>0)snd.tick(s)}if(l<=0)c.done(o.end?o.end():'time')},60);
 if(o.bot)for(const p of S.players)if(p.bot){const d=o.bot(p);if(d!=null)tm.push(setTimeout(()=>!over&&o.on?.(p,d,c.done),(o.botAt??1200)+Math.random()*Math.min(4500,(o.t||9)*380)))}
 function clean(){over=true;clearInterval(iv);tm.forEach(clearTimeout);const i=stk.indexOf(c);if(i>=0)stk.splice(i,1)}stk.push(c);o.start?.(c)})}
export const nap=s=>ask({t:s});
export const go=()=>ask({on(p,d,done){if(!p&&d.a==='go'||p&&d.a==='go')done('go')}});
export const stopAll=()=>{dead=true;[...stk].reverse().forEach(c=>c.fail())},revive=()=>{dead=false;stk.length=0};
export const timer=(c='')=>`<div class="tmr ${c}"><i></i><b></b></div>`;
export const tickTo=el=>{const i=$('i',el),b=$('b',el);return(l,k)=>{i.style.transform=`scaleX(${k})`;const s=Math.ceil(l/1000);if(b.textContent!=s){b.textContent=s;el.classList.toggle('hot',s<=5);if(s<=5&&s>0)gsap.fromTo(b,{scale:1.5},{scale:1,duration:.4})}}};
export const hooks={};
document.addEventListener('click',e=>{snd.unlock();const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const d={a:b.dataset.a,v:b.dataset.v,el:b};snd.tap();if(hooks[d.a])return hooks[d.a](d);const c=top();c?.o.on(null,d,c.done)});
document.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key===' '||e.key==='Enter'){const b=$('#stage .pri:not(:disabled)')||$('#fx .pri');if(b){e.preventDefault();b.click()}}});
hooks.snd=()=>{const o=snd.toggle(),b=$('#sndb');if(b)b.textContent=o?'الصوت شغال':'الصوت مقفل'};
hooks.copy=d=>{const t=link(S.code);const ok=()=>{d.el.textContent='انتسخ، الصقه بالدس';setTimeout(()=>{if(d.el.isConnected)d.el.textContent='انسخ الرابط لأخوياك'},2500)};navigator.clipboard?.writeText(t).then(ok,()=>prompt('انسخ الرابط',t))};
hooks.full=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
/* ---------- الجوالات ---------- */
export const L=new HostLink(S.code);
export const now={cv:null};
export const meta=p=>{const k=kit(p.t),r=getComputedStyle(document.documentElement);return{n:p.n,num:p.num,f:p.face,t:p.t,tn:team(p.t).n,c1:k.c1,c2:k.pat==='pin'?'#c9ced6':k.c2,fg:r.getPropertyValue('--'+team3(p.t)+'f').trim(),on:team(1-p.t).n,oc:kit(1-p.t).c1,cv:now.cv||undefined}};
export const tell=(p,s)=>{if(p&&!p.bot)L.set(p.id,{...s,me:meta(p)})};
export const tellAll=f=>S.players.forEach(p=>tell(p,typeof f==='function'?f(p):f));
export const wait=(title,sub='',x={})=>({k:'wait',title,sub,...x});
export const online=p=>p.bot||L.on1(p.id);
L.act=(id,d)=>{const p=by(id);if(!p||!d)return;if(hooks['p_'+d.a])return hooks['p_'+d.a](p,d);const c=top();c?.o.on(p,d,c.done)};
/* ---------- الملعب ---------- */
export let W=null;export const P3={};
export const V={mode:'3d',tags:[],frame:null};
const cvs=$('#gl');
export async function world(prog){const u=new URLSearchParams(location.search).get('q');if(u==='off'){document.body.classList.add('no3d');return}let q=u||localStorage.derbyGfx||(navigator.hardwareConcurrency<4?'mid':'high');
 try{W=new World(cvs,{q});await W.load(prog)}catch(e){console.warn('3d',e);W=null;document.body.classList.add('no3d');return}
 paint();const tune=()=>{const ms=W.cost(4);if(ms<15)return;if(W.res>.6){W.res=Math.max(.6,W.res*Math.sqrt(13/ms));W.size()}else if(ms>28)try{localStorage.derbyGfx=q==='high'?'mid':'low'}catch{}};if(!u){W.orbit();W.tick(.01);W.cost(3);tune();tune()}let last=performance.now(),acc=0,n=0,t0=last,skip=0;const loop=now=>{requestAnimationFrame(loop);let dt=(now-last)/1000;if(document.hidden){last=now;return}if(V.mode==='2d'&&dt<.045)return;last=now;dt=Math.min(dt,.4);while(dt>.0005){const q=Math.min(dt,.05);W.tick(q);dt-=q}W.draw();V.frame?.();for(const t of V.tags)place(t);
  if(V.mode==='3d'&&!u){n++;if(now-t0>3500){const f=n/((now-t0)/1000);n=0;t0=now;if(f<40&&skip++<8)tune()}}else{n=0;t0=now}};requestAnimationFrame(loop);
 new ResizeObserver(()=>W.size()).observe(cvs)}
function place(t){const b=t.p.bones?.Head||t.p.bones?.head;if(!b)return;const v=b.getWorldPosition(t.v??=W.pos.clone());v.y+=.42;const q=W.project(v);t.el.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-100%)`;t.el.style.opacity=q.on&&t.p.g.visible?1:0}
export const p3=(p,gk)=>{if(!W)return null;const id=p.id+(gk?'g':'k'),sig=[p.n,p.num,p.face,gk?0:S.teams[p.t].kit,gk&&S.teams[p.t].kit].join();let o=P3[id];const l=LOOKS[p.face]||LOOKS[0],d={name:p.n,num:gk?1:p.num,kit:kit(p.t),skin:l.s,hair:l.h,tone:l.t,gk:gk?(S.teams[p.t].kit===2||S.teams[p.t].kit===5?2:1):0};if(!o){o=P3[id]=W.player(d);o.sig=sig}else if(o.sig!==sig){W.dress(o,d);o.sig=sig}return o};
export const cam2=()=>{V.mode='2d';document.body.classList.remove('v3');if(W){V.tags.forEach(t=>t.el.remove());V.tags=[];W.sim=null;W.players.forEach(p=>p.g.visible=false);W.ball.visible=true;W.ball.position.set(0,.112,11);W.shift=0;W.lift=0;W.exT=.32;W.sadT=0;W.orbit()}};
export const cam3=()=>{if(W)W.lift=0;V.mode='3d';document.body.classList.add('v3')};
export function line(list,o={}){if(!W)return;cam3();const a=list.map(p=>p3(p));W.players.forEach(p=>{p.g.visible=a.includes(p);if(!a.includes(p))p.on=0});W.ball.visible=!!o.ball;a.forEach(p=>{if(o.snap)p.on=0});if(a.length)W.lineup(a);else W.orbit();V.tags.forEach(t=>t.el.remove());V.tags=o.tags===false?[]:list.map((p,i)=>{const e=document.createElement('div');e.className='tag '+(p.t?'b':'a');e.innerHTML=`<b>${esc(p.n)}</b>`;fx.append(e);return{p:a[i],el:e}});return a}
/* لقطة احتفال سريعة بين الأسئلة */
export async function cheer(t,txt,sub){const c=of(t);if(!W||!c.length){bits(t);return banner(txt,sub,t,1.1)}const p=pick(c),q=p3(p);document.body.classList.add('v3');V.mode='3d';W.players.forEach(x=>x.g.visible=x===q);W.ball.visible=false;q.g.position.set(0,0,9);q.g.rotation.y=.1;q.on=1;q.walk=0;q.play(pick(['cheer','pump','cheer']),{fade:0});W.sim=null;W.exT=1;W.bowl.userData.u.uSide.value=t?-1:1;W.focus(0,9,7);const t0=W.t,s=pick([-1,1]);W.shot=()=>{const z=W.t-t0;W.amt=1.2;W.pos.set(s*(1.1-z*.16),.95+z*.05,12.9-z*.22);W.look.set(-s*.1,1.18,9);W.fov=35};W.flash(.7);W.party(0,9,[kit(t).c1,'#ffffff',kit(t).c2]);snd.roar(.8);await banner(txt,sub,t,1.35);cam2()}

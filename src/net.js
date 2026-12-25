// اتصال الجوالات بالشاشة: MQTT بسيط على أكثر من وسيط عام مرة وحدة، والرسائل مشفرة برقم الغرفة
const enc=new TextEncoder(),dec=new TextDecoder();
const Q=new URLSearchParams(location.search);
export const BROKER=Q.get('b')||'';
const ALL=[['wss://broker.emqx.io:8084/mqtt'],['wss://broker.hivemq.com:8884/mqtt'],['wss://test.mosquitto.org:8081/mqtt'],['wss://public.cloud.shiftr.io','public','public'],['wss://mqtt.eclipseprojects.io/mqtt']];
const BROKERS=/^[0-4]$/.test(BROKER)?[ALL[+BROKER]]:BROKER?BROKER.split(',').map(u=>[u]):ALL;
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pkt=(h,b)=>{let n=b.length,l=[];do{let x=n%128;n=n>>7;l.push(n?x|128:x)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);return o};
class Mq{ // وسيط واحد مع إعادة اتصال
 constructor([url,user,pass],topic,on,st){Object.assign(this,{url,user,pass,topic,on,st,ok:false,tries:0,dead:false});this.open()}
 open(){if(this.dead)return;clearTimeout(this.rt);let w;try{w=new WebSocket(this.url,'mqtt')}catch{return this.again()}this.w=w;w.binaryType='arraybuffer';this.buf=new Uint8Array(0);const to=setTimeout(()=>w.close(),9000);
  w.onopen=()=>{const id='drb'+Math.random().toString(36).slice(2,12);w.send(pkt(0x10,[...str('MQTT'),4,this.user?0xC2:2,0,30,...str(id),...(this.user?[...str(this.user),...str(this.pass)]:[])]))};
  w.onmessage=e=>{this.heard=Date.now();const n=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+n.length);b.set(this.buf);b.set(n,this.buf.length);let p=0;for(;;){if(b.length-p<2)break;let l=0,m=1,q=p+1,x;do{if(q>=b.length){x=-1;break}x=b[q++];l+=(x&127)*m;m*=128}while(x&128);if(x===-1||q+l>b.length)break;this.pk(b[p],b.subarray(q,q+l));p=q+l}this.buf=b.slice(p)};
  w.onclose=w.onerror=()=>{clearTimeout(to);clearInterval(this.ka);if(this.w!==w)return;this.w=null;if(this.ok){this.ok=false;this.st()}this.again()};this.to=to}
 again(){if(this.dead)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),Math.min(12000,600*1.7**this.tries++)+Math.random()*400)}
 pk(h,b){const t=h>>4;if(t===2){if(b[1])return this.w?.close();this.w.send(pkt(0x82,[0,1,...str(this.topic),0]))}
  else if(t===9){clearTimeout(this.to);this.ok=true;this.tries=0;this.st();clearInterval(this.ka);this.ka=setInterval(()=>{if(Date.now()-this.heard>48000)return this.cut();try{this.w?.send(new Uint8Array([0xC0,0]))}catch{}},20000)}
  else if(t===3){const n=b[0]<<8|b[1];this.on(b.slice(2+n))}}
 pub(topic,data){if(!this.ok||this.w?.readyState!==1)return false;const t=str(topic),b=new Uint8Array(t.length+data.length);b.set(t);b.set(data,t.length);try{this.w.send(pkt(0x30,b));return true}catch{return false}}
 cut(){const w=this.w;if(!w)return;this.w=null;clearInterval(this.ka);try{w.onclose=w.onerror=w.onmessage=null;w.close()}catch{}if(this.ok){this.ok=false;this.st()}this.tries=0;this.open()}
 close(){this.dead=true;clearTimeout(this.rt);this.w?.close()}
 kick(){if(!this.ok&&!this.dead){this.tries=0;this.w?.close?.();if(!this.w)this.open()}}}
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export const rid=(n=8)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
export class Link{
 constructor(code,host,id){this.code=String(code);this.host=host;this.id=id||rid();this.n=Date.now()*8;this.seen=new Map();this.on=()=>{};this.onst=()=>{};this.q=[];this.up=0}
 async start(){const h=hex(await crypto.subtle.digest('SHA-256',enc.encode('derby-room:'+this.code))).slice(0,22);this.key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('derby-key:'+this.code)),'AES-GCM',false,['encrypt','decrypt']);
  this.tH=`drb/${h}/h`;this.tP=`drb/${h}/p`;this.m=BROKERS.map(b=>new Mq(b,this.host?this.tH:this.tP,d=>this.rx(d),()=>this.stat()));this.vis=()=>{if(!document.hidden)this.m.forEach(x=>x.kick())};document.addEventListener('visibilitychange',this.vis);addEventListener('online',this.vis);return this}
 stat(){const u=this.m.filter(x=>x.ok).length,was=this.up;this.up=u;if(u&&!was){const q=this.q;this.q=[];q.forEach(x=>this.raw(...x))}this.onst(u,was)}
 async rx(b){if(b.length<30)return;try{const o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},this.key,b.slice(12))));if(o.to&&o.to!==this.id)return;const k=o.i+':'+o.n;if(this.seen.has(k))return;this.seen.set(k,1);if(this.seen.size>4000)for(const x of this.seen.keys()){this.seen.delete(x);if(this.seen.size<3000)break}this.on(o)}catch{}}
 async tx(t,d,to){const o={i:this.id,n:this.n++,t,d};if(to)o.to=to;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,enc.encode(JSON.stringify(o)))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);this.raw(b,to)}
 raw(b,to){const tp=this.host?this.tP:this.tH;let k=this.p2p(b,to);for(const x of this.m)k+=x.pub(tp,b);if(!k&&this.q.length<40)this.q.push([b,to])}
 p2p(){return 0}
 close(){this.m?.forEach(x=>x.close());document.removeEventListener('visibilitychange',this.vis);removeEventListener('online',this.vis)}}

// خط مباشر بين الجوال والشاشة (WebRTC) فوق الوسطاء: أسرع، ولو تعذر نكمل بالوسطاء
const RTC={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},canRtc=typeof RTCPeerConnection!=='undefined';
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
const pipe=(dc,rx,down)=>{dc.binaryType='arraybuffer';dc.onmessage=e=>rx(new Uint8Array(e.data));dc.onclose=dc.onerror=()=>down()};

// الشاشة الكبيرة: تحفظ شاشة كل جوال وتعيد إرسالها لو ضاعت
export class HostLink extends Link{
 constructor(code){super(code,true);this.scr={};this.v=1;this.last={};this.acks={};this.join=()=>{};this.act=()=>{};this.raw2=()=>{};this.pres=()=>{};
  this.on=o=>{const p=o.i;const was=this.last[p]||0;this.last[p]=Date.now();
   if(o.t==='p'){const s=this.scr[p];this.tx('q',{c:o.d.c,h:Date.now(),v:s?.v||0,s:this.id},p);if(!s)this.join(p,o.d.me||null);else if(o.d.v!==s.v||o.d.s!==this.id)this.push(p)}
   else if(o.t==='j')this.join(p,o.d);
   else if(o.t==='a'){this.tx('k',o.d.k,p);const a=this.acks[p]??=new Set();if(a.has(o.d.k))return;a.add(o.d.k);if(a.size>300)this.acks[p]=new Set([...a].slice(-100));this.act(p,o.d.d,o.d.v)}
   else if(o.t==='o')this.answer(p,o.d);
   else this.raw2(p,o.t,o.d);
   if(Date.now()-was>9000)this.pres(p,true)};
  setInterval(()=>{for(const p in this.last)if(this.last[p]&&Date.now()-this.last[p]>9000){this.last[p]=0;this.pres(p,false)}},1500)}
 async answer(p,sdp){if(!canRtc)return;try{this.pc??={};this.dc??={};this.pc[p]?.close();const pc=this.pc[p]=new RTCPeerConnection(RTC);pc.ondatachannel=e=>{const d=e.channel;pipe(d,b=>this.rx(b),()=>{if(this.dc[p]===d)delete this.dc[p]});d.onopen=()=>this.dc[p]=d;if(d.readyState==='open')this.dc[p]=d};await pc.setRemoteDescription({type:'offer',sdp});await pc.setLocalDescription();await gathered(pc);this.tx('w',pc.localDescription.sdp,p)}catch{}}
 p2p(b,to){let k=0;for(const p in this.dc||{}){if(to&&p!==to)continue;const d=this.dc[p];if(d.readyState==='open')try{d.send(b);k++}catch{}}return to?k:0}
 set(p,d){const s=this.scr[p]={v:++this.v,d};this.push(p);return s.v}
 push(p){const s=this.scr[p];if(s&&!String(p).startsWith('bot'))this.tx('s',s,p)}
 drop(p){delete this.scr[p];delete this.last[p];this.tx('x',0,p)}
 on1(p){return !!this.last[p]}}

// الجوال
export class PhoneLink extends Link{
 constructor(code,id){super(code,false,id);this.v=0;this.sid='';this.off=0;this.best=1e9;this.k=Date.now();this.pend=new Map();this.lastQ=0;this.me=null;this.screen=()=>{};this.gone=()=>{};this.live=()=>{};
  this.on=o=>{if(o.t==='s'){this.lastQ=Date.now();this.sid=o.i;if(o.d.v!==this.v){this.v=o.d.v;this.screen(o.d.d,o.d.v)}}
   else if(o.t==='q'){const now=Date.now(),r=now-o.d.c;if(o.d.s!==this.sid){this.best=1e9;this.sid=o.d.s}if(r<this.best+25){this.best=Math.min(this.best,r);this.off=o.d.h-(o.d.c+r/2)}this.rtt=r;this.lastQ=now}
   else if(o.t==='k')this.pend.delete(o.d);
   else if(o.t==='w')this.pc?.setRemoteDescription({type:'answer',sdp:o.d}).catch(()=>{});
   else if(o.t==='x')this.gone()}}
 async start(){await super.start();this.onst=(u,w)=>{if(u>w)this.ping()};document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.ping()});this.iv=setInterval(()=>{this.ping();const now=Date.now();for(const[k,a]of this.pend)if(now-a.t>900){a.t=now;if(++a.c>9)this.pend.delete(k);else this.tx('a',a.m)}this.live(now-this.lastQ<8000);if(now-this.lastQ<6000)this.direct();if(!document.hidden&&this.up&&now-Math.max(this.lastQ,this.cutAt||0)>9000){this.cutAt=now;this.m.forEach(x=>x.ok&&x.cut())}},2000);this.f=setInterval(()=>{const now=Date.now();for(const a of this.pend.values())if(now-a.t>900){a.t=now;a.c++;this.tx('a',a.m)}},450);return this}
 async direct(){if(!canRtc||this.d?.readyState==='open'||Date.now()-(this.dAt||0)<14000)return;this.dAt=Date.now();try{this.pc?.close();const pc=this.pc=new RTCPeerConnection(RTC),d=pc.createDataChannel('d');pipe(d,b=>this.rx(b),()=>{if(this.d===d)this.d=null});d.onopen=()=>{this.d=d;this.best=1e9;this.ping()};await pc.setLocalDescription();await gathered(pc);this.tx('o',pc.localDescription.sdp)}catch{}}
 p2p(b){if(this.d?.readyState==='open')try{this.d.send(b);return 1}catch{}return 0}
 ping(){this.tx('p',{c:Date.now(),v:this.v,s:this.sid,me:this.me})}
 join(me){this.me=me;this.tx('j',me)}
 send(d){const k=++this.k,m={k,v:this.v,d};this.pend.set(k,{t:Date.now(),c:0,m});this.tx('a',m)}
 now(){return Date.now()+this.off}
 close(){this.pc?.close();clearInterval(this.iv);clearInterval(this.f);super.close()}}

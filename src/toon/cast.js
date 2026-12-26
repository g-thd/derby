/* الشخصيات على الشاشة: حوسان واللاعبين. كل واحد له مكان وحجم بالبكسل ويمشي وينط */
import gsap from 'gsap';
import {Mascot} from './char.js';
import {el} from './help.js';
export class Ch{
 constructor(svg,o){this.host=el('g',{},svg);this.m=new Mascot(this.host,o);this.X=0;this.Y=0;this.K=.5;this.on=false;this.tag=null;this.put();this.host.setAttribute('display','none')}
 put(){this.host.setAttribute('transform',`translate(${this.X.toFixed(1)},${this.Y.toFixed(1)})`);this.m.k=this.K}
 at(X,Y,K=this.K){this.wk=(this.wk||0)+1;gsap.killTweensOf(this);this.X=X;this.Y=Y;this.K=K;this.m.home=0;this.m.V.x.x=0;this.m.V.x.v=0;this.put();return this}
 show(v=true){this.on=v;this.host.setAttribute('display',v?'':'none');if(this.tag)this.tag.style.display=v?'':'none';return this}
 face(d){this.m.face=d;return this}
 do(a,o){return this.m.do(a,o)}
 loop(a){this.m.base=a;return this.m.do(a)}
 calm(){this.m.base=null;this.m.stop();return this}
 /* يمشي لين يوصل، ولو قاطعته حركة ثانية يكمل بعدها */
 async walk(X,run){const m=this.m,tk=this.wk=(this.wk||0)+1;for(let i=0;i<6;i++){const d=(X-this.X)/this.K;if(Math.abs(d)<10&&Math.abs(m.V.x.x)<10){this.X=X;this.put();return true}await m.go(d,run);if(tk!==this.wk)return false;if(Math.abs(m.V.x.x-d)<30){this.X=X;m.home=0;m.V.x.x-=d;this.put();return true}{const x=m.V.x.x;this.X+=x*this.K;m.V.x.x=0;m.V.x.v=0;m.home=0;this.put()}await new Promise(r=>setTimeout(r,700));if(tk!==this.wk)return false}return false}
 hop(X,Y,K=this.K){const m=this.m,dx=X-this.X,dist=Math.hypot(dx,Y-this.Y);if(Math.abs(dx)>6)m.face=dx>0?1:-1;this.wk=(this.wk||0)+1;gsap.killTweensOf(this);m.do('leap');const y0=this.Y,x0=this.X,k0=this.K,h=60+dist*.28,o={t:0},T=.36+Math.min(.34,dist/2600);return new Promise(r=>{gsap.to(o,{t:1,duration:T,delay:.13,ease:'none',onUpdate:()=>{const t=o.t;this.X=x0+dx*t;this.Y=y0+(Y-y0)*t-4*h*t*(1-t);this.K=k0+(K-k0)*t;this.put()},onComplete:()=>{m.do('land');r()}})})}
 kill(){gsap.killTweensOf(this);this.host.remove();this.tag?.remove()}
}
export class Cast{
 constructor(svg,layer){this.svg=svg;this.layer=layer;this.all=new Set();this.mouse=null;this.run=true;let last=performance.now();addEventListener('pointermove',e=>{this.mouse={x:e.clientX,y:e.clientY,t:performance.now()}});
  const f=n=>{requestAnimationFrame(f);const dt=Math.min(.05,(n-last)/1000);last=n;if(document.hidden||!this.run)return;for(const c of this.all)if(c.on)this.tick(c,dt,n)};requestAnimationFrame(f)}
 add(o){const c=new Ch(this.svg,o);this.all.add(c);return c}
 drop(c){c.kill();this.all.delete(c)}
 tick(c,dt,n){const m=c.m;if(c.look){const g=c.look();m.gaze=g?{x:(g.x-c.X)/c.K,y:(g.y-c.Y)/c.K,w:g.w??1}:null}m.step(dt);if(c.tag){const v=m.now;c.tag.style.transform=`translate(${(c.X+v.x*c.K).toFixed(1)}px,${(c.Y+(v.y-(c.tagY||478))*c.K).toFixed(1)}px) translate(-50%,-100%)`}if(c.bub){const v=m.now,w=c.bub.offsetWidth,x=c.X+v.x*c.K,h=(m.act==='ledge'||m.act==='sit'?392:470)*c.K,top=c.Y+Math.min(0,v.y*.4)*c.K-h,H=c.bub.offsetHeight,sd=top-H<(this.minY?.()??8);let X=Math.max(8,Math.min(innerWidth-w-8,x-w*(this.ba?.()??.35))),Y=Math.max(8+H,top);if(sd){const r=x+w+90*c.K<innerWidth-8?1:0;X=r?x+78*c.K+10:x-78*c.K-10-w;Y=top+H+30*c.K}c.bub.classList.toggle('sd',sd);c.bub.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translateY(-100%)`;c.bub.style.setProperty('--tx',Math.max(18,Math.min(w-30,x-X))+'px')}}
 say(c,text,sec=2.600){c.bub?.remove();const d=document.createElement('div');d.className='bub';d.textContent=text;this.layer.append(d);c.bub=d;c.m.say(Math.min(sec-.5,.5+text.length*.055));gsap.from(d,{scale:.3,opacity:0,duration:.32,ease:'back.out(2)'});clearTimeout(c.bt);c.bt=setTimeout(()=>{if(c.bub===d)c.bub=null;gsap.to(d,{opacity:0,duration:.2,onComplete(){d.remove()}})},sec*1000)}
 hush(c){clearTimeout(c.bt);c.bub?.remove();c.bub=null;c.m.talk=0}
}
/* شخصية وحدة داخل أي svg بحلقة خاصة فيها */
export function solo(svg,o={}){const m=new Mascot(svg,o);let l=performance.now();const f=n=>{if(!svg.isConnected){if(m.dead)return;m.wait=(m.wait||0)+1;if(m.wait<30)requestAnimationFrame(f);return}requestAnimationFrame(f);const dt=Math.min(.05,(n-l)/1000);if(o.fps&&n-l<1000/o.fps-2)return;l=n;if(!document.hidden&&m.run!==false)m.step(dt)};requestAnimationFrame(f);return m}

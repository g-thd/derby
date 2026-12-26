// أصوات الملعب كلها مولّدة بالمتصفح (بدون ملفات)
let c,out,noise,crowd,cg,cf,on=true;try{on=localStorage.derbySnd!=='0'}catch{}
const T=()=>c.currentTime;
function init(){if(c)return true;const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;c=new A();const cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=4;out=c.createGain();out.gain.value=on?.9:0;out.connect(cp).connect(c.destination);
 const n=c.sampleRate*4,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.86+w*.14;d[i]=l*2.2+w*.12}for(let i=0;i<4000;i++){const a=i/4000;d[i]=d[i]*a+d[n-4000+i]*(1-a)}}noise=b;return true}
const env=(g,a,p,d,t=T())=>{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function osc(f,d,{type='sine',v=.2,a=.005,to,at=0}={}){const o=c.createOscillator(),g=c.createGain(),t=T()+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,a,v,d,t);o.connect(g).connect(out);o.start(t);o.stop(t+a+d+.05)}
function hiss(d,{f=1200,q=.8,v=.3,a=.01,type='bandpass',to,at=0}={}){const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),t=T()+at;s.buffer=noise;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;env(g,a,v,d,t);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*3);s.stop(t+a+d+.05)}
const go=f=>(...a)=>{if(!on||!c||c.state!=='running')return;try{f(...a)}catch{}};
export const snd={
 get on(){return on},
 unlock(){if(init()&&c.state!=='running')c.resume();return this},
 toggle(){on=!on;try{localStorage.derbySnd=on?'1':'0'}catch{}this.unlock();if(out)out.gain.setTargetAtTime(on?.9:0,T(),.05);return on},
 // همهمة الجمهور: 0 هادي، 1 هدير
 crowd(k){if(!c||c.state!=='running')return;if(!crowd){crowd=c.createBufferSource();crowd.buffer=noise;crowd.loop=true;cf=c.createBiquadFilter();cf.type='bandpass';cf.frequency.value=520;cf.Q.value=.45;cg=c.createGain();cg.gain.value=.0001;const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=.17;lg.gain.value=.018;lf.connect(lg).connect(cg.gain);lf.start();crowd.connect(cf).connect(cg).connect(out);crowd.start()}cg.gain.setTargetAtTime(k?.03+k*.13:.0001,T(),.5);cf.frequency.setTargetAtTime(430+k*460,T(),.4)},
 roar:go((k=1)=>{hiss(3.4,{f:620,to:900,q:.5,v:.62*k,a:.22});hiss(2.6,{f:1500,q:.7,v:.24*k,a:.35});for(let i=0;i<7;i++)osc(380+Math.random()*320,.9+Math.random(),{type:'sawtooth',v:.011*k,a:.25,to:420+Math.random()*260,at:.1+Math.random()*.6})}),
 groan:go(()=>{hiss(1.9,{f:520,to:230,q:.8,v:.5,a:.16});for(let i=0;i<5;i++)osc(300+Math.random()*90,1.2,{type:'sawtooth',v:.012,a:.12,to:150+Math.random()*40,at:Math.random()*.12})}),
 whistle:go((n=1)=>{for(let i=0;i<n;i++){const t=i*.42,L=i===n-1?.62:.24;for(const f of[2780,2860,2925]){const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.frequency.value=f;l.frequency.value=34;lg.gain.value=46;l.connect(lg).connect(o.frequency);env(g,.015,.055,L,T()+t);o.connect(g).connect(out);o.start(T()+t);l.start(T()+t);o.stop(T()+t+L+.1);l.stop(T()+t+L+.1)}hiss(L,{f:2900,q:6,v:.10,at:t})}}),
 kick:go(()=>{osc(170,.13,{v:.95,to:46});hiss(.06,{f:1900,v:.5,q:.6})}),
 net:go(()=>{hiss(.34,{f:3600,to:1500,v:.42,q:.8,a:.02});osc(92,.16,{v:.3,to:50})}),
 save:go(()=>{osc(210,.09,{v:.8,to:80});hiss(.09,{f:900,v:.6,q:.7})}),
 post:go(()=>{for(const[f,v]of[[523,.3],[1318,.22],[2093,.14],[3140,.08]])osc(f,1.1,{type:'triangle',v,a:.002})}),
 bounce:go((v=3)=>osc(120,.08,{v:Math.min(.4,v*.05),to:60})),
 tick:go((s=9)=>osc(s<=3?1320:880,.05,{type:'square',v:.05})),
 tap:go(()=>{osc(640,.05,{type:'triangle',v:.14,to:420})}),
 move:go(()=>{hiss(.16,{f:900,to:3800,v:.09,q:1.4})}),
 wipe:go(()=>{hiss(.42,{f:500,to:4200,v:.22,q:1.1,a:.12});osc(70,.3,{v:.35,to:40,at:.18})}),
 lock:go(()=>{osc(330,.06,{type:'square',v:.07});osc(494,.12,{type:'square',v:.07,at:.07})}),
 good:go(()=>{[523,659,784,1047].forEach((f,i)=>{osc(f,.34,{type:'triangle',v:.2,at:i*.075});osc(f*2,.2,{v:.05,at:i*.075})})}),
 bad:go(()=>{osc(196,.30,{type:'sawtooth',v:.12,to:150});osc(147,.45,{type:'sawtooth',v:.13,to:98,at:.17})}),
 buzz:go((t=0)=>{const f=t?311:233;for(const k of[1,1.5,2.01])osc(f*k,.42,{type:'square',v:.07})}),
 drum:go((n=14,L=1.4)=>{for(let i=0;i<n;i++)hiss(.09,{f:260+i*6,v:.10+.28*i/n,q:.7,at:L*(1-Math.pow(1-i/n,1.5))}),osc(72,.12,{v:.12+.3*i/n,to:48,at:L*(1-Math.pow(1-i/n,1.5))})}),
 hit:go(()=>{osc(110,.7,{v:.9,to:32});hiss(.5,{f:900,to:200,v:.5,q:.5});[220,330,440].forEach(f=>osc(f,.9,{type:'sawtooth',v:.035}))}),
 fan:go(()=>{const m=[[392,0,.16],[392,.18,.16],[392,.36,.16],[523,.54,.5],[466,1.04,.16],[523,1.22,.9]];for(const[f,t,d]of m)for(const k of[1,1.26,1.5])osc(f*k,d+.12,{type:'sawtooth',v:.05,a:.02,at:t})}),
 // صوت حوسان: كلام كرتوني بدون كلمات، وغناء
 voice:go((n=6,p=1)=>{const F=[[730,1090],[300,2200],[320,870],[530,1840],[570,840]];for(let i=0;i<Math.min(18,n);i++){const t=T()+i*.088+Math.random()*.012,o=c.createOscillator(),g=c.createGain(),f0=148*p*(1.16-.28*i/n+Math.random()*.16),v=F[Math.random()*5|0];o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*(.88+Math.random()*.2),t+.085);for(const[q,a]of[[v[0],.5],[v[1],.22]]){const b=c.createBiquadFilter(),m=c.createGain();b.type='bandpass';b.frequency.value=q*1.1;b.Q.value=7;m.gain.value=a;o.connect(b).connect(m).connect(g)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.42,t+.014);g.gain.linearRampToValueAtTime(.0001,t+.082);g.connect(out);o.start(t);o.stop(t+.1)}}),
 sing:go(()=>{const N=[[0,.3],[2,.3],[4,.3],[7,.6],[4,.3],[7,.3],[9,.75],[7,.3],[4,.3],[2,.3],[4,.3],[0,.8]];let t=T()+.05;for(const[k,d]of N){const f=196*Math.pow(2,k/12),o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t);o.frequency.linearRampToValueAtTime(f,t+.05);l.frequency.value=5.6;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);for(const[q,a]of[[720,.5],[1150,.3],[2500,.08]]){const b=c.createBiquadFilter(),m=c.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=6;m.gain.value=a;o.connect(b).connect(m).connect(g)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.4,t+.04);g.gain.setValueAtTime(.36,t+d-.06);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(out);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02);osc(f*2,.12,{type:'triangle',v:.05,at:t-T()});t+=d}}),
 spin:go(()=>osc(1500,.018,{type:'square',v:.07}))
};

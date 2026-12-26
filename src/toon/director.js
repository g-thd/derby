/* المخرج: وين يوقف حوسان، وش يقول، ومتى يرقص */
import {Cast} from './cast.js';
import {theme,THEMES,bgHTML,bgCSS} from './themes.js';
import {snd} from '../sound.js';
const pick=a=>a[Math.floor(Math.random()*a.length)],$=(s,r=document)=>r.querySelector(s);
const SAY={hello:['هلا والله. نوّرتوا الحوسة','جيتوا؟ كنت بنام','يلا، مين بيخسر اليوم؟','أنا حوسان. والحوسة عليكم'],
 join:['هلا {n}. تأخرت','{n} وصل، انتبهوا','يا هلا والله يا {n}','{n}؟ الحين بدت الحوسة','حياك {n}، اجلس'],
 joinF:['هلا {n}. تأخرتي','{n} وصلت، انتبهوا','يا هلا والله يا {n}','{n}؟ الحين بدت الحوسة','حياك {n}، اجلسي'],
 menu:['اختاروا، مالي خلق أنتظر','وش نلعب؟','كلها حلوة، اخلصوا','صوّتوا من جوالاتكم'],
 good:['صح! غريبة','يا ولد!','كنت أعرفها','لا، كذا تعجبوني','مو معقول','أبطال، بس لا تصدقون'],
 bad:['لا. لا. لا','راحت عليكم','وش هالجواب؟','أنا ساكت','بصراحة؟ ما توقعت','عادي، تصير'],
 buzz:['سمعوه!','قلها بسرعة','يا سرعتك'],time:['الوقت!','بسرعة بسرعة'],
 win:['مبروك يا {t}!','{t} كسبوا؟ والله؟','يستاهلون، بس لا تقولون لهم'],tie:['تعادل؟ ضيعتوا وقتي','ولا واحد فيكم؟'],
 final:['والدلة تروح لـ {t}!'],wheel:['هذي أحب لعبة عندي','الله يعين'],theme:['لحظة، أبدّل','وش رأيكم؟ لايق علي','جو جديد'],
 poke:['لا تلمسني','نعم؟','وش تبي؟','ترى أحس','طيب طيب، صحيت'],idle:['أحد عنده قهوة؟','أنا أنتظر، عادي','بنام شوي','الحوسة ما تلعب لحالها']};
export const dir={cast:null,z:null,scene:'',home:null,quiet:0,timers:[],
 boot(o){this.o=o;const st=document.createElement('style');st.textContent=bgCSS;document.head.append(st);this.cast=new Cast($('#cast'),$('#castb'));const z=this.z=this.cast.add({outfit:theme(o.theme()).fit});z.look=()=>{const m=this.cast.mouse;if(!m||performance.now()-m.t>2600||!['lobby','menu','result','wheel'].includes(this.scene))return null;return{x:m.x,y:m.y,w:.9}};z.host.style.pointerEvents='auto';z.host.style.cursor='pointer';z.host.addEventListener('click',()=>this.poke());this.paint(theme(o.theme()),false);
  for(const[k,f]of Object.entries({good:'good',bad:'bad',groan:'bad',buzz:'buzz',drum:'drum',fan:'fan'})){const a=snd[k];snd[k]=(...x)=>{a(...x);this.react(f)}}
  const tk=snd.tick;snd.tick=s=>{tk(s);if(s===5||s===3)this.react('time')};
  setInterval(()=>this.idle(),3800);addEventListener('resize',()=>{clearTimeout(this.rz);this.rz=setTimeout(()=>this.o.relayout?.(),120)})},
 paint(t,anim=true){const r=document.documentElement.style;t.b.forEach((c,i)=>r.setProperty('--b'+i,c));r.setProperty('--on',t.on);r.setProperty('--ac',t.ac);r.setProperty('--gr',t.g);document.body.classList.toggle('dk',!!t.dark);document.body.dataset.th=t.id;$('meta[name=theme-color]')?.setAttribute('content',t.b[1]);const old=$('#bg'),n=document.createElement('div');n.className='bgx';n.style.cssText=t.b.map((c,i)=>`--b${i}:${c}`).join(';')+`;--on:${t.on}`;n.innerHTML=bgHTML(t);old.append(n);const O=[...old.children].slice(0,-1);
  if(anim&&n.animate){const p=this.org||{x:0,y:innerHeight/2},R=Math.hypot(Math.max(p.x,innerWidth-p.x),Math.max(p.y,innerHeight-p.y));n.animate([{clipPath:`circle(0px at ${p.x}px ${p.y}px)`},{clipPath:`circle(${R}px at ${p.x}px ${p.y}px)`}],{duration:650,easing:'cubic-bezier(.6,0,.2,1)'}).onfinish=()=>O.forEach(x=>x.remove())}else O.forEach(x=>x.remove())},
 setTheme(t,org){this.org=org;this.paint(t);snd.wipe();const z=this.z;if(z.on){const b=z.m.base;z.m.base=null;z.m.do('spin').then(()=>{if(b)z.loop(b);if(Math.random()<.7)this.say('theme')});setTimeout(()=>z.m.wear(t.fit),420)}else z.m.wear(t.fit)},
 line(k,v={}){return pick(SAY[k]).replace(/\{(\w)\}/g,(_,x)=>v[x]??'')},
 say(k,v,sec=2.700,force){if(!this.z.on||!force&&performance.now()<this.quiet)return;this.quiet=performance.now()+5200;const t=SAY[k]?this.line(k,v):k;this.cast.say(this.z,t,sec);snd.voice(Math.round(t.length/2.300),1)},
 clearSay(){this.cast.hush(this.z)},
 go(scene){this.scene=scene;document.body.dataset.sc=scene;this.last=performance.now();this.token=(this.token||0)+1;return this.token},
 /* يدخل من طرف الشاشة ماشي */
 async enter(X,Y,K,run){const z=this.z,left=X<innerWidth/2;z.calm();z.at(left?-120:innerWidth+120,Y,K).show();const t=this.token;await z.walk(X,run);if(t===this.token)z.face(X<innerWidth/2?1:-1)},
 async to(X,Y,K,act){const z=this.z,t=this.token;z.m.base=null;if(!z.on)await this.enter(X,Y,K);else if(Math.abs(z.Y-Y)>30||Math.abs(z.K-K)>.04||Math.hypot(z.X-X,z.Y-Y)>innerWidth*.42)await z.hop(X,Y,K);else{z.K=K;await z.walk(X)}if(t!==this.token)return false;if(act)z.loop(act);else z.calm();return true},
 react(k){const z=this.z;if(!z.on)return;this.last=performance.now();if(this.scene!=='game')return;const m=z.m;if(['walk','run','leap','land'].includes(m.act))return;if(k==='time'){m.do('shock');if(Math.random()<.35)this.say('time',{},1.500);return}
  const A={good:['cheer','clap','thumb','jump','yes'],bad:['facepalm','no','shrug','slowclap'],buzz:['shock'],drum:['drum'],fan:['dance','flip','cheer']}[k];if(!A)return;const a=pick(A);m.do(a,{once:1}).then(()=>{});if(['cheer','clap','slowclap','dance'].includes(a)){clearTimeout(this.rt);this.rt=setTimeout(()=>{if(m.act===a)m.stop()},a==='dance'?3400:2300)}if(SAY[k]&&Math.random()<(k==='buzz'?.3:.5))this.say(k)},
 idle(){const z=this.z;if(z?.on&&this.scene==='game'&&this.home&&!['walk','run','leap'].includes(z.m.act)&&Math.abs(z.X-this.home[0])>20){this.to(...this.home);return}if(!z?.on||document.hidden||z.m.act!=='idle'&&z.m.act!=='ledge'||performance.now()-this.last<9000)return;const S=this.scene;if(S==='game'){if(Math.random()<.5)z.m.do(pick(['think','yes','shrug','phone']),{once:1});setTimeout(()=>{if(['phone','think'].includes(z.m.act))z.m.stop()},3200);return}if(S==='menu'){if(Math.random()<.25)this.say(pick(['menu','idle']));return}if(S!=='lobby')return;
  const a=pick(['dance','sing','phone','flip','kick','think','sleep','wave','laugh','shrug']);z.m.do(a,{once:1});if(a==='sing')snd.sing();if(a==='flip')snd.move();clearTimeout(this.rt);this.rt=setTimeout(()=>{if(z.m.act===a)z.m.stop()},a==='sing'?5000:4200);if(Math.random()<.25)this.say('idle')},
 poke(){const z=this.z;snd.tap();const a=pick(['jump','shock','flip','spin','laugh','angry','dance','slip']);const b=z.m.base;z.m.base=null;z.m.do(a,{once:1}).then(()=>b&&z.loop(b));clearTimeout(this.rt);this.rt=setTimeout(()=>{if(z.m.act===a)z.m.stop()},2600);this.say('poke',{},1.800,1);this.last=performance.now()}
};
export {theme,THEMES};

// ركلات الترجيح: المسدد والحارس يختارون من 1 إلى 6 من جوالاتهم بالسر
import {$,$$,S,W,V,G,snd,gsap,esc,rnd,pick,of,team,kit,ask,nap,tell,tellAll,wait,banner,lower,bug,score,show,stage,face,timer,tickTo,p3,cam3,cam2,fx,bits,cl} from './kit.js';
import {target,zone} from '../pens3d.js';
import {gw,isF} from '../gender.js';
const HER={'حطها وين ما تنشاف!':'حطتها وين ما تنشاف!','شال العنكبوت!':'شالت العنكبوت!','قراها صح!':'قرتها صح!','صدّها!':'صدّتها!','يا حارس!':'يا حارسة!','أنقذها على خط المرمى!':'أنقذتها على خط المرمى!'};
const SAY={goal:['قوووول!','حطها وين ما تنشاف!','الحارس يتفرج!','يا سلام عليك!'],top:['بالمقص!','شال العنكبوت!','قوووول عالمي!'],pan:['بانينكا!','بالنص وبأعصاب باردة!'],save:['صدّها!','يا حارس!','قراها صح!'],tip:['بأطراف أصابعه!','أنقذها على خط المرمى!']};
const ZX=[[-3.6,-1.22],[-1.18,1.18],[1.22,3.6]],ZY=[[1.26,2.40],[.05,1.20]];
function zonesOverlay(){const d=document.createElement('div');d.id='zones';d.innerHTML='<svg>'+[1,2,3,4,5,6].map(i=>`<g data-z="${i}"><polygon/><text>${i}</text></g>`).join('')+'</svg>';fx.append(d);const g=$$('g',d),v=W.pos.clone();
 const pt=(x,y)=>{v.set(x,y,0);return W.project(v)};V.frame=()=>{g.forEach((e,k)=>{const z=zone(k+1),X=ZX[z.c],Y=ZY[z.top?0:1],p=[pt(X[0],Y[1]),pt(X[1],Y[1]),pt(X[1],Y[0]),pt(X[0],Y[0])];e.firstChild.setAttribute('points',p.map(q=>q.x.toFixed(1)+','+q.y.toFixed(1)).join(' '));const cx=(p[0].x+p[2].x)/2,cy=(p[0].y+p[2].y)/2,h=Math.abs(p[3].y-p[0].y),t=e.lastChild;t.setAttribute('x',cx);t.setAttribute('y',cy);t.setAttribute('font-size',h*.56)})};gsap.from(g,{opacity:0,duration:.4,stagger:.05});return()=>{V.frame=null;gsap.to(d,{opacity:0,duration:.25,onComplete(){d.remove()}})}}
const dots=(h,n)=>[0,1].map(t=>`<div class="dots ${t?'b':'a'}">${Array.from({length:Math.max(n,h[t].length)},(_,i)=>`<i class="${h[t][i]===1?'g':h[t][i]===0?'m':''}"></i>`).join('')}</div>`).join('');
export const pens={id:'pens',n:'ركلات الترجيح',d:'واحد يسدد وواحد يصد، وكل واحد يختار من جواله',cv:'pens',rules:['المسدد يختار رقم من 1 إلى 6 من جواله، والحارس يختار من جواله. محد يشوف الثاني.','نفس الرقم؟ الحارس يصدها. نفس الجهة بارتفاع ثاني؟ يمكن يلحقها بأطراف أصابعه.','خمس ركلات لكل فريق، وبعدها الموت المفاجئ.'],opts:[{k:'pens',n:'الركلات',v:[3,5,7],d:5},{k:'penT',n:'وقت الاختيار',v:[8,12,20],d:12,u:'ث'}],need:1,
 async run(){const N=S.opt.pens||5,h=[[],[]],sc=[0,0],stat={};let first=rnd(2);const A=[of(0),of(1)];
  show('');cam3();bug({t:this.n,s:sc});const D=document.createElement('div');D.id='pdots';fx.append(D);const upd=()=>D.innerHTML=dots(h,N);upd();
  W.led('ركلات الترجيح');W.score({a:team(0).n,b:team(1).n,sa:0,sb:0});tellAll(wait('ركلات الترجيح','شوف الشاشة'));
  {const a=p3(A[0][0]),b=p3(A[1][0],1);W.penSetup(a,b);W.orbit()}snd.whistle(1);await banner('القرعة',`${team(first).n} يبدؤون`,first,1.4);
  for(let i=0;;i++){const t=(first+i)%2,o=1-t,r=Math.floor(i/2),k=A[t][r%A[t].length],g=A[o][(r+Math.floor(r/A[o].length))%A[o].length],k3=p3(k),g3=p3(g,1);k3.on=0;
   W.penSetup(k3,g3);stat[k.id]??=[];
   const ks=stat[k.id].filter(x=>x[1]).length,KT=stat[k.id].length;
   tellAll(p=>p===k?wait('دورك تسدد','جهّز نفسك',{tone:'k'}):p===g?wait('دورك حارس','جهّز نفسك',{tone:'g'}):wait(`${k.n} ${gw(k,'يسدد','تسدد')}`,`${g.n} بالمرمى`));
   W.penFace('k');lower(`<em>${gw(k,'المسدد','المسددة')}</em><b>${esc(k.n)}</b><span>${KT?`${gw(k,'سجّل','سجّلت')} ${ks} من ${KT}`:gw(k,'أول ركلة له','أول ركلة لها')}</span>`,t?'b':'a');await nap(1.7);
   W.penFace('g');lower(`<em>${gw(g,'الحارس','الحارسة')}</em><b>${esc(g.n)}</b><span>${esc(team(o).n)}</span>`,o?'b':'a');await nap(1.6);lower();
   W.penAim();const off=zonesOverlay();const T=S.opt.penT||12;let pk=0,pg=0,lk=0,lg=0;
   const C=document.createElement('div');C.id='pick';C.innerHTML=`<div class="pk ${t?'b':'a'}" data-p="k"><em>${gw(k,'المسدد','المسددة')}</em><b>${esc(k.n)}</b><span>${gw(k,'يختار','تختار')}</span></div>${timer()}<div class="pk ${o?'b':'a'}" data-p="g"><em>${gw(g,'الحارس','الحارسة')}</em><b>${esc(g.n)}</b><span>${gw(g,'يختار','تختار')}</span></div>`;fx.append(C);gsap.from(C,{y:120,duration:.45,ease:'power3.out'});
   const mark=(w,x)=>{const e=$(`[data-p=${w}]`,C);e.classList.toggle('ok',!!x);$('span',e).textContent=x?gw(w==='k'?k:g,'ثبّت اختياره','ثبّتت اختيارها'):gw(w==='k'?k:g,'يختار','تختار')};
   const end=Date.now()+T*1000;tellAll(p=>p===k?{k:'zones',role:'k',end,vs:g.n,vf:+isF(g)}:p===g?{k:'zones',role:'g',end,vs:k.n,vf:+isF(k)}:wait(`${k.n} ضد ${g.n}`,'كل واحد يختار بالسر'));
   await ask({t:T,beep:5,tick:tickTo($('.tmr',C)),bot:p=>p===k||p===g?{a:'z',v:1+rnd(6),ok:1}:null,on(p,d,done){if(d.a!=='z')return;const v=cl(+d.v||0,0,6);if(p===k){pk=v;if(d.ok&&v){lk=1;mark('k',1);snd.lock()}}if(p===g){pg=v;if(d.ok&&v){lg=1;mark('g',1);snd.lock()}}if(lk&&lg)setTimeout(done,450)}});
   off();gsap.to(C,{y:160,opacity:0,duration:.3,onComplete(){C.remove()}});pk||=1+rnd(6);pg||=1+rnd(6);
   tellAll(p=>p===k?{k:'zones',role:'k',vs:g.n,vf:+isF(g),done:pk}:p===g?{k:'zones',role:'g',vs:k.n,vf:+isF(k),done:pg}:wait(`${k.n} ضد ${g.n}`,'شوف الشاشة'));
   const a=zone(pk),b=zone(pg),res=pk===pg?'save':a.c===b.c&&a.c!==1&&Math.random()<.35?'tip':'goal',ok=res==='goal';
   snd.whistle(1);const shotO={k:pk,s:pg,res,seed:Math.random(),side:ok?(t?1:-1):(o?-1:1),conf:[kit(t).c1,'#ffffff',kit(t).c2]};let say='';
   W.on=(e,x)=>{if(e==='kick')snd.kick();if(e==='net'){snd.net();snd.roar(1.1)}if(e==='save'){snd.save();snd.roar(.9)}if(e==='post')snd.post();if(e==='bounce')snd.bounce(x);
    if(e==='result'){h[t].push(ok?1:0);if(ok)sc[t]++;stat[k.id].push([pk,ok]);upd();score(sc);W.score({a:team(0).n,b:team(1).n,sa:sc[0],sb:sc[1]});const y=ok?(pk===2&&pg!==5&&pg!==2||pk===5&&pg!==2&&pg!==5?SAY.pan:a.top&&a.c!==1?SAY.top:SAY.goal):res==='tip'?SAY.tip:SAY.save;say=pick(y);if(isF(ok?k:g))say=HER[say]||say;if(say==='الحارس يتفرج!'&&isF(g))say='الحارسة تتفرج!';W.led(ok?'قوووول':'صدّة');banner(say,ok?k.n:g.n,ok?t:o,1.7).catch(()=>{});
     tellAll(p=>p===k?{k:'res',ok,big:ok?'قوول!':'انصدت',sub:ok?say:`${g.n} ${gw(g,'قراها','قرتها')}`}:p===g?{k:'res',ok:!ok,big:ok?'دخلت عليك':'صدّيتها!',sub:ok?`${k.n} ${gw(k,'حطها','حطتها')} برقم ${pk}`:say}:wait(ok?`${k.n} ${gw(k,'سجّل','سجّلت')}`:`${g.n} ${gw(g,'صدّها','صدّتها')}`,`${team(0).n} ${sc[0]} - ${sc[1]} ${team(1).n}`))}};
   await race(W.penKick(shotO));
   const rest=x=>Math.max(0,N-h[x].length),lead=sc[t]-sc[o];const over=h[0].length<=N&&h[1].length<=N?sc[0]>sc[1]+rest(1)||sc[1]>sc[0]+rest(0):h[0].length===h[1].length&&sc[0]!==sc[1];const even=h[0].length>=N&&h[0].length===h[1].length;
   if((ok&&a.top&&a.c!==1||res==='tip'||over)&&!S.opt.noRep){const R=document.createElement('div');R.id='rep';R.innerHTML='<b>الإعادة</b><button data-a="skip" class="pri">تخطي</button>';fx.append(R);await race(W.penReplay(shotO),1);R.remove();W.scale=1}
   W.led('ركلات الترجيح');if(over||even&&sc[0]!==sc[1])break;if(even&&h[0].length>=N){snd.drum();await banner('الموت المفاجئ','ركلة لكل فريق لين ينكسر التعادل',-1,1.6)}}
  W.on=()=>{};D.remove();
  const best=S.players.map(p=>[p,(stat[p.id]||[]).filter(x=>x[1]).length,(stat[p.id]||[])]).filter(x=>x[2].length);
  return{s:sc,extra:`<div class="maps">${best.map(([p,n,l])=>`<div class="map ${p.t?'b':'a'}"><svg viewBox="0 0 90 44"><path d="M3 44V3h84v41" fill="none" stroke="#fff" stroke-width="3"/>${l.map(([z,k],i)=>{const q=zone(z);return`<circle cx="${17+q.c*28+(i%3-1)*6}" cy="${(q.top?13:33)+(i%2)*4-2}" r="4" fill="${k?'#2fd27a':'#ff4b4b'}"/>`}).join('')}</svg><b>${esc(p.n)}</b><span>${n} من ${l.length}</span></div>`).join('')}</div>`}}};
/* ننتظر مشهد 3D مع إمكانية التخطي أو الخروج */
function race(pr,skip){return new Promise((res,rej)=>{let end=false;const fin=()=>{if(!end){end=true;w.done?.();res()}};const w={};pr.then(fin,fin);ask({start(c){w.done=()=>c.done()},on(p,d){if(skip&&d.a==='skip'){W.waits=[];fin()}}}).then(()=>{},e=>{if(!end){end=true;W.waits=[];rej(e)}})})}

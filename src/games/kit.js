export * from '../core.js';
import * as C from '../core.js';
import {take,peek,mark,shuf,pick,of,S,team,tell,tellAll,wait,ask,nap,show,snd,esc,pic,timer,tickTo,$,$$,gsap,score,bits,banner,cheer,face,fmt,by} from '../core.js';
import {gw,isF} from '../gender.js';
import {BANK} from '../bank.js';
export const G={};
/* اختيار الأقسام: الفريقين يختارون بالدور من الجوال أو من الشاشة */
export async function pickCats(n,first){const cats=[],all=BANK.map((c,i)=>i);let turn=first;show(`<div class="catpick"><h2 data-in>${n===1?'اختاروا القسم':'اختاروا الأقسام'}</h2><p class="sub" id="cs"></p><div class="cg all">${all.map(i=>`<button class="cat" data-a="c" data-v="${i}" data-in>${pic(BANK[i][1],'',330)}<b>${esc(BANK[i][0])}</b></button>`).join('')}<button class="cat rnd" data-a="c" data-v="-1" data-in>${pic('c:luck')}<b>على الحظ</b></button></div></div>`);
 while(cats.length<n){const left=all.filter(i=>!cats.includes(i));$('#cs').innerHTML=`${plate(turn)} يختارون قسم (${cats.length+1} من ${n})`;tellAll(p=>p.t===turn?{k:'list',title:'اختاروا قسم',items:[...left.map(i=>({id:i,t:BANK[i][0],p:BANK[i][1]})),{id:-1,t:'على الحظ',p:'c:luck'}]}:wait(`${team(turn).n} يختارون`,n>1&&cats.length<n-1?'دوركم بعدهم':'استعدوا'));
  let v=await ask({t:35,beep:5,bot:p=>p.t===turn&&of(turn).every(q=>q.bot)?{a:'pick',v:pick(left)}:null,on(p,d,done){const x=+d.v;if((d.a==='c'&&!p||d.a==='pick'&&p?.t===turn)&&(x===-1||left.includes(x)))done(x)},end:()=>-1});if(v<0)v=pick(left);
  cats.push(v);snd.lock();const b=$(`.cat[data-v="${v}"]`);b.disabled=true;b.classList.add(turn?'b':'a','on');gsap.fromTo(b,{scale:1.12},{scale:1,duration:.45,ease:'back.out(2)'});turn=1-turn}
 await nap(.8);return cats}
/* سؤال مفتوح: الفريق يجاوب بصوته، الخصم يقدر يعترض، نكشف الجواب، ونعطي النقاط */
export const plate=(t,c='')=>`<span class="plate ${t?'b':'a'} ${c}">${esc(team(t).n)}</span>`;
export async function verdict(o){ // {t: الفريق اللي جاوب, a: الجواب, pts, html, steal, pic}
 const own=o.t,oth=1-own;let st=0;$('.q>.tmr',C.stage)?.remove();const F=$('.foot',C.stage);
 if(o.steal!==false){F.innerHTML=`<div class="rowx"><span class="say">${plate(own)} جاوبوا. <b>${esc(team(oth).n)}</b> عندكم جواب غيره؟</span>${timer('sm')}<button data-a="rev" class="pri">اكشف الجواب</button></div>`;
  tellAll(p=>p.t===oth?{k:'btns',title:'عندكم جواب ثاني؟',sub:'قولوه بالمايك إذا اعترضتوا',btns:[{id:'steal',t:'إيه، عندنا جواب',c:'pri'}],end:Date.now()+9000}:wait('جاوبتوا','ننتظر الخصم'));
  await ask({t:9,beep:3,tick:tickTo($('.tmr',F)),bot:p=>null,on(p,d,done){if(d.a==='rev')done();if(d.a==='steal'&&p?.t===oth&&!st){st=1;snd.buzz(oth);$('.say',F).innerHTML=`${plate(oth)} عندهم جواب ثاني! اسمعوه وبعدين اكشفوا.`;tellAll(q=>q.t===oth?wait('قولوا جوابكم','بالمايك'):wait('الخصم اعترض','اسمعوا جوابهم'))}}});if(st&&$('.say',F))await ask({t:12,on(p,d,done){if(d.a==='rev')done()}})}
 snd.drum(9,.8);F.innerHTML='';await nap(.75);snd.hit();const A=document.createElement('div');A.className='ans';A.innerHTML=`<em>الجواب</em><b>${esc(o.a)}</b>`;($('.qbox',C.stage)||C.stage).append(A);gsap.from(A,{scaleX:0,duration:.4,ease:'power4.out'});gsap.from($('b',A),{opacity:0,y:24,delay:.2,duration:.35});
 F.innerHTML=`<div class="rowx"><span class="say">مين جاوبها صح؟</span><button data-a="w" data-v="${own}" class="tb ${own?'b':'a'}">${esc(team(own).n)}</button><button data-a="w" data-v="${oth}" class="tb ${oth?'b':'a'}">${esc(team(oth).n)}</button><button data-a="w" data-v="-1" class="tb n">محد</button></div>`;
 tellAll(wait(o.a,'هذا الجواب'));return ask({on(p,d,done){if(!p&&d.a==='w')done(+d.v)}})}
/* زر الأسرع: نحسب وقت الضغطة من ساعة الجوال نفسه */
export async function buzzers(o){ // {t, only, tick, host, pts}
 const L=[];tellAll(p=>o.ban?.includes(p.t)?wait('استنى','دور الخصم'):o.only!=null&&p.t!==o.only?wait('دور الخصم','ركّز'):{k:'buzz',sub:o.sub||''});
 return ask({t:o.t,beep:o.beep??0,tick:o.tick,botAt:o.botAt||4000,bot:o.nobot?null:p=>o.ban?.includes(p.t)||Math.random()<.5?null:{a:'buzz',at:Date.now()},on(p,d,done){if(o.on?.(p,d,done))return;if(d.a==='buzz'&&p&&!o.ban?.includes(p.t)&&(o.only==null||p.t===o.only)){L.push([Math.min(Date.now(),+d.at||Date.now()),p]);if(L.length===1)setTimeout(()=>{L.sort((a,b)=>a[0]-b[0]);const w=L[0][1];snd.buzz(w.t);tellAll(q=>q===w?{k:'buzz',st:'won'}:q.t===w.t?{k:'buzz',st:'mate',by:w.n,bf:isF(w)}:{k:'buzz',st:'lost',by:w.n,bf:isF(w)});done(w)},260)}else if(d.a==='tbuzz'&&!p)done({t:+d.v,n:team(+d.v).n,host:1})}})}

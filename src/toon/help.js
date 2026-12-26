export const NS='http://www.w3.org/2000/svg',TAU=Math.PI*2,INK='#0c0004',O=5.1;
let UID=0;export const uid=()=>++UID;
export const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sin=Math.sin,cos=Math.cos,PI=Math.PI,R=v=>Math.round(v*10)/10;
export const sm=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)},pulse=(t,a,b,c,d)=>sm(t,a,b)*(1-sm(t,c,d));
/* ---- أدوات ---- */
export function limb(a,b,l1,l2,side){let dx=b[0]-a[0],dy=b[1]-a[1],D=Math.hypot(dx,dy)||1e-3,m=(l1+l2)*.995;const L=Math.min(D,m),A=Math.acos(clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1)),t=Math.atan2(dy,dx)-A*side,k=Math.max(1,D/m),e=[a[0]+cos(t)*l1*k,a[1]+sin(t)*l1*k],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,c=[e[0]+(e[0]-mx)*.42,e[1]+(e[1]-my)*.42],o=[];for(let i=0;i<=14;i++){const u=i/14,w=1-u;o.push([w*w*a[0]+2*w*u*c[0]+u*u*b[0],w*w*a[1]+2*w*u*c[1]+u*u*b[1]])}return o}
export const poly=p=>'M'+p.map(q=>R(q[0])+' '+R(q[1])).join('L');
export function ext(p,n){const a=p[p.length-1],b=p[p.length-2],l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return[...p,[a[0]+(a[0]-b[0])/l*n,a[1]+(a[1]-b[1])/l*n]]}
export function ballArt(g,r){const id='bl'+(++UID);const c=el('clipPath',{id},g);el('circle',{r},c);el('circle',{r:r+O/2,fill:'#fff',stroke:INK,'stroke-width':O},g);const k=el('g',{'clip-path':`url(#${id})`},g);const pent=(x,y,s,a)=>{let d='';for(let i=0;i<5;i++)d+=(i?'L':'M')+R(x+cos(a+i*TAU/5)*s)+' '+R(y+sin(a+i*TAU/5)*s);el('path',{d:d+'Z',fill:INK},k)};pent(0,0,r*.36,-PI/2);for(let i=0;i<5;i++){const a=-PI/2+i*TAU/5;pent(cos(a)*r*1.0,sin(a)*r*1.0,r*.34,a+PI);el('path',{d:`M${R(cos(a)*r*.36)} ${R(sin(a)*r*.36)}L${R(cos(a)*r*.75)} ${R(sin(a)*r*.75)}`,stroke:INK,'stroke-width':r*.09},k)}}

/* خط ناعم يمر على النقاط؛ نقطة فيها 1 = زاوية حادة */
export function cr(p,closed=true){const n=p.length,at=i=>closed?p[(i+n)%n]:p[clamp(i,0,n-1)],m=closed?n:n-1;let d=`M${R(p[0][0])} ${R(p[0][1])}`;for(let i=0;i<m;i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);let t1=b[2]?[(c[0]-b[0])*.6,(c[1]-b[1])*.6]:[(c[0]-a[0])*.5,(c[1]-a[1])*.5],t2=c[2]?[(c[0]-b[0])*.6,(c[1]-b[1])*.6]:[(e[0]-b[0])*.5,(e[1]-b[1])*.5];const L=Math.hypot(c[0]-b[0],c[1]-b[1]),f=t=>{const l=Math.hypot(...t)||1,k=Math.min(1,L*1.15/l);return[t[0]*k,t[1]*k]};t1=f(t1);t2=f(t2);d+=`C${R(b[0]+t1[0]/3)} ${R(b[1]+t1[1]/3)} ${R(c[0]-t2[0]/3)} ${R(c[1]-t2[1]/3)} ${R(c[0])} ${R(c[1])}`}return d+(closed?'Z':'')}
export const off=(p,w)=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[q[0]-(b[1]-a[1])/l*w,q[1]+(b[0]-a[0])/l*w]});

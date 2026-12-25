// مولد باركود QR (تصحيح أخطاء M، حتى 106 بايت)
export const QR=(()=>{
const E=[],L=[];for(let i=0,x=1;i<255;i++){E[i]=x;L[x]=i;x<<=1;if(x>255)x^=285}
const mul=(a,b)=>a&&b?E[(L[a]+L[b])%255]:0;
const ecc=(d,n)=>{let g=[1];for(let i=0;i<n;i++){const h=Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mul(c,E[i])});g=h}const r=[...d,...Array(n).fill(0)];for(let i=0;i<d.length;i++){const c=r[i];if(c)g.forEach((v,j)=>{r[i+j]^=mul(v,c)})}return r.slice(d.length)};
const VER=[,[16,10,1],[28,16,1],[44,26,1],[32,18,2],[43,24,2],[27,16,4]];
const MASK=[(i,j)=>(i+j)%2,i=>i%2,(i,j)=>j%3,(i,j)=>(i+j)%3,(i,j)=>((i>>1)+Math.floor(j/3))%2,(i,j)=>i*j%2+i*j%3,(i,j)=>(i*j%2+i*j%3)%2,(i,j)=>(i*j%3+(i+j)%2)%2];
return(text,min=1)=>{
 const b=[...new TextEncoder().encode(text)];let v=min;while(v<6&&VER[v][0]*VER[v][2]-2<b.length)v++;
 const[dc,ec,bl]=VER[v],bits=[0,1,0,0];for(const x of[b.length,...b])for(let k=7;k>=0;k--)bits.push(x>>k&1);bits.push(0,0,0,0);
 const d=[];for(let i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8).join(""),2));for(let p=236;d.length<dc*bl;p^=253)d.push(p);
 const B=Array.from({length:bl},(_,i)=>d.slice(i*dc,i*dc+dc)),C=B.map(x=>ecc(x,ec)),out=[];for(let i=0;i<dc;i++)B.forEach(x=>out.push(x[i]));for(let i=0;i<ec;i++)C.forEach(x=>out.push(x[i]));
 const n=17+4*v,base=Array.from({length:n},()=>Array(n).fill(null));
 for(const[r,c]of[[0,0],[0,n-7],[n-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)if(r+i>=0&&r+i<n&&c+j>=0&&c+j<n){const m=Math.max(Math.abs(i-3),Math.abs(j-3));base[r+i][c+j]=m===3||m<2}
 for(let i=8;i<n-8;i++)base[6][i]=base[i][6]=i%2===0;
 if(v>1)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)base[n-7+i][n-7+j]=Math.max(Math.abs(i),Math.abs(j))!==1;
 const make=k=>{const m=base.map(r=>[...r]);let f=k<<10;for(let i=14;i>9;i--)if(f>>i&1)f^=0x537<<(i-10);f=(k<<10|f)^0x5412;
  for(let i=0;i<15;i++){const t=!!(f>>i&1);m[i<6?i:i<8?i+1:n-15+i][8]=t;m[8][i<8?n-1-i:i<9?7:14-i]=t}m[n-8][8]=true;
  let row=n-1,up=-1,p=0;for(let c=n-1;c>0;c-=2){if(c===6)c--;for(;row>=0&&row<n;row+=up)for(const q of[c,c-1])if(m[row][q]===null){const bit=(out[p>>3]??0)>>(7-(p&7))&1;p++;m[row][q]=!!bit!==(MASK[k](row,q)===0)}row-=up;up=-up}return m};
 const cost=m=>{let s=0,dark=0;for(const g of[m,m[0].map((_,j)=>m.map(r=>r[j]))])for(const r of g){let run=1;for(let j=1;j<=n;j++)if(j<n&&r[j]===r[j-1])run++;else{if(run>4)s+=run-2;run=1}const z=r.map(Number).join("");for(const t of["10111010000","00001011101"])for(let a=z.indexOf(t);a>=0;a=z.indexOf(t,a+1))s+=40}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){dark+=m[i][j];if(i&&j&&m[i][j]===m[i-1][j]&&m[i][j]===m[i][j-1]&&m[i][j]===m[i-1][j-1])s+=3}return s+10*Math.floor(Math.abs(dark/n/n*100-50)/5)};
 let best,bc=1/0;for(let k=0;k<8;k++){const m=make(k),c=cost(m);if(c<bc){bc=c;best=m}}
 let path="";best.forEach((r,i)=>r.forEach((x,j)=>{if(x)path+=`M${j+4} ${i+4}h1v1h-1z`}));
 return{n:n+8,path}}})();

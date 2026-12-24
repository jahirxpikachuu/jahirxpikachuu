// Draws the still pieces of the profile: banner, buttons and portrait.
import fs from 'fs';import zlib from 'zlib';
const here=new URL('.',import.meta.url).pathname.replaceAll('%20',' '),out=here+'../assets/';
const FONT=fs.readFileSync(here+'pixelify.woff2').toString('base64');
export const C={sky0:'#17122e',sky1:'#221640',sky2:'#33204e',sky3:'#4a2b56',sky4:'#6b3a5c',sky5:'#8f5060',hill:'#1d1433',hill2:'#281a3f',water:'#2a1c42',water2:'#1f1636',brass:'#96684c',brass2:'#6f4a40',lamp:'#ffc166',cream:'#fdebcb',ink:'#f5eee3',muted:'#c9b3a6',rule:'#5a4059',dark:'#120d22'};
export const fontCss=`@font-face{font-family:P;src:url(data:font/woff2;base64,${FONT}) format("woff2")}text{font-family:P,"Segoe UI",system-ui,sans-serif}`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const crcT=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return~c>>>0};
export function png(W,H,g){const pal=[...new Set(g)],ix=new Map(pal.map((c,i)=>[c,i])),raw=Buffer.alloc(H*(W+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++)raw[y*(W+1)+1+x]=ix.get(g[y*W+x]);
 const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c])};
 const h=Buffer.alloc(13);h.writeUInt32BE(W);h.writeUInt32BE(H,4);h[8]=8;h[9]=3;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',h),ch('PLTE',Buffer.from(pal.flatMap(rgb))),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))]).toString('base64')}
// Handwriting: each letter is a pen path made of curves, then turned into pixels in writing order.
const LET={
A:[[18,[[1,0],[4,-8,8,-20,11,-24],[12,-16,13,-6,16,0]],[[4,-8],[8,-10,13,-10,18,-8]]]],
h:[[15,[[0,-2],[4,-6,9,-18,8,-23],[7,-27,3,-22,3,-14],[3,-9,2.6,-4,2.5,0],[3,-6,6,-10,9,-10],[12,-10,10.5,-4,10.5,-2],[10.5,.5,13,.5,15,-2]]]],
m:[[20,[[0,-2],[1,-6,2,-10,3.5,-10],[5,-10,4,-4,3.5,0],[4,-5,6,-10,8.5,-10],[11,-10,9.5,-4,9,0],[10,-5,12,-10,14.5,-10],[17,-10,15,-4,15,-2],[15,.5,18,.5,20,-2]]]],
e:[[12,[[0,-2],[4,-3,9,-6,8.5,-8.5],[8,-11,2,-11,2,-5],[2,1,8,1,12,-2]]]],
d:[[15,[[9,-8],[7,-11,0,-11,0,-4],[0,1,7,1,9,-6],[10,-12,11,-18,12,-24],[11.5,-17,10,-8,10,-3],[10,.5,13,.5,15,-2]]]],
a:[[14,[[9,-8],[7,-11,0,-11,0,-4],[0,1,7,1,9,-6],[9.4,-7,9.7,-9,10,-10],[9.8,-8,9.5,-5,9.5,-3],[9.5,.5,12,.5,14,-2]]]],
J:[[17,[[3,-20],[6,-25,14,-24,18,-24],[14,-14,13,0,9,5],[6,10,-1,8,1,4],[4,0,11,-1,17,-2]]]],
i:[[7,[[0,-2],[1.5,-5,2.5,-7,3.5,-10],[3,-7,2.5,-5,2.5,-3],[2.5,.5,5,.5,7,-2]],[[4.4,-15],[4.5,-15,4.6,-15,4.7,-15]]]],
r:[[24,[[0,-2],[1,-5,2,-9,3,-12],[4,-9,6,-9.5,8.5,-10],[6,-6,5,.5,9,0],[14,-.5,18,-3,24,-7]]]]};
function write(word,x0,y0,s){const px=[],seen=new Set();let x=x0;for(const c of word){const[adv,...st]=LET[c][0];for(const p of st){let[ax,ay]=p[0];for(const[b,c1,d,e,f,g]of p.slice(1)){for(let t=0;t<=1;t+=.012){const u=1-t,q=(i,j,k,l)=>u*u*u*i+3*u*u*t*j+3*u*t*t*k+t*t*t*l;const X=Math.round(x+s*q(ax,b,d,f)),Y=Math.round(y0+s*q(ay,c1,e,g));for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const k=(X+i)+','+(Y+j);if(!seen.has(k)){seen.add(k);px.push([X+i,Y+j])}}}ax=f;ay=g}}x+=adv*s}return px}
const path=px=>{const r=[...px].sort((a,b)=>a[1]-b[1]||a[0]-b[0]);let d='';for(let i=0;i<r.length;){let n=1;while(i+n<r.length&&r[i+n][1]==r[i][1]&&r[i+n][0]==r[i][0]+n)n++;d+=`M${r[i][0]} ${r[i][1]}h${n}v1h-${n}z`;i+=n}return d};
function banner(file,W,H,HZ,words,mx,my,sc){
 const g=Array(W*H).fill(C.sky0),P=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)g[y*W+x]=c},R=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i,y+j,c)};
 const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],sky=[C.sky0,C.sky1,C.sky2,C.sky3,C.sky4,C.sky5];
 for(let y=0;y<HZ;y++)for(let x=0;x<W;x++){const v=Math.pow(y/HZ,1.35)*5,i=Math.floor(v);P(x,y,sky[Math.min(5,i+(v-i>(B[(y%4)*4+x%4]+.5)/16?1:0))])}
 for(let y=HZ;y<H;y++)for(let x=0;x<W;x++){const v=(y-HZ)/(H-HZ);P(x,y,v>(B[(y%4)*4+x%4]+.5)/16?C.water2:C.water)}
 for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(x*x+y*y<=74)P(mx+x,my+y,C.cream);R(mx-4,my-3,3,3,'#e6cfae');R(mx+2,my+2,4,2,'#e6cfae');R(mx+1,my-6,2,2,'#e6cfae');
 // Buda hills
 for(let x=0;x<W;x++){const h=Math.round(15*Math.exp(-(((x-W*.13)/(W*.15))**2))+9*Math.exp(-(((x-W*.42)/(W*.13))**2))+3);R(x,HZ-h,1,h,C.hill)}
 // Castle
 const cx=Math.round(W*.13),cy=HZ-17;R(cx-21,cy-6,42,8,C.brass2);R(cx-21,cy-7,42,1,C.brass);R(cx-5,cy-11,10,5,C.brass);for(let i=0;i<5;i++)R(cx-4+i,cy-12-i,8-2*i||1,1,'#5b7a6c');R(cx,cy-19,1,3,C.brass);R(cx-22,cy-9,4,11,C.brass);R(cx+18,cy-9,4,11,C.brass);for(let i=-17;i<=16;i+=4)R(cx+i,cy-3,1,2,C.lamp);
 // Parliament
 const px=Math.round(W*.86),py=HZ;const hw=Math.round(Math.min(34,W*.15));R(px-hw,py-11,hw*2,11,C.brass2);R(px-hw,py-12,hw*2,1,C.brass);
 for(let i=-hw+2;i<hw-1;i+=3){R(px+i,py-8,1,3,C.lamp);R(px+i,py-3,1,1,C.lamp)}for(let i=-hw;i<=hw;i+=6)R(px+i,py-16,1,5,C.brass);
 R(px-6,py-18,13,18,C.brass);for(let i=-4;i<=4;i+=2)R(px+i,py-15,1,4,C.lamp);const dm=[13,13,11,11,9,7,5,3];dm.forEach((w,i)=>R(px-(w>>1),py-19-i,w,1,i%2?'#8a4640':'#9d5245'));R(px,py-33,1,7,C.cream);
 for(const o of[-12,12]){R(px+o-1,py-22,3,22,C.brass);R(px+o,py-29,1,7,C.brass)}
 // Chain Bridge
 const b0=Math.round(W*.28),b1=Math.round(W*.70),t0=Math.round(W*.37),t1=Math.round(W*.61),dy=HZ-4;const lamps=[];
 const cable=(x)=>{const top=dy-19;if(x<t0)return dy-1-(19-1)*((x-b0)/(t0-b0))**1.7;if(x>t1)return dy-1-18*((b1-x)/(b1-t1))**1.7;const m=(t0+t1)/2,k=(x-m)/(t1-m);return top+16-16*k*k};
 for(let x=b0;x<=b1;x++){const y=Math.round(cable(x));P(x,y,C.brass);if(x%4==0)for(let j=y+1;j<dy;j++)P(x,j,C.brass2);if(x%6==0){P(x,y-1,C.lamp);lamps.push(x)}}
 R(b0-4,dy,b1-b0+8,1,C.lamp);R(b0-4,dy+1,b1-b0+8,2,C.brass);
 for(const t of[t0,t1]){R(t-4,dy-22,9,30,C.brass);R(t-5,dy-24,11,2,'#b07e59');R(t-2,dy-14,5,14,C.hill);R(t-1,dy-16,3,2,C.hill);R(t-5,dy+6,11,3,C.brass2)}
 // static reflections
 const ref=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<W*.35;i++)R(rnd()*W,HZ+3+rnd()*(H-HZ-4),3+rnd()*7,1,'#3a2750');
 for(let y=HZ+2;y<H-1;y+=2)for(const[x,w,c]of[[mx,9,'#c9a98f'],[t0,5,'#b9824e'],[t1,5,'#b9824e'],[px,9,'#a86f49'],[cx,7,'#7d5146']]){const l=Math.max(2,w-((y-HZ)>>3)+rnd()*3|0);ref.push([x-(l>>1)+Math.round(rnd()*4-2),y,l,c])}
 const stars=[];while(stars.length<W*.16){const x=rnd()*W|0,y=rnd()*HZ*.62|0;if((x-mx)**2+(y-my)**2>200)stars.push([x,y])}
 let ink=[];words.forEach(([w,x,y])=>ink.push(...write(w,x,y,sc)));
 const N=80,per=Math.ceil(ink.length/N);const halo=new Set(),own=new Set(ink.map(String));for(const[x,y]of ink)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)<4&&!own.has((x+i)+','+(y+j)))halo.add((x+i)+','+(y+j));
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*3}" height="${H*3}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-labelledby="t"><title id="t">Ahmed Jahir, written in light over Budapest at night</title><style>.n{animation:n .12s both}@keyframes n{from{opacity:0}}.g{animation:n 1.6s 3.1s both}.s{animation:s 5s infinite steps(2)}@keyframes s{50%{opacity:.25}}.r{animation:r 3.2s infinite steps(2)}@keyframes r{50%{transform:translateX(1px)}}.b{animation:b 70s linear infinite}@keyframes b{from{transform:translateX(-30px)}to{transform:translateX(${W+10}px)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><image width="${W}" height="${H}" style="image-rendering:pixelated" href="data:image/png;base64,${png(W,H,g)}"/>`;
 stars.forEach(([x,y],i)=>s+=`<path class="s" style="animation-delay:${-(i%9)*.7}s" fill="${i%3?'#a58ba6':C.cream}" d="M${x} ${y}h1v1h-1z"/>`);
 for(let k=0;k<4;k++){const m={};ref.filter((_,i)=>i%4==k).forEach(([x,y,l,c])=>m[c]=(m[c]||'')+`M${x} ${y}h${l}v1h-${l}z`);s+=`<g class="r" style="animation-delay:${-k*.8}s">`+Object.entries(m).map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('')+'</g>'}
 const by=Math.round(HZ+(H-HZ)*.62);s+=`<g class="b"><path fill="${C.dark}" d="M0 ${by}h26v2h-2v2h-21v-2h-3z"/><path fill="${C.brass}" d="M5 ${by-4}h15v4h-15z"/><path fill="${C.lamp}" d="M6 ${by-3}h2v2h-2zM10 ${by-3}h2v2h-2zM14 ${by-3}h2v2h-2zM18 ${by-3}h1v2h-1zM3 ${by+5}h18v1h-18z"/></g>`;
 s+=`<path class="g" fill="#f0a03c" opacity=".26" d="${path([...halo].map(k=>k.split(',').map(Number)))}"/>`;
 for(let i=0;i<N;i++){const p=ink.slice(i*per,i*per+per);if(p.length)s+=`<path class="n" style="animation-delay:${(.4+i*.034).toFixed(2)}s" fill="${C.cream}" d="${path(p)}"/>`}
 fs.writeFileSync(out+file,s+'</svg>')}
if(process.argv[1]?.endsWith('draw.mjs')){
banner('banner.svg',282,122,96,[['Ahmed',37,45],['Jahir',146,45]],262,19,1.18);
banner('banner-phone.svg',150,150,122,[['Ahmed',28,36],['Jahir',30,72]],132,17,1.12);
const btn=(file,label,w,main)=>{const f=main?C.lamp:C.sky1,e=main?C.lamp:'#a07a78',t=main?'#2b1a17':C.ink;fs.writeFileSync(out+file,`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="48" viewBox="0 0 ${w} 48" role="img" aria-label="${label}"><style>${fontCss}</style><g shape-rendering="crispEdges"><path fill="${main?'#a8662c':C.dark}" d="M4 8h${w-8}v4h4v28h-4v4h-${w-8}v-4h-4v-28h4z"/><path fill="${e}" d="M4 0h${w-8}v4h4v32h-4v4h-${w-8}v-4h-4v-32h4z"/><path fill="${f}" d="M4 4h${w-8}v32h-${w-8}z"/></g><text x="${w/2}" y="27" text-anchor="middle" font-size="20" fill="${t}">${label}</text></svg>`)};
btn('button-portfolio.svg','Walk through my portfolio',290,1);btn('button-liftledger.svg','Open Liftledger',190);btn('button-linkedin.svg','LinkedIn',130);
const T=process.env.PORTRAIT_DIR;if(T){const im=(file,src,w,h,k,pad=0)=>fs.writeFileSync(out+file,`<svg xmlns="http://www.w3.org/2000/svg" width="${(w+pad)*k}" height="${h*k}" viewBox="0 0 ${w+pad} ${h}" role="img" aria-label="Pixel art portrait of Jahir by a lake at sunrise"><image width="${w}" height="${h}" style="image-rendering:pixelated" href="data:image/webp;base64,${fs.readFileSync(T+src).toString('base64')}"/></svg>`);im('portrait.svg','/p1.webp',104,104,2,12);im('portrait-wide.svg','/p3.webp',92,92,2,12);im('portrait-phone.svg','/p2.webp',235,115,4)}}

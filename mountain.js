/* ---------- гора: формула. Работает и в игре, и в фоновом потоке ---------- */
const LIB=()=>{
const sin=Math.sin,cos=Math.cos,hyp=Math.hypot,clamp=(x,a,b)=>x<a?a:x>b?b:x,TOP=3000,BH=200,GAP=12,C=.9,JH=22;
/* имя, скала 1, скала 2, верх уступов, небо верх/середина/горизонт, пятна (1 лёд, 2 лава, 3 мокро), порог, частицы, скорость падения, большие вещи, мелочь, свет, ветер */
const BI=[
['Лес','#8d8a80','#6f6a66','#6fae4e','#3f8fd6','#a4d8f0','#e8f3d8',0,1,'#fff7c0',.15,['tree','pine','tree'],['tuft','flower','rock'],1,0],
['Осенний лес','#9c7f68','#74594f','#d99a3c','#5a93c8','#bcd3dc','#ffdca8',0,1,'#e8792f',.9,['autumn','autumn2','pine'],['tuft2','rock','bush2'],1,0],
['Джунгли','#5f7060','#48564f','#3f9a45','#2f9c9c','#93dcc4','#e6f7c4',3,.5,'#c8ffb0',.1,['palm','fern','palm'],['fern','tuft','flower'],.95,0],
['Грибной лес','#7a6aa0','#564a80','#4fb8a0','#6a5cc0','#c0a8e8','#ffd0e8',0,1,'#ffb0f0',-.35,['shroom','shroom2'],['shroomlet','tuft3'],.9,0],
['Каньон','#d9803f','#b2552f','#edb867','#4aa0dc','#bfe0e8','#ffe0a8',0,1,'#ffdc90',.2,['cactus','cactus','arch'],['rock2','dry'],1.1,0],
['Страна сладостей','#f59ac0','#c9739f','#fff0dc','#7fc4f4','#d6ecfb','#ffd6ea',3,.55,'#ffffff',.5,['lolly','cane','lolly2'],['drop','drop2'],1.1,0],
['Туманные скалы','#6f8a8c','#4f686e','#8fbf8a','#7fa0ac','#bccdd0','#dfe8e4',3,.38,'#ffffff',4,['pine','fern'],['tuft','rock'],.85,0],
['Снега','#8b86ac','#625f8c','#f2f9ff','#4a86bd','#a9d6ea','#ffe3c4',1,.5,'#ffffff',1.2,['snowpine','snowpine'],['rockS'],1,1],
['Ледник','#7fa6cc','#5b7fae','#e6f6ff','#3a78b8','#9fd8f4','#e2f6ff',1,.3,'#ffffff',1.6,['icicle','icicle'],['icelet','rockS'],1.05,1],
['Кристальные скалы','#4d3f7c','#352a5c','#6a58a8','#140f36','#3a2a78','#8a5cc8',0,1,'#b890ff',-.2,['crystal','crystal2','crystal3'],['shard','shard2'],1.15,0],
['Грозовые скалы','#566276','#3d4659','#7d8aa0','#1f2a44','#4b5c7c','#93a4bc',3,.45,'#a8c4e8',7,['dead','spire'],['rock'],1.15,2],
['Пепельные поля','#78706e','#544c4c','#a39a94','#5c5458','#9c8c88','#e0b8a0',0,1,'#d8d0cc',.7,['dead','dead'],['rock','ember'],1.2,0],
['Вулкан','#6e5458','#4c3a42','#8a6058','#3a1c28','#8c3c30','#ff9a50',2,.45,'#ff9a4a',-.7,['spireL','dead'],['ember','rockL'],1.4,0],
['Сердце вулкана','#643c3e','#44282c','#963e30','#280c14','#8a2418','#ff6a28',2,.33,'#ffb040',-1.1,['spireL','spireL'],['ember','ember'],1.45,0],
['Облачные острова','#f3e4c4','#d8ba86','#b4e6a4','#4c98ea','#b8e0ff','#fff0c0',0,1,'#fff4b0',-.25,['sakura','cloud','sakura','pillar','cloud'],['puff','flower2','flower','tuft4'],1.2,1]];
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.substr(i,2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const PAL=BI.map(b=>[1,2,3].map(i=>lin(b[i]))),SPOT=[null,lin('#74d3f5'),lin('#ff5a14'),lin('#3f6f74')],WHITE=[1,1,1],HOT=lin('#ffc040');
const biome=y=>clamp(Math.floor(y/BH),0,14);
const ground=(x,z)=>.7*sin(x*.11+1)*sin(z*.13)+.25*sin(x*.4)*sin(z*.37+2);
const Rb=y=>{const h=clamp(y,0,TOP);return 265-150*h/TOP+45*Math.exp(-h/45)};
/* тропа с флажками: вдоль неё скала ровнее и нет опасных пятен, а каждые 12 метров балкон, то левее, то правее */
const trail=y=>Math.PI/2+.36*sin(y*.0021)+.1*sin(y*.0073),wrap=a=>a-6.283185*Math.round(a/6.283185),side=(a,y)=>{const d=clamp((Math.abs(wrap(a-trail(y)))*Rb(y)-4)/6,0,1);return d*d*(3-2*d)};
const oL=(l,a)=>2*sin(21*a+l*2.4)+1.1*sin(40*a-l*1.7);
const surfR=(a,y)=>{const R=Rb(y),k=Math.min(1.5,R/62),q=y/GAP-.5,l=Math.floor(q),t=clamp((q-l-.93)/.07,0,1);return R+k*(3.4*sin(7*a+y*.01)+2.6*sin(16*a+y*.014)+2.2*sin(31*a+y*.021)+1.4*sin(67*a-y*.05+1)+(oL(l,a)*(1-t)+oL(l+1,a)*t)*side(a,y))};
/* сама скала, без балконов */
const rock=(x,y,z,r,a)=>{let f=r-surfR(a,y);if(f<7&&f>-7){const k=clamp(r/40,.45,1);f-=k*(1.7*sin(x*.23+1.4*sin(z*.19))*sin(y*.27+1.2*sin(x*.13))*sin(z*.25+2)+.95*sin(x*.61+z*.3)*sin(y*.72+z*.2)*sin(z*.66-1)+.3*sin(x*1.5+y)*sin(z*1.6-y*.8))}return f};
const SH=[];for(let i=1;i<TOP/GAP;i++){const y=i*GAP,big=i%3===0,R=Rb(y),a=trail(y)+(i%2?1:-1)*(big?7.6:5.6)/R,r=Math.max(surfR(a,y-3),surfR(a,y+3))+1.6;SH[i]={i,y,a,r,x:cos(a)*r,z:sin(a)*r,c:cos(a),s:sin(a),A:big?6.8:4.5,B:big?5.4:4.2,big}}
/* балкон выдвигаем вперёд настолько, чтобы скала не накрывала костёр, сундуки и фрукты */
for(const q of SH)if(q){let hi=0,lo=1e9;for(const u of[-2.3,-1.2,0,1.2,2.3])for(const h of[.2,1,1.9]){const y=q.y+h;let r=Rb(y)+14;for(;r>Rb(y)-14;r-=.15){const x=q.c*r-q.s*u,z=q.s*r+q.c*u;if(rock(x,y,z,hyp(x,z),Math.atan2(z,x))<.1)break}if(r>hi)hi=r;if(r<lo)lo=r}q.r=hi+1.25;q.x=q.c*q.r;q.z=q.s*q.r}
/* пять секретных проходов: вход в стороне от тропы, пещера, шахта вверх на 60 метров и выход */
const LIFT=60,SEC=[500,1000,1500,2000,2500].map((y,n)=>{const a=trail(y)+(n%2?-1:1)*25/Rb(y),c=cos(a),s=sin(a),r=surfR(a,y+1),r2=surfR(a,y+LIFT+1);return{n,y,a,c,s,r,r2,ax:Math.min(r,r2)-28}});
const ball3=(u,v,w,r)=>hyp(u,v,w)-r;
const hollow=(x,y,z)=>{for(const q of SEC){if(y<q.y-8||y>q.y+LIFT+12)continue;const v=x*q.c+z*q.s,u=-x*q.s+z*q.c;if(Math.abs(u)>16||v<q.ax-14)continue;const t1=ball3(u+.8*sin(v*.35),y-q.y-1.5,v-clamp(v,q.ax+4,q.r+9),2.1),room=(hyp(u/7.5,(y-q.y-2.5)/7,(v-q.ax-4)/8)-1)*7,sh=ball3(u,y-clamp(y,q.y+2,q.y+LIFT+1.5),v-q.ax,2.7),t2=Math.max(ball3(u,y-q.y-LIFT-1.5,v-clamp(v,q.ax,q.r2+9),2.1),q.y+LIFT-y);const hall=Math.max(Math.abs(u)-4.3,Math.abs(y-q.y-2.2)-2.7,q.r-5.3-v,v-q.r-9);return Math.min(Math.max(Math.min(t1,room,sh,hall),q.y-y),t2)}return 99};
/* открытая дверь в кристальную пещеру: 1900 м, справа от тропы. v – наружу из скалы, u – вбок */
const CRY={x:54.5,y:1900,z:167.4,c:0,s:0};{const a=trail(CRY.y)-24/Rb(CRY.y)+1.0472;CRY.c=cos(a);CRY.s=sin(a)}
const nearC=(x,y,z,r=12)=>Math.abs(y-CRY.y)<r&&hyp(x-CRY.x,z-CRY.z)<r,hollowC=(x,y,z)=>{const q=CRY,v=(x-q.x)*q.c+(z-q.z)*q.s,u=Math.abs(-(x-q.x)*q.s+(z-q.z)*q.c),h=y-q.y;return Math.max(Math.min(Math.max(u-4.1,h-4.6,-5-v,v-9),Math.max(u-2.5,h-4.1,-7.6-v,v-9)),-h)};
/* вершина: круглый холм под храмом, кольцо воды вокруг него и четыре реки к краям */
const RA=trail(TOP),river=(x,z)=>{const r=hyp(x,z),a=Math.atan2(z,x)-RA-.7854;let d=99;if(r>15)for(let k=0;k<4;k++)d=Math.min(d,Math.abs(wrap(a-k*1.5708-.16*sin(r*.09+k*2)*clamp((r-18)/20,0,1)))*r);d=Math.min(d,Math.abs(r-17));return clamp(1.6-d/2.4,0,1)};
const topH=(x,z)=>{const r=hyp(x,z),h=clamp((13-r)/3.5,0,1),q=river(x,z);return TOP+1.3*h*h*(3-2*h)-1.7*q*q*(3-2*q)};
const field=(x,y,z)=>{const g=y-ground(x,z);if(g>9&&y>TOP+8)return Math.max(y-TOP,hyp(x,z)-Rb(TOP)-7);const r=hyp(x,z),a=Math.atan2(z,x);let f=rock(x,y,z,r,a);
 
 f=Math.max(f,y>TOP-4?y-topH(x,z):y-TOP);const n=Math.round(y/GAP);for(let i=n-1;i<=n+1;i++){const s=SH[i];if(!s)continue;const dx=x-s.x,dz=z-s.z;if(dx*dx+dz*dz>160)continue;const v=dx*s.c+dz*s.s,u=-dx*s.s+dz*s.c;const q=(hyp(u/s.A,(v>0?v:0)/s.B,(y-s.y)/3.4)-1)*3.2,w=Math.max(q,y-s.y-.07*sin(x*1.3)*sin(z*1.1)),h=clamp(.5+.5*(f-w)/.7,0,1);f=f+(w-f)*h-.7*h*(1-h)*(y<s.y-.3?1:0)}
 if(y>490&&y<2575){const m=y%500;if(m>490||m<76)for(const q of SEC)for(const k of[0,1]){const t=q.y+k*LIFT,rr=k?q.r2:q.r;if(Math.abs(y-t)>6)continue;const v=x*q.c+z*q.s-rr-1.2,u=-x*q.s+z*q.c;if(v*v+u*u<90&&x*q.c+z*q.s>0)f=Math.min(f,Math.max((hyp(u/(k?3.4:5.4),v/3.8,(y-t)/2.8)-1)*2.8,y-t))}if(m>490||m<76)f=Math.max(f,-hollow(x,y,z))}
 if(nearC(x,y,z)){const q=CRY,v=(x-q.x)*q.c+(z-q.z)*q.s-.8,u=-(x-q.x)*q.s+(z-q.z)*q.c;f=Math.max(Math.min(f,Math.max((hyp(u/5.4,v/3.8,(y-q.y)/2.8)-1)*2.8,y-q.y)),-hollowC(x,y,z))}
 if(g>12)return Math.min(f,g);const h=clamp(.5+.5*(g-f)/1.4,0,1);return g+(f-g)*h-1.4*h*(1-h)};
/* опасные пятна на скале */
const spot=(x,y,z)=>{const b=BI[biome(y)];if(!b[7]||nearC(x,y,z,9)||(y%500<76&&y>490&&y<2575&&hollow(x,y,z)<3)||side(Math.atan2(z,x),y)<.02)return 0;for(let n=Math.round(y/GAP),i=n-1;i<=n+1;i++){const s=SH[i];if(s&&hyp(x-s.x,y-s.y,z-s.z)<4.6)return 0}return sin(x*.31+y*.2)*sin(z*.29+1.5)*sin(y*.23+x*.1)>b[8]+.045?b[7]:0};
const tint=(x,y,z,ny,out,o,sp)=>{const yy=y+5*sin(x*.09)+4*sin(z*.11+1),p=PAL[biome(yy)],q=sin(x*3.1+y*5.3+z*4.7);let c,d,t;if(ny>.6){c=p[2];d=p[0];t=.06+.06*q}else if(sp){c=SPOT[sp];d=sp===2?HOT:sp===1?WHITE:p[1];t=sp===3?.25:.18+.18*q}else{c=p[0];d=p[1];t=clamp(.42+.4*sin(y*.55+sin(x*.2+z*.2)*2)+.16*q-ny*.4,0,1)}if(y>TOP-2.4&&ny>.4&&river(x,z)>.45){c=BED;d=BED;t=0}const m=y%500,cave=(m>492||m<74)&&y>490&&y<2575&&hollow(x,y,z)<.7&&SEC.some(q=>Math.abs(y-q.y-32)<44&&x*q.c+z*q.s<q.r-1.5)||nearC(x,y,z,9)&&hollowC(x,y,z)<.7&&(x-CRY.x)*CRY.c+(z-CRY.z)*CRY.s<-1?.62:0;for(let i=0;i<3;i++){const v=c[i]+(d[i]-c[i])*t;out[o+i]=v+(CAVE[i]-v)*cave}};
const CAVE=lin('#5a3f9c'),BED=lin('#7fd0e6');
const hash=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return((n^n>>>16)>>>0)/4294967296};
/* кусок горы: слой по высоте c и сектор по кругу s */
const SN=16,sect=(x,z)=>Math.min(SN-1,Math.floor((Math.atan2(z,x)/6.283186+.5)*SN));
const gen=(c,s0)=>{const j0=c*JH-(c?0:5),nj=JH+2+(c?0:5),yb=j0*C,ro=c?Rb(yb)+20:Rb(0)+24,ri=(c+2)*JH*C>TOP-6?0:Math.max(0,Rb(yb+nj*C)-(SEC.some(q=>yb<q.y+LIFT+12&&yb+nj*C>q.y-8&&Math.abs(q.a-s0/SN*6.283186+3.141593-.196)<.5)?48:26)),a0=(s0/SN-.5)*6.283186,bx=[1e9,-1e9,1e9,-1e9];for(let q=0;q<=8;q++)for(const r of[ri,ro]){const a=a0+q/8*6.283186/SN,x=cos(a)*r,z=sin(a)*r;bx[0]=Math.min(bx[0],x);bx[1]=Math.max(bx[1],x);bx[2]=Math.min(bx[2],z);bx[3]=Math.max(bx[3],z)}
 const ia=Math.floor(bx[0]/C)-3,ka=Math.floor(bx[2]/C)-3,mx=Math.ceil((bx[1]/C+3-ia)/4),mz=Math.ceil((bx[3]/C+3-ka)/4),nx=mx*4+1,nz=mz*4+1,NN=nx*nz,F=new Float32Array(NN*nj),Y=j=>(j0-1+j)*C,X=i=>(i+ia)*C,Z=k=>(k+ka)*C,P=[],tri=[],live=[];
 const mj=Math.ceil((nj-1)/4),cx=mx+1,co=new Float32Array(cx*(mz+1)*(mj+1));for(let k=0;k<=mz;k++)for(let j=0;j<=mj;j++)for(let i=0;i<=mx;i++)co[i+cx*(k+(mz+1)*j)]=field(X(i*4),Y(j*4),Z(k*4));
 const mid=(s0+.5)/SN*6.283186-3.141593,near=(x,z)=>{const r=hyp(x,z),a=Math.atan2(z,x)-mid;return r<9||Math.abs(a-6.283186*Math.round(a/6.283186))*r<3.141593/SN*r+7};
 F.fill(NaN);for(let j=0;j<mj;j++)for(let k=0;k<mz;k++)for(let i=0;i<mx;i++){let lo=1e9,hi=-1e9;for(let q=0;q<8;q++){const v=co[i+(q&1)+cx*(k+(q>>1&1)+(mz+1)*(j+(q>>2)))];if(v<lo)lo=v;if(v>hi)hi=v}if(lo>6.5||hi<-6.5||!near(X(i*4+2),Z(k*4+2))||!c&&hyp(X(i*4+2),Z(k*4+2))>ro)continue;live.push(i,j,k);for(let y=j*4;y<=Math.min(j*4+4,nj-1);y++)for(let z=k*4;z<=k*4+4;z++)for(let x=i*4;x<=i*4+4;x++){const w=x+nx*z+NN*y;if(F[w]!==F[w])F[w]=field(X(x),Y(y),Z(z))}}
 const vid=new Int32Array(NN*nj).fill(-1),e=new Float32Array(8),each=fn=>{for(let b=0;b<live.length;b+=3)for(let y=live[b+1]*4;y<Math.min(live[b+1]*4+4,nj-1);y++)for(let z=live[b+2]*4;z<live[b+2]*4+4;z++)for(let x=live[b]*4;x<live[b]*4+4;x++)fn(x,y,z,x+nx*z+NN*y)},n=nx;
 each((x,y,z,w)=>{let s=0;for(let q=0;q<8;q++){e[q]=F[w+(q&1)+(q>>1&1)*NN+(q>>2)*n];if(e[q]<0)s++}if(!s||s===8)return;let a=0,b=0,d=0,t=0;for(let q=0;q<8;q++)for(const g of[1,2,4])if(!(q&g)){const r=q|g;if(e[q]<0!==e[r]<0){const h=e[q]/(e[q]-e[r]);a+=(q&1)+(g===1?h:0);b+=(q>>1&1)+(g===2?h:0);d+=(q>>2)+(g===4?h:0);t++}}vid[w]=P.length/3;P.push(X(x)+a/t*C,Y(y)+b/t*C,Z(z)+d/t*C)});
 const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?tri.push(a,c,b,a,d,c):tri.push(a,b,c,a,c,d)};
 each((x,y,z,w)=>{if(!y||!x||!z||sect(X(x),Z(z))!==s0)return;const s=F[w]<0;if(s!==F[w+1]<0)quad(vid[w],vid[w-NN],vid[w-NN-n],vid[w-n],!s);if(s!==F[w+NN]<0)quad(vid[w],vid[w-n],vid[w-n-1],vid[w-1],!s);if(s!==F[w+n]<0)quad(vid[w],vid[w-1],vid[w-1-NN],vid[w-NN],!s)});
 const N=tri.length,pos=new Float32Array(N*3),flat=new Float32Array(N*3),soft=new Float32Array(N*3),uv=new Float32Array(N*2),col=new Float32Array(N*3),acc=new Float32Array(P.length),props=[];
 for(let i=0;i<N;i+=3){const a=tri[i]*3,b=tri[i+1]*3,d=tri[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const area=hyp(nx,ny,nz)||1e-9;for(const q of[a,b,d]){acc[q]+=nx;acc[q+1]+=ny;acc[q+2]+=nz}nx/=area;ny/=area;nz/=area;const x=(P[a]+P[b]+P[d])/3,y=(P[a+1]+P[b+1]+P[d+1])/3,z=(P[a+2]+P[b+2]+P[d+2])/3,o=i*3;tint(x,y,z,ny,col,o,ny>.6?0:spot(x,y,z));for(let q=1;q<3;q++)for(let r=0;r<3;r++)col[o+q*3+r]=col[o+r];
  [a,b,d].forEach((q,k)=>{const w=o+k*3;pos[w]=P[q];pos[w+1]=P[q+1];pos[w+2]=P[q+2];flat[w]=nx;flat[w+1]=ny;flat[w+2]=nz;const A=Math.abs(nx),B=Math.abs(ny),D=Math.abs(nz),t=(i+k)*2;uv[t]=(B>A&&B>D?P[q]:A>D?P[q+2]:P[q])*.16;uv[t+1]=(B>A&&B>D?P[q+2]:P[q+1])*.16});
  if(ny>.82){const h=hash(Math.round(x*50)*7919^Math.round(z*50)*104729^Math.round(y*50)),plain=y<3&&hyp(x,z)>314,up=y>TOP-3,bd=plain?.0035:up?.0042:.013,sd=plain?.035:up?.03:.09;if(h<bd+sd){let ok=!(y>TOP-3&&(river(x,z)>0||hyp(x,z)<24))&&!(plain&&z>0&&Math.abs(x)<7);if(h<bd)for(const s of[SH[Math.round(y/GAP)]])if(s&&hyp(s.x-x,s.z-z)<(s.big?4:2.6))ok=false;if(h<bd&&!plain&&field(x,y+2.5,z)<1.3||y>490&&y<2575&&y%500<76&&hollow(x,y,z)<1.2||nearC(x,y,z,8))ok=false;if(ok){const B=BI[biome(y+5*sin(x*.09)+4*sin(z*.11+1))],l=h<bd?B[11]:B[12],r=hash(i*31+c*977+s0*131);props.push(l[Math.floor(r*l.length)],x,y,z,hash(i*17+c+s0*71)*6.283,.75+.5*hash(i*13+c*5))}}}}
 for(let i=0;i<N;i++){const q=tri[i]*3,l=hyp(acc[q],acc[q+1],acc[q+2])||1;soft[i*3]=acc[q]/l;soft[i*3+1]=acc[q+1]/l;soft[i*3+2]=acc[q+2]/l}
 if(!c)for(let i=0;i<420;i++){const u=i*7+s0*9973,a=a0+hash(u+1)*6.283186/SN,r=332+hash(u+2)*100,x=cos(a)*r,z=sin(a)*r;if(z>0&&Math.abs(x)<8)continue;const l=i<80?BI[0][11]:BI[0][12];props.push(l[Math.floor(hash(u+3)*l.length)],x,ground(x,z),z,hash(u+4)*6.283,.8+.7*hash(u+5))}
 return{c,s0,pos,flat,soft,uv,col,props}};
return{RA,river,topH,SEC,CRY,LIFT,hollow,SN,sect,TOP,BH,GAP,C,JH,BI,lin,biome,ground,Rb,surfR,trail,SH,field,spot,tint,gen,hash}};

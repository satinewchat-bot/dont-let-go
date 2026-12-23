/* Восемь героев-стихий: сетки, лица, руки */
const HEROES=(T,V,scene,st)=>{
const EL={
fire:['Огонь','Флэйм!','Огненный шар: топит лёд, зажигает костёр и греет команду.','#ff7a1a','#5a1f1a','#d9573a'],
water:['Вода','Уотер!','Струя воды: тушит огонь, остужает лаву и поднимает друга на волне.','#4aa8ff','#0f3a66','#5cb8d6'],
earth:['Земля','Стоун!','Каменные зацепы: вырастают на гладкой стене и держат дольше всех.','#a07a4a','#43352a','#a8b06a'],
air:['Воздух','Винд!','Порыв ветра: подбрасывает тебя или друга к дальнему зацепу.','#e6fbff','#4f93b8','#cdeef2'],
ice:['Лёд','Фриз!','Заморозка: друг во льду не сорвётся, а вода станет ступенькой.','#9fe8ff','#245b80','#b8dcf0'],
bolt:['Молния','Тандер!','Разряд: мгновенный рывок вверх и несколько секунд без усталости.','#ffe14a','#2d2a55','#6a5aa8'],
light:['Свет','Лайт!','Вспышка: показывает зацепы в темноте и ослепляет Стража.','#fff0a0','#a86a1c','#f3c465'],
dark:['Тьма','Шэдоу!','Тень: прячет команду от Стража и переносит к соседнему выступу.','#9a5cff','#6a4f9c','#d5a9cf'],
life:['Жизнь','Лайф хил!','Цветок жизни: лечит себя и товарищей рядом.','#ff6fa5','#7a2f52','#f4c0d4']};
const mats={},KIND={cube:{transparent:true,opacity:.72,roughness:.08},beam:{transparent:true,opacity:.28,depthWrite:false,emissive:'#ffdf80',emissiveIntensity:.8},wet:{transparent:true,opacity:.8,roughness:.12},ice:{transparent:true,opacity:.86,roughness:.1,flatShading:true},flat:{flatShading:true,roughness:.95},mist:{transparent:true,opacity:.62,roughness:1}};
let ink=null;const INK={'#ffffff':'#2b2b34','#bfe6f2':'#0e0e14','#e4f6fa':'#09090d','#f7fdff':'#17171e','#2b5876':'#ffffff','#9fd8ea':'#3d3d4a'};
const mat=(c,k)=>mats[(c=ink?.[c]||c)+k]??=k===true?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide,...(KIND[k]||{})});
const SPH=new T.SphereGeometry(1,40,28);
const add=(p,g,c,pos=[0,0,0],sc=[1,1,1],rot=[0,0,0],glow)=>{const m=new T.Mesh(g,mat(c,glow));m.position.set(...pos);m.scale.set(...sc);m.rotation.set(...rot);m.castShadow=glow!==true&&glow!=='mist';m.receiveShadow=!glow;p.add(m);return m};
const ball=(p,c,pos,sc,rot,glow)=>add(p,SPH,c,pos,typeof sc==='number'?[sc,sc,sc]:sc,rot,glow);
/* tube whose thickness runs from a to b */
const limb=(p,c,pts,a,b=a,kd)=>{const cu=new T.CatmullRomCurve3(pts.map(q=>V(...q))),n=40,k=14,g=new T.TubeGeometry(cu,n,1,k),pa=g.attributes.position,q=V(0,0,0);
 for(let i=0;i<=n;i++){const o=cu.getPointAt(i/n),r=a+(b-a)*i/n;for(let j=0;j<=k;j++){const x=i*(k+1)+j;q.fromBufferAttribute(pa,x).sub(o).multiplyScalar(r).add(o);pa.setXYZ(x,q.x,q.y,q.z)}}
 add(p,g,c,[0,0,0],[1,1,1],[0,0,0],kd);if(kd!==true||b>.03){ball(p,c,pts[0],a,[0,0,0],kd);ball(p,c,pts.at(-1),b,[0,0,0],kd)}};
const lathe=(p,c,prof,kd)=>add(p,new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(Math.max(r,0),y)),56),c,[0,0,0],[1,1,1],[0,0,0],kd);
const smooth=(pts,n=40)=>new T.CatmullRomCurve3(pts.map(([r,y])=>V(r,y,0))).getPoints(n).map(v=>[v.x,v.y]);
const rbox=(p,c,w,h,d,r,pos)=>{const s=new T.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);const g=new T.ExtrudeGeometry(s,{depth:d-.2,bevelSize:.1,bevelThickness:.1,bevelSegments:5,curveSegments:12});g.translate(0,0,-d/2+.1);return add(p,g,c,pos)};
const starG=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.45:1,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false})})();
/* one arm: a group hanging from the shoulder */
const arm=(p,side,at,c,ra,rb,hand,kd)=>{const g=new T.Group();g.position.set(side*at[0],at[1],at[2]);p.add(g);const e=side<0?[-.66,.34,.36]:[.62,.6,.14];if(c)limb(g,c,[[0,0,0],side<0?[-.38,-.08,.14]:[.42,0,.06],e],ra,rb,kd);const h=new T.Group();h.position.set(...e);g.add(h);hand(h,side);return g};
const wand=(h,c,tipc)=>{const g=new T.Group();g.rotation.set(.35,0,.35);h.add(g);add(g,new T.CylinderGeometry(.035,.055,1.1,12),c,[0,.5,0]);const tip=new T.Object3D();tip.position.y=1.12;g.add(tip);ball(tip,tipc,[0,0,0],.11,[0,0,0],true);return tip};
const oval=(p,c,x,y,z,w,h,tilt=0,glow=true)=>{for(const q of[-1,1])ball(p,c,[q*x,y,z],[w,h,.05],[0,q*x*.6,q*tilt],glow)};
const grin=(p,c,y,z,w=.17,h=.15,glow)=>add(p,new T.SphereGeometry(1,28,14,0,Math.PI*2,Math.PI/2,Math.PI/2),c,[0,y,z],[w,h,.05],[0,0,0],glow);
const rockG=(r,seed,sx=1,sy=1,sz=1)=>{const g=new T.IcosahedronGeometry(r,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),n=1+.09*Math.sin(x*5+seed)*Math.sin(y*6+seed*2)+.06*Math.sin(z*7-seed);a.setXYZ(i,x*n*sx,y*n*sy,z*n*sz)}g.computeVertexNormals();return g};
let anim={},anims=[],spell=0;
const MAKE={
fire(g){const f=(c,k,z,kd)=>{const ge=new T.LatheGeometry(smooth([[.02,.45],[.62,.55],[.86,1.05],[.7,1.65],[.36,2.2],[.16,2.65],[.01,3.05]],60).map(q=>new T.Vector2(Math.max(0,q[0]),q[1])),56),a=ge.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),t=Math.max(0,(y-1.4)/1.6),an=Math.atan2(a.getX(i),a.getZ(i)),lick=1+.12*Math.sin(an*5+y*3)*Math.min(1,Math.max(0,y-1));a.setXYZ(i,a.getX(i)*lick+.32*Math.sin(t*2.6)*t,y,a.getZ(i)*lick)}ge.computeVertexNormals();return add(g,ge,c,[0,(1-k)*.6,z],[k,k,k],[0,0,0],kd)};
 f('#f2541b',1,0);const core=f('#ffb52e',.72,.33);core.castShadow=false;const co2=f('#ffe88a',.44,.62);co2.castShadow=false;co2.position.y=.36;
 for(const[x,y,q]of[[-.72,1.5,.5],[.74,1.35,-.55]]){const k=lathe(g,'#ff8a1f',smooth([[.02,0],[.2,.12],[.2,.35],[.08,.7],[.01,.9]]));k.position.set(x,y,0);k.rotation.z=q}
 oval(g,'#3a120c',.3,1.62,.86,.1,.15,.15);grin(g,'#3a120c',1.36,.93,.17,.15,true);
 for(const q of[-1,1])add(g,rockG(.24,q),'#3b3236',[q*.34,.2,.1],[1,.8,1.3],[0,0,0],'flat');
 const pl=new T.PointLight('#ff8a3a',5,5);pl.position.set(0,1.4,1.6);g.add(pl);
 return{at:[.7,1.25,.1],arm:['#f2541b',.14,.1],hand:h=>add(h,rockG(.21,2),'#3b3236',[0,.03,0],[1,1,1],[0,0,0],'flat'),hat:[2.05,.58,.02],bag:-.02,tick:t=>{const k=1+Math.sin(t*9)*.015;g.scale.set(g.userData.k*(2-k),g.userData.k*k,g.userData.k*(2-k));core.rotation.y=Math.sin(t*3)*.2}}},
water(g){lathe(g,'#2f8fe8',smooth([[.02,.45],[.66,.48],[.93,.95],[.86,1.5],[.52,2.1],[.22,2.55],[.02,2.9]],60),'wet');ball(g,'#8fd4ff',[-.4,1.75,.5],[.1,.24,.06],[0,-.5,-.45],true);
 const bu=[];for(let i=0;i<9;i++)bu.push(ball(g,'#d8f3ff',[Math.sin(i*2.4)*.45,.6+i*.16,Math.cos(i*2.4)*.35],.05+i%3*.025,[0,0,0],true));
 for(const q of[-1,1]){limb(g,'#2f8fe8',[[q*.36,.55,.02],[q*.38,.15,.05]],.17,.15,'wet');ball(g,'#6cc3ff',[q*.4,.08,.17],[.24,.15,.34],[0,0,0],'wet')}
 oval(g,'#08213f',.34,1.42,.88,.11,.16);oval(g,'#fff',.31,1.48,.94,.035,.045);grin(g,'#08213f',1.17,.98,.15,.13,true);
 return{at:[.85,1.15,.1],arm:['#2f8fe8',.14,.12,'wet'],hand:h=>ball(h,'#2f8fe8',[0,.03,0],.21,[0,0,0],'wet'),hat:[1.98,.6,0],bag:-.1,tick:t=>bu.forEach((b,i)=>b.position.y=.5+(i*.21+t*.35)%1.7)}},
earth(g){const R=(c,r,seed,x,y,z,sx=1,sy=1,sz=1,p=g)=>add(p,rockG(r,seed,sx,sy,sz),c,[x,y,z],[1,1,1],[0,0,0],'flat');
 R('#7a5a3e',.66,3,0,.95,0,1.12,.7,.95);R('#94714e',.84,1,0,1.45,0,1.1,.78,.88);R('#b08c62',.6,4,0,2.2,.05,1.14,.84,.95);
 for(const[y,r]of[[1.88,.6]])add(g,new T.TorusGeometry(r,.075,7,16),'#5f4530',[0,y,0],[1,.82,1],[Math.PI/2,0,0],'flat');
 for(const q of[-1,1]){R('#94714e',.21,q*2,q*.36,.58,.02,1.25,1.1,1.2);R('#7a5a3e',.31,q*3,q*.4,.2,.09,1,.8,1.35);ball(g,'#6fa83a',[q*.4,.4,.12],[.2,.06,.22])}
 for(const[x,y,z]of[[-.62,1.66,.4],[.5,1.0,.55],[.72,1.6,.22]])ball(g,'#6fa83a',[x,y,z],[.19,.11,.13]);
 /* head: meadow, sprout, mushrooms, face */
 const h=new T.Group();g.add(h);ball(h,'#6fa83a',[0,2.52,0],[.66,.27,.58]);for(let i=0;i<8;i++){const a=i*.785;ball(h,'#5c9130',[Math.sin(a)*.56,2.42-(i%2)*.07,Math.cos(a)*.48],[.13,.15,.11])}
 for(let i=0;i<22;i++){const a=i*2.4,q=.08+.018*i;add(h,new T.ConeGeometry(.035,.2+i%3*.05,5),i%2?'#8ccc4a':'#5f9a32',[Math.sin(a)*q,2.83-q*.2,Math.cos(a)*q*.85],[1,1,1],[Math.cos(a)*.35,0,-Math.sin(a)*.35])}
 const sp=new T.Group();sp.position.set(-.05,2.76,0);h.add(sp);limb(sp,'#4f8a2c',[[0,0,0],[.05,.2,0],[0,.42,0]],.032,.026);for(const q of[-1,1])ball(sp,q<0?'#83bf47':'#9bd65a',[q*.14,.47,0],[.16,.045,.085],[0,0,q*.45]);
 oval(h,'#fff4dc',.23,2.24,.6,.115,.13);oval(h,'#2a1c12',.225,2.23,.645,.062,.078);oval(h,'#fff',.205,2.27,.69,.022,.028);
 for(const q of[-1,1])add(h,new T.BoxGeometry(.24,.065,.1),'#6b4d34',[q*.23,2.4,.61],[1,1,1],[0,0,-q*.12],'flat');grin(h,'#3a2012',2.03,.62,.14,.095,true);for(const q of[-1,1])ball(h,'#e59a72',[q*.42,2.08,.52],[.07,.045,.03],[0,q*.7,0],true);
 return{at:[.8,1.4,.1],arm:['#94714e',.12,.1,'flat'],hand:k=>{const m=rbox(k,'#b08c62',.36,.36,.36,.1,[0,.03,0]);m.material=mat('#b08c62','flat')},
 hat:[2.55,.54,0],bag:-.1,tick:t=>{h.rotation.z=Math.sin(t*1.2)*.03;sp.rotation.z=Math.sin(t*2.2)*.18;}}},
air(g){const rings=[];for(let i=0;i<9;i++){const q=.16+i*.085,m=add(g,new T.TorusGeometry(q,.075+i*.009,10,40,Math.PI*1.72),i%2?'#ffffff':'#bfe6f2',[Math.sin(i*.8)*.09,.18+i*.17,0],[1,1,1.1],[Math.PI/2,0,i*1.1],'mist');rings.push(m)}
 lathe(g,'#e4f6fa',smooth([[.02,.1],[.14,.15],[.42,.8],[.76,1.6],[.02,1.75]]),'mist');
 for(const[x,y,z,q]of[[0,2.02,0,.62],[-.55,1.9,.05,.42],[.56,1.88,.05,.44],[-.28,2.38,-.05,.42],[.3,2.36,-.05,.45],[0,1.82,.32,.42]])ball(g,'#f7fdff',[x,y,z],q);
 oval(g,'#2b5876',.25,2.04,.66,.085,.14);for(const q of[-1,1])ball(g,'#9fd8ea',[q*.48,1.86,.52],[.13,.08,.05],[0,q*.6,0]);add(g,new T.TorusGeometry(.09,.032,10,28),'#2b5876',[0,1.8,.75],[1,1,1],[0,0,0],true);
 return{at:[.75,1.5,.1],arm:[null],hand:h=>{ball(h,'#f7fdff',[0,0,0],.23);ball(h,'#f7fdff',[-.17,-.07,0],.15);ball(h,'#f7fdff',[.16,-.05,.03],.14)},hat:[2.55,.6,-.02],bag:.05,tick:t=>rings.forEach((m,i)=>m.rotation.z=i*1.1-t*(3.4-i*.2))}},
ice(g){const cu=(w,c,r,kd)=>{const m=rbox(g,c,w,w,w,r,[0,1.12,0]);m.material=mat(c,kd);m.position.y=1.24;m.rotation.set(0,0,.05);return m};
 const inn=cu(.86,'#e9fbff',.12,'mist');inn.position.y=1.28;cu(1.55,'#8fdcf7',.16,'cube');
 for(const[x,y,w,h,z]of[[-.5,1.62,.09,.34,-.5],[-.36,1.66,.06,.2,-.5]])add(g,new T.CapsuleGeometry(w/2,h,6,10),'#ffffff',[x,y,.81],[1,1,.3],[0,0,z],true);
 for(const[pts]of[[[[.3,.62,.8],[.42,.74,.8],[.38,.86,.8],[.56,.98,.8]]],[[[.42,.74,.8],[.58,.7,.8]]]])limb(g,'#ffffff',pts,.018,.01,true);
 for(let i=0;i<9;i++)ball(g,'#ffffff',[Math.sin(i*2.1)*.42,.7+i*.1,Math.cos(i*1.7)*.35],.035+i%3*.015,[0,0,0],true);
 for(const[x,z,q]of[[-.45,-.2,.4],[.05,.15,.46],[.5,-.1,.36]])ball(g,'#ffffff',[x,1.93,z],[q,.13,q*.9]);
 oval(g,'#123f5e',.27,1.22,.84,.1,.13);oval(g,'#fff',.24,1.27,.88,.03,.04);grin(g,'#123f5e',.97,.84,.14,.11,true);for(const q of[-1,1])ball(g,'#ffb3c8',[q*.5,1.02,.82],[.11,.065,.03],[0,0,0],true);
 g.children.slice(2).forEach(o=>o.position.y+=.12);
 for(const q of[-1,1]){const m=rbox(g,'#74c8ee',.38,.3,.5,.1,[q*.38,.14,.1]);m.material=mat('#74c8ee','cube')}
 return{at:[.8,1.2,.1],arm:['#a5e6fb',.12,.1,'ice'],hand:h=>{const m=rbox(h,'#c4f1ff',.36,.36,.36,.1,[0,.03,0]);m.material=mat('#c4f1ff','cube')},hat:[2.08,.72,0],bag:-.2}},
bolt(g){const sh=new T.Shape();[[-.1,3.05],[.72,3.05],[.34,2.2],[.86,2.2],[-.22,.2],[.02,1.35],[-.62,1.35]].forEach((q,i)=>sh[i?'lineTo':'moveTo'](...q));const ge=new T.ExtrudeGeometry(sh,{depth:.42,bevelSize:.09,bevelThickness:.09,bevelSegments:3});ge.translate(0,0,-.21);add(g,ge,'#ffd21f');const g2=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});const m=add(g,g2,'#fff3a0',[.04,.38,.31],[.8,.8,1],[0,0,0],true);
 oval(g,'#2d2a55',.2,2.0,.36,.085,.14,-.2);for(const q of[-1,1])add(g,new T.BoxGeometry(.24,.06,.05),'#2d2a55',[q*.2,2.2,.37],[1,1,1],[0,0,q*.35]);grin(g,'#2d2a55',1.76,.36,.17,.12,true);
 const sp=[];for(let i=0;i<5;i++){const w=new T.Group();g.add(w);limb(w,'#fff6b0',[[0,0,0],[.12,.14,0],[.02,.2,0],[.16,.36,0]],.03,.01,true);w.position.set(Math.sin(i*1.26)*1.05,1.1+i*.4,Math.cos(i*1.26)*.5);sp.push(w)}
 return{at:[.42,1.6,.1],arm:['#ffd21f',.09,.07],hand:h=>add(h,new T.OctahedronGeometry(.22),'#ffb300',[0,.03,0],[1,1,1],[0,0,0],'flat'),hat:[2.98,.44,0],hatx:.3,bag:.24,tick:t=>{sp.forEach((w,i)=>w.visible=Math.sin(t*7+i*2.1)>.1);g.position.x=g.userData.x+(Math.sin(t*2.2)>.93?Math.sin(t*70)*.03:0)}}},
light(g){const tilt=new T.Group();tilt.rotation.z=-.16;tilt.position.x=-.12;g.add(tilt);
 const cone=(a,b,h,c,kd)=>{const m=add(tilt,new T.CylinderGeometry(a,b,h,44,1,true),c,[0,h/2+.32,0],[1,1,.8],[0,0,0],kd);m.castShadow=false;return m};
 cone(.42,1.02,3.1,'#ffe9a0','beam');cone(.3,.76,3,'#fff0b8','beam');
 lathe(tilt,'#ffd75a',smooth([[.02,.4],[.46,.42],[.52,.7],[.44,1.5],[.32,2.3],[.2,2.85],[.02,3.05]],60));
 const co=lathe(tilt,'#fff6d0',smooth([[.02,.5],[.3,.55],[.34,.8],[.27,1.6],[.19,2.4],[.02,2.95]],60),true);co.position.z=.24;co.scale.z=.95;
 const star=new T.Group();star.position.set(0,3.12,.05);tilt.add(star);for(let i=0;i<4;i++)add(star,new T.OctahedronGeometry(1),'#ffffff',[0,0,0],i%2?[.05,.24,.05]:[.07,.42,.07],[0,0,i*Math.PI/4],true);
 oval(tilt,'#5a3205',.18,1.72,.53,.08,.13);oval(tilt,'#fff',.16,1.77,.58,.026,.036);grin(tilt,'#5a3205',1.48,.56,.13,.12,true);for(const q of[-1,1])ball(tilt,'#ffab66',[q*.31,1.52,.45],[.08,.055,.04],[0,q*.7,0],true);
 for(const q of[-1,1]){limb(g,'#ffc940',[[q*.2-.05,.55,0],[q*.24-.05,.16,.03]],.1);ball(g,'#fff6d0',[q*.26-.05,.07,.11],[.17,.12,.26])}
 const mo=[];for(let i=0;i<14;i++)mo.push(ball(tilt,'#fffbe0',[0,0,0],.03,[0,0,0],true));
 const pl=new T.PointLight('#ffe9a0',6,6);pl.position.set(0,1.8,1.7);g.add(pl);
 return{at:[.4,1.4,.12],arm:['#ffc940',.09,.08],hand:h=>ball(h,'#fff6d0',[0,.03,0],.18),hat:[2.62,.4,.05],hatx:.28,bag:.22,tick:t=>{star.rotation.z=t*.8;star.scale.setScalar(1+Math.sin(t*3)*.15);mo.forEach((m,i)=>{const q=(t*.12+i/14)%1,an=i*2.4+t*.4;m.position.set(Math.sin(an)*(.85-.45*q),.4+q*2.8,Math.cos(an)*(.6-.3*q));m.scale.setScalar(.035*Math.sin(q*Math.PI)+.004)})}}},
/* цветок: лепестки вокруг лица, листья, сердце на груди */
life(g){lathe(g,'#ffa8c8',smooth([[.02,.42],[.5,.46],[.74,.9],[.7,1.5],[.5,2.1],[.02,2.35]],50));
 const crown=new T.Group();crown.position.set(0,1.72,.12);g.add(crown);for(let i=0;i<10;i++){const a=i*.6283;ball(crown,i%2?'#fff2f8':'#ff7fb0',[Math.sin(a)*.86,Math.cos(a)*.86,-.08-i%2*.06],[.27,.44,.1],[0,0,-a])}
 ball(g,'#ffd6e6',[0,1.72,.36],[.62,.62,.34]);
 for(const q of[-1,1]){ball(g,'#6fbf5a',[q*.62,.72,.12],[.42,.09,.2],[0,0,q*.55]);ball(g,'#58a548',[q*.4,.56,.34],[.34,.08,.18],[.3,q*-.5,q*.3]);ball(g,'#6fbf5a',[q*.32,.14,.12],[.24,.14,.36])}
 limb(g,'#5aa84a',[[0,2.3,.0],[.06,2.62,.02],[-.04,2.86,.04]],.045,.035);for(const q of[-1,1])ball(g,'#7fcf62',[q*.17-.03,2.86,.04],[.19,.05,.1],[0,0,q*.5]);
 oval(g,'#5a1a36',.23,1.8,.69,.085,.13,.1);oval(g,'#ffffff',.205,1.86,.735,.028,.036);grin(g,'#5a1a36',1.56,.7,.13,.11,true);for(const q of[-1,1])ball(g,'#ff8fb4',[q*.4,1.6,.6],[.09,.055,.03],[0,q*.5,0],true);
 const heart=new T.Group();heart.position.set(0,1.02,.74);g.add(heart);for(const q of[-1,1])ball(heart,'#ff3d6e',[q*.075,.05,0],[.1,.1,.06],[0,0,0],true);add(heart,new T.ConeGeometry(.155,.24,18),'#ff3d6e',[0,-.09,0],[1,1,.4],[Math.PI,0,0],true);
 return{at:[.68,1.1,.1],arm:['#6fbf5a',.1,.08],hand:h=>{ball(h,'#7fcf62',[0,.03,0],.17);for(let i=0;i<4;i++)ball(h,'#ffa8c8',[Math.cos(i*1.57)*.13,.03+Math.sin(i*1.57)*.13,.02],[.08,.08,.05])},hat:[2.2,.5,0],bag:-.05,tick:t=>{crown.rotation.z=Math.sin(t*1.4)*.12;const k=1+Math.max(0,Math.sin(t*4))*.16;heart.scale.set(k,k,k)}}},
/* Тьма: тот же вихрь, что у Воздуха, только чёрный, со светящимися глазами */
dark(g){const paint=f=>(...a)=>{ink=INK;try{return f(...a)}finally{ink=null}},o=paint(MAKE.air)(g);o.hand=paint(o.hand);return o}};
const dress=(g,o,hatCol)=>{const bg=new T.Group();bg.scale.setScalar(.8);bg.position.set(0,.5,o.bag);g.add(bg);
 if(st.bag==='hike'){rbox(bg,'#8a5a3c',1.45,1.2,.6,.25,[0,1.05,-1.2]);rbox(bg,'#a9714d',.95,.55,.25,.14,[0,.82,-1.55]);add(bg,new T.CapsuleGeometry(.22,1.35,8,24),'#e5383b',[0,1.85,-1.12],[1,1,1],[0,0,Math.PI/2]);for(const s of[-.42,.42])add(bg,new T.TorusGeometry(.24,.035,10,28),'#5a3a2a',[s,1.85,-1.12],[1,1,1],[0,Math.PI/2,0])}
 if(st.bag==='shroom'){add(bg,new T.CylinderGeometry(.42,.52,1,32),'#fff4d6',[0,1,-1.2]);add(bg,new T.SphereGeometry(1,48,20,0,Math.PI*2,0,Math.PI/2),'#e2574c',[0,1.4,-1.2],[1.15,.8,.95]);add(bg,new T.CircleGeometry(1,40),'#f3dcb0',[0,1.4,-1.2],[1.15,.95,1],[Math.PI/2,0,0]);for(const[a,e]of[[0,.5],[1.2,.8],[2.3,.45],[3.3,.9],[4.4,.5],[5.4,.75]]){const n=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];ball(bg,'#fff4d6',[n[0]*1.13,1.4+n[1]*.78,-1.2+n[2]*.93],[.17,.13,.15])}}
 if(st.bag==='snail'){ball(bg,'#7a5cc0',[0,1.25,-1.3],[.85,.85,.5]);const p=[];for(let i=0;i<=60;i++){const a=i*.22,r=.68*(1-i/64);p.push(V(Math.cos(a)*r,1.25+Math.sin(a)*r,-1.3-.5*Math.sqrt(Math.max(0,1-r*r/.72))))}add(bg,new T.TubeGeometry(new T.CatmullRomCurve3(p),200,.075,10),'#c3aef5')}
 const hg=new T.Group();hg.scale.setScalar(o.hat[1]);hg.position.set(o.hatx||0,o.hat[0]-2*o.hat[1],o.hat[2]);g.add(hg);
 const dome=(c,r,h,y)=>add(hg,new T.SphereGeometry(1,44,20,0,Math.PI*2,0,Math.PI/2),c,[0,y,0],[r,h,r]);
 if(st.cap==='pom'){dome(hatCol,.84,.95,1.98);add(hg,new T.TorusGeometry(.8,.14,16,48),'#fff4d6',[0,2,0],[1,1,1],[Math.PI/2,0,0]);ball(hg,'#fff4d6',[0,3.02,0],.24);const p=[];for(let i=0;i<=24;i++){const a=i*Math.PI/12,y=.36+(i%2?.08:-.08),r=.85*Math.sqrt(1-(y/.95)**2);p.push(V(Math.sin(a)*r,1.98+y,Math.cos(a)*r))}add(hg,new T.TubeGeometry(new T.CatmullRomCurve3(p,true,'catmullrom',.1),200,.035,8),'#fff4d6')}
 if(st.cap==='ush'){dome('#8a5a3c',.88,.86,2);add(hg,new T.TorusGeometry(.8,.2,16,48),'#d9b08a',[0,2.05,0],[1,1,1.15],[Math.PI/2,0,0]);for(const s of[-1,1])ball(hg,'#d9b08a',[s*.95,1.6,0],[.17,.5,.36],[0,0,s*.12])}
 if(st.cap==='wiz'){const h=2,ge=new T.LatheGeometry(smooth([[.84,0],[.62,.5],[.4,1.05],[.2,1.6],[.06,h]],50).map(q=>new T.Vector2(...q)),48),pa=ge.attributes.position;for(let i=0;i<pa.count;i++){const t=pa.getY(i)/h;pa.setX(i,pa.getX(i)+.75*t**3);pa.setY(i,pa.getY(i)-.25*t**4)}ge.computeVertexNormals();add(hg,ge,'#3d56b2',[0,2,0]);add(hg,new T.TorusGeometry(.92,.12,14,52),'#5570d0',[0,2,0],[1,1,.8],[Math.PI/2,0,0]);add(hg,new T.TorusGeometry(.68,.075,12,48),'#f5bd37',[.01,2.42,0],[1,1,1.6],[Math.PI/2,0,0]);ball(hg,'#fff4d6',[.77,3.74,0],.17)}
};
const hero1=(el,g)=>{g.userData.k=g.scale.x;g.userData.x=g.position.x;g.userData.el=el;const o=MAKE[el](g),[c,a,b,k]=o.arm;const L=arm(g,-1,o.at,c,a,b,o.hand,k),A=arm(g,1,o.at,c,a,b,o.hand,k);dress(g,o,EL[el][4]);return{el,g,wave:A,castArm:L,y:g.position.y,tick:o.tick,tip:wand(L.children.at(-1),'#6b4226',EL[el][3])}};

return{EL,mat,add,ball,starG,wand,rockG,MAKE,dress,hero1}};

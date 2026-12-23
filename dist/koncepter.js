'use strict';
/* ================= PRØVEBANER =================
   Fire korte koncepter med hver sin måde at spille på. De bruger spillets tegninger, lyd og styring, men rører hverken baner eller fremskridt.
   Hvert koncept: init(g), step(g,dt,c), draw(g) og evt. front(g) (tegnes oven på lyset). c er styringen fra ctl(). */
window.KON=(()=>{
const TAU=Math.PI*2, H={}, norm=a=>Math.atan2(Math.sin(a),Math.cos(a)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), WHITE=[255,255,255];
const sticks=()=>touch||pad.on;      // pinde (fingre eller controller) i stedet for mus
let g=null, cur=null, done={}, keepCam=null; try{ done=JSON.parse(localStorage.getItem('foxenfield-koncepter'))||{}; }catch{}
const img=new Image(); img.src=HERO2.src;
img.decode().then(()=>{ for(const [n,[x,y,w,h,px,ax,ay]] of Object.entries(HERO2.f)){ const c=canvas(w,h), f=canvas(w,h), q=f.getContext('2d'); c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h); q.drawImage(c,0,0); q.globalCompositeOperation='source-in'; q.fillStyle='#fff'; q.fillRect(0,0,w,h); Object.assign(c,{lw:w/px,lh:h/px,ax,ay,flash:f}); (H[n.replace(/\d+$/,'')]??=[]).push(c); } }).catch(()=>{});
/* ---------- tegninger ---------- */
const art=hiRes(()=>({
  ship:spr(112,72,s=>{ s.cap(38,60,74,60,3,3,C.steel).cap(44,52,42,60,1.6,1.6,C.steel).cap(66,52,70,60,1.6,1.6,C.steel).rect(30,49,52,5,C.steel[2]).rect(30,49,52,1.4,C.steel[4]);
    s.cap(8,36,20,36,7,9,['#1a1f36','#2a3154','#3e4a78']).cap(22,36,76,36,12,10,['#3e4a66','#93a4bf','#d2deec','#f4f8ff']).rect(27,25.5,3,21,C.gold[2]).rect(68,26,3,20,C.gold[2]);
    s.ell(82,38,9,12,C.blue).cap(86,37,102,38,5,3.4,C.steel).rect(98,34.4,2,7,C.gold[2]).cap(82,48,88,58,3.8,2.6,C.steel).ell(50,44,6,6,['#1a1f36','#2a3154','#4a5688']).ell(50,44,2.4,2.4,C.gold); s.cap(34,40,36,50,3.4,3.4,C.steel); }),
  rod:spr(40,22,s=>{ for(const y of [6,11,16]) s.cap(8,y,1,y+(y-11)*.5,.8,.4,[C.green[2]]); s.cap(13,11,28,11,7.6,7.6,C.green).ell(17,9,5,1.8,['#dcff9a','#f8ffe0']).ell(29,7.4,2.8,2.8,['#fff'],INK).ell(29,14.6,2.8,2.8,['#fff'],INK).ell(30.2,7.6,1.3,1.4,['#b3123c']).ell(30.2,14.4,1.3,1.4,['#b3123c']); }),
  spiral:spr(46,20,s=>{ for(let i=0;i<12;i++) s.ell(6+i*2.7,10+Math.sin(i*1.1)*4.4,3.6,3.6,['#7a2a08','#d8641c','#ff9a3d','#ffd08a']); s.ell(38,10,4.6,4.8,['#d8641c','#ff9a3d','#ffd08a']).ell(40,8,1.8,1.8,['#fff']).ell(40,12.6,1.8,1.8,['#fff']); }),
  amoeba:spr(66,62,s=>{ const B=['#3a1a70','#6a34b0','#9a62e0','#d0a8ff']; for(let i=0;i<8;i++){ const a=i/8*TAU+.2; s.cap(33,31,33+Math.cos(a)*(20+i%3*3),31+Math.sin(a)*(19+i%2*4),13,5,B); } s.ell(33,31,18,17,B).ell(28,26,7,3,['#e8d4ff']).ell(37,34,7,6.4,['#2a0a50','#4a1a80']).ell(46,24,3.4,3.6,['#fff'],INK).ell(46,38,3.4,3.6,['#fff'],INK).ell(47.4,24.2,1.5,1.7,['#b3123c']).ell(47.4,37.8,1.5,1.7,['#b3123c']); }),
  pill:spr(24,24,s=>s.ell(12,12,10,10,['#93a4bf','#d2deec','#ffffff']).rect(5,11.2,14,1.6,'#93a4bf')),
  rbc:spr(64,64,s=>s.ell(32,32,30,30,['#7a0c1c','#b81c2c','#e03a44','#ff7a78']).ell(32,32,16,16,['#7a0c1c','#980f20','#b01828'])),
  tube:spr(14,30,s=>{ s.cap(7,8,7,23,4.6,4.6,C.glass).cap(7,14,7,23,3.2,3.2,['#1f7a6a','#36c9b7','#8ff5e0']).rect(1.6,2,11,4,'#ffc33a'); })
}));
const at0=(im,x,y,rot=0,k=1,fx=1)=>{ ctx.save(); ctx.translate(x,y); if(rot) ctx.rotate(rot); ctx.scale(k*fx,k); put(ctx,im,-im.lw/2,-im.lh/2); ctx.restore(); };          // tegn med midten i (x,y)
const foot=(im,x,y,rot,k,fx)=>{ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(k*fx,k); put(ctx,im,-(im.ax??im.lw/2),-(im.ay??im.lh)); ctx.restore(); };         // tegn med fødderne i (x,y)
const disc=(c,x,y,r,al=1)=>{ ctx.globalAlpha=al; dot(ctx,c,x,y,r); ctx.globalAlpha=1; };
const circle=(c,x,y,r,w=2,al=1)=>{ ctx.globalAlpha=al; ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.stroke(); ctx.globalAlpha=1; };
const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],clamp(t,0,1))))})`;
const blink=()=>g.inv>0&&time*16%2<1;
const bolt=s=>{ const a=Math.atan2(s.vy,s.vx); ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(a); if(s.k===1){ rr(ctx,'#0f4a80',-9,-3,15,6,3); rr(ctx,'#4fd8ff',-8,-2,13,4,2); } else { rr(ctx,C.med[0],-9,-3.2,14,6.4,3.2); rr(ctx,C.med[1],-8,-2.3,12.4,4.6,2.3); dot(ctx,C.med[2],1.8,-.4,1.5); } ctx.restore(); light(s.x,s.y,26,s.k===1?'#4fd8ff':C.med[1],1,.4); };
const orb=s=>{ dot(ctx,'#3b0a1e',s.x,s.y,6); dot(ctx,'#ff5f3a',s.x,s.y,4.6); dot(ctx,'#ffe0a0',s.x-1,s.y-1,2); light(s.x,s.y,26,'#ff7a3a',1,.35); };
const pop=()=>{ tone(rnd(180,240),.14,'square',.06,60); noise(.09,.07); };
/* ---------- fælles spil ---------- */
const input0=()=>{ for(const k in input) input[k]=0; held.clear(); fingers.clear(); dashReq=0; };
function ctl(){                      // samme styring for tastatur og fingre
  const m=finger('move'), a=finger('aim'); let x,y; if(pad.on){ [x,y]=pad.l; if(!x&&!y){ x=input.r-input.l; y=input.d-(pad.was[12]?1:0); } } else if(touch){ x=m?clamp((m.x-m.x0)/STICK*1.25,-1,1):0; y=m?clamp((m.y-m.y0)/STICK*1.25,-1,1):0; } else { x=input.r-input.l; y=input.d-input.u; } const n=Math.hypot(x,y); if(n>1){ x/=n; y/=n; }
  const dash=dashReq>0; if(dash) dashReq=0;
  if(pad.on){ const r=Math.hypot(...pad.r)>.25; return {x,y,dash,fire:!!input.s,act:!!input.f,jump:!!(input.u||input.f),drag:r?Math.atan2(pad.r[1],pad.r[0]):null}; }
  return {x,y,dash,fire:touch?!!a:!!input.s,act:!!(input.f||finger('jump')),jump:touch?!!finger('jump'):!!(input.u||input.f),drag:a&&Math.hypot(a.x-a.x0,a.y-a.y0)>11?Math.atan2(a.y-a.y0,a.x-a.x0):null};
}
function aimFrom(x,y,c,def=0){
  if(!sticks()) return mouse.on?Math.atan2(mouse.y+cam.y-y,mouse.x+cam.x-x):def; if(c.drag!==null) return c.drag;
  let b=null, bd=420; for(const e of g.foes){ const d=Math.hypot(e.x-x,e.y-y); if(d<bd&&!e.calm){ bd=d; b=e; } } return b?Math.atan2(b.y-y,b.x-x):def;
}
const shoot1=(x,y,a,o={})=>{ g.shots.push({x,y,vx:Math.cos(a)*520,vy:Math.sin(a)*520,t:1.1,d:1,...o}); };
const pew=()=>tone(rnd(820,900),.07,'triangle',.06,300);
function hurtG(n=1){ if(g.inv>0||g.end) return false; g.hp-=n; g.inv=1.3; shake=7; flash=.25; tone(180,.25,'sawtooth',.12,70); if(g.hp<=0){ g.hp=0; g.end=-1; g.endT=.9; shake=12; } return true; }
const won1=()=>{ if(!g.end){ g.end=1; g.endT=1.1; [0,4,7,12,16].forEach((n,k)=>tone(330*2**(n/12),.25,'square',.07,330*2**(n/12),k*.09)); } };
function hitFoe(e,d,x,y){ e.hp-=d; e.hit=.08; puff(x,y,3,C.med,80); if(e.hp<=0&&!e.dead){ e.dead=true; g.score+=e.pts||1; puff(e.x,e.y,14,e.cols||['#fff','#ff8a8a','#b01c38'],140,{g:60}); pop(); shake=Math.max(shake,2.5); e.onDie?.(e); } else tone(300,.04,'square',.03,200); }
function common(dt){                 // skud, fjendeskud, småting
  for(const s of g.shots){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.t-=dt; for(const e of g.foes) if(!e.dead&&!e.calm&&s.t>0&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+5){ s.t=0; cur.hit?cur.hit(g,e,s):hitFoe(e,s.d,s.x,s.y); } }
  g.shots=g.shots.filter(s=>s.t>0); g.foes=g.foes.filter(e=>!e.dead&&!e.gone); for(const e of g.foes) e.hit=(e.hit||0)-dt;
  for(const b of g.bad){ b.x+=b.vx*dt; b.y+=b.vy*dt; b.t-=dt; if(b.t>0&&Math.hypot(b.x-g.x,b.y-g.y)<b.r+g.r){ if(!(g.dashT>0)){ b.t=0; hurtG(); } } } g.bad=g.bad.filter(b=>b.t>0);
  for(const p of parts){ p.t-=dt; p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; } parts=parts.filter(p=>p.t>0); for(const t of texts){ t.t-=dt*.7; t.y-=22*dt; } texts=texts.filter(t=>t.t>0);
}
const foeIm=(e,im)=>e.hit>0&&im.flash?im.flash:im;
/* ---------- figuren set oppefra ---------- */
function drawTop(x,y,a,mv,k=1.2){ if(!H.topi||blink()||g.end<0) return; const im=mv?H.topr[(time*13|0)%8]:H.topi[(time*2|0)%2]; disc('#000',x+3,y+5,17,.3); ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(k,k); put(ctx,g.dashT>0?im.flash:im,-im.ax,-im.ay); ctx.restore(); light(x,y,90,'#cfe0ff',.8); }
const topGun=(x,y,a)=>[x+Math.cos(a)*38-Math.sin(a)*8.4,y+Math.sin(a)*38+Math.cos(a)*8.4];
function walk(g,dt,c,sp){ if(c.dash&&g.dashC<=0){ g.dashT=.17; g.dashC=1; const n=Math.hypot(c.x,c.y); g.dx=n?c.x/n:Math.cos(g.a); g.dy=n?c.y/n:Math.sin(g.a); noise(.14,.08,3000); } if(g.dashT>0){ g.vx=g.dx*480; g.vy=g.dy*480; g.inv=Math.max(g.inv,.08); } else { const k=1-Math.exp(-14*dt); g.vx=lerp(g.vx,c.x*sp,k); g.vy=lerp(g.vy,c.y*sp,k); } g.mv=Math.hypot(g.vx,g.vy)>20; }
/* ---------- 2. petriskålen ---------- */
const petri={id:'petri',name:'Petriskålen',sub:'Skydespil oppefra',text:'Du er skrumpet og står midt i din egen petriskål. Hold ud, til hjælpen kommer. Pillerne er antibiotika og dræber alt omkring sig.',keys:'W A S D går, musen sigter, venstre klik skyder, Shift er dash',tkeys:'Venstre finger går, højre skyder. DASH gør dig usårlig et øjeblik',btn:['dash','DASH'],goal:'Hold ud',amb:[215,210,195],len:38,R:330,
  pic:()=>art.amoeba,
  init(g){ Object.assign(g,{x:0,y:0,vx:0,vy:0,r:10,a:0,cool:0,spawn:.6,pill:5,zones:[],power:0,deco:Array.from({length:60},()=>{ const a=rnd(0,TAU), d=Math.sqrt(Math.random())*310; return {x:Math.cos(a)*d,y:Math.sin(a)*d,r:rnd(3,15),c:['#e8d07a','#c9dc8a','#f0e6b0','#d8a878'][Math.random()*4|0]}; })}); },
  foe(g,k,x,y){ if(x===undefined){ const a=rnd(0,TAU); x=Math.cos(a)*(this.R-14); y=Math.sin(a)*(this.R-14); } g.foes.push({k,x,y,a:Math.atan2(g.y-y,g.x-x),t:rnd(0,6),born:.5,...({rod:{hp:1,r:11,v:66},spiral:{hp:1,r:10,v:125,cols:['#ff9a3d','#ffd08a']},amoeba:{hp:7,r:25,v:36,pts:3,cols:['#9a62e0','#d0a8ff'],onDie:q=>{ for(const d of [-1,1]) this.foe(g,'rod',q.x+d*12,q.y); }}})[k]}); },
  step(g,dt,c){ walk(g,dt,c,158); g.x+=g.vx*dt; g.y+=g.vy*dt; const d=Math.hypot(g.x,g.y), m=this.R-20; if(d>m){ g.x*=m/d; g.y*=m/d; } g.a=aimFrom(g.x,g.y,c,g.a);
    g.cool-=dt; if(c.fire&&g.cool<=0&&!g.end){ g.cool=.14; const [x,y]=topGun(g.x,g.y,g.a); for(const k of g.power>0?[-.2,0,.2]:[0]) shoot1(x,y,g.a+k); pew(); } g.power-=dt;
    if((g.spawn-=dt)<0&&g.t<this.len-1.5&&g.foes.length<60){ g.spawn=lerp(1,.36,g.t/this.len); const q=Math.random(); this.foe(g,g.t>9&&q<.13?'amoeba':g.t>5&&q<.38?'spiral':'rod'); if(g.t>22&&Math.random()<.12){ const a=rnd(0,TAU); for(let i=0;i<6;i++) this.foe(g,'rod',Math.cos(a+i*.12)*316,Math.sin(a+i*.12)*316); } }
    if((g.pill-=dt)<0){ g.pill=8.5; const a=rnd(0,TAU), q=rnd(80,230); g.items.push({k:g.n++%2?'multi':'pill',x:Math.cos(a)*q,y:Math.sin(a)*q}); }
    for(const i of g.items) if(dist(i,g)<26){ i.got=1; if(i.k==='pill'){ g.zones.push({x:i.x,y:i.y,t:5}); popup(i.x,i.y-20,'ANTIBIOTIKA','#dff6ff'); tone(300,.4,'sine',.12,900); } else { g.power=7; popup(i.x,i.y-20,'TREDOBBELT SKUD','#9cc4ff'); tone(500,.3,'triangle',.12,1000); } } g.items=g.items.filter(i=>!i.got);
    for(const z of g.zones){ z.t-=dt; for(const e of g.foes) if(dist(e,z)<105&&(e.z=(e.z||0)+dt*5)>1){ e.z=0; hitFoe(e,1,e.x,e.y); } } g.zones=g.zones.filter(z=>z.t>0);
    for(const e of g.foes){ e.t+=dt; if((e.born-=dt)>0) continue; let a=Math.atan2(g.y-e.y,g.x-e.x); if(e.k==='spiral') a+=Math.sin(e.t*5)*.9; e.a+=clamp(norm(a-e.a),-4*dt,4*dt); e.x+=Math.cos(e.a)*e.v*dt; e.y+=Math.sin(e.a)*e.v*dt; for(const q of g.foes) if(q!==e){ const dx=e.x-q.x, dy=e.y-q.y, s=dx*dx+dy*dy, w=(e.r+q.r)*.85; if(s<w*w&&s>.1){ const l=Math.sqrt(s); e.x+=dx/l*30*dt; e.y+=dy/l*30*dt; } } if(dist(e,g)<e.r+g.r&&!(g.dashT>0)&&hurtG()) hitFoe(e,2,e.x,e.y); }
    cam.x=g.x-VW/2; cam.y=g.y-VH/2; g.p=g.t/this.len; if(g.t>this.len) { for(const e of g.foes) hitFoe(e,99,e.x,e.y); won1(); } },
  draw(g){ R(ctx,'#1c2338',cam.x-20,cam.y-20,VW+40,VH+40); for(let x=Math.floor(cam.x/80)*80;x<cam.x+VW+80;x+=80) R(ctx,'#26304a',x,cam.y-20,2,VH+40); for(let y=Math.floor(cam.y/80)*80;y<cam.y+VH+80;y+=80) R(ctx,'#26304a',cam.x-20,y,VW+40,2);
    disc('#000',8,14,this.R+22,.35); disc('#9fc4d8',0,0,this.R+16); disc('#dff2fa',0,0,this.R+11); disc('#7aa6bc',0,0,this.R+4); disc('#2f7480',0,0,this.R); disc('#3d8a94',0,0,this.R-14); disc('#4a9aa2',0,0,this.R*.7);
    for(const q of g.deco){ disc('#1c4a54',q.x+1,q.y+2,q.r,.3); disc(q.c,q.x,q.y,q.r); disc('#fff',q.x-q.r*.3,q.y-q.r*.35,q.r*.3,.5); } circle('#ffffff',0,0,this.R+13,3,.5);
    for(const z of g.zones){ const k=Math.min(1,z.t*2,(5-z.t)*4); disc('#e8fbff',z.x,z.y,105*k,.35); circle('#5fc8ff',z.x,z.y,105*k,2.5,.8); at0(art.pill,z.x,z.y,0,1.1); light(z.x,z.y,130,'#8fe8ff',.8,.15); }
    for(const i of g.items){ at0(i.k==='pill'?art.pill:I.multi,i.x,i.y,Math.sin(time*3)*.2,1.1+Math.sin(time*5)*.08); circle('#ffffff',i.x,i.y,20+Math.sin(time*5)*3,1.6,.7); }
    for(const e of g.foes){ ctx.globalAlpha=e.born>0?1-e.born*1.6:1; const im=art[e.k]; at0(foeIm(e,im),e.x,e.y,e.a,(e.k==='amoeba'?1:.95)*(1+Math.sin(e.t*8)*.05)); ctx.globalAlpha=1; } for(const s of g.shots) bolt(s); drawTop(g.x,g.y,g.a,g.mv); } };
/* ---------- 5. faldet ---------- */
const fald={id:'fald',name:'Faldet',sub:'Frit fald nedad',text:'Elevatorkablet er sprunget. Styr gennem skakten, skyd kasserne væk, og brems med pipetten, før du rammer bunden.',keys:'A og D styrer, S dykker, højre klik eller mellemrum bremser, musen sigter, venstre klik skyder',tkeys:'Venstre finger styrer, højre skyder. BREMS holdes nede for at bremse',btn:['jump','BREMS'],goal:'Til bunden',amb:[150,160,195],L:12300,
  pic:()=>A.fall[0],
  init(g){ const W=g.W=Math.min(VW-60,430); g.x0=VW/2-W/2; Object.assign(g,{x:VW/2,y:-40,vx:0,r:9,D:0,v:330,cool:0,fuel:100,obs:[],a:1.4}); let d=900, i=0, last=.5; const row=(q,n=5)=>{ for(let k=0;k<n;k++) g.obs.push({k:'dish',x:g.x0+W*q,y:d-150+k*42}); };
    while(d<this.L-700){ const h=d/this.L, q=i++%5; if(q===0||q===3){ const s=i%2, w=W*rnd(.5,.62); g.obs.push({k:'beam',x:s?g.x0:g.x0+W-w,w,y:d}); last=s?1-(W-w)/W/2:(W-w)/W/2; row(last); } else if(q===1){ const c=rnd(.25,.75), gap=120; g.obs.push({k:'beam',x:g.x0,w:W*c-gap/2,y:d},{k:'beam',x:g.x0+W*c+gap/2,w:W-W*c-gap/2,y:d}); row(c); } else if(q===2){ for(let c=0;c<Math.floor(W/43);c++) g.obs.push({k:'crate',x:g.x0+c*W/Math.floor(W/43),w:W/Math.floor(W/43),y:d,hp:1}); } else if(h>.3){ const t=rnd(0,1); g.obs.push({k:'laser',y:d,t}); if(h>.65){ d+=110; g.obs.push({k:'laser',y:d,t:t-.12}); } } if(i===14) g.obs.push({k:'heart',x:g.x0+W*last,y:d-190}); if(i%2&&h>.3) for(let k=0;k<1+(h>.75);k++) g.foes.push({k:'drone',x:g.x0+W*rnd(.2,.8),wy:d+240+k*60,y:9e3,r:17,hp:2,t:rnd(0,6),cd:1.2}); d+=lerp(430,400,h); } },
  on:o=>(time*.6+o.t)%1<.4,
  step(g,dt,c){ const br=(c.act||c.jump||c.y<-.5)&&g.fuel>0; g.br=br; g.fuel=clamp(g.fuel+(g.D>this.L-1000?60:br?-46:17)*dt,0,100); if(g.fuel<=0) g.dry=.6; g.dry=(g.dry||0)-dt; const vt=br&&g.dry<=0?115:c.y>.5?500:345; g.v=lerp(g.v,vt,1-Math.exp(-(br?5:2.4)*dt)); if(!g.end){ g.D+=g.v*dt; } g.y=lerp(g.y,VH*(.3+(g.v-330)*.0003),1-Math.exp(-4*dt));
    g.vx=lerp(g.vx,c.x*295,1-Math.exp(-9*dt)); g.x=clamp(g.x+g.vx*dt,g.x0+14,g.x0+g.W-14); if(br&&Math.random()<.7) puff(g.x+rnd(-5,5),g.y+24,1,C.med,90,{a:1.57,g:200});
    g.a=aimFrom(g.x,g.y-6,c,1.57); if(sticks()&&c.drag===null){ const o=g.obs.find(o=>o.k==='crate'&&Math.abs(o.x+o.w/2-g.x)<o.w&&o.y-g.D<VH&&o.y-g.D>g.y); if(o) g.a=1.57; } g.cool-=dt; if(c.fire&&g.cool<=0&&!g.end){ g.cool=.13; shoot1(g.x+Math.cos(g.a)*20,g.y-6+Math.sin(g.a)*20,g.a); pew(); }
    for(const s of g.shots) if(s.x<g.x0||s.x>g.x0+g.W) s.t=0;
    for(const o of g.obs){ const y=o.y-g.D; if(y<-60){ o.gone=1; continue; } if(y>VH+40) continue; const near=g.y+20>y-2&&g.y-20<y+(o.k==='laser'?4:o.k==='crate'?36:18);
      if(o.k==='heart'){ if(Math.hypot(o.x-g.x,y-g.y)<36){ o.gone=1; g.hp=Math.min(g.max,g.hp+1); popup(g.x,g.y-30,'+1 hjerte','#ff8ab4'); tone(520,.2,'triangle',.12,1040); } continue; }
      if(o.k==='dish'){ if(Math.hypot(o.x-g.x,y-g.y)<30){ o.gone=1; g.score++; tone(1200,.06,'square',.04,1600); } continue; }
      if(o.k!=='laser') for(const s of g.shots) if(s.t>0&&s.x>o.x-3&&s.x<o.x+o.w+3&&s.y>y-4&&s.y<y+(o.k==='crate'?38:18)){ s.t=0; puff(s.x,s.y,4,C.med,70); if(o.k==='crate'&&--o.hp<=0){ o.gone=1; puff(o.x+o.w/2,y+18,14,['#d9962e','#ffc33a','#5f3a12'],160); noise(.12,.1,900); } }
      if(near&&(o.k==='laser'?this.on(o):g.x+9>o.x&&g.x-9<o.x+o.w)&&!o.gone&&hurtG()&&o.k==='crate'){ for(const q of g.obs) if(q.k==='crate'&&q.y===o.y&&Math.abs(q.x-o.x)<60){ q.gone=1; puff(q.x+20,y+18,10,['#d9962e','#ffc33a'],160); } } }
    g.obs=g.obs.filter(o=>!o.gone); for(const e of g.foes){ e.wy-=26*dt; e.y=e.wy-g.D; e.t+=dt; e.x=clamp(e.x+Math.cos(e.t*1.7)*60*dt,g.x0+20,g.x0+g.W-20); e.calm=e.y>VH+10; if(e.y<-40) e.gone=true; if(!e.calm&&(e.cd-=dt)<0){ e.cd=2.1; const a=Math.atan2(g.y-e.y,g.x-e.x); g.bad.push({x:e.x,y:e.y,vx:Math.cos(a)*165,vy:Math.sin(a)*165,t:4,r:4}); tone(500,.08,'square',.03,300); } if(dist(e,g)<e.r+12&&hurtG()) hitFoe(e,9,e.x,e.y); }
    g.p=g.D/this.L; const left=this.L+VH*.55-g.D-g.y; if(left<0&&!g.end){ g.D+=left; if(g.v>235){ g.inv=0; hurtG(2); popup(g.x,g.y-50,'HÅRD LANDING','#ff5f6f'); shake=14; noise(.4,.2,800); } else popup(g.x,g.y-50,'BLØD LANDING','#7dffb0'); g.land=1; if(g.hp>0) won1(); } },
  draw(g){ R(ctx,'#0a0d18',0,0,VW,VH); const x0=g.x0, x1=x0+g.W, D=g.D; grad(ctx,x0,0,g.W,VH,'#1c2540','#141a30'); for(let k=-1;k<VH/110+1;k++){ const y=k*110-(D*.55)%110; R(ctx,'#222d4e',x0,y,g.W,4); R(ctx,'#1a2340',x0+g.W*.24,y,6,110); R(ctx,'#1a2340',x0+g.W*.74,y,6,110); }
    for(const x of [x0+g.W*.46,x0+g.W*.53]) R(ctx,'#0c1120',x,0,2,VH); for(let k=-1;k<VH/72+1;k++){ const y=k*72-D%72; for(const [x,w] of [[x0-34,34],[x1,34]]){ R(ctx,'#4a5880',x,y,w,71); R(ctx,'#5f6f9c',x,y,w,3); R(ctx,'#36426a',x+8,y+16,w-16,38); } } R(ctx,'#0a0d18',0,0,x0-34,VH); R(ctx,'#0a0d18',x1+34,0,VW-x1,VH); R(ctx,'#93a4bf',x0-3,0,3,VH); R(ctx,'#93a4bf',x1,0,3,VH);
    for(let k=-1;k<VH/290+1;k++){ const y=k*290-D%290; for(const x of [x0+2,x1-2]){ rr(ctx,'#fff3cf',x-4,y,8,26,3); light(x,y+13,150,'#ffe0a0',.9,.12); } }
    for(const o of g.obs){ const y=o.y-D; if(y>VH+30||y<-50) continue; if(o.k==='beam'){ R(ctx,'#3e4a66',o.x,y,o.w,18); R(ctx,'#d2deec',o.x,y,o.w,2.4); for(let x=0;x<o.w-6;x+=22) shape(ctx,'#ffc33a',[[o.x+x,y+15],[o.x+x+10,y+15],[o.x+x+16,y+5],[o.x+x+6,y+5]]); } if(o.k==='crate') put(ctx,I.crate,o.x,y,o.w,36); if(o.k==='heart'){ at0(I.heart,o.x,y,0,1.5+Math.sin(time*6)*.15); light(o.x,y,60,'#ff5f97',1,.4); } if(o.k==='dish'){ put(ctx,I.dish[(time*7|0)%4],o.x-10,y-7); light(o.x,y,22,'#ffd060',.8,.14); }
      if(o.k==='laser'){ const on=this.on(o); for(const x of [x0,x1-10]) rr(ctx,'#61708f',x,y-8,10,16,2); if(on){ R(ctx,'#ff2f5a',x0+10,y-3,g.W-20,6); R(ctx,'#ffe0e8',x0+10,y-1,g.W-20,2); for(let i=0;i<5;i++) light(x0+g.W*(i+.5)/5,y,60,'#ff3f6a',1,.35); } else if((time*.6+o.t)%1>.72&&time*20%2<1) R(ctx,'#ff5f7a88',x0+10,y-.5,g.W-20,1); } }
    const fl=this.L+VH*.55-D; if(fl<VH+60){ R(ctx,'#61708f',x0,fl,g.W,200); R(ctx,'#d2deec',x0,fl,g.W,3); for(let x=0;x<g.W-10;x+=36) shape(ctx,'#ffc33a',[[x0+x,fl+16],[x0+x+16,fl+16],[x0+x+24,fl+5],[x0+x+8,fl+5]]); light(x0+g.W/2,fl,220,'#7dffb0',1,.2); }
    for(const e of g.foes) if(!e.calm){ at0(foeIm(e,E.drone[(time*20|0)%2]),e.x,e.y,0,1,g.x<e.x?-1:1); light(e.x,e.y,45,'#ff5f5f',.9,.2); } for(const b of g.bad) orb(b); for(const s of g.shots) bolt(s);
    for(let i=0;i<16;i++){ const y=VH-((time*g.v*1.5+i*97)%(VH+60)); R(ctx,'#cfe0ff30',x0+(i*71)%g.W,y,1,14+g.v*.06); }
    if(!blink()&&g.end>=0) drawSide(g.x,g.y+30,g.land?A.idle[0]:g.br?A.fly[(time*12|0)%4]:A.fall[(time*12|0)%4],g.a,0,1,Math.cos(g.a)<0?-1:1); },
  front(g){ const x=g.x0+g.W+14>VW-26?VW-26:g.x0+g.W+14; rr(ctx,'#0d1228',x-2,VH*.3,14,104,4); const h=g.fuel; rr(ctx,g.dry>0?'#ff5f6f':'#8fe8ff',x,VH*.3+2+100-h,10,h,3); const left=this.L-g.D; if(left<750&&!g.end&&time*5%2<1.4) text(pad.on?`BREMS: HOLD ${label('f')}`:touch?'HOLD BREMS NEDE':'BREMS: HOLD HØJRE KLIK ELLER MELLEMRUM',VW/2,VH*.72,16,'#ffd86a','center',700); } };
function drawSide(x,y,im,a,rot,k,face){        // hele figuren med pipettearm; a er sigtets vinkel på skærmen
  const f=face, q=norm(a-rot), la=f>0?q:norm(Math.PI-q); ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(k*f,k); put(ctx,im,-im.ax,-im.ay); ctx.translate(im.sx,im.sy); ctx.rotate(la); const gi=A.gun[0]; put(ctx,gi,-gi.ax,-gi.ay); ctx.restore(); light(x,y-24,90,'#cfe0ff',.8);
}
/* ---------- 6. centrifugen ---------- */
const cen={id:'cen',name:'Centrifugen',sub:'Løb rundt i en tromle',text:'Du er fanget i en centrifuge og kan løbe hele vejen rundt på væggen. Saml 16 reagensglas, mens armene fejer forbi.',keys:'A og D løber, mellemrum hopper, S dukker, musen sigter, venstre klik skyder',tkeys:'Peg derhen, du vil løbe, med venstre finger. Højre skyder. HOP er knappen',btn:['jump','HOP'],goal:'Glas',amb:[190,200,225],need:16,noTime:true,
  pic:()=>art.tube,
  init(g){ Object.assign(g,{R:VH*.445,th:Math.PI/2,h:0,vh:0,w:0,face:1,r:10,cool:0,arms:[{a:-.6,v:.85,low:1},{a:2.6,v:.85,low:1}],lock:0,spin:0,run:0,sp:3,a:0}); this.glass(g); this.glass(g); this.pos(g); },
  glass(g){ let a; do a=rnd(0,TAU); while(Math.abs(norm(a-g.th))<1.1||g.items.some(i=>Math.abs(norm(a-i.a))<.8)); g.items.push({a,h:rnd(18,70)}); },
  pt(g,a,h){ return {x:VW/2+Math.cos(a)*(g.R-h),y:VH/2+Math.sin(a)*(g.R-h)}; },
  pos(g){ Object.assign(g,this.pt(g,g.th,g.h+22)); },
  step(g,dt,c){ const up=Math.sin(g.th)<-.15; let d=0, jump=c.jump, duck=c.y>.5; if(sticks()){ const tx=Math.sin(g.th), ty=-Math.cos(g.th), t=c.x*tx+c.y*ty, o=c.x*Math.cos(g.th)+c.y*Math.sin(g.th); d=Math.abs(t)>.3?Math.sign(t):0; duck=o>.75; jump=jump||o<-.8; } else { const k=Math.sign(c.x); if(!k) g.lock=0; else { if(g.lock===0||g.k!==k) g.lock=up?-1:1; d=k*g.lock; } g.k=k; }
    duck=duck&&g.h<=0; g.duck=duck; g.w=lerp(g.w,duck?0:d*185,1-Math.exp(-11*dt)); if(d) g.face=d; const drift=Math.sin(g.t*.22)*.22; g.spin+=drift*dt; g.th=norm(g.th-(g.w/g.R)*dt+(g.h<=0?drift*dt:0)); g.run+=Math.abs(g.w)*dt*.075;
    if(jump&&g.h<=0&&!g.jh){ g.vh=345; tone(260,.12,'square',.05,520); } g.jh=jump; g.vh-=900*dt; if(!jump&&g.vh>130) g.vh=130; g.h+=g.vh*dt; if(g.h<=0){ g.h=0; g.vh=0; } this.pos(g);
    if(g.t>11&&g.arms.length<3) g.arms.push({a:g.th+Math.PI,v:-.5,low:0,new:1.6}); for(const q of g.arms){ if((q.new=(q.new||0)-dt)>0) continue; q.a+=q.v*(1+g.score*.045)*dt; const s=Math.abs(norm(q.a-g.th))*g.R; if(s<11&&(q.low?g.h<22:g.h+(duck?27:46)>36)) hurtG(); }
    g.a=aimFrom(g.x,g.y,c,g.a); g.cool-=dt; if(c.fire&&g.cool<=0&&!g.end){ g.cool=.15; shoot1(g.x+Math.cos(g.a)*20,g.y+Math.sin(g.a)*20,g.a); pew(); } for(const s of g.shots) if(Math.hypot(s.x-VW/2,s.y-VH/2)>g.R||Math.hypot(s.x-VW/2,s.y-VH/2)<22){ s.t=0; puff(s.x,s.y,3,C.med,60); }
    if((g.sp-=dt)<0&&g.foes.length<3){ g.sp=3.4; g.foes.push({k:'blob',th:g.th+Math.PI+rnd(-.8,.8),r:15,hp:3,born:.6,cols:C.green,x:0,y:0}); }
    for(const e of g.foes){ const k=norm(g.th-e.th); e.d=Math.sign(k); if((e.born-=dt)<0) e.th+=e.d*46/g.R*dt; Object.assign(e,this.pt(g,e.th,15)); if(e.born<0&&dist(e,g)<28){ if(g.vh<-60&&g.h>12){ g.vh=300; hitFoe(e,9,e.x,e.y); } else hurtG(); } }
    for(const i of g.items){ const p=this.pt(g,i.a+=drift*dt,i.h); if(Math.hypot(p.x-g.x,p.y-g.y)<27){ i.got=1; g.score+=0; g.n++; tone(700+g.n*50,.14,'triangle',.1,1000+g.n*60); puff(p.x,p.y,12,['#8ff5e0','#fff'],120,{g:0}); } } const n=g.items.filter(i=>i.got).length; g.items=g.items.filter(i=>!i.got); for(let i=0;i<n;i++) if(g.n+g.items.length<this.need) this.glass(g); g.score=g.n; g.p=g.n/this.need; if(g.n>=this.need) won1(); },
  draw(g){ const X=VW/2, Y=VH/2; grad(ctx,0,0,VW,VH,'#141b30','#0c1020'); for(let i=0;i<14;i++) R(ctx,'#1c2540',i*VW/13-30,0,3,VH); disc('#000',X+5,Y+8,g.R+26,.4); disc('#3e4a66',X,Y,g.R+22); disc('#93a4bf',X,Y,g.R+18); disc('#61708f',X,Y,g.R+12); disc('#d2deec',X,Y,g.R+3); disc('#1a2444',X,Y,g.R); disc('#202c52',X,Y,g.R*.78); disc('#28376a',X,Y,g.R*.5);
    for(let i=0;i<24;i++){ const a=i/24*TAU+g.spin; ctx.save(); ctx.translate(X+Math.cos(a)*(g.R+11),Y+Math.sin(a)*(g.R+11)); ctx.rotate(a); rr(ctx,i%2?'#ffc33a':'#262e44',-5,-9,10,18,2); ctx.restore(); }
    for(let i=0;i<8;i++){ const a=i/8*TAU+g.spin, p=this.pt(g,a,0); ctx.strokeStyle='#ffffff10'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(X,Y); ctx.lineTo(p.x,p.y); ctx.stroke(); light(X+Math.cos(a)*g.R*.8,Y+Math.sin(a)*g.R*.8,90,'#9fc0ff',.6); }
    for(const q of g.arms){ const c=Math.cos(q.a), s=Math.sin(q.a), n=q.new>0; ctx.globalAlpha=n?.3+.3*Math.sin(time*20):1; const L=(r0,r1,w,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(X+c*r0,Y+s*r0); ctx.lineTo(X+c*r1,Y+s*r1); ctx.stroke(); }; if(q.low){ L(20,g.R-24,2,'#61708f'); L(g.R-24,g.R-1,12,'#8f1428'); L(g.R-23,g.R-2,7,'#ff4f5f'); L(g.R-22,g.R-3,2,'#ffe0e8'); light(X+c*(g.R-12),Y+s*(g.R-12),50,'#ff3f5a',1,.4); } else { L(20,g.R-37,13,'#0f4a80'); L(20,g.R-38,8,'#3f9cff'); L(20,g.R-39,2.4,'#dff6ff'); for(const k of [.35,.65,.95]) light(X+c*(g.R-40)*k,Y+s*(g.R-40)*k,50,'#3f9cff',1,.3); } ctx.globalAlpha=1; }
    disc('#262e44',X,Y,25); disc('#93a4bf',X,Y,21); disc('#3e4a66',X,Y,16); text(`${g.n}/${this.need}`,X,Y+5,14,'#8ff5e0','center',700);
    for(const i of g.items){ const p=this.pt(g,i.a,i.h); at0(art.tube,p.x,p.y,i.a-Math.PI/2+Math.sin(time*3)*.15,1); light(p.x,p.y,50,'#5fffe0',1,.4); }
    for(const e of g.foes){ const p=this.pt(g,e.th,0), im=E.blob[(time*9|0)%8]; ctx.globalAlpha=e.born>0?.5:1; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(e.th-Math.PI/2); ctx.scale(e.d>0?-1:1,1); put(ctx,foeIm(e,im),-29,-44); ctx.restore(); ctx.globalAlpha=1; } for(const s of g.shots) bolt(s);
    if(!blink()&&g.end>=0){ const p=this.pt(g,g.th,g.h), rot=g.th-Math.PI/2, im=g.h>0?A.jump[(time*8|0)%2]:g.duck?A.duck[0]:Math.abs(g.w)>25?A.run[(g.run*1.6|0)%A.run.length]:A.idle[(time*8|0)%A.idle.length], f=Math.cos(g.a-rot)<0?-1:1; drawSide(p.x,p.y,im,g.a,rot,1,f); } } };
/* ---------- 7. cellens forsvar ---------- */
const cel={id:'celle',name:'Cellens forsvar',sub:'Forsvar midten',text:'Virus angriber fra alle sider. Løb rundt på cellekernen, og skyd dem, før de når ind. Fyld bølgen op, og ryd skærmen.',keys:'Musen styrer og sigter, venstre klik skyder, højre klik eller mellemrum udløser bølgen',tkeys:'Træk med højre finger for at sigte, eller hold den stille for at sigte selv. BØLGE rydder skærmen',btn:['jump','BØLGE'],goal:'Hold ud',amb:[200,195,225],len:36,
  pic:()=>E.virus[0],
  init(g){ Object.assign(g,{hp:6,max:6,th:-1.57,x:VW/2,y:VH/2,r:0,cool:0,spawn:1,charge:0,waves:[],stars:Array.from({length:50},()=>[Math.random(),Math.random(),rnd(4,26)]),a:-1.57}); },
  foe(g,k,a=rnd(0,TAU)){ const X=VW/2, Y=VH/2, c=Math.cos(a), s=Math.sin(a), d=Math.min((X+30)/Math.max(.01,Math.abs(c)),(Y+30)/Math.max(.01,Math.abs(s))), T0=({virus:5.4,phage:6.4,split:8.5,spiral:3.1})[k]*lerp(1,.78,g.t/this.len); g.foes.push({k,a,d,v:(d-70)/T0,t:rnd(0,6),x:X+c*d,y:Y+s*d,...({virus:{hp:1,r:15},phage:{hp:2,r:18,cols:['#a04be6','#e3b0ff']},split:{hp:5,r:25,pts:2,cols:['#4a98f0','#dcf6ff'],onDie:q=>{ for(const u of [-.3,.3]){ this.foe(g,'virus',q.a+u); const n=g.foes[g.foes.length-1]; n.d=q.d+10; } }},spiral:{hp:1,r:11,cols:['#ff9a3d','#ffd08a']}})[k]}); },
  step(g,dt,c){ const X=VW/2, Y=VH/2, t=aimFrom(X,Y,c,g.a), k=norm(t-g.th); g.a=t; g.th=norm(g.th+clamp(k,-7*dt,7*dt)); g.mv=Math.abs(k)>.06; if(g.mv) g.dir=Math.sign(k);
    const hx=X+Math.cos(g.th)*78, hy=Y+Math.sin(g.th)*78; g.cool-=dt; if(c.fire&&g.cool<=0&&!g.end){ g.cool=.12; const a=sticks()?g.th:mouse.on&&Math.hypot(mouse.x-X,mouse.y-Y)>110?Math.atan2(mouse.y-hy,mouse.x-hx):g.th; shoot1(hx+Math.cos(a)*22,hy+Math.sin(a)*22,a,{t:2}); pew(); }
    if(c.jump&&!g.jh&&g.charge>=10&&!g.end){ g.charge=0; g.waves.push({r:70}); shake=9; tone(120,.6,'sawtooth',.14,600); noise(.4,.15,2500); } g.jh=c.jump; for(const w of g.waves){ w.r+=620*dt; for(const e of g.foes) if(e.d<w.r&&!e.dead&&!e.w9){ e.w9=1; hitFoe(e,9,e.x,e.y); } } g.waves=g.waves.filter(w=>w.r<VW);
    if((g.spawn-=dt)<0&&g.t<this.len-6){ g.spawn=lerp(1.05,.42,g.t/this.len); const q=Math.random(); this.foe(g,g.t>12&&q<.15?'split':g.t>7&&q<.33?'phage':g.t>16&&q<.48?'spiral':'virus'); } if(g.t>this.len-6&&!g.last){ g.last=1; popup(X,Y-110,'SIDSTE ANGREB','#ff8ab4'); g.charge=Math.max(g.charge,6); for(let i=0;i<14;i++) this.foe(g,'virus',i/14*TAU); }
    const was=g.score; for(const e of g.foes){ e.t+=dt; e.d-=e.v*dt; if(e.k==='phage') e.a+=.28*dt*(e.t%2<1?1:-1)*2; if(e.k==='spiral') e.a+=Math.sin(e.t*4)*.5*dt; e.x=X+Math.cos(e.a)*e.d; e.y=Y+Math.sin(e.a)*e.d; if(e.d<62+e.r*.5){ e.gone=true; puff(e.x,e.y,18,['#ff8ab4','#fff'],150,{g:0}); g.inv=0; hurtG(); g.inv=Math.min(g.inv,.25); } }
    if(g.score>(g.sc||0)){ g.charge=Math.min(10,g.charge+g.score-(g.sc||0)); g.sc=g.score; } g.p=g.t/this.len; if(g.t>this.len||g.last&&!g.foes.length&&!g.end) won1(); },
  draw(g){ const X=VW/2, Y=VH/2; grad(ctx,0,0,VW,VH,'#2a1038','#101a3c'); for(const [x,y,r] of g.stars){ disc('#ff8ad0',x*VW,y*VH,r,.05); circle('#b06aff',x*VW,y*VH,r,1.2,.12); } for(const q of [130,190,260]) circle('#ffffff',X,Y,q,1,.06);
    for(const w of g.waves) for(const [k,c] of [[12,'#ff5f9766'],[4,'#ffffff']]) circle(c,X,Y,w.r,k); const b=1+Math.sin(time*3)*.02, low=g.hp<=2?.5+.5*Math.sin(time*9):0; disc('#ff8ab4',X,Y,70*b,.18); disc('#7a1d58',X,Y,64*b); disc('#c23a88',X,Y,61*b); disc('#e868ac',X-4,Y-5,52*b); disc('#f79acb',X-10,Y-14,34*b,.6); disc('#5a1a78',X+3,Y+4,26); disc('#8a3ab0',X,Y,22); if(low) disc('#ff2f4f',X,Y,62,low*.45);
    for(let i=0;i<14;i++){ const a=i*.785+time*.8, r=(i%7-3)*5; for(const s of [-1,1]) disc(s>0?'#ffd86a':'#8fe8ff',X+r,Y+Math.sin(a+(i%7)*.7)*9*s,2); } light(X,Y,150,'#ff8ad0',1,.25);
    for(const e of g.foes){ const im=e.k==='spiral'?art.spiral:e.k==='virus'?E.virus[(time*6|0)%2]:E[e.k][(time*8|0)%E[e.k].length], f=Math.cos(e.a)>0?-1:1; if(e.k==='spiral') at0(foeIm(e,im),e.x,e.y,e.a+Math.PI,1); else at0(foeIm(e,im),e.x,e.y,0,1,f); light(e.x,e.y,40,'#ff8a8a',.8,.12); } for(const s of g.shots) bolt(s);
    if(g.end>=0){ const p=[X+Math.cos(g.th)*60,Y+Math.sin(g.th)*60], rot=g.th+Math.PI/2, f=Math.cos(g.a-rot)<0?-1:1; drawSide(p[0],p[1],g.mv?A.run[(time*20|0)%A.run.length]:A.idle[(time*8|0)%A.idle.length],g.a,rot,.85,f); } },
  front(g){ const x=14, y=32, n=g.charge/10; rr(ctx,'#0d1228',x,y,104,11,4); rr(ctx,n>=1&&time*6%2<1?'#fff':'#ff8ab4',x+2,y+2,100*n,7,3); text(n>=1?'BØLGE KLAR':'BØLGE',x+110,y+10,10,'#ff8ab4'); } };
const PK={petri:'Venstre pind går, højre pind sigter, {s} skyder, {dash} er dash',fald:'Venstre pind styrer, pind ned dykker, {f} bremser, højre pind sigter, {s} skyder',cen:'Peg venstre pind derhen, du vil løbe, {u} hopper, pind ud mod kanten dukker, højre pind sigter, {s} skyder',celle:'Højre pind styrer og sigter, {s} skyder, {f} eller {u} udløser bølgen'};
const keys=k=>pad.on?PK[k.id].replace(/\{(\w+)\}/g,(_,q)=>label(q)):touch?k.tkeys:k.keys;
const list=[petri,fald,cen,cel];
/* ---------- ramme ---------- */
function start(k){ audioOn(); if(!on()) keepCam={x:cam.x,y:cam.y}; cur=k; parts=[]; texts=[]; cam.x=cam.y=0; shake=flash=0; g={t:0,end:0,hp:5,max:5,inv:0,score:0,n:0,dashT:0,dashC:0,x:0,y:0,r:10,p:0,foes:[],shots:[],bad:[],items:[]}; k.init(g); input0(); $('kon').style.display='none'; $('menu').style.display='none'; playing=true; document.activeElement?.blur?.(); }
const on=()=>!!cur;
function leave(){ cur=g=null; playing=false; parts=[]; texts=[]; shots=[]; shake=flash=0; if(keepCam){ cam.x=keepCam.x; cam.y=keepCam.y; } input0(); $('kon').style.display='none'; $('menu').style.display=''; }
function pause1(){ if(!playing) return; playing=false; input0(); show('Pause: '+cur.name,cur,'Fortsæt'); }
function finish(){ playing=false; input0(); const w=g.end>0, i=list.indexOf(cur), t=`${Math.round(g.t)} sekunder`; if(w){ done[cur.id]=1; try{ localStorage.setItem('foxenfield-koncepter',JSON.stringify(done)); }catch{} } show(w?`${cur.name} er klaret på ${t}!`:`${cur.name}: du holdt i ${t}. Prøv igen!`,w&&list[i+1]?list[i+1]:cur,w&&list[i+1]?`Næste: ${list[i+1].name}`:'Prøv igen'); g.over=1; }
function show(msg,main,label){       // oversigten bruges også som pauseskærm
  const K=$('kon'), mk=(t,x,c)=>{ const e=document.createElement(t); if(x) e.textContent=x; if(c) e.className=c; return e; }; K.style.display='flex'; $('menu').style.display='none'; $('kmsg').textContent=msg||'Fire korte forsøg på 30-40 sekunder. De påvirker ikke dit fremskridt.';
  const row=$('kbtn'); row.replaceChildren(); if(main){ const b=mk('button',label); b.onclick=()=>{ if(label==='Fortsæt'){ K.style.display='none'; playing=true; } else start(main); }; row.append(b); if(label!=='Prøv igen'&&cur){ const c=cur, q=mk('button','Forfra'); q.onclick=()=>start(c); row.append(q); } } const l=mk('button','Til menuen'); l.id='kout'; l.onclick=leave; row.append(l);
  $('kgrid').replaceChildren(...list.map(k=>{ const b=mk('button','','kcard'); if(k===cur) b.setAttribute('aria-current','true'); b.append(picture(k.pic()),mk('b',k.name),mk('i',done[k.id]?`${k.sub}, klaret`:k.sub),mk('small',k.text),mk('em',keys(k))); b.onclick=()=>start(k); return b; })); K.scrollTop=0;
}
function step(dt){
  time+=dt; music(dt); shake=Math.max(0,shake-dt*22); flash-=dt; dashReq-=dt; g.t+=g.end?0:dt; g.inv-=dt; g.dashT-=dt; g.dashC-=dt; const c=ctl(); if(g.end){ c.fire=c.act=c.jump=false; c.x=c.y=0; }
  if(g.end>=0) cur.step(g,dt,c); common(dt); if(g.end&&(g.endT-=dt)<0) finish();
}
function steps(dt){ const n=Math.max(1,Math.round(dt*120)); for(let i=0;i<n&&playing;i++) step(dt/n); }
function render1(){
  lights=[]; const q=shake>0?shake*.5:0, cx=Math.round((cam.x+rnd(-q,q))*S)/S, cy=Math.round((cam.y+rnd(-q,q))*S)/S; ctx.setTransform(S,0,0,S,0,0); ctx.globalAlpha=1; ctx.imageSmoothingEnabled=true; R(ctx,'#05060c',0,0,VW,VH); ctx.translate(-cx,-cy); cur.draw(g);
  for(const p of parts){ ctx.globalAlpha=Math.min(1,p.t/p.m*2); dot(ctx,p.c,p.x,p.y,Math.max(.4,p.s*.6*Math.min(1,p.t/p.m*1.6))); } ctx.globalAlpha=1; shine(cur.amb,cx,cy);
  if(flash>0) R(ctx,`rgba(255,70,110,${flash*.8})`,0,0,VW,VH); for(const t of texts){ ctx.globalAlpha=Math.min(1,t.t*2); text(t.s,clamp(t.x-cam.x,60,VW-60),t.y-cam.y,14,t.c,'center',700); } ctx.globalAlpha=1;
  for(let i=0;i<g.max;i++) put(ctx,i<g.hp?I.heart:I.heart0,10+i*20,8); cur.front?.(g); const w=Math.min(220,VW*.28), x=VW/2-w/2; rr(ctx,'#0a0c1c',x-2,10,w+4,12,5); if(g.p>0) rr(ctx,'#8ff5e0',x,12,Math.max(6,w*clamp(g.p,0,1)),8,3.5); text(cur.goal,VW/2,36,11,'#e9f1ff','center'); text(String(g.score),VW-14,24,18,'#ffd86a','right',700);
  if(g.t<4&&!g.end){ ctx.globalAlpha=Math.min(1,(4-g.t)*2); text(cur.name,VW/2,VH*.3,26,'#ffc33a','center',700); const k=keys(cur).split(/(?<=,) |(?<=\.) /); let l='', y=VH*.3+22; for(const p of [...k,null]){ if(p===null||l.length+p.length>58){ text(l.trim(),VW/2,y,12,'#e9f1ff','center'); y+=16; l=''; } l+=(p||'')+' '; } ctx.globalAlpha=1; }
  if(g.end) text(g.end>0?'KLARET!':'AV!',VW/2,VH*.42,34,g.end>0?'#7dffb0':'#ff5f6f','center',700);
  if(touch&&!pad.on&&playing) hudT(); else if(playing&&mouse.on&&!pad.on){ for(const [r,c] of [[4.2,'#0a0c1c'],[3,'#fff'],[1.5,'#ff3f7f']]) dot(ctx,c,mouse.x,mouse.y,r); }
  if(showFps) text(`${Math.round(fps)} fps   ${cv.width} x ${cv.height}   ${work.toFixed(1)} ms`,VW-10,VH-12,10,'#9fb0d8','right'); GPU?.flush();
}
const BTN=()=>[VW-162,VH-46,30], PAUSE=()=>[VW-70,22,16];
function hudT(){ const stick=(f,c,col)=>{ const x=f?f.x0:c[0], y=f?f.y0:c[1]; ring(x,y,STICK,'#0d1228','#9fb0d8',f?.4:.26); let dx=0,dy=0; if(f){ dx=f.x-f.x0; dy=f.y-f.y0; const d=Math.hypot(dx,dy)||1, k=Math.min(d,STICK)/d; dx*=k; dy*=k; } ring(x+dx,y+dy,17,col,'#fff',f?.8:.45); }; if(cur!==cel) stick(finger('move'),MOVE(),'#4a5a94'); stick(finger('aim'),AIM(),C.med[0]);
  if(cur.btn){ const [x,y,r]=BTN(), ok=cur.btn[0]!=='dash'||g.dashC<=0; ring(x,y,r,finger('jump')?'#4a5a94':'#0d1228',ok?'#ffc33a':'#5a648c',.7); ctx.globalAlpha=1; text(cur.btn[1],x,y+4,10,ok?'#fff':'#8f9cc4','center',700); } const [x,y,r]=PAUSE(); ring(x,y,r,'#0d1228','#9fb0d8',.6); ctx.globalAlpha=1; R(ctx,'#fff',x-5.5,y-6,4,12); R(ctx,'#fff',x+1.5,y-6,4,12); }
function touch1(e){ if(!playing) return; const [x,y]=local(e), p=PAUSE(), b=BTN(); let role=''; if(Math.hypot(x-p[0],y-p[1])<28) return pause1(); if(cur.btn&&Math.hypot(x-b[0],y-b[1])<b[2]+7){ role=cur.btn[0]==='dash'?'':'jump'; if(!role){ dashReq=.12; return; } } role||=x<VW*.46&&cur!==cel?'move':'aim'; if(finger(role)) return; fingers.set(e.pointerId,{x,y,x0:x,y0:y,role}); }
$('konb').addEventListener('click',e=>{ e.stopPropagation(); $('konb').blur(); show(); });
return {get on(){ return on(); },get g(){ return g; },get cur(){ return cur; },list,start,leave,show,pause:pause1,step:steps,render:render1,touch:touch1,keys(){ [...$('kgrid').querySelectorAll('em')].forEach((e,i)=>e.textContent=keys(list[i])); },kit:{H,art,at0,foot,disc,circle,mix,ctl,norm}};
})();

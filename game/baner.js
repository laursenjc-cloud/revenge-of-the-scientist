'use strict';
/* ================= BANER MED EGEN SPILTYPE =================
   ship: Mikroskopskibet (rumskib fra siden), top: Nattevagten (oppefra), surf: Blodbanen (surf fra siden).
   De bruger hovedspillets P, enemies, shots, spores, items, boss, våben, power-ups, laboratorium og HUD.
   En spiltype har build() (faste ting), init() (ny bane), respawn(), step(dt,c,dead), draw() og evt. front().
   Fjender har som i resten af spillet fødderne i (x,y); foe() laver dem ud fra midten og radius. */
window.SP=(()=>{
const {H,at0,foot,disc,circle,mix,ctl,norm}=KON.kit, KA=KON.kit.art, TAU=Math.PI*2, cy=e=>e.y-e.h/2, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const RAD={blob:13,virus:15,phage:19,drone:17,split:26,tardi:32,mold:22,turret:15,moeba:62,chief:40,clot:60};
let M=null, mode=null;               // M: banens tilstand
const art=hiRes(()=>({
  ship:spr(112,72,s=>{ s.cap(38,60,74,60,3,3,C.steel).cap(44,52,42,60,1.6,1.6,C.steel).cap(66,52,70,60,1.6,1.6,C.steel).rect(30,49,52,5,C.steel[2]).rect(30,49,52,1.4,C.steel[4]);
    s.cap(8,36,20,36,7,9,['#1a1f36','#2a3154','#3e4a78']).cap(22,36,76,36,12,10,['#3e4a66','#93a4bf','#d2deec','#f4f8ff']).rect(27,25.5,3,21,C.gold[2]).rect(68,26,3,20,C.gold[2]);
    s.ell(82,38,9,12,C.blue).cap(82,48,88,58,3.8,2.6,C.steel).ell(50,44,6,6,['#1a1f36','#2a3154','#4a5688']).ell(50,44,2.4,2.4,C.gold); s.cap(34,40,36,50,3.4,3.4,C.steel); }),
  tube:KA.tube, rbc:KA.rbc,
  fedt:[0,1,2].map(v=>spr(72,72,s=>{ const n=seeded(40+v); s.ell(36,36,32,31,v===2?['#4a0c14','#8a2228','#c4483e','#f09a74']:['#6e3f08','#b97a18','#ecb63c','#ffe99a']); for(let i=0;i<7;i++){ const a=n()*TAU, q=12+n()*13; s.ell(36+Math.cos(a)*q,36+Math.sin(a)*q,4+n()*5,4+n()*4,v===2?['#7a1a20','#a83434','#d8604c','#ffb48c']:['#9a640e','#d89c28','#ffd35e','#fff4c0']); } })),
  tardi:spr(74,60,s=>{ const B=['#7a4a30','#b07a56','#e0b48c','#ffe6c8']; for(const x of [18,32,46]) for(const y of [8,52]) s.cap(x,30,x+3,y,8,5.5,B).ell(x+4,y,2.6,2.6,['#4a2a18','#6e4630']); s.cap(16,30,48,30,17,17,B).ell(60,30,11,12,B); for(const x of [16,28,40]) s.rect(x,14,2,32,'#b07a56'); s.ell(66,25,2.6,2.8,['#fff'],INK).ell(66,35,2.6,2.8,['#fff'],INK).ell(67,25,1.2,1.3,['#b3123c']).ell(67,35,1.2,1.3,['#b3123c']); }),
  moeba:spr(170,160,s=>{ const B=['#32125e','#5a2a9e','#8a52d8','#b98af8','#e2c8ff']; for(let i=0;i<13;i++){ const a=i/13*TAU+.3; s.cap(85,80,85+Math.cos(a)*(56+i%3*7),80+Math.sin(a)*(52+i%4*5),26,9+i%3*2,B); } s.ell(85,80,52,48,B); for(const [x,y,q] of [[52,58,8],[118,104,10],[108,44,6],[60,112,7],[92,122,5]]) s.ell(x,y,q,q,['#ffb0e8','#ffd8f6','#ffffff']); s.ell(92,84,24,22,['#1c0638','#3a1068','#5a2090']).ell(86,76,8,6,['#a070e0']);
    s.ell(44,66,9,10,['#fff'],INK).ell(44,94,9,10,['#fff'],INK).ell(40,67,4,5,['#b3123c']).ell(40,93,4,5,['#b3123c']).cap(34,54,54,58,2.4,2,['#1c0638']).cap(34,106,54,102,2.4,2,['#1c0638']); }),
  chief:spr(124,124,s=>{ for(const a of [.785,2.356,3.927,5.498]){ const x=62+Math.cos(a)*44, y=62+Math.sin(a)*44; s.cap(62,62,x,y,7,6,C.steel).ell(x,y,13,13,['#1a1f36','#2a3154','#3e4a78']).ell(x,y,4,4,C.gold); } s.ell(62,62,33,33,['#3e4a66','#6f80a4','#a9b8d4','#e4ecf8']).ell(62,62,25,25,['#1a1f36','#262e4e','#38446e']); for(let i=0;i<8;i++){ const a=i*.785; s.ell(62+Math.cos(a)*29,62+Math.sin(a)*29,2,2,C.gold); } s.ell(66,62,13,13,['#7a0c1c','#c01c34','#ff4f5f','#ffc0b0']).ell(69,62,5,5,['#fff']); }),
  clot:spr(180,170,s=>{ const n=seeded(9), R1=['#6a0a18','#a01828','#d03040','#ff7a78']; for(let i=0;i<46;i++){ const a=n()*TAU, d=Math.sqrt(n())*58; s.ell(90+Math.cos(a)*d,85+Math.sin(a)*d*.95,17,14,R1).ell(90+Math.cos(a)*d,85+Math.sin(a)*d*.95,7,5,['#7a0c1c','#98142a']); } for(let i=0;i<13;i++){ const a=n()*TAU, b=a+2.2+n()*1.6; s.cap(90+Math.cos(a)*68,85+Math.sin(a)*64,90+Math.cos(b)*68,85+Math.sin(b)*64,1.8,1.4,['#c9a050','#ffe6a0']); }
    s.ell(66,72,14,12,['#fff2c0','#ffffff'],INK).ell(114,72,14,12,['#fff2c0','#ffffff'],INK).ell(69,75,5.5,6,['#1a0408']).ell(111,75,5.5,6,['#1a0408']).cap(48,54,80,66,3.4,3,['#3a040c']).cap(132,54,100,66,3.4,3,['#3a040c']).cap(66,108,114,108,8,8,['#2a0408']); for(const x of [66,78,90,102,114]) s.cap(x,101,x,107,2.6,.8,['#fff2c0']); }),
  kalk:spr(44,44,s=>{ s.rect(1,1,42,42,'#b8aa88').rect(1,1,42,3,'#fff6dc').rect(1,40,42,3,'#7a6c4c'); for(const [x,y,q] of [[11,12,6],[30,10,5],[22,25,8],[9,32,5],[35,32,6]]) s.ell(x,y,q,q,['#a08e66','#e8dcb8','#fff8e4']).ell(x,y,q*.4,q*.4,['#8a7a54']); })
}));
/* ---------- fælles ---------- */
function foe(k,x,y,o={}){ const q=o.r||RAD[k], e=makeEnemy(k,x,y+q); e.w=q; e.h=q*2; e.r=q; e.t=x*.01%6; Object.assign(e,o); enemies.push(e); return e; }
const setY=(e,y)=>e.y=y+e.h/2;
function ouch(){ const a=P.hp, b=P.shield; hurt(0); P.vx=P.vy=0; return a!==P.hp||b!==P.shield; }
const aided=()=>touch||pad.on;
function aim(x,y,c,def){             // vinkel og afstand til det, der sigtes på. På controller og touch: pindens retning, ellers lige ud
  if(!aided()) return mouse.on?{a:Math.atan2(mouse.y+cam.y-y,mouse.x+cam.x-x),l:Math.hypot(mouse.x+cam.x-x,mouse.y+cam.y-y)}:{a:def,l:150};
  const a=c.drag??def, l=AIML;
  if(pad.on){ mouse.x=x+Math.cos(a)*l-cam.x; mouse.y=y+Math.sin(a)*l-cam.y; mouse.on=true; } else mouse.on=false; return {a,l};
}
function fire(x,y,q,vx=0){ if(!spend()) return; const w=CELLS[sel], k=sel; for(const d of fan(k)){ const a=q.a+d*.8; shots.push({x,y,vx:Math.cos(a)*w.v*1.15+vx,vy:Math.sin(a)*w.v*1.15,t:k===3?.5:1.4,k,through:pierce(k),d:0}); } puff(x,y,3,w.c,70,{a:q.a,g:0}); shotSound(k); }
function strike(e,s,m=1){ M.from=e; hit(e,wdmg(s.k)*m,s.k,s.x,s.y); e.alert=true; if(s.k===1) zap(e); if(s.k===2){ const R1=70*(up('w2')>0?1.35:1); rings.push({x:s.x,y:s.y,t:.35,r:R1,c:'#7dff8c'}); puff(s.x,s.y,24,CELLS[2].c,200,{g:0}); noise(.25,.16,900); shake=Math.max(shake,5); for(const q of [...enemies]) if(q!==e&&q.hp>0&&Math.hypot(q.x-s.x,cy(q)-s.y)<R1+q.w) damage(q,wdmg(2)*.6,q.x,cy(q)); } }
const ram=(e,n)=>{ M.from=e; damage(e,n,e.x,cy(e)); };
function stepShots(dt,block){
  for(const s of shots){ s.t-=dt;
    for(let k=0;k<2&&s.t>0;k++){ s.x+=s.vx*dt/2; s.y+=s.vy*dt/2; if(block(s)){ s.t=0; puff(s.x,s.y,5,CELLS[s.k].c,90,{g:0}); noise(.04,.02,2400); break; }
      for(const e of enemies) if(e.hp>0&&!e.off&&e!==s.last&&Math.hypot(e.x-s.x,cy(e)-s.y)<e.r+5){ if(s.through){ s.through--; s.last=e; } else s.t=0; strike(e,s,mode.mul?.(e)??1); break; }
      if(s.t>0) for(const o of spores) if(o.t>0&&Math.hypot(o.x-s.x,o.y-s.y)<12){ o.t=0; if(!(s.k===3&&up('w3')>2)) s.t=0; puff(o.x,o.y,8,['#ff7a3a','#ffe0a0'],110,{g:0}); break; } } }
  shots=shots.filter(s=>s.t>0); enemies=enemies.filter(e=>e.hp>0&&!e.gone); for(const e of enemies) if(!e.r) adopt(e);
}
function adopt(e){ e.r=RAD[e.k]||14; e.w=e.r; e.h=e.r*2; const f=M.from; mode.adopt?.(e,f); }
const slow=()=>1;
function clocks(e,dt){ e.flash-=dt; if(e.stun>0) e.stun-=dt; }
const orbAt=(x,y,a,v,o={})=>spores.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:6,r:5,...o});
function stepSpores(dt,block,q){ for(const o of spores){ o.x+=o.vx*dt; o.y+=o.vy*dt; o.t-=dt; if(o.t>0&&block(o)) o.t=0; else if(o.t>0&&Math.hypot(o.x-P.x,o.y-P.y)<o.r+q&&!(P.dashT>0)){ o.t=0; ouch(); } } spores=spores.filter(o=>o.t>0); }
function stepItems(dt,q=24){ for(const i of items){ const dx=P.x-i.x, dy=P.y-i.y, d=Math.hypot(dx,dy)||1, pull=i.k==='dish'&&(i.extra?900:perk(1)?130:56); if(d<pull){ const v=Math.min(d,(i.extra?430:380)*dt); i.x+=dx/d*v; i.y+=dy/d*v; } if(d<q&&!(i.k==='coffee'&&P.hp>=maxHp())) take(i); } items=items.filter(i=>!i.got); }
function smalls(dt){ for(const p of parts){ p.t-=dt; p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; } parts=parts.filter(p=>p.t>0); for(const t of texts){ t.t-=dt*.7; t.y-=22*dt; } texts=texts.filter(t=>t.t>0); for(const a of arcs) a.t-=dt; arcs=arcs.filter(a=>a.t>0); for(const q of rings) q.t-=dt; rings=rings.filter(q=>q.t>0); for(const g of ghosts) g.t-=dt; ghosts=ghosts.filter(g=>g.t>0); }
function save(o,x,y){ spawn=o; P.hp=Math.min(maxHp(),P.hp+1); popup(x,y,'Data gemt','#7dffb0'); tone(520,.12,'square',.07); tone(780,.2,'square',.07,780,.12); }
function ability(dt,on,cost=30,back=24){ const ok=on&&(P.atp>0||P.ammo>(M.act?1:18)); if(ok&&!M.act) mode.actOn?.(); M.act=ok; if(ok){ if(P.atp<=0) P.ammo=Math.max(0,P.ammo-cost/(1+.25*up('fly'))*dt); } else P.ammo=Math.min(100,P.ammo+back*dt); return ok; }
function dash(c,sp,len,fx=1,fy=0){ if(!c.dash||P.dashC>0) return; const n=Math.hypot(c.x,c.y); P.dashT=len; P.dashC=dashTime()+len; M.dx=(n?c.x/n:fx)*sp; M.dy=(n?c.y/n:fy)*sp; tone(300,.16,'sawtooth',.06,900); noise(.12,.06,2600); }
function fight(k,x,y){ bossState='fight'; boss=foe(k,x,y); boss.t=0; boss.cd=1.6; boss.n=0; tone(70,1.2,'sawtooth',.16,35); shake=8; return boss; }
function put1(k,x,y,o){ itemSpawns.push({k,x,y,...o}); }
/* ================= MIKROSKOPSKIBET ================= */
const SH=440, SHZ=[{x:0,bg:[[10,42,74],[26,16,64]],w:[[255,154,176],[194,58,92],[138,31,68],[90,18,54]],c:'#3fd8c8',n:'Vanddråben'},{x:5600,bg:[[14,46,34],[20,26,20]],w:[[216,240,122],[122,150,44],[78,98,30],[42,56,18]],c:'#8fe04a',n:'Biofilmen'},{x:11200,bg:[[40,30,70],[16,20,54]],w:[[226,240,255],[122,150,214],[70,88,160],[34,42,96]],c:'#9fc4ff',n:'Krystalhulen'},{x:16800,bg:[[70,24,44],[28,12,44]],w:[[255,200,140],[214,104,64],[142,52,44],[80,24,38]],c:'#ff9a5a',n:'Strømmen'}];
const ship={L:22400,V:150,cps:[5500,11100,16700,22000],
  keys:()=>pad.on?`Venstre pind flyver, højre pind sigter, ${label('s')} skyder|${label('f')} gør verden langsom, ${label('dash')} er et sikkert ryk`:touch?'Venstre finger flyver, højre finger skyder|SKARPHED gør verden langsom, lynet er et sikkert ryk':`${label('l')}/${label('r')}/W/${label('d')} flyver, musen sigter, ${label('s')} skyder|Hold ${label('f')} for at gøre verden langsom. ${label('dash')} er et sikkert ryk`,
  wall(x,top){ const b=(a,z)=>clamp((x-a)/500,0,1)*clamp((z-x)/500,0,1), p=top?0:Math.PI; let h=24+8*Math.sin(x*.011+(top?0:2))+5*Math.sin(x*.027); h+=b(5700,11000)*(62+46*Math.sin(x*.0052+p))+b(11300,16600)*(34+16*Math.sin(x*.0037+p))+b(17000,21600)*(40+34*Math.sin(x*.0061+p)); for(const q of this.pockets) if(q.top===top) h-=q.h*clamp((130-Math.abs(x-q.x))/50,0,1); return Math.max(8,h); },
  pockets:[{x:8300,top:true,h:80},{x:13900,top:false,h:30}],
  clear(x,y,r=0){ return y-r>this.wall(x,true)&&y+r<SH-this.wall(x,false); },
  build(){ const Q=this.q=[], A=(k,x,y,o)=>Q.push({k,x,y,...o}), wave=(n,x,y,a=40)=>{ for(let i=0;i<n;i++) A('virus',x+i*46,y,{a}); }, arcD=(x,y,n,a=0,f=.5)=>{ for(let i=0;i<n;i++) put1('dish',x+i*30,y+Math.sin(i*f)*a); }, wallY=(x,top)=>top?this.wall(x,true)+14:SH-this.wall(x,false)-14, grow=(k,x,top)=>A(k,x,wallY(x,top),{top});
    this.kalk0=[]; const K=(x,y)=>this.kalk0.push({x,y,hp:4}), pillar=(x,gap=-1,n=2)=>{ const a=this.wall(x,true)-20, b=SH-this.wall(x,false)+20; let r=0; for(let y=a+22;y<b+22;y+=44,r++) if(r<gap||r>=gap+n) K(x,y); }, shell=(x,y,k,o)=>{ for(const [a,b] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]) K(x+a*44,y+b*44); put1(k,x,y,o); };
    // 1. vanddråben
    arcD(700,220,8,40); wave(5,1050,150); wave(5,1500,300); A('drone',2000,150); A('drone',2060,300); arcD(2150,220,8,70); A('phage',2500,120); A('phage',2620,320); put1('multi',2800,220); wave(6,3000,220,80); A('split',3500,150); A('split',3620,300); arcD(3700,320,8,30); put1('coffee',4000,110); A('drone',4100,220); A('phage',4250,140); A('phage',4300,300); shell(4650,300,'gold',{id:'4,a'}); wave(6,4850,130,30); wave(6,4950,320,30); put1('shield',5350,220);
    // 2. biofilmen
    for(const [x,t] of [[6300,1],[6620,0],[6950,1],[7300,0],[7360,1],[7800,0],[8700,1],[8900,0],[9350,1],[9700,0],[9760,1],[10200,0],[10500,1]]) grow('mold',x,!!t); for(let i=0;i<11;i++){ const x=6100+i*430; const m=(this.wall(x,true)+SH-this.wall(x,false))/2; for(let j=0;j<4;j++) put1('dish',x+j*26,m); if(i%2) A('split',x+200,m); else wave(3,x+180,m,22); } put1('gold',8300,46,{id:'4,b'}); put1('adr',7600,(this.wall(7600,true)+SH-this.wall(7600,false))/2); put1('coffee',9500,(this.wall(9500,true)+SH-this.wall(9500,false))/2); put1('atp',10700,220);
    // 3. krystalhulen
    for(const [x,g,n] of [[11900,3,3],[12500,1,3],[13100,-9,0],[13160,4,2],[14500,2,2],[15000,-9,0],[15060,-9,0],[15600,1,2],[15900,4,2],[16200,-9,0]]) pillar(x,g,n); for(const [x,t] of [[12200,1],[12800,0],[14150,1],[14750,0],[15350,1],[15750,0]]) grow('turret',x,!!t); for(const [x,y] of [[12350,220],[13500,150],[13620,300],[14800,220],[15400,250]]) A('tardi',x,y); shell(13900,330,'life',{}); arcD(12000,220,6,30); arcD(13300,120,8,20); arcD(14250,230,7,40); arcD(15150,150,7,30); put1('shield',14600,220); put1('multi',15250,320); put1('coffee',16400,220); wave(5,16350,150,30);
    // 4. strømmen
    this.flows=[{a:17300,b:17900,f:-1},{a:18200,b:18900,f:1},{a:19300,b:19800,f:-1},{a:19800,b:20300,f:1},{a:20700,b:21300,f:-1}]; this.beams=[17700,18500,19300,19550,20300,20500,21100].map((x,i)=>({x,s:i*.37}));
    for(const [x,y] of [[17200,140],[17250,300],[18000,220],[19000,140],[19050,300],[20050,220],[20900,150],[20950,290]]) A(x%100?'phage':'drone',x,y); wave(7,17450,220,60); wave(7,18600,220,70); wave(8,20400,220,60); A('split',18150,150); A('split',19700,280); A('tardi',18900,220); A('tardi',21350,220); arcD(17350,150,8,30); arcD(18300,290,8,30); arcD(19400,150,8,40); arcD(20750,220,9,60); put1('gold',20420,220,{id:'4,c'}); put1('adr',18050,300); put1('atp',19150,220); put1('coffee',21500,150); put1('shield',21600,290);
    Q.sort((a,b)=>a.x-b.x); this.cells=Array.from({length:30},(_,i)=>{ const n=seeded(i+5); return {x:n()*2000,y:n(),z:.12+n()*.48,r:12+n()*50}; }); },
  init(){ spawn={x:0,y:SH/2}; Object.assign(M,{cp:0,off:0}); this.place(); },
  respawn(){ this.place(); },
  place(){ cam.x=spawn.x; M.v=0; M.act=false; M.cp=this.cps.filter(x=>x<=spawn.x).length; M.kalk=this.kalk0.map(k=>({...k})); M.i=this.q.findIndex(e=>e.x>spawn.x+(spawn.x?500:0)); if(M.i<0) M.i=this.q.length; P.x=cam.x-50; P.y=spawn.y; P.vx=P.vy=0; M.in=1; this.view(1); },
  view(k){ const y=VH>=SH?(SH-VH)/2:clamp(P.y-VH/2,0,SH-VH); cam.y=lerp(cam.y,y,k); },
  adopt(e,f){ e.a=30; e.y0=f?cy(f)+(e.dir||1)*22:cy(e); setY(e,e.y0); e.k='virus'; e.minion=true; },
  actOn(){ tone(900,.4,'sine',.08,220); },
  hitKalk(s){ for(const k of M.kalk) if(k.hp>0&&Math.abs(k.x-s.x)<24&&Math.abs(k.y-s.y)<24){ k.hp-=(s.k===2?9:1)*wdmg(s.k); k.f=.08; if(k.hp<=0) this.crack(k); return true; } return false; },
  crack(k){ k.hp=0; puff(k.x,k.y,20,['#e8dcb8','#fff8e4','#a08e66'],150); noise(.12,.1,1200); tone(150,.12,'square',.07,60); },
  step(dt,c,dead){
    const act=ability(dt,c.act&&!dead,34), w=dt*(act?.4:1); M.w=w; M.v=lerp(M.v,dead?0:bossState==='fight'?95:this.V,1-Math.exp(-2*dt)); const adv=M.v*w; cam.x+=adv; this.view(1-Math.exp(-5*dt)); const X=cam.x;
    for(const b of this.flows) if(P.x>b.a&&P.x<b.b) P.y+=b.f*92*w;
    if(!dead){ P.x+=adv; const sp=P.adr>0?1.3:1, k=1-Math.exp(-9*dt); dash(c,560,.26); if(P.dashT>0){ P.dashT-=dt; P.vx=M.dx; P.vy=M.dy; puff(P.x-30,P.y,2,['#8fe8ff','#fff'],50,{g:0}); } else { P.vx=lerp(P.vx,c.x*235*sp,k); P.vy=lerp(P.vy,c.y*250*sp,k); }
      if(M.in>0){ M.in-=dt; P.x=lerp(X-50,X+VW*.2,1-Math.max(0,M.in)); P.inv=Math.max(P.inv,.2); } else P.x=clamp(P.x+P.vx*dt,X+54,X+VW*.82); P.y+=P.vy*dt;
      const t=this.wall(P.x,true)+19, b=SH-this.wall(P.x,false)-21; if(P.y<t){ P.y=t; ouch(); P.vy=80; } if(P.y>b){ P.y=b; ouch(); P.vy=-80; }
      for(const q of M.kalk) if(q.hp>0&&Math.abs(q.x-P.x)<44&&Math.abs(q.y-P.y)<32){ if(!(P.dashT>0)) ouch(); this.crack(q); }
      for(const q of this.beams) if(Math.abs(q.x-P.x)<16&&this.beam(q)===2) ouch();
      const q=aim(P.x+36,P.y,c,0); q.a=clamp(q.a,-1.25,1.25); M.a=q.a; P.cool-=dt; if(c.fire&&P.cool<=0) fire(P.x+40+Math.cos(q.a)*12,P.y+2+Math.sin(q.a)*12,q,M.v*(w/dt)); }
    while(M.i<this.q.length&&this.q[M.i].x<X+VW+60){ const {k,x,y,...o}=this.q[M.i++], e=foe(k,x,y,o); e.y0=y; e.cd=1+Math.random(); e.v0=x; }
    stepShots(dt,s=>!this.clear(s.x,s.y)||this.hitKalk(s)||s.x>X+VW+40); stepSpores(w,o=>!this.clear(o.x,o.y)||o.x<X-20,12); stepItems(dt,30);
    for(const e of enemies){ clocks(e,w); const d=w*slow(e)*D.spd; if(!(e.stun>0)){ e.t+=d; this.think(e,d,w); } else if(!e.hang) e.x+=adv; if(e.x<X-90) e.gone=true; if(!dead&&dist({x:e.x,y:cy(e)},P)<e.r+13){ if(P.dashT>0){ if(!(e.dz>time)){ e.dz=time+.4; ram(e,4); } } else if(ouch()&&e!==boss) ram(e,3); } }
    for(const k of M.kalk){ k.f-=dt; } if(M.cp<this.cps.length&&X+VW*.2>this.cps[M.cp]&&!dead){ save({x:this.cps[M.cp]-VW*.2|0,y:SH/2},P.x,P.y-40); M.cp++; }
    if(bossState==='wait'&&X>this.L){ fight('moeba',X+VW+90,SH/2); } if(bossState==='dead'&&!dead&&(M.out+=dt)>3.2) win();
    M.p=clamp(X/this.L,0,1);
  },
  think(e,d,w){ const X=cam.x, f=M.v*w, y=cy(e), sx=e.x-X, fire1=(v,n=1,s=.2)=>{ const a=Math.atan2(P.y-y,P.x-e.x); for(let i=0;i<n;i++) orbAt(e.x-10,y,a+(i-(n-1)/2)*s,v); tone(500,.08,'square',.03,300); };
    if(e.k==='virus'){ e.x+=f-125*d; setY(e,e.y0+Math.sin(e.t*3)*(e.a||0)); }
    if(e.k==='split'){ e.x+=f-75*d; setY(e,e.y0+Math.sin(e.t*1.6)*26); }
    if(e.k==='tardi'){ e.x+=f-62*d; setY(e,clamp(y+clamp(P.y-y,-26*d,26*d),40,SH-40)); }
    if(e.k==='phage'){ if(!e.go){ e.x+=f; if(sx>VW*.76) e.x-=140*d; else { e.w8=(e.w8||0)+d; setY(e,y+clamp(P.y-y,-80*d,80*d)); if(e.w8>.9){ e.go=true; tone(700,.2,'sawtooth',.04,200); } } } else e.x+=f-440*d; }
    if(e.k==='drone'){ e.x+=f; if(sx>VW*.84) e.x-=120*d; e.age=(e.age||0)+d; if(e.age>14) e.x-=120*d; setY(e,e.y0+Math.sin(e.t*2)*44); if((e.cd-=d*D.rate)<0&&sx<VW){ e.cd=1.6; fire1(190); } }
    if((e.k==='mold'||e.k==='turret')&&(e.cd-=d*D.rate)<0&&sx<VW-10&&sx>P.x-X){ e.cd=e.k==='mold'?2.6:2; e.puff=.3; fire1(e.k==='mold'?130:200,e.k==='mold'?3:1,.3); } if(e.puff>0) e.puff-=d; if(e.k==='mold'||e.k==='turret') e.hang=true;
    if(e===boss){ const rage=e.hp<e.max/2; e.x+=f; const home=X+VW-(rage?150:120); e.x+=clamp(home-e.x,-90*w,90*w); setY(e,SH/2+Math.sin(e.t*.8)*(SH*.2)); if(sx>VW-40) return;
      if(e.arm){ e.arm.t+=w; if(e.arm.t>1.35){ e.arm=null; e.cd=.7; } else if(e.arm.t>.7) for(const q of e.arm.y) if(P.x<e.x&&Math.abs(P.y-q)<27) ouch(); }
      else if((e.cd-=w)<0){ e.n++; const q=e.n%4; if(q===1||q===3){ e.arm={t:0,y:rage?[P.y,P.y+(P.y<SH/2?118:-118)]:[P.y]}; tone(120,.6,'sawtooth',.09,300); } else if(q===2){ fire1(170,rage?7:5,.24); e.cd=rage?1:1.4; } else { for(const d2 of [-60,60]){ const v=foe('virus',e.x-50,y+d2,{minion:true,a:40}); v.y0=clamp(y+d2,60,SH-60); } if(rage){ const v=foe('split',e.x-60,y,{minion:false}); v.y0=y; } e.cd=1.6; } } } },
  beam(q){ const k=((time*.42+q.s)%1+1)%1; return k<.45?2:k>.82?1:0; },
  draw(){
    const X=cam.x; let z=0; while(z<3&&X+VW*.5>SHZ[z+1].x) z++; const n=SHZ[Math.min(3,z+1)], k=z<3?clamp((X+VW*.5-n.x+500)/500,0,1):0, col=(a,b)=>mix(a,b,k), A=SHZ[z]; if(z!==M.z){ if(M.z!==undefined&&M.t>6.5) popup(P.x+120,P.y-60,A.n,A.c); M.z=z; }
    grad(ctx,X-8,cam.y-8,VW+16,VH+16,col(A.bg[0],n.bg[0]),col(A.bg[1],n.bg[1]));
    for(const q of this.cells){ const w=VW+260, x=X+((q.x-X*q.z)%w+w)%w-130, y=cam.y+q.y*VH; disc(A.c,x,y,q.r,.07+q.z*.08); circle(A.c,x,y,q.r,1.6,.14+q.z*.2); disc(A.c,x+q.r*.2,y-q.r*.1,q.r*.32,.14); }
    for(let i=0;i<40;i++){ const q=.5+(i*37%50)/50, w=VW+20, x=X+((i*131-X*q*1.6)%w+w)%w-10; disc('#dff8ff',x,cam.y+(i*89+Math.sin(time+i)*8)%VH,q*1.4,.45); }
    for(const b of this.flows) if(b.b>X&&b.a<X+VW){ const h=SH; for(let i=0;i<(b.b-b.a)/22;i++){ const x=b.a+i*22+9, y=((time*230*b.f+i*97)%h+h)%h; ctx.globalAlpha=.32; rr(ctx,'#ffd8a8',x,y,2.4,34,1.2); if(i%5===2){ const v=((time*120*b.f+i*61)%h+h)%h; shape(ctx,'#fff0d0',[[x-9,v],[x+9,v],[x,v+b.f*13]]); } ctx.globalAlpha=1; } }
    for(const i of items) if(vis(i.x,i.y)) drawItem(i,Math.sin(time*3+i.x*.05)*2.5);
    for(const q of M.kalk) if(q.hp>0&&vis(q.x,q.y,40)){ put(ctx,art.kalk,q.x-22,q.y-22); if(q.f>0){ ctx.globalAlpha=.6; R(ctx,'#fff',q.x-21,q.y-21,42,42); ctx.globalAlpha=1; } else if(q.hp<3) for(const [a,b] of [[-12,-14],[4,-2],[-6,10]]) R(ctx,'#6a5c3c',q.x+a,q.y+b,13,1.6); }
    for(const e of enemies) if(vis(e.x,cy(e),90)&&(e.k==='mold'||e.k==='turret')) this.paint(e);
    const st=14, o=((X%st)+st)%st, W=[0,1,2,3].map(i=>col(A.w[i],n.w[i])); for(let x=X-o-st;x<X+VW+st;x+=st) for(const top of [true,false]){ const h0=this.wall(x,top)+30, h1=this.wall(x+st,top)+30, y=v=>top?v-30:SH+30-v, e=top?-60:SH+60; [0,3,9,24].forEach((d,i)=>shape(ctx,W[i],[[x,e],[x+st+.5,e],[x+st+.5,y(h1-d)],[x,y(h0-d)]])); }
    for(const q of this.beams) if(vis(q.x,220,300)){ const t=this.wall(q.x,true), b=SH-this.wall(q.x,false), on=this.beam(q); rr(ctx,'#61708f',q.x-8,t-4,16,12,3); rr(ctx,'#61708f',q.x-8,b-8,16,12,3); if(on===2){ R(ctx,'#ff2f5a',q.x-3.5,t+8,7,b-t-16); R(ctx,'#ffe0e8',q.x-1.2,t+8,2.4,b-t-16); for(let i=0;i<4;i++) light(q.x,lerp(t,b,(i+.5)/4),60,'#ff3f6a',1,.4); } else if(on===1&&time*20%2<1) R(ctx,'#ff8a9a',q.x-.6,t+8,1.2,b-t-16); }
    for(const e of enemies) if(vis(e.x,cy(e),130)&&e.k!=='mold'&&e.k!=='turret') this.paint(e);
    if(respawnT<=0&&!(P.inv>0&&time*16%2<1)) this.ship(P.x,P.y,clamp(P.vy*.0009,-.25,.25)+(P.dashT>0?Math.sin(P.dashT*22)*.3:0));
    drawShots(); drawOrbs(); if(M.act){ ctx.globalAlpha=.16; R(ctx,'#5fd8ff',X-9,cam.y-9,VW+18,VH+18); ctx.globalAlpha=1; circle('#bff4ff',P.x,P.y,70+Math.sin(time*6)*4,1.6,.7); circle('#bff4ff',P.x,P.y,120,1,.35); } },
  paint(e){ const y=cy(e), fl=a=>e.flash>0&&a.flash?a.flash:a;
    if(e.k==='mold'){ const im=fl(E.mold[e.puff>0?3:(time*4+e.seed|0)%3]); at0(im,e.x,y+(e.top?-6:6),e.top?Math.PI:0,1.1); } else if(e.k==='turret'){ at0(fl(I.turret),e.x,y,e.top?0:Math.PI,1.2); const a=Math.atan2(P.y-y,P.x-e.x); ctx.save(); ctx.translate(e.x,y); ctx.rotate(a); rr(ctx,'#10101f',2,-4,19,8,2); rr(ctx,'#93a4bf',3,-3,17,6,1.5); ctx.restore(); disc('#ff3f5a',e.x,y,3.4); light(e.x,y,40,'#ff3f5a',.8,.25); }
    else if(e===boss){ if(e.arm) for(const q of e.arm.y){ const t=e.arm.t; if(t<.7){ if(time*18%2<1.2){ ctx.globalAlpha=.4; R(ctx,'#d8a8ff',cam.x,q-24,e.x-cam.x,48); ctx.globalAlpha=1; } } else { const k=Math.min(1,(t-.7)*7,(1.35-t)*6), l=(e.x-cam.x)*k, s=9; for(let i=Math.ceil(l/s);i>=0;i--){ const x=e.x-i*s, v=lerp(y,q,Math.min(1,i*s/80))+Math.sin(i*.35+time*14)*4; dot(ctx,'#3a1468',x,v,24); } for(let i=Math.ceil(l/s);i>=0;i--){ const x=e.x-i*s, v=lerp(y,q,Math.min(1,i*s/80))+Math.sin(i*.35+time*14)*4; dot(ctx,'#8a52d8',x,v,20); dot(ctx,'#c49cff',x-2,v-7,8); } } }
      at0(fl(art.moeba),e.x,y,Math.sin(time*1.4)*.06,1+Math.sin(time*3)*.025); light(e.x,y,150,'#b070ff',.9,.2); }
    else { const im=e.k==='virus'?E.virus[(time*6|0)%2]:e.k==='drone'?E.drone[(time*20|0)%2]:e.k==='tardi'?art.tardi:E[e.k][(time*8|0)%E[e.k].length]; if(e.k==='phage') at0(fl(im),e.x+(e.w8&&!e.go?rnd(-1.5,1.5):0),y,Math.PI/2); else at0(fl(im),e.x,y,e.k==='tardi'?Math.PI:0,1,e.k==='tardi'?1:-1); light(e.x,y,44,'#ff9a8a',.6,.08); } if(e.stun>0) for(let i=0;i<3;i++) disc('#9ff0ff',e.x+rnd(-e.r,e.r),y+rnd(-e.r,e.r),1.3); },
  ship(x,y,rot){ const f=.7+.3*Math.sin(time*40); ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(.8,.8); shape(ctx,'#ff7a3a',[[-50,-6],[-50-30*f,0],[-50,6]]); shape(ctx,'#ffe9a0',[[-50,-3],[-50-16*f,0],[-50,3]]); disc('#8fe8ff',-3,-17,16,.22); const h=dress(A.idle[(time*5|0)%A.idle.length]), w=h.lw; ctx.drawImage(h,0,0,h.width,25*HERO.px,-3-w*.42,-33,w*.8,20);
    ctx.save(); ctx.translate(34,2); ctx.rotate((M.a||0)-rot); for(const d of P.multi?[-6,6,0]:[0]){ rr(ctx,INK,-4,d-4.4,30,8.8,3); rr(ctx,'#93a4bf',-3,d-3.2,26,6.4,2); R(ctx,'#e4ecf8',-2,d-2.4,24,1.6); rr(ctx,CELLS[sel].c[1],20,d-2.6,6,5.2,1.6); } ctx.restore();
    put(ctx,art.ship,-56,-36); circle('#dff6ff',-3,-17,16.5,1.6,.8); disc('#ffffff',-9,-25,3.4,.5); ctx.restore(); light(x,y,120,'#cfe8ff',.8,.08); aura(x,y,58,38); },
  front(){ bar(M.p,this.cps.map(x=>x/this.L)); } };
/* fælles tegning */
function aura(x,y,a,b){ if(P.shield){ ctx.strokeStyle='#9fe0ff'; ctx.lineWidth=1.6; ctx.globalAlpha=.75+.2*Math.sin(time*5); ctx.beginPath(); ctx.ellipse(x,y,a,b,0,0,7); ctx.stroke(); ctx.globalAlpha=.12; ctx.fillStyle='#6fc0ff'; ctx.fill(); ctx.globalAlpha=1; for(let i=0;i<6;i++){ const q=time*2+i*1.05; disc(i%2?'#9ff0ff':'#ff9ac0',x+Math.cos(q)*a,y+Math.sin(q)*b,1.7); } light(x,y,a*2,'#6fc0ff',.8,.15); } for(const [on,c] of [[P.adr>0,['#ff5f6f','#ffc24a']],[P.atp>0,['#8fe89a','#ffe95a']]]) if(on&&playing&&Math.random()<.35) puff(x+rnd(-14,14),y+rnd(-14,14),1,c,20,{g:-60}); }
const orb=(x,y,k=1)=>{ disc('#3b0a1e',x,y,6.6*k); disc('#ff5f3a',x,y,5*k); disc('#ffe0a0',x-k,y-k,2.2*k); light(x,y,28*k,'#ff7a3a',1,.35); };
function drawOrbs(){ for(const o of spores) orb(o.x,o.y,o.r/5); }
function bar(p,ticks){ const w=Math.min(200,VW*.24), x=VW/2-w/2, y=touch&&!pad.on?55:14; rr(ctx,'#0a0c1ccc',x-2,y-2,w+4,8,4); if(p>0) rr(ctx,'#8ff5e0',x,y,Math.max(4,w*p),4,2); for(const t of ticks) if(t<=1) disc(p>=t?'#7dffb0':'#6a78a8',x+w*t,y+2,3.4); }
function banner(){ if(M.t>6.5||won) return; ctx.globalAlpha=Math.min(1,(6.5-M.t)*2); text(L.name,VW/2,VH*.27,26,'#ffc33a','center',700); mode.keys().split('|').forEach((l,i)=>text(l,VW/2,VH*.27+24+i*18,touch?12:13,'#e9f1ff','center')); ctx.globalAlpha=1; }
/* ================= NATTEVAGTEN ================= */
const Z=44, GW=74, GH=40, mid=(c,r)=>({x:(c+.5)*Z,y:(r+.5)*Z}), CONE=.45, SEE=195;      // felter: 0 gulv, 1 væg, 2 syre, 3 strømdør, 4 port, 5 kasse, 6 kalk
let G=new Uint8Array(GW*GH), G0=G; const cell=(c,r)=>c<0||r<0||c>=GW||r>=GH?1:G[r*GW+c], cAt=(x,y)=>cell(Math.floor(x/Z),Math.floor(y/Z)), hard=v=>v===1||v>2, solidAt=(x,y)=>hard(cAt(x,y));
const ROOMS=[[2,2,10,8,'#3c4a78','#364370','#cfe0ff'],[17,2,31,12,'#40496a','#394262','#ffe0a8'],[2,12,14,22,'#4a4458','#433d50','#ffc890'],[17,16,31,26,'#33524e','#2e4a47','#a8ffb0'],[35,2,49,12,'#2c4a66','#28435e','#7fdcff'],[35,16,49,26,'#34533a','#2e4b34','#d0ff9a'],[2,26,14,36,'#50405c','#483a54','#d8a8ff'],[17,30,49,36,'#3e4670','#384066','#cfd8ff'],[53,21,71,37,'#54384a','#4b3242','#ff9ab0']];
function rayTo(x,y,a,max){ const c=Math.cos(a)*7, s=Math.sin(a)*7; let d=0; while(d<max&&!solidAt(x,y)){ x+=c; y+=s; d+=7; } return Math.min(d,max); }
function field(x,y){ const f=new Int16Array(GW*GH).fill(-1), q=[Math.floor(y/Z)*GW+Math.floor(x/Z)]; f[q[0]]=0; for(let i=0;i<q.length;i++) for(const d of [1,-1,GW,-GW]){ const n=q[i]+d; if(f[n]===-1&&(G[n]===0)){ f[n]=f[q[i]]+1; q.push(n); } } return f; }
const topM={
  keys:()=>pad.on?`Venstre pind går, højre pind sigter, ${label('s')} skyder|${label('f')} gør dig usynlig, ${label('dash')} er dash. Hold dig ude af lyskeglerne`:touch?'Venstre finger går, højre finger skyder. Hold dig ude af lyskeglerne|USYNLIG skjuler dig for vagterne, så længe måleren rækker':`${label('l')}/${label('r')}/W/${label('d')} går, musen sigter, ${label('s')} skyder|Hold ${label('f')} for at blive usynlig. Hold dig ude af lyskeglerne`,
  build(){ G=new Uint8Array(GW*GH).fill(1); const F=(c0,r0,c1,r1,v=0)=>{ for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++) G[r*GW+c]=v; };
    for(const [a,b,c,d] of ROOMS) F(a,b,c,d); F(11,4,16,6); F(5,9,6,11); F(23,13,24,15); F(32,6,34,7); F(41,13,42,15); F(32,24,34,25); F(7,23,8,25); F(15,32,16,33); F(23,27,24,29); F(41,27,42,29); F(50,32,52,33); F(61,17,63,20); F(50,6,54,8); F(50,16,54,17); F(51,14,54,17);
    F(51,32,51,33,4); F(61,20,63,20,4); F(33,6,33,7,3); F(50,6,51,8,1); F(50,7,51,7); F(51,7,51,7,3); F(50,16,50,17,1); F(50,17,50,17,6);
    F(17,18,31,24,2); F(23,20,25,22); F(29,21,29,21);
    for(const [a,b,c,d] of [[20,4,21,5],[27,4,28,5],[20,9,21,10],[27,9,28,10],[24,7,24,7],[38,5,39,5],[45,5,46,5],[38,9,39,9],[45,9,46,9],[42,7,42,7],[38,19,39,20],[45,19,46,20],[38,23,39,23],[45,23,46,23],[5,29,5,33],[11,29,11,33],[21,32,22,34],[28,31,28,33],[33,33,34,35],[38,31,38,33],[45,33,46,34],[57,25,58,26],[66,25,67,26],[57,32,58,33],[66,32,67,33],[6,5,7,5]]) F(a,b,c,d,1);
    this.crates=[]; for(const [c,r] of [[3,13],[4,13],[3,14],[10,14],[11,14],[11,15],[5,17],[6,17],[6,18],[12,18],[13,18],[12,19],[13,20],[13,21],[9,21],[36,24],[37,25],[48,17],[47,17],[19,12],[31,11],[17,35],[48,31],[13,27],[3,36]]){ G[r*GW+c]=5; }
    G0=G.slice();
    const I1=(k,c,r,o)=>{ const p=mid(c,r); put1(k,p.x,p.y,o); }, row=(c,r,n,dc,dr)=>{ for(let i=0;i<n;i++) I1('dish',c+i*dc,r+i*dr); };
    for(const [c,r] of [[3,20],[24,21],[47,3],[3,33]]) I1('tube',c,r); I1('gold',14,22,{id:'5,a'}); I1('gold',29,21,{id:'5,b'}); I1('gold',54,8,{id:'5,c'}); I1('life',52.5,14,{}); I1('chest',54,14,{});
    I1('multi',30,3); I1('shield',12,21); I1('coffee',18,12); I1('adr',36,11); I1('atp',48,25); I1('coffee',42,21); I1('shield',8,31); I1('coffee',18,30); I1('coffee',54,32); I1('atp',71,22); I1('multi',36,36); I1('adr',30,30);
    row(4,7,5,1,0); row(12,5,4,1,0); row(18,7,5,1,0); row(26,2,4,1,0); row(5.5,10,3,0,1); row(3,16,6,1,0); row(8,13,1,1,0); row(7.5,23,3,0,1); row(23.5,13,3,0,1); row(18,16,12,1,0); row(18,26,12,1,0); row(36,7,5,1,0); row(44,11,5,1,0); row(41.5,13,3,0,1); row(36,17,8,1,0); row(40,25,6,1,0); row(3,27,8,1,0); row(8,30,5,0,1); row(18,31,8,1,0); row(24,36,9,1,0); row(40,35,5,1,0); row(35,30,9,1,0);
    const box=(c,r,cells)=>({...mid(c,r),cells}); this.boxes=[box(30.9,8,[[33,6],[33,7]]),box(36,2.1,[[51,7]])];
    this.cps=[[9,7],[23.5,14],[7.5,24.5],[41.5,14.5],[23.5,28],[48.6,32.5]].map(([c,r])=>mid(c,r)); this.gate=mid(51,33); this.exit=mid(62,17.6);
    this.lasers=[{a:[32,24],b:[32,25],s:0},{a:[34,24],b:[34,25],s:.5},{a:[15,32],b:[15,33],s:.2},{a:[41,28],b:[42,28],s:.4,h:1}];
    this.labels=[[6.5,2.8,'FORSØGSFLØJEN','lukket om natten'],[24,2.7,'KONTORET','to vagter'],[8,12.7,'LAGERET',''],[24.5,16.4,'SYRELABORATORIET','byg broer over syren'],[42,2.7,'SERVERRUMMET',''],[42,16.7,'VÆKSTKAMMERET',''],[8,26.7,'BOKSEN',''],[31,30.5,'STORE GANG',''],[62,36.4,'KONTROLRUMMET','']];
    const E1=this.foes=[], g=(k,c,r,o={})=>E1.push({k,...mid(c,r),...o}), guard=(...p)=>g('drone',...p[0],{path:p.map(q=>mid(...q))});
    guard([18,3],[25,3],[25,6],[18,6]); guard([30,12],[23,12],[23,8],[30,8]); g('turret',31,2.2,{a0:2.3}); g('blob',9,18); g('blob',11,17); g('blob',3,19); g('virus',7,20); g('virus',10,20); g('split',8,15);
    guard([18,17],[30,17]); guard([30,26],[18,26]); g('virus',24,22); g('virus',25,20); guard([36,3],[41,3],[41,11],[36,11]); guard([48,11],[44,11],[44,3],[48,3]); g('turret',35.2,12,{a0:-.8}); g('turret',49,2.2,{a0:2.4}); g('turret',42,12.7,{a0:-1.57});
    g('split',37,22); g('split',44,18); g('split',47,21); g('blob',41,24); g('blob',43,22); g('virus',36,18); g('virus',47,25); g('virus',48,20); g('phage',42,19); g('phage',37,26);
    g('tardi',8,28); g('tardi',8,35); g('tardi',13,30); g('blob',3,29); g('virus',13,35); g('turret',2.2,26.2,{a0:.8}); guard([18,36],[26,36],[26,30],[18,30]); guard([30,30],[36,30],[36,36],[30,36]); guard([48,36],[40,36],[40,30],[48,30]); g('turret',32,36.2,{a0:-1.57}); g('phage',44,32); g('tardi',31,32); g('virus',36,34); g('virus',42,31); },
  init(){ G=G0.slice(); spawn={...mid(3,4)}; Object.assign(M,{alarm:0,sus:0,tubes:0,bones:[],crate:new Map(),lit:this.boxes.map(()=>false),cp:-1,fT:0,help:0,last:mid(3,4)}); P.x=spawn.x; P.y=spawn.y; M.a=0; this.stock(); this.view(); },
  stock(){ enemies=[]; for(const {k,x,y,...o} of this.foes) this.home(foe(k,x,y,{...o}),x,y); },
  home(e,x,y){ e.hx=x; e.hy=y; e.i=1; e.a=e.a0||0; e.cd=1+Math.random(); e.v=({drone:66,blob:74,virus:118,split:52,phage:90,tardi:58,turret:0})[e.k]; if(e.k==='turret') e.hang=true; },
  respawn(){ P.x=spawn.x; P.y=spawn.y; M.alarm=M.sus=0; M.bones=[]; M.act=false; M.f=null; enemies=enemies.filter(e=>!e.minion&&e.k!=='chief'); for(const e of enemies){ e.x=e.hx; setY(e,e.hy); e.hp=e.max; e.i=1; e.alert=false; e.ab=[]; e.stun=0; } if(bossState!=='dead') for(const r of [32,33]) G[r*GW+51]=M.tubes>3?0:4; this.view(); },
  view(){ const fx=(p,V,W)=>W<V?(W-V)/2:clamp(p-V/2,0,W-V); cam.x=fx(P.x,VW,GW*Z); cam.y=fx(P.y,VH,GH*Z); },
  sees(x,y,a,b){ const n=Math.ceil(Math.hypot(a-x,b-y)/12); for(let i=1;i<n;i++) if(solidAt(lerp(x,a,i/n),lerp(y,b,i/n))) return false; return true; },
  free(x,y,q,wet){ for(const [a,b] of [[-q,-q],[q,-q],[-q,q],[q,q]]){ const v=cAt(x+a,y+b); if(hard(v)||wet&&v===2) return false; } return true; },
  slide(e,dx,dy,q,wet){ const y=e===P?e.y:cy(e); let Y=y, m=0; if(this.free(e.x+dx,y,q,wet)){ e.x+=dx; m=1; } if(this.free(e.x,y+dy,q,wet)){ Y=y+dy; m|=2; } if(e===P) e.y=Y; else setY(e,Y); return m; },
  bone(s){ while(M.bones.length>(up('bro')>1?3:1)) M.bones.shift(); M.bones.push({x:s.x,y:s.y,a:Math.atan2(s.vy,s.vx),t:up('bro')?12:7}); puff(s.x,s.y,16,['#f0e2b8','#fff'],110,{g:0}); tone(260,.12,'triangle',.12,520); },
  onBone(x,y){ return M.bones.some(b=>{ const c=Math.cos(b.a), s=Math.sin(b.a), u=(x-b.x)*c+(y-b.y)*s, v=(y-b.y)*c-(x-b.x)*s; return Math.abs(u)<56&&Math.abs(v)<22; }); },
  actOn(){ tone(700,.35,'sine',.08,1400); },
  mul(e){ return e!==boss&&!e.alert&&!(M.alarm>0)?(popup(e.x,cy(e)-e.r-14,'Snigangreb!','#ffc33a'),3):1; },
  adopt(e,f){ this.home(e,e.x,f?cy(f):cy(e)); setY(e,e.hy); e.minion=true; e.alert=true; },
  open(cells,v=0){ for(const [c,r] of cells){ G[r*GW+c]=v; const p=mid(c,r); puff(p.x,p.y,20,['#ffc33a','#8fe8ff','#fff'],150,{g:0}); } tone(440,.15,'square',.08,880); shake=4; M.fT=0; },
  puls(q){ for(const [i,b] of this.boxes.entries()) if(!M.lit[i]&&Math.hypot(b.x-P.x,b.y-P.y)<q){ M.lit[i]=true; this.open(b.cells); popup(b.x,b.y-24,'Strømmen er til: døren er åben','#8fe8ff'); } },
  block(s){ const c=Math.floor(s.x/Z), r=Math.floor(s.y/Z), v=cell(c,r); for(const [i,b] of this.boxes.entries()) if(!M.lit[i]&&s.k!==undefined&&Math.hypot(b.x-s.x,b.y-s.y)<20){ if(s.k===1){ M.lit[i]=true; this.open(b.cells); popup(b.x,b.y-24,'Strømmen er til: døren er åben','#8fe8ff'); } else if(!(M.note>time)){ M.note=time+1.2; popup(b.x,b.y-24,'Giv strøm med en nervepuls eller Elektroden',CELLS[1].c[1]); } return true; }
    if(!hard(v)) return false; if(s.k===undefined) return true; const i=r*GW+c, p=mid(c,r);
    if(v===5){ const n=(M.crate.get(i)??3)-wdmg(s.k); M.crate.set(i,n); if(n<=0){ G[i]=0; M.fT=0; puff(p.x,p.y,20,['#c98a3a','#8a5a20','#ffd08a'],150,{g:0}); noise(.12,.1,900); items.push({k:Math.random()<.12?'coffee':'dish',x:p.x,y:p.y,got:false,extra:true}); } }
    if(v===6){ if(s.k===2){ G[i]=0; puff(p.x,p.y,26,['#e8dcb8','#fff8e4'],160,{g:0}); noise(.2,.12,900); popup(p.x,p.y-24,'Hemmeligt rum!','#ffc33a'); } else if(!(M.note>time)){ M.note=time+1.2; popup(p.x-30,p.y-24,'Kun kolber kan sprænge kalken',CELLS[2].c[1]); } } return true; },
  laser(l){ const k=((time*.4+l.s)%1+1)%1; return k<.5?2:k>.85?1:0; },
  step(dt,c,dead){
    const cloak=ability(dt,c.act&&!dead,26,20); M.cloak=cloak;
    if(!dead){ const sp=(P.adr>0?1.32:1)*(cloak?.8:1)*148, k=1-Math.exp(-14*dt); dash(c,470,.18,Math.cos(M.a),Math.sin(M.a)); if(P.dashT>0){ P.dashT-=dt; P.vx=M.dx; P.vy=M.dy; if(!(M.gh>time)){ M.gh=time+.03; M.trail=[...(M.trail||[]).slice(-5),{x:P.x,y:P.y,a:M.a,t:time}]; } } else { P.vx=lerp(P.vx,c.x*sp,k); P.vy=lerp(P.vy,c.y*sp,k); } this.slide(P,P.vx*dt,P.vy*dt,11); M.mv=Math.hypot(P.vx,P.vy)>20;
      const wet=cAt(P.x,P.y)===2&&!this.onBone(P.x,P.y); if(!wet){ if(cAt(P.x,P.y)!==2) M.last={x:P.x,y:P.y}; } else if(!(P.dashT>0)){ puff(P.x,P.y,30,C.green,190,{g:0}); noise(.3,.14,1800); P.hp--; P.inv=1.4; shake=6; flash=.25; if(P.hp<=0&&!revive()) die(); else { P.x=M.last.x; P.y=M.last.y; P.vx=P.vy=0; popup(P.x,P.y-40,'Syre!','#95e858'); } }
      const move=M.mv?Math.atan2(P.vy,P.vx):M.a, q=aim(P.x,P.y,c,aided()?move:M.a); M.a=q.a; P.cool-=dt; if(c.fire&&P.cool<=0){ const [x,y]=this.gun(12); if(this.free(x,y,2)) fire(x,y,{a:q.a,l:q.l-38}); else spend(); }
      for(const l of this.lasers) if(this.laser(l)===2){ const a=mid(...l.a), b=mid(...l.b); if(l.h?Math.abs(P.y-a.y)<14&&P.x>a.x-22&&P.x<b.x+22:Math.abs(P.x-a.x)<14&&P.y>a.y-22&&P.y<b.y+22) if(ouch()) this.raise('Laser ramt!'); } }
    this.view(); for(const b of M.bones) b.t-=dt; M.bones=M.bones.filter(b=>b.t>0); if((M.fT-=dt)<0){ M.fT=.3; M.f=field(P.x,P.y); }
    stepShots(dt,s=>this.block(s)); stepSpores(dt,o=>this.block(o),11);
    for(const i of items) if(i.k==='tube'&&dist(i,P)<26&&!dead){ i.got=true; M.tubes++; puff(i.x,i.y,30,['#8ff5e0','#fff'],150,{g:0}); popup(i.x,i.y-24,`${M.tubes} af 4 prøver`,'#8ff5e0'); [0,5,9,14].forEach((n,k)=>tone(440*2**(n/12),.14,'triangle',.11,440*2**(n/12),k*.07)); if(M.tubes===4){ this.open([[51,32],[51,33]]); popup(P.x,P.y-50,'Porten til kontrolrummet er åben!','#ffc33a'); } } items=items.filter(i=>!i.got); if(!dead) stepItems(dt);
    let seen=0; for(const e of enemies){ clocks(e,dt); if(e.stun>0) continue; const d=dt*slow(e)*(e===boss?DF.boss:D.spd); e.t+=d; seen=Math.max(seen,this.think(e,d,dt,dead)||0); if(!dead&&dist({x:e.x,y:cy(e)},P)<e.r+9&&!e.hang){ if(P.dashT>0){ if(!(e.dz>time)){ e.dz=time+.4; ram(e,3); } } else if(ouch()){ const a=Math.atan2(P.y-cy(e),P.x-e.x); P.vx=Math.cos(a)*260; P.vy=Math.sin(a)*260; if(e!==boss) e.stun=.5; } } }
    if(M.alarm>0){ M.alarm-=dt; if(seen) M.alarm=Math.max(M.alarm,6); if(M.alarm<=0){ popup(P.x,P.y-44,'Alarmen er slået fra','#7dffb0'); for(const e of enemies) if(e.path||e.hang) e.alert=false; } } else if(seen&&!dead){ if(!M.sus) tone(880,.15,'square',.07,1200); M.sus+=seen*dt; if(M.sus>=1) this.raise('OPDAGET!'); } else M.sus=Math.max(0,M.sus-dt*.8);
    this.cps.forEach((q,i)=>{ if(i!==M.cp&&!dead&&dist(q,P)<30){ const first=!(M.did??=new Set()).has(i); M.did.add(i); M.cp=i; if(first) save({x:q.x,y:q.y},q.x,q.y-40); else spawn={x:q.x,y:q.y}; } });
    if(bossState==='wait'&&!dead&&P.x>54.6*Z&&P.y>21*Z){ this.open([[51,32],[51,33]],4); fight('chief',62.5*Z,26*Z); boss.a=1.57; boss.st='idle'; popup(P.x,P.y-50,'Gem dig bag søjlerne for strålen!','#ffb0b8'); }
    if(bossState==='dead'&&!dead&&dist(this.exit,P)<30) win(); },
  raise(s){ M.sus=0; if(M.alarm<=0){ popup(P.x,P.y-44,s,'#ff5f6f'); tone(660,.6,'square',.1,330); shake=5; if(M.help<4&&bossState==='wait'){ M.help++; const f=field(P.x,P.y), spots=[]; f.forEach((v,i)=>{ if(v>5&&v<9) spots.push(i); }); for(let n=0;n<2&&spots.length;n++){ const i=spots[Math.random()*spots.length|0], p=mid(i%GW,i/GW|0), e=foe('virus',p.x,p.y,{minion:true}); this.home(e,p.x,p.y); e.alert=true; puff(p.x,p.y,20,['#ff5f6f','#fff'],130,{g:0}); } } } M.alarm=9; },
  follow(e,f,d,v){ const c=Math.floor(e.x/Z), r=Math.floor(cy(e)/Z), i=r*GW+c; let n=i, b=f[i]<0?1e4:f[i]; for(const q of [1,-1,GW,-GW]) if(f[i+q]>=0&&f[i+q]<b){ b=f[i+q]; n=i+q; } const t=n===i?mid(c,r):mid(n%GW,n/GW|0), a=Math.atan2(t.y-cy(e),t.x-e.x); this.slide(e,Math.cos(a)*v*d,Math.sin(a)*v*d,e.r>24?12:9); return a; },
  think(e,d,dt,dead){ const x=e.x, y=cy(e), dx=P.x-x, dy=P.y-y, l=Math.hypot(dx,dy)||1, a=Math.atan2(dy,dx), hidden=dead||M.cloak&&l>44, los=!hidden&&l<430&&this.sees(x,y,P.x,P.y), turn=(g,v)=>e.a+=clamp(norm(g-e.a),-v*d,v*d);
    if(e===boss) return this.chief(e,d,los,l,a);
    if(e.k==='drone'||e.k==='turret'){ const hunt=M.alarm>0&&bossState!=='fight'||e.minion||e.alert; let spot=0;
      if(hunt){ if(los){ turn(a,5); if((e.cd-=d*D.rate)<0){ e.cd=1.7; if(l<380){ orbAt(x+Math.cos(e.a)*18,y+Math.sin(e.a)*18,a,205); tone(500,.08,'square',.03,300); } } if(!e.hang&&l>130) this.slide(e,dx/l*e.v*1.4*d,dy/l*e.v*1.4*d,12); } else if(!e.hang&&M.f&&!hidden&&(M.f[Math.floor(y/Z)*GW+Math.floor(x/Z)]<22)) turn(this.follow(e,M.f,d,e.v*1.5),6); else if(!e.minion) turn(e.a+1,1); if(e.alert&&M.alarm<=0&&!e.minion&&!los&&(e.calm=(e.calm||0)+d)>4){ e.alert=false; e.calm=0; } }
      else if(e.hang) e.a=e.a0+Math.sin(e.t*.8)*.85;
      else { const p=e.path[e.i], q=Math.hypot(p.x-x,p.y-y), g=Math.atan2(p.y-y,p.x-x); if(q<5) e.i=(e.i+1)%e.path.length; else if(q<Z*14&&this.sees(x,y,p.x,p.y)){ turn(g,2.6); if(Math.abs(norm(g-e.a))<.3) this.slide(e,Math.cos(g)*e.v*d,Math.sin(g)*e.v*d,9); } else { if(!e.map||e.mi!==e.i){ e.map=field(p.x,p.y); e.mi=e.i; } turn(this.follow(e,e.map,d,e.v),5); } }
      if(!hidden&&l<SEE&&(l<26||Math.abs(norm(a-e.a))<CONE)&&los) spot=l<85?3:1.5; return spot; }
    if(!e.alert){ e.a+=Math.sin(e.t*1.3+e.seed)*d; if(los&&l<235){ e.alert=true; popup(x,y-e.r-12,'!','#ff8a98'); } return 0; }
    let g=e.a; const v=e.v*(e.rush>0?3.6:1); if(e.rush>0){ e.rush-=d; if(!this.slide(e,Math.cos(e.a)*v*d,Math.sin(e.a)*v*d,10,true)) e.rush=0; return 0; }
    if(los){ g=a+(e.k==='virus'?Math.sin(e.t*5)*.8:0); turn(g,6); if(e.k==='phage'){ if((e.w8=(e.w8||0)+d)>1.5&&l<250){ e.w8=-.6; e.rush=.5; e.a=a; tone(700,.2,'sawtooth',.04,200); } if(e.w8>1.1) return 0; } if(e.k==='tardi'&&l<220&&(e.w8=(e.w8||0)+d)>2){ if(e.w8>2.5){ e.w8=0; e.rush=.7; e.a=a; } return 0; } this.slide(e,Math.cos(e.a)*v*d,Math.sin(e.a)*v*d,9,true); } else if(M.f&&!hidden) turn(this.follow(e,M.f,d,v),8);
    for(const q of enemies) if(q!==e&&!q.hang){ const X=e.x-q.x, Y=cy(e)-cy(q), s=X*X+Y*Y, w=(e.r+q.r)*.8; if(s<w*w&&s>.1){ const n=Math.sqrt(s); this.slide(e,X/n*34*d,Y/n*34*d,9,true); } } return 0; },
  chief(e,d,los,l,a){ const rage=e.hp<e.max/2, y=cy(e), k=rage?1.3:1; e.q=(e.q||0)+d; const go=s=>{ e.st=s; e.q=0; };
    if(e.st==='idle'){ e.a+=clamp(norm(a-e.a),-2.4*d,2.4*d); const n=e.home=[mid(62,26),mid(62,33),mid(55.5,29.5),mid(69,29.5)][e.n%4], g=Math.atan2(n.y-y,n.x-e.x); if(Math.hypot(n.x-e.x,n.y-y)>8) this.slide(e,Math.cos(g)*120*k*d,Math.sin(g)*120*k*d,22); if((e.cd-=d)<0&&e.q>.7){ if(e.cd<-3||Math.hypot(n.x-e.x,n.y-y)<60){ const s=['beam','ring','rush','call'][e.n%4]; e.n++; go(s); if(s==='beam'){ e.a=a+1.1; e.sg=-1; tone(90,1,'sawtooth',.12,400); } if(s==='rush') tone(300,.6,'square',.08,900); } } }
    else if(e.st==='beam'){ if(e.q>1){ e.a+=e.sg*d*(rage?1.05:.8); const n=rage?2:1; for(let i=0;i<n;i++) if(l<560&&Math.abs(norm(a-e.a-i*Math.PI))<Math.max(.04,13/l)&&rayTo(e.x,y,a,l)>=l-9) ouch(); if(e.q>(rage?6.2:5)){ go('idle'); e.cd=.8/k; } } }
    else if(e.st==='ring'){ const w=Math.floor(e.q/.55); if(w>(e.w||0)){ e.w=w; const n=rage?16:12; for(let i=0;i<n;i++) orbAt(e.x+Math.cos(i/n*TAU)*30,y+Math.sin(i/n*TAU)*30,i/n*TAU+w*.2,150); tone(400,.12,'square',.05,150); } if(w>=(rage?5:3)){ e.w=0; go('idle'); e.cd=1/k; } }
    else if(e.st==='rush'){ if(e.q<.8){ e.a+=clamp(norm(a-e.a),-6*d,6*d); } else { const m=this.slide(e,Math.cos(e.a)*470*d,Math.sin(e.a)*470*d,24); if(m!==3||e.q>2){ shake=9; noise(.2,.15,500); for(let i=0;i<8;i++) orbAt(e.x,y,i/8*TAU,140); if(rage&&!e.two){ e.two=true; e.q=.25; } else { e.two=false; go('idle'); e.cd=1/k; } } } }
    else { if(enemies.filter(q=>q.minion).length<4) for(const [c,r] of rage?[[54,22],[70,22],[70,36]]:[[54,22],[70,36]]){ const p=mid(c,r), q=foe(rage&&c===54?'virus':'drone',p.x,p.y,{minion:true}); this.home(q,p.x,p.y); q.alert=true; q.stun=.6; puff(p.x,p.y,18,['#5fe8ff','#fff'],130,{g:0}); } go('idle'); e.cd=1.6/k; } return 0; },
  after(){ this.open([[61,20],[62,20],[63,20]]); this.open([[51,32],[51,33]]); M.alarm=0; },
  gun(n=0){ const a=M.a, l=26+n; return [P.x+Math.cos(a)*l-Math.sin(a)*8.4,P.y+Math.sin(a)*l+Math.cos(a)*8.4]; },
  amb:()=>M.alarm>0?[150+40*Math.sin(time*7),80,100]:bossState==='fight'?[135,105,140]:[98,108,158],
  draw(){ const X=cam.x, Y=cam.y, c0=Math.max(0,Math.floor((X-9)/Z)), c1=Math.min(GW-1,Math.floor((X+VW+9)/Z)), r0=Math.max(0,Math.floor((Y-9)/Z)), r1=Math.min(GH-1,Math.floor((Y+VH+30)/Z)), room=(c,r)=>ROOMS.find(q=>c>=q[0]&&c<=q[2]&&r>=q[1]&&r<=q[3])||ROOM0; R(ctx,'#05070f',X-20,Y-20,VW+40,VH+40);
    for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ const v=cell(c,r), x=c*Z, y=r*Z, q=room(c,r), h=((c*73+r*151)%97)/97; if(v===1) continue;
      if(v===2){ R(ctx,'#1f6b1c',x,y,Z+.5,Z+.5); const w=Math.sin(time*2+c*1.3+r*.7); disc('#4fbf3c',x+22+w*7,y+22,15,.6); disc('#95e858',x+12+h*20,y+22+w*9,4+w,.7); if(cell(c,r-1)!==2){ R(ctx,'#0c2a0e',x,y,Z+.5,7); R(ctx,'#dcff9a',x,y+7,Z+.5,1.6); } if((c+r)%2) light(x+22,y+22,70,'#7dff5c',.6,.1); continue; }
      R(ctx,(c+r)%2?q[4]:q[5],x,y,Z+.5,Z+.5); R(ctx,'#ffffff10',x+1,y+1,Z-2,1); R(ctx,'#0000001c',x,y+Z-1.4,Z,1.4); if(h<.1){ rr(ctx,'#00000033',x+9,y+12,26,20,3); for(let i=0;i<4;i++) R(ctx,'#00000055',x+12,y+15+i*4,20,1.6); } else if(h>.93) disc('#000',x+18,y+24,9,.12); if(cell(c,r-1)===1) grad(ctx,x,y,Z+.5,12,'#00000066','#00000000'); }
    for(const q of ROOMS){ const x=(q[0]+q[2]+1)/2*Z, y=(q[1]+q[3]+1)/2*Z; for(const d of [-1,1]) light(x+d*(q[2]-q[0])*11,y,190,q[6],.5,.03); }
    for(const [c,r,a,b] of this.labels){ const p={x:c*Z+22,y:r*Z}; if(!vis(p.x,p.y,160)) continue; ctx.globalAlpha=.75; text(a,p.x,p.y,13,'#c8d6ff','center',700); if(b) text(b,p.x,p.y+14,10,'#9fb0d8','center'); ctx.globalAlpha=1; }
    this.cps.forEach((q,i)=>{ if(!vis(q.x,q.y)) return; const on=M.did?.has(i); rr(ctx,'#0d1228',q.x-17,q.y-17,34,34,7); circle(on?'#7dffb0':'#ff6f7f',q.x,q.y,12,2.6); disc(on?'#7dffb0':'#ff6f7f',q.x,q.y,5+Math.sin(time*4)); light(q.x,q.y,60,on?'#5fffa0':'#ff4f5f',.9,.2); });
    { const e=this.exit, on=bossState==='dead'; rr(ctx,on?'#1f7a4a':'#3a2030',e.x-22,e.y-22,44,44,6); circle(on?'#7dffb0':'#8a4a5a',e.x,e.y,14+(on?Math.sin(time*5)*2:0),3); light(e.x,e.y,on?130:50,on?'#5fffa0':'#ff5f6f',1,on?.4:.1); }
    if(playing&&input.bro&&respawnT<=0){ const l=66; ctx.save(); ctx.globalAlpha=.32+.1*Math.sin(time*6); ctx.translate(P.x+Math.cos(M.a)*l,P.y+Math.sin(M.a)*l); ctx.rotate(M.a); for(const u of [-50,50]) for(const v of [-11,11]) dot(ctx,'#f0e2b8',u,v,11); rr(ctx,'#f0e2b8',-50,-15,100,30,6); ctx.restore(); }
    for(const b of M.bones){ if(b.t<1.5&&time*10%2<1) continue; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.a); for(const [o,k] of [['#6e5c3a',0],['#f0e2b8',2]]){ for(const u of [-50,50]) for(const v of [-11,11]) dot(ctx,o,u,v,13-k); rr(ctx,o,-52+k,-17+k,104-k*2,34-k*2,7); } rr(ctx,'#ffffff',-42,-12,84,4,2); rr(ctx,'#c4b080',-42,9,84,3,1.5); ctx.restore(); }
    for(const l of this.lasers){ const a=mid(...l.a), b=mid(...l.b), on=this.laser(l), p=l.h?[a.x-22,a.y,b.x+22,a.y]:[a.x,a.y-22,a.x,b.y+22]; if(!vis(a.x,a.y,120)) continue; const w=(t,c)=>l.h?R(ctx,c,p[0],p[1]-t/2,p[2]-p[0],t):R(ctx,c,p[0]-t/2,p[1],t,p[3]-p[1]); if(on===2){ w(7,'#ff2f5a'); w(2.4,'#ffe0e8'); light((p[0]+p[2])/2,(p[1]+p[3])/2,80,'#ff3f6a',1,.4); } else if(on===1&&time*20%2<1) w(1.4,'#ff8a9a'); }
    for(const i of items) if(vis(i.x,i.y)){ disc('#000',i.x+2,i.y+10,9,.28); if(i.k==='tube'){ at0(art.tube,i.x,i.y+Math.sin(time*3+i.x)*2,.3,1.25); light(i.x,i.y,90,'#5fffe0',1,.35); } else drawItem(i,Math.sin(time*3+i.x*.05)*2); }
    for(const e of enemies) if((e.k==='drone'||e.k==='turret')&&!(e.stun>0)&&vis(e.x,cy(e),200)&&bossState!=='fight'){ const y=cy(e), n=16, hot=M.alarm>0||e.alert||M.sus>0&&dist({x:e.x,y},P)<SEE+10, col=hot?'#ff4f4f':'#ffe27a'; let p=null; for(let i=0;i<=n;i++){ const a=e.a+lerp(-CONE,CONE,i/n), d=rayTo(e.x,y,a,SEE), q=[e.x+Math.cos(a)*d,y+Math.sin(a)*d]; if(p){ ctx.globalAlpha=.17; shape(ctx,col,[[e.x,y],p,q]); ctx.globalAlpha=1; } p=q; } const f=Math.min(85,rayTo(e.x,y,e.a,95)); light(e.x+Math.cos(e.a)*f,y+Math.sin(e.a)*f,105,col,.9,.1); }
    for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ const v=cell(c,r), x=c*Z, y=r*Z; if(!hard(v)) continue;
      if(v===5){ R(ctx,'#0005',x+4,y+8,Z,Z-4); rr(ctx,'#5f3a12',x+1,y-4,Z-2,Z+2,3); rr(ctx,'#c98a3a',x+3,y-2,Z-6,Z-10,2); R(ctx,'#e8b060',x+5,y,Z-10,2); for(const i of [12,22,32]) R(ctx,'#8a5a20',x+i,y-1,1.6,Z-12); rr(ctx,'#8a5a20',x+3,y+Z-10,Z-6,6,1); if(M.crate.has(r*GW+c)) for(const [a,b] of [[8,6],[20,16],[27,8]]) R(ctx,'#3a2208',x+a,y+b,9,1.6); continue; }
      if(v===6){ put(ctx,art.kalk,x,y-6,Z,Z+6); continue; }
      if(v===3||v===4){ const col=v===3?'#4fd8ff':'#ffc33a'; R(ctx,'#1a2038',x,y-8,Z+.5,Z+8); for(let i=0;i<4;i++) R(ctx,i%2?'#3e4a78':'#59678c',x+2,y-6+i*12,Z-4,10); R(ctx,col,x+18,y-4,8,Z); light(x+22,y+18,60,col,.8,.2); continue; }
      R(ctx,'#56659a',x,y-12,Z+.5,Z+.5); R(ctx,'#6675ad',x+2,y-10,Z-4,Z-4); if((c*7+r*3)%5===0) R(ctx,'#7a8ac4',x+8,y-4,Z-16,2); if(cell(c,r-1)!==1) R(ctx,'#aebce4',x,y-12,Z+.5,1.6); if(cell(c,r+1)!==1){ R(ctx,'#38446e',x,y+Z-12,Z+.5,12); R(ctx,'#9fb0dc',x,y+Z-13,Z+.5,1.6); R(ctx,'#0004',x,y+Z-3,Z+.5,3); } }
    this.boxes.forEach((b,i)=>{ if(!vis(b.x,b.y)) return; const on=M.lit[i]; rr(ctx,'#1a2038',b.x-13,b.y-15,26,30,4); rr(ctx,'#59678c',b.x-11,b.y-13,22,26,3); shape(ctx,on?'#7dffb0':'#4fd8ff',[[b.x+3,b.y-10],[b.x-6,b.y+2],[b.x-.5,b.y+2],[b.x-3,b.y+10],[b.x+6,b.y-2],[b.x+.5,b.y-2]]); light(b.x,b.y,56,on?'#7dffb0':'#4fd8ff',1,.25+.15*Math.sin(time*5)); });
    for(const e of enemies) if(vis(e.x,cy(e),80)) this.paint(e); drawShots(); this.hero(); drawOrbs(); },
  paint(e){ const y=cy(e), fl=a=>e.flash>0&&a.flash?a.flash:a; if(e.k!=='turret') disc('#000',e.x+4,y+9,e.r*.9,.28);
    if(e===boss){ if(e.st==='beam') for(let i=0;i<(e.hp<e.max/2?2:1);i++){ const a=e.a+i*Math.PI, d=rayTo(e.x,y,a,900); ctx.save(); ctx.translate(e.x,y); ctx.rotate(a); if(e.q<1){ if(time*18%2<1.2) R(ctx,'#ff8a9a',20,-1,d-20,2); } else { R(ctx,'#ff2f5a66',20,-12,d-20,24); R(ctx,'#ff2f5a',20,-7,d-20,14); R(ctx,'#ffe0e8',20,-2.6,d-20,5.2); } ctx.restore(); if(e.q>1) for(let k=60;k<d;k+=90) light(e.x+Math.cos(a)*k,y+Math.sin(a)*k,90,'#ff3f6a',1,.3); }
      if(e.st==='rush'&&e.q<.8){ ctx.globalAlpha=.35; ctx.save(); ctx.translate(e.x,y); ctx.rotate(e.a); R(ctx,'#ff5f6f',0,-26,420,52); ctx.restore(); ctx.globalAlpha=1; } at0(fl(art.chief),e.x+(e.st==='rush'&&e.q<.8?rnd(-2,2):0),y,e.a,.92); light(e.x,y,140,e.hp<e.max/2?'#ff4f5f':'#8fb0ff',.9,.18); }
    else if(e.k==='turret'){ rr(ctx,'#1a2038',e.x-13,y-13,26,26,6); disc('#93a4bf',e.x,y,10); ctx.save(); ctx.translate(e.x,y); ctx.rotate(e.a); rr(ctx,'#10101f',2,-5,19,10,2); rr(ctx,'#d2deec',3,-3.6,16,7.2,1.6); ctx.restore(); disc(e.stun>0?'#4fd8ff':'#ff3f5a',e.x,y,4); if(e.flash>0) disc('#fff',e.x,y,12,.7); }
    else if(e.k==='drone') at0(fl(E.drone[(time*20|0)%2]),e.x,y+(e.stun>0?4:Math.sin(time*4+e.x)*1.5),e.stun>0?.4:0,1,Math.cos(e.a)<0?-1:1);
    else { const im=e.k==='blob'?KA.rod:e.k==='split'?KA.amoeba:e.k==='tardi'?art.tardi:e.k==='phage'?E.phage[(time*9|0)%6]:E.virus[(time*6|0)%2]; at0(fl(im),e.x+(e.k==='phage'&&e.w8>1.1||e.k==='tardi'&&e.w8>2?rnd(-1.5,1.5):0),y,e.k==='phage'?e.a-Math.PI/2:e.k==='virus'?Math.sin(time*3)*.2:e.a,(e.k==='phage'?.85:1)*(1+Math.sin(e.t*8)*.04)); }
    if(e.stun>0) for(let i=0;i<3;i++) disc('#9ff0ff',e.x+rnd(-e.r,e.r),y+rnd(-e.r,e.r),1.4); light(e.x,y,e.r+26,e.stun>0?'#4fd8ff':'#ff8a7a',.75,.12); },
  hero(){ if(!H.topi||respawnT>0||P.inv>0&&time*16%2<1) return; const im=M.mv?H.topr[(time*13|0)%8]:H.topi[(time*2|0)%2]; for(const q of M.trail||[]) if(time-q.t<.25&&time>=q.t){ ctx.save(); ctx.globalAlpha=.5-(time-q.t)*2; ctx.translate(q.x,q.y); ctx.rotate(q.a); ctx.scale(1.2,1.2); put(ctx,im.flash,-im.ax,-im.ay); ctx.restore(); } if(!M.cloak) disc('#000',P.x+3,P.y+5,17,.3); ctx.save(); ctx.globalAlpha=M.cloak?.32+.08*Math.sin(time*9):1; ctx.translate(P.x,P.y); ctx.rotate(M.a); ctx.scale(1.2,1.2); put(ctx,im,-im.ax,-im.ay); ctx.restore(); const [x,y]=this.gun(12); if(sel) disc(CELLS[sel].c[1],x,y,2.2); if(P.multi) disc('#9cc4ff',x,y,3.4,.6); if(P.recoil>.04) light(x,y,46,CELLS[sel].c[1],1,.45); light(P.x,P.y,M.cloak?70:115,'#cfe0ff',.85); if(M.cloak) circle('#8fe8ff',P.x,P.y,25+Math.sin(time*6)*2,1.4,.6); aura(P.x,P.y,30,30); },
  front(){ const y0=touch&&!pad.on?56:12, w=24; for(let i=0;i<4;i++){ ctx.globalAlpha=i<M.tubes?1:.22; put(ctx,art.tube,VW/2-48+i*w,y0,11,23.6); } ctx.globalAlpha=1;
    if(M.sus>0||M.alarm>0){ const x=P.x-cam.x, y=P.y-cam.y-36; R(ctx,'#0a0c1c',x-24,y,48,7); R(ctx,M.alarm>0?'#ff4f5f':'#ffd04f',x-22,y+2,44*(M.alarm>0?clamp(M.alarm/9,0,1):Math.min(1,M.sus)),3); if(M.alarm>0) text('ALARM',VW/2,y0+42,16,time*4%2<1?'#ff5f6f':'#ffd0d4','center',700); }
    if(bossState==='fight'||won) return; let t=null, bd=1e9; const all=M.tubes<4?items.filter(i=>i.k==='tube'):[bossState==='dead'?this.exit:this.gate]; for(const i of all){ const d=dist(i,P); if(d<bd){ bd=d; t=i; } } if(t&&bd>150){ const a=Math.atan2(t.y-P.y,t.x-P.x), x=P.x-cam.x+Math.cos(a)*52, y=P.y-cam.y+Math.sin(a)*52; ctx.globalAlpha=.75; shape(ctx,M.tubes<4?'#8ff5e0':'#ffc33a',[-.0,2.5,-2.5].map((q,i)=>[x+Math.cos(a+q)*(i?7:11),y+Math.sin(a+q)*(i?7:11)])); ctx.globalAlpha=1; } } };
const ROOM0=[0,0,0,0,'#39456c','#333e62','#cfe0ff'];
topM.bone=topM.bone.bind(topM); topM.dbg=field; topM.dbgc=cAt;
/* ================= BLODBANEN =================
   Set fra siden. Foxenfield surfer på et blodlegeme gennem portåren. srf(x) er blodets overflade, cl(x) er årens midte, og alt i vejen løses ved at
   springe over eller dykke under. Opdriften kaster hende op igen, så et dybt dyk giver et højt spring. */
const SZ=[{x:0,n:'Tarmvenen',c:'#ff9ab8',a:20,bg:[[92,22,52],[44,8,34]],w:[[255,170,170],[212,84,96],[150,40,62],[92,18,44]],b:[[214,44,66],[122,12,38]]},{x:10200,n:'Åreknuderne',c:'#d8a0ff',a:25,bg:[[70,26,88],[30,10,48]],w:[[232,176,255],[156,92,190],[100,48,134],[58,24,86]],b:[[176,40,104],[88,14,66]]},{x:20600,n:'Miltvenen',c:'#ffb060',a:32,bg:[[112,44,34],[50,12,24]],w:[[255,206,150],[222,116,72],[156,58,44],[96,26,32]],b:[[232,62,44],[134,18,24]]},{x:31200,n:'Portåren',c:'#ff7a6a',a:26,bg:[[96,14,30],[38,4,18]],w:[[255,150,130],[196,58,62],[134,26,42],[78,12,28]],b:[[206,28,48],[104,6,26]]}];
const surf={L:42000,V:310,hop:true,cps:[10100,20500,31100,41700],
  keys:()=>pad.on?`${label('u')} springer, venstre pind ned dykker, højre pind sigter|Spring igen i luften for en salto. ${label('f')} er turbo, der pløjer alt ned`:touch?'Venstre finger: op springer, ned dykker, højre finger skyder|Skub op igen i luften for en salto. TURBO pløjer alt ned':`${label('u')} springer, ${label('d')} dykker, musen sigter, ${label('s')} skyder|Spring igen i luften for en salto. Hold ${label('f')} for turbo, der pløjer alt ned`,
  falls:[3900,7600,13200,17800,22400,28800,33800,37200],                 // små vandfald
  pockets:[{x:12130,w:640,top:1,h:120},{x:15390,w:640,top:1,h:130},{x:16560,w:600,top:0,h:120},{x:19090,w:640,top:1,h:150},{x:26650,w:520,top:0,h:110},{x:35390,w:640,top:1,h:140}],
  cl(x){ let y=Math.sin(x*.0011)*46+Math.sin(x*.0027+1)*16; for(const f of this.falls){ const t=clamp((x-f)/190,0,1); y+=t*t*(3-2*t)*125; } return y; },
  zone(x){ let i=0; while(i<3&&x>=SZ[i+1].x) i++; return i; },
  amp(x){ const i=this.zone(x), k=i<3?clamp((x-SZ[i+1].x+400)/400,0,1):0; return lerp(SZ[i].a,SZ[Math.min(3,i+1)].a,k); },
  wall(x,top){ let h=196+9*Math.sin(x*.013+(top?0:2))+6*Math.sin(x*.029); for(const q of this.pockets) if(!!q.top===top) h+=q.h*clamp((q.w/2-Math.abs(x-q.x))/90,0,1); return this.cl(x)+(top?-h:h); },
  srf(x){ let y=this.cl(x)+this.amp(x)*(Math.sin((x-time*70)*.0148)+.32*Math.sin((x-time*110)*.031+1)); if(M?.pul) for(const p of M.pul){ const d=(x-p.x)/p.w; if(Math.abs(d)<3) y-=p.a*Math.exp(-d*d); } for(const h of this.whirl){ const d=(x-h.x)/62; if(Math.abs(d)<3) y+=66*Math.exp(-d*d); } return y; },
  clear(x,y){ return y>this.wall(x,true)&&y<this.wall(x,false); },
  build(){ const n=seeded(31), rn=(a,b)=>a+n()*(b-a), Q=this.q=[], O=this.obs0=[], W=this.whirl=[], A=(k,x,o)=>Q.push({k,x,...o}), cl=x=>this.cl(x),
      over=(x,c=7)=>{ for(let i=0;i<c;i++){ const t=i/(c-1); put1('dish',x-120+240*t,cl(x-120+240*t)-34-Math.sin(t*Math.PI)*70); } }, under=(x,c=7)=>{ for(let i=0;i<c;i++){ const t=i/(c-1); put1('dish',x-120+240*t,cl(x-120+240*t)+44+Math.sin(t*Math.PI)*62); } },
      sten=(x,up)=>O.push({k:'sten',x,up,s:rn(0,9),hp:6}), net=(x,up)=>O.push({k:'net',x,up,s:rn(0,9)}), klap=x=>O.push({k:'klap',x,s:rn(0,6)}), ring=(x,o)=>O.push({k:'ring',x,y:cl(x)+o}), hv=(x,h=130)=>{ W.push({x}); for(let i=0;i<8;i++) put1('dish',x+30+i*26,cl(x)-90-Math.sin((i+1)/9*Math.PI)*h); },
      virus=(x,o,c=4)=>{ for(let i=0;i<c;i++) A('virus',x+i*44,{o,a:16}); };
    // 1. Tarmvenen: ét greb ad gangen
    over(1000); over(1500); under(2100); under(2600); virus(3000,-80,3); over(3500); sten(4500,0); over(4500); A('blob',5050); A('blob',5150); sten(5650,1); under(5650); ring(6100,-70); ring(6300,-95); ring(6500,-70); virus(6900,60); sten(7250,0); A('blob',8200); A('blob',8330); A('blob',8460); over(8330); sten(8950,1); sten(9450,0); under(8950,5); virus(9650,-70,3);
    // 2. Åreknuderne: hvirvler, der kaster hende op i de udposede årer
    hv(10900,70); A('phage',11450); hv(11900,150); sten(12700,0); under(13500,5); A('phage',13900); sten(14150,1); virus(14450,-90); hv(15150,150); A('tardi',15750); over(16100,5); under(16500,9); A('phage',17100); sten(17400,0); A('tardi',18200); hv(18850,180); sten(19650,1); virus(19950,70,4);
    // 3. Miltvenen løber til, og kæmpebølgen kommer
    A('blob',21200); klap(21600); under(21950,5); A('tardi',22950); this.big=[{a:23400,b:26200},{a:29200,b:30800}]; for(const [x,o] of [[23800,-150],[24050,-120],[24500,-150],[25100,-160],[25600,-120],[29500,-150],[29900,-165],[30300,-130]]) ring(x,o); for(const x of [24300,24900,25400,29700,30100]) over(x,6); sten(24650,1); sten(25300,0); sten(25900,1); under(26600,9); klap(27150); A('phage',27500); A('phage',27640); net(27950,1); klap(28450); virus(28600,-80,5); sten(29450,0); sten(30450,1); A('tardi',30600);
    // 4. Portåren: størknet blod
    net(31750,0); net(32150,1); over(31750,5); A('tardi',32500); klap(32950); virus(33200,60,5); A('phage',34200); net(34350,0); sten(34700,1); hv(35150,170); klap(35850); A('blob',36250); A('blob',36370); net(36650,1); net(36950,0); A('tardi',37600); klap(37950); klap(38300); A('phage',38650); A('phage',38800); sten(39000,0); net(39350,1); ring(39700,-80); ring(39900,-100); virus(40050,-60,5); sten(40500,1); sten(40850,0); under(40500,5); over(40850,5); A('tardi',41100);
    for(const [k,x,o] of [['multi',2350,120],['coffee',6700,-60],['shield',9850,-110],['atp',13750,110],['coffee',14800,-100],['adr',17650,-90],['coffee',20250,60],['multi',21350,-110],['atp',22750,-80],['coffee',26950,-60],['shield',28750,110],['coffee',31400,-60],['adr',33500,-100],['multi',36100,-110],['coffee',37400,-110],['atp',39550,110],['shield',41250,-100],['coffee',41450,-60]]) put1(k,x,cl(x)+o);
    put1('gold',8330,cl(8330)-150,{id:'6,a'}); put1('gold',15400,cl(15400)-262,{id:'6,b'}); put1('gold',35400,cl(35400)-262,{id:'6,c'}); put1('life',16665,cl(16665)+262,{}); put1('chest',19100,cl(19100)-268,{});
    Q.sort((a,b)=>a.x-b.x); O.sort((a,b)=>a.x-b.x); for(const o of O) o.hi=this.big.some(b=>o.x>b.a+500&&o.x<b.b+100); this.cells=Array.from({length:34},(_,i)=>{ const m=seeded(i+9); return {x:m()*1900,y:m(),z:.3+m()*.55,r:m()*6,s:.3+m()*.45,v:m()-.5}; }); },
  init(){ spawn={x:0,y:0}; this.place(); },
  respawn(){ this.place(); },
  place(){ const x=spawn.x; Object.assign(M,{v:0,vy:0,act:false,pul:[],beat:1,sal:0,combo:0,boost:0,rot:0,air:0,wet:0,jh:false,spin:0,band:null,big:0,cp:this.cps.filter(q=>q<=x).length}); M.obs=this.obs0.map(o=>({...o})); M.i=this.q.findIndex(e=>e.x>x+(x?620:0)); if(M.i<0) M.i=this.q.length; if(x) M.obs=M.obs.filter(o=>o.x>x+560); cam.x=x; P.x=x-40; P.y=this.srf(P.x); P.vx=0; M.in=1; this.view(1); },
  view(k){ const c=this.cl(P.x+VW*.15), y=c-VH/2+clamp(P.y-c,-330,330)*(VH<400?.62:.5); cam.y=lerp(cam.y,y,k); },      // følger kun figuren, dæmpet så bølgerne ikke gynger skærmen
  adopt(e,f){ e.k='virus'; e.o=(f?cy(f):P.y)-this.cl(e.x)+(e.dir||1)*24; e.a=16; e.minion=true; },
  actOn(){ tone(200,.5,'sawtooth',.09,900); noise(.3,.08,1500); },
  rect(o){ const c=this.cl(o.x); if(o.k==='sten') return o.up?[this.wall(o.x,true),c+38-(o.hi?100:0)]:[c-24-(o.hi?70:0),this.wall(o.x,false)]; if(o.k==='net') return o.up?[this.wall(o.x,true),this.srf(o.x)+10]:[this.srf(o.x)-14,this.wall(o.x,false)]; return [0,0]; },
  gap(o){ return [this.cl(o.x)+Math.sin(time*1.25+o.s)*60,70]; },
  smash(o){ o.gone=true; const [a,b]=this.rect(o); for(let y=a+20;y<b;y+=34) puff(o.x,y,9,['#ffd86a','#e0a830','#fff0b0'],170,{g:200,s:4}); noise(.25,.16,900); tone(140,.2,'square',.1,50); shake=Math.max(shake,4); },
  block(s){ for(const o of M.obs){ if(o.gone||Math.abs(o.x-s.x)>30) continue; if(o.k==='klump'){ if(Math.hypot(o.x-s.x,this.srf(o.x)-s.y)<26){ o.hp-=(s.k===2?9:1)*wdmg(s.k); o.f=.08; if(o.hp<=0){ o.gone=true; puff(o.x,this.srf(o.x),18,C.mag,150); } return true; } continue; } if(o.k!=='sten'&&!(o.k==='net'&&s.k===2)) continue; const [a,b]=this.rect(o); if(s.y>a&&s.y<b){ if(o.k==='net') o.hp=0; else o.hp-=(s.k===2?9:.5)*wdmg(s.k); o.f=.08; if(o.hp<=0) this.smash(o); else if(!taught.has('plak')){ taught.add('plak'); popup(P.x,P.y-70,'Kolber sprænger årestenene',CELLS[2].c[1]); } return true; } } return false; },
  splash(v){ const y=this.srf(P.x), c=['#ff8a98','#ffc8cc','#d8344e']; puff(P.x,y,Math.min(26,6+v/22|0),c,60+v*.35,{a:-Math.PI/2,g:500}); noise(.12,Math.min(.12,v/4000),1400); },
  jump(v){ M.vy=-v+Math.min(0,M.sv||0)*.75; M.wet=0; M.air=.13; M.sal=0; tone(240,.16,'triangle',.1,560); this.splash(160); },
  salto(){ M.sal=.001; tone(420,.3,'sine',.08,980); },
  land(v){ if(M.sal>0&&M.sal<.86){ M.combo=0; M.v*=.55; M.plask=.7; popup(P.x,P.y-60,'PLASK!','#ff8a98'); noise(.3,.14,700); shake=Math.max(shake,5); }
    else if(M.did){ M.combo+=M.did; M.boost=Math.min(2.4,.9+.35*M.combo); P.ammo=Math.min(100,P.ammo+14*M.did); popup(P.x,P.y-60,M.did>1?`DOBBELT SALTO! x${M.combo}`:M.combo>1?`SALTO x${M.combo}`:'SALTO!','#ffe95a'); tone(520+60*Math.min(8,M.combo),.14,'triangle',.11,900); }
    M.did=0; M.sal=0; M.spin=0; if(v>90) this.splash(v); },
  step(dt,c,dead){
    const jump=touch&&!pad.on?c.y<-.55:!!input.u, tap=jump&&!M.jh, down=c.y>.45&&!dead; M.jh=jump; const act=ability(dt,!!c.act&&!dead,30,18), fightOn=bossState==='fight'; M.turbo=act; if(act) shake=Math.max(shake,1.2);
    M.boost-=dt; M.plask=(M.plask||0)-dt; const big=!fightOn&&(this.big||[]).some(b=>cam.x+VW*.3>b.a&&cam.x+VW*.3<b.b); if(big&&!M.isBig){ popup(P.x+60,P.y-90,'KÆMPEBØLGEN!','#ffe95a'); tone(60,1.6,'sawtooth',.13,130); noise(1.2,.12,500); shake=6; } M.isBig=big; M.big=lerp(M.big,big?1:0,1-Math.exp(-1.6*dt));
    const want=dead?60:(fightOn?230:this.V+cam.x*.0008)*(act?1.55:1)+(M.boost>0?110:0)+(P.adr>0?40:0)+M.big*95; M.v=lerp(M.v,want,1-Math.exp(-2.6*dt)); const adv=M.v*dt; cam.x+=adv; const X=cam.x;
    // pulsslag: en bølge kommer bagfra i takt med hjertet
    if((M.beat-=dt)<0){ M.beat=fightOn?3.4:2.7; if(!won){ tone(62,.16,'sine',.13,34); M.pul.push({x:X-150,w:86,a:42,v:M.v+250}); } } for(const p of M.pul) p.x+=(p.back?-300:p.v)*dt; M.pul=M.pul.filter(p=>!p.lock&&p.x>X-300&&p.x<X+VW+500); if(M.big>.02) M.pul.push({x:X+VW*.27,w:150,a:104*M.big,v:0,lock:1});
    if(!dead){ P.x+=adv; const sp=P.adr>0?1.3:1; dash(c,560,.24); if(P.dashT>0){ P.dashT-=dt; P.vx=M.dx; M.vy=M.dy; puff(P.x-20,P.y-14,2,['#8fe8ff','#fff'],50,{g:0}); } else P.vx=lerp(P.vx,c.x*225*sp,1-Math.exp(-8*dt));
      if(M.in>0){ M.in-=dt; P.x=lerp(X-40,X+VW*.3,1-Math.max(0,M.in)); P.inv=Math.max(P.inv,.2); } else P.x=clamp(P.x+P.vx*dt,X+46,X+VW*(fightOn?.6:.74));
      this.ride(dt,jump,tap,down); this.hits(); P.cool-=dt; const [gx,gy]=this.gun(0), q=aim(gx,gy,c,0); M.a=q.a; if(c.fire&&P.cool<=0){ const [x,y]=this.gun(24); fire(x,y,q,M.v); P.recoil=.12; } }
    while(M.i<this.q.length&&this.q[M.i].x<X+VW+70){ const {k,x,...o}=this.q[M.i++], e=foe(k,x,this.cl(x)+(o.o||0),o); e.cd=1; }
    this.view(1-Math.exp(-6*dt)); stepShots(dt,s=>!this.clear(s.x,s.y)||this.block(s)||s.x>X+VW+40||s.x<X-40); stepSpores(dt,o=>!this.clear(o.x,o.y)||o.x<X-20,14); stepItems(dt,32);
    for(const e of enemies){ clocks(e,dt); const d=dt*slow(e)*D.spd; if(!(e.stun>0)){ e.t+=d; this.think(e,d,dt); } else if(e===boss) e.x+=adv; if(e.x<X-90||e.y>this.cl(e.x)+420) e.gone=true; if(!dead&&e!==boss&&!e.off&&dist({x:e.x,y:cy(e)},{x:P.x,y:P.y-18})<e.r+15) this.meet(e); }
    for(const o of M.obs){ o.f-=dt; if(o.k==='klump') o.x-=95*dt; } M.obs=M.obs.filter(o=>!o.gone&&o.x>X-120);
    if(M.cp<this.cps.length&&X+VW*.3>this.cps[M.cp]&&!dead){ save({x:this.cps[M.cp]-VW*.3|0,y:0},P.x,P.y-60); M.cp++; }
    if(bossState==='wait'&&X>this.L&&!dead){ fight('clot',X+VW+120,this.srf(X+VW)); boss.hang=true; } if(bossState==='dead'&&!dead&&(M.out+=dt)>3.2) win(); M.p=clamp(X/this.L,0,1); },
  ride(dt,jump,tap,down){      // luft, overflade og dyk
    const s=this.srf(P.x), sv=clamp((this.srf(P.x+M.v*dt)-s)/dt,-330,420); M.sv=sv; M.air-=dt; if(P.dashT>0){ P.y+=M.vy*dt; M.wet=P.y>s+6?1:0; if(M.sal) M.sal=0; }
    else if(M.wet){ const dp=P.y-s; M.vy+=(down?760:-1050)*dt*(down?1:clamp(.45+dp/70,.45,1.35)); M.vy*=Math.exp(-(down?1.9:.7)*dt); if(tap&&dp<70&&!down) M.vy-=130; P.y+=M.vy*dt; if(Math.random()<.5) puff(P.x-16,P.y-8,1,['#ffb0b8','#ffe0e0'],30,{g:-120}); if(P.y<=s){ M.wet=0; M.air=0; if(M.vy>-150&&!down){ P.y=s; M.vy=sv; } else { this.splash(-M.vy); if(M.vy<-330) popup(P.x,P.y-50,'DELFINSPRING!','#8fe8ff'); M.did=0; M.sal=0; } } }
    else { const on=P.y>=s-3; if((on||M.air>0&&M.vy>-60)&&tap){ this.jump(440); M.air=0; P.y=Math.min(P.y,s)-4; }
      else if(tap&&!on&&(!M.sal||M.sal>=1)&&!(M.plask>0)) this.salto();
      if(P.y>=s-3&&M.vy>=-1&&down){ M.wet=1; M.vy=Math.max(M.vy,190); this.splash(150); if(M.did||M.sal) this.land(200); P.y=s+4; return; }
      M.vy+=(down?1750:jump&&M.vy>0&&!M.sal?470:1000)*dt; if(M.sal>0){ const o=M.sal; M.sal=Math.min(1,M.sal+dt/.52); if(o<1&&M.sal>=1){ M.did=(M.did||0)+1; tone(880,.08,'triangle',.08,1200); } } const y=P.y+M.vy*dt;
      if(y>=s-4&&M.vy>=sv-60){ const v=M.vy-sv; if(P.y<s-10||M.did||M.sal) this.land(v); if(down){ M.wet=1; M.vy=Math.max(210,M.vy*.75); P.y=s+4; } else { P.y=s; M.vy=sv; M.air=.13; } } else P.y=y; }
    const t=this.wall(P.x,true)+46, b=this.wall(P.x,false)-8; if(P.y<t){ P.y=t; M.vy=Math.max(0,M.vy); } if(P.y>b){ P.y=b; M.vy=Math.min(0,M.vy); } P.vy=M.vy;
    const flat=clamp(Math.atan2(this.srf(P.x+16)-this.srf(P.x-16),32),-.7,.7), air=M.wet?clamp(M.vy*.0016,-.7,.7):P.y<s-6?clamp(M.vy*.0008,-.4,.4):flat; M.rot=lerp(M.rot,air,1-Math.exp(-12*dt)); if(!M.wet&&P.y>=s-3&&!dead0()&&Math.random()<.6) puff(P.x-22,P.y,1,['#ffb0b8','#fff0f0'],70,{a:-2.6,g:420}); },
  meet(e){ if(M.turbo||P.dashT>0){ P.inv=Math.max(P.inv,.12); if(!(e.dz>time)){ e.dz=time+.3; ram(e,M.turbo?9:4); } return; }
    if(M.vy>70&&P.y<cy(e)+4&&e.k!=='tardi'){ ram(e,8); M.vy=-430; P.y-=6; M.wet=0; M.sal=0; M.did=0; P.inv=Math.max(P.inv,.25); popup(e.x,cy(e)-24,'HOP!','#8fe89a'); tone(300,.14,'square',.08,700); return; } if(ouch()) ram(e,3); },
  hits(){ const y0=P.y-40, y1=P.y+4, safe=M.turbo||P.dashT>0;
    for(const o of M.obs){ const d=o.x-P.x; if(o.gone||Math.abs(d)>40) continue;
      if(o.k==='ring'){ if(Math.hypot(d,o.y-P.y+18)<38){ o.gone=true; M.boost=Math.max(M.boost,1.1); P.ammo=Math.min(100,P.ammo+12); lab.dish+=DF.dish; tone(660,.14,'triangle',.1,990); puff(o.x,o.y,14,['#8fe8ff','#fff'],150,{g:0}); } continue; }
      if(o.k==='klap'){ if(Math.abs(d)<9){ const [c,h]=this.gap(o); if(y0<c-h||y1>c+h){ if(!safe) ouch(); } } continue; }
      if(o.k==='klump'){ if(Math.hypot(d,this.srf(o.x)-P.y+12)<34){ if(!safe) ouch(); o.gone=true; puff(o.x,P.y,18,C.mag,150); } continue; }
      const [a,b]=this.rect(o); if(Math.abs(d)<(o.k==='net'?9:32)&&y1>a&&y0+8<b){ if(o.k==='sten'){ if(!safe) ouch(); this.smash(o); } else if(!safe) ouch(); else o.gone=true; } }
    for(const h of this.whirl) if(Math.abs(h.x-P.x)<30&&P.y>this.srf(P.x)-12&&!(h.t>time)){ h.t=time+1.5; M.vy=-840; M.wet=0; M.air=0; P.y=Math.min(P.y,this.srf(P.x)-6); M.sal=.001; M.did=0; M.spin=1; P.inv=Math.max(P.inv,.7); popup(P.x,P.y-50,'HVIRVEL!','#d8a0ff'); tone(180,.6,'sine',.14,1100); this.splash(420); }
    if(M.band&&M.band.t>1.15&&M.band.t<1.5){ const s=this.srf(P.x); if(M.band.up?P.y<s+36:P.y>s-20) if(!safe) ouch(); } },
  think(e,d,w){ const X=cam.x, y=cy(e), sx=e.x-X;
    if(e.k==='virus'){ e.x-=45*d; setY(e,this.cl(e.x)+(e.o||0)+Math.sin(e.t*3)*(e.a||0)); }
    if(e.k==='blob'){ e.x+=40*d; setY(e,this.srf(e.x)-7); }
    if(e.k==='phage'){ if(!e.st){ setY(e,this.wall(e.x,true)+24); if(e.x-P.x<350){ e.st=1; e.w8=0; tone(700,.2,'sawtooth',.04,200); } } else if(e.st===1){ e.x+=M.v*.55*w; if((e.w8+=d)>.5){ e.st=2; e.vy=120; } } else { e.vy+=620*d; e.x+=M.v*.3*w; setY(e,y+e.vy*d); if(y>this.srf(e.x)+10){ puff(e.x,y,10,C.mag,130); e.off=true; if(y>this.wall(e.x,false)-10) e.gone=true; } } }
    if(e.k==='tardi'){ if(!e.st){ setY(e,this.srf(e.x)+88); if(e.x-P.x<400){ e.st=1; e.w8=0; } } else if(e.st===1){ e.x+=M.v*.35*w; setY(e,this.srf(e.x)+88); if(Math.random()<.5) puff(e.x+rnd(-18,18),this.srf(e.x),1,['#fff','#ffc8cc'],50,{a:-1.57,g:300}); if((e.w8+=d)>.6){ e.st=2; e.vy=-590; tone(160,.3,'sawtooth',.08,420); noise(.2,.1,900); } } else { const u=y<this.srf(e.x); e.vy+=(u?900:200)*d; setY(e,y+e.vy*d); if(e.vy>0&&!u&&e.st===2){ e.st=3; e.vy=150; } } }
    if(e===boss){ const rage=e.hp<e.max/2, home=X+VW-(rage?120:96); e.x+=M.v*w; e.x+=clamp(home-e.x,-130*w,130*w); setY(e,lerp(y,this.srf(e.x)-26,1-Math.exp(-5*w))); if(M.band&&(M.band.t+=w)>1.8) M.band=null; if(sx>VW-30||(e.cd-=w*D.rate)>0) return; const n=e.n++%5;
      if(n===0){ const a=Math.atan2(P.y-16-y,P.x-e.x), c=rage?5:3; for(let i=0;i<c;i++) orbAt(e.x-40,y,a+(i-(c-1)/2)*.2,140); tone(150,.2,'sawtooth',.08,80); e.cd=1.2; }
      if(n===1){ for(let i=0;i<(rage?3:2);i++) M.obs.push({k:'klump',x:e.x-30+i*330,hp:4,s:i}); popup(e.x,y-80,'Blodklumper!','#ff8a98'); tone(90,.3,'square',.1,50); e.cd=2.3; }
      if(n===2||n===4&&rage){ M.band={t:0,up:n===4?!M.lastUp:Math.random()<.5}; M.lastUp=M.band.up; popup(P.x+60,P.y-80,M.band.up?'DYK!':'SPRING!',M.band.up?'#8fe8ff':'#ffe95a'); tone(120,.8,'sawtooth',.09,300); e.cd=2.4; }
      if(n===3){ M.pul.push({x:e.x,w:92,a:88,v:0,back:1}); for(const o of [-190,-150]) M.obs.push({k:'ring',x:e.x-260+(o+190)*2,y:this.cl(e.x)+o}); shake=9; noise(.4,.18,500); tone(60,.7,'sawtooth',.14,30); e.cd=1.5; }
      if(n===4&&!rage){ for(let i=0;i<2;i++){ const v=foe('virus',e.x-50+i*60,y,{minion:true,a:12}); v.o=[-105,85][i]; } e.cd=1.8; } } },
  after(){ M.obs=[]; M.band=null; },
  amb:()=>[242,232,240],
  gun(l){ const r=M.rot, f=Math.cos(M.a||0)<0?-1:1, h=M.wet?20:25; const x=P.x+Math.sin(r)*h+4*f, y=P.y-6-Math.cos(r)*h; return [x+Math.cos(M.a||0)*l,y+Math.sin(M.a||0)*l]; },
  draw(){ const X=cam.x, Y=cam.y, z=this.zone(X+VW*.5), Z=SZ[z], N=SZ[Math.min(3,z+1)], k=z<3?clamp((X+VW*.5-N.x+500)/500,0,1):0, col=(a,b)=>mix(a,b,k), st=12, x0=Math.floor((X-st)/st)*st, xe=X+VW+st*2, hue=k>.5?N.c:Z.c;
    if(z!==M.z){ if(M.z!==undefined&&M.t>6.5) popup(P.x+120,P.y-70,Z.n,Z.c); M.z=z; }
    grad(ctx,X-9,Y-9,VW+18,VH+18,col(Z.bg[0],N.bg[0]),col(Z.bg[1],N.bg[1]));
    // årens bagvæg: lange endotelceller med kerner, i to dybder
    { const p=.45, w=168, h=62, ox=X*(1-p), oy=Y*(1-p)*.6, oval=(c,x,y,a,b,al)=>{ ctx.save(); ctx.globalAlpha=al; ctx.translate(x,y); ctx.scale(1,b/a); dot(ctx,c,0,0,a); ctx.restore(); }; for(let r=Math.floor((Y-oy)/h)-1;r*h+oy<Y+VH+h;r++) for(let c=Math.floor((X-ox)/w)-1;c*w+ox<X+VW+w;c++){ const x=c*w+ox+(r&1?w/2:0)+Math.sin(r*7+c*3)*9, y=r*h+oy+Math.sin(c*2.3+r)*5; oval('#120410',x,y+3,w*.47,h*.45,.3); oval(hue,x,y,w*.46,h*.42,.1+.03*Math.sin(c*3+r*5)); oval(hue,x-10,y-6,w*.3,h*.2,.07); oval('#1a0616',x+Math.sin(c+r)*14,y,h*.3,h*.17,.4); } }
    for(let i=0;i<9;i++){ const w=VW+300, x=X+((i*211-X*.18)%w+w)%w-150; ctx.globalAlpha=.05; shape(ctx,'#fff0f0',[[x,Y-9],[x+46,Y-9],[x-60,Y+VH+9],[x-150,Y+VH+9]]); ctx.globalAlpha=1; }
    // bageste bølge
    const back=x=>this.srf(x*1+40)-26-Math.sin(x*.011+time)*9; for(let x=x0;x<xe;x+=st){ shape(ctx,col(Z.b[1],N.b[1]),[[x,back(x)],[x+st+.5,back(x+st)],[x+st+.5,Y+VH+9],[x,Y+VH+9]]); } ctx.globalAlpha=.5; for(let x=x0;x<xe;x+=st) shape(ctx,hue,[[x,back(x)],[x+st+.5,back(x+st)],[x+st+.5,back(x+st)+2.4],[x,back(x)+2.4]]); ctx.globalAlpha=1;
    for(const q of this.cells){ const w=VW+200, x=X+((q.x-X*q.z*.8+time*30)%w+w)%w-100, a=this.srf(x)+26, b=this.wall(x,false), y=lerp(a,b,q.y*.9)+Math.sin(time+q.r)*5; ctx.save(); ctx.globalAlpha=.42+q.z*.3; ctx.translate(x,y); ctx.rotate(q.r+time*q.v); ctx.scale(q.s,q.s*(.4+.6*Math.abs(Math.cos(time*.7+q.r)))); put(ctx,art.rbc,-32,-32); ctx.restore(); }
    for(const h of this.whirl) if(vis(h.x,this.cl(h.x),200)) this.vortex(h);
    for(const o of M.obs) if(vis(o.x,this.cl(o.x),500)) this.paintObs(o);
    for(const i of items) if(vis(i.x,i.y)) drawItem(i,Math.sin(time*3+i.x*.05)*2.5);
    if(M.band) this.paintBand();
    for(const e of enemies) if(vis(e.x,cy(e),150)) this.paint(e);
    if(respawnT<=0&&!(P.inv>0&&time*16%2<1)) this.hero();
    // forreste blod: gennemsigtigt, så man kan se, hvad der er under overfladen
    const B=col(Z.b[0],N.b[0]), D1=col(Z.b[1],N.b[1]); for(let x=x0;x<xe;x+=st){ const a=this.srf(x), b=this.srf(x+st), q=(d,c,al,e)=>{ ctx.globalAlpha=al; shape(ctx,c,[[x,a+d],[x+st,b+d],[x+st,e===undefined?Y+VH+9:b+e],[x,e===undefined?Y+VH+9:a+e]]); }; q(0,B,.4); q(70,D1,.3); q(0,'#ff8a96',.55,9); q(0,'#fff0f0',.95,2.6); const f=Math.sin(x*.05+time*2)*4; q(17+f,'#ff9aa4',.22,20+f); q(42-f,'#ff9aa4',.14,45-f); } ctx.globalAlpha=1;
    for(const p of M.pul) if(vis(p.x,this.cl(p.x),200)) for(let i=-3;i<=3;i++){ const x=p.x+i*p.w*.2, y=this.srf(x); disc('#fff4f4',x,y-1,2.6+Math.sin(time*9+i*2)*1.4,.75); if(p.lock&&i<0) for(let j=0;j<3;j++) disc('#ffd8dc',x-j*13+rnd(-3,3),y+j*8+rnd(-3,3),5-j,.5); }
    // årevæggen: lag på lag
    const W=[0,1,2,3].map(i=>col(Z.w[i],N.w[i])), pu=1.5*Math.sin(time*2.3); for(let x=x0;x<xe;x+=st) for(const top of [true,false]){ const h0=this.wall(x,top), h1=this.wall(x+st,top), g=top?-1:1, e=top?Math.min(Y,h0)-40:Math.max(Y+VH,h0)+40; [0,3.5,13,30].forEach((d,i)=>shape(ctx,W[i],[[x,h0+g*(d+pu)],[x+st+.5,h1+g*(d+pu)],[x+st+.5,e],[x,e]])); }
    for(let i=Math.floor(X/58)-1;i*58<xe;i++) for(const top of [true,false]){ const x=i*58+(top?0:27), y=this.wall(x,top)+(top?-8:8); ctx.save(); ctx.translate(x,y); ctx.scale(1,.42); dot(ctx,W[3],0,0,8); dot(ctx,W[0],-2,-2,3); ctx.restore(); if(i%2) disc(W[2],x+20,y+(top?-34:34),5+i%3*2,.8); }
    drawShots(); drawOrbs(); if(M.turbo||M.boost>0||M.big>.4) for(let i=0;i<(M.turbo?18:9);i++){ const w=VW+80, x=X+((i*97-time*900)%w+w)%w-40; ctx.globalAlpha=.4; rr(ctx,M.turbo?'#ffd8a0':'#ffeaea',x,Y+(i*71)%VH,46,1.8,.9); ctx.globalAlpha=1; } },
  vortex(h){ const s=this.srf(h.x); for(let i=0;i<9;i++){ const t=i/9, w=58*(1-t*.82), y=s-34+i*15+Math.sin(time*5+i)*2; ctx.globalAlpha=.7-t*.3; ctx.strokeStyle=i%2?'#ffd8f4':'#d07aff'; ctx.lineWidth=3.4-t*2; ctx.beginPath(); for(let j=0;j<=12;j++){ const a=time*9+i*.8+j*.36, x=h.x+Math.cos(a)*w, v=y+Math.sin(a)*w*.2; j?ctx.lineTo(x,v):ctx.moveTo(x,v); } ctx.stroke(); } ctx.globalAlpha=1; for(let i=0;i<3;i++){ const y=s-64-((time*60+i*22)%66); shape(ctx,'#f4d8ff99',[[h.x-9,y+7],[h.x,y],[h.x+9,y+7],[h.x,y+3]]); } light(h.x,s-10,120,'#c070ff',1,.25); },
  paintObs(o){ const rope=(x0,y0,x1,y1,w,c,q)=>{ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); for(let i=0;i<=10;i++){ const t=i/10, x=lerp(x0,x1,t)+Math.sin(t*7+q+time*2)*4*Math.sin(t*Math.PI), y=lerp(y0,y1,t); i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); };
    if(o.k==='ring'){ ctx.strokeStyle='#8fe8ff'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(o.x,o.y,14+3*Math.sin(time*3+o.x),27,0,0,7); ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.6; ctx.stroke(); text('O₂',o.x,o.y+4,10,'#dff6ff','center',700); light(o.x,o.y,60,'#8fe8ff',1,.3); return; }
    if(o.k==='klump'){ const y=this.srf(o.x)-4; for(const [a,b,q] of [[-11,2,.42],[11,3,.4],[0,-8,.5]]) at0(art.fedt[2],o.x+a,y+b,o.s+a,q); if(o.f>0) disc('#fff',o.x,y,18,.6); return; }
    if(o.k==='klap'){ const [c,h]=this.gap(o); for(const top of [true,false]){ const w=this.wall(o.x,top), e=top?c-h:c+h, g=top?1:-1, L1=Math.abs(e-w); for(let i=0;i<8;i++){ const t0=i/8, t1=(i+1.08)/8, bend=t=>Math.sin(t*1.5)*30, wd=t=>17*(1-t*.72); shape(ctx,mix([140,40,60],[255,196,180],t0),[[o.x+bend(t0)-wd(t0),w+g*L1*t0],[o.x+bend(t0)+wd(t0),w+g*L1*t0],[o.x+bend(t1)+wd(t1),w+g*L1*t1],[o.x+bend(t1)-wd(t1),w+g*L1*t1]]); } rope(o.x-6,w,o.x+22,e-g*8,1.6,'#fff0e4',0); disc('#fff4ea',o.x+30,e,5); light(o.x+30,e,40,'#ffd0c0',.8,.2); } return; }
    const [a,b]=this.rect(o);
    if(o.k==='net'){ for(let i=0;i<4;i++) rope(o.x-12+i*8,a-6,o.x-10+((i*3)%4)*7,b+6,i%2?2.2:3.6,i%2?'#ffe6a0':'#c98a44',i*2+o.s); for(let y=a+14;y<b;y+=26) rope(o.x-13,y,o.x+13,y+9,1.8,'#fff0c4',y); const e=o.up?b:a; disc('#d03040',o.x-4,e,6); disc('#ff8a80',o.x+7,e+3,5); light(o.x,(a+b)/2,60,'#ffcf80',.8,.12); return; }
    const n=Math.ceil((b-a)/30); for(let i=0;i<=n;i++){ const t=i/n, tip=o.up?1-t:t, y=lerp(a-6,b,t), r=Math.sin(o.s*7+i*2.3); for(const d of [-1,1]) at0(i%3===1?art.kalk:art.fedt[i%2],o.x+d*(5+tip*11)+r*6,y+(o.up?-14:14)+d*7,r*3+d,i%3===1?.62+.35*tip:(.42+.3*tip)*(1+.14*r*d)); } const e=o.up?b-10:a+10; at0(art.kalk,o.x-7,e+(o.up?-10:10),.2,.6); disc('#fff8e4',o.x+9,e,4); if(o.f>0){ ctx.globalAlpha=.45; for(let y=a+20;y<b;y+=30) dot(ctx,'#fff',o.x,y,22); ctx.globalAlpha=1; } else if(o.hp<4) for(let y=a+30;y<b;y+=50) R(ctx,'#6a4a10',o.x-14,y,26,2); },
  paintBand(){ const t=M.band.t, X=cam.x, up=M.band.up, on=t>1.15&&t<1.5, al=t<1.15?(time*14%2<1.2?.26:.1):on?.7:.2; for(let x=Math.floor(X/24)*24;x<X+VW+24;x+=24){ const s=this.srf(x), a=up?this.wall(x,true):s+2, b=up?s-2:this.wall(x,false); ctx.globalAlpha=al; { const s2=this.srf(x+24); shape(ctx,on?'#ffb04a':'#ff5f6f',[[x,a],[x+24,up?this.wall(x+24,true):s2+2],[x+24,up?s2-2:this.wall(x+24,false)],[x,b]]); } if(on){ ctx.globalAlpha=.9; ctx.strokeStyle='#fff0c4'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,a); ctx.lineTo(x+24,(a+b)/2); ctx.lineTo(x,b); ctx.stroke(); } } ctx.globalAlpha=1; },
  hero(){ const s=this.srf(P.x), air=!M.wet&&P.y<s-8, f=Math.cos(M.a||0)<0?-1:1, spin=M.spin?M.sal*TAU*2:M.sal*TAU, r=M.rot+spin+(M.plask>0?Math.sin(time*30)*.14:0), im=dress(air&&!M.sal?loop01(M.vy<0?A.jump:A.fall,time*9):A.duck[(time*5|0)%A.duck.length]);
    if(M.turbo) for(const d of [0,9]) shape(ctx,d?'#fff0b0':'#ff9a3a',[[P.x-24,P.y-3+d*.3],[P.x-62-rnd(0,18)+d*2,P.y+3],[P.x-24,P.y+9-d*.3]]);
    ctx.save(); ctx.translate(P.x,P.y-16); ctx.rotate(r); ctx.translate(0,16); ctx.save(); ctx.scale(1.15,.36); put(ctx,art.rbc,-32,-22); ctx.restore(); foot(im,0,-3,0,1,f); ctx.restore();
    if(!M.sal){ const [x,y]=this.gun(0), g=dress(A.gun[+P.multi]), rc=P.recoil>0?P.recoil*30:0; ctx.save(); ctx.translate(x,y); if(f<0) ctx.scale(-1,1); ctx.rotate(f<0?Math.PI-(M.a||0):M.a||0); put(ctx,g,-g.ax-rc,-g.ay); ctx.restore(); if(P.recoil>.04){ const [u,v]=this.gun(34); disc(CELLS[sel].c[1],u,v,5,.8); light(u,v,46,CELLS[sel].c[1],1,.4); } }
    light(P.x,P.y-20,130,'#ffe8e0',.9,.1); aura(P.x,P.y-20,40,36); },
  paint(e){ const y=cy(e), fl=a=>e.flash>0&&a.flash?a.flash:a, s=this.srf(e.x);
    if(e===boss){ for(let i=0;i<8;i++){ const top=i%2===0, x=e.x-50+i*20, w=this.wall(x,top); for(const [lw,c] of [[9,'#3a1408'],[5,'#c98a44'],[1.8,'#ffe6b0']]){ ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); for(let j=0;j<=8;j++){ const t=j/8, q=Math.sin(t*Math.PI)*Math.sin(time*3+i)*9; j?ctx.lineTo(lerp(e.x+(i-4)*9,x,t)+q,lerp(y,w,t)):ctx.moveTo(e.x+(i-4)*9+q,y); } ctx.stroke(); } } at0(fl(art.clot),e.x,y,Math.sin(time*1.7)*.07,.98+.03*Math.sin(time*9)); light(e.x,y,150,e.hp<e.max/2?'#ff4f5f':'#ff9a8a',.9,.2); }
    else { if(e.k==='phage'&&!e.st){ R(ctx,'#ffffff55',e.x-.6,y-40,1.2,30); } const im=e.k==='virus'?E.virus[(time*6|0)%2]:e.k==='tardi'?art.tardi:E[e.k][(time*8|0)%E[e.k].length], up=e.k==='tardi'&&e.st>=2; at0(fl(im),e.x+(e.st===1&&e.k==='phage'?rnd(-1.6,1.6):0),y,up?(e.vy<0?-1.2:1.2):e.k==='blob'?clamp((this.srf(e.x+8)-s)/8,-.5,.5):0,e.k==='blob'?1.15:1,-1); if(e.k==='tardi'&&e.st===1) shape(ctx,'#ffd04f',[[e.x-8,s-34],[e.x+8,s-34],[e.x,s-20]]); light(e.x,y,46,'#ff9a8a',.6,.08); }
    if(e.stun>0) for(let i=0;i<3;i++) disc('#9ff0ff',e.x+rnd(-e.r,e.r),y+rnd(-e.r,e.r),1.4); },
  front(){ bar(M.p||0,this.cps.map(x=>x/this.L)); if(M.combo>1&&M.boost>0) text(`SALTO x${M.combo}`,VW/2,touch&&!pad.on?82:42,14,'#ffe95a','center',700); } };
const dead0=()=>respawnT>0;
/* ---------- ramme ---------- */
const modes={ship,top:topM,surf};
// evnerne: knoglebroen findes kun oppefra, nervepulsen virker alle steder
function bro(ask){ if(!mode?.bone) return false; if(ask) return true; const a=M.a||0; mode.bone({x:P.x+Math.cos(a)*66,y:P.y+Math.sin(a)*66,vx:Math.cos(a),vy:Math.sin(a)}); return true; }
function puls(q){ for(const o of spores) if(o.t>0&&Math.hypot(o.x-P.x,o.y-P.y)<q) o.t=0; mode.puls?.(q); }
return {bro,puls,art,
  build(k){ mode=modes[k]; mode.build(); },
  init(){ mode=modes[L.sp]; M={t:0,out:0}; items=itemSpawns.map((i,n)=>({...i,si:n,got:false})); mode.init(); },
  respawn(){ P=newP(P.x,P.y); P.inv=2; shots=[]; spores=[]; items=items.filter(i=>!i.extra); if(bossState!=='dead'){ bossState='wait'; boss=null; } if(L.sp!=='top') enemies=[]; mode.respawn(); },
  sees:(x,y,a,b)=>mode.sees?mode.sees(x,y,a,b):true,
  bossDead(){ bossState='dead'; const b=boss, y=cy(b); enemies=enemies.filter(e=>!e.minion&&e!==b); boss=null; spores=[]; M.out=0; for(let i=0;i<6;i++) puff(b.x+rnd(-45,45),y+rnd(-45,45),28,[...C.mag,...C.green,...C.med],280,{s:6,life:2,g:60}); freeze=.25; shake=16; flash=.5; noise(.5,.25,2500); tone(120,1,'sawtooth',.16,25); stat.kill++; popup(b.x,y-70,L.boss.out,'#ffc33a'); for(let i=0;i<12;i++) items.push({k:'dish',x:b.x+rnd(-60,60),y:y+rnd(-50,50),got:false,extra:true}); mode.after?.(b); },
  update(dt){ M.t+=dt; const c=ctl(); if(pad.on&&input.u&&!mode.hop) c.act=true; const dead=respawnT>0; if(dead){ respawnT-=dt; if(respawnT<=0) return respawn(); } else { tick(dt); P.inv-=dt; P.recoil-=dt; P.hurtT-=dt; } if(won) return; mode.step(dt,c,dead||won); smalls(dt); },
  render(){ lights=[]; const q=shake>0?shake*.5:0, X=Math.round((cam.x+rnd(-q,q))*S)/S, Y=Math.round((cam.y+rnd(-q,q))*S)/S; ctx.setTransform(S,0,0,S,0,0); ctx.globalAlpha=1; ctx.imageSmoothingEnabled=true; R(ctx,'#05060c',0,0,VW,VH); ctx.translate(-X,-Y); mode.draw(); drawFx(); drawParts(); shine(mode.amb?.()||[205,215,235],X,Y); overlay(X,Y); },
  front(){ mode.front?.(); if(started) banner(); },
  get M(){ return M; }, get mode(){ return mode; }, modes, foe, bar, fn:{RAD,strike,ram,ouch,clocks,slow,adopt,save,fight,put1} };
})();

'use strict';
/* ================= HOVEDBANE 4: HJERTET =================
   Hjertet er frosset og går i stå. Man finder den sidste gnist i sinusknuden og bærer den samme vej, som strømmen løber i et rigtigt hjerte:
   sinusknuden, forkamrene, AV-knuden, skillevæggen, hjertekamrene og spidsen. Gnisten (sp) kastes og kaldes tilbage med nervepuls-tasten.
   Sidder den i et knudepunkt (sock), trækker musklen sig sammen: lift hejser, valve åbner, crush knuser. Et knudepunkt med keep bliver ved med at slå selv.
   Uden gnist er der mørkt og koldt: jetpipetten fryser, og varmen (warm) falder. Et område, der er vækket (awake), er varmt og rødt. */
window.HJE=(()=>{
const AREAS=[                       // [navn, sted, x0, y0, x1, y1, lys, tekst]
  ['Sinusknuden','Øverst til venstre',2,3,53,23,[226,150,140],'Her begynder hvert slag'],
  ['Venstre forkammer','Gennem Bachmanns bundt',53,3,130,35,[226,146,146],'Lungernes blod kommer ind her'],
  ['Højre forkammer','Under sinusknuden',2,24,61,54,[214,136,142],'Kroppens blod kommer ind her'],
  ['AV-knuden','Midt i hjertet',61,36,100,53,[236,168,130],'Strømmen må vente her'],
  ['Skillevæggen','His’ bundt',69,53,101,77,[222,150,136],'Gnisten deler sig i to'],
  ['Venstre hjertekammer','Den stærkeste muskel',101,46,188,100,[232,136,128],'Hver muskel skal slå igen'],
  ['Tværbåndet','Under skillevæggen',69,86,104,100,[222,146,136],'Strømmens bro mellem kamrene'],
  ['Højre hjertekammer','Til venstre, set forfra',2,58,69,100,[222,132,136],'Herfra går blodet til lungerne'],
  ['Hjertespidsen','Helt nederst',2,100,104,114,[230,132,150],'Noget slår i utakt'],
  ['Lungearterien','Ud mod lungerne',104,100,188,114,[240,150,140],'Lad blodet bære dig']];
const GOALS=[['gnist','Find hjertets sidste gnist'],['i1','Åbn klappen, og følg strømmen mod venstre forkammer'],['i2','Kom gennem venstre forkammer og det ovale hul'],['i3','Find ned til AV-knuden'],['av','Sæt gnisten i AV-knuden, og forsvar den'],['i5','Brug begge gnister, og kom ned gennem skillevæggen'],['vk','Få de tre muskler i venstre kammer til at slå'],['hk','Få de tre muskler i højre kammer til at slå'],['flim','Find det, der slår i utakt, i hjertespidsen'],['slag','Kast gnisten i den store muskel'],['','Hjertet slår! Lad blodet bære dig ud']];
const POINTS={gnist:[27,19],i1:[41,14],i2:[63,31],i3:[56,45],av:[80,43],i5:[99,68],vk:[144,72],hk:[34,74],flim:[90,106],slag:[90,104],'':[184,110]};
const MINDER=['1994: Unge Neidermann sender sin allerførste artikel. Han har pyntet sig','Han venter ved postkassen i tre måneder','Svaret kommer. Reviewer 2 skriver kun ét ord: Nej','Den nat lukker hans hjerte. Han sover med artiklen under puden','Siden har han selv været Reviewer 2. Ingen skulle have det bedre end ham'];

/* ---------- billeder ---------- */
const TAU=6.2832, eyes=(s,x,y,g,r=3.4,c='#200a18')=>{ for(const u of [x,x+g]) s.ell(u,y,r,r*1.15,['#fff'],INK).rect(u-.4,y-.8,2.2,2.6,c); };
const brow=(s,x,y,g,c)=>{ s.poly([[x-5,y-7],[x+4,y-3],[x+4,y-.4],[x-5,y-4]],c).poly([[x+g+5,y-7],[x+g-4,y-3],[x+g-4,y-.4],[x+g+5,y-4]],c); };
const fros=[0,1].map(o=>spr(58,58,s=>{ const B=['#1c4a86','#3f86c8','#8cc8f0','#e2f6ff'], K=['#5fa8dc','#bfe6ff','#ffffff']; for(const [x,y,u,v] of [[14,26,4,12],[22,17,18,2],[31,15,33,0],[40,18,46,4],[46,27,56,17]]) s.cap(x,y,u,v,5,.8,K); s.cap(20,46,16,55,5,4,B,INK).cap(37,46,41,55,5,4,B,INK).ell(29,34,18,17,B,INK).cap(13,36,6,o?26:44,4.4,3.4,B,INK).cap(45,36,52,o?26:44,4.4,3.4,B,INK).ell(21,26,6,3,['#f4fcff']); eyes(s,24,31,12,4,'#0c3068'); brow(s,24,30,12,'#123a78'); if(o){ s.ell(31,42,8,5,['#0c2850']); for(let i=0;i<4;i++) s.poly([[25+i*3.4,38.4],[28+i*3.4,38.4],[26.6+i*3.4,42]],'#fff'); } else s.rect(26,41,10,2.2,'#123a78'); }));
const bind=[0,1].map(o=>spr(72,60,s=>{ const G=['#5c5068','#9c8ca8','#d4c8dc','#fff6ff']; for(const [x,y,u,v] of [[24,34,3,20],[24,40,2,50],[46,34,68,18],[46,40,70,50],[34,24,o?26:32,3],[40,26,o?56:48,6]]) s.cap(x,y,u,v,5.4,1,G,INK); s.ell(35,38,18,15,G,INK).ell(29,45,6,4,['#7a5a9c','#a888cc']); eyes(s,31,35,12,o?4.4:3.4); brow(s,31,34,12,'#2c1c3c'); if(o) s.ell(37,46,5,3,['#2c1c3c']); else s.rect(32,45,10,1.8,'#2c1c3c'); }));
const ekst=[0,1].map(o=>spr(60,60,s=>{ const B=['#3a1070','#7a2cc8','#b86cff','#ecc8ff']; for(let i=0;i<9;i++){ const a=i/9*TAU+(o?.35:0), l=o?29:26; s.cap(30+Math.cos(a)*14,30+Math.sin(a)*14,30+Math.cos(a)*l,30+Math.sin(a)*l,5,.8,B); } s.ell(30,30,18,18,B,INK).ell(24,26,5,5.6,['#fff'],INK).ell(37,26,5,5.6,['#fff'],INK).ell(25.4,27,2,2.4,['#d0103c']).ell(35.6,27,2,2.4,['#d0103c']).cap(17,18,27,22,1.7,1.7,['#1c0638']).cap(44,18,34,22,1.7,1.7,['#1c0638']); s.poly([[21,36],[25,41],[29,36],[33,41],[37,36],[40,39],[37,43],[24,43]],'#1c0638'); }));
const plad=[0,1].map(o=>spr(36,34,s=>{ const G=['#8a5a18','#e0a83c','#ffdc84','#fffbe4']; for(let i=0;i<7;i++){ const a=i*.9+(o?.4:0); s.cap(18+Math.cos(a)*7,17+Math.sin(a)*7,18+Math.cos(a)*15,17+Math.sin(a)*14,3.6,1.6,G,INK); } s.ell(18,17,11,10,G,INK); eyes(s,15,16,8,2.8); s.rect(15,22,7,1.6,'#4a2808'); }));
const flim=[0,1,2,3].map(o=>hiRes(()=>spr(124,124,s=>{ const B=['#4a0a6a','#a02cd0','#e07cff','#ffe0ff']; for(let k=0;k<3;k++) for(let i=0;i<15;i++){ const a=k*TAU/3+i*.24+o*TAU/12, l=20+i*2.7, w=9-i*.5; s.ell(62+Math.cos(a)*l,62+Math.sin(a)*l,w,w,B); } s.ell(62,62,27,27,B,INK); s.ell(52,56,8.4,9.4,['#fff'],INK).ell(73,56,8.4,9.4,['#fff'],INK).ell(54.4,58,3.4,4.2,['#e01048']).ell(71,58,3.4,4.2,['#e01048']); s.cap(40,43,58,50,2.6,2.6,['#24063c']).cap(85,43,67,50,2.6,2.6,['#24063c']); s.poly([[44,70],[50,78],[56,70],[62,78],[68,70],[74,78],[80,70],[76,84],[48,84]],'#24063c'); return s; })));
I.gnist=spr(26,30,s=>{ s.poly([[15,1],[4,17],[12,17],[9,29],[22,11],[14,11]],'#ffb83a').poly([[14,5],[8,15],[14,15],[12,23],[19,13],[13,13]],'#fff6c8'); });
const mindeI=spr(46,46,s=>{ s.poly([[23,1],[40,11],[44,30],[28,45],[9,41],[2,20],[9,7]],'#4f9ad8').poly([[23,3],[38,12],[42,29],[27,43],[11,39],[4,20],[11,8]],'#b8e4ff').poly([[23,3],[38,12],[24,15],[11,8]],'#ecfaff').poly([[42,29],[27,43],[25,30],[38,12]],'#8ccaf4'); s.rect(15,15,16,20,'#fffaf0').rect(15,15,16,2,'#e0d4c0'); for(const y of [20,23,26]) s.rect(18,y,10,1.2,'#8a90a8'); s.rect(17,29,12,4,'#d8203c'); });

/* ---------- banen ---------- */
const M={calm:false,warm:100,av:0,n:0}, sp=[], socks=[], lifts=[], valves=[], crushers=[], minder=[], nets=[], melt=new Map(), chords=[], beats=[];
const ICE=14, NET=11;
const sock=(id,c,r,o={})=>socks.push({id,x:c*T+12,y:r*T+12,fake:0,t:0,...o});
const lift=(id,c,r0,r1,w=72)=>{ for(let q=c;q<c+w/T;q++) if(at(q,r0)===1) setT(q,r0,0); const m={mus:id,x:c*T,y:r0*T,py:r0*T,lo:r0*T,hi:r1*T,dx:0,dy:0,per:1,w,up:0}; movers.push(m); lifts.push(m); };      // hviler i r0, trækkes op til r1
const valve=(need,c,a,b,o={})=>valves.push({need:[need].flat(),c,a,b,c1:o.c1??c,open:false,k:0,...o});      // åben, mens alle need har strøm
const crush=(id,c,a,b,w=3)=>crushers.push({id,x:c*T,w:w*T,y0:a*T,y1:(b+1)*T,k:0});
const ice=(a,b,c,d)=>fill(a,b,c,d,ICE), minde=(c,r)=>minder.push({x:c*T+12,y:r*T,i:minder.length,t:0});
const net=(c,a,b)=>nets.push({c,a,b,t:0});       // et arvævsnet, som en bindevævscelle holder ved lige
function build(){
  for(const a of [sp,socks,lifts,valves,crushers,minder,nets,chords,beats]) a.length=0; const say=sign;
  /* 1. SINUSKNUDEN: find gnisten, og lær at kaste den */
  carve(3,9,30,20); check(6,21); say(8,16.4,'HJERTET','det slår næsten ikke'); row(10,19,4); one(14,18,18); minde(16,18); enemy('fros',21,21); fill(23,19,30,20,1); prop('sene',10,21); prop('knude',24,19);
  fill(31,9,33,20,ICE); fill(31,9,33,12,1); carve(34,9,52,20); say(35,16.4,'{puls}: KAST','gnisten åbner klappen'); sock('k1',41,14); fill(44,3,45,16,1); valve('k1',44,17,20,{c1:45}); check(37,21); prop('sene',36,21);
  carve(46,4,52,20); say(46.6,17.4,'STÅ PÅ MUSKLEN','og kast gnisten'); sock('l1',51,14); lift('l1',47,21,8); enemy('fros',51,21); arc(47,12,3,1);
  /* 2. VENSTRE FORKAMMER */
  carve(53,4,70,7); check(55,8); say(56.4,4.6,'BACHMANNS BUNDT','genvejen til venstre side'); fill(60,8,63,9,3); arc(59,6,6,1); ice(67,4,68,7); prop('sene',57,8);
  carve(71,4,96,15); one(71,8,74); one(76,12,80); enemy('fros',79,16); fill(82,16,87,17,3); one(83,13,86); arc(82,12,6,1); hangs('ekst',86,8); enemy('bind',91,16); net(89,10,15); fill(89,4,89,9,1); sock('k2',94,10); fill(97,4,97,11,1); valve('k2',97,12,15); row(76,11,4); prop('sene',73,16); prop('sene',93,16); item('gold',72,5);
  carve(98,5,126,15); check(99,16); say(100,11.4,'LUNGEVENERNE','fire døre ind fra lungerne'); L.work[0]=[103,16]; prop('vene',101,16); prop('vene',118,16);
  arena(106,123,5,[[['fros',112,16],['fros',119,16]],[['ekst',114,9],['plad',110,11],['plad',118,11],['plad',114,12]],[['fros',110,16],['bind',119,16],['ekst',113,9]]],['coffee','part'],16); one(112,12,117);
  ice(124,16,126,17); carve(124,18,126,20); carve(100,20,126,32); say(121,28.4,'MITRALKLAPPEN','is smelter i varmen'); enemy('fros',118,33); crush('m1',113,20,32); sock('m1',117,24); fill(110,30,110,32,12); fill(110,20,110,29,1); say(114,28.4,'KNUSER','tænd den, og se'); minde(107,33); enemy('fros',104,33);
  carve(61,26,99,32); check(97,33); hangs('ekst',90,29); fill(84,33,89,34,3); one(85,31,88); arc(84,30,6,1); enemy('bind',78,33); net(80,26,32); enemy('fros',74,33); hangs('plad',72,29); hangs('plad',70,30); say(66.4,29.4,'DET OVALE HUL','åbent, før vi blev født'); ice(62,26,64,32); row(74,32,4); prop('sene',94,33); prop('sene',68,33);
  /* 3. HØJRE FORKAMMER */
  carve(32,26,60,32); check(58,33); enemy('fros',50,33); sock('k3',43,28); valve('k3',40,30,32); fill(40,26,40,29,1); enemy('bind',45,33); net(47,28,32); fill(47,26,47,27,1); row(52,32,4); prop('sene',54,33);
  carve(6,26,39,32); fill(22,26,22,28,1); enemy('fros',34,33); hangs('ekst',28,28); minde(18,33); item('gold',7,31); fill(9,29,10,32,12); one(12,30,16); row(12,29,5); hangs('plad',15,28); hangs('plad',19,29);
  carve(28,33,31,38); one(28,36,29); carve(6,38,60,46); check(26,47); say(22,43.4,'SINUS CORONARIUS','hjertets egen vene'); L.work[1]=[22,47]; enemy('fros',14,47); item('part',8,45); item('coffee',19,46); prop('vene',10,47);
  fill(36,38,37,43,1); sock('k4',33,41); valve('k4',36,44,46,{c1:37}); fill(42,47,48,48,3); one(43,45,46); one(46,43,48); arc(41,42,8,1); enemy('bind',52,47); enemy('fros',56,47); hangs('ekst',50,41); prop('sene',31,47); prop('sene',57,47);
  /* 4. AV-KNUDEN: hold gnisten i live, til strømmen slipper igennem */
  carve(61,42,63,46); carve(64,38,98,50); one(64,47,66); one(69,45,73); one(87,45,91); one(76,48,78); one(82,48,84); check(68,51); sock('av',80,43,{big:1}); say(70,47.4,'AV-KNUDEN','strømmen må vente. Pas på den'); item('coffee',95,49); prop('sene',66,51); prop('sene',94,51); fill(78,51,81,52,6); doors.push({id:'av',c:-9,a:0,b:0});
  /* 5. SKILLEVÆGGEN: to gnister */
  carve(78,53,81,55); carve(70,56,98,63); check(80,64); say(76.4,59.4,'TO GNISTER','to kast. Så kalder du begge'); sock('s1',72,58); sock('s2',96,58); fill(76,62,76,63,1); one(70,61,72); one(90,61,93); enemy('fros',87,64); enemy('ekst',84,60); valve(['s1','s2'],84,64,65,{c1:87});
  carve(70,66,98,76); fill(70,66,75,76,1); check(82,77); L.work[2]=[79,77]; sock('s3',92,73); sock('s4',88,70); lift('s3',95,77,71); valve('s4',99,67,70,{c1:100}); carve(98,67,98,76); fill(99,71,100,76,1); say(83,73.4,'ÉN LØFTER','én åbner'); enemy('bind',87,77); prop('sene',78,77);
  /* 6. VENSTRE KAMMER: tre muskler, der bliver ved med at slå */
  carve(101,48,186,96); fill(101,71,114,73,1); check(104,71); ladder(105,71,96); say(106,67.4,'MUSKLERNE','lad gnisten sidde, til de slår'); sock('h1',112,65,{keep:1}); lift('h1',116,71,60,96); enemy('fros',110,71);
  fill(121,60,140,62,1); enemy('fros',128,60); enemy('bind',135,60); net(132,53,59); fill(132,48,132,52,1); sock('h2',138,54,{keep:1}); lift('h2',142,60,80,96); hangs('plad',150,64); hangs('plad',153,66); arc(122,57,8,1.2);
  fill(147,80,178,82,1); enemy('fros',154,80); enemy('fros',163,80); hangs('ekst',173,72); fill(158,78,160,79,1); check(150,80); sock('h3',176,74,{keep:1}); row(164,79,4); minde(172,80); item('coffee',156,79);
  fill(154,48,154,73,1); fill(168,48,168,73,1); drain(155,48,167,76); fill(163,68,167,69,1); item('chest',165,66); for(const r of [74,71]) item('dish',158,r); say(148.4,76.4,'DRÆNFELT','byg broer op');
  fill(116,84,146,88,1); for(const [c,i] of [[122,0],[130,1],[138,2]]) crush('x'+i,c,89,96,4); fill(150,97,156,98,3); one(152,95,154); fill(164,97,170,98,3); one(166,95,168); enemy('fros',160,97); enemy('fros',146,97); enemy('bind',118,97); item('gold',183,95); hangs('plad',126,92); item('shield',173,95); prop('sene',181,97); prop('sene',112,97); prop('sene',150,80); prop('sene',124,60);
  valve('vk',103,93,96,{c1:104}); carve(101,93,102,96); check(109,97); fill(101,74,104,92,1); fill(103,93,104,96,1);
  /* tværbåndet */
  carve(70,90,102,96); say(90,92.4,'TVÆRBÅNDET','strømmens bro'); fill(84,97,90,98,3); fill(84,96,85,97,9); fill(89,96,90,97,9); enemy('ekst',87,93); enemy('fros',78,97); arc(83,93,8,1); check(73,97); L.work[3]=[97,97]; prop('sene',94,97);
  /* 7. HØJRE KAMMER */
  carve(6,60,69,96); check(66,97); enemy('fros',62,97); sock('h4',62,89,{keep:1}); lift('h4',54,97,82); enemy('bind',50,97); enemy('fros',40,97); fill(42,97,47,98,3); one(44,95,45); fill(24,97,30,98,3); one(26,95,28); prop('sene',34,97); prop('sene',18,97); item('adr',36,95);
  fill(34,82,53,84,1); check(50,82); enemy('fros',44,82); hangs('ekst',45,76); sock('h5',36,75,{keep:1}); lift('h5',30,82,70); prop('sene',46,82);
  fill(38,60,38,75,1); fill(48,60,48,75,1); drain(39,60,47,78); fill(39,70,42,71,1); item('life',40,68); for(const r of [76,73]) item('dish',45,r);
  fill(12,70,28,72,1); enemy('bind',20,70); net(17,60,69); enemy('fros',25,70); sock('h6',13,64,{keep:1}); minde(23,70); hangs('plad',24,64); hangs('plad',27,65); item('gold',68,62); fill(64,66,69,67,1); row(18,69,3);
  enemy('fros',14,97); valve('hk',8,97,99,{c1:11}); say(12.6,93.4,'NED I SPIDSEN','når kammeret slår'); prop('sene',14,97);
  /* 8. HJERTESPIDSEN OG FLIMMEREN */
  carve(8,100,11,102); carve(6,103,76,111); check(9,112); ice(20,103,21,111); enemy('fros',28,112); hangs('ekst',34,106); fill(38,112,44,113,3); one(40,109,42); enemy('bind',50,112); net(53,103,111); hangs('plad',56,106); hangs('plad',58,107); hangs('plad',60,106); enemy('fros',62,112); row(30,111,4); prop('sene',24,112); prop('sene',48,112); item('atp',66,111); check(72,112); say(68,107.4,'FLIMMEREN','den stjæler din gnist'); L.work[4]=[68,112]; prop('sene',74,112);
  carve(77,107,77,111); carve(78,101,102,111); one(82,108,85); one(95,108,98); sock('b1',80,103,{boss:1}); sock('b2',100,103,{boss:1}); sock('slag',90,104,{big:1,keep:1}); fill(103,107,103,111,6); valve('slag',104,103,111,{c1:105}); item('coffee',90,111);
  /* 9. LUNGEARTERIEN: blodet bærer dig ud */
  carve(106,103,186,111); for(const [c,h] of [[116,2],[130,2],[146,2],[160,2]]) fill(c,112-h,c+1,111,1); for(const c of [124,139,154,168]) beats.push({c,a:103,b:111,shut:false}); arc(110,108,9,1.4); arc(127,107,9,1.8); arc(143,106,9,1.8); arc(157,107,9,1.8); row(172,110,8); hangs('plad',134,106); hangs('plad',150,106); hangs('plad',164,106); prop('exit',183,112);
  for(let c=5;c<COLS-3;c+=6) for(let r=4;r<ROWS-4;r++) if(at(c,r)===0&&at(c,r-1)===1&&!at(c,r+1)&&!at(c,r+2)&&!at(c,r+3)) chords.push([c*T+12,r*T]);
  for(const v of valves) fill(v.c,v.a,v.c1,v.b,13); for(const n of nets) fill(n.c,n.a,n.c,n.b,NET);
}
const hangs=(k,c,r)=>spawns.push({k,x:c*T+12,y:r*T});

/* ---------- gnisten ---------- */
const areaAt=(x,y)=>AREAS.findIndex(a=>x>=a[2]*T&&x<a[4]*T&&y>=a[3]*T&&y<a[5]*T), awake=i=>flags.has('vågen'+i);
const hand=()=>({x:P.x-P.face*15,y:P.y-52+Math.sin(time*4)*3}), held1=()=>sp.filter(s=>s.st==='hold'), out=()=>sp.filter(s=>s.st!=='hold'&&s.st!=='boss');
const lit=(x,y,r=150)=>sp.some(s=>s.st!=='boss'&&Math.hypot(s.x-x,s.y-y)<r);
const cold=()=>M.n>0&&!M.calm&&!awake(M.cur)&&bossState!=='fight'&&!lit(P.x,P.y-24,170);
const live=s=>!!s.sp||s.fake>0||flags.has(s.id)||awake(s.a), on=id=>{ if(id==='vk'||id==='hk') return flags.has(id); const s=socks.find(s=>s.id===id); return !!s&&live(s); };
const chord=(b,n=[0,4,7])=>n.forEach((k,j)=>tone(b*2**(k/12),.2,'triangle',.1,0,j*.07));
function free1(s){ if(s.sock){ s.sock.sp=null; s.sock.t=0; s.sock=null; } }
function back(s,now){ free1(s); s.st=now?'hold':'back'; s.t=0; s.clog=0; if(now) Object.assign(s,hand()); }
function throw1(){
  pulsReq=0; if(respawnT>0||P.hurtT>0||!M.n) return; const h=held1(), o=out();
  if(h.length){ if(P.pulsC>0) return; const g=gunPose(), [x,y]=gunPoint(g,14), s=h[0]; Object.assign(s,{st:'fly',x,y,vx:P.face*Math.cos(g.a)*600,vy:Math.sin(g.a)*600,t:.62}); P.pulsC=.22; P.recoil=.16; tone(520,.22,'triangle',.12,1300); noise(.08,.04,4000); }
  else if(o.length){ for(const s of o) back(s); tone(1200,.2,'triangle',.1,520); P.pulsC=.12; }
}
function lodge(s,q){ s.st='sit'; s.sock=q; q.sp=s; s.x=q.x; s.y=q.y; s.t=0; q.t=0; q.fake=0; shake=Math.max(shake,5); rings.push({x:q.x,y:q.y,t:.35,r:80,c:'#ffc33a'}); puff(q.x,q.y,24,['#ffd23a','#fff','#ff8a5a'],170); tone(70,.3,'sine',.25,40); chord(330); if(q.boss) shock(q); if(!taught.has('sidder')&&!q.keep&&!q.big&&!q.boss){ taught.add('sidder'); popup(q.x,q.y-34,`${touch&&!pad.on?'Gnist-knappen':label('puls')} kalder den tilbage`,'#ffd86a'); } }
function moveSparks(dt){
  let i=0; for(const s of sp){ if(bossState!=='fight'&&(s.st==='boss'||s.st==='gulv'||s.sock?.boss)) back(s);
    if(s.st==='hold'){ const h=hand(), k=1-Math.exp(-dt*14); s.x=lerp(s.x,h.x-i*12*P.face,k); s.y=lerp(s.y,h.y-i*7,k); i++; }
    else if(s.st==='fly'){ s.t-=dt; for(let n=0;n<4&&s.st==='fly';n++){ const x=s.x+s.vx*dt/4, y=s.y+s.vy*dt/4, t=at(Math.floor(x/T),Math.floor(y/T)); const q=socks.find(q=>!q.sp&&!flags.has(q.id)&&!awake(q.a)&&usable(q)&&Math.hypot(q.x-x,q.y-y)<30); if(q){ lodge(s,q); break; } if(isSolid(t)){ s.st='loose'; s.t=5; puff(s.x,s.y,10,['#ffd23a','#fff'],100); if(t===NET&&!taught.has('net')){ taught.add('net'); popup(s.x,s.y-22,'Arvævet stopper gnisten. Skyd det væk','#e8d8f0'); } break; } s.x=x; s.y=y; } if(s.st==='fly'&&s.t<=0){ s.st='loose'; s.t=5; } }
    else if(s.st==='loose'){ s.t-=dt; if(s.t<=0) back(s); }
    else if(s.st==='back'){ const h=hand(), dx=h.x-s.x, dy=h.y-s.y, d=Math.hypot(dx,dy), v=Math.min(1500,500+(s.t+=dt)*1900)*dt; if(d<v+10){ s.st='hold'; tone(900,.08,'triangle',.08,1200); } else { s.x+=dx/d*v; s.y+=dy/d*v; } }
    else if(s.st==='sit'&&Math.hypot(s.x-P.x,s.y-P.y)>1150){ back(s); popup(P.x,P.y-64,'Gnisten kom efter dig','#ffd86a'); }
    if(s.st!=='boss'&&Math.random()<dt*14) puff(s.x,s.y,1,['#ffd23a','#fff2b0','#ff9a5a'],26,{g:-30});
  }
}
const usable=q=>q.boss?bossState==='fight':q.id==='slag'?bossState==='dead':q.id!=='av'||!flags.has('av');
/* ---------- knudepunkter, muskler og klapper ---------- */
function wake(i,q){ setFlag('vågen'+i,q); }
function woke(i,q){ if(!q){ const near=Math.abs(P.x-(AREAS[i][2]+AREAS[i][4])/2*T)<1400; shake=10; flash=Math.max(flash,0); tone(62,.35,'sine',.3,38); tone(56,.4,'sine',.24,34,.24); if(near) popup(P.x,P.y-84,`${AREAS[i][0]} slår igen`,'#ff9a8a'); for(const s of sp) if(s.sock&&s.sock.a===i) back(s); M.warm=100; } const a=AREAS[i]; for(let c=a[2];c<Math.min(COLS,a[4]);c++) for(let r=a[3];r<a[5];r++) if(at(c,r)===ICE) setT(c,r,0); clearChunks(); }
for(let i=0;i<10;i++) EFFECT['vågen'+i]=q=>woke(i,q);
const step3=(ids,all,area,h,s)=>{ for(const id of ids) EFFECT[id]=q=>{ if(ids.every(k=>flags.has(k))) setFlag(all,q); else if(!q) popup(P.x,P.y-70,`${ids.filter(k=>flags.has(k)).length} af 3 muskler slår`,'#ffd86a'); }; EFFECT[all]=q=>{ wake(area,q); if(area===5) wake(6,q); if(!q){ banner={t:5,h,s,c:'#ff9a8a'}; chord(262,[0,4,7,12,16]); } }; };
step3(['h1','h2','h3'],'vk',5,'VENSTRE KAMMER SLÅR','Klappen til tværbåndet nederst til venstre er åben'); step3(['h4','h5','h6'],'hk',7,'HØJRE KAMMER SLÅR','Klappen i gulvet nederst til venstre er åben');
const addSpark=()=>{ const s={st:'hold',x:P?.x||0,y:(P?.y||0)-50,vx:0,vy:0,t:0,sock:null,clog:0}; sp.push(s); M.n=sp.length; return s; };
Object.assign(EFFECT,{
  gnist(q){ while(sp.length<1) addSpark(); if(!q){ banner={t:7,h:'HJERTETS SIDSTE GNIST',s:touch&&!pad.on?'Den giver lys og varme. Gnist-knappen kaster den og kalder den tilbage':`Den giver lys og varme. ${label('puls')} kaster den og kalder den tilbage`,c:'#ffd23a'}; chord(392,[0,4,7,12,16]); shake=5; } },
  av(q){ while(sp.length<2) addSpark(); openDoor('av',q); fill(78,51,81,52,0); wake(3,q); if(!q){ banner={t:6,h:'GNISTEN DELER SIG',s:'His’ bundt har to grene. Nu har du to gnister',c:'#ffd23a'}; chord(330,[0,4,7,12,16,19]); shake=9; for(const s of sp) back(s); } },
  slag(q){ for(let i=0;i<10;i++) wake(i,true); if(!q){ banner={t:6,h:'BUM-BUM',s:'Hjertet slår igen. Blodet bærer dig ud mod lungerne',c:'#ff8a7a'}; shake=22; flash=.35; tone(50,.8,'sine',.35,28); tone(46,.9,'sine',.3,26,.3); chord(262,[0,4,7,12,16,19,24]); puff(P.x,P.y-30,60,['#ff6a5a','#ffd23a','#fff'],320,{life:2}); } }
});
let last=null, lubT=0;
const beatT=()=>((time%4.4)+4.4)%4.4;                        // et langsomt slag: oppe i den første halvdel
const inBox=(c,a,b,c1)=>P.x+W0>c*T-1&&P.x-W0<(c1+1)*T+1&&P.y>a*T+1&&P.y-P.h<(b+1)*T-1;
function update(){
  const dt=1/60, c=P.x/T, r=P.y/T, f=(k,v)=>{ if(v&&!flags.has(k)) setFlag(k); }; M.cur=Math.max(0,areaAt(P.x,P.y-20));
  if(P!==last){ last=P; M.warm=100; M.av=0; for(const s of sp) back(s,true); for(const q of socks) q.fake=0; enemies=enemies.filter(e=>!e.av); for(const m of lifts) if(!M.calm){ m.y=m.py=m.lo; } }
  if(!flags.has('gnist')&&Math.hypot(P.x-27.5*T,P.y-19*T)<30) setFlag('gnist');
  if(M.n){ f('i1',M.cur===1); f('i2',M.cur===2); f('i3',M.cur===3); f('i5',M.cur===5); if(flags.has('i1')) wake(0); if(flags.has('i2')) wake(1); if(flags.has('i3')) wake(2); if(flags.has('i5')) wake(4); }
  f('flim',bossState==='dead');
  moveSparks(dt);
  for(const q of socks){ q.a??=areaAt(q.x,q.y); if(q.fake>0) q.fake-=dt; if(q.sp){ q.t+=dt; if(q.keep&&q.t>1.1&&!flags.has(q.id)){ const s=q.sp; back(s); setFlag(q.id); popup(q.x,q.y-36,'Den slår selv nu!','#ff9a8a'); tone(66,.3,'sine',.3,40); } } }
  // løftere: rolige, når gnisten holder dem, og i takt, når de slår selv
  const B=beatT(); for(const m of lifts){ const q=socks.find(s=>s.id===m.mus), own=flags.has(m.mus)||awake(q.a); m.py=m.y; if(M.calm&&own) continue; const up=own?B<2.2:live(q), goal=up?m.hi:m.lo, dy=clamp(goal-m.y,-(own?230:165)*dt,(own?230:120)*dt); if(dy<0&&m.y>m.lo-8&&P.x>m.x-4&&P.x<m.x+m.w+4&&P.y>m.y+1&&P.y<=m.lo+T+2&&!P.lad){ P.mover=m; P.ground=true; P.vy=0; P.y=m.y+dy; } m.y+=dy; m.pull=lerp(m.pull||0,up?1:0,.12); }
  // klapper
  for(const v of valves){ const o=v.need.every(on)||M.calm&&v.force; if(o&&!v.open){ v.open=true; fill(v.c,v.a,v.c1,v.b,0); tone(150,.3,'sine',.14,300); if(vis(v.c*T,v.a*T,200)) shake=Math.max(shake,3); } else if(!o&&v.open&&!inBox(v.c,v.a,v.b,v.c1)&&!enemies.some(e=>e.x>v.c*T-14&&e.x<(v.c1+1)*T+14&&e.y>v.a*T&&e.y-e.h<(v.b+1)*T)){ v.open=false; fill(v.c,v.a,v.c1,v.b,13); tone(300,.2,'sine',.1,110); } v.k=lerp(v.k,v.open?1:0,.16); }
  // is smelter tæt på en gnist
  if(M.n) for(const s of sp) if(s.st!=='boss'){ const a=Math.floor(s.x/T), b=Math.floor(s.y/T); for(let u=-3;u<=3;u++) for(let v=-3;v<=4;v++) if(at(a+u,b+v)===ICE&&Math.hypot(u,v*.8)<3.4){ const i=(b+v)*COLS+a+u, t=(melt.get(i)||0)+dt; if(t>.55+Math.hypot(u,v)*.12){ melt.delete(i); setT(a+u,b+v,0); puff((a+u)*T+12,(b+v)*T+12,8,['#bfe6ff','#fff','#7fc0f0'],90); if(Math.random()<.5) tone(rnd(1400,2200),.05,'triangle',.04,700); } else melt.set(i,t); } }
  // minder i is
  for(const m of minder) if(!flags.has('minde'+m.i)&&lit(m.x,m.y-20,84)&&(m.t+=dt)>.9){ flags.add('minde'+m.i); banner={t:6.5,h:'ET FROSSENT MINDE',s:MINDER[m.i],c:'#bfe6ff'}; lab.dish+=5*DF.dish; puff(m.x,m.y-22,30,['#bfe6ff','#fff','#ffd8a0'],150); chord(440,[0,3,7,12]); popup(m.x,m.y-50,'+5 skåle','#ffd86a'); }
  // varmen
  const k=cold(); if(k){ const a=M.warm; M.warm-=dt*(DF.k==='let'?4.5:DF.k==='mareridt'?9:6.5); if(!taught.has('kulde')){ taught.add('kulde'); popup(P.x,P.y-72,'Uden gnisten fryser du, og jetpipetten virker ikke','#9fdcff'); } if(M.warm<30&&Math.ceil(a*.5)!==Math.ceil(M.warm*.5)) tone(1500,.03,'triangle',.05); if(M.warm<=0){ M.warm=28; popup(P.x,P.y-66,'Du fryser!','#9fdcff'); hurt(0); } } else M.warm=Math.min(100,M.warm+dt*45);
  // hjertelyden
  if(awake(M.cur)&&(lubT-=dt)<=0){ lubT=2.2; tone(58,.16,'sine',.13,38); tone(50,.18,'sine',.1,32,.2); }
  for(const n of nets){ const e=n.e; if(e&&e.hp>0){ if((n.t+=dt)>2.6/Math.sqrt(D.rate)&&!(e.stun>0)){ n.t=0; let y=-1; for(let q=n.a;q<=n.b;q++) if(at(n.c,q)===0) y=q; if(y>=0&&!inBox(n.c,y,y,n.c)){ let g=0; for(let q=n.a;q<=n.b&&g<3;q++) if(at(n.c,q)===0&&!inBox(n.c,q,q,n.c)){ setT(n.c,q,NET); g++; } e.spin=.5; if(vis(n.c*T,y*T)) tone(700,.12,'triangle',.05,1100); } } } }
  for(const q of crushers) press(q,dt);
  if(flags.has('i3')&&!flags.has('av')) defend(dt);
  if(flags.has('slag')&&P.x>106*T&&P.y>101*T&&!M.calm){ const nx=P.x+185*dt; if(free(nx+W0+1,P.y-4)&&free(nx+W0+1,P.y-24)&&free(nx+W0+1,P.y-P.h+2)) P.x=nx; }
  for(const q of beats){ const t=((time+q.c*.13)%3.2+3.2)%3.2, sh=!M.calm&&t>2.1; q.soon=t>1.6&&!sh; if(sh!==q.shut&&!(sh&&inBox(q.c,q.a,q.b,q.c))){ q.shut=sh; fill(q.c,q.a,q.c,q.b,sh?13:0); if(vis(q.c*T,q.a*T,100)) tone(sh?150:230,.12,'sine',.07,sh?90:330); } }
}
function press(q,dt){                // en muskel i loftet, der slår i gulvet, når den får strøm
  const s=socks.find(s=>s.id===q.id), own=!s&&flags.has('h2'), go=s?live(s):own&&!M.calm&&(((time+q.x*.004)%3+3)%3)<.75, a=q.k; q.warn=own&&!go&&(((time+q.x*.004)%3+3)%3)>2.3; q.k=clamp(q.k+(go?7:-1.6)*dt,0,1);
  if(q.k>=1&&a<1){ shake=Math.max(shake,vis(q.x,q.y1,60)?8:0); if(vis(q.x,q.y1,200)){ noise(.2,.16,500); tone(70,.25,'sine',.2,34); } const c0=q.x/T|0, r1=q.y1/T-1; for(let c=c0-3;c<c0+q.w/T+3;c++) for(let r=r1-2;r<=r1;r++) if(at(c,r)===12) breakWall(c,r); }
  if(go&&q.k>.15&&q.k<=1&&a<1){ const y=q.y0+(q.y1-q.y0)*q.k; for(const e of enemies) if(e.x>q.x-6&&e.x<q.x+q.w+6&&e.y>q.y0&&e.y-e.h<y&&e!==boss) damage(e,99,e.x,e.y-16); if(P.x>q.x-4&&P.x<q.x+q.w+4&&P.y>q.y0&&P.y-P.h<y&&P.y<=q.y1+2) hurt(P.x<q.x+q.w/2?-1:1); }
}
const AVT=26;
function defend(dt){                 // AV-knuden: strømmen forsinkes, og fjenderne vil slukke gnisten
  const q=socks.find(s=>s.id==='av'), mine=enemies.filter(e=>e.av);
  if(!q.sp){ if(M.av>0) M.av=Math.max(0,M.av-dt*1.2); return; }
  if(M.calm){ setFlag('av'); return; }
  const clog=enemies.filter(e=>e.stuck===q.sp).length; M.av+=dt*(1-Math.min(.85,clog*.3)); M.wv=(M.wv??.5)-dt;
  if(M.wv<=0&&mine.length<(DF.k==='let'?4:DF.k==='mareridt'?8:6)&&M.av<AVT-3){ M.wv=1.9/Math.sqrt(D.rate/1.3); const n=M.wn=(M.wn||0)+1, L1=n%2, k=['plad','fros','plad','ekst','plad','fros','plad'][n%7], fly=k!=='fros', m=makeEnemy(k,(L1?65.5:96.5)*T,(fly?40:51)*T); m.av=m.minion=true; m.stun=.4; enemies.push(m); puff(m.x,m.y-16,14,['#9fdcff','#fff'],120); }
  if(Math.floor(M.av/5)>Math.floor((M.av-dt)/5)) tone(400+M.av*22,.12,'triangle',.08,500+M.av*26);
  if(M.av>=AVT){ for(const e of mine){ e.hp=0; puff(e.x,e.y-16,18,['#ffd23a','#fff'],150); } enemies=enemies.filter(e=>e.hp>0); setFlag('av'); }
}
function shot(c,r){ let n=0; for(let a=-1;a<=1;a++) if(at(c,r+a)===NET){ setT(c,r+a,0); n++; puff(c*T+12,(r+a)*T+12,6,['#e8d8f0','#a898b8','#fff'],120,{s:4}); } if(n){ noise(.08,.07,1400); const q=nets.find(q=>q.c===c&&r>=q.a-1&&r<=q.b+1); if(q) q.t=0; if(q?.e?.hp>0&&!taught.has('spind')){ taught.add('spind'); popup(q.e.x,q.e.y-60,'Den spinder et nyt. Skyd cellen!','#ffd86a'); } } }
function link(){ for(const n of nets){ n.e=null; let b=1e9; for(const e of enemies) if(e.k==='bind'&&!e.arena){ const d=Math.abs(e.x-n.c*T)+Math.abs(e.y-(n.b+1)*T); if(d<b&&d<140){ b=d; n.e=e; } } } }
function reset(){ sp.length=0; M.n=0; M.warm=100; M.av=0; M.wv=M.wn=undefined; M.cur=0; last=null; melt.clear(); for(const q of socks){ q.sp=null; q.fake=0; q.t=0; } for(const v of valves){ v.open=false; v.k=0; } for(const m of lifts){ m.y=m.py=m.lo; m.pull=0; } for(const q of crushers) q.k=0; for(const m of minder) m.t=0; for(const q of beats) q.shut=false; link(); }
function sync(){ link(); for(const n of nets) if(!n.e) fill(n.c,n.a,n.c,n.b,0); }
const amb=i=>{ const a=AREAS[Math.max(0,i)][6]; if(awake(i)) return a; const k=bossState==='fight'&&i===8?.62:.42; return [a[0]*k*.72,a[1]*k*1.05,a[2]*k*1.55]; };

/* ---------- monstrene ---------- */
const {gravity,stars}=LAB, FL=()=>(18+BY)*T, CX=()=>(185.5+BX)*T, target=e=>{ let b=null, d=420; for(const s of sp) if(s.st==='sit'||s.st==='loose'){ const q=Math.hypot(s.x-e.x,s.y-e.y); if(q<d){ d=q; b=s; } } return b; };
const glide=(e,tx,ty,v,dt)=>{ const l=Math.hypot(tx-e.x,ty-e.y)||1, nx=e.x+(tx-e.x)/l*Math.min(v,l*4)*dt, ny=e.y+(ty-e.y)/l*Math.min(v,l*4)*dt; if(free(nx+Math.sign(nx-e.x)*(e.w-2),e.y-e.h/2)) e.x=nx; if(free(e.x,ny)&&free(e.x,ny-e.h)) e.y=ny; };
Object.assign(LAB.foe,{
  // Frostcellen står stille i gnistens lys og jager i mørket
  fros(e,dt,dx,dy){ const air=!gravity(e,dt); e.a=(e.a||0)+dt; e.t-=dt; const l=lit(e.x,e.y-22,150), was=e.lys; e.lys=l; e.soft=l; if(l&&!was&&vis(e.x,e.y)) tone(1700,.1,'triangle',.05,900); if(l){ e.st='idle'; if(!taught.has('fros')&&Math.abs(dx)<260){ taught.add('fros'); popup(e.x,e.y-64,'Lyset lammer den. I mørke jager den','#ffd86a'); } return; }
    const see=Math.abs(dx)<360&&Math.abs(dy)<150; if(see&&Math.abs(dx)>8) e.dir=Math.sign(dx); e.st=see?'jag':'idle'; const v=(see?142:34)*D.spd, nx=e.x+e.dir*v*dt, c=Math.floor((nx+e.dir*17)/T), r=Math.round(e.y/T); const wall=isSolid(at(c,Math.floor((e.y-6)/T)))||isSolid(at(c,Math.floor((e.y-30)/T)));
    if(!wall&&(air||stand(at(c,r))||see&&at(c,r)===0&&dy>30)) e.x=nx; else if(!see) e.dir*=-1; else if(!air&&e.t<=0&&(wall||at(c,r)===3)){ e.vy=-340; e.t=.8; if(at(c,r)===3) e.dir*=-1; } if(see&&!air&&e.t<=0&&(dy<-34||Math.abs(dx)<80&&Math.abs(dx)>30)){ e.vy=-310; e.t=1.3/D.rate; } },
  // Bindevævscellen spinder et net for gnisten og kaster totter
  bind(e,dt,dx,dy){ e.push=0; e.a=(e.a||0)+dt; e.t-=dt; e.spin=Math.max(0,(e.spin||0)-dt); e.dir=dx<0?-1:1; if(Math.hypot(dx,dy)<330&&e.t<=0&&sees(e.x,e.y-34,P.x,P.y-24)){ e.t=2.5/D.rate; e.spin=.4; const q=.9; for(const o of [0,46]) spores.push({x:e.x,y:e.y-36,vx:clamp((dx+o*e.dir)/q,-270,270),vy:(P.y-24-(e.y-36))/q-.5*420*q,g:420,t:3}); tone(240,.14,'sawtooth',.06,120); } },
  // Ekstraslaget sender falske slag ind i knudepunkterne og bolte mod dig
  ekst(e,dt,dx,dy){ e.a=(e.a||0)+dt; e.t-=dt; e.dir=dx<0?-1:1; const d=Math.hypot(dx,dy); if(e.st==='idle'){ const see=d<340; glide(e,see?P.x-Math.sign(dx||1)*170:e.hx+Math.sin(e.a)*30,see?P.y-96+Math.sin(e.a*2)*20:e.hy+Math.sin(e.a*2)*10,64*D.spd,dt); if(e.t<=0&&d<380){ e.st='lad'; e.t=.6; tone(300,.55,'square',.05,900); } }
    else if(e.t<=0){ e.st='idle'; e.t=2.1/D.rate; const Y=e.y-16; let q=null; e.n=(e.n||0)+1; if(e.n%2) q=socks.filter(s=>!s.sp&&!live(s)&&!s.big&&!s.boss&&!s.keep&&Math.hypot(s.x-e.x,s.y-Y)<330)[0]; if(q){ q.fake=1.1; arcs.push({a:[e.x,Y],b:[q.x,q.y],t:.3}); puff(q.x,q.y,14,['#b86cff','#fff'],120); popup(q.x,q.y-28,'Falsk slag!','#d8a8ff'); tone(140,.2,'square',.08,60); } else { const a=Math.atan2(P.y-26-Y,dx); for(const o of D.rate>1.5?[-.14,.14]:[0]) spores.push({x:e.x+Math.cos(a)*18,y:Y+Math.sin(a)*18,vx:Math.cos(a+o)*250,vy:Math.sin(a+o)*250,g:0,t:2.4,bolt:true}); tone(700,.14,'sawtooth',.06,220); } } },
  // Blodpladen klistrer sig til en gnist, der er ladt alene. Tre kvæler den
  plad(e,dt,dx,dy){ e.a=(e.a||0)+dt; const s=target(e); if(e.stuck&&(e.stuck!==s||e.stuck.st==='back'||e.stuck.st==='hold')) e.stuck=null;
    if(s){ const d=Math.hypot(s.x-e.x,s.y+14-e.y); if(d<20){ if(!e.stuck){ e.stuck=s; tone(420,.07,'sine',.06,260); } e.x=lerp(e.x,s.x+Math.sin(e.seed*5)*13,.2); e.y=lerp(e.y,s.y+14+Math.cos(e.seed*5)*11,.2); const n=enemies.filter(q=>q.stuck===s).length; if(n>=3&&s.sock?.id!=='av'&&(s.clog+=dt/n)>1.4){ popup(s.x,s.y-30,'Blodpladerne kvalte gnisten','#ffd880'); puff(s.x,s.y,24,['#ffdc84','#8a5a18'],140); back(s); } } else { e.stuck=null; glide(e,s.x,s.y+14,112*D.spd,dt); } return; }
    if(Math.hypot(dx,dy)<300) glide(e,P.x+Math.sin(e.a*2+e.seed)*40,P.y-26+Math.cos(e.a*1.7+e.seed)*30,66*D.spd,dt); else glide(e,e.hx,e.hy+Math.sin(e.a*2)*12,30,dt); },
  flim:fib
});
/* ---------- Flimmeren: en strømspiral, der stjæler gnisten. Skyd den, til den taber den, og send så et rigtigt slag ind i den ---------- */
function fib(e,dt){
  const r=e.hp<e.max*.45, F=FL(), dx=P.x-e.x, dy=P.y-24-(e.y-44), cx=CX(); e.t-=dt; e.a=(e.a||0)+dt; e.push=0; e.dir=1;
  const ring=(n,v,o=0)=>{ for(let i=0;i<n;i++){ const a=o+i/n*TAU; spores.push({x:e.x+Math.cos(a)*34,y:e.y-44+Math.sin(a)*34,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:0,t:3,bolt:true}); } tone(500,.2,'sawtooth',.07,180); };
  const steal=()=>{ for(const s of sp){ free1(s); s.st='boss'; s.clog=0; } e.dmg=e.hp; e.soft=false; e.tough=.55; e.st='rund'; e.t=r?5:6; e.c=1.2; popup(e.x,e.y-110,'Den har din gnist!','#e8a8ff'); tone(900,.4,'sawtooth',.09,200); };
  for(const s of sp) if(s.st==='boss'){ s.x=e.x+Math.cos(time*5+sp.indexOf(s)*3.1)*20; s.y=e.y-46+Math.sin(time*5+sp.indexOf(s)*3.1)*20; }
  if(e.st==='fall'){ e.x=lerp(e.x,cx,.05); e.y=lerp(e.y,F-110,.05); e.tough=.55; if((e.k0=(e.k0||0)+dt)>.9){ e.ph=-1.5; steal(); } return; }
  if(e.st==='rund'){ e.ph=(e.ph||0)+dt*(r?1.75:1.35)*(e.w0||1); const tx=cx+Math.cos(e.ph)*235, ty=F-108+Math.sin(e.ph*2)*(r?66:54); e.x+=clamp(tx-e.x,-330*dt,330*dt); e.y+=clamp(ty-e.y,-280*dt,280*dt); if((e.c-=dt)<=0){ e.c=r?1.5:2; e.b=(e.b||0)+.45; ring(r?6:5,r?165:145,e.b); }
    if(e.dmg-e.hp>e.max*.1){ drop(e); return; } if(e.t<=0){ e.st='sigt'; e.t=.65; e.w0=-(e.w0||1); tone(240,.6,'sawtooth',.08,800); } }
  else if(e.st==='sigt'){ if(e.t>.2) e.q=Math.atan2(P.y-20-(e.y-44),dx); if(e.t<=0){ e.st='dyk'; e.t=.75; e.vx=Math.cos(e.q)*(r?560:480); e.vy=Math.sin(e.q)*(r?560:480); noise(.2,.1,1600); } }
  else if(e.st==='dyk'){ e.x=clamp(e.x+e.vx*dt,(173+BX)*T+44,(198+BX)*T-44); const y=e.y+e.vy*dt; if(y>=F){ e.y=F; if(e.vy>0){ e.vy=-120; shake=9; noise(.25,.2,500); for(const s of [-1,1]) spores.push({x:e.x+s*40,y:F-9,vx:s*(r?200:165),vy:0,g:0,t:2.2,wave:true}); } } else e.y=Math.max(y,F-170); if(e.t<=0){ if(e.dmg-e.hp>e.max*.1) drop(e); else { e.st='rund'; e.t=r?4:5; e.c=.8; } } }
  else if(e.st==='tabt'){ e.x+=clamp(cx+Math.sin(e.a*1.4)*170-e.x,-150*dt,150*dt); e.y+=clamp(F-128+Math.sin(e.a*3)*12-e.y,-150*dt,150*dt); if((e.c-=dt)<=0){ e.c=r?1.4:2; const a=Math.atan2(dy,dx); for(const o of r?[-.2,0,.2]:[0]) spores.push({x:e.x,y:e.y-44,vx:Math.cos(a+o)*210,vy:Math.sin(a+o)*210,g:0,t:3,bolt:true}); } for(const s of sp) if(s.st==='gulv'&&Math.hypot(s.x-P.x,s.y-(P.y-16))<46) back(s); if(e.t<=0) steal(); }
  else if(e.st==='traet'){ e.y=Math.min(F,e.y+420*dt); e.x+=Math.sin(e.a*30)*18*dt; if(e.t<=0){ if(r&&enemies.filter(q=>q.minion).length<3) for(const o of [-90,90]){ const m=makeEnemy('plad',clamp(e.x+o,(174+BX)*T,(197+BX)*T),F-120); m.minion=true; enemies.push(m); } steal(); } }
}
function drop(e){ e.st='tabt'; e.t=DF.k==='let'?14:10; e.c=1.4; e.tough=.55; for(const s of sp){ s.st='gulv'; s.x=clamp(e.x+(sp.indexOf(s)?26:-26),(175+BX)*T,(196+BX)*T); s.y=FL()-14; } shake=8; banner={t:3,h:'DEN TABTE GNISTEN',s:'Tag den, og kast den i en af musklerne under loftet',c:'#ffd23a'}; chord(520,[0,5,9]); }
function shock(q){ if(!boss||boss.st==='traet') return; const e=boss; rings.push({x:q.x,y:q.y,t:.35,r:420,c:'#ff8a7a'}); arcs.push({a:[q.x,q.y],b:[e.x,e.y-44],t:.45}); shake=14; flash=.12; tone(55,.6,'sine',.35,30); noise(.3,.2,700); spores=[]; e.st='traet'; e.t=DF.k==='let'?6:4.6; e.soft=true; e.tough=1; popup(e.x,e.y-112,'Et ægte slag! Skyd nu','#ffd23a'); for(const s of sp) if(s.st==='gulv') back(s); damage(e,e.max*.07,e.x,e.y-44); }

const circ=(x,y,r,c,w=2)=>{ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke(); };
Object.assign(LAB.draw,{
  fros(e,im){ const j=e.st==='jag', b=e.lys?1:1+.04*Math.sin((e.a||0)*(j?16:4)); draw(im(fros[+j]),e.x+(e.lys?rnd(-.5,.5):0),e.y+1,29,58,e.dir,b,2-b); stars(e); if(e.lys){ ctx.globalAlpha=.45; circ(e.x,e.y-24,28,'#ffe6a0',1.6); ctx.globalAlpha=1; } light(e.x,e.y-26,j?74:50,'#7fd0ff',1,j?.3:.16); },
  bind(e,im){ const b=1+.03*Math.sin((e.a||0)*3); draw(im(bind[+(e.spin>0)]),e.x,e.y+2,36,56,e.dir,b,2-b); stars(e); light(e.x,e.y-30,56,'#e0c8ff',.9,.14); },
  ekst(e,im){ const l=e.st==='lad'; draw(im(ekst[(time*(l?16:5)|0)%2]),e.x+(l?rnd(-1.6,1.6):0),e.y-14,30,30,e.dir,l?1.12:1,l?1.12:1); stars(e); light(e.x,e.y-14,l?96:62,'#b86cff',1,l?.45:.24); },
  plad(e,im){ const b=1+.08*Math.sin((e.a||0)*7+e.seed); draw(im(plad[(time*5+e.seed|0)%2]),e.x,e.y-12,18,17,e.dir,b,2-b); stars(e); light(e.x,e.y-12,34,'#ffd880',.8,.12); },
  flim(e,im){ const t=e.st==='traet', k=e.st==='sigt'?1.12+.04*Math.sin(time*50):1+.03*Math.sin(time*9), y=e.y-44; ctx.save(); ctx.translate(e.x+(t?rnd(-2,2):0),y); if(e.st==='dyk') ctx.rotate(time*18); ctx.scale(k,t?.86:k); put(ctx,im(flim[t?0:(time*11|0)%4]),-62,-62); ctx.restore(); for(let q=0;q<2;q++){ ctx.globalAlpha=t?.15:.4; ctx.strokeStyle='#e8a8ff'; ctx.lineWidth=2; ctx.beginPath(); for(let i=0;i<22;i++){ const a=time*(6-q*2)+q*3+i*.3, l=48+i*2+rnd(-2,2); ctx.lineTo(e.x+Math.cos(a)*l,y+Math.sin(a)*l); } ctx.stroke(); } ctx.globalAlpha=1; if(e.st==='sigt'){ ctx.strokeStyle='#ff8ad888'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(e.x,y); ctx.lineTo(e.x+Math.cos(e.q)*500,y+Math.sin(e.q)*500); ctx.stroke(); } if(t) for(let i=0;i<4;i++){ const a=time*5+i*1.57; dot(ctx,'#ffe95a',e.x+Math.cos(a)*38,y-46+Math.sin(a)*8,2.6); } light(e.x,y,180,t?'#8a6ab0':'#c050f0',.8,t?.08:.16); }
});

/* ---------- det, der bevæger sig ---------- */
function bolt1(x,y,a,b,c,n=9,j=6){ ctx.strokeStyle=c; ctx.beginPath(); ctx.moveTo(x,y); for(let i=1;i<n;i++) ctx.lineTo(lerp(x,a,i/n)+rnd(-j,j),lerp(y,b,i/n)+rnd(-j,j)); ctx.lineTo(a,b); ctx.stroke(); }
function gem(s){ const p=1+.14*Math.sin(time*9+sp.indexOf(s)*2); const dim=s.st==='boss'?.4:1; light(s.x,s.y,240,'#ffc86a',.9*dim,.08); light(s.x,s.y,46,'#fff0b0',.6*dim,.3*dim); dot(ctx,'#ff8a3a55',s.x,s.y,14*p); dot(ctx,'#ffb83a',s.x,s.y,8.4*p); dot(ctx,'#fff0a8',s.x,s.y,5.6*p); dot(ctx,'#ffffff',s.x-1,s.y-1,2.8); ctx.lineWidth=1.3; for(let i=0;i<3;i++){ const a=time*7+i*2.1; bolt1(s.x,s.y,s.x+Math.cos(a)*16,s.y+Math.sin(a)*16,'#ffe9a0',4,3); } if(s.st==='fly'||s.st==='back'){ ctx.globalAlpha=.4; dot(ctx,'#ffd23a',s.x-(s.vx||0)*.02,s.y-(s.vy||0)*.02,6); ctx.globalAlpha=1; } }
function scene(){
  const B=beatT(), pul=Math.max(0,1-(B%2.2)*3.2);
  for(const [x,y] of chords) if(vis(x,y,200)){ const a=awake(areaAt(x,y+20)), k=a?.75+.35*pul:.55; dot(ctx,'#1c1026',x,y+2,8); dot(ctx,a?'#ff7a6a':'#5f9ad8',x,y+3,5.4); dot(ctx,'#fff',x-1.4,y+2,1.8); light(x,y+50,a?200:120,a?'#ffb0a0':'#6fa8e8',k*.62,.03); light(x,y+4,34,a?'#ff8a7a':'#7fc0ff',.8,.25); }
  if(!flags.has('gnist')){ const x=27.5*T, y=17*T+Math.sin(time*2)*4; for(let i=0;i<3;i++) circ(x,y,16+((time*22+i*16)%48),'#ffd23a44',1.4); gem({x,y,st:'sit'}); }
  // ledninger fra knudepunkt til muskel, så man kan se, hvad der hører sammen
  const wire=(q,x,y)=>{ if(!vis((q.x+x)/2,(q.y+y)/2,460)) return; const l=live(q); ctx.lineWidth=4; ctx.strokeStyle='#160c20aa'; const pt=k=>[lerp(q.x,x,k)+Math.sin(k*9+q.x)*5,lerp(q.y,y,k)+Math.sin(k*3.14)*14]; ctx.beginPath(); for(let i=0;i<=12;i++) ctx.lineTo(...pt(i/12)); ctx.stroke(); ctx.lineWidth=1.8; ctx.strokeStyle=q.fake>0?'#c88aff':l?'#ffd23a':'#4a6a98'; ctx.beginPath(); for(let i=0;i<=12;i++) ctx.lineTo(...pt(i/12)); ctx.stroke(); if(l) for(let i=0;i<3;i++) dot(ctx,'#fff6c8',...pt((time*1.1+i/3)%1),2.4); };
  const S1=id=>socks.find(s=>s.id===id); for(const v of valves) for(const n of v.need){ const q=S1(n); if(q&&q.id!=='slag') wire(q,(v.c+v.c1+1)/2*T,v.a*T); } for(const m of lifts) wire(S1(m.mus),m.x+m.w/2,m.y+6); for(const q of crushers){ const s=S1(q.id); if(s) wire(s,q.x+q.w/2,q.y0+8); }
  // løfternes senetråde op til loftet
  for(const m of lifts) if(vis(m.x+m.w/2,m.y-60,320)){ let r=Math.floor(m.hi/T)-2; while(r>0&&!isSolid(at(Math.floor((m.x+m.w/2)/T),r))) r--; const y0=Math.max((r+1)*T,m.hi-190), a=on(m.mus); for(const u of [.1,.37,.63,.9]){ const w=a?3.6:2.4; ctx.strokeStyle='#2c1420'; ctx.lineWidth=w+2; ctx.beginPath(); ctx.moveTo(lerp(m.x,m.x+m.w,u*.6+.2),y0); ctx.lineTo(m.x+m.w*u,m.y+3); ctx.stroke(); ctx.strokeStyle=a?'#ffc0a0':'#8fa8cc'; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(lerp(m.x,m.x+m.w,u*.6+.2),y0); ctx.lineTo(m.x+m.w*u,m.y+3); ctx.stroke(); } }
  for(const q of socks){ if(!vis(q.x,q.y,120)||q.id==='slag'&&bossState!=='dead'||q.boss&&bossState==='dead') continue; const l=live(q), k=q.big?1.7:1, c=q.fake>0?'#c88aff':l?'#ff8a6a':'#5f9ad8', p=1+(l?.08*Math.sin(time*8):.03*Math.sin(time*3)); for(let i=0;i<8;i++){ const a=i*.785+.2; ctx.strokeStyle='#1c1026'; ctx.lineWidth=5*k; ctx.beginPath(); ctx.moveTo(q.x+Math.cos(a)*14*k,q.y+Math.sin(a)*14*k); ctx.lineTo(q.x+Math.cos(a)*25*k*p,q.y+Math.sin(a)*25*k*p); ctx.stroke(); ctx.strokeStyle=c; ctx.lineWidth=2.6*k; ctx.stroke(); }
    dot(ctx,'#1c1026',q.x,q.y,18*k); dot(ctx,l?'#c83a4a':'#2c4a7c',q.x,q.y,16.4*k); dot(ctx,'#160a1c',q.x,q.y,11.5*k); if(!q.sp){ if(l) dot(ctx,c,q.x,q.y,6*k*(1+.3*pul)); else { ctx.globalAlpha=.55+.4*Math.sin(time*4); circ(q.x,q.y,8*k,'#ffd86a',1.8); ctx.globalAlpha=1; } } light(q.x,q.y,l?110:72,c,1,l?.34:.2);
    if(q.keep&&q.sp){ ctx.strokeStyle='#ffd23a'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(q.x,q.y,23*k,-1.57,-1.57+Math.min(1,q.t/1.1)*TAU); ctx.stroke(); }
    if(q.id==='av'&&!flags.has('av')&&M.av>0){ rr(ctx,INK,q.x-72,q.y-66,144,14,6); rr(ctx,'#24304c',q.x-70,q.y-64,140,10,5); rr(ctx,'#ffd23a',q.x-70,q.y-64,Math.max(8,140*M.av/AVT),10,5); text('FORSINKELSE',q.x,q.y-72,11,'#ffd86a','center'); } }
  for(const v of valves){ const X=v.c*T, W=(v.c1-v.c+1)*T, Y=v.a*T, H=(v.b-v.a+1)*T; if(!vis(X+W/2,Y+H/2,160)) continue; const flat=W>H*1.4, g=1-v.k, a=v.need.every(on), c1=a?'#e8606a':'#6a86b8', c2=a?'#ffb0a0':'#b8d0f0';      // to flige, der glider fra hinanden
    if(flat) for(const s of [0,1]){ const w=W/2*(.16+.84*g), x=s?X+W-w:X; rr(ctx,INK,x-1,Y+2,w+2,20,8); rr(ctx,c1,x,Y+3,w,18,8); rr(ctx,c2,x+4,Y+5,Math.max(2,w-8),4,2); } else for(const s of [0,1]){ const h=H/2*(.14+.86*g), y=s?Y+H-h:Y; rr(ctx,INK,X-1,y-1,W+2,h+2,8); rr(ctx,c1,X+1,y,W-2,h,8); rr(ctx,c2,X+5,y+4,4,Math.max(2,h-8),2); } light(X+W/2,Y+H/2,70,c1,.8,.14); }
  for(const q of beats) if(vis(q.c*T,q.a*T+100,220)){ const c=q.shut?'#ff7a6a':q.soon?'#ffd23a':'#7dffb0'; for(const y of [q.a*T+4,(q.b+1)*T-4]){ dot(ctx,INK,q.c*T+12,y,8); dot(ctx,c,q.c*T+12,y,6); light(q.c*T+12,y,60,c,1,.3); } }
  for(const q of crushers) if(vis(q.x+q.w/2,(q.y0+q.y1)/2,260)){ const h=26+(q.y1-q.y0-26)*q.k, x=q.x+(q.warn?rnd(-1.5,1.5):0), s=S1(q.id), a=q.k>.05||s&&live(s)||!s&&flags.has('h2'); rr(ctx,INK,x-2,q.y0-6,q.w+4,h+8,12); rr(ctx,a?'#a83040':'#3c5684',x,q.y0-4,q.w,h+4,11); for(let u=9;u<q.w-4;u+=12) rr(ctx,a?'#e8707055':'#8fb0e055',x+u-2,q.y0,4,h-8,2); rr(ctx,a?'#ff9a8a':'#a8c4ec',x+3,q.y0+h-11,q.w-6,8,4); if(q.warn) light(x+q.w/2,q.y0+h,90,'#ff5a4a',1,.4); }
  for(const m of minder) if(vis(m.x,m.y,90)){ const d=flags.has('minde'+m.i), k=Math.min(1,m.t/.9); if(d){ rr(ctx,'#d8c8a8',m.x-11,m.y-34,22,28,2); rr(ctx,'#fffaf0',m.x-10,m.y-33,20,26,2); for(let i=0;i<3;i++) R(ctx,'#8a90a8',m.x-7,m.y-28+i*5,13,1.4); rr(ctx,'#d8203c',m.x-7,m.y-13,14,4,1); } else { draw(mindeI,m.x+(k?rnd(-k,k):0),m.y-6+Math.sin(time*2+m.i)*2,23,40); light(m.x,m.y-26,70,'#9fdcff',1,.25+k*.4); } }
  // blodet i lungearterien
  if(flags.has('slag')&&vis(clamp(cam.x+VW/2,106*T,187*T),107*T,300)) for(let i=0;i<60;i++){ const L0=VW+100, x=cam.x-50+((i*.618%1)*L0+time*(210+i%5*30))%L0, y=103*T+14+(i*47%(8.4*T)); if(x<106*T||x>187*T||!free(x,y)) continue; ctx.save(); ctx.translate(x,y); ctx.rotate(Math.sin(time*2+i)*.6); ctx.globalAlpha=.8; rr(ctx,'#7a1420',-10,-5.4,20,10.8,5.4); rr(ctx,'#e8404e',-9,-4.4,18,8.8,4.4); rr(ctx,'#a81c2c',-4.4,-2,8.8,4,2); ctx.restore(); ctx.globalAlpha=1; }
  if(!awake(M.cur)&&!M.calm) for(let i=0;i<26;i++){ const x=cam.x+((i*97.3+Math.sin(time*.6+i)*30-time*8)%VW+VW)%VW, y=cam.y+((i*53.7+time*(14+i%4*6))%VH); if(free(x,y)) dot(ctx,'#d8efff99',x,y,1+i%3*.4); }
  for(const s of sp) if(s.st!=='hold') gem(s);
  M.top=1;
}
// varmemåleren og gnisterne tegnes oven på HUD'en
function hud1(){ if(!M.n) return; const y=touch&&!pad.on?96:78, x=12; if(!awake(M.cur)||M.warm<99){ rr(ctx,'#0a0c1c',x-2,y-2,104,11,4); rr(ctx,'#252b45',x,y,100,7,3); const c=M.warm<30&&time*6%2<1?'#fff':M.warm<30?'#4fb8ff':'#ff9a4a'; rr(ctx,c,x,y,Math.max(4,M.warm),7,3); text('VARME',x+106,y+7,10,cold()?'#8fd0ff':'#ffc08a'); }
  for(let i=0;i<M.n;i++){ const s=sp[i]; dot(ctx,'#0a0c1c',x+8+i*20,y+20,8); dot(ctx,s.st==='hold'?'#ffd23a':'#3a4468',x+8+i*20,y+20,6); if(s.st==='hold') dot(ctx,'#fff6c8',x+7+i*20,y+19,2.4); } }

/* ---------- hjertevæggen: lag af muskelfibre, kolde og blå eller varme og røde ---------- */
const COLD=[[112,'#0c1228'],[78,'#141e3c'],[50,'#1e2e56'],[28,'#2c4678'],[13,'#4a70a8'],[4.5,'#c8e8ff']], WARM=[[112,'#2c0810'],[78,'#480e1a'],[50,'#701826'],[28,'#a02c38'],[13,'#d05058'],[4.5,'#ffc0a8']];
function* flesh(g,i,j){
  const W=(c,r)=>bt(c,r)===1, c0=i*CT-3, c1=i*CT+CT+2, r0=Math.max(-1,j*CR-3), r1=Math.min(ROWS,(j+1)*CR+3), h=(c,r)=>((c*73+r*151)%97+97)%97/97, E1=[]; const near=(c,r)=>{ let k=areaAt(c*T+12,r*T+12); if(k<0) for(const [a,b] of [[0,-2],[0,2],[-2,0],[2,0],[0,-5],[0,5],[-5,0],[5,0]]){ k=areaAt((c+a)*T,(r+b)*T); if(k>=0) break; } return k; }, hot=(c,r)=>awake(near(c,r)), H=[]; for(let c=c0;c<=c1;c++){ H[c-c0]=[]; for(let r=r0;r<=r1;r++) H[c-c0][r-r0]=hot(c,r); } const hh=(c,r)=>H[c-c0]?.[r-r0];
  g.save(); g.lineCap='round'; g.lineJoin='round'; const path=new Path2D(), k=9;
  for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) if(W(c,r)){ const u=!W(c,r-1), d=!W(c,r+1), l=!W(c-1,r), q=!W(c+1,r), X=c*T, Y=r*T; path.roundRect(X-(l?0:.3),Y-(u?0:.3),T+(l?0:.3)+(q?0:.3),T+(u?0:.3)+(d?0:.3),[u&&l?k:0,u&&q?k:0,d&&q?k:0,d&&l?k:0]); if(u) E1.push([X,Y,X+T,Y,0,c,r]); if(d) E1.push([X,Y+T,X+T,Y+T,1,c,r]); if(l) E1.push([X,Y,X,Y+T,2,c,r]); if(q) E1.push([X+T,Y,X+T,Y+T,3,c,r]); }
  yield; g.clip(path); for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) R(g,hh(c,r)?'#1c060a':'#080c1c',c*T,r*T,T+.4,T+.4);
  for(let n=0;n<6;n++) for(const wm of [0,1]){ const [w,col]=(wm?WARM:COLD)[n]; g.strokeStyle=col; g.lineWidth=w; g.beginPath(); for(const [a,b,c,d,,q,r] of E1) if(!!hh(q,r)===!!wm){ g.moveTo(a,b); g.lineTo(c,d); } g.stroke(); } yield;
  // fibrene løber i buer og skifter retning, ligesom i hjertevæggen
  for(let y=Math.floor(r0*T/13);y<=r1*T/13+1;y++){ for(const wm of [0,1]){ g.strokeStyle=wm?'#ffa08a26':'#a0d0ff20'; g.lineWidth=2.4; g.beginPath(); for(let c=c0;c<=c1;c++){ const X=c*T, Y=y*13, f=x=>Y+Math.sin(x*.013+y*.05)*20+Math.sin(x*.05+y)*3, r=clamp(Math.floor(Y/T),r0,r1); if(!!hh(c,r)!==!!wm) continue; g.moveTo(X,f(X)); g.quadraticCurveTo(X+12,f(X+12),X+24,f(X+24)); } g.stroke(); } if(y%6===0) yield; }
  for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) if(W(c,r)&&h(c,r)>.8){ const X=c*T+6, Y=r*T+12, w=hh(c,r); g.save(); g.translate(X,Y); g.rotate(Math.sin(c*.3+r)*.5); rr(g,'#00000066',-7,-3,15,7,3.5); rr(g,w?'#e88a90':'#86aee0',-6,-2.4,13,5.4,2.7); rr(g,'#ffffff55',-4,-1.8,6,1.4,.7); g.restore(); }
  for(const [x,y,,,s,c,r] of E1){ const w=hh(c,r); if(s===0){ R(g,w?'#ffe0cc':'#f4fcff',x,y,T,w?1.6:3.2); if(!w) for(let q=0;q<4;q++) dot(g,'#eaf8ff',x+q*6+3,y+3.2,2.6+h(c+q,r)*1.8); } else if(s===1) grad(g,x,y-14,T,14,'#00000000','#00000066'); }
  g.restore(); yield;
  for(const [x,y,,,s,c,r] of E1) if(s===1&&!hh(c,r)&&h(c,r)<.6) for(let q=0;q<3;q++){ const l=5+h(c*3+q,r)*13; shape(g,'#cfeaffdd',[[x+q*8+1,y-1],[x+q*8+7,y-1],[x+q*8+4,y+l]]); }
  for(let c=c0+2;c<=c1-2;c++) for(let r=Math.max(0,r0);r<Math.min(ROWS,r1);r++){ const t=bt(c,r), X=c*T, Y=r*T, w=hh(c,r);
    if(t===2){ const a=bt(c-1,r)!==2, b=bt(c+1,r)!==2, x=X+(a?0:-.4), q=T+(a?0:.4)+(b?0:.4); g.fillStyle='#24101c'; g.beginPath(); g.roundRect(x,Y,q,10,[a?5:0,b?5:0,b?5:0,a?5:0]); g.fill(); g.fillStyle=w?'#ffb08a':'#a8ccf0'; g.beginPath(); g.roundRect(x+(a?1:0),Y+.6,q-(a?1:0)-(b?1:0),5.8,[a?4:0,b?4:0,2,2]); g.fill(); R(g,'#ffffffcc',x+(a?4:0),Y+1,q-(a?4:0)-(b?4:0),1.3); for(let u=0;u<3;u++) R(g,w?'#8a3040':'#40608c',X+3+u*8,Y+6.6,5,1.4); }
    if(t===10) for(const u of [4,20]){ R(g,'#24101c',X+u-2.6,Y,5.2,T+.4); R(g,w?'#ffc8a8':'#c0dcf8',X+u-1.5,Y,3,T+.4); } if(t===10) for(const v of [4,12,20]){ rr(g,'#24101c',X+3,Y+v-1,18,4.4,2); rr(g,'#fff4e0',X+4,Y+v-.6,16,2.8,1.4); } }
}
function tile(t,c,r,X,Y){
  if(t===ICE){ const u=at(c,r-1)!==ICE, m=Math.min(1,(melt.get(r*COLS+c)||0)*1.2), j=m?rnd(-m,m)*.7:0; rr(ctx,'#3a78b8',X+j,Y,T+.5,T+.5,u?4:0); rr(ctx,'#8fc8f0',X+1+j,Y+1,T-2,T-2,3); shape(ctx,'#c8eaff',[[X+3,Y+4],[X+15,Y+3],[X+7,Y+15]]); shape(ctx,'#ffffff77',[[X+16,Y+10],[X+21,Y+7],[X+18,Y+20]]); if((c+r)%3===0) light(X+12,Y+12,44,'#8fd0ff',.8,.12); return true; }
  if(t===NET){ rr(ctx,'#5a4a66',X+3,Y-1,18,T+2,3); ctx.lineWidth=2.4; for(let i=0;i<4;i++){ ctx.strokeStyle=i%2?'#f8ecff':'#b8a4c8'; ctx.beginPath(); ctx.moveTo(X+2,Y+i*7+Math.sin(time*2+r)*1.2); ctx.lineTo(X+22,Y+22-i*6); ctx.stroke(); } light(X+12,Y+12,32,'#e0c8ff',.6,.08); return true; }
  if(t===13){ const b=beats.find(q=>q.c===c&&r>=q.a&&r<=q.b); if(b){ rr(ctx,INK,X+1,Y-1,22,T+2,4); rr(ctx,'#e8606a',X+2.6,Y,18.8,T,4); rr(ctx,'#ffb0a0',X+6,Y+2,4,T-4,2); } return true; }
  if(t===6){ rr(ctx,'#24101c',X-1,Y-.6,T+2,T+1.2,3); rr(ctx,'#5a3a8a',X+1,Y+.6,T-2,T-1.6,5); rr(ctx,'#b088e8',X+4,Y+3,T-9,4,2); dot(ctx,'#e8c8ff',X+12,Y+14,3); light(X+12,Y+13,38,'#b86cff',.9,.2); return true; }
  if(t===9){ const q=crumb.get(r*COLS+c), j=q?rnd(-.8,.8):0; rr(ctx,'#5a92c8',X+j,Y,T,T,4); rr(ctx,'#d8f0ff',X+1+j,Y+1,T-2,T-3,4); return true; }
  if(t===12){ const n=seeded(c*31+r*7); rr(ctx,'#4a3a52',X-.5,Y-.5,T+1,T+1,2); rr(ctx,'#b0a0bc',X+.6,Y+.6,T-1.2,T-1.4,2); ctx.lineWidth=2; for(let i=0;i<3;i++){ ctx.strokeStyle=i%2?'#f4e8fa':'#74647e'; ctx.beginPath(); ctx.moveTo(X,Y+n()*T); ctx.lineTo(X+n()*T,Y+n()*T); ctx.lineTo(X+T,Y+n()*T); ctx.stroke(); } return true; }
  return false;
}
function raft(m,X,Y){ const a=m.mus?on(m.mus):true, p=m.pull||0; rr(ctx,INK,X-2,Y-1,m.w+4,20+p*5,9); rr(ctx,a?'#a82c3c':'#34507e',X,Y,m.w,17+p*5,8); rr(ctx,a?'#ee6a6a':'#7ea6dc',X+1,Y,m.w-2,10,5); rr(ctx,a?'#ffc8b4':'#d8ecff',X+7,Y+1,m.w-14,2.4,1.2); for(let u=12;u<m.w-8;u+=13) rr(ctx,a?'#7a1c2c':'#24406c',X+u,Y+11,5,4+p*4,2); }
Object.assign(PROP,{
  sene(g,x,y){ g.lineCap='round'; for(let i=0;i<6;i++){ g.strokeStyle=i%2?'#c8b8d066':'#7a6a9066'; g.lineWidth=2+i%3; g.beginPath(); g.moveTo(x+i*8,y); g.quadraticCurveTo(x+26-i*3,y-52,x+22+i*2,y-104); g.stroke(); } g.fillStyle='#5a406088'; g.beginPath(); g.moveTo(x-8,y); g.quadraticCurveTo(x+22,y-64,x+52,y); g.fill(); },
  vene(g,x,y){ for(const [k,c] of [[40,'#241026'],[35,'#4a2850'],[28,'#160a1c']]) dot(g,c,x+30,y-66,k); for(let i=0;i<9;i++){ const a=i*.7; g.strokeStyle='#7a508066'; g.lineWidth=3; g.beginPath(); g.moveTo(x+30+Math.cos(a)*30,y-66+Math.sin(a)*30); g.lineTo(x+30+Math.cos(a)*48,y-66+Math.sin(a)*48); g.stroke(); } },
  knude(g,x,y){ for(const [u,v,k] of [[84,-46,62],[84,-46,50]]) dot(g,k>55?'#6a4a2044':'#c8903a33',x+u,y+v,k); for(let i=0;i<12;i++){ const a=i*.524; g.strokeStyle='#e8b05a55'; g.lineWidth=3; g.beginPath(); g.moveTo(x+84+Math.cos(a)*30,y-46+Math.sin(a)*30); g.lineTo(x+84+Math.cos(a+.3)*74,y-46+Math.sin(a+.3)*74); g.stroke(); } }
});
function backs(g,n,w,h,r){           // kammerets indre: muskelbjælker og senetråde i dybden
  R(g,'#0e0c1c',0,0,w,h); g.lineCap='round'; for(let i=0;i<13;i++){ const x=(i+.5)*w/13, a=Math.sin(i*2.4)*22; g.strokeStyle=i%2?'#241c38':'#1a1630'; g.lineWidth=20+i%4*6; g.beginPath(); g.moveTo(x,-20); g.bezierCurveTo(x+a,h*.33,x-a,h*.66,x,h+20); g.stroke(); g.strokeStyle='#ffffff08'; g.lineWidth=2; g.stroke(); }
  for(let i=0;i<8;i++){ const x=i*w/8+18, a=(i%2?1:-1)*46; n.strokeStyle='#2c2240aa'; n.lineWidth=9; n.beginPath(); n.moveTo(x,-10); n.bezierCurveTo(x+a,h*.3,x-a,h*.7,x,h+10); n.stroke(); n.strokeStyle='#4a3a5c66'; n.lineWidth=2; n.stroke(); }
}
Object.assign(LEVELS[10],{areas:AREAS,goals:GOALS,points:POINTS,keys:{},work:[],start:[6,21],paint:flesh,tile,raft,acid:'Iskoldt blod!',acidC:['#1c2450','#4460a8','#e0f4ff','#6fb0ff'],m:M,zones:[Z(0,190,[90,110,170],'#0e0c1c','#1a1630','#241c38','#9fd0ff','#c0dcf8','#2c4678','#0c1228',{back:backs})]});
return Object.assign(M,{build,update,reset,sync,scene,shot,amb,cold,puls:throw1,hud:hud1,gems:()=>{ for(const s of sp) if(s.st==='hold') gem(s); },goal:()=>flags.has('slag')&&P.x>182*T&&P.y>101*T&&P.ground,coldText:'For koldt til at flyve. Bliv ved gnisten',awake,on,sp,socks,lifts,valves,nets,minder,crushers,throw1,areaAt,art:{fros,bind,ekst,plad,flim}});
})();

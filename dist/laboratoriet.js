'use strict';
/* ================= HOVEDBANE 1: LABORATORIET =================
   Ét stort hus på fem etager omkring en elevatorskakt (kolonne 93-106). Gulvene ligger i række 20, 38, 56, 74 og 92.
   Rækkefølgen styres af døre, nøglekort og flags (se index.html). GOAL er opgaverne i den rækkefølge, de løses.
   Her ligger også banens fire fjender, våbnenes og evnernes tegninger og kortet (Tab). */
LEVELS[0].zones=[Z(0,200,[120,132,175],'#141c38','#1c2850','#2a3a6c','#4fd8ff','#8fa6d0','#4a5c8c','#26335a')];
LEVELS[0].start=[4,56];
const AREA=[                         // [navn, etage, x0, y0, x1, y1, lys, tekst]
  ['Laboratorium 1','Stuen',2,40,92,57,[126,136,172],'Hvor er alle?'],
  ['Elevatorskakten','Husets midte',92,4,107,93,[112,124,166],'Vejen til alle etager'],
  ['Dyrkningshallen','Kælder 1',2,59,92,75,[118,130,152],'Svampene har taget over'],
  ['Syrekælderen','Kælder 2',2,76,92,98,[90,122,112],'Pas på loftet'],
  ['Generatorrummet','Kælder 2',107,76,198,93,[128,112,120],'Husets hjerte står stille'],
  ['Sikkerhedsfløjen','Stuen',107,40,198,57,[126,122,158],'Robotterne kender dig ikke længere'],
  ['Kølearkivet','Kælder 1',107,57,198,78,[108,132,182],'Glasset holder kun et øjeblik'],
  ['Karantænen','1. sal',2,23,92,41,[134,120,150],'Alle kulturer på én gang'],
  ['Toplaboratoriet','2. sal',2,4,92,23,[130,138,178],'Her blev de skabt'],
  ['Arkivet','1. sal',107,23,198,41,[116,120,168],'Det røde kort er her'],
  ['Maskinrummet','2. sal',107,4,160,23,[134,104,146],'Moderkolonien']];
Object.assign(LEVELS[0],{areas:AREA,work:[[103.4,56]],keys:{
  key1:{c:'#5d97ff',h:'BLÅT KORT',s:'Åbner Sikkerhedsfløjen i stuen'},
  key2:{c:'#ffd23a',h:'GULT KORT',s:'Åbner Karantænen på 1. sal'},
  key3:{c:'#ff4f5f',h:'RØDT KORT',s:'Alarm! Slimet kommer. LØB!'}}});
const GOAL=[['nåede skakten','Skrumpemaskinen står på 2. sal. Find elevatoren'],['w3','Elevatoren har ingen strøm. Klatr ned i Dyrkningshallen'],['bro','Klatr videre ned, og find vej gennem Syrekælderen'],['tømt','Byg dig op til ventilen, og tøm syren'],['puls','Gå ind i Generatorrummet'],['strøm','Skaf strøm til skrumpemaskinen: start alle tre generatorer med nervepulsen'],['key1','Find det blå nøglekort'],['w2','Tag elevatoren op til Sikkerhedsfløjen'],['key2','Spræng den revnede væg, og find det gule kort'],['jet','Tag det gule kort til Karantænen på 1. sal'],['arkiv','Flyv op i Toplaboratoriet, og lås Arkivet op'],['key3','Find det røde kort i Arkivet på 1. sal'],['flugt','LØB tilbage til elevatoren!'],['',"Skrumpemaskinen er groet til. Gå ind til den på 2. sal, og stop Moderkolonien"]];
const POINT={'nåede skakten':[93,55],w3:[39,73],bro:[44,91],'tømt':[73,83],puls:[112,91],'strøm':[146,85],key1:[179,91],w2:[163,55],key2:[195,55],jet:[34,37],arkiv:[84,17],key3:[186,37],flugt:[104,37],'':[111,19]};

Object.assign(LEVELS[0],{goals:GOAL,points:POINT});

/* ---------- tegninger ---------- */
E.bact=E.blob; E.shroom=E.mold; E.crab=E.phage;
E.shut=(()=>{ const s=new Px(48,52), cap=['#0f4a58','#17808a','#2fc0b4','#8ff5dc']; s.cap(24,49,24,40,9,8,['#7a5a48','#a88468','#d6b592','#f3dfc0']); s.ell(24,36,20,15,cap,INK).rect(3,45,43,7,null).rect(6,43,37,3,'#0f4a58'); for(const [x,y,r] of [[14,32,3],[24,27,3.8],[34,33,3]]) s.ell(x,y,r,r*.8,['#d62d6e','#ff8ab4']); for(const x of [12,20,28,36]) s.rect(x,41,2,4,'#8ff5dc'); s.rect(17,46,14,4,'#a88468'); return s.outline('#0a1a24').done(); })();
E.guard=[0,1,2,3].map(i=>{ const s=new Px(56,56), u=Math.sin(i/4*Math.PI*2)*4, W=['#4a5676','#7c8db0','#b6c4de','#f0f5ff'];
  s.cap(24,38,21-u,47,3.6,3,C.steel).cap(21-u,47,21-u,51,3,3,C.steel).rect(16-u,50,12,3.4,'#262e44'); s.cap(28,38,31+u,47,3.6,3,C.steel).cap(31+u,47,31+u,51,3,3,C.steel).rect(26+u,50,12,3.4,'#262e44');
  s.ell(25,29,11.5,12.5,W,INK).rect(18,34,15,3,'#3f9cff').rect(18,34,15,1,'#a9ccff').ell(25,12,9,8.6,W,INK).rect(23,8.6,11,6,'#10182c').rect(25,10.4,7,2.4,'#ff4f5f').rect(29,10.4,2,2.4,'#ffd0d4').cap(20,4,19,-1,.8,.8,C.steel).ell(19,1,1.6,1.6,['#ff4f5f']);
  s.cap(30,26,41,28,3,2.6,C.steel); s.rect(41,9,5,38,'#2f66d8').rect(41,9,1.6,38,'#a9ccff').rect(44.6,9,1.4,38,'#1c3f9c').rect(42,20,3,12,'#ffc33a').rect(40,8,7,2,'#d2deec').rect(40,46,7,2,'#61708f'); return s.outline(INK).done(); });
E.puf=[0,1].map(a=>{ const s=new Px(40,44), B=['#6a4a1c','#a87c30','#e0b458','#ffe8a0']; for(let k=0;k<5;k++) s.cap(12+k*4,26,10+k*5+(a?1.5:-1.5)*(k%2?1:-1),39,1.4,.7,['#a87c30','#e0b458']); s.ell(20,17,14,13+a,B,INK); for(const [x,y] of [[11,12],[20,7],[29,13],[14,22],[26,23]]) s.ell(x,y,1.9,1.6,['#6a4a1c']); s.ell(16,17,2.6,3,['#fff'],INK).ell(24,17,2.6,3,['#fff'],INK).rect(16,17,2,2,'#200a18').rect(24,17,2,2,'#200a18'); return s.outline('#33200a').done(); });
I.gun=[spr(50,34,s=>{ s.cap(6,20,17,17,5.4,5.6,C.med).rect(17,11,15,12,'#dbe5f1').rect(17,11,15,3,'#ffffff').rect(17,20,15,3,'#8796b8').cap(33,17,45,17,2.6,1.2,C.glass).rect(22,23,5,8,'#59678c').rect(21,14,7,3,C.med[2]); }),
  spr(50,34,s=>{ s.rect(8,11,22,12,'#3e4a66').rect(8,11,22,2.4,'#93a4bf').rect(12,23,6,8,'#59678c'); for(const x of [13,18,23]) s.rect(x,9,2.6,16,C.blue[2]); s.cap(30,12,43,8,1.6,1.3,C.steel).cap(30,22,43,26,1.6,1.3,C.steel).ell(44,8,2.6,2.6,C.gold).ell(44,26,2.6,2.6,C.gold); s.poly([[43,11],[39,17],[43,16],[41,23],[47,15],[43,16.4],[45,11]],'#dcfaff'); }),
  spr(50,34,s=>{ s.cap(8,18,34,18,7.4,8,C.steel).ell(36,18,5,8.6,['#10182c','#1c2844']).rect(12,8,3,20,C.gold[2]).rect(26,8,3,20,C.gold[2]).rect(16,25,6,7,'#59678c').ell(41,18,5.6,5.6,C.green,INK).rect(38,10.4,5,3,'#e8f6fb'); }),
  spr(50,34,s=>{ s.rect(6,12,16,12,'#dbe5f1').rect(6,12,16,3,'#fff').rect(6,21,16,3,'#8796b8').rect(22,7,6,22,C.gold[2]).rect(22,7,6,2.4,C.gold[3]); for(const y of [9.5,15,21,26.5]) s.cap(29,y,43,y,2.1,1.2,C.glass).cap(29,y,35,y,1.5,1.3,['#e07c1c','#ffa63d']); s.rect(10,24,6,7,'#59678c'); })];
I.bro=spr(34,20,s=>{ for(const x of [6,27]) for(const y of [6,13]) s.ell(x,y,4.4,4.4,['#c4b080','#f0e2b8','#fff']); s.rect(6,6,22,7.6,'#f0e2b8').rect(6,6,22,2,'#fff').rect(6,12,22,1.8,'#c4b080'); });
I.puls=spr(30,30,s=>{ s.ell(15,15,12.5,12.5,['#0f4a80','#1c86c8','#4fd8ff']).ell(15,15,9.6,9.6,['#081c3a','#0f3464']); s.poly([[17,5],[8,16.6],[14,16.6],[12.4,25],[22,13],[16,13]],'#e8fdff'); });
I.jet=spr(30,36,s=>{ s.cap(9,8,9,22,4.6,4.6,C.med).cap(21,8,21,22,4.6,4.6,C.med).rect(9,11,12,8,'#8796b8').rect(9,11,12,2,'#fff'); for(const x of [9,21]) s.cap(x,27,x,33,2.8,.6,['#ff8a1a','#ffe95a']); });
I.part=spr(26,26,s=>{ for(let i=0;i<8;i++){ const a=i*.785; s.cap(13,13,13+Math.cos(a)*10.6,13+Math.sin(a)*10.6,2.2,2,['#3e4a66','#93a4bf','#e4ecf8']); } s.ell(13,13,8,8,['#3e4a66','#93a4bf','#e4ecf8']).ell(13,13,3.6,3.6,['#0f4a80','#4fd8ff','#dcfaff']); });
[['key1','#2f66d8','#a9ccff'],['key2','#d89a10','#ffe88a'],['key3','#c81c34','#ffa0a8']].forEach(([k,a,b])=>{ I[k]=spr(30,22,s=>{ s.rect(2,3,26,16,a).rect(2,3,26,2,b).rect(2,8,26,3,'#10182c').rect(5,13,7,4,'#ffc33a').rect(15,14,10,1.4,'#fff').rect(15,16.4,7,1.2,b); }); });

window.LAB=(()=>{
const MX=135.5*T, MY=20*T, M={zap:0,free:0,pad:false,open:false,back:false,seen:new Set()}, KC={key1:'#5d97ff',key2:'#ffd23a',key3:'#ff4f5f'}, own=()=>lv===0;
let cur=-1, seq=0, wUp=false, mapIm=null;
const ORDER3=['blå','rosa','gul'], CUL={blå:'#4f8cff',rosa:'#ff5f97',gul:'#ffd23a'};
const crab=(c,top)=>spawns.push({k:'crab',x:c*T+12,y:top*T+42});
/* ---------- løsninger ---------- */
Object.assign(EFFECT,{
  strøm(q){ fill(97,74,102,74,0); const m=movers.find(m=>m.lift); if(m) m.on=true; const i=signs.findIndex(s=>s.includes?.('STRØMSVIGT')||Object.values(s).includes('STRØMSVIGT')); if(i>=0) signs.splice(i,1); openDoor('d4',q); if(!q){ banner={t:5,h:'STRØMMEN ER TILBAGE',s:'Skrumpemaskinen har strøm, og elevatoren kører. Stå på den, og tryk op eller ned',c:'#ffe95a'}; flash=.3; shake=10; tone(60,1.4,'sawtooth',.14,240); [0,7,12,16].forEach((n,k)=>tone(220*2**(n/12),.4,'square',.07,220*2**(n/12),.3+k*.12)); } },
  tømt(q){ for(let c=75;c<=87;c++) for(let r=92;r<=95;r++) if(at(c,r)===3) setT(c,r,0); if(!q){ noise(.5,.2,600); tone(300,1.2,'sine',.12,60); shake=6; popup(P.x,P.y-70,'Syren løber ud','#95e858'); } },
  igennem(){ fill(156,52,156,55,0); },
  arkiv(q){ openDoor('d8',q); openDoor('d9',q); if(!q) banner={t:4.5,h:'ARKIVET ER LÅST OP',s:'1. sal, til højre for elevatoren',c:'#8fe8ff'}; },
  flugt(q){ fill(107,34,107,37,6); for(const f of floods) if(f.flag==='key3'){ f.on=false; f.pos=f.from; } if(!q){ banner={t:4,h:'DU SLAP VÆK',s:'Tag elevatoren op til skrumpemaskinen',c:'#7dffb0'}; tone(90,.4,'square',.15,40); shake=9; } }
});
const all=id=>switches.filter(w=>w.grp===id).every(w=>w.on);
function build(){
  const S0=(id,c,r,o)=>sw(id,c,r,{do(w){ if(w.opens) openDoor(w.opens); },...o}), W=(c,a,b)=>fill(c,a,c,b,1), life=(c,r)=>item('life',c,r);
  /* 1. LABORATORIUM 1: løb, hop, skyd og klatr */
  carve(2,45,24,55); prop('shelf',2.4,49); prop('bench',5,56); prop('tank',19,56); sign(3.2,51.4,'{l}  {r}','løb'); sign(8.4,50.6,'{u}','hop'); sign(17.4,48.6,'{s}','sigt og skyd');
  fill(11,54,13,55,1); fill(14,53,16,55,1); row(11,52,2); row(14,51,3); enemy('bact',22,56); carve(25,52,25,55); prop('poster',20.4,47);
  carve(26,42,51,55); one(34,49,51); ladder(38,49,55); sign(33.6,51.2,'{up} / {d}','klatr'); enemy('bact',43,56); enemy('bact',47,56); crate([48,55],[49,55],[49,54]); item('coffee',50.4,54); row(40,54,3); one(30,47,32); one(26,45,29); item('gold',27,43); item('gold',53,63); enemy('bact',45,49); row(44,47,3); prop('hood',27.4,56); prop('shelf',41,45); prop('bench',46.6,49);
  carve(52,45,53,48); carve(54,41,78,55); fill(61,56,70,58,3); one(64,53,67); arc(61,52,9,1.4); enemy('bact',58,56); one(56,54,59); row(56,53,3); enemy('bact',75,56); prop('tank',55,56); prop('hood',72.4,56); prop('pipes',60,48); prop('pipes',69,48);
  door('d1',79,52,55,{text:'Låst. Skyd på den blå knap',col:'#4f8cff'}); S0('k1',73,45,{opens:'d1'}); sign(71.4,50.6,'LÅST','ram knappen deroppe');
  carve(80,47,91,55); check(84,56); item('coffee',87,54); prop('shelf',81,51); prop('bench',86,56); carve(92,52,92,55);
  /* H. ELEVATORSKAKTEN */
  carve(93,8,106,91); for(const r of [20,38,56,74]){ fill(93,r,96,r,1); fill(103,r,106,r,1); } fill(97,74,102,74,6); ladder(94,56,73);
  movers.push({lift:true,x:97*T+2,y:56*T,py:56*T,w:140,stops:[20,38,56,74,92],home:2,at:2,on:false,per:1,dx:0,dy:0}); for(const r of [20,38,56,74,92]) check(105,r); sign(98,50.8,'STRØMSVIGT','brug stigen til venstre');
  /* 2. DYRKNINGSHALLEN: hattesvampe, opskrift og Spredepipetten */
  carve(92,70,92,73); carve(70,62,91,73); sign(84,68.4,'HATTESVAMP','skyd, når den åbner'); fill(77,72,81,73,1); enemy('shroom',79,72); enemy('bact',73,74); prop('tank',87.6,74); prop('tank',71,74); prop('mushroom',83,74); row(83,72,3); carve(69,70,69,73);
  carve(44,60,68,73); one(58,70,61); one(51,68,56); one(46,70,48); enemy('shroom',53,68); enemy('bact',57,74); enemy('bact',49,74); prop('tank',61,74); prop('tank',51,74); prop('tank',45,74); row(52,66,4);
  [['blå',47,64],['rosa',62,62],['gul',55,61]].forEach(([n,c,r])=>sw('kultur-'+n,c,r,{col:CUL[n],grp:'kultur',do(){ if(ORDER3[seq]===n){ seq++; popup(c*T+12,r*T-14,seq+' af 3','#7dffb0'); if(seq===3) openDoor('d2'); return; } seq=0; for(const w of switches) if(w.grp==='kultur') w.on=false; popup(c*T+12,r*T-14,'Forkert blanding!','#ff8a98'); tone(110,.4,'sawtooth',.1,50); shake=5; if(enemies.filter(e=>e.bad).length<2) for(const q of [52,60]){ const e=makeEnemy('bact',q*T,74*T); e.minion=e.bad=true; e.stun=.6; enemies.push(e); puff(e.x,e.y-14,14,C.green,120); } }}));
  door('d2',43,70,73,{text:'Bland de tre kulturer. Opskriften hænger ved indgangen',col:'#7dff8c'});
  carve(20,62,42,73); one(28,70,33); item('w3',39,72); prop('server',35,74); arena(22,41,62,[[['bact',26,74],['bact',29,74],['bact',34,74]],[['shroom',31,70],['bact',25,74],['bact',36,74]]],['coffee','part'],74);
  carve(2,62,21,73); check(17,74); ladder(6,74,91); prop('hood',11,74); prop('shelf',12,69); sign(7.6,69.4,'{d}','klatr ned'); item('shield',3,72);
  /* 3. SYREKÆLDEREN: loftsfager, knoglebroen og ventilen */
  carve(2,80,91,91); check(9,92); sign(10.6,87.2,'LOFTSFAG','skyd den, før du går under'); crab(16,80); prop('barrel',2.4,92);
  fill(20,92,38,95,3); one(23,90,25); mover(27,90,5,0,4.4); one(36,90,38); arc(21,88,17,1); crab(24,80); crab(35,80);
  item('bro',44,90); check(48,92); sign(45,86.2,'{bro}','sigt og slip: byg en bro'); prop('barrel',40,92);
  fill(51,92,60,95,3); fill(63,92,71,95,3); arc(52,90,8,.4); arc(64,90,7,.4); crab(61,80);
  fill(78,80,84,92,1); fill(75,92,77,95,3); fill(78,93,84,95,3); fill(85,92,87,95,3); fill(75,94,76,95,1); fill(86,94,87,95,1); fill(72,84,75,84,1); sw('ventil',73,82,{col:'#7dff5c',opens:'',do(){ setFlag('tømt'); }}); sign(72.4,86,'VENTILEN','sidder ovenpå'); item('dish',74,83);
  carve(80,82,82,85); fill(83,83,84,85,12); item('part',81,84); crab(89,80); carve(92,88,92,91); prop('barrel',88.4,92);
  /* 4. GENERATORRUMMET: nervepuls og tre generatorer på tid */
  carve(107,88,107,91); carve(108,80,128,91); item('puls',113,90); sign(109.6,86.2,'{puls}','nervepuls: strøm og lammelse'); S0('p1',126,89,{pulse:true,opens:'d3'}); door('d3',129,88,91,{text:'Uden strøm. Brug nervepuls ved kontakten',col:'#4fd8ff'}); crab(119,80); enemy('bact',122,92); prop('pipes',116,87); prop('server',109,92);
  carve(130,78,160,91); one(143,86,148); ladder(144,86,91); one(152,84,158); prop('reactor',133,92); prop('reactor',149,92); sign(131,83.4,'TRE GENERATORER','start alle på 12 sek.'); crab(140,78); enemy('shroom',148,92); row(145,84,3); row(154,82,3);
  for(const [i,c,r] of [[1,137,90],[2,147,84],[3,157,82]]) sw('g'+i,c,r,{pulse:true,tm:12,grp:'gen',do(w){ if(flags.has('strøm')) return; if(all('gen')){ for(const q of switches) if(q.grp==='gen') q.left=0; setFlag('strøm'); } else popup(w.x,w.y-26,switches.filter(q=>q.grp==='gen'&&q.on).length+' af 3 generatorer','#ffe95a'); }});
  door('d4',161,88,91,{text:'Åbner, når strømmen er tilbage',col:'#ffe95a'}); carve(162,80,183,91); check(164,92); sign(165.6,86.2,'VAGTROBOT','ram bagfra, eller lam den'); enemy('guard',173,92); item('key1',180,90); one(176,84,180); item('gold',178,82); prop('server',168,92); prop('server',182,92);
  /* 5. SIKKERHEDSFLØJEN: vagtrobotter, tidslås og Kolbekasteren */
  door('kblå',107,52,55,{key:'key1',col:KC.key1,text:'Kræver det blå kort'}); carve(108,45,130,55); laser(115,45,56,0,2.6); laser(119,45,56,.85,2.6); laser(123,45,56,1.7,2.6); row(116,54,2); row(120,54,2); enemy('guard',127,56); prop('server',109.4,56); prop('poster',110,48); carve(131,52,131,55);
  carve(132,42,155,55); sign(132.6,50.6,'TIDSLÅS','ram knappen, og løb'); fill(139,54,141,55,1); fill(143,56,150,56,8); crate([152,55],[152,54]); one(144,49,149); ladder(144,49,55); item('part',147,47); enemy('bact',146,56); enemy('crab',0,0); spawns.pop(); crab(136,42);
  sw('t1',135,47,{tm:8,col:'#ff8a3d',do(){ fill(156,52,156,55,0); tone(500,.2,'square',.07,900); },undo(){ if(flags.has('igennem')) return; if(Math.abs(P.x-156*T-12)<22) return setFlag('igennem'); fill(156,52,156,55,6); }}); door('d5',156,52,55,{col:'#ff8a3d',text:'Tidslås: ram den orange knap, og løb'});
  carve(157,45,175,55); check(159,56); item('w2',165,54); prop('hood',161,56); prop('shelf',162,50); sign(170.4,50.6,'REVNET VÆG','spræng den'); fill(176,52,177,55,12);
  carve(178,42,197,55); arena(180,193,42,[[['guard',188,56]],[['guard',184,56],['guard',190,56],['bact',187,56]]],['coffee','shield'],56); item('key2',195,54); ladder(196,56,73); prop('server',194,56);
  /* 6. KØLEARKIVET: tilbage mod elevatoren hen over glas */
  carve(108,62,197,73); check(193,74); fill(177,75,189,77,3); fill(177,74,189,74,9); arc(178,71,11,.8); crab(183,62); prop('cryo',190.6,74); prop('cryo',173.6,74);
  fill(170,62,171,63,1); fill(170,70,171,73,1); one(172,72,175); prop('cryo',166,74); fill(160,72,163,73,1); enemy('shroom',161,72); fill(149,74,158,76,3); one(152,72,155); crab(153,62); arc(150,70,8,1); prop('cryo',146,74); prop('cryo',143.6,74);
  fill(140,62,141,69,1); enemy('bact',137,74); enemy('bact',133,74); fill(126,72,129,73,1); enemy('shroom',128,72); enemy('guard',114,74); prop('cryo',134.6,74); prop('cryo',130.6,74); prop('cryo',109,74); prop('server',122.4,74);
  carve(118,59,123,61); drain(118,59,123,71); life(119,60); sign(119.4,69.2,'DRÆNFELT','byg broer op'); row(121,60,2); fill(107,70,107,73,12);
  /* 7. KARANTÆNEN: lasere, stempler, den store kamp og jetpipetten */
  door('kgul',92,34,37,{key:'key2',col:KC.key2,text:'Kræver det gule kort'}); carve(66,27,91,37); laser(85,27,38,0,2.4); laser(81,27,38,1.2,2.4); crab(83,27); stamp(74,27,38,0,2.8); row(74,36,2); enemy('guard',69,38); prop('server',87,38); carve(65,34,65,37);
  carve(38,26,64,37); one(45,34,48); one(54,34,57); one(49,32,53); arena(40,62,26,[[['bact',46,38],['bact',52,38],['bact',57,38],['crab',50,28]],[['shroom',46,34],['shroom',56,34],['bact',51,38]],[['guard',45,38],['guard',57,38]],[['guard',51,38],['crab',46,28],['crab',56,28],['bact',44,38],['bact',58,38]]],['coffee','part'],38); prop('tank',63,38); prop('tank',49.6,38);
  carve(13,24,37,37); check(36,38); item('jet',32,36); sign(29.4,32.2,'HOLD {u}','jetpipetten: flyv'); fill(14,38,28,40,3); arc(15,34,13,3); carve(2,8,12,37); one(8,32,12); one(2,26,6); row(9,30,3); row(3,24,3); prop('hood',34.6,38);
  /* 8. TOPLABORATORIET: alt, du har lært */
  carve(2,8,91,19); check(15,20); item('gold',10,11); crab(20,8); fill(22,20,31,21,3); fill(25,17,28,21,1); enemy('shroom',26,17); laser(34,8,20,0,2.2); laser(38,8,20,1.1,2.2); row(35,18,3); fill(41,8,41,15,1); prop('hood',16.4,20);
  sign(42.6,14.6,'TRE LÅSE','spræng, flyv og byg'); fill(44,8,49,12,1); carve(45,9,47,11); fill(48,9,49,11,12); one(52,13,55); const three=(id,c,r,o)=>sw(id,c,r,{grp:'top',do(w){ popup(w.x,w.y-24,switches.filter(q=>q.grp==='top'&&q.on).length+' af 3 låse','#8fe8ff'); flags.add('lås-'+id); if(all('top')) openDoor('d7'); },...o});
  three('l1',46,10,{col:'#7dff8c'}); three('l2',57,8.4,{pulse:true}); three('l3',64,8.6,{pulse:true}); drain(61,8,66,20); enemy('bact',50,20); enemy('bact',56,20); prop('tank',45,20); prop('tank',58,20); door('d7',67,16,19,{text:'Tre låse holder døren',col:'#4fd8ff'}); fill(67,8,67,15,1);
  fill(75,18,78,19,1); enemy('shroom',77,18); enemy('guard',72,20); enemy('guard',82,20); crab(80,8); S0('term',86,15,{do(){ setFlag('arkiv'); },col:'#ff4f5f'}); sign(83.6,10.6,'ARKIVET','lås op her'); door('d9',92,16,19,{text:'Åbnes fra terminalen',col:'#ff8a98'}); prop('server',88,20); prop('server',90,20); one(69,12,72); item('part',70,10);
  /* 9. ARKIVET: ind efter kortet, og løb ud igen */
  door('d8',107,34,37,{text:'Låses op i Toplaboratoriet på 2. sal',col:'#ff8a98'}); carve(108,26,190,37); prop('server',110,38); prop('server',112,38); fill(118,36,121,37,1); laser(128,26,38,0,2.6); enemy('bact',124,38); fill(136,36,139,37,1); enemy('shroom',137,36); fill(146,38,153,40,3); one(148,36,151); crab(149,26); arc(146,33,8,1); enemy('guard',162,38); fill(168,36,170,37,1); for(const c of [114,130,132,156,158,172,174]) prop('server',c,38);
  check(178,38); item('key3',186,36); sign(181.4,31.2,'RØDT KORT','alarmen går, når du tager det'); one(140,30,144); item('gold',142,28); flood('left',26,38,191,108.4,118,120,190,38); Object.assign(floods[floods.length-1],{flag:'key3',off:'flugt'});
  /* 10. MASKINRUMMET: Moderkolonien er groet fast om skrumpemaskinen */
  door('krød',107,16,19,{key:'key3',col:KC.key3,text:'Kræver det røde kort'}); carve(108,12,121,19); check(111,20); item('atp',116,18); item('coffee',118.5,18); sign(113.6,14.6,'SKRUMPEMASKINEN','moderkolonien'); prop('tank',119,20);
  carve(122,15,122,19); carve(123,7,147,19); one(126,17,129); one(141,17,144); one(133,15,137); item('coffee',135,13); item('shield',127,15); item('adr',143,15); prop('tank',124,20); prop('tank',145,20);
  // lamper i alle lofter
  for(let c=5;c<COLS-3;c+=7) if(c<92||c>106) for(let r=6;r<ROWS-5;r++) if(at(c,r)===0&&at(c,r-1)===1&&!at(c,r+1)&&!at(c,r+2)&&!at(c,r+3)&&!at(c,r+4)) lamps.push({x:c*T+12,y:r*T});
}
/* ---------- fremdrift ---------- */
function reset(){ M.zap=M.free=0; M.pad=false; cur=-1; seq=0; M.seen=new Set(); mapIm=null; M.open=false; L.m?.reset(); }
const step=()=>own()&&bossState==='dead'?['','Stil dig på skrumpemaskinen, og tænd den']:L.goals.find(([f])=>!f||!flags.has(f));
function take(i){
  const key=L.keys[i.k]; if(key){ setFlag(i.k); banner={t:4,h:key.h,s:key.s,c:key.c}; puff(i.x,i.y,26,[key.c,'#fff'],160); [0,7,12].forEach((n,k)=>tone(523*2**(n/12),.16,'square',.07,523*2**(n/12),k*.08)); return true; }
  if(i.k in gear){ gear[i.k]=true; if(!lab.gear.includes(i.k)){ lab.gear.push(i.k); saveLab(); } flags.add(i.k); banner={t:6,...{bro:{h:'NY EVNE: KNOGLEBRO',s:`Hold ${label('bro')}, sigt, og slip. Lader op, når du står på jorden`},puls:{h:'NY EVNE: NERVEPULS',s:`${label('puls')}: giver strøm og lammer alt omkring dig`},jet:{h:'NY EVNE: JETPIPETTE',s:`Hold ${label('u')} inde i luften for at flyve`}}[i.k],c:{bro:'#f0e2b8',puls:'#4fd8ff',jet:'#ff8ab4'}[i.k]}; if(touch&&!pad.on) banner.s={bro:'Hold bro-knappen, sigt, og slip',puls:'Puls-knappen giver strøm og lammer',jet:'Hold pinden eller hop-knappen inde for at flyve'}[i.k]; puff(i.x,i.y,40,['#fff',banner.c],200); [0,4,7,12,16].forEach((n,k)=>tone(330*2**(n/12),.22,'triangle',.12,330*2**(n/12),k*.1)); return true; }
  if(/^w\d$/.test(i.k)) flags.add(i.k);
  return false;
}
const areaAt=(x,y)=>L.areas.findIndex(a=>x>=a[2]*T&&x<a[4]*T&&y>=a[3]*T&&y<a[5]*T);
function update(dt){
  if(respawnT>0) return; const a=areaAt(P.x,P.y-20), c=P.x/T|0, r=P.y/T|0;
  if(a>=0&&a!==cur){ cur=a; const fresh=!flags.has('sted'+a); flags.add('sted'+a); if(!banner||!fresh){ if(fresh) banner={t:3.2,h:L.areas[a][0].toUpperCase(),s:`${L.areas[a][1]}. ${L.areas[a][7]}`,c:'#ffd86a'}; } if(own()&&a===1) flags.add('nåede skakten'); }
  for(let u=-9;u<=9;u+=3) for(let v=-9;v<=3;v+=3) M.seen.add(Math.max(0,(c+u)/4|0)+Math.max(0,(r+v)/4|0)*60);
  L.m?.update(); if(own()&&c>156&&c<176&&r>44&&r<58) setFlag('igennem');
  if(flags.has('key3')&&!flags.has('flugt')&&c<106&&r>24&&r<42) setFlag('flugt');
  if(own()&&bossState==='dead'){      // hun tænder selv maskinen, skrumper, og historien fortsætter i tegneserien
    if(M.zap){ M.zap+=dt; for(const k in input) input[k]=0; P.vx=0; P.x+=(MX-P.x)*Math.min(1,dt*9); if(Math.random()<dt*50) puff(MX+rnd(-40,40),MY-rnd(0,190),2,['#ff9af0','#ffe0fb','#fff'],50,{up:60}); if(M.zap>1&&M.zap-dt<=1){ tone(1400,1.1,'sawtooth',.07,120); shake=5; } if(M.zap>2.8&&!won){ playing=false; TS.seen(3)?win():TS.show([3],win); } return; }
    M.free=Math.min(1,M.free+dt*.8); M.pad=P.ground&&Math.abs(P.x-MX)<44&&Math.abs(P.y-MY)<4; if(M.pad&&input.w){ M.zap=dt; tone(70,2.4,'sawtooth',.12,260); [0,4,7,12].forEach((n,k)=>tone(262*2**(n/12),.3,'square',.06,262*2**(n/12),k*.14)); return; } }
  const near=L.work.some(([x,y])=>Math.abs(P.x-x*T)<30&&P.y===y*T); M.near=near; if(near&&input.w&&!wUp){ wUp=true; M.back=true; saveRun(); pause('Pause'); labTab='våben'; openLab(false); return; } wUp=!!input.w;
}
function sync(){ if(L.m) return L.m.sync(); for(const w of switches){ if(w.opens&&flags.has('dør:'+w.opens)) w.on=true; if(w.grp==='kultur'&&flags.has('dør:d2')||w.grp==='gen'&&flags.has('strøm')||w.grp==='top'&&(flags.has('lås-'+w.id)||flags.has('dør:d7'))||w.id==='ventil'&&flags.has('tømt')||w.id==='term'&&flags.has('arkiv')){ w.on=true; w.left=0; } } if(flags.has('dør:d2')) seq=3; }
function amb(){ if(L.m) return L.m.amb?L.m.amb(cur):L.areas[Math.max(0,cur)][6]; const a=AREA[Math.max(0,cur)][6]; return flags.has('strøm')?a:a.map((v,i)=>v*[.58,.6,.68][i]); }
/* ---------- fjenderne ---------- */
const dead=e=>{ e.hp=0; if(e.si!==undefined) deadE.add(e.si); };
function gravity(e,dt){ const oy=e.y; e.vy=Math.min(e.vy+850*dt,460); e.y+=e.vy*dt; const c=Math.floor(e.x/T), r=Math.floor(e.y/T), f=at(c,r); if(e.vy<0&&isSolid(at(c,Math.floor((e.y-e.h)/T)))) e.vy=0; if(e.vy>=0&&(isSolid(f)||(f===2||f===10)&&oy<=r*T+1)){ e.y=r*T; e.vy=0; return true; } if(f===3){ puff(e.x,e.y,20,C.green,150,{up:60}); dead(e); } return false; }
const ahead2=(e,x,edge)=>{ const c=Math.floor((x+e.dir*(e.w+1))/T), r=Math.round(e.y/T); return !isSolid(at(c,r-1))&&!isSolid(at(c,r-2))&&(!edge||stand(at(c,r))); };
const foe={
  // Bakterien deler sig, hvis den får lov at leve
  bact(e,dt,dx,dy){ const see=Math.abs(dx)<190&&Math.abs(dy)<40; if(see&&Math.abs(dx)>10) e.dir=Math.sign(dx); const nx=e.x+e.dir*(see?76:32)*D.spd*dt; if(ahead2(e,nx,true)) e.x=nx; else if(!see) e.dir*=-1; e.t+=dt*(see?2:1);
    if(Math.abs(dx)<300&&Math.abs(dy)<130) e.age=(e.age||0)+dt; if(e.age>7){ e.age=0; if((e.gen||0)<2&&enemies.filter(q=>q.k==='bact'&&Math.abs(q.x-e.x)<420).length<7){ e.gen=(e.gen||0)+1; const m=makeEnemy('bact',e.x,e.y); Object.assign(m,{minion:true,gen:e.gen,arena:e.arena,dir:-e.dir,stun:.4}); m.x=clamp(e.x-e.dir*8,e.x-10,e.x+10); m.hx=e.hx; enemies.push(m); popup(e.x,e.y-46,'Deling!','#95e858'); puff(e.x,e.y-16,16,C.green,120); tone(180,.25,'sine',.1,420); } } },
  // Hattesvampen lukker sig, når du er tæt på
  shroom(e,dt,dx,dy){ e.dir=dx<0?-1:1; const d=Math.hypot(dx,dy), near=d<100; e.t-=dt; if(d>390){ e.st='idle'; e.t=.5; return; }
    if(near&&e.st!=='shut'){ e.st='shut'; e.t=1.2; tone(420,.08,'square',.05,200); }
    if(e.t>0) return;
    if(e.st==='shut'){ if(near){ e.t=1.7/D.rate; for(const v of [-1,1]) spores.push({x:e.x+v*14,y:e.y-10,vx:v*120,vy:-120,g:420,t:1.6}); tone(140,.2,'sawtooth',.07,70); } else { e.st='open'; e.t=.75; e.c=0; } }
    else if(e.st!=='open'){ e.st='open'; e.t=.7; e.c=0; }
    else if(!e.c){ e.c=1; e.t=1.25; for(const o of [-60,0,60]){ const q=.95; spores.push({x:e.x,y:e.y-22,vx:clamp((dx+o)/q,-280,280),vy:(P.y-24-(e.y-22))/q-.5*420*q,g:420,t:3}); } tone(170,.14,'sawtooth',.06,90); }
    else { e.st='shut'; e.t=1.3/D.rate; } },
  // Loftsfagen hænger i loftet og lader sig falde
  crab(e,dt,dx,dy){ e.t+=dt;
    if(e.st==='cling'){ if(Math.abs(dx)<56&&dy>20&&dy<340&&sees(e.x,e.y,P.x,P.y-24)){ e.st='drop'; e.c=.16; tone(900,.12,'sawtooth',.05,300); } return; }
    if(e.st==='drop'){ if((e.c-=dt)<=0){ e.st='fall'; e.vy=120; } return; }
    if(e.st==='climb'){ e.y-=330*dt; const top=Math.floor((e.y-e.h)/T); if(isSolid(at(Math.floor(e.x/T),top))){ e.y=(top+1)*T+e.h; e.st='cling'; e.vy=0; } return; }
    const land=gravity(e,dt); if(e.st==='fall'){ e.x+=(e.vx||0)*dt*(ahead2(e,e.x,false)?1:0); if(land){ e.vx=0; if(!e.up){ e.up=2.8; puff(e.x,e.y,8,['#c07cf5','#fff'],90,{up:20}); } e.st='run'; e.c=.35; } return; }
    if(!land){ e.st='fall'; return; }                       // gik ud over en kant
    e.up-=dt; e.c-=dt; if(Math.abs(dx)>8) e.dir=Math.sign(dx); const nx=e.x+e.dir*124*D.spd*dt; if(e.c<=0){ if(Math.abs(dx)<110&&Math.abs(dy)<90||!ahead2(e,nx,true)){ e.vy=-330; e.vx=e.dir*150; e.st='fall'; e.c=.9; tone(500,.1,'square',.04,800); return; } if(ahead2(e,nx,true)) e.x=nx; }
    if(e.up<=0){ let r=Math.floor((e.y-e.h)/T), n=0; const c=Math.floor(e.x/T); while(n<13&&!isSolid(at(c,r-n))) n++; e.up=0; if(n<13&&n>3) e.st='climb'; else e.up=2; } },
  // Vagtrobotten går bag sit skjold og er langsom til at vende sig
  guard(e,dt,dx,dy){ const see=Math.abs(dx)<330&&Math.abs(dy)<80&&sees(e.x,e.y-34,P.x,P.y-28); e.a=(e.a||0)+dt; e.t-=dt; const go=v=>{ const nx=e.x+e.dir*v*D.spd*dt; if(ahead2(e,nx,true)){ e.x=nx; e.wk=(e.wk||0)+dt*v/9; return true; } return false; };
    if(!see&&e.st!=='wind'){ e.st='idle'; if(!go(30)&&!(e.tn>0)){ e.dir*=-1; e.tn=.3; } e.tn-=dt; e.turn=0; return; }
    if(dx*e.dir<0&&Math.abs(dx)>6){ e.turn=(e.turn||0)+dt; if(e.turn>.8){ e.dir*=-1; e.turn=0; e.t=Math.max(e.t,.35); } } else e.turn=0;
    if(e.st==='wind'){ if(e.t<=0){ e.st='on'; e.t=1.9/D.rate; const n=lv?2:1; for(let i=0;i<n;i++) spores.push({x:e.x+e.dir*24,y:e.y-27-i*9,vx:e.dir*(300-i*40),vy:0,g:0,t:2,bolt:true}); tone(760,.14,'sawtooth',.06,220); } return; }
    e.st='on'; if(Math.abs(dx)>96) go(50); if(e.t<=0&&!e.turn){ e.st='wind'; e.t=.5; tone(1250,.08,'square',.04); } },
  // Støvbolden svæver hen til dig og brister
  puf(e,dt,dx,dy){ e.a=(e.a||0)+dt; const d=Math.hypot(dx,dy-24); e.dir=dx<0?-1:1; if(e.st==='wind'){ if((e.c-=dt)<=0) damage(e,99,e.x,e.y-15); return; } if(d<56){ e.st='wind'; e.c=.55; tone(500,.4,'sine',.07,1200); return; }
    const see=d<330, tx=see?P.x:e.hx, ty=see?P.y-24:e.hy, v=54*D.spd, l=Math.hypot(tx-e.x,ty-e.y)||1, nx=e.x+(tx-e.x)/l*Math.min(v,l*3)*dt, ny=e.y+((ty-e.y)/l*Math.min(v,l*3)+Math.sin(e.a*3)*26)*dt; if(free(nx+Math.sign(nx-e.x)*14,e.y-14)) e.x=nx; if(free(e.x,ny)&&free(e.x,ny-28)) e.y=ny; }
};
function fall(e,dt){ if(e.st==='cling'||e.st==='climb'||e.st==='drop') { e.st='fall'; e.vy=60; e.vx=0; } gravity(e,dt); }
function burst(e){ for(let i=0;i<7;i++){ const a=i/7*6.283; spores.push({x:e.x+Math.cos(a)*10,y:e.y-15+Math.sin(a)*10,vx:Math.cos(a)*125,vy:Math.sin(a)*125-40,g:150,t:1.7}); } noise(.15,.1,1400); }
const stars=e=>{ if(e.stun>0) for(let i=0;i<3;i++){ const a=time*6+i*2.1; dot(ctx,'#ffe95a',e.x+Math.cos(a)*14,e.y-e.h-6+Math.sin(a)*4,1.8); } };
const drawF={
  bact(e,im){ const k=e.age>5?1+.12*Math.sin(time*22)*(e.age-5)/2:1, q=e.age>5?1+(e.age-5)*.09:1; draw(im(E.blob[(e.t*9|0)%8]),e.x,e.y,29,44,e.dir,q*k,q/k); stars(e); if(e.age>5) light(e.x,e.y-16,50,'#dcff9a',1,.3); },
  shroom(e,im){ const s=e.st==='shut'; draw(im(s?E.shut:E.mold[e.st==='open'&&e.t<.35&&!e.c?3:(time*4+e.seed|0)%3]),e.x,e.y,24,49,e.dir,1,s?1:1+.03*Math.sin(time*5+e.seed)); stars(e); if(e.st==='open') light(e.x,e.y-26,46,'#ff8ab4',.9,.2); },
  crab(e,im){ const f=im(E.phage[(e.t*(e.st==='run'?16:4)|0)%6]); if(e.st==='cling'||e.st==='drop'){ ctx.save(); ctx.translate(e.x+(e.st==='drop'?rnd(-1.5,1.5):0),e.y-e.h); ctx.scale(1,-1); put(ctx,f,-25,-53); ctx.restore(); light(e.x,e.y-e.h+30,46,'#b060ff',.9,.22); } else { draw(f,e.x,e.y,25,53,e.dir); light(e.x,e.y-34,40,'#ff5050',.8,.2); } stars(e); },
  guard(e,im){ const st=e.stun>0; draw(im(E.guard[(e.wk||0)*2%4|0]),e.x+(e.st==='wind'?rnd(-.7,.7):0),e.y,26,53,e.dir,1,st?.96:1); stars(e); light(e.x+e.dir*6,e.y-41,e.st==='wind'?60:34,st?'#4fd8ff':'#ff4f5f',1,e.st==='wind'?.4:.15); if(e.turn>.1) text('?',e.x,e.y-58,13,'#ffe95a','center'); },
  puf(e,im){ const k=e.st==='wind'?1.15+.12*Math.sin(time*40):1; draw(im(E.puf[(time*4+e.seed|0)%2]),e.x,e.y,20,36,e.dir,k,k); light(e.x,e.y-16,48,e.st==='wind'?'#ff8a3d':'#ffe8a0',.9,.2); }
};
/* ---------- det, der står i rummene ---------- */
function bench([bx,by]){ const x=bx*T, y=by*T; if(vis(x,y,80)){ rr(ctx,'#1a2038',x-24,y-28,48,28,3); rr(ctx,'#59678c',x-26,y-32,52,6,2); R(ctx,'#ffffffaa',x-26,y-32,52,1); put(ctx,I.gun[0],x-20,y-52,33,22); put(ctx,I.part,x+8,y-47,15,15); rr(ctx,'#ffc33a',x-14,y-21,28,12,2); text('VÆRKSTED',x,y-12,7,'#fff','center'); light(x,y-40,70,'#ffc33a',1,.25); if(M.near&&P.ground&&Math.abs(P.x-x)<40&&Math.abs(P.y-y)<9) text(`${pad.on||touch?'Pind op':'W'}: opgrader våben`,x,y-62,12,'#ffd86a','center'); } }
// skrumpemaskinen. x er midten, y er gulvet, slim går fra 0 til 1, og on er, om der er strøm
function machine(x,y,slim,on,zap){
  const p=.5+.5*Math.sin(time*3), rose='#ff5ae0';
  for(const d of [-1,1]){ rr(ctx,INK,x+d*64-7,y-312,14,312,2); grad(ctx,x+d*64-5,y-312,10,312,'#dbe5f1','#7486b0'); for(let i=0;i<5;i++) R(ctx,on&&((time*4+i)|0)%5<2?rose:'#3e4a66',x+d*64-2,y-280+i*56,4,14); }
  rr(ctx,INK,x-46,y-313,92,40,6); grad(ctx,x-44,y-312,88,37,'#f4f8ff','#8796b8'); R(ctx,'#ffc33a',x-44,y-284,88,4); text('SKRUMP',x,y-292,13,'#d62d6e','center',700);
  for(const [q,w] of [[-271,60],[-261,54],[-251,48]]){ rr(ctx,INK,x-w/2-1,y+q-1,w+2,9,4); rr(ctx,'#ffc33a',x-w/2,y+q,w,7,3); R(ctx,'#ffe9a0',x-w/2+4,y+q+1,w-8,1.4); }
  shape(ctx,INK,[[x-17,y-242],[x+17,y-242],[x+25,y-216],[x-25,y-216]]); shape(ctx,'#b6c4de',[[x-15,y-241],[x+15,y-241],[x+22,y-218],[x-22,y-218]]); rr(ctx,on?rose:'#4a3a5e',x-19,y-219,38,5,2);
  rr(ctx,INK,x-60,y-11,120,11,4); grad(ctx,x-58,y-10,116,10,'#b6c4de','#59678c'); rr(ctx,on?rose:'#4a3a5e',x-46,y-9,92,3,1.5);
  rr(ctx,INK,x+78,y-46,30,46,3); rr(ctx,'#dbe5f1',x+80,y-44,26,44,2); rr(ctx,'#10182c',x+83,y-40,20,13,2); for(let i=0;i<3;i++) dot(ctx,on?['#7dffb0',rose,'#4fd8ff'][i]:'#59678c',x+87+i*6,y-33.5,2);
  if(on){ light(x,y-214,70,rose,.8,.2+.15*p); light(x,y-8,80,rose,.8,.14+.1*p); }
  if(zap>0){ const a=Math.min(1,zap)*.75; ctx.globalAlpha=a; grad(ctx,x-22,y-214,44,205,'#ffffff','#ff5ae0'); ctx.globalAlpha=a*.4; grad(ctx,x-44,y-214,88,205,'#ff9af0','#ff5ae0'); ctx.globalAlpha=1; light(x,y-90,240,rose,1,.5); }
  if(slim>0){ const n=seeded(77); for(let i=0;i<46;i++){ const s=n(), side=i%3-1, X=x+(i<34?side*(side?62:18)+(n()-.5)*30:(n()-.5)*130), Y=side||i>=34?y-n()*(i<34?300:16):y-300+n()*84, r=(7+n()*10)*slim*(1+.07*Math.sin(time*2.4+i)); dot(ctx,'#200a18',X,Y,r+1.4); dot(ctx,i%4?'#a02a68':'#3f8f3a',X,Y,r); dot(ctx,i%4?'#e0569a':'#8fe05a',X-r*.2,Y-r*.25,r*.6); dot(ctx,'#ffffff66',X-r*.35,Y-r*.42,r*.16); } }
}
// skærmen i det første rum viser målet, før man går i gang
function monitor(x,y){ if(!vis(x,y,120)) return; rr(ctx,INK,x-66,y-2,132,92,5); rr(ctx,'#3e4a66',x-64,y,128,88,4); rr(ctx,'#0c1a30',x-60,y+4,120,66,2); ctx.save(); ctx.translate(x-22,y+68); ctx.scale(.2,.2); machine(0,0,1,false,0); ctx.restore();
  text('2. SAL',x+30,y+21,10,'#8fe8ff','center'); text('STRØM: 0 %',x+30,y+37,8,'#ff8a98','center'); shape(ctx,'#ffd23a',[[x+30,y+45],[x+38,y+55],[x+22,y+55]]); R(ctx,'#ffd23a',x+27,y+55,6,8); for(let i=0;i<11;i++) R(ctx,'#ffffff0a',x-60,y+4+i*6,120,2); if(time*2%2<1) dot(ctx,'#ff4f5f',x-53,y+11,2.4); text('SKRUMPEMASKINEN',x,y+82,10,'#ffd86a','center'); light(x,y+36,110,'#4fa8ff',.9,.12); }
const PAINT=[[82.4,50.5,'STUEN'],[88,65.5,'KÆLDER 1'],[88,84,'KÆLDER 2'],[109,84,'KÆLDER 2'],[109,51.4,'STUEN'],[109,66,'KÆLDER 1'],[88,30.5,'1. SAL'],[110,31,'1. SAL'],[88.4,13,'2. SAL']];
function scene(){
  L.work.forEach(bench); if(L.m) return L.m.scene();
  ctx.globalAlpha=.3; for(const [c,r,t] of PAINT) if(vis(c*T,r*T,160)) text(t,c*T,r*T,24,'#8fb0e0','center',700);
  for(const [r,n] of [[20,'2'],[38,'1'],[56,'0'],[74,'-1'],[92,'-2']]) if(vis(100*T,(r-4)*T,160)) text(n,100*T,(r-3)*T,46,'#8fb0e0','center',700); ctx.globalAlpha=1;
  { const x=64.2*T, y=69*T; if(vis(x,y,120)){ rr(ctx,'#10162e',x-6,y-30,104,44,4); rr(ctx,'#e8edf5',x-4,y-28,100,40,3); text('OPSKRIFT',x+46,y-17,10,'#cfe0ff','center'); ORDER3.forEach((n,i)=>{ const X=x+12+i*32; dot(ctx,INK,X,y+2,7.5); dot(ctx,CUL[n],X,y+2,6); dot(ctx,'#ffffffaa',X-2,y,1.6); text(i+1,X,y+5.5,9,'#fff','center'); if(i<2) shape(ctx,'#59678c',[[X+13,y],[X+20,y+3],[X+13,y+6]]); }); light(x+46,y-8,80,'#ffffff',.8,.05); } }
  monitor(13.4*T,45.6*T);
  if(vis(MX,14*T,280)){ machine(MX,MY,1-M.free,flags.has('strøm'),M.zap); if(M.pad&&!M.zap) text(`${pad.on||touch?'Pind op':'W'}: tænd skrumpemaskinen`,MX,MY-72,13,'#ffd86a','center'); }
  // ledninger fra generatorerne lyser, når de kører
  for(const w of switches) if(w.grp==='gen'&&vis(w.x,w.y,200)){ ctx.strokeStyle=w.on?'#ffe95a':'#2c3655'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(w.x,w.y-16); ctx.lineTo(w.x,78*T); ctx.stroke(); }
  for(const w of switches) if(w.grp==='top'&&vis(66*T,14*T,300)){ const i=['l1','l2','l3'].indexOf(w.id); dot(ctx,'#10162e',(66.1)*T,(16.8+i)*T,5); dot(ctx,w.on?'#7dffb0':'#6a2030',66.1*T,(16.8+i)*T,3.8); }
}
function gunArt(rc){                 // våbnet i hånden skifter form, og hver opgradering giver en guldring
  const m=up('w'+sel), y=GUNY; ctx.save(); ctx.translate(-rc,0);
  if(sel===3){ rr(ctx,INK,15,y-6.4,8,12.8,2); rr(ctx,'#ffc33a',16,y-5.4,6,10.8,1.5); for(const d of [-4,0,4]){ rr(ctx,INK,21,y+d-1.8,14,3.6,1.6); rr(ctx,'#cdeaf3',21.5,y+d-1.1,12.6,2.2,1); } }
  else if(sel===2){ rr(ctx,INK,12,y-6.6,20,13.2,5); rr(ctx,'#61708f',13,y-5.6,18,11.2,4); R(ctx,'#d2deec',15,y-4.6,14,1.4); dot(ctx,'#7dff8c',32,y,4.2); }
  else if(sel===1){ rr(ctx,INK,13,y-4.6,15,9.2,2); for(const x of [15,19,23]) rr(ctx,'#4fd8ff',x,y-5,2.2,10,1); for(const d of [-1,1]){ R(ctx,'#93a4bf',27,y+d*3-.7,8,1.4); dot(ctx,'#ffc33a',35.5,y+d*3,1.7); } if(time*20%3<1) R(ctx,'#e8fdff',35,y-2.4,1,4.8); }
  for(let i=0;i<m;i++) rr(ctx,'#ffd23a',5.5+i*2.8,y-3.4,1.5,6.8,.7); ctx.restore();
}
/* ---------- HUD og kort ---------- */
function hud(){
  const g=step(), y=touch&&!pad.on?78:22; if(bossState!=='fight') text(g[1],VW/2,y,12,'#e9f1ff','center'); let x=VW-26; for(const k of Object.keys(L.keys).reverse()) if(flags.has(k)){ const q=22/Math.max(I[k].lw,I[k].lh); put(ctx,I[k],x-6,54,I[k].lw*q,I[k].lh*q); x-=28; }
}
function toggle(){ M.open=!M.open; if(M.open){ mapIm=picture2(); for(const k in input) input[k]=0; held.clear(); tone(600,.06,'sine',.05,800); } }
function picture2(all){              // kortet tegnes ud fra banens rigtige felter
  const k=6, c=canvas(COLS*k,ROWS*k), g=c.getContext('2d'); const seen=(a,b)=>all||M.seen.has((a/4|0)+(b/4|0)*60);
  for(let r=0;r<ROWS;r++) for(let q=0;q<COLS;q++){ if(!seen(q,r)) continue; const t=at(q,r), v=t===1?[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(q+a,r+b)!==1&&q+a>=0&&r+b>=0)?'#8fa6d0':null:t===3?'#4fbf3c':t===10?'#ffc33a':t===2?'#8fa6d0':t===6?doors.find(d=>d.c===q&&r>=d.a&&r<=d.b)?.col||'#ffc33a':t===12?'#c8d4e6':'#26335e'; if(!v) continue; g.fillStyle=t===10||t===2?'#26335e':v; g.fillRect(q*k,r*k,k,k); if(t===2){ g.fillStyle=v; g.fillRect(q*k,r*k,k,2); } if(t===10){ g.fillStyle=v; g.fillRect(q*k+1,r*k,1,k); g.fillRect(q*k+4,r*k,1,k); g.fillRect(q*k+1,r*k+2,4,1); } }
  return c;
}
function overlay(){
  if(!M.open) return; const k=Math.min((VW-40)/COLS,(VH-86)/ROWS), w=COLS*k, h=ROWS*k, x0=(VW-w)/2, y0=44; ctx.globalAlpha=.93; R(ctx,'#070a18',0,0,VW,VH); ctx.globalAlpha=1;
  text(L.name.toUpperCase(),VW/2,24,18,'#ffd86a','center',700); ctx.drawImage(mapIm,x0,y0,w,h); const to=(c,r)=>[x0+c*k,y0+r*k];
  L.areas.forEach((a,i)=>{ if(!flags.has('sted'+i)) return; const lift=own()&&i===1, [x,y]=to((a[2]+a[4])/2,lift?7:a[3]+2.6); text(a[0],x,y,lift?8:10,i===cur?'#ffd86a':'#cfe0ff','center'); });
  for(const c of checks) if(c.on){ const [x,y]=to(c.x/T,c.y/T-1); dot(ctx,'#7dffb0',x,y,1.8); }
  const g=step(), [tx,ty]=to(...L.points[g[0]]), q=5+2*Math.sin(performance.now()/180); ctx.strokeStyle='#ffd23a'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(tx,ty,q,0,6.284); ctx.stroke(); dot(ctx,'#ffd23a',tx,ty,2);
  const [px,py]=to(P.x/T,P.y/T-1); dot(ctx,'#0a0c1c',px,py,4.4); dot(ctx,'#ff5f97',px,py,3.2); text(g[1],VW/2,VH-24,13,'#fff','center'); text(`lyserød: dig   gul ring: dit mål   ${touch&&!pad.on?'kort-knappen':label('map')} lukker`,VW/2,VH-9,10,'#9fb0d8','center');
}
Object.assign(M,{size:()=>M.zap>1?Math.max(.06,1-(M.zap-1)/1.5):1,gone:{},gulp:()=>false,choke(){},spring(){},near2:ahead2,gravity,stars});
return Object.assign(M,{build,reset,update,take,amb,foe,fall,burst,draw:drawF,scene,hud,overlay,toggle,gunArt,sync,picture:picture2,areaAt,step});
})();

'use strict';
/* ================= HOVEDBANE 2: TARMEN =================
   Man følger madens vej: spiserør, mavesæk, tolvfingertarm, tre slyng af tyndtarmen, blindtarm, og op gennem tyktarmen.
   Banen er én lang vej, der folder sig, modsat Laboratoriet, der er et hus om en skakt. Den bruger LAB til kort, opgaver og værksted.
   Her ligger også banens fire monstre, dronningeormen, bølgerne (peristaltik), gassen, mavesyrens tidevand og vævets udseende. */
window.GUT=(()=>{
const AREAS=[                       // [navn, sted, x0, y0, x1, y1, lys, tekst]
  ['Mavesækken','Øverst',2,2,66,40,[196,150,120],'Syren stiger og falder'],
  ['Galdeblæren','Over tolvfingertarmen',68,3,101,25,[140,176,104],'En galdesten har lukket den'],
  ['Tolvfingertarmen','Efter mavesækken',66,25,198,40,[196,146,136],'Her bliver maden skilt ad'],
  ['Bugspytkirtlen','Over tolvfingertarmen',102,3,198,25,[204,170,122],'Fabrikken, der laver enzymer'],
  ['Tyndtarmen','Første slyng',43,54,198,71,[206,142,150],'Bølgerne skubber dig frem'],
  ['Modstrømmen','Andet slyng',43,71,198,85,[178,136,176],'Nu går bølgerne imod dig'],
  ['Ormereden','Tredje slyng',43,85,198,106,[132,100,126],'De bor i væggene'],
  ['Blindtarmen','Nederst',2,92,43,118,[204,106,98],'Betændt og fuld af gode bakterier'],
  ['Tyktarmen','Op ad venstre side',2,42,36,92,[176,132,116],'Gassen løfter dig'],
  ['Tyktarmens sving','Tværs over maven',36,36,182,53,[170,124,132],'Dronningen er tæt på']];
const GOALS=[['pumper','Stop de tre syrepumper i mavesækken'],['enz1','Find amylase. Det opløser brød'],['dør:mad1','Brug amylasen på brødproppen'],['enz2','Klatr op i bugspytkirtlen, og find protease'],['dør:mad2','Brug proteasen på kødproppen'],['enz3','Find lipase i bugspytkirtlens øverste gang'],['galde','Åbn galdeblærens fire haner'],['dør:mad3','Opløs fedtproppen med galde og lipase'],['slyng1','Følg bølgerne gennem tyndtarmen'],['dør:gær','Hop på gæren, og giv strøm til lukkemusklen'],['klap','Ryd Ormereden, så klappen til blindtarmen åbner'],['flora','Find de gode bakterier i blindtarmens spids'],['oppe','Slimet stiger! Lad gassen løfte dig op'],['','Find Dronningeormen for enden af tyktarmen']];
const POINTS={pumper:[33,24],enz1:[80,30],'dør:mad1':[95,35],enz2:[190,22],'dør:mad2':[118,35],enz3:[113,12],galde:[84,14],'dør:mad3':[131,35],slyng1:[47,64],'dør:gær':[126,80],klap:[66,100],flora:[31,113],oppe:[30,56],'':[158,47]};
const KEYS={enz1:{c:'#ffd23a',h:'AMYLASE',s:'Et enzym, der opløser brød'},enz2:{c:'#ff6a7a',h:'PROTEASE',s:'Et enzym, der opløser kød'},enz3:{c:'#8fe8ff',h:'LIPASE',s:'Et enzym, der opløser fedt, men kun sammen med galde'},flora:{c:'#7dffb0',h:'GODE BAKTERIER',s:'Tarmen vågner. Slimet stiger. OP!'}};
[['enz1','#8a5a08','#ffd23a','#fff0a0'],['enz2','#8a1830','#ff6a7a','#ffd0d6'],['enz3','#1a5a80','#8fe8ff','#eafcff']].forEach(([k,a,b,c])=>{ I[k]=spr(24,32,s=>{ s.cap(12,12,12,25,7,7,C.glass).cap(12,16,12,25,5.8,5.8,[a,b,c]).rect(6,3,12,5,'#59678c').rect(6,3,12,1.4,'#b4c1d8').ell(9.6,18,1.6,1.6,[c]).ell(14,23,2.2,2.2,[c]).rect(7.4,12,1.2,13,'#fff'); }); });
I.flora=spr(32,28,s=>{ s.ell(16,14,14,12,['#1a5a40','#2a8a5a','#6fd8a0']); for(const [x,y,c] of [[10,10,0],[20,9,1],[15,17,2],[23,17,0],[8,17,1]]) s.cap(x-3,y,x+3,y+1.4,2.4,2.4,[['#a83a6a','#ff8ab4','#ffe0ec'],['#a87a10','#ffd23a','#fff4c0'],['#2a6ab8','#8fd0ff','#eaf8ff']][c],INK); });

/* ---------- monstrenes billeder ---------- */
const PINK=['#7a1f3c','#c04468','#f08a9c','#ffd8d4'], WORM=['#7c5a3c','#c09a68','#ecd4a0','#fff8dc'];
const seg=[0,1].map(k=>spr(30,26,s=>s.ell(15,13,13.4,11.4,k?['#8a3a5c','#d0688c','#f8b0c0','#fff0ee']:WORM,INK)));
const orm=[0,1].map(o=>spr(38,34,s=>{ s.ell(19,18,14,14,WORM,INK); if(o){ s.ell(20,12,10,9,['#3a0c1c','#6a1830']); for(const [x,d] of [[12,1],[17,1],[23,1],[28,1]]) s.poly([[x-2.4,5],[x+2.4,5],[x,11]],'#fff'); for(const x of [14,20,26]) s.poly([[x-2.4,20],[x+2.4,20],[x,14]],'#fff'); } else { s.rect(12,11,16,2,'#6a4428'); s.ell(14,18,3,3.4,['#fff'],INK).ell(24,18,3,3.4,['#fff'],INK).rect(14,18,2.4,2.4,'#200a18').rect(24,18,2.4,2.4,'#200a18'); } }));
const spir=[0,1,2,3].map(i=>spr(56,30,s=>{ const G=['#1c3f8a','#3a78d8','#7fc0ff','#e4f6ff']; for(let k=0;k<11;k++) s.cap(8+k*3.6,15+Math.sin(k*.95+i*1.57)*6,11.6+k*3.6,15+Math.sin((k+1)*.95+i*1.57)*6,4.4,4.4,G); s.ell(47,15+Math.sin(10.4+i*1.57)*4,6,6,G,INK).ell(49,14+Math.sin(10.4+i*1.57)*4,2.4,2.8,['#fff'],INK).rect(49.4,14+Math.sin(10.4+i*1.57)*4,2,2,'#200a18'); for(const d of [-1,0,1]) s.cap(8,15+Math.sin(i*1.57)*6,1,15+d*5+Math.sin(i*1.57+d)*3,.9,.5,['#7fc0ff']); }));
const gaer=[0,1].map(b=>spr(48,50,s=>{ const Y=['#a86c1c','#e0a83c','#ffd97a','#fff6d0'], q=b?1.16:1; s.ell(24,49-17*q,17*q,16.6*q,Y,INK).ell(37,49-28*q,6.4*q,6*q,Y,INK); for(const [x,y] of [[14,40],[32,42],[24,45]]) s.ell(x,y,2,1.5,['#a86c1c']); const e=49-20*q; s.ell(18,e,3,b?1.6:3.4,['#fff'],INK).ell(28,e,3,b?1.6:3.4,['#fff'],INK).rect(18,e-.4,2,2,'#200a18').rect(28,e-.4,2,2,'#200a18').ell(23,e+7,b?4:2.4,b?3.4:1.4,['#6a2a18']); }));
const aede=[0,1,2].map(m=>spr(68,60,s=>{ const V=['#3c2a78','#6a50c0','#a890f0','#ece4ff']; s.ell(34,35,m===2?29:26,m===2?21:23.4,V,INK); for(const [x,y,q] of [[14,48,7],[26,53,7],[41,53,7],[54,48,7]]) s.ell(x,y,q,6,V,INK); s.ell(22,40,7,6,['#5a2a90','#8a4ad0','#c090ff']); if(m===1) s.ell(47,35,14,16,['#1a0828','#3a1450'],'#ffb0e0').ell(46,42,8,5,['#d64f9c','#ff8ac8']); else if(m===2) s.rect(38,38,19,2.6,'#1a0828').ell(36,45,9,5,V); else s.rect(40,40,14,2,'#1a0828'); for(const x of [36,48]) s.ell(x,m===1?15:24,4.6,5.2,['#fff'],INK).ell(x+1.4,m===1?15.6:24.6,1.8,2.4,['#200a18']); }));
const dron=[0,1].map(o=>hiRes(()=>spr(96,84,s=>{ const W=['#6a1f3c','#b04468','#f090a4','#ffe4dc']; s.ell(48,46,36,33,W,'#2a0818'); s.ell(48,30,27,20,o?['#28040f','#5a0f26']:W,o?'#ffb0a0':undefined); if(o){ for(let i=0;i<9;i++){ const a=Math.PI*(1+i/8), x=48+Math.cos(a)*25, y=30+Math.sin(a)*18; s.poly([[x-3.4,y-1],[x+3.4,y+1],[lerp(x,48,.42),lerp(y,30,.42)]],'#fff8e0'); } for(let i=0;i<7;i++){ const a=Math.PI*(i+.5)/7, x=48+Math.cos(a)*24, y=32+Math.sin(a)*17; s.poly([[x-3.4,y+1],[x+3.4,y-1],[lerp(x,48,.4),lerp(y,31,.4)]],'#ffeec0'); } } else s.rect(28,30,40,3,'#3a0818');
  for(const x of [26,70]) s.ell(x,54,7.6,8.4,['#fff6c0','#ffd23a'],INK).ell(x+(x<48?2:-2),55,2.4,5.4,['#28040f']); s.poly([[30,20],[36,2],[43,14],[48,-1],[53,14],[60,2],[66,20]],'#ffc33a').rect(31,17,34,4,'#ffe88a').ell(48,12,3,3,['#ff4f8c']); return s; })));

/* ---------- banen ---------- */
const M={ebb:1,calm:false,h:[0,0,0,0]}, winds=[], spots=[], TIDE=11;
const wind=(x0,y0,x1,y1,vx,vy,o={})=>winds.push({x0:x0*T,y0:y0*T,x1:(x1+1)*T,y1:(y1+1)*T,vx,vy,per:3.4,on:1.7,ph:0,...o});
const wave1=w=>w.on>=w.per?1:(k=>k<w.on?Math.min(1,k*5,(w.on-k)*5):0)(((time+w.ph)%w.per+w.per)%w.per);
const plug=(id,c,a,b,key,text,o)=>door(id,c,a,b,{key,text,col:o.col,food:o.food});
const life=(c,r)=>item('life',c,r);
function build(){
  winds.length=spots.length=0; const say=(c,r,a,b)=>sign(c,r,a,b);
  /* 1. MAVESÆKKEN: tre syrepumper, mens syren stiger og falder */
  carve(6,3,14,18); fill(6,8,9,8,1); one(11,12,14); one(6,15,9); say(9.6,5,'SPISERØRET','ned til maven');
  carve(3,19,63,38); fill(3,19,3,21,1); fill(48,19,63,19,1); fill(56,20,63,20,1); fill(3,36,63,38,3); fill(3,30,16,38,1); row(9,28,4); say(12.4,26,'MAVESYRE','den stiger og falder'); check(6,30);
  fill(24,31,28,38,1); fill(38,29,42,38,1); fill(53,31,57,38,1); fill(60,30,63,38,1); one(19,26,22); one(30,25,34); one(45,24,49); one(30,21,33); item('gold',31,19);
  for(const c of [18,31,46]) movers.push({x:c*T,y:36*T-3,dx:0,dy:-6.2*T,sea:-6.2*T,per:TIDE,w:c===18?84:76,food:c%3});
  pump('pu1',20,32.5); pump('pu2',36,20.6); pump('pu3',48,32.5); arc(18,24,5,1); arc(44,22,6,1); enemy('spir',26,27); enemy('spir',47,28); enemy('gaer',40,29); enemy('aede',55,31);
  carve(5,33,13,35); fill(14,33,16,35,12); item('part',7,34); row(9,34,3); prop('pille',55,31);
  door('pyl',64,26,29,{text:'Lukkemusklen åbner, når pumperne er stoppet',col:'#ff9a5a'}); carve(65,26,67,29);
  /* 2. TOLVFINGERTARMEN: tre propper af mad, og hver skal opløses med sit eget enzym */
  carve(68,26,95,37); check(70,38); prop('villi',72,38); prop('villi',90,38); prop('majs',86,38); say(68.6,33.4,'TRE PROPPER','brød, kød og fedt');
  one(77,32,81); one(83,35,86); item('enz1',79,30); enemy('gaer',75,38); enemy('orm',84,38); row(71,36,3); enemy('spir',92,31);
  fill(96,26,97,31,1); fill(97,32,97,37,0); plug('mad1',96,32,37,'enz1','Brødprop: find amylase',{col:'#ffd23a',food:1});
  carve(98,26,116,37); prop('villi',101,38); enemy('aede',108,38); ladder(113,24,37); say(104.6,33.4,'BUGSPYTKIRTLEN','klatr op'); fill(117,26,118,31,1); carve(118,32,118,37); plug('mad2',117,32,37,'enz2','Kødprop: find protease',{col:'#ff6a7a',food:2});
  carve(119,26,129,37); check(122,38); item('coffee',125,36); prop('polyp',126,38); fill(130,26,131,31,1); carve(131,32,131,37); plug('mad3',130,32,37,'emul','Fedtprop: kræver både galde og lipase',{col:'#8fe8ff',food:3}); Object.defineProperty(doors[doors.length-1],'text',{get:()=>!flags.has('enz3')?flags.has('galde')?'Du mangler lipase. Den er øverst i bugspytkirtlen':'Du mangler både galde og lipase':'Du mangler galde. Åbn hanerne i galdeblæren'});
  carve(132,27,187,37); say(133,33.4,'ORMEYNGEL','væk, når gulvet ryster'); enemy('orm',139,38); fill(144,37,147,37,1); row(144,35,4); enemy('orm',152,38); fill(157,38,163,39,3); one(159,36,161); arc(157,34,7,1.4); enemy('spir',160,30); enemy('gaer',168,38); one(170,32,174); item('gold',173,30); enemy('aede',178,38); prop('villi',148,38); prop('villi',175,38); prop('aert',165,38); check(185,38);
  carve(188,27,194,66); one(188,43,190); one(192,49,194); one(188,55,190); one(192,61,194); for(const [c,r] of [[189,41],[193,47],[189,53],[193,59]]) item('dish',c,r); enemy('spir',191,46);
  /* 3. GALDEBLÆREN: fire haner, hvor hver også vender naboen */
  carve(70,5,99,23); fill(70,5,72,8,1); fill(97,5,99,8,1); fill(70,5,71,11,1); fill(98,5,99,11,1); ladder(88,24,37); check(92,24); say(82.6,33.4,'GALDEBLÆREN','klatr op'); say(89.6,19.4,'FIRE HANER','hver vender også naboen');
  [[74,18],[80,14],[87,13],[95,12]].forEach(([c,r],i)=>sw('hane'+i,c,r,{hane:i,col:'#6a5a20',do(w){ w.on=false; if(w.lock>time||flags.has('galde')) return; w.lock=time+.45; turn(i); }}));
  one(78,22,81); one(83,19,87); one(90,17,94); enemy('gaer',83,24); enemy('spir',79,10); fill(70,20,77,23,1); fill(72,18,74,19,0); fill(76,12,77,19,1); fill(72,12,75,19,0); fill(76,16,77,19,12); fill(72,20,75,20,1); say(77.4,8.6,'GALDESTEN','spræng den'); row(73,14,3); item('gold',73,17); prop('sten',85,24); prop('sten',94,24);
  /* 4. BUGSPYTKIRTLEN: en rundtur, ud ad nederste gang og hjem ad øverste */
  carve(104,16,194,23); say(107,19.4,'KIRTLEN','enzymerne laves her'); L.work[1]=[109.4,24]; enemy('orm',122,24); fill(127,22,129,23,1); enemy('spir',133,18); row(126,20,4); fill(134,24,139,25,3); one(136,21,137); arc(134,20,6,1);
  item('w1',146,22); say(141.4,19.4,'ELEKTRODEN','lyn, der springer'); enemy('gaer',153,24); enemy('aede',160,24); fill(165,22,166,23,1); enemy('orm',171,24); fill(176,24,182,25,3); one(178,21,180); enemy('spir',179,17); check(186,24); item('enz2',190,22); prop('polyp',141,24); prop('polyp',156,24); prop('polyp',184,24);
  carve(104,6,194,13); ladder(193,14,23); fill(183,14,187,15,3); one(184,11,186); enemy('aede',176,14); fill(166,12,168,13,1); enemy('orm',160,14); fill(148,14,156,15,3); one(150,11,151); one(154,10,155); arc(148,10,9,1.2); enemy('spir',152,8); enemy('gaer',142,14); fill(133,13,136,13,1); enemy('aede',128,14); enemy('orm',118,14); item('enz3',113,12); prop('polyp',105,14); say(116.4,8.6,'LIPASE','opløser fedt'); row(134,11,3); row(166,10,3); prop('polyp',171,14); prop('polyp',138,14); prop('polyp',122,14); carve(110,14,112,15); check(115,14);
  item('atp',145,8); one(143,10,147);
  /* 5. TYNDTARMEN, første slyng: bølgerne skubber mod venstre */
  carve(44,57,187,66); check(185,67); say(178,62.4,'PERISTALTIK','bølgen skubber dig'); wind(110,57,180,66,-150,0); row(176,65,3); enemy('orm',172,67); fill(160,67,168,69,3); arc(160,62,9,1.2); one(163,65,165); enemy('spir',156,61); fill(150,65,152,66,1); enemy('gaer',146,67); one(138,60,143); item('gold',140,58); fill(128,67,137,69,3); mover(128,65,7,0,5,64); arc(129,62,8,1); enemy('aede',121,67); fill(114,65,116,66,1); for(const c of [182,170,154,124,112]) prop('villi',c,67);
  check(110,67); item('coffee',111,65); arena(84,108,56,[[['orm',92,67],['orm',100,67],['spir',96,60]],[['aede',89,67],['gaer',103,67],['gaer',97,67]],[['aede',90,67],['aede',103,67],['spir',93,60],['spir',100,60]]],['coffee','part'],67); one(93,63,99);
  fill(74,67,81,69,9); fill(74,68,81,69,3); arc(74,64,8,.8); enemy('spir',78,60); enemy('orm',66,67); fill(60,65,62,66,1); enemy('gaer',56,67); row(60,63,3); for(const c of [70,56]) prop('villi',c,67); prop('aert',64,67); check(53,67);
  // hemmeligt rum: hen over skakten med broer
  carve(44,67,50,82); carve(36,60,43,63); fill(44,57,44,59,1); drain(36,57,51,72); item('chest',38,63); row(40,62,3); say(52,62.4,'DRÆNFELT','byg en bro');
  /* 6. MODSTRØMMEN: bølgerne går imod dig. Søg læ bag folderne */
  carve(51,73,187,82); check(47,83); say(51.6,78.4,'MODSTRØM','søg læ bag folderne'); wind(56,73,110,82,-265,0,{per:3.6,on:1.5,hard:true}); for(const c of [60,69,78,87,96,105]){ fill(c,81,c+1,82,1); item('dish',c-1.5,81); } fill(72,83,75,85,3); fill(90,83,93,85,3); enemy('orm',65,83); enemy('spir',82,77); enemy('orm',101,83); enemy('gaer',84,83);
  check(112,83); say(113,78.4,'GÆRCELLE','hop på den'); enemy('gaer',121,83); one(116,76,119); drain(114,73,125,83); sw('kgær',117.5,74.6,{pulse:true,opens:'gær',do(w){ openDoor('gær'); }}); fill(126,73,126,78,1); door('gær',126,79,82,{text:'Uden strøm. Kontakten sidder deroppe',col:'#4fd8ff'});
  carve(127,73,127,82); fill(132,83,148,85,3); for(const c of [133,139,144]) fill(c,82,c+2,82,9); arc(132,79,17,1.2); enemy('spir',137,77); enemy('spir',146,76); one(139,77,142); item('gold',140,75); check(151,83); item('shield',154,81);
  enemy('aede',160,83); enemy('orm',168,83); fill(172,81,174,82,1); enemy('gaer',180,83); row(172,79,3); prop('villi',156,83); prop('villi',164,83); prop('majs',176,83); prop('villi',183,83); carve(188,73,194,101); one(188,88,190); one(192,94,194); item('dish',189,86); item('dish',193,92);
  /* 7. ORMEREDEN: mørkt, og ormene bor tæt */
  carve(44,92,187,102); check(184,103); say(176,98.4,'ORMEREDEN','der er mange'); enemy('orm',172,103); enemy('orm',164,103); fill(154,103,160,105,3); one(156,101,158); enemy('spir',150,96); enemy('orm',146,103); fill(138,101,140,102,1); row(138,99,3); fill(128,92,129,102,12); say(130.4,94,'FORSTENET','spræng dig igennem'); enemy('orm',122,103); enemy('aede',116,103); one(119,98,123); fill(108,103,113,105,3); mover(107,101,5,0,4,64);
  carve(94,86,104,90); carve(100,91,104,91); drain(98,86,106,102); fill(94,89,98,90,1); life(95,88); row(96,87,3); say(105.4,98.4,'DRÆNFELT','byg broer op'); enemy('orm',94,103); check(88,103); prop('sten',180,103); prop('sten',134,103);
  arena(54,84,91,[[['orm',62,103],['orm',69,103],['orm',76,103]],[['orm',60,103],['aede',78,103],['spir',69,97]],[['orm',64,103],['orm',74,103],['aede',60,103],['spir',66,96],['spir',75,96]]],['coffee','shield'],103); one(66,99,72);
  door('klap',43,98,102,{text:'Klappen åbner, når reden er ryddet',col:'#ff8ac8'}); fill(43,92,43,97,1);
  /* 8. BLINDTARMEN: hent de gode bakterier i spidsen */
  carve(4,94,42,102); check(38,103); L.work[2]=[33.4,103]; enemy('gaer',24,103); enemy('orm',18,103); prop('villi',26,103); say(12,98.4,'BLINDTARMEN','kravl ned'); ladder(8,103,114); carve(6,106,12,114); fill(8,106,8,114,10); carve(13,109,34,114); enemy('orm',17,115); fill(21,115,25,116,3); enemy('aede',28,115); item('flora',32,113); arc(20,112,7,1); item('gold',11,108); one(10,110,12);
  /* 9. TYKTARMEN: slimet stiger, og gassen løfter dig fra hylde til hylde */
  fill(14,92,34,93,1); fill(14,92,34,93,6); doors.push({id:'bund',c:-9,a:0,b:0}); carve(14,44,34,91); fill(14,84,25,85,1); fill(24,76,34,77,1); fill(14,68,25,69,1); fill(24,60,34,61,1); fill(14,52,22,53,1);
  const gas=(a,b,c,d)=>wind(a,b,c,d,0,-235,{per:1,on:2,gas:true,flag:'flora'}); gas(28,79,33,102); gas(15,71,21,83); gas(28,63,33,75); gas(15,55,21,67); gas(26,46,32,59); for(const [c,r] of [[30,88],[18,80],[30,72],[18,64],[29,54]]) for(const q of [0,2,4]) item('dish',c,r-q);
  enemy('spir',20,74); enemy('gaer',18,60+8); enemy('spir',26,56); item('gold',15,51); enemy('gaer',17,52);
  flood('up',14,34,100,53,50,14,34,92); Object.assign(floods[floods.length-1],{flag:'flora',off:'oppe'}); carve(35,44,36,50); check(39,51);
  carve(37,43,143,50); say(41,46.4,'TYKTARMEN','sidste stræk'); for(const c of [50,66,82,98,114,130]){ fill(c,43,c+1,45,1); fill(c,49,c+1,50,1); } enemy('aede',46,51); enemy('orm',57,51); fill(59,51,64,52,3); one(61,47,62); enemy('spir',74,47); enemy('gaer',72,51); fill(76,51,80,52,3); arc(76,48,5,.8); wind(83,43,97,50,-250,0,{per:3.4,on:1.4,hard:true}); fill(90,49,91,50,1); enemy('orm',87,51); enemy('orm',94,51); check(100,51); item('coffee',102,49);
  enemy('aede',107,51); enemy('spir',110,46); fill(117,51,127,53,3); fill(118,50,119,50,9); fill(121,49,123,49,9); fill(125,50,126,50,9); enemy('spir',122,45); arc(117,47,11,1); enemy('gaer',134,51); prop('villi',53,51); prop('sten',70,51); prop('villi',104,51); prop('aert',136,51); row(133,47,3); one(133,48,135); check(140,51); item('atp',142,49); say(137,46.4,'DRONNINGEN','hun kommer nedefra');
  /* 10. DRONNINGEN */
  carve(144,46,145,50); carve(146,39,170,50); one(149,47,152); one(164,47,167); item('coffee',158,49); item('shield',150,45); item('adr',166,45); carve(171,46,178,50); fill(171,46,171,50,6); prop('exit',175,51);
  // lysende kirtler i lofterne
  for(let c=5;c<COLS-3;c+=6) for(let r=4;r<ROWS-4;r++) if(at(c,r)===0&&at(c,r-1)===1&&!at(c,r+1)&&!at(c,r+2)&&!at(c,r+3)) spots.push([c*T+12,r*T]);
}
function pump(id,c,r){ sw(id,c,r,{grp:'pumpe',col:'#c8f04a',do(w){ const n=switches.filter(q=>q.grp==='pumpe'&&q.on).length; flags.add('p-'+id); popup(w.x,w.y-24,n+' af 3 pumper stoppet','#dcff5a'); if(n===3) setFlag('pumper'); }}); }
const drip=()=>switches.filter(w=>w.hane!==undefined);
function paintH(){ for(const w of drip()){ w.lit=!!M.h[w.hane]; w.col=w.lit?'#b8ff4a':'#6a5a20'; if(flags.has('galde')) w.on=true; } }
function turn(i){ for(const k of [i-1,i,i+1]) if(k>=0&&k<4) M.h[k]^=1; paintH(); const n=M.h.reduce((a,b)=>a+b); popup(P.x,P.y-66,n+' af 4 haner er åbne','#c8f04a'); tone(260+n*90,.12,'triangle',.1,330+n*90); if(n===4) setFlag('galde'); }
Object.assign(EFFECT,{
  pumper(q){ openDoor('pyl',q); if(!q){ banner={t:4.5,h:'PUMPERNE ER STOPPET',s:'Syren falder, og vejen ud af maven er åben',c:'#dcff5a'}; shake=8; tone(300,1.2,'sine',.12,60); noise(.5,.18,600); } },
  galde(q){ M.h=[1,1,1,1]; paintH(); emul(); if(!q){ banner={t:4.5,h:'GALDEN LØBER',s:'Nu kan lipasen få fat i fedtet',c:'#b8ff4a'}; shake=7; noise(.6,.18,700); [0,5,9].forEach((n,k)=>tone(260*2**(n/12),.3,'triangle',.12,0,k*.1)); } },
  enz3(){ emul(); },
  flora(q){ fill(14,92,34,93,0); if(!q){ shake=12; noise(.6,.2,400); tone(60,1.6,'sawtooth',.14,180); } },
  oppe(q){ for(const f of floods) if(f.flag==='flora'){ f.on=false; f.pos=f.from; } if(!q){ banner={t:4,h:'DU SLAP OP',s:'Dronningen er for enden af tyktarmen',c:'#7dffb0'}; tone(90,.4,'square',.15,40); } }
});
const emul=()=>{ if(flags.has('galde')&&flags.has('enz3')) flags.add('emul'); };
function reset(){ M.ebb=1; M.h=[0,0,0,0]; paintH(); for(const m of movers) if(m.sea) m.dy=m.sea; }
function sync(){ if(flags.has('pumper')) M.ebb=0; if(flags.has('galde')) M.h=[1,1,1,1]; emul(); paintH(); for(const w of switches) if(w.grp==='pumpe'&&flags.has('p-'+w.id)||w.opens&&flags.has('dør:'+w.opens)) w.on=true; for(const m of movers) if(m.sea) m.dy=m.sea*M.ebb; }
const tideY=()=>36.2*T-6.2*T*(.5-.5*Math.cos(time/TIDE*Math.PI*2))*M.ebb;
function update(){
  const dt=1/60, c=P.x/T, r=P.y/T; if(flags.has('pumper')&&M.ebb>0){ M.ebb=Math.max(0,M.ebb-dt*.5); for(const m of movers) if(m.sea) m.dy=m.sea*M.ebb; }
  if(c<51&&c>43&&r>66&&r<84) setFlag('slyng1'); if(flags.has('flora')&&c>34.5&&r<52) setFlag('oppe'); if(arenas[1]?.st==='done'&&!flags.has('klap')){ setFlag('klap'); openDoor('klap'); }
  if(M.calm) return;
  if(c>3&&c<64&&r>19&&r<39&&P.y>tideY()+7&&M.ebb>.02){ hurt(P.face>0?-1:1); P.vy=-430; P.cut=false; P.lad=false; P.mover=null; P.ground=false; puff(P.x,tideY(),14,C.green,150,{up:60}); }
  for(const w of winds) if(P.x>w.x0&&P.x<w.x1&&P.y-20>w.y0&&P.y-20<w.y1&&(!w.flag||flags.has(w.flag))){ const k=wave1(w); if(!k) continue;
    if(w.vy){ if(P.lad) continue; if(P.vy>w.vy){ P.vy=Math.max(P.vy-2700*dt,w.vy); P.cut=false; if(P.ground){ P.mover=null; P.ground=false; P.y-=1; } } continue; }
    const s=Math.sign(w.vx); let lee=P.lad; if(w.hard) for(let i=1;i<4;i++) if(isSolid(at(Math.floor(P.x/T)-s*i,Math.floor((P.y-14)/T)))) lee=true; if(lee) continue;
    const nx=P.x+w.vx*k*dt, q=nx+s*(W0+1); if(free(q,P.y-4)&&free(q,P.y-24)&&free(q,P.y-P.h+2)) P.x=nx; }
}

/* ---------- monstrene ---------- */
const {near2:ahead2,gravity,stars}=LAB, lie=e=>{ e.w=-40; e.push=0; };
Object.assign(LAB.foe,{
  // Ormeynglet bor under gulvet, følger dine skridt og hugger op, hvor du står
  orm(e,dt,dx,dy){ e.push=0; e.t-=dt; e.a=(e.a||0)+dt; const r=Math.round(e.hy/T), far=e.arena||e.minion, see=Math.abs(P.x-e.hx)<(far?700:210)&&Math.abs(dy)<100;
    if(e.st==='idle'){ lie(e); e.o=0; if(see&&e.t<=0){ let c=Math.floor(e.hx/T); const g=Math.floor(P.x/T), d=Math.sign(g-c); for(let i=0;i<(far?30:8)&&c!==g&&isSolid(at(c+d,r))&&!isSolid(at(c+d,r-1));i++) c+=d; if(Math.abs(P.x-c*T-12)<70){ e.x=c*T+12; e.st='ryst'; e.t=.6/Math.sqrt(D.rate); } else e.t=.15; } }
    else if(e.st==='ryst'){ lie(e); if(Math.random()<dt*40) puff(e.x+rnd(-14,14),e.y-2,1,['#ffb6b0','#c24c5e'],70,{up:40}); if(e.t<=0){ e.st='op'; e.t=1.5; e.w=12; tone(180,.2,'sawtooth',.08,420); puff(e.x,e.y,14,['#ffb6b0','#c24c5e','#ecd4a0'],150,{up:70}); } }
    else if(e.st==='op'){ e.w=12; e.o=Math.min(1,(e.o||0)+dt*8); if(e.t<=0){ e.st='ned'; } }
    else { e.o-=dt*4; if(e.o<=0){ e.st='idle'; e.t=1/D.rate; e.o=0; } } e.h=Math.max(10,66*(e.o||0)); },
  // Spiralbakterien sigter og borer sig lige frem. Rammer den væggen, sidder den fast
  spir(e,dt,dx,dy){ e.a=(e.a||0)+dt; e.t-=dt; const d=Math.hypot(dx,dy-24); if(e.st!=='bor'&&e.st!=='fast') e.dir=dx<0?-1:1;
    if(e.st==='idle'){ const ty=e.hy+Math.sin(e.a*2+e.seed)*14, tx=e.hx+Math.sin(e.a*.8+e.seed)*26; e.x+=(tx-e.x)*Math.min(1,dt*2); e.y+=(ty-e.y)*Math.min(1,dt*2); if(d<300&&e.t<=0&&sees(e.x,e.y-14,P.x,P.y-24)){ e.st='sigt'; e.t=.7; tone(420,.6,'triangle',.05,1300); } }
    else if(e.st==='sigt'){ if(e.t>.18) e.q=Math.atan2(P.y-24-(e.y-14),dx); if(e.t<=0){ e.st='bor'; e.t=1.6; tone(900,.3,'sawtooth',.05,300); } }
    else if(e.st==='bor'){ const v=390*Math.min(1.25,D.spd); for(let i=0;i<2;i++){ const nx=e.x+Math.cos(e.q)*v*dt/2, ny=e.y+Math.sin(e.q)*v*dt/2; if(!free(nx+Math.cos(e.q)*14,ny-14+Math.sin(e.q)*10)){ const c=Math.floor((nx+Math.cos(e.q)*18)/T), r=Math.floor((ny-14+Math.sin(e.q)*14)/T); if(at(c,r)===12) breakWall(c,r); e.st='fast'; e.t=1.5; shake=Math.max(shake,3); noise(.1,.1,700); puff(nx,ny-14,10,['#ffb6b0','#7fc0ff'],130); break; } e.x=nx; e.y=ny; } if(e.t<=0){ e.st='hjem'; } }
    else if(e.st==='fast'){ if(e.t<=0) e.st='hjem'; }
    else { const l=Math.hypot(e.hx-e.x,e.hy-e.y); if(l<12||(e.lost=(e.lost||0)+dt)>5){ e.st='idle'; e.t=.8/D.rate; if(e.lost>5){ e.hx=e.x; e.hy=e.y; } e.lost=0; } else { const nx=e.x+(e.hx-e.x)/l*110*dt, ny=e.y+(e.hy-e.y)/l*110*dt; if(free(nx,ny-14)){ e.x=nx; e.y=ny; } } } },
  // Gærcellen står stille og slipper gas. Hop på den, og bliv kastet højt op
  gaer(e,dt,dx,dy){ e.push=0; e.a=(e.a||0)+dt; e.dir=dx<0?-1:1; e.sq=Math.max(0,(e.sq||0)-dt*2.4); e.t-=dt; const d=Math.hypot(dx,dy); if(d>300){ e.st='idle'; return; } if(e.st!=='pust'){ if(e.t<=0){ e.st='pust'; e.t=.8; } } else if(e.t<=0){ e.st='idle'; e.t=3/D.rate; cloud(e.x+e.dir*18,e.y-26,e.dir*56*D.spd,-10,3.4); tone(140,.3,'sine',.09,70); } },
  // Ædecellen åbner gabet, suger dig ind og æder dine skud. Giv den en kolbe, eller ram den, mens den tygger
  aede(e,dt,dx,dy){ e.push=(e.push||0)*.8; gravity(e,dt); e.a=(e.a||0)+dt; e.t-=dt; const see=Math.abs(dx)<290&&Math.abs(dy)<90;
    if(e.st==='gab'){ if(Math.abs(dy)<80&&dx*e.dir>0&&Math.abs(dx)<250&&!M.calm){ const nx=P.x-Math.sign(dx)*98*dt, q=nx-Math.sign(dx)*(W0+1); if(free(q,P.y-4)&&free(q,P.y-P.h+2)) P.x=nx; } if(e.t<=0){ e.st='tyg'; e.t=2; if(e.ate>0){ const n=Math.min(4,e.ate); for(let i=0;i<n;i++) spores.push({x:e.x+e.dir*22,y:e.y-26,vx:e.dir*(210+i*34),vy:-90-i*34,g:330,t:2.4}); e.ate=0; tone(120,.3,'sawtooth',.1,60); } } return; }
    if(see&&Math.abs(dx)>8) e.dir=Math.sign(dx); const nx=e.x+e.dir*(see?46:22)*D.spd*dt; if(ahead2(e,nx,true)&&ahead2(e,nx+e.dir*10,true)){ if(!see||Math.abs(dx)>40) e.x=nx; } else if(!see) e.dir*=-1;
    if(e.st==='idle'&&see&&e.t<=0||e.st==='tyg'&&e.t<=0){ if(!see){ e.st='idle'; e.t=.4; return; } e.st='gab'; e.t=1.7; e.ate=0; tone(90,1.2,'sawtooth',.05,200); } },
  dron:queen
});
const cloud=(x,y,vx,vy,t)=>spores.push({x,y,vx,vy,g:0,t,gas:true});
LAB.gulp=(e,x,y)=>{ if(e.k!=='aede') return false; e.ate=(e.ate||0)+1; puff(x,y,4,['#ff8ac8','#fff'],60); tone(260-Math.min(8,e.ate)*16,.07,'sine',.09,120); if(!taught.has('aede')){ taught.add('aede'); popup(e.x,e.y-66,'Den æder dine skud! Vent, eller giv den en kolbe','#ffd86a'); } return true; };
LAB.choke=e=>{ popup(e.x,e.y-64,'Slugt!','#7dff8c'); e.st='tyg'; e.t=2.4; e.ate=0; damage(e,6,e.x,e.y-24); };
LAB.gone.gaer=e=>{ for(let i=0;i<5;i++) cloud(e.x+rnd(-8,8),e.y-18,Math.cos(i*1.26)*60,Math.sin(i*1.26)*46-14,1.5); };
LAB.spring=e=>{ P.vy=-650; P.cut=false; P.ground=false; P.dj=false; e.sq=1; e.st='idle'; e.t=2; tone(180,.35,'sine',.16,720); puff(P.x,P.y,14,['#ffd97a','#fff6d0'],120,{up:50}); };
/* ---------- Dronningeormen: kommer op ad gulvet, hugger, spytter og springer i en bue ---------- */
const FLB=()=>(18+BY)*T, Ql=()=>(173+BX)*T, Qr=()=>(198+BX)*T;
function queen(e,dt){
  const F=FLB(), r=e.hp<e.max*.45, H=132; e.t-=dt; e.a=(e.a||0)+dt; const hide=()=>{ e.w=-60; e.y=F+150; }, shock=()=>{ shake=9; noise(.25,.2,500); tone(60,.3,'sine',.25,30); for(const s of [-1,1]) spores.push({x:e.x+s*40,y:F-9,vx:s*(r?200:165),vy:0,g:0,t:2.2,wave:true}); };
  if(e.st==='fall'||e.st==='under'){ if(e.st==='fall') e.t=Math.max(e.t,0); hide(); if(e.t<=0){ e.n=(e.n||0)+1; const leap=e.n%3===0||r&&e.n%3===2; e.hx=clamp(P.x+(leap?(P.x>(Ql()+Qr())/2?-1:1)*-150:rnd(-20,20)),Ql()+50,Qr()-50); e.st=leap?'varselbue':'varsel'; e.t=r?.65:.9; tone(70,.8,'sawtooth',.12,40); } }
  else if(e.st==='varsel'||e.st==='varselbue'){ hide(); shake=Math.max(shake,2.5); if(Math.random()<dt*70) puff(e.hx+rnd(-34,34),F-2,1,['#ffb6b0','#c24c5e','#f8b0c0'],110,{up:70});
    if(e.t<=0){ e.x=e.hx; e.w=36; e.path=[]; puff(e.x,F,30,['#ffb6b0','#c24c5e'],230,{up:120}); if(e.st==='varsel'){ e.st='op'; e.o=0; tone(130,.4,'sawtooth',.14,380); } else { const to=clamp(e.hx+Math.sign((Ql()+Qr())/2-e.hx||1)*(290+rnd(0,50)),Ql()+50,Qr()-50); e.st='bue'; e.t=1.5; e.T0=1.5; e.x0=e.hx; e.x1=to; tone(200,1,'sawtooth',.12,90); shake=8; } } }
  else if(e.st==='op'){ e.o=Math.min(1,e.o+dt*4.6); e.y=F+34-(H+34)*Math.sin(e.o*1.571)+33; if(e.o>=1){ e.st='staa'; e.t=r?2.5:3.1; e.c=.8; e.skud=0; if(r) shock(); } }
  else if(e.st==='staa'){ e.x=e.hx+Math.sin(e.a*1.7)*44; e.y=F-H+33+Math.sin(e.a*2.6)*12; e.dir=P.x<e.x?-1:1; if((e.c-=dt)<=0){ e.c=r?.55:.8; e.skud++; const q=.95; spores.push({x:e.x,y:e.y-52,vx:clamp((P.x-e.x+rnd(-50,50))/q,-250,250),vy:-150,g:420,t:3}); e.bid=.2; tone(300,.1,'sawtooth',.06,140); } if(e.t<=0){ e.st='ned'; if(e.n%4===2&&enemies.filter(q=>q.minion).length<2) for(const s of [-1,1]){ const m=makeEnemy('orm',clamp(e.hx+s*150,Ql()+40,Qr()-40),F); m.minion=true; m.hp=m.max=4; enemies.push(m); popup(m.x,F-30,'Yngel!','#ffb0c0'); } } }
  else if(e.st==='ned'){ e.o-=dt*3; e.y=F+34-(H+34)*Math.max(0,e.o)+33; if(e.o<=0){ e.st='under'; e.t=r?.5:.9; hide(); } }
  else if(e.st==='bue'){ const k=1-e.t/e.T0; e.x=lerp(e.x0,e.x1,k); e.y=F+60-Math.sin(k*Math.PI)*222+33; e.dir=e.x1<e.x0?-1:1; e.path.unshift([e.x,e.y-33]); if(e.t<=0){ e.st='slut'; e.t=.9; puff(e.x1,F,30,['#ffb6b0','#c24c5e'],230,{up:120}); shock(); hide(); } }
  else if(e.st==='slut'){ hide(); if(e.path.length) e.path.unshift([e.x1,F+60]); if(e.t<=0){ e.st='under'; e.t=r?.35:.8; e.path=[]; } }
  e.bid=Math.max(0,(e.bid||0)-dt);
  if(respawnT<=0) for(const [x,y] of body(e)) if(y<F+6&&Math.abs(P.x-x)<22&&P.y>y-15&&P.y-P.h<y+15){ hurt(P.x<x?-1:1); break; }
}
function body(e){                    // kroppens led fra hovedet og ned
  const F=FLB(), o=[]; if(['op','staa','ned'].includes(e.st)){ const y=e.y-33; if(y>F+30) return o; for(let i=1;i<9;i++){ const k=i/8; o.push([lerp(e.x,e.hx,Math.sin(k*1.571)),lerp(y+14,F+20,k)]); } return o; }
  if((e.st==='bue'||e.st==='slut')&&e.path) for(let i=e.st==='bue'?5:1;i<Math.min(e.path.length,e.st==='bue'?64:58);i+=5) o.push(e.path[i]); return o;
}
Object.assign(LAB.draw,{
  orm(e,im){ if(!(e.o>0)) { if(e.st==='ryst') light(e.x,e.y,40,'#ffb6b0',.8,.2); return; } const H=66*e.o; for(let i=0;i<6;i++){ const k=i/6, y=e.y-H*k+4; if(y<e.y+4) put(ctx,im(seg[0]),e.x+Math.sin(time*6+k*3)*5*k-11+k*2,y-9,22-k*4,19-k*4); } draw(im(orm[e.t>.9||e.o<1?1:0]),e.x+Math.sin(time*6+3)*5,e.y-H+27,19,34,P.x<e.x?-1:1); stars(e); light(e.x,e.y-50*e.o,50,'#ffe0a0',.8,.12); },
  spir(e,im){ const f=im(spir[(time*(e.st==='bor'?22:e.st==='sigt'?14:6)|0)%4]), a=e.st==='bor'||e.st==='fast'||e.st==='sigt'?e.q||0:e.dir<0?Math.PI:0, j=e.st==='sigt'?rnd(-1.4,1.4):0; if(e.st==='sigt'){ ctx.strokeStyle='#7fc0ff88'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(e.x,e.y-14); ctx.lineTo(e.x+Math.cos(a)*300,e.y-14+Math.sin(a)*300); ctx.stroke(); } ctx.save(); ctx.translate(e.x+j,e.y-14); ctx.rotate(a); if(Math.cos(a)<0) ctx.scale(1,-1); put(ctx,f,-28,-15); ctx.restore(); if(e.st==='fast') for(let i=0;i<3;i++) dot(ctx,'#ffe95a',e.x+Math.cos(time*6+i*2.1)*15,e.y-34+Math.sin(time*6+i*2.1)*4,1.8); stars(e); light(e.x,e.y-14,54,'#5fa8ff',.9,.2); },
  gaer(e,im){ const p=e.st==='pust', q=e.sq>0?Math.sin(e.sq*18)*.22*e.sq:0, b=1+.03*Math.sin((e.a||0)*3+e.seed); draw(im(gaer[p?1:0]),e.x,e.y,24,49,e.dir,b+q,2-b-q-(e.sq>.7?.25:0)); stars(e); light(e.x,e.y-20,56,'#ffd97a',.8,.12); },
  aede(e,im){ const m=e.st==='gab'?1:e.st==='tyg'?2:0, k=e.st==='tyg'?.05*Math.sin(time*16):.025*Math.sin(time*4+e.seed), s=1+Math.min(6,e.ate||0)*.03; draw(im(aede[m]),e.x,e.y,34,58,e.dir,s+k,s-k); if(m===1) for(let i=0;i<6;i++){ const q=1-(time*1.4+i/6)%1; ctx.globalAlpha=1-q; rr(ctx,'#e0c8ff',e.x+e.dir*(24+q*150)-7,e.y-26+(i-2.5)*q*13,14,1.6,.8); } ctx.globalAlpha=1; stars(e); light(e.x,e.y-28,64,m===1?'#ff8ac8':'#a890f0',.9,.18); },
  dron(e,im){ const F=FLB(); if(e.st.startsWith('varsel')){ light(e.hx,F,120,'#ff5f7a',1,.4); ctx.globalAlpha=.4+.3*Math.sin(time*18); rr(ctx,'#ff8a9a',e.hx-44,F-3,88,5,2.5); ctx.globalAlpha=1; return; } const b=body(e); ctx.save(); ctx.beginPath(); ctx.rect(cam.x-20,cam.y-20,VW+40,F+3-cam.y+20); ctx.clip(); for(let i=b.length-1;i>=0;i--) if(b[i][1]<F+34){ const w=60-i*1.5; put(ctx,im(seg[1]),b[i][0]-w/2,b[i][1]-w*.42,w,w*.86); }
    if(e.w>0) draw(im(dron[e.bid>0||e.st==='bue'||e.st==='op'?1:0]),e.x,e.y-33,48,44,e.dir); ctx.restore(); if(e.w>0) light(e.x,e.y-36,140,'#ff8ab4',.9,.18); if(e.st==='bue'&&e.t>.2){ light(e.x1,F,90,'#ff5f7a',1,.35); rr(ctx,'#ff8a9a',e.x1-40,F-3,80,5,2.5); } }
});

/* ---------- det, der bevæger sig i rummene ---------- */
function scene(){
  for(const [x,y] of spots) if(vis(x,y,200)){ const k=.85+.15*Math.sin(time*1.6+x); dot(ctx,'#7a2a3c',x,y+2,8); dot(ctx,'#ffd8a0',x,y+3,5.4); dot(ctx,'#fff6dc',x-1.4,y+2,2.2); light(x,y+52,185,'#ffdcc0',.62*k,.03); light(x,y+4,34,'#ffd8a0',.8,.3); }
  { const y=tideY(), x0=Math.max(3*T,cam.x-10), x1=Math.min(64*T,cam.x+VW+10); if(M.ebb>0&&x1>x0&&y<cam.y+VH&&cam.y<39*T){ ctx.globalAlpha=.72; R(ctx,'#8a9a14',x0,y+4,x1-x0,38*T-y); ctx.globalAlpha=1; for(let x=Math.floor(x0/24)*24;x<x1;x+=24){ const h=Math.sin(x*.05+time*2)*2; rr(ctx,'#d8f04a',Math.max(x,72),y+h,25,6,3); if(x%48===0) light(x,y+6,80,'#d8f04a',.7,.1); const k=(time*.6+(x*.37%1))%1; dot(ctx,'#e8ff8a',x+9,y+60-k*56,2); } } }
  // bølger og gas
  for(const w of winds){ const on=!w.flag||flags.has(w.flag), k=on?wave1(w):0; if(!k||w.x1<cam.x||w.x0>cam.x+VW||w.y1<cam.y||w.y0>cam.y+VH) continue; const W=w.x1-w.x0, H=w.y1-w.y0;
    if(w.gas) for(let i=0;i<W/9;i++){ const q=(time*(.5+(i*7%5)*.07)+i*.377)%1, x=w.x0+(i*53%W), y=w.y1-q*H, s=2+(i*5)%5; if(!free(x,y)) continue; dot(ctx,'#c8f0a055',x,y,s+1.4); dot(ctx,'#eaffc8aa',x-s*.3,y-s*.3,s*.4); if(i%6===0) light(x,y,46,'#c8f0a0',.6,.08); }
    else { const s=Math.sign(w.vx), a=Math.max(w.x0,cam.x-60), b=Math.min(w.x1,cam.x+VW+60), n=(b-a)/16; ctx.globalAlpha=k*(w.hard?.7:.45); for(let i=0;i<n;i++){ const q=(time*(w.hard?1.5:1)*(.8+(i*7%5)*.1)+i*.377)%1, L0=b-a, x=s>0?a+((i*.618%1)*L0+q*260)%L0:b-((i*.618%1)*L0+q*260)%L0, y=w.y0+8+(i*37%(H-16)); if(free(x,y)) rr(ctx,w.hard?'#ffc8d8':'#ffe4dc',x,y,w.hard?34:24,2,1); } ctx.globalAlpha=1; } }
  // galden løber ned ad stigen, og hanerne viser, om de er åbne
  for(const w of drip()) if(vis(w.x,w.y,90)){ R(ctx,'#7a8a2a',w.x-3,w.y-60,6,60); if(w.lit){ R(ctx,'#b8ff4a',w.x-1.6,w.y+10,3.2,26); light(w.x,w.y+20,60,'#b8ff4a',.9,.2); } }
  if(flags.has('galde')&&vis(88*T,30*T,300)) for(let i=0;i<14;i++){ const q=(time*.8+i/14)%1; dot(ctx,'#b8ff4a',87.2*T+(i*13%8),24*T+q*14*T,2.4); }
  { const x=71.4*T, y=31.4*T; if(vis(x,y,160)&&!flags.has('dør:mad3')){ rr(ctx,'#10162e',x-4,y-34,112,42,4); [['#ffd23a','BRØD'],['#ff6a7a','KØD'],['#8fe8ff','FEDT']].forEach(([c,n],i)=>{ const X=x+16+i*36; dot(ctx,INK,X,y-20,8); dot(ctx,flags.has('dør:mad'+(i+1))?'#7dffb0':c,X,y-20,6.4); text(n,X,y+2,8.5,c,'center'); }); } }
}

/* ---------- vævet: væggen tegnes som lag, slimhinde yderst og muskel inderst ---------- */
const BANDS=[[112,'#5c1830'],[78,'#7c2840'],[50,'#a43c54'],[28,'#cc5c6c'],[13,'#ec9090'],[4.5,'#ffc8bc']];
function* flesh(g,i,j){
  const W=(c,r)=>bt(c,r)===1, c0=i*CT-3, c1=i*CT+CT+2, r0=Math.max(-1,j*CR-3), r1=Math.min(ROWS,(j+1)*CR+3), h=(c,r)=>((c*73+r*151)%97+97)%97/97, E1=[];
  g.save(); g.lineCap='round'; g.lineJoin='round'; const path=new Path2D();
  for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) if(W(c,r)){ const u=!W(c,r-1), d=!W(c,r+1), l=!W(c-1,r), q=!W(c+1,r), k=9, X=c*T, Y=r*T; path.roundRect(X-(l?0:.3),Y-(u?0:.3),T+(l?0:.3)+(q?0:.3),T+(u?0:.3)+(d?0:.3),[u&&l?k:0,u&&q?k:0,d&&q?k:0,d&&l?k:0]);
      if(u) E1.push([X,Y,X+T,Y,0,c,r]); if(d) E1.push([X,Y+T,X+T,Y+T,1,c,r]); if(l) E1.push([X,Y,X,Y+T,2,c,r]); if(q) E1.push([X+T,Y,X+T,Y+T,3,c,r]); }
    else for(const [a,b,sx,sy] of [[-1,1,0,1],[1,1,1,1],[-1,-1,0,0],[1,-1,1,0]]) if(W(c+a,r)&&W(c,r+b)&&bt(c,r)!==6&&bt(c,r)!==10){ const X=(c+sx)*T, Y=(r+sy)*T, k=9; path.moveTo(X,Y); path.lineTo(X-a*k,Y); path.quadraticCurveTo(X,Y,X,Y-b*k); path.closePath(); }
  yield;
  // totter på gulvet og folder i loftet, bag kanten
  for(const [x,y,,,s,c,r] of E1){ if(s===0) for(let q=0;q<4;q++){ const l=4+h(c*4+q,r)*8, u=x+3+q*6; g.strokeStyle='#8a2c44'; g.lineWidth=6; g.beginPath(); g.moveTo(u,y+4); g.lineTo(u+(h(q,c)-.5)*3,y-l+2); g.stroke(); g.strokeStyle=q%2?'#e07c84':'#d06a78'; g.lineWidth=4; g.stroke(); g.strokeStyle='#ffb8b0'; g.lineWidth=1.2; g.beginPath(); g.moveTo(u-1,y); g.lineTo(u-1+(h(q,c)-.5)*3,y-l+2.4); g.stroke(); } else if(s===1){ for(let q=0;q<2;q++){ const l=3+h(c*3+q,r)*7, u=x+6+q*12; g.strokeStyle='#a43c54'; g.lineWidth=9; g.beginPath(); g.moveTo(u,y-5); g.lineTo(u,y+l-3); g.stroke(); g.strokeStyle='#d06a78'; g.lineWidth=5; g.stroke(); } } }
  yield; g.clip(path); R(g,'#401022',c0*T,r0*T,(c1-c0+1)*T,(r1-r0+1)*T);
  for(const [w,col] of BANDS){ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); for(const [a,b,c,d,s,cc,rr1] of E1){ const n=(w-20)*.1*(h(cc,rr1)-.5); g.moveTo(a,b); g.quadraticCurveTo((a+c)/2+(s>1?n:0),(b+d)/2+(s<2?n:0),c,d); } g.stroke(); yield; }
  // muskelstriber, kar og kirtler
  for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) if(W(c,r)){ const X=c*T, Y=r*T, q=h(c,r); g.strokeStyle='#ffffff0e'; g.lineWidth=1; for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(X,Y+4+k*8); g.quadraticCurveTo(X+12,Y+4+k*8+(q-.5)*7,X+T,Y+4+k*8); g.stroke(); } if(q>.8){ dot(g,'#00000022',X+12,Y+13,4.6); dot(g,'#ffb0a02e',X+11.4,Y+12,3.8); } if(q<.13){ g.strokeStyle='#b02048aa'; g.lineWidth=2; g.beginPath(); g.moveTo(X-10,Y+6); g.bezierCurveTo(X+8,Y-4,X+12,Y+30,X+34,Y+16); g.moveTo(X+13,Y+12); g.quadraticCurveTo(X+20,Y+2,X+30,Y); g.stroke(); } }
  for(const [x,y,,,s] of E1) if(s===0) R(g,'#ffffff55',x,y+.6,T,1); else if(s===1) grad(g,x,y-12,T,12,'#00000000','#00000055');
  g.restore(); yield;
  for(let c=c0+2;c<=c1-2;c++) for(let r=Math.max(0,r0);r<Math.min(ROWS,r1);r++){ const t=bt(c,r), X=c*T, Y=r*T;
    if(t===2){ const a=bt(c-1,r)!==2, b=bt(c+1,r)!==2, x=X+(a?0:-.4), w=T+(a?0:.4)+(b?0:.4); g.fillStyle='#7a2a44'; g.beginPath(); g.roundRect(x,Y,w,10,[a?5:0,b?5:0,b?5:0,a?5:0]); g.fill(); g.fillStyle='#ffc890'; g.beginPath(); g.roundRect(x+(a?1:0),Y+.6,w-(a?1:0)-(b?1:0),5.6,[a?4:0,b?4:0,2,2]); g.fill(); R(g,'#fff4d8',x+(a?4:0),Y+1,w-(a?4:0)-(b?4:0),1.2); for(let k=0;k<3;k++) dot(g,'#c86a6a',X+4+k*8,Y+7.6,1.5); if(a||b) for(const u of [a?X+3:null,b?X+T-3:null]) if(u!==null){ g.strokeStyle='#a43c54'; g.lineWidth=3; g.beginPath(); g.moveTo(u,Y+8); g.quadraticCurveTo(u+2,Y+16,u-1,Y+20); g.stroke(); } }
    if(t===10){ if(W(c-1,r)&&W(c+1,r)) R(g,'#30081a',X,Y,T+.4,T+.4); for(const [u,k] of [[4,0],[20,1.6]]){ g.strokeStyle='#7a2a44'; g.lineWidth=5; g.beginPath(); g.moveTo(X+u,Y); g.bezierCurveTo(X+u+Math.sin(k)*2+2,Y+8,X+u-2,Y+16,X+u,Y+T+.4); g.stroke(); g.strokeStyle='#ffd8a0'; g.lineWidth=2.8; g.stroke(); } for(const v of [4,12,20]){ rr(g,'#7a2a44',X+3,Y+v-1,18,4.4,2); rr(g,'#ffeccc',X+4,Y+v-.6,16,2.8,1.4); } }
  }
}
function tile(t,c,r,X,Y){            // de felter, der ændrer sig, mens man spiller
  if(t===6){ const d=doors.find(q=>q.c===c&&r>=q.a&&r<=q.b), col=d?.col||'#ff9ab0';
    if(d?.food){ const n=seeded(c*31+r*7), a=[,['#9a6420','#d89a48','#f8d89a'],['#7a2430','#b84a50','#e88a80'],['#c0a040','#f0dc80','#fffbe0']][d.food]; for(const u of [0,20]){ rr(ctx,a[0],X+u-3,Y-1,27,T+2,7); rr(ctx,a[1],X+u-1.6,Y,24,T-1,6); for(let i=0;i<4;i++) dot(ctx,a[i%2?0:2],X+u+3+n()*16,Y+3+n()*17,d.food===2?1.2:1.4+n()*2.4); if(d.food===2) R(ctx,'#ffd0c8',X+u+2,Y+6+n()*9,18,1.6); } if(r===d.a+2) light(X+12,Y+12,90,col,.9,.14); return true; }
    const q=Math.sin(time*2+r)*1.4; rr(ctx,'#5c1830',X-3+q,Y-.4,T+6,T+.8,4); rr(ctx,'#c24c5e',X-1+q,Y+1,T+2,T-3,5); rr(ctx,'#ff9a9a',X+2+q,Y+3,T-8,4,2); if(d&&d.c>=0){ dot(ctx,col,X+12+q,Y+14,2.6); light(X+12,Y+12,34,col,.8,.16); } return true; }
  if(t===9){ const q=crumb.get(r*COLS+c), j=q?rnd(-.8,.8):0; dot(ctx,'#ffd8e855',X+12+j,Y+12,12.4); dot(ctx,'#ffb0c855',X+12+j,Y+13,9.6); rr(ctx,'#fff4f8',X+1+j,Y+.2,T-2,1.8,.9); dot(ctx,'#ffffffcc',X+8+j,Y+7,2.4); light(X+12,Y+10,30,'#ffc8dc',.5,.06); return true; }
  if(t===12){ const n=seeded(c*31+r*7); rr(ctx,'#3a2a14',X-.5,Y-.5,T+1,T+1,6); rr(ctx,'#8a6c34',X+.6,Y+.6,T-1.2,T-1.4,6); rr(ctx,'#c8a860',X+3,Y+2.4,T-9,7,3.5); for(let i=0;i<4;i++) dot(ctx,i%2?'#5a4420':'#ecd89a',X+4+n()*16,Y+4+n()*16,1+n()*1.6); return true; }
  return false;
}
function raft(m,X,Y){                // mad, der flyder: kiks, ost og agurk
  const c=[['#8a5a1c','#d89a48','#ffe0a0'],['#b08a10','#ffd23a','#fff4a8'],['#2a6a2a','#7cc45a','#e4ffc0']][m.food||0]; rr(ctx,INK,X-1,Y-1,m.w+2,15,6); rr(ctx,c[0],X,Y,m.w,13,5); rr(ctx,c[1],X+.6,Y,m.w-1.2,9.6,4.6); rr(ctx,c[2],X+4,Y+.8,m.w-8,2,1); for(let i=8;i<m.w-5;i+=11) dot(ctx,c[0],X+i,Y+5.6+(i%3),1.5); }
Object.assign(PROP,{
  villi(g,x,y){ for(let k=0;k<7;k++){ const h=34+((k*37)%5)*11, u=x+k*11; for(const [w,c] of [[13,'#5c1c34'],[10,'#963c54'],[5,'#bc5c6c']]){ g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'; g.beginPath(); g.moveTo(u,y+4); g.quadraticCurveTo(u+(k%2?6:-6),y-h*.5,u+(k%3-1)*5,y-h); g.stroke(); } g.strokeStyle='#e0808c'; g.lineWidth=1.4; g.beginPath(); g.moveTo(u-2,y-3); g.quadraticCurveTo(u-2+(k%2?6:-6),y-h*.5,u-2+(k%3-1)*5,y-h+2); g.stroke(); } },
  polyp(g,x,y){ for(const [u,h,q,c,d] of [[12,30,17,'#c89048','#f0c880'],[36,20,13,'#b87840','#e0b070'],[-4,16,10,'#a86838','#d8a060']]){ g.strokeStyle='#8a5030'; g.lineWidth=7; g.lineCap='round'; g.beginPath(); g.moveTo(x+u,y+3); g.lineTo(x+u,y-h); g.stroke(); for(let k=0;k<6;k++){ const a=k*1.05; dot(g,c,x+u+Math.cos(a)*q*.55,y-h-q*.4+Math.sin(a)*q*.5,q*.5); } dot(g,d,x+u-q*.2,y-h-q*.6,q*.42); dot(g,'#fff0c888',x+u-q*.3,y-h-q*.75,q*.16); } },
  sten(g,x,y){ for(const [u,w,h] of [[0,30,22],[22,24,16],[10,18,34]]){ rr(g,'#3a2a14',x+u-1,y-h-1,w+2,h+2,7); rr(g,'#8a6c34',x+u,y-h,w,h,7); rr(g,'#c8a860',x+u+4,y-h+3,w-10,h*.35,4); } },
  majs(g,x,y){ for(const [u,v] of [[0,0],[14,0],[28,0],[8,-13],[21,-12]]){ rr(g,'#a87010',x+u-1,y+v-15,15,16,5); rr(g,'#ffc830',x+u,y+v-14,13,14,5); rr(g,'#fff0a0',x+u+2,y+v-12,5,4,2); } },
  aert(g,x,y){ for(const [u,v,q] of [[8,-10,11],[28,-9,10],[18,-24,9]]){ dot(g,'#2a5a1c',x+u,y+v,q+1); dot(g,'#6ab840',x+u,y+v,q); dot(g,'#c8f090',x+u-q*.3,y+v-q*.35,q*.3); } },
  pille(g,x,y){ g.save(); g.translate(x+22,y-13); g.rotate(-.25); rr(g,INK,-25,-12,50,24,12); rr(g,'#e8395a',-24,-11,26,22,11); rr(g,'#f4f8ff',-2,-11,26,22,11); R(g,'#f4f8ff',-2,-11,10,22); R(g,'#e8395a',-12,-11,10,22); rr(g,'#ffffff88',-18,-8,34,4,2); g.restore(); }
});
function back(g,n,w,h,r){            // bløde folder, der går rundt i alle kanter
  R(g,'#2c0c1e',0,0,w,h); const all=f=>{ for(const a of [-w,0,w]) for(const b of [-h,0,h]) f(a,b); };
  for(let k=0;k<13;k++){ const x=r()*w, y=k*28+r()*12, a=70+r()*60, b=22+r()*16; all((u,v)=>{ for(const [q,c] of [[1,'#1e0716'],[.94,'#3e1228'],[.8,'#4c1830'],[.58,'#5a2038']]){ g.fillStyle=c; g.beginPath(); g.ellipse(x+u,y+v-(1-q)*10,a*q,b*q,.12,0,7); g.fill(); } g.strokeStyle='#8a405033'; g.lineWidth=2; g.beginPath(); g.ellipse(x+u,y+v-4,a*.8,b*.7,.12,3.5,5.6); g.stroke(); }); }
  for(let k=0;k<26;k++){ const x=r()*w, y=r()*h, q=1+r()*2.4; all((u,v)=>dot(g,'#d8708055',x+u,y+v,q)); }
  for(let k=0;k<6;k++){ const x=r()*w, y=r()*h, p=[...Array(6)].map(()=>r()-.5); all((u,v)=>{ for(const [q,c] of [[7,'#5a142a88'],[3.4,'#9c2c4a77']]){ n.strokeStyle=c; n.lineWidth=q; n.lineCap='round'; n.beginPath(); n.moveTo(x+u-90,y+v+p[0]*40); n.bezierCurveTo(x+u-40,y+v+p[1]*110,x+u+20,y+v+p[2]*110,x+u+90,y+v+p[3]*60); n.moveTo(x+u,y+v+p[1]*30); n.quadraticCurveTo(x+u+30,y+v+50*p[4]+30,x+u+34,y+v+80); n.stroke(); } }); }
}
Object.assign(LEVELS[1],{areas:AREAS,goals:GOALS,points:POINTS,keys:KEYS,work:[[74.4,38]],start:[7.6,8],paint:flesh,tile,raft,m:M,zones:[Z(0,200,[200,146,140],'#2c0c1e','#4c1830','#6a2840','#ffb0a0','#ffc8bc','#a43c54','#5c1830',{back})]});
return Object.assign(M,{build,update,reset,sync,scene,winds,tideY,body,turn,art:{orm,seg,spir,gaer,aede,dron}});
})();

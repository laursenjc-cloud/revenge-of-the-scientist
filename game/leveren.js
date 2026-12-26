'use strict';
/* ================= HOVEDBANE 3: LEVEREN =================
   Banen er formet som en leverlobulus set i mikroskop: en sekskant med centralvenen i midten. Blodet løber udefra og ind mod midten,
   så man spiller sig gennem de tre zoner i samme rækkefølge som blodet. Galden løber den modsatte vej, så den fører ud igen til bossen.
   Her ligger også levervævet, der vokser ud igen (felt 11), sien, der åbner og lukker (felt 13), afgiftningen i to trin, de fire monstre og leverikten. */
window.LIV=(()=>{
const AREAS=[                       // [navn, sted, x0, y0, x1, y1, lys, tekst]
  ['Leverporten','Yderst til venstre',2,40,39,55,[228,172,146],'Her løber blodet ind'],
  ['Sukkerlageret','Under Leverporten',4,58,60,75,[240,200,138],'Leverens madpakke'],
  ['Portfeltet','Zone 1, op ad siden',39,15,75,55,[226,164,140],'Her er blodet friskest'],
  ['Sinusoiden','Zone 1, øverste kant',59,3,139,15,[230,158,146],'Sien åbner og lukker'],
  ['Blodfaldet','Zone 1, ned ad højre side',139,3,175,88,[218,148,144],'Skyd dig ned gennem vævet'],
  ['Fedtleveren','Nederste kant',69,77,150,91,[240,212,146],'For mange kager til møderne'],
  ['Arvævet','Zone 2, den indre ring',63,16,140,77,[190,164,172],'30 års nej har sat ar'],
  ['Centralvenen','Zone 3, helt inde i midten',86,38,122,65,[198,146,182],'Her bliver giften nedbrudt'],
  ['Galdeløbet','Under det hele',4,90,145,110,[186,208,120],'Galden løber den modsatte vej'],
  ['Den store galdegang','Nederst til højre',145,94,190,110,[198,192,112],'Noget sidder fast herinde']];
const GOALS=[['blod','Bland blodet: tre blå haner fra tarmen, én rød fra hjertet'],['portal','Følg blodet op gennem portfeltet'],['sinus','Kom gennem sien i sinusoiden'],['fald','Skyd dig ned gennem levervævet'],['fedt','Kom gennem fedtleveren'],['ar','Find vej gennem arvævet ind til midten'],['ren','Afgift tre tanke: skyd ADH, og nå så ALDH med en nervepuls'],['ned','Galdeventilen er åben. Hop ned gennem midten'],['loeb','Lad galden føre dig ud'],['','Find leverikten i den store galdegang']];
const POINTS={blod:[36,48],portal:[64,18],sinus:[137,11],fald:[142,84],fedt:[74,84],ar:[126,48],ren:[104,50],ned:[104,64],loeb:[10,104],'':[158,104]};

/* ---------- monstrenes billeder ---------- */
const OLIE=['#a8741c','#e0ac3c','#ffdc80','#fff8dc'];
const eyes=(s,x,y,g,r=3.4)=>{ for(const u of [x,x+g]) s.ell(u,y,r,r*1.15,['#fff'],INK).rect(u-.2,y-.6,2.2,2.4,'#200a18'); };
const brow=(s,x,y,g,c='#3a1a08')=>{ s.poly([[x-5,y-7],[x+4,y-3],[x+4,y-.6],[x-5,y-4]],c).poly([[x+g+5,y-7],[x+g-4,y-3],[x+g-4,y-.6],[x+g+5,y-4]],c); }, teeth=(s,x,y,n,w)=>{ for(let i=0;i<n;i++) s.poly([[x+i*w,y],[x+i*w+w,y],[x+i*w+w/2,y+4]],'#fffbe8'); };
const fedt=[0,1].map(b=>spr(56,52,s=>{ const w=b?25:21; for(const [x,l] of [[14,8],[27,4],[41,9]]) s.cap(x,34,x,42+(b?1:l*.7),5,3.4,OLIE,INK); s.ell(28,27,w,b?17:20,OLIE,INK).ell(17,15,7,3.6,['#fffbe8']).ell(43,20,3.4,5,['#ffe9a8']).ell(12,30,2.6,2.6,['#c88a24']).ell(45,32,2,2,['#c88a24']); eyes(s,22,24,13,4); brow(s,22,23,13); s.ell(29,35,9.6,b?3.4:5,['#4a1c08','#7a3010']); teeth(s,21,31.4,5,3.2); }));
const stj=[0,1].map(o=>spr(76,72,s=>{ const G=['#5a2a18','#a85a30','#e08c4c','#ffd09a']; for(let i=0;i<7;i++){ const a=i*.9+.3, l=(o?31:25)+(i*5%7), q=a+(i%2?.35:-.35), x=38+Math.cos(a)*l*.62, y=38+Math.sin(a)*l*.6; s.cap(38,38,x,y,5,3,G,INK).cap(x,y,38+Math.cos(q)*l*1.05,38+Math.sin(q)*l,2.6,.8,G,INK).cap(x,y,38+Math.cos(a-(q-a)*1.3)*l*.95,38+Math.sin(a-(q-a)*1.3)*l*.9,2.2,.7,G,INK); } s.ell(38,38,15,13,G,INK); for(const [x,y,k] of [[28,45,3.4],[35,48,2.6],[47,45,3]]) s.ell(x,y,k,k,['#ff8a1c','#ffc850']); eyes(s,33,35,11,o?4.6:3.6); brow(s,33,34,11,'#2a0c08'); if(o){ s.ell(39,45,5,3,['#2a0808']); teeth(s,35,42.6,3,2.8); } else s.rect(35,43,8,1.6,'#2a0808'); }));
const gift=[0,1].map(r=>spr(40,48,s=>{ const G=r?['#7a0c1c','#d8283c','#ff7a6a','#ffe0d0']:['#1c4a8a','#3a90d8','#94d8ff','#eefaff']; s.poly([[20,1],[29,19],[11,19]],G[1]).ell(20,30,15,15.4,G,INK).ell(14,24,3,5,[G[3]]); if(r) for(const x of [6,34]) s.poly([[x-3,20],[x+3,20],[x+(x<20?-3:3),9]],'#ffb0a0'); eyes(s,16,30,10,r?3.8:3); brow(s,16,29,10,r?'#4a0410':'#0c2850'); if(r) s.poly([[13,40],[17,37],[20,40],[24,37],[28,40],[24,42],[17,42]],'#fff'); else s.rect(17,38,8,1.8,'#0c2850'); }));
const kupf=[0,1].map(o=>spr(60,42,s=>{ const V=['#2a4a3a','#4a8a68','#8cd0a0','#e0ffe6']; for(const [x,w] of [[9,9],[21,11],[38,11],[51,9]]) s.ell(x,34,w,8,V,INK); s.ell(30,23,22,18,V,INK).ell(19,28,5,4,['#1a5a4a','#3aa080']); eyes(s,25,19,12,o?4.4:3.4); s.ell(31,30,o?8:5,o?5:1.4,['#16281f']); }));
const ikte=[0,1].map(o=>hiRes(()=>spr(150,84,s=>{ const L=['#5c3418','#a86a34','#dca868','#ffe8c0']; s.ell(66,46,60,30,L,'#241006').poly([[112,28],[140,32],[140,60],[112,64]],'#a86a34').ell(130,46,16,17,L,'#241006');
  for(let i=0;i<8;i++){ const x=20+i*12; for(const d of [-1,1]){ s.cap(x+6,46,x-4,46+d*(20-Math.abs(i-3.5)*2),1.6,1,['#6a3a18']); } } s.cap(16,46,112,46,2.6,2.6,['#6a3a18','#8a5020']);
  s.ell(88,50,13,13,['#4a1c14','#c86a50','#ffc0a0'],INK).ell(88,50,7,7,['#2a0808']); s.ell(136,48,o?11:8,o?13:9,['#5a1414','#e07a60','#ffd0b8'],INK).ell(137,48,o?7:4,o?9:4.6,['#240406']);
  for(const y of [31,38]) s.ell(120,y===31?31:60,4.6,5,['#fff6c0','#ffd23a'],INK).ell(121.6,y===31?31:60,1.6,3,['#200']); return s; })));

/* ---------- banen ---------- */
const M={calm:false}, winds=[], pores=[], grown=new Map(), spots=[], tanks=[];
const wind=(x0,y0,x1,y1,vx,bile)=>winds.push({x0:x0*T,y0:y0*T,x1:(x1+1)*T,y1:(y1+1)*T,vx,bile});
const pore=(c,a,b,ph,per=3)=>pores.push({c,a,b,ph,per}), liver=(a,b,c,d)=>fill(a,b,c,d,11);
const hang=(k,c,r)=>spawns.push({k,x:c*T+12,y:r*T+38});            // sidder i loftet under række r
const hole=(a,r,b,h,soft)=>{ carve(a,r,b,r+h-1); if(soft) liver(a,r,b,r+h-1); else one(a,r,b); };
function build(){
  winds.length=pores.length=spots.length=tanks.length=0; grown.clear(); const say=sign;
  /* 1. LEVERPORTEN: portåren og leverarterien blandes */
  carve(3,42,38,52); check(6,53); say(9,48.4,'LEVERPORTEN','blod ind, galde ud'); prop('triade',11,47); prop('triade',26,47); row(8,51,3); one(15,49,18); one(28,48,31);
  [[13,45],[19,47],[26,45],[33,46]].forEach(([c,r],i)=>sw('blod'+i,c,r,{blod:i,col:'#ff4f5f',do(w){ w.on=false; if(w.lock>time||flags.has('blod')) return; w.lock=time+.4; w.blue=!w.blue; blend(); }}));
  say(20,49.4,'BLANDINGEN','3 dele blå, 1 del rød'); enemy('fedt',30,53); L.work[0]=[35,53]; door('port',39,47,52,{text:'Blodet er blandet forkert: tre blå og én rød',col:'#ff7a8a'}); fill(39,42,39,46,1);
  /* sukkerlageret under porten: leveren gemmer sukker som glykogen */
  ladder(23,53,72); carve(7,62,57,72); carve(22,54,24,61); fill(23,53,23,72,10); say(26,68.4,'SUKKERLAGERET','glykogen til dårlige tider'); for(const [c,r,n] of [[10,71,6],[28,71,6],[40,68,4]]) row(c,r,n); arc(29,68,6,1.4); one(38,70,46); prop('sukker',12,73); prop('sukker',31,73); prop('sukker',50,73); enemy('fedt',44,73); enemy('gift',34,73); item('part',9,70); liver(48,62,50,72); item('gold',55,71); row(52,70,2);
  /* 2. PORTFELTET: terrasser op ad venstre side */
  carve(40,47,56,52); check(42,53); enemy('gift',49,53); row(44,51,3);
  carve(44,39,62,44); ladder(54,45,52); liver(52,39,52,44); say(45,41,'LEVERVÆV','skyd: det vokser ud igen'); enemy('stj',59,45); row(57,43,3);
  carve(48,31,66,36); ladder(47,37,44); carve(47,33,47,36); fill(47,37,47,44,10); enemy('fedt',57,37); liver(60,31,61,36); row(52,35,4);
  carve(52,23,70,28); ladder(64,29,36); hang('kupf',56,23); enemy('gift',60,29); item('dish',68,27); item('gold',69,27); liver(67,23,67,28);
  carve(56,16,74,20); ladder(54,21,28); carve(54,17,55,20); fill(54,21,54,28,10); enemy('stj',66,21); row(60,19,4); check(70,21);
  /* 3. SINUSOIDEN: blodstrømmen, sien og en arena */
  carve(60,6,148,13); ladder(73,14,20); check(76,14); say(62,9.4,'BLINDGYDE','blodet løber mod højre'); item('coffee',63,12); prop('kar',66,14); wind(78,6,138,13,58);
  say(78,9.4,'SIEN','hullerne åbner og lukker'); pore(85,6,13,0); row(87,12,3); enemy('gift',91,14); fill(94,14,101,16,3); mover(94,12,5,0,4.4,64); arc(94,10,8,1.2); pore(103,6,13,.9); hang('kupf',107,6); pore(111,6,13,1.8); enemy('stj',114,14); one(105,11,107); prop('kar',88,14); prop('kar',113,14);
  arena(117,137,4,[[['fedt',123,14],['fedt',132,14]],[['gift',122,14],['gift',128,14],['gift',133,14]],[['stj',127,14],['fedt',122,10],['gift',133,14]]],['coffee','part'],14); one(124,11,130);
  /* 4. BLODFALDET: ned ad højre side gennem gulve af væv */
  check(141,14); say(139.4,9.4,'NED','skyd gulvet væk'); carve(140,16,158,23); hole(144,14,147,2,1); enemy('stj',150,24); row(150,22,4);
  carve(146,26,164,33); hole(154,24,157,2,1); hang('kupf',151,26); enemy('fedt',150,34); arc(150,32,5,1);
  carve(150,36,170,45); hole(159,34,162,2,1); check(155,46); L.work[1]=[166,46]; say(152,41.4,'ZONE 1 SLUTTER','nu bliver ilten mindre'); enemy('gift',163,46); prop('triade',167,46);
  fill(171,40,172,45,12); carve(173,37,187,45); say(174,41.4,'A-VITAMIN','stjernecellernes forråd'); item('shield',177,44); item('adr',180,44); drain(182,26,187,45); carve(182,27,187,36); item('chest',183,28.2|0); for(const r of [40,36,32]) item('dish',185,r); one(182,30,183);
  carve(152,48,170,55); hole(152,46,154,2,1); enemy('stj',163,56); enemy('fedt',158,56); row(164,54,4);
  carve(144,58,164,65); hole(166,56,168,2,1); carve(164,58,168,65); hang('kupf',156,58); enemy('gift',150,66); row(151,64,4);
  carve(140,68,158,77); hole(145,66,148,2,1); enemy('gift',153,78); enemy('stj',149,78); carve(140,78,143,87); item('gold',157,76); one(155,75,158);
  /* 5. FEDTLEVEREN: dråber, der hopper, og blødt fedt over galden */
  carve(70,80,146,87); check(139,88); say(131,83.4,'FEDTLEVER','dråberne deler sig'); for(const c of [130,124,90,84]) enemy('fedt',c,88); fill(114,88,121,90,3); fill(114,86,115,87,9); fill(118,86,119,87,9); arc(113,84,8,1.4); prop('fedt',134,88); prop('fedt',109,88); prop('fedt',90,88); prop('fedt',80,88); enemy('stj',110,88); row(108,86,3);
  fill(98,86,99,87,1); check(101,88); say(95.6,82,'GALDEVENTILEN','åbner, når giften er væk'); fill(92,88,95,90,3); one(92,86,93); fill(102,88,106,89,6); doors.push({id:'ventil',c:-9,a:0,b:0}); hang('kupf',88,80); liver(78,80,79,87); item('atp',82,86);
  /* 6. ARVÆVET: den indre ring */
  carve(70,69,88,75); ladder(74,76,87); check(77,76); say(79,71.4,'ARVÆV','kun sprængning hjælper'); fill(81,69,81,75,12); enemy('stj',86,76); fill(88,69,88,75,1); row(83,74,3);
  carve(66,59,85,65); ladder(84,66,75); enemy('gift',76,66); hang('kupf',72,59); row(76,64,4);
  carve(64,49,80,55); ladder(67,56,65); enemy('fedt',74,56); fill(70,49,70,55,12); row(72,54,3);
  carve(66,39,82,45); ladder(78,46,55); enemy('stj',70,46); enemy('gift',74,46); item('coffee',80,44);
  carve(72,28,139,35); ladder(68,36,45); carve(68,30,71,35); fill(68,36,68,45,10); check(74,36); say(76,31.4,'STJERNECELLER','de spinder arvæv'); enemy('stj',84,36); fill(89,28,90,35,12); enemy('gift',95,36); pore(100,28,35,.4,2.6); enemy('stj',104,36); pore(109,28,35,1.7,2.6); fill(112,36,118,37,3); fill(114,36,115,37,1); arc(111,33,8,1); hang('kupf',122,28); enemy('gift',126,36); row(124,34,3); prop('ar',81,36); prop('ar',97,36); prop('ar',120,36);
  carve(98,18,112,24); fill(103,24,112,24,1); carve(98,25,102,27); drain(98,18,104,31); item('life',110,23); row(105,23,4); say(92,30.6,'DRÆNFELT','byg broer op');
  carve(132,36,139,50); one(132,36,136); one(132,41,135); one(136,46,139); carve(122,45,139,50); check(135,51); enemy('kupf',128,51); L.work[2]=[131,51];
  /* 7. CENTRALVENEN: sekskantet kammer med tre tanke. ADH gør giften værre, ALDH gør den harmløs */
  for(let r=40;r<=62;r++){ const k=Math.round(Math.abs(r-51)*.55); carve(87+k,r,121-k,r); } carve(118,45,121,50); fill(118,51,121,52,1); say(112.6,46.4,'AFGIFTNING','ADH først, så ALDH');
for(const [r,...q] of [[61,98,100,108,110],[59,102,106],[57,97,100,108,111],[55,102,106],[53,97,100,108,111],[51,92,95,113,116],[49,97,100,108,111],[47,102,106,91,94]]) for(let k=0;k<q.length;k+=2) one(q[k],r,q[k+1]);
  tank(0,113.5,61,113,46); tank(1,95,61,91,49.4); tank(2,104.5,54.4,104.5,43.6); enemy('gift',108,63); enemy('gift',100,63); fill(102,63,106,64,6); doors.push({id:'midte',c:-9,a:0,b:0}); carve(102,65,106,79); check(94,63);
  carve(102,88,106,98); fill(102,88,106,89,6);
  /* 8. GALDELØBET: strømmen bærer dig ud */
  carve(14,92,106,98); check(104,99); say(97,94.4,'GALDELØBET','strømmen bærer dig'); wind(14,92,100,98,-135,1);
  for(const [a,b] of [[86,91],[66,73],[42,48]]) fill(a,99,b,100,3); arc(86,95,6,1.6); arc(66,95,8,1.6); arc(42,95,7,1.6); one(69,97,70); fill(80,97,81,98,1); fill(56,97,57,98,1); row(76,97,3); fill(60,92,61,94,1); enemy('fedt',76,99); enemy('gift',52,99); hang('kupf',62,92); enemy('fedt',35,99); hang('kupf',29,92); item('gold',57,94); fill(24,92,25,98,12); say(28,94.4,'GALDESTEN','spræng den'); prop('sten',72,99); prop('sten',50,99); enemy('gift',20,99);
  carve(6,92,13,107); one(8,99,13); one(6,103,9); check(10,108); item('coffee',7,106);
  carve(12,102,143,107); wind(16,102,138,107,135,1); say(14,103.4,'UD MED GALDEN','hold øje med stenene'); for(const [a,b] of [[24,29],[46,53],[74,81],[104,111]]) fill(a,108,b,109,3); arc(24,104,6,1.4); arc(46,104,8,1.4); arc(74,104,8,1.4); arc(104,104,8,1.4); one(49,106,50); one(77,106,78); one(107,106,108);
  fill(36,106,37,107,1); fill(62,106,63,107,1); fill(90,106,91,107,1); liver(68,102,69,107); fill(98,102,99,107,12); enemy('gift',34,108); enemy('fedt',42,108); hang('kupf',56,102); enemy('stj',86,108); enemy('fedt',94,108); check(72,108); enemy('gift',117,108); enemy('stj',124,108); hang('kupf',130,102); prop('sten',40,108); prop('sten',66,108); prop('sten',95,108); prop('sten',120,108); item('shield',133,106); check(140,108); say(133.4,103.4,'LEVERIKTEN','har suget sig fast');
  /* 9. LEVERIKTEN */
  carve(144,103,145,107); carve(146,96,170,107); one(149,104,152); one(164,104,167); item('coffee',158,106); item('adr',150,102); item('atp',166,102); carve(171,103,178,107); fill(171,103,171,107,6); prop('exit',175,108);
  for(let c=5;c<COLS-3;c+=6) for(let r=4;r<ROWS-4;r++) if(at(c,r)===0&&at(c,r-1)===1&&!at(c,r+1)&&!at(c,r+2)&&!at(c,r+3)) spots.push([c*T+12,r*T]);
}
/* ---------- blandingen: tre blå og én rød ---------- */
const taps=()=>switches.filter(w=>w.blod!==undefined);
function blend(){ let n=0; for(const w of taps()){ w.col=w.blue?'#4f8cff':'#ff4f5f'; if(w.blue) n++; } popup(P.x,P.y-66,`${n} blå og ${4-n} røde`,n===3?'#7dffb0':'#ffb0b8'); tone(240+n*80,.14,'triangle',.1,300+n*80); if(n===3) setFlag('blod'); }
/* ---------- tankene: ADH laver alkohol om til acetaldehyd, som er farligere. ALDH gør det til harmløs acetat ---------- */
const TID=12;
function tank(i,c1,r1,c2,r2){ const q={i,x:c1*T,y:r1*T,x2:c2*T,y2:r2*T,st:0,t:0}; tanks.push(q);
  sw('adh'+i,c1-.5,r1-.5,{hide:1,col:'#4f9cff',do(w){ w.on=true; if(q.st) return; q.st=1; q.t=TID/(DF.k==='mareridt'?1.3:1)*(DF.k==='let'?1.4:1); popup(w.x,w.y-26,'ADH: nu er den farligere!','#ff8a7a'); tone(200,.5,'sawtooth',.1,520); shake=5; }});
  sw('ald'+i,c2-.5,r2-.5,{hide:1,pulse:true,col:'#ffb03a',do(w){ if(q.st!==1){ w.on=false; if(!(w.note2>time)){ w.note2=time+1.5; popup(w.x,w.y-26,q.st?'Den er ren':'Skyd ADH først','#ffd86a'); } return; } clean(q); }}); }
function clean(q,quiet){ q.st=2; q.t=0; flags.add('tank'+q.i); const n=tanks.filter(t=>t.st===2).length; if(!quiet){ popup(q.x2,q.y2-26,`ALDH: ren acetat! ${n} af 3`,'#7dffb0'); [0,4,7].forEach((k,j)=>tone(440*2**(k/12),.2,'triangle',.12,0,j*.08)); puff(q.x,q.y,40,['#7dffb0','#fff','#94d8ff'],200); spawn={x:94.5*T,y:63*T}; } if(n===3) setFlag('ren',quiet); }
function burst(q){ q.st=0; for(const w of switches) if(w.id==='adh'+q.i) w.on=false; popup(q.x,q.y-40,'For sent! Giften slipper ud','#ff7a6a'); noise(.4,.2,700); shake=9; puff(q.x,q.y,40,['#ff7a6a','#ffd0c0','#d8283c'],220);
  for(let i=0;i<8;i++) spores.push({x:q.x,y:q.y-8,vx:Math.cos(i*.785)*110,vy:Math.sin(i*.785)*110,g:0,t:1.8}); if(enemies.filter(e=>e.k==='gift'&&e.red&&Math.abs(e.x-q.x)<500).length<2){ const m=makeEnemy('gift',q.x,q.y+20); m.red=m.minion=true; m.stun=.5; enemies.push(m); } }
const midte=q=>{ openDoor('midte',q); openDoor('ventil',q); fill(102,63,106,64,0); fill(102,88,106,89,0); };
Object.assign(EFFECT,{
  blod(q){ taps().forEach((w,i)=>{ if(q) w.blue=i!==3; w.col=w.blue?'#4f8cff':'#ff4f5f'; w.on=true; }); openDoor('port',q); if(!q){ banner={t:4.5,h:'BLODET ER BLANDET',s:'Tre dele fra tarmen og én fra hjertet. Leveren vågner',c:'#ff9aa4'}; shake=6; tone(70,.3,'sine',.2,50); tone(70,.3,'sine',.2,50,.25); } },
  ren(q){ midte(q); if(!q){ banner={t:5,h:'GIFTEN ER VÆK',s:'Galdeventilen er åben. Hop ned gennem midten',c:'#c8f04a'}; shake=12; noise(.7,.2,600); } }
});
/* ---------- levervævet vokser ud igen ---------- */
function shot(c,r){                  // et skud fjerner et lille stykke
  let n=0; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) if(at(c+a,r+b)===11){ setT(c+a,r+b,0); grown.set((r+b)*COLS+c+a,5.5+Math.random()*.8); n++; if(n<6) puff((c+a)*T+12,(r+b)*T+12,5,['#c86a58','#8a3a34','#ffb8a0'],120,{s:5}); }
  if(n){ noise(.09,.08,900); if(!taught.has('væv')){ taught.add('væv'); popup(c*T+12,r*T-20,'Skynd dig: det vokser ud igen','#ffd86a'); } }
}
const inTile=(c,r)=>Math.abs(P.x-c*T-12)<12+W0+2&&P.y>r*T-1&&P.y-P.h<(r+1)*T+2;
const openAt=q=>M.calm||(((time+q.ph)%q.per+q.per)%q.per)<q.per*.52, soon=q=>!openAt(q)&&(((time+q.ph+.4)%q.per+q.per)%q.per)<.4;
function reset(){ grown.clear(); for(const q of tanks){ q.st=0; q.t=0; } for(const w of taps()){ w.blue=false; w.col='#ff4f5f'; } for(const q of pores) q.shut=undefined; }
function sync(){ for(const q of tanks) if(flags.has('tank'+q.i)){ q.st=2; for(const w of switches) if(w.id==='adh'+q.i||w.id==='ald'+q.i) w.on=true; } }
function update(){
  const dt=1/60, c=P.x/T, r=P.y/T, f=(k,v)=>{ if(v&&!flags.has(k)) setFlag(k); };
  f('portal',c>62&&c<90&&r<15); f('sinus',c>139&&r<30); f('fald',r>79&&c>125); f('fedt',c<86&&r>65&&r<78); f('ar',c<126&&c>87&&r>39&&r<64&&flags.has('fedt')); f('ned',r>90&&c>90&&c<110); f('loeb',c<14&&r>95);
  if(M.calm){ for(let i=0;i<tiles.length;i++) if(tiles[i]===11||tiles[i]===13) tiles[i]=0; } else
  for(const [i,t] of grown){ const n=t-dt, a=i%COLS, b=i/COLS|0; if(n>0){ grown.set(i,n); continue; } if(inTile(a,b)||enemies.some(e=>Math.abs(e.x-a*T-12)<e.w+12&&e.y>b*T&&e.y-e.h<(b+1)*T)){ grown.set(i,.12); continue; } grown.delete(i); tiles[i]=11; if(vis(a*T,b*T)) puff(a*T+12,b*T+12,2,['#ffb8a0','#c86a58'],40); }
  for(const q of pores){ const sh=!openAt(q); if(sh===q.shut&&!q.wait) continue; q.wait=false; for(let y=q.a;y<=q.b;y++){ if(sh&&inTile(q.c,y)){ q.wait=true; continue; } setT(q.c,y,sh?13:0); } q.shut=sh; if(vis(q.c*T,(q.a+q.b)/2*T,40)) tone(sh?150:230,.1,'sine',.05,sh?90:330); }
  for(const q of tanks) if(q.st===1&&!M.calm){ const a=q.t; q.t-=dt; if(Math.ceil(a*2)!==Math.ceil(q.t*2)) tone(q.t<4?1300:900,.03,'square',.03); if(q.t<=0) burst(q); }
  if(M.calm) return;
  for(const w of winds) if(P.x>w.x0&&P.x<w.x1&&P.y-20>w.y0&&P.y-20<w.y1&&!P.lad){ const nx=P.x+w.vx*dt, q=nx+Math.sign(w.vx)*(W0+1); if(free(q,P.y-4)&&free(q,P.y-24)&&free(q,P.y-P.h+2)) P.x=nx; }
}

/* ---------- monstrene ---------- */
const {gravity,stars}=LAB;
Object.assign(LAB.foe,{
  // Fedtdråben hopper som en bold og deler sig, når den springer
  fedt(e,dt,dx,dy){ if(e.size===undefined){ e.size=2; e.vx=(dx<0?-1:1)*70*D.spd; } e.push=0; e.a=(e.a||0)+dt; e.sq=Math.max(0,(e.sq||0)-dt*4); e.vy=Math.min(500,(e.vy||0)+620*dt); const nx=e.x+e.vx*dt, s=Math.sign(e.vx); if(!free(nx+s*e.w,e.y-8)||!free(nx+s*e.w,e.y-e.h+4)||!e.arena&&!e.minion&&(nx-e.hx)*s>190) e.vx*=-1; else e.x=nx;
    const ny=e.y+e.vy*dt; if(e.vy<0&&!free(e.x,ny-e.h)){ e.vy=60; } else if(e.vy>0){ const r=Math.floor(ny/T), k=at(Math.floor(e.x/T),r); if((isSolid(k)||k===3||k===2&&e.y<=r*T+1)){ e.y=r*T; e.vy=-(e.size>1?330:270); e.sq=1; if(vis(e.x,e.y)) tone(e.size>1?120:210,.08,'sine',.05,70); return; } } e.y=ny; e.dir=e.vx<0?-1:1; },
  // Stjernecellen kaster en tråd, der hiver dig ind. Dash river den over, og et skud får den til at slippe
  stj(e,dt,dx,dy){ e.push=0; e.a=(e.a||0)+dt; e.t-=dt; e.dir=dx<0?-1:1; const see=Math.hypot(dx,dy)<250&&sees(e.x,e.y-26,P.x,P.y-24);
    if(e.st==='idle'){ if(see&&e.t<=0){ e.st='sigt'; e.t=.65/Math.sqrt(D.rate); e.old=e.hp; tone(500,.5,'triangle',.05,900); } }
    else if(e.st==='sigt'){ if(!see) e.st='idle'; else if(e.t<=0){ e.st='hiv'; e.t=2.4; e.old=e.hp; tone(700,.15,'sawtooth',.06,200); } }
    else { const l=Math.hypot(dx,dy); if(e.t<=0||P.dashT>0||e.hp<e.old||!see||respawnT>0){ if(P.dashT>0||e.hp<e.old) puff(P.x,P.y-24,12,['#ffe6a8','#f4b848'],140); e.st='idle'; e.t=1.7/D.rate; return; } if(M.calm||P.lad) return; const nx=P.x-Math.sign(dx)*105*Math.min(1.3,D.spd)*dt, q=nx-Math.sign(dx)*(W0+1); if(l>20&&free(q,P.y-4)&&free(q,P.y-P.h+2)) P.x=nx; } },
  // Giften kræver to skridt: skudt første gang bliver den rød og farligere, anden gang harmløs
  gift(e,dt,dx,dy){ const R1=e.red; gravity(e,dt); e.a=(e.a||0)+dt; e.t-=dt; const see=Math.abs(dx)<(R1?420:200)&&Math.abs(dy)<130; if(see&&Math.abs(dx)>8) e.dir=Math.sign(dx); const v=(R1?128:38)*D.spd, nx=e.x+e.dir*v*dt, c=Math.floor((nx+e.dir*15)/T), r=Math.round(e.y/T), air=e.vy<0||!stand(at(Math.floor(e.x/T),Math.floor((e.y+2)/T)));
    if(!isSolid(at(c,Math.floor((e.y-6)/T)))&&(air||stand(at(c,r))||R1&&see&&at(c,r+1)===0)) e.x=nx; else if(!see) e.dir*=-1; else if(R1&&!air&&e.t<=0){ e.vy=-330; e.t=.7; }
    if(R1&&see&&!air&&e.t<=0&&(dy<-30||Math.abs(dx)<90)){ e.vy=-300; e.t=1.1/D.rate; } if(R1&&Math.random()<dt*8) puff(e.x,e.y-20,1,['#ff7a6a'],30,{g:-60}); },
  // Kupffercellen sidder fast i karvæggen og griber ud med en lang arm
  kupf(e,dt,dx,dy){ e.push=0; e.a=(e.a||0)+dt; e.t-=dt; e.up=!isSolid(at(Math.floor(e.x/T),Math.floor((e.y+2)/T))); const by=e.y-(e.up?24:20), ax=P.x-e.x, ay=P.y-24-by, d=Math.hypot(ax,ay); e.dir=dx<0?-1:1;
    if(e.st==='idle'){ e.l=0; if(d<205&&e.t<=0&&sees(e.x,by+(e.up?8:-6),P.x,P.y-24)){ e.st='sigt'; e.t=.6/Math.sqrt(D.rate); e.q=Math.atan2(ay,ax); tone(260,.4,'triangle',.06,520); } }
    else if(e.st==='sigt'){ if(e.t>.22) e.q=Math.atan2(ay,ax); if(e.t<=0){ e.st='grib'; e.t=.5; tone(180,.2,'sawtooth',.07,90); } }
    else if(e.st==='grib'){ e.l=Math.min(200,e.l+900*dt); if(!free(e.x+Math.cos(e.q)*e.l,by+Math.sin(e.q)*e.l)) e.l=Math.max(20,e.l-900*dt); if(e.t<=0) e.st='hjem'; }
    else { e.l-=330*dt; if(e.l<=0){ e.l=0; e.st='idle'; e.t=1.3/D.rate; } }
    if(e.l>24&&respawnT<=0){ const u=clamp(ax*Math.cos(e.q)+ay*Math.sin(e.q),20,e.l), px=e.x+Math.cos(e.q)*u, py=by+Math.sin(e.q)*u; if(Math.abs(P.x-px)<W0+7&&py>P.y-P.h-5&&py<P.y+5) hurt(ax<0?1:-1); } },
  ikte:fluke
});
LAB.gone.fedt=e=>{ if(e.size>1) for(const s of [-1,1]){ const m=makeEnemy('fedt',e.x+s*14,e.y-8); Object.assign(m,{size:1,w:12,h:26,hp:2,max:2,vx:s*100*D.spd,vy:-240,minion:true,arena:e.arena}); enemies.push(m); } };
LAB.gone.gift=e=>{ if(e.red){ popup(e.x,e.y-50,'Harmløs acetat','#7dffb0'); puff(e.x,e.y-20,16,['#7dffb0','#fff'],90,{g:-40}); return; } const m=makeEnemy('gift',e.x,e.y); m.red=m.minion=true; m.arena=e.arena; m.stun=.45; m.vy=-200; enemies.push(m); popup(e.x,e.y-54,taught.has('gift')?'Værre!':'Halvt nedbrudt er værre: skyd igen!','#ff8a7a'); taught.add('gift'); tone(300,.3,'sawtooth',.08,700); };
/* ---------- Leverikten: to sugekopper, én til at holde fast med og én til at æde med ---------- */
const FLB=()=>(18+BY)*T, Ql=()=>(173+BX)*T+70, Qr=()=>(198+BX)*T-70, TOP=()=>97*T;
function fluke(e,dt){
  const r=e.hp<e.max*.45, F=FLB(), dx=P.x-e.x; e.t-=dt; e.a=(e.a||0)+dt; e.push=0; const shock=()=>{ shake=9; noise(.25,.2,500); tone(60,.3,'sine',.25,30); for(const s of [-1,1]) spores.push({x:e.x+s*50,y:F-9,vx:s*(r?195:155),vy:0,g:0,t:2.3,wave:true}); };
  if(e.st==='fall'){ e.vy+=800*dt; e.y+=e.vy*dt; if(e.y>=F){ e.y=F; e.vy=0; e.st='hvil'; e.t=r?.55:.85; e.top=false; shock(); } }
  else if(e.st==='hvil'){ e.dir=dx<0?-1:1; if(e.t<=0){ const n=(e.n=(e.n||0)+1)%4; if(n===1||n===3){ e.st='kryb'; e.t=n===1?1.7:2.2; } else if(n===2){ e.st='sug0'; e.t=.6; tone(110,.6,'sawtooth',.08,240); } else { e.st='op'; e.vy=-560; tone(140,.3,'square',.1,420); } } }
  else if(e.st==='kryb'){ e.i=((e.i||0)+dt*(r?1.9:1.5))%1; if(e.i<dt*2) e.dir=dx<0?-1:1; const v=e.i<.5?0:(r?330:255); e.x=clamp(e.x+e.dir*v*dt,Ql(),Qr()); if(e.t<=0){ e.st='hvil'; e.t=r?.4:.7; e.i=0; } }      // målerlarve: sæt fast, stræk ud, træk efter
  else if(e.st==='sug0'){ e.dir=dx<0?-1:1; if(e.t<=0){ e.st='sug'; e.t=2.1; e.soft=true; } }
  else if(e.st==='sug'){ if(dx*e.dir>0&&!M.calm){ const nx=P.x-e.dir*(r?120:98)*dt, q=nx-e.dir*(W0+1); if(free(q,P.y-4)&&free(q,P.y-P.h+2)) P.x=nx; } if(e.t<=0){ e.soft=false; for(let i=0;i<(r?6:4);i++) spores.push({x:e.x+e.dir*60,y:e.y-44,vx:e.dir*(70+i*58),vy:-210-i*18,g:430,t:3}); tone(200,.2,'sawtooth',.1,80); e.st='hvil'; e.t=.8; } }
  else if(e.st==='op'){ e.y+=e.vy*dt; if(e.y-70<=TOP()){ e.y=TOP()+70; e.top=true; e.st='loft'; e.t=r?1.5:2.1; } }
  else if(e.st==='loft'){ e.x=clamp(e.x+clamp((P.x-e.x)*2.4,-1,1)*(r?215:170)*dt*Math.min(1,Math.abs(dx)/30),Ql(),Qr()); e.dir=dx<0?-1:1; if(r&&Math.floor(e.t*2)!==Math.floor((e.t+dt)*2)) spores.push({x:e.x,y:e.y-10,vx:0,vy:40,g:380,t:3}); if(e.t<=0){ e.st='slip'; e.t=.4; tone(800,.3,'triangle',.07,300); } }
  else if(e.st==='slip'){ if(e.t<=0){ e.st='fall'; e.vy=180; if(r&&enemies.filter(q=>q.minion).length<2){ const m=makeEnemy('gift',clamp(e.x+(e.x>(Ql()+Qr())/2?-150:150),Ql(),Qr()),F); m.minion=true; enemies.push(m); } } }
}
const spin=(x,y,a,b)=>{ const l=Math.hypot(a-x,b-y), nx=-(b-y)/l, ny=(a-x)/l; for(const [w,c] of [[4.4,'#7a4a14'],[2.2,'#ffe6a8']]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(x,y); for(let i=1;i<9;i++){ const q=Math.sin(i*2.2+time*20)*2.4; ctx.lineTo(lerp(x,a,i/9)+nx*q,lerp(y,b,i/9)+ny*q); } ctx.lineTo(a,b); ctx.stroke(); } };
Object.assign(LAB.draw,{
  fedt(e,im){ const k=e.size===1?.56:1, q=(e.sq||0)*.24; draw(im(fedt[e.sq>.3?1:0]),e.x,e.y,28,49,e.dir,(1+q)*k,(1-q)*k); stars(e); light(e.x,e.y-22*k,60*k+14,'#ffd880',.9,.14); },
  stj(e,im){ const o=e.st!=='idle', j=e.st==='sigt'?rnd(-1.3,1.3):0, b=1+.03*Math.sin((e.a||0)*3); if(e.st==='hiv') spin(e.x+e.dir*10,e.y-26,P.x,P.y-24); draw(im(stj[+o]),e.x+j,e.y+3,38,66,e.dir,b,2-b); if(e.st==='sigt'){ ctx.globalAlpha=.6; circ(P.x,P.y-24,22+e.t*30,'#ffd080'); ctx.globalAlpha=1; } stars(e); light(e.x,e.y-28,64,'#ffc060',.9,.16); },
  gift(e,im){ const b=1+.07*Math.sin((e.a||0)*(e.red?14:6)+e.seed); draw(im(gift[+!!e.red]),e.x,e.y+1,20,47,e.dir,b,2-b); stars(e); light(e.x,e.y-20,e.red?70:50,e.red?'#ff5a4a':'#6fc0ff',.9,e.red?.28:.16); },
  kupf(e,im){ const by=e.y-(e.up?24:20); if(e.st==='sigt'){ ctx.strokeStyle='#8cd0a077'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(e.x,by); ctx.lineTo(e.x+Math.cos(e.q)*200,by+Math.sin(e.q)*200); ctx.stroke(); }
    if(e.l>4){ const X=e.x+Math.cos(e.q)*e.l, Y=by+Math.sin(e.q)*e.l; ctx.lineCap='round'; for(const [w,c] of [[15,INK],[12,'#4a8a68'],[5,'#8cd0a0']]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(e.x,by); ctx.lineTo(X,Y); ctx.stroke(); } for(const d of [-.7,0,.7]){ dot(ctx,INK,X+Math.cos(e.q+d)*9,Y+Math.sin(e.q+d)*9,6); dot(ctx,'#8cd0a0',X+Math.cos(e.q+d)*9,Y+Math.sin(e.q+d)*9,4.8); } }
    draw(im(kupf[e.st==='idle'?0:1]),e.x,e.up?e.y-38:e.y+1,30,41,e.dir,1,e.up?-1:1); stars(e); light(e.x,by,60,'#8cffb0',.8,.14); },
  ikte(e,im){ const k=e.st==='kryb'?(e.i<.5?1-.3*Math.sin(e.i*6.28):1+.22*Math.sin((e.i-.5)*6.28)):e.st==='op'||e.st==='fall'?.82:1+.02*Math.sin(e.a*3), o=e.st==='sug'||e.st==='sug0', y=e.y-34, j=e.st==='sug0'||e.st==='slip'?rnd(-2,2):0; draw(im(ikte[+o]),e.x+j,e.top?e.y-36:y,75,46,e.dir,k*1.05,(2-k)*(e.top?-1:1));
    if(e.st==='sug') for(let i=0;i<9;i++){ const q=1-(time*1.3+i/9)%1; ctx.globalAlpha=1-q; rr(ctx,'#ffe8a0',e.x+e.dir*(66+q*170)-9,e.y-36+(i-4)*q*12,18,1.8,.9); } ctx.globalAlpha=1; if(e.st==='loft'||e.st==='slip'){ ctx.globalAlpha=.4+.25*Math.sin(time*16); rr(ctx,'#ff8a7a',e.x-48,FLB()-3,96,5,2.5); ctx.globalAlpha=1; } light(e.x,e.y-36,150,o?'#ff9a6a':'#ffd080',.95,.18); }
});
const circ=(x,y,r,c)=>{ ctx.strokeStyle=c; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke(); };

/* ---------- det, der bevæger sig i rummene ---------- */
function scene(){
  for(const [x,y] of spots) if(vis(x,y,200)){ const k=.86+.14*Math.sin(time*1.4+x), g=y>89*T; dot(ctx,'#4a1c14',x,y+2,8); dot(ctx,g?'#d8f070':'#ffd0a0',x,y+3,5.4); dot(ctx,'#fff8e0',x-1.4,y+2,2.2); light(x,y+52,190,g?'#e8f0a0':'#ffd8b8',.62*k,.03); light(x,y+4,34,g?'#d8f070':'#ffc890',.8,.3); }
  for(const w of winds){ if(w.x1<cam.x||w.x0>cam.x+VW||w.y1<cam.y||w.y0>cam.y+VH) continue; const s=Math.sign(w.vx), a=Math.max(w.x0,cam.x-50), b=Math.min(w.x1,cam.x+VW+50), L0=b-a, H=w.y1-w.y0;      // blodlegemer driver ind, galdedråber driver ud
    for(let i=0;i<L0/38;i++){ const v=Math.abs(w.vx)*(.9+(i*7%5)*.12), x=w.x0+(((i*.618%1)*L0+s*time*v-(w.x0-a)*0)%L0+L0)%L0+(a-w.x0), y=w.y0+12+(i*47%(H-24))+Math.sin(time*2+i)*5; if(!free(x,y)) continue; ctx.save(); ctx.translate(x,y); ctx.rotate(Math.sin(time*1.4+i)*.6); if(w.bile){ ctx.globalAlpha=.55; rr(ctx,'#a8c030',-13,-2,26,4,2); rr(ctx,'#f0ff9a',-8,-1.4,14,1.4,.7); } else { ctx.globalAlpha=.75; rr(ctx,'#7a1420',-9,-5,18,10,5); rr(ctx,'#d83a48',-8,-4,16,8,4); rr(ctx,'#a01c2c',-4,-2,8,4,2); } ctx.restore(); ctx.globalAlpha=1; } }
  for(const q of pores){ const X=q.c*T, y0=q.a*T, y1=(q.b+1)*T; if(!vis(X,(y0+y1)/2,140)) continue; const o=!q.shut, c=o?'#7dffb0':soon(q)?'#ffd23a':'#ff7a6a'; for(const y of [y0+3,y1-3]){ dot(ctx,INK,X+12,y,7); dot(ctx,c,X+12,y,5); light(X+12,y,50,c,.9,.25); } if(o){ ctx.globalAlpha=.25; for(let y=y0+14;y<y1-8;y+=17) circ(X+12,y,6,'#ffd0c0'); ctx.globalAlpha=1; } }
  for(const w of taps()) if(vis(w.x,w.y,90)){ const c=w.blue?'#3a6ad8':'#d8303f'; R(ctx,INK,w.x-6,42*T,12,w.y-42*T-12); R(ctx,c,w.x-4.4,42*T,8.8,w.y-42*T-12); R(ctx,'#ffffff44',w.x-2.6,42*T,2,w.y-42*T-12); for(let i=0;i<4;i++) dot(ctx,'#ffffff88',w.x,42*T+((time*50+i*22)%Math.max(8,w.y-42*T-16)),1.8); }
  for(const q of tanks) if(vis(q.x,q.y,170)||vis(q.x2,q.y2,170)){ const c=['#4f9cff','#ff4a3a','#7dffb0'][q.st], s=Math.sin(time*3+q.i)*2;
    ctx.globalAlpha=.55; ctx.strokeStyle=c; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(q.x,q.y-20); for(let n=1;n<=12;n++){ const k=n/12; ctx.lineTo(lerp(q.x,q.x2,k)+Math.sin(k*3.14)*18,lerp(q.y-20,q.y2+14,k)); } ctx.stroke(); ctx.globalAlpha=1; if(q.st===1){ const k=time*1.4%1; dot(ctx,'#fff',lerp(q.x,q.x2,k),lerp(q.y,q.y2,k),2.4); }
    rr(ctx,INK,q.x-19,q.y-25,38,50,12); rr(ctx,'#e8f6fb',q.x-17.4,q.y-23.4,34.8,46.8,11); rr(ctx,'#182038',q.x-15,q.y-21,30,42,9); rr(ctx,c,q.x-14,q.y-12+s,28,31-s,8); rr(ctx,'#ffffff66',q.x-10,q.y-16,4,28,2); text(['ADH','FARLIG','REN'][q.st],q.x,q.y+3,9,'#fff','center',700); light(q.x,q.y,80,c,1,.3); if(q.st===1){ rr(ctx,INK,q.x-24,q.y-37,48,7,3); rr(ctx,'#ffd23a',q.x-23,q.y-36,46*q.t/TID,5,2); for(let i=0;i<3;i++) dot(ctx,'#ff9a8a',q.x+Math.sin(time*5+i*2)*9,q.y-24-(time*40+i*14)%30,2.4); }
    const d=q.st===1; dot(ctx,INK,q.x2,q.y2,15); dot(ctx,d?'#ffb03a':q.st?'#7dffb0':'#6a5a48',q.x2,q.y2,13); dot(ctx,INK,q.x2,q.y2,10); text(q.st===2?'OK':'ALDH',q.x2,q.y2+3,8.5,d?'#ffd86a':'#cfe0ff','center',700); shape(ctx,'#4fd8ff',[[q.x2+2,q.y2-26],[q.x2-5,q.y2-18],[q.x2,q.y2-18],[q.x2-2,q.y2-11],[q.x2+5,q.y2-20],[q.x2,q.y2-20]]); light(q.x2,q.y2,d?90:46,d?'#ffb03a':'#8fb0d0',1,d?.35:.12); }
}

/* ---------- vævet: rækker af sekskantede leverceller med kerne. Fedt, ar og galde sætter spor efter, hvor man er ---------- */
const BANDS=[[112,'#38100e'],[78,'#4e1a16'],[50,'#6e2a22'],[28,'#964034'],[13,'#c4685200'],[13,'#c46852'],[4.5,'#ffc0a0']];
const kind=(c,r)=>r>89?'galde':r>77&&c>66&&c<151?'fedt':c>62&&c<141&&r>15&&r<78&&!(c>86&&c<122&&r>38&&r<66)?'ar':'';
function* flesh(g,i,j){
  const W=(c,r)=>bt(c,r)===1, c0=i*CT-3, c1=i*CT+CT+2, r0=Math.max(-1,j*CR-3), r1=Math.min(ROWS,(j+1)*CR+3), h=(c,r)=>((c*73+r*151)%97+97)%97/97, E1=[]; g.save(); g.lineCap='round'; g.lineJoin='round'; const path=new Path2D(), k=8;
  for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) if(W(c,r)){ const u=!W(c,r-1), d=!W(c,r+1), l=!W(c-1,r), q=!W(c+1,r), X=c*T, Y=r*T; path.roundRect(X-(l?0:.3),Y-(u?0:.3),T+(l?0:.3)+(q?0:.3),T+(u?0:.3)+(d?0:.3),[u&&l?k:0,u&&q?k:0,d&&q?k:0,d&&l?k:0]); if(u) E1.push([X,Y,X+T,Y,0,c,r]); if(d) E1.push([X,Y+T,X+T,Y+T,1,c,r]); if(l) E1.push([X,Y,X,Y+T,2,c,r]); if(q) E1.push([X+T,Y,X+T,Y+T,3,c,r]); }
  yield; g.clip(path); R(g,'#2c0c0c',c0*T,r0*T,(c1-c0+1)*T,(r1-r0+1)*T);
  for(const [w,col] of BANDS){ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); for(const [a,b,c,d] of E1){ g.moveTo(a,b); g.lineTo(c,d); } g.stroke(); } yield;
  // cellerne
  const hw=30, hh=26; for(let y=Math.floor(r0*T/hh);y<=r1*T/hh+1;y++){ for(let x=Math.floor(c0*T/hw)-1;x<=c1*T/hw+1;x++){ const X=(x+(y&1?.5:0))*hw, Y=y*hh, q=h(x,y), t=kind(X/T,Y/T); g.beginPath(); for(let a=0;a<6;a++){ const A=a*1.0472+.5236, u=X+Math.cos(A)*15.6, v=Y+Math.sin(A)*15.6; a?g.lineTo(u,v):g.moveTo(u,v); } g.closePath(); g.fillStyle=t==='fedt'?'#ffd07a1c':t==='galde'?'#c8e04a18':t==='ar'?'#e8d0d812':'#ff9a7a16'; if(q>.35) g.fill(); g.strokeStyle='#00000040'; g.lineWidth=2.2; g.stroke(); g.strokeStyle='#ffc0a01c'; g.lineWidth=.9; g.stroke();
      if(t==='fedt'&&q>.4){ dot(g,'#8a5a1888',X,Y,9.6); dot(g,'#f0c86acc',X,Y,8.4); dot(g,'#fff4ccaa',X-2.6,Y-2.8,2.6); } else { dot(g,'#2a081299',X+1,Y+1,4.6); dot(g,t==='galde'?'#8a9a30aa':'#a8506a99',X,Y,4); dot(g,'#ffd0d066',X-1.2,Y-1.2,1.2); if(q>.88) dot(g,'#2a081299',X+7,Y+3,3); } } if(y%4===0) yield; }
  for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++) if(W(c,r)&&kind(c,r)==='ar'&&h(c,r)>.55){ const X=c*T, Y=r*T, q=h(r,c); g.strokeStyle='#f0dce066'; g.lineWidth=1.6+q*2.4; g.beginPath(); g.moveTo(X-24,Y+q*22); g.bezierCurveTo(X,Y-12+q*30,X+22,Y+26-q*24,X+50,Y+12*q); g.stroke(); }
  for(const [x,y,,,s,c,r] of E1){ const gl=kind(c,r)==='galde'; if(s===0){ R(g,gl?'#e8ff8a':'#ffe0cc',x,y,T,1.6); if(gl) R(g,'#a8c03066',x,y+1.6,T,4); } else if(s===1) grad(g,x,y-14,T,14,'#00000000','#00000066'); }
  g.restore(); yield;
  for(let c=c0+2;c<=c1-2;c++) for(let r=Math.max(0,r0);r<Math.min(ROWS,r1);r++){ const t=bt(c,r), X=c*T, Y=r*T;
    if(t===2){ const a=bt(c-1,r)!==2, b=bt(c+1,r)!==2, x=X+(a?0:-.4), w=T+(a?0:.4)+(b?0:.4); g.fillStyle='#4a1c14'; g.beginPath(); g.roundRect(x,Y,w,10,[a?5:0,b?5:0,b?5:0,a?5:0]); g.fill(); g.fillStyle='#ffcf8a'; g.beginPath(); g.roundRect(x+(a?1:0),Y+.6,w-(a?1:0)-(b?1:0),5.6,[a?4:0,b?4:0,2,2]); g.fill(); R(g,'#fff6dc',x+(a?4:0),Y+1,w-(a?4:0)-(b?4:0),1.2); for(let q=0;q<3;q++) dot(g,'#b0603c',X+4+q*8,Y+7.6,1.5); }
    if(t===10){ if(W(c-1,r)&&W(c+1,r)) R(g,'#200808',X,Y,T+.4,T+.4); for(const u of [4,20]){ R(g,'#4a1c14',X+u-2.6,Y,5.2,T+.4); R(g,'#ffc890',X+u-1.5,Y,3,T+.4); } for(const v of [4,12,20]){ rr(g,'#4a1c14',X+3,Y+v-1,18,4.4,2); rr(g,'#fff0d0',X+4,Y+v-.6,16,2.8,1.4); } } }
}
function tile(t,c,r,X,Y){
  if(t===11){ const q=((c*37+r*61)%13)/13, b=Math.sin(time*2.2+c*.7+r)*.7; rr(ctx,'#5a1c1a',X-.6,Y-.6,T+1.2,T+1.2,6); rr(ctx,'#c05848',X+.8,Y+.8,T-1.6+b*.4,T-1.8,6); rr(ctx,'#ea8c74',X+3,Y+2.6,T-8,8,4); dot(ctx,'#6a2038',X+12+q*3,Y+14+b,4.4); dot(ctx,'#ff9ab4',X+11+q*3,Y+13+b,1.9); if((c+r)%3===0) light(X+12,Y+12,36,'#ff9a80',.7,.1); return true; }
  if(t===13){ rr(ctx,'#4a1622',X+2,Y-1,20,T+2,4); rr(ctx,'#c04a58',X+3.6,Y,16.8,T,4); for(const v of [6,18]){ dot(ctx,'#5a1626',X+12,Y+v,4.6); dot(ctx,'#ff9a9a',X+12,Y+v,2.2); } return true; }
  if(t===6){ const d=doors.find(q=>q.c===c&&r>=q.a&&r<=q.b), col=d?.col||(r>60&&c>100&&c<108?'#c8f04a':'#ff9a80'); rr(ctx,'#3a100e',X-1,Y-.6,T+2,T+1.2,3); rr(ctx,'#8a3a30',X+1,Y+.6,T-2,T-1.6,5); rr(ctx,'#e08a70',X+4,Y+3,T-9,4,2); dot(ctx,INK,X+12,Y+14,4.4); dot(ctx,col,X+12,Y+14,3); light(X+12,Y+13,38,col,.9,.2); return true; }
  if(t===9){ const q=crumb.get(r*COLS+c), j=q?rnd(-.8,.8):0; dot(ctx,'#a8741c',X+12+j,Y+12,12.4); dot(ctx,'#f0c050',X+12+j,Y+12,11); dot(ctx,'#fff4c8',X+8+j,Y+7,3.4); light(X+12,Y+10,34,'#ffd880',.6,.08); return true; }
  if(t===12){ const n=seeded(c*31+r*7), st=r>89; rr(ctx,st?'#2a3010':'#5a4a4e',X-.5,Y-.5,T+1,T+1,st?6:2); rr(ctx,st?'#7a8a2c':'#b8a0a4',X+.6,Y+.6,T-1.2,T-1.4,st?6:2); ctx.lineWidth=2; for(let i=0;i<4;i++){ ctx.strokeStyle=i%2?(st?'#c8d860':'#f4e4e4'):(st?'#4a5818':'#84686e'); ctx.beginPath(); const a=n()*T, b=n()*T, d=n()*T; ctx.moveTo(X,Y+a); for(let q=1;q<=5;q++){ const k=q/5; ctx.lineTo(X+T*k,Y+(1-k)*(1-k)*a+2*k*(1-k)*b+k*k*d); } ctx.stroke(); } return true; }
  return false;
}
function raft(m,X,Y){ rr(ctx,INK,X-1,Y-1,m.w+2,17,8); rr(ctx,'#8a1424',X,Y,m.w,15,7.5); rr(ctx,'#e04a56',X+1,Y,m.w-2,10.6,5.3); rr(ctx,'#ffb0a8',X+7,Y+1,m.w-14,2,1); rr(ctx,'#b02838',X+m.w*.3,Y+4,m.w*.4,4.4,2.2); }
Object.assign(PROP,{
  triade(g,x,y){ for(const [u,w,a,b] of [[0,20,'#1c3a8a','#4f7ce0'],[25,12,'#8a1424','#e8465a'],[41,9,'#4a5a10','#a8c834']]){ g.globalAlpha=.8; R(g,INK,x+u-1.4,42*T,w+2.8,y-42*T); R(g,a,x+u,42*T,w,y-42*T); R(g,b,x+u+w*.2,42*T,w*.45,y-42*T); R(g,'#ffffff55',x+u+w*.28,42*T,1.6,y-42*T); g.globalAlpha=1; } },
  sukker(g,x,y){ for(const [u,v,q] of [[8,-9,9],[25,-9,9],[42,-9,9],[16,-23,9],[33,-23,9],[25,-37,9]]){ g.fillStyle='#8a5a20'; const hx=k=>{ g.beginPath(); for(let a=0;a<6;a++){ const A=a*1.0472; a?g.lineTo(x+u+Math.cos(A)*k,y+v+Math.sin(A)*k):g.moveTo(x+u+k,y+v); } g.fill(); }; hx(q+1.4); g.fillStyle='#ffe9b0'; hx(q); g.fillStyle='#fffdf0'; hx(q*.5); } },
  kar(g,x,y){ g.lineCap='round'; for(const [w,c] of [[16,'#3a0c10'],[12,'#7a2028'],[5,'#a83a3e']]){ g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(x,y+4); g.quadraticCurveTo(x+4,y-50,x+34,y-66); g.moveTo(x+6,y-36); g.quadraticCurveTo(x-14,y-54,x-20,y-84); g.stroke(); } },
  fedt(g,x,y){ for(const [u,v,q] of [[10,-12,13],[34,-10,11],[24,-28,10],[50,-7,8]]){ dot(g,'#7a5010',x+u,y+v,q+1.2); dot(g,'#f0bc48',x+u,y+v,q); dot(g,'#fff0b8',x+u-q*.35,y+v-q*.4,q*.32); } },
  ar(g,x,y){ g.lineCap='round'; for(let i=0;i<7;i++){ g.strokeStyle=i%2?'#d8bcc4aa':'#8a6a74aa'; g.lineWidth=2+i%3; g.beginPath(); g.moveTo(x+i*9,y); g.bezierCurveTo(x+i*9-20,y-60,x+60-i*4,y-90,x+i*13-10,y-8*T+4); g.stroke(); } }
});
function back(g,n,w,h,r){            // lobuli set i mikroskop: sekskanter med stråler ind mod en mørk åre
  R(g,'#260a0a',0,0,w,h); const all=f=>{ for(const a of [-w,0,w]) for(const b of [-h,0,h]) f(a,b); }, R0=68;
  for(const [x,y] of [[w*.25,h*.25],[w*.75,h*.25],[0,h*.75],[w*.5,h*.75]]) all((u,v)=>{ const X=x+u, Y=y+v, hex=k=>{ g.beginPath(); for(let a=0;a<6;a++){ const A=a*1.0472+.5236; a?g.lineTo(X+Math.cos(A)*k*1.5,Y+Math.sin(A)*k):g.moveTo(X+Math.cos(A)*k*1.5,Y+Math.sin(A)*k); } g.closePath(); };
    g.fillStyle='#3a1412'; hex(R0+10); g.fill(); g.strokeStyle='#5e2a22'; g.lineWidth=5; g.stroke(); for(let i=0;i<26;i++){ const a=i*.2417; g.strokeStyle=i%2?'#54201c':'#461816'; g.lineWidth=5; g.beginPath(); g.moveTo(X+Math.cos(a)*24,Y+Math.sin(a)*17); g.lineTo(X+Math.cos(a)*92,Y+Math.sin(a)*62); g.stroke(); } dot(g,'#6a2a24',X,Y,17); dot(g,'#180505',X,Y,13);
    for(let a=0;a<6;a++){ const A=a*1.0472+.5236, cx=X+Math.cos(A)*R0*1.62, cy=Y+Math.sin(A)*(R0+8); dot(g,'#2c4a90',cx,cy,6); dot(g,'#a83040',cx+10,cy+3,3.6); dot(g,'#8a9a30',cx-2,cy+10,3); } });
}
Object.assign(LEVELS[9],{areas:AREAS,goals:GOALS,points:POINTS,keys:{},work:[[35,53]],start:[6,53],paint:flesh,tile,raft,acid:'Galde!',acidC:['#5a6410','#b8c42c','#f8ffb0','#c8e050'],m:M,zones:[Z(0,190,[200,142,122],'#260a0a','#3a1412','#5a2018','#ffb090','#ffc0a0','#964034','#38100e',{back})]});
return Object.assign(M,{build,update,reset,sync,scene,shot,winds,pores,tanks,grown,taps,art:{fedt,stj,gift,kupf,ikte}});
})();

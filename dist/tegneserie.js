'use strict';
/* ================= TEGNESERIEN =================
   Halvanimerede sider mellem banerne. TS.show(sider, bagefter) viser dem. Billederne laves af blender/tegneserie.py.
   Et trin er en rude, en gul kasse, et lydord eller en boble. x, y og w er procent af siden, p er boblens spids. */
const TS=(()=>{
const im=(n,c='',alt='')=>`<img class="${c}" data-src="${n}.webp" alt="${alt}">`, rude=(n,h)=>`<section class="rude r${n}"><div class="ramme"></div><div class="ind">${h}</div></section>`, lag=(d,h,c='')=>`<div class="lag ${c}" data-d="${d}">${h}</div>`;
const PIL={nedv:['24%','100%','M4 -3 L-6 20 L18 -3'],nedh:['66%','100%','M2 -3 L26 20 L16 -3'],ned:['46%','100%','M4 -3 L10 20 L18 -3'],op:['30%','-3cqw','M4 27 L8 4 L18 27'],h:['100%','34%','M-3 2 L24 8 L-3 15'],v:['-3cqw','34%','M27 2 L0 10 L27 15']};
const bil=(h)=>`<div class="bil">${h}</div>`, aand=h=>`<div class="aand">${h}</div>`, brev=(n,ja)=>`<div class="brev ${ja?'ja':'nej'}"><b>Reviewer ${n}</b><u></u><u></u><u></u><em>${ja?'Godkendt':'Afvist'}</em></div>`;
const SIDER={
1:{navn:'Afvist',html:rude(1,lag(6,im('t1-8b','','Et laboratorium om natten med en artikel på skærmen og høje stakke papir'))+lag(14,aand(im('t1-8f','','Dr. Foxenfield jubler med pipetten PIP i hånden'))))
  +rude(2,'<div class="lag bord"></div>'+brev(1,1)+brev(3,1)+brev(2,0))
  +rude(3,lag(5,im('t1-ab','','Et fornemt kontor med bøger og diplomer'))+lag(12,im('t1-af','','Dr. Neidermann har monokel og overskæg og stempler artiklen')))
  +rude(4,lag(3,'','vrede')+'<div class="lag straaler"></div>'+lag(12,`<div class="ryster">${im('t1-9f','','Foxenfield er rasende')}</div>`)),
 trin:[{rude:1},{kasse:'Tre års arbejde. Én artikel.',x:3,y:4.4},{hvem:'fox',t:'Sendt! Nu skal den bare igennem peer review.',x:36.5,y:8,w:17,p:'v'},{hvem:'pip',t:'Hvad kan gå galt?',x:38,y:36,w:14,p:'v'},
  {rude:2},{kasse:'Tre måneder senere',x:2.4,y:51.6},
  {rude:3},{kasse:'Reviewer 2: Dr. Neidermann',x:28.2,y:92.6},{hvem:'neid',t:'Glimrende arbejde. Afvist.',x:54.5,y:56.5,w:14.5,p:'v'},{lyd:'BUM!',x:42,y:83,v:'-7deg',snd:'stempel'},{hvem:'neid',t:'Så udkommer min egen først.',x:55.5,y:72,w:13,p:'v'},
  {rude:4},{hvem:'fox',t:'TRE ÅR!',x:73,y:52.6,w:11,p:'nedh'},{hvem:'fox',t:'Så må jeg ændre hans mening. Indefra.',x:73,y:78.5,w:21,p:'op'}]},
2:{navn:'Maskinen',html:rude(1,lag(6,im('t1-bb','','Skrumpemaskinen står klar i laboratoriet'))+lag(13,aand(im('t1-bf','','Foxenfield viser maskinen frem'))))
  +rude(2,lag(3,'','baggrund')+'<div class="lag straaler"></div>'+lag(9,aand(im('t1-2f','','Foxenfield ser på pipetten')+im('t1-2fb','blink')))+lag(20,`<div class="pip">${im('t1-2p','','Pipetten PIP har et ansigt på sin skærm')}</div>`))
  +rude(3,lag(6,im('t1-1b','','Laboratoriet er mørkt')+im('t1-1br','roed'))+lag(16,aand(im('t1-1f','','Foxenfield sidder på gulvet og tager sig til hovedet')+im('t1-1fr','roed')))+'<canvas data-k="stoev"></canvas>'),
 trin:[{rude:1},{kasse:'Skrumpemaskinen',x:3,y:3.8},{hvem:'fox',t:'Jeg skrumper mig selv og nedkæmper hans onde organer. Ét for ét.',x:24,y:6.5,w:18,p:'v'},
  {rude:2},{hvem:'pip',t:'De fleste skriver bare en klage.',x:77,y:4,w:13,p:'h'},{hvem:'fox',t:'Tænd, PIP.',x:72.5,y:39,w:11,p:'v',efter:500},{lyd:'KABUM!',x:56,y:40,v:'-6deg',snd:'brag',vent:1},
  {rude:3},{kasse:'Kl. 04.17',x:3,y:49.6},{lyd:'BIIIP!',x:63,y:72,v:'-6deg',snd:'alarm'},{hvem:'fox',t:'Av. Virkede den?',x:36,y:60,w:15,p:'v'},{hvem:'pip',t:'Baglæns. Dine kulturer er vokset, og strømmen er gået.',x:3,y:77,w:21,p:'h'},{hvem:'fox',t:'Så går vi op til maskinen og prøver igen.',x:36,y:84,w:22,p:'v'}]},
3:{navn:'Morgenkaffen',html:rude(1,lag(5,bil(`${im('t2-7b','','Et mikroskop på et bord')}<svg class="streg" viewBox="0 0 1500 740" aria-hidden="true">${['M1005 215 L820 330 L828 372 L1005 318','M1115 190 L1345 92 L1358 134 L1118 262','M1000 60 Q1055 -40 1118 60','M925 700 q14 40 34 4 q16 50 40 4 q18 44 40 0 q18 46 42 0 q18 40 40 0','M870 470 L770 470 M880 520 L740 520 M870 570 L780 570'].map((d,i)=>`<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg>`))+lag(12,bil(`<div class="lille">${aand(im('t2-7f','','Den lille Foxenfield står på bordet ved siden af mikroskopet'))}</div>`)))
  +rude(2,lag(5,im('t1-bb','','Skrumpemaskinen lyser'))+`<div class="krymper">${im('t2-s','','Mikroskopet er blevet til et skib og skrumper på maskinens plade')}</div><canvas data-k="gnist"></canvas>`)
  +rude(3,lag(3,'','kantine')+lag(8,im('t2-c','','Dr. Neidermann løfter en stor kop kaffe'))+`<div class="dyk">${im('t2-s','','Det lille skib dykker ned i kaffen')}</div>`)
  +rude(4,lag(5,im('t2-d','','En vidt åben mund med tænder, tunge og drøbel'))+`<div class="ind-i">${im('t2-s','','Skibet flyver ind i munden')}</div>`),
 trin:[{rude:1},{kasse:'Seks centimeter høj',x:3,y:3.8},{hvem:'fox',t:'PIP, kan det flyve?',x:10.5,y:13,w:12.5,p:'nedh'},{hvem:'pip',t:'Nej.',x:28.5,y:19,w:7,p:'nedv'},{hvem:'fox',t:'Det kan det om fem minutter.',x:3,y:33,w:15,p:'h',gaar:300},
  {rude:2},{kasse:'Og så en tur til',x:62,y:3.6},{lyd:'SVUUUP!',x:61,y:39,v:'-5deg',snd:'svup'},
  {rude:3},{kasse:'Næste morgen',x:2.4,y:52.6},{hvem:'neid',t:'Endnu en dejlig dag at sige nej.',x:23,y:56.5,w:13.5,p:'v',efter:500},{lyd:'PLASK!',x:24,y:73,v:'-6deg',snd:'dryp',vent:1},
  {rude:4},{hvem:'fox',t:'Nu er det min tur til at være kritisk.',x:42.5,y:53.5,w:19,p:'nedv',gaar:200},{hvem:'pip',t:'Det her får vi aldrig godkendt.',x:78,y:77,w:18,p:'op'}]},
/* turen gennem Neidermanns krop. Hver side vises før den bane, der står i FOER */
4:{lag:'fire',navn:'Vejen ned',html:rude(1,lag(6,im('t3-e','','Spiserøret set indefra med en strøm af kaffe'))+`<div class="tumler">${im('t2-s','','Skibet tumler ned')}</div>`)
  +rude(2,lag(5,im('t1-ab','','Neidermanns kontor'))+lag(12,im('t3-i','','Dr. Neidermann har ondt i maven')))
  +rude(3,lag(5,im('t3-h','','Mavesyren'),'taet')+`<div class="vrag">${im('t2-s','','Skibet synker i mavesyren')}</div>`)
  +rude(4,lag(6,im('t3-h','','Mavesækken med en lukkeport i baggrunden')+im('t3-hf','','Foxenfield står på et stykke brød og peger mod porten'))),
 trin:[{rude:1},{kasse:'Vejen ned',x:3,y:3.8},{hvem:'fox',t:'Hold fast, PIP!',x:41,y:7,w:13,p:'nedv'},{lyd:'GLUP!',x:6,y:36,v:'-7deg',snd:'svup'},
  {rude:2},{hvem:'neid',t:'Den kaffe smagte af mikroskop.',x:81,y:8,w:16,p:'v'},{lyd:'RUMLE',x:62,y:40,v:'-5deg',snd:'brag'},
  {rude:3},{kasse:'Mavesækken',x:2.4,y:52.6},{hvem:'pip',t:'Skibet opløses, doktor.',x:20,y:58,w:14,p:'nedv'},
  {rude:4},{hvem:'fox',t:'Så følger vi maden. Udgangen er derovre.',x:64,y:54,w:17,p:'v'},{hvem:'pip',t:'Hvilken udgang?',x:64,y:85,w:14,p:'v'}]},
5:{lag:'fire',navn:'Med blodet',html:rude(1,lag(6,im('t3-j','','Tarmvæggen med en åbning ind til blodet'))+lag(13,aand(im('t1-bf','','Foxenfield peger på åbningen'))))
  +rude(2,'<div class="lag fart"></div>'+lag(10,`<div class="ryster">${im('t3-u','','Dr. Neidermann løber')}</div>`))
  +rude(3,lag(3,'','blodbag')+'<div class="lag straaler"></div>'+lag(12,`<div class="pip naer">${im('t1-2p','','PIP ser bekymret ud')}</div>`))
  +rude(4,lag(6,im('t3-g','','En blodåre fuld af røde blodlegemer'))+lag(14,`<div class="surf">${im('t3-gf','','Foxenfield surfer på et blodlegeme')}</div>`)),
 trin:[{rude:1},{kasse:'Dronningeormen er væk',x:3,y:3.8},{hvem:'fox',t:'Alt, hvad tarmen optager, ender i blodet.',x:27,y:12,w:18,p:'v'},
  {rude:2},{kasse:'Midt i et møde',x:62,y:3.6},{hvem:'neid',t:'Undskyld mig!',x:83,y:9,w:13,p:'v'},{lyd:'BRRRUM!',x:60,y:40,v:'-6deg',snd:'brag'},
  {rude:3},{hvem:'pip',t:'Ender vi også i blodet?',x:3,y:55,w:14,p:'h'},
  {rude:4},{hvem:'fox',t:'Hop på! Næste stop er leveren.',x:70,y:55,w:17,p:'v'},{lyd:'SVUSJ!',x:74,y:80,v:'-8deg',snd:'svup'}]},
6:{lag:'fire',navn:'Den bitre lever',html:rude(1,lag(3,'','galdebag')+lag(8,`<div class="aand hel">${im('t3-k','','Leveren er brun, sur og drypper af galde')}</div>`))
  +rude(2,lag(5,im('t1-ab','','Neidermanns kontor'))+lag(12,im('t1-af','','Dr. Neidermann stempler')))
  +rude(3,lag(3,'','baggrund')+'<div class="lag straaler"></div>'+lag(9,aand(im('t1-2f','','Foxenfield')+im('t1-2fb','blink')))+lag(20,`<div class="pip">${im('t1-2p','','PIP')}</div>`))
  +rude(4,lag(3,'','galdebag')+'<div class="lag straaler"></div>'+lag(12,`<div class="hel">${im('t1-9f','','Foxenfield er klar til kamp')}</div>`)),
 trin:[{rude:1},{kasse:'Leveren',x:3,y:3.8},{hvem:'lever',t:'Hvert eneste nej ender hos mig!',x:3,y:37,w:17,p:'op'},
  {rude:2},{kasse:'Samtidig',x:62,y:3.6},{hvem:'neid',t:'Nej. Nej tak. Og nej.',x:81,y:12,w:14,p:'v'},{lyd:'BUM!',x:67,y:38,v:'-7deg',snd:'stempel'},
  {rude:3},{hvem:'pip',t:'Den er bitter.',x:18,y:53,w:12,p:'h'},{hvem:'fox',t:'Det er galden.',x:18.5,y:88,w:13,p:'v'},
  {rude:4},{hvem:'fox',t:'Tredive års nej. Det kræver en ordentlig udrensning.',x:76,y:60,w:19,p:'v'}]},
7:{lag:'fire',navn:'Det kolde hjerte',html:rude(1,lag(3,'','rosabag')+lag(8,`<div class="aand hel">${im('t3-kg','','Leveren er ren og smiler')}</div>`))
  +rude(2,lag(6,im('t3-g','','En blodåre'))+lag(14,`<div class="surf">${im('t3-gf','','Foxenfield surfer videre')}</div>`))
  +rude(3,lag(3,'','isbag')+lag(8,`<div class="slag taet2">${im('t3-l','','Hjertets iskolde øjne')}</div>`))
  +rude(4,lag(3,'','isbag')+'<div class="lag straaler"></div>'+lag(8,`<div class="slag bitte">${im('t3-l','','Hjertet er lille, blåt og fuldt af istapper')}</div>`)+lag(13,bil(aand(im('t2-7f','','Foxenfield peger på hjertet med PIP'))))),
 trin:[{rude:1},{kasse:'Leveren er renset',x:3,y:3.8},{hvem:'lever',t:'Åh! Så let har jeg ikke haft det siden 1994.',x:3,y:36,w:19,p:'op'},
  {rude:2},{kasse:'Op gennem hulvenen',x:62,y:3.6},{hvem:'pip',t:'Hvad er det for en lyd?',x:80,y:13,w:15,p:'v'},{lyd:'DUNK!',x:81,y:36,v:'-6deg',snd:'dunk'},
  {rude:3},{hvem:'hjerte',t:'Ingen kommer ind her.',x:3,y:54,w:15,p:'ned'},
  {rude:4},{hvem:'fox',t:'Det er jo bittelille.',x:61,y:54,w:14,p:'v'},{hvem:'pip',t:'Og meget hårdt.',x:61,y:86,w:14,p:'op'}]},
8:{lag:'fire',navn:'Et varmt øjeblik',html:rude(1,lag(3,'','rosabag')+'<div class="lag straaler"></div>'+lag(8,`<div class="slag hel">${im('t3-lg','','Hjertet er rødt, varmt og smiler')}</div>`))
  +rude(2,lag(5,im('t1-ab','','Neidermanns kontor'))+lag(12,im('t3-m','','Dr. Neidermann smiler og læser artiklen igen')))
  +rude(3,lag(4,im('t3-n','','I Neidermanns pupil lyser to øjne, der ikke er hans')))
  +rude(4,lag(3,'','baggrund')+'<div class="lag straaler"></div>'+lag(9,aand(im('t1-2f','','Foxenfield ser op')+im('t1-2fb','blink')))+lag(20,`<div class="pip">${im('t1-2p','','PIP')}</div>`)),
 trin:[{rude:1},{kasse:'Hjertet er tøet op',x:3,y:3.8},{hvem:'hjerte',t:'Hov. Jeg kan mærke noget.',x:4,y:18,w:14,p:'h'},{lyd:'DUNK DUNK',x:38,y:40,v:'-6deg',snd:'dunk'},
  {rude:2},{hvem:'neid',t:'Den artikel er jo god. Måske skulle jeg …',x:80,y:4,w:17,p:'v'},
  {rude:3},{hvem:'parasit',t:'NEJ.',x:4,y:55,w:9,p:'nedh'},
  {rude:4},{hvem:'fox',t:'Det var ikke hans stemme.',x:65,y:54,w:14,p:'v'},{hvem:'pip',t:'Nej. Den kom oppefra.',x:64.5,y:86,w:15,p:'h'}]},
9:{lag:'fire',navn:'Varm luft',html:rude(1,lag(6,im('t3-g','spejl','En blodåre'))+lag(14,`<div class="surf">${im('t3-gf','','Foxenfield surfer ud mod lungerne')}</div>`))
  +rude(2,'<div class="lag scene"></div>'+lag(8,im('t3-q','','Dr. Neidermann trækker vejret dybt på en talerstol')))
  +rude(3,'<div class="lag vind"></div>'+lag(10,`<div class="ryster">${im('t3-r','','Foxenfield holder fast i modvinden')}</div>`))
  +rude(4,lag(6,im('t3-o','','Lungerne er fulde af skimmel og svampe'))+lag(13,aand(im('t1-bf','','Foxenfield ser ind i lungerne')))),
 trin:[{rude:1},{kasse:'Videre mod lungerne',x:3,y:3.8},{hvem:'fox',t:'Et varmt hjerte har da godt tryk på!',x:32,y:9,w:17,p:'v'},
  {rude:2},{kasse:'I foredragssalen',x:62,y:3.6},{hvem:'neid',t:'Kære kolleger … HHHHH',x:80,y:11,w:15,p:'v'},
  {rude:3},{lyd:'HIIIV!',x:4,y:55,v:'-8deg',snd:'vind'},{hvem:'fox',t:'Han trækker vejret!',x:3,y:87,w:16,p:'op'},
  {rude:4},{kasse:'Lungerne',x:85,y:53},{hvem:'fox',t:'Skimmel overalt.',x:62,y:56,w:13,p:'v'},{hvem:'pip',t:'Det forklarer hans foredrag.',x:64,y:85,w:16,p:'v'}]}};
/* før bane: sider. Side 7 og 8 hører til Hjertet, som ikke har en bane endnu, så de vises sammen med side 9 */
const FOER={0:[1,2],1:[4],6:[5],9:[6],10:[7],2:[8,9]};
const box=document.createElement('div'); box.id='ts'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Tegneserie'); box.innerHTML='<div class="tip"></div>'; $('wrap').append(box); const tip=box.firstChild;
let vist=-1, vist3=-1, on=false, ko=[], bagefter=null, S=null, n=0, skriv=null, nede=0, tid=[], laast=0, set={}; try{ set=JSON.parse(localStorage.getItem('foxenfield-historie2'))||{}; }catch{}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, senere=(f,ms)=>tid.push(setTimeout(f,ms));
const SND={rude(){ tone(90,.25,'sine',.3,40); tone(420,.09,'triangle',.06,160); },alarm(){ for(let i=0;i<3;i++) tone(620,.22,'square',.04,880,i*.3); },dryp(){ tone(900,.09,'sine',.16,1700); tone(700,.09,'sine',.1,1400,.32); },dunk(){ for(const t of [0,.26,1,1.26]) tone(t%1?70:85,.2,'sine',.4,36,t); },vind(){ for(let i=0;i<5;i++) tone(300+i*130,1.3,'sine',.03,900+i*210,i*.05); },stempel(){ tone(120,.2,'sine',.4,40); tone(300,.06,'square',.08,90); },brag(){ tone(150,1.1,'sawtooth',.22,24); tone(70,1.3,'sine',.4,22); tone(900,.5,'square',.05,60); },svup(){ tone(1400,.9,'sawtooth',.06,120); tone(300,.5,'sine',.16,1500,.9); }};
const bogstav=h=>h==='pip'?tone(760+Math.random()*420,.045,'square',.022):h==='lever'?tone(105+Math.random()*30,.08,'sawtooth',.06):h==='hjerte'?tone(420+Math.random()*60,.07,'sine',.07):h==='parasit'?tone(58+Math.random()*16,.16,'sawtooth',.12,40):h==='neid'?tone(150+Math.random()*50,.06,'sawtooth',.045):tone(250+Math.random()*60,.05,'triangle',.06);
function hent(k){                    // billederne hentes først, når en side skal bruges
  const s=SIDER[k]; if(s.el) return s.klar; s.el=document.createElement('div'); s.el.className=`side s${k} ${s.lag||''}`; s.el.innerHTML=s.html; box.append(s.el);
  const q=[...s.el.querySelectorAll('img')].map(i=>{ i.src=i.dataset.src; return i.decode(); }); return s.klar=Promise.all(q).then(()=>true,()=>false); }
const knap=()=>pad.on?PADN[0][+pad.ps]:touch?'Tryk':'Klik eller Enter';
function tips(){ tip.textContent=`${knap()}: videre. Hold: spring over`; }
async function naeste(){
  S?.el.classList.remove('nu'); ryd(); const k=ko.shift(); if(!k) return slut(); S=null; tip.textContent='Henter siden …'; const ok=await Promise.race([hent(k),new Promise(r=>setTimeout(r,8000,false))]); if(!on) return;
  if(!ok) return naeste();           // kan billederne ikke hentes, skal spillet bare gå videre
  set[k]=1; try{ localStorage.setItem('foxenfield-historie2',JSON.stringify(set)); }catch{}
  S=SIDER[k]; S.el.querySelectorAll('.rude').forEach(r=>r.classList.remove('vis','gaar','taler')); n=0; S.el.classList.remove('bang'); S.el.classList.add('nu'); tips(); frem(); }
function ryd(){ skriv&&clearInterval(skriv.id); skriv=null; tid.forEach(clearTimeout); tid=[]; S?.el.querySelectorAll('.boble,.kasse,.lyd').forEach(e=>e.remove()); }
function slut(){ on=false; box.classList.remove('on'); S=null; nede=0; ko=[]; const f=bagefter; bagefter=null; f?.(); }
function vis(s){
  const nu=S.el, r=nu.querySelectorAll('.rude.vis'), sidste=r[r.length-1]; if(s.rude){ nu.querySelector('.r'+s.rude).classList.add('vis'); SND.rude(); return; }
  const e=document.createElement('div'); e.style.left=s.x+'%'; e.style.top=s.y+'%'; nu.append(e);
  if(s.kasse){ e.className='kasse vis2'; e.textContent=s.kasse; return; }
  if(s.lyd){ e.className='lyd vis2'; e.style.setProperty('--v',s.v); e.textContent=s.lyd; SND[s.snd](); if(/svup|dryp/.test(s.snd)) sidste.classList.add('gaar'); if(s.snd==='brag'&&!calm){ S.el.classList.add('bang'); senere(()=>S?.el.classList.remove('bang'),700); } return; }
  const k=Math.max(1,(touch?13.5:12)/(nu.clientWidth*.0162)); nu.style.setProperty('--k',k); const w=s.w*(1+(k-1)*.8); e.style.width=w+'%'; e.style.left=Math.max(1,Math.min(99-w,s.p==='h'?s.x-(w-s.w):s.x))+'%';
  e.className='boble vis2'+(s.hvem==='fox'?'':s.hvem==='pip'?' pipb':' '+s.hvem); const p=PIL[s.p]; if(p) e.innerHTML=`<svg viewBox="0 0 24 24" style="left:${p[0]};top:${p[1]}"><path d="${p[2]}"/></svg>`;
  const b=document.createElement('b'), i=document.createElement('i'); e.append(b,i); let q=0; sidste.classList.toggle('taler',s.hvem==='pip'); if(s.gaar) senere(()=>sidste.classList.add('gaar'),s.gaar);
  const vb=()=>{ b.textContent=s.t.slice(0,q); i.textContent=s.t.slice(q); }; vb(); let pause=0;
  skriv={id:setInterval(()=>{ if(pause-->0) return; const c=s.t[q++]; if(q%2&&c!==' ') bogstav(s.hvem); if(c==='…') pause=16; else if(c==='.') pause=6; vb(); if(q>=s.t.length) skriv.slut(); },38),slut(){ clearInterval(this.id); q=s.t.length; vb(); skriv=null; sidste.classList.remove('taler'); if(s.efter&&S.trin[n]?.vent) senere(()=>frem(),s.efter); }}; }
function frem(){ if(!on||!S) return; if(skriv) return skriv.slut(); if(n>=S.trin.length) return naeste(); tid.forEach(clearTimeout); tid=[];
  do vis(S.trin[n++]); while(n<S.trin.length&&(S.trin[n].kasse||S.trin[n].lyd&&!S.trin[n].vent)); }
// et kort tryk går videre, et langt springer over
const ned=()=>{ if(on&&!nede&&performance.now()>laast) nede=performance.now(); }, op=()=>{ if(!nede) return; nede=0; tip.style.setProperty('--h',0); audioOn(); frem(); };
const spring=()=>{ nede=0; tip.style.setProperty('--h',0); ko=[]; S?.el.classList.remove('nu'); ryd(); slut(); };
addEventListener('keydown',e=>{ if(!on) return; if(e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if(pad.on) setPad(false); tips(); if(e.repeat) return; if(e.code===binds.mute?.code) muted=!muted; else if(e.code==='Escape') spring(); else if(/^(Enter|Space|ArrowRight|NumpadEnter)$/.test(e.code)) ned(); },true);
addEventListener('keyup',e=>{ if(on){ e.stopImmediatePropagation(); if(/^(Enter|Space|ArrowRight|NumpadEnter)$/.test(e.code)) op(); } },true);
box.addEventListener('pointerdown',e=>{ e.stopPropagation(); e.preventDefault(); if(e.pointerType==='mouse'&&pad.on) setPad(false); if(S) tips(); ned(); }); box.addEventListener('pointerup',e=>{ e.stopPropagation(); op(); }); box.addEventListener('pointercancel',()=>{ nede=0; }); box.addEventListener('click',e=>e.stopPropagation());
let padA=false; function padf(b,was){ if(S) tips(); if(b[0]&&!was[0]){ padA=true; ned(); } if(!b[0]&&padA){ padA=false; op(); } if(b[1]&&!was[1]) spring(); }
// liv i ruderne
const PR=Array.from({length:36},()=>[Math.random(),Math.random(),Math.random()]);
const MAL={
 stoev(g,w,h,t){ for(const [a,b,q] of PR){ const x=(a+t*.006*(1+q)+Math.sin(t*.4+q*9)*.006)%1, y=(b+t*.004*(q+.3))%1; g.globalAlpha=.12+.4*q*Math.abs(Math.sin(t*.7+q*20)); g.fillStyle='#ffd0d8'; g.beginPath(); g.arc(x*w,y*h,(.6+q*1.6)*w/900,0,7); g.fill(); } },
 gnist(g,w,h,t){ for(const [a,b,q] of PR){ const f=(t*(.18+q*.3)+a)%1, v=b*6.28+f*3, r=(1-f)*.2*w; g.globalAlpha=f*.8; g.fillStyle=q>.5?'#ff9af0':'#ffe0fb'; g.beginPath(); g.arc(.67*w+Math.cos(v)*r,.62*h+Math.sin(v)*r*1.2,(1+q*2)*w/520,0,7); g.fill(); } }};
function liv(ms){ requestAnimationFrame(liv); if(!on||!S) return; const t=ms/1000; if(nede){ const h=(performance.now()-nede-250)/650; tip.style.setProperty('--h',Math.max(0,Math.min(1,h))); if(h>=1) return spring(); }
  if(!calm) S.el.querySelectorAll('.lag[data-d]').forEach((l,i)=>{ const d=+l.dataset.d; l.style.transform=`translate(${Math.sin(t*.33+(i>>1))*d*.09}%,${Math.cos(t*.26)*d*.05}%)`; });
  S.el.querySelectorAll('.rude.vis canvas').forEach(c=>{ const w=c.clientWidth, h=c.clientHeight, g=c.getContext('2d'); if(!w) return; if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } g.clearRect(0,0,w,h); g.globalAlpha=1; MAL[c.dataset.k](g,w,h,t); }); }
requestAnimationFrame(liv);
function show(k,f){ if(on) return; on=true; laast=performance.now()+200; ko=[...k]; bagefter=f; for(const q in input) input[q]=0; held.clear(); audioOn(); box.classList.add('on'); document.activeElement?.blur?.(); naeste(); }
// Historie i menuen: en liste over siderne. Mens spillet testes, er de åbne alle sammen
$('hist').addEventListener('click',()=>{ from=$('hist'); const f=b=>()=>page('hist',b); $('sider').replaceChildren(...Object.keys(SIDER).map(k=>{ const b=document.createElement('button'), se=FRIT||set[k]||k<3; b.textContent=`${k}. ${se?SIDER[k].navn:'Ikke set endnu'}`; b.disabled=!se; b.addEventListener('click',()=>show([+k],f(b))); return b; })); page('hist'); });
setTimeout(()=>{ if(!set[1]){ hent(1); hent(2); } },1500);
return {get on(){ return on; }, seen:k=>!!set[k], forget(){ set={}; try{ localStorage.removeItem('foxenfield-historie2'); }catch{} }, show, pad:padf, SIDER, frem,
  // siderne i FOER vises, hver gang banen startes fra begyndelsen. Ved et gemt punkt vises de kun, hvis de ikke er set. Side 3 kommer, når hun har tændt skrumpemaskinen (se laboratoriet.js). true betyder, at tegneserien overtager
  before(ready){ if(window.KON?.on||$('lab').style.display==='flex'||$('kon').style.display==='flex') return false; if(lv===0&&won&&!ready&&vist3!==indgang){ vist3=indgang; show([3],()=>play()); return true; } const q=FOER[lv]; if(won||!q||vist===indgang||started&&(!entered||set[q[0]])) return false; vist=indgang; show(q,()=>play()); return true; }};
})();

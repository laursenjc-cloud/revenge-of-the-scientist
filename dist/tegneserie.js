'use strict';
/* ================= TEGNESERIEN =================
   Halvanimerede sider mellem banerne. TS.show(sider, bagefter) viser dem. Billederne laves af blender/tegneserie.py.
   Et trin er en rude, en gul kasse, et lydord eller en boble. x, y og w er procent af siden, p er boblens spids. */
const TS=(()=>{
const im=(n,c='',alt='')=>`<img class="${c}" data-src="${n}.webp" alt="${alt}">`, rude=(n,h)=>`<section class="rude r${n}"><div class="ramme"></div><div class="ind">${h}</div></section>`, lag=(d,h,c='')=>`<div class="lag ${c}" data-d="${d}">${h}</div>`;
const PIL={nedv:['24%','100%','M4 -3 L-6 20 L18 -3'],nedh:['66%','100%','M2 -3 L26 20 L16 -3'],ned:['46%','100%','M4 -3 L10 20 L18 -3'],op:['30%','-3cqw','M4 27 L8 4 L18 27'],h:['100%','34%','M-3 2 L24 8 L-3 15'],v:['-3cqw','34%','M27 2 L0 10 L27 15']};
const SIDER={
1:{navn:'Den morgen',html:rude(1,lag(6,im('t1-1b','','Et mørkt laboratorium om natten')+im('t1-1br','roed'))+lag(16,`<div class="aand">${im('t1-1f','','Dr. Foxenfield sidder på gulvet og tager sig til hovedet')}${im('t1-1fr','roed')}</div>`)+'<canvas data-k="stoev"></canvas>')
  +rude(2,lag(3,'','baggrund')+'<div class="lag straaler"></div>'+lag(9,`<div class="aand">${im('t1-2f','','Foxenfield ser forbavset på pipetten')}${im('t1-2fb','blink')}</div>`)+lag(20,`<div class="pip">${im('t1-2p','','Pipetten PIP har et ansigt på sin skærm')}</div>`))
  +rude(3,lag(6,im('t1-3b','','En knust tank og våde fodspor mod en oplyst dør')+im('t1-3k','skygge','En skikkelse med hestehale i døren'))+'<div class="groen"></div><canvas data-k="dryp"></canvas>'),
 trin:[{rude:1},{kasse:'Laboratoriet. Kl. 04.17',x:3,y:4.4},{lyd:'BIIIP!',x:62,y:31,v:'-6deg',snd:'alarm'},{hvem:'fox',t:'Av. Hvor længe har jeg ligget her?',x:36,y:20,w:21,p:'v'},
  {rude:2},{hvem:'pip',t:'Hele natten, doktor. Dine kulturer er vågnet.',x:15.6,y:51.6,w:16.4,p:'h'},{hvem:'pip',t:'De er sultne.',x:18,y:85,w:11,p:'h'},
  {rude:3},{lyd:'DRYP',x:55,y:84,v:'-8deg',snd:'dryp'},{hvem:'fox',t:'Der var noget i den tank.',x:59,y:52.5,w:17,p:'nedv'},{hvem:'pip',t:'Ikke noget. Nogen.',x:84,y:73,w:13,gaar:900}]},
2:{navn:'Patienten',html:rude(1,lag(6,`<div class="bil">${im('t2-4b','','En patient i en hospitalsseng med iltmaske')}<canvas data-k="puls"></canvas></div>`)+lag(14,`<div class="bil"><div class="aand">${im('t2-4f','','Foxenfield ser på patienten')}</div></div>`))
  +rude(2,lag(3,'','ond')+'<div class="lag straaler"></div>'+lag(10,`<div class="aand">${im('t2-5','','Klonen ligner Foxenfield, men er grønblå. Hun holder en sprøjte')}${im('t2-5b','blink')}</div>`))
  +rude(3,lag(5,im('t2-6b','','En kæmpe sprøjte'))+lag(8,`<div class="krymper">${im('t2-6k','','Klonen skrumper ind i sprøjten')}</div>`)+'<canvas data-k="gnist"></canvas>')
  +rude(4,lag(5,`<div class="bil">${im('t2-7b','','Et mikroskop på et bord')}<svg class="streg" viewBox="0 0 1500 740" aria-hidden="true">${['M1005 215 L820 330 L828 372 L1005 318','M1115 190 L1345 92 L1358 134 L1118 262','M1000 60 Q1055 -40 1118 60','M925 700 q14 40 34 4 q16 50 40 4 q18 44 40 0 q18 46 42 0 q18 40 40 0','M870 470 L770 470 M880 520 L740 520 M870 570 L780 570'].map((d,i)=>`<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg></div>`)+lag(12,`<div class="bil"><div class="aand">${im('t2-7f','','Foxenfield peger på mikroskopet med PIP')}</div></div>`)),
 trin:[{rude:1},{kasse:'Isolationsstuen. Kl. 05.02',x:36.5,y:3.6},{lyd:'BIP',x:46,y:20,v:'-6deg',snd:'puls'},{hvem:'fox',t:'Hvem er det?',x:14.5,y:5.5,w:13,p:'nedv'},{hvem:'pip',t:'… Patient F. Tilstand: kritisk.',x:15.5,y:38,w:21,p:'v'},
  {rude:2},{hvem:'klon',t:'Du fik et liv. Jeg fik en tank.',x:83.6,y:3.6,w:14.4,p:'nedv'},
  {rude:3},{hvem:'klon',t:'Nu tager jeg mit eget.',x:18,y:53.5,w:15,p:'v',efter:700},{lyd:'SVUUUP!',x:20,y:86,v:'-5deg',snd:'svup',vent:1},
  {rude:4},{hvem:'fox',t:'PIP, kan det flyve?',x:41.6,y:53.6,w:12,p:'nedh'},{hvem:'pip',t:'Nej.',x:64,y:60,w:7,p:'nedv'},{hvem:'fox',t:'Det kan det om fem minutter.',x:45.5,y:89.5,w:25,p:'op',gaar:300}]}};
const box=document.createElement('div'); box.id='ts'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Tegneserie'); box.innerHTML='<div class="tip"></div>'; $('wrap').append(box); const tip=box.firstChild;
let on=false, ko=[], bagefter=null, S=null, n=0, skriv=null, nede=0, tid=[], laast=0, set={}; try{ set=JSON.parse(localStorage.getItem('foxenfield-historie'))||{}; }catch{}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, senere=(f,ms)=>tid.push(setTimeout(f,ms));
const SND={rude(){ tone(90,.25,'sine',.3,40); tone(420,.09,'triangle',.06,160); },alarm(){ for(let i=0;i<3;i++) tone(620,.22,'square',.04,880,i*.3); },dryp(){ tone(900,.09,'sine',.16,1700); tone(700,.09,'sine',.1,1400,.32); },puls(){ for(let i=0;i<3;i++) tone(980,.1,'sine',.1,980,i*.75); },svup(){ tone(1400,.9,'sawtooth',.06,120); tone(300,.5,'sine',.16,1500,.9); }};
const bogstav=h=>h==='pip'?tone(760+Math.random()*420,.045,'square',.022):h==='klon'?tone(150+Math.random()*50,.06,'sawtooth',.045):tone(250+Math.random()*60,.05,'triangle',.06);
function hent(k){                    // billederne hentes først, når en side skal bruges
  const s=SIDER[k]; if(s.el) return s.klar; s.el=document.createElement('div'); s.el.className='side s'+k; s.el.innerHTML=s.html; box.append(s.el);
  const q=[...s.el.querySelectorAll('img')].map(i=>{ i.src=i.dataset.src; return i.decode(); }); return s.klar=Promise.all(q).then(()=>true,()=>false); }
const knap=()=>pad.on?PADN[0][+pad.ps]:touch?'Tryk':'Klik eller Enter';
function tips(){ tip.textContent=`${knap()}: videre. Hold: spring over`; }
async function naeste(){
  S?.el.classList.remove('nu'); ryd(); const k=ko.shift(); if(!k) return slut(); S=null; tip.textContent='Henter siden …'; const ok=await Promise.race([hent(k),new Promise(r=>setTimeout(r,8000,false))]); if(!on) return;
  if(!ok) return naeste();           // kan billederne ikke hentes, skal spillet bare gå videre
  set[k]=1; try{ localStorage.setItem('foxenfield-historie',JSON.stringify(set)); }catch{}
  S=SIDER[k]; S.el.querySelectorAll('.rude').forEach(r=>r.classList.remove('vis','gaar','taler')); n=0; S.el.classList.add('nu'); tips(); frem(); }
function ryd(){ skriv&&clearInterval(skriv.id); skriv=null; tid.forEach(clearTimeout); tid=[]; S?.el.querySelectorAll('.boble,.kasse,.lyd').forEach(e=>e.remove()); }
function slut(){ on=false; box.classList.remove('on'); S=null; nede=0; ko=[]; const f=bagefter; bagefter=null; f?.(); }
function vis(s){
  const nu=S.el, r=nu.querySelectorAll('.rude.vis'), sidste=r[r.length-1]; if(s.rude){ nu.querySelector('.r'+s.rude).classList.add('vis'); SND.rude(); return; }
  const e=document.createElement('div'); e.style.left=s.x+'%'; e.style.top=s.y+'%'; nu.append(e);
  if(s.kasse){ e.className='kasse vis2'; e.textContent=s.kasse; return; }
  if(s.lyd){ e.className='lyd vis2'; e.style.setProperty('--v',s.v); e.textContent=s.lyd; SND[s.snd](); if(s.snd==='svup') sidste.classList.add('gaar'); return; }
  const k=Math.max(1,(touch?13.5:12)/(nu.clientWidth*.0162)); nu.style.setProperty('--k',k); const w=s.w*(1+(k-1)*.8); e.style.width=w+'%'; e.style.left=Math.max(1,Math.min(99-w,s.p==='h'?s.x-(w-s.w):s.x))+'%';
  e.className='boble vis2'+(s.hvem==='fox'?'':s.hvem==='pip'?' pipb':' klon'); const p=PIL[s.p]; if(p) e.innerHTML=`<svg viewBox="0 0 24 24" style="left:${p[0]};top:${p[1]}"><path d="${p[2]}"/></svg>`;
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
 dryp(g,w,h,t){ for(let i=0;i<4;i++){ const f=(t*.55+i*.27)%1, x=(.075+.052*i)*w, y=(.16+f*f*.5)*h; g.globalAlpha=f<.9?.95:0; g.fillStyle='#8dff70'; g.strokeStyle='#0b2a12'; g.lineWidth=w/600; g.beginPath(); g.moveTo(x,y-w*.012); g.quadraticCurveTo(x+w*.006,y,x,y+w*.003); g.quadraticCurveTo(x-w*.006,y,x,y-w*.012); g.fill(); g.stroke(); } },
 puls(g,w,h,t){ const x0=.672*w, x1=.85*w, y=.24*h, a=.085*h, f=(t*.42)%1; g.lineWidth=w/330; g.lineCap='round'; g.strokeStyle='#5dff8a'; const K=u=>{ const q=(u*3)%1; return q<.4||q>.72?0:q<.48?-.18:q<.52?.2:q<.58?-1:q<.64?.62:q<.68?-.12:0; }; let p=null; for(let i=0;i<=90;i++){ const u=i/90, d=(f-u+1)%1, X=lerp(x0,x1,u), Y=y+K(u)*a; if(p&&d<.9){ g.globalAlpha=1-d; g.beginPath(); g.moveTo(...p); g.lineTo(X,Y); g.stroke(); } p=[X,Y]; } g.globalAlpha=1; g.fillStyle='#c8ffd8'; g.beginPath(); g.arc(lerp(x0,x1,f),y+K(f)*a,w/210,0,7); g.fill(); },
 gnist(g,w,h,t){ for(const [a,b,q] of PR){ const f=(t*(.18+q*.3)+a)%1, v=b*6.28+f*3, r=(1-f)*.2*w; g.globalAlpha=f*.8; g.fillStyle=q>.5?'#7dffc8':'#d8fff0'; g.beginPath(); g.arc(.2*w+Math.cos(v)*r,.6*h+Math.sin(v)*r*.9,(1+q*2)*w/520,0,7); g.fill(); } }};
function liv(ms){ requestAnimationFrame(liv); if(!on||!S) return; const t=ms/1000; if(nede){ const h=(performance.now()-nede-250)/650; tip.style.setProperty('--h',Math.max(0,Math.min(1,h))); if(h>=1) return spring(); }
  if(!calm) S.el.querySelectorAll('.lag[data-d]').forEach((l,i)=>{ const d=+l.dataset.d; l.style.transform=`translate(${Math.sin(t*.33+(i>>1))*d*.09}%,${Math.cos(t*.26)*d*.05}%)`; });
  S.el.querySelectorAll('.rude.vis canvas').forEach(c=>{ const w=c.clientWidth, h=c.clientHeight, g=c.getContext('2d'); if(!w) return; if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } g.clearRect(0,0,w,h); g.globalAlpha=1; MAL[c.dataset.k](g,w,h,t); }); }
requestAnimationFrame(liv);
function show(k,f){ if(on) return; on=true; laast=performance.now()+200; ko=[...k]; bagefter=f; for(const q in input) input[q]=0; held.clear(); audioOn(); box.classList.add('on'); document.activeElement?.blur?.(); naeste(); }
const klaret=()=>done[0]||set[2]; $('hist').addEventListener('click',e=>{ e.stopPropagation(); $('hist').blur(); show(klaret()?[1,2]:[1],null); });
setTimeout(()=>{ if(!set[1]) hent(1); },1500);
return {get on(){ return on; }, show, pad:padf, SIDER, frem,
  // side 1 vises før den første bane, side 2 når den er klaret. true betyder, at tegneserien overtager
  before(ready){ if(window.KON?.on||$('lab').style.display==='flex'||$('kon').style.display==='flex'||lv!==0) return false; if(won&&!ready&&!set[2]){ show([2],()=>play()); return true; } if(!won&&!started&&!set[1]){ show([1],()=>play()); return true; } return false; }};
})();

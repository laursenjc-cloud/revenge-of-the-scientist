'use strict';
/* ================= HJERNEN (prøvebane) =================
   Set bagfra: Dr. Foxenfield løber af sig selv hen over hjernen. x er sidelæns, h er højden, d er afstanden fremad.
   terr() i JavaScript og T() i grafikkortets program er den samme formel, så hun står præcis på det, man ser. Ret dem altid sammen. */
{
const K=KON.kit, {H,art,at0,foot,disc,circle,ctl,norm}=K, F=330, B0=22600, EDGE=235, LANE=150, NODE=62, POOL=-105;
const img=new Image(); img.src=HERO3.src; img.decode().then(()=>{ for(const [n,[x,y,w,h,px,ax,ay]] of Object.entries(HERO3.f)){ const c=canvas(w,h); c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h); Object.assign(c,{lw:w/px,lh:h/px,ax,ay}); (H['b_'+n.replace(/\d+$/,'')]??=[]).push(c); } }).catch(()=>{});
/* ---------- overfladen på grafikkortet ---------- */
const SHARED=`
  uniform float now; uniform vec4 gap[8]; uniform vec4 bump[8]; uniform vec4 rip[5];
  float ged(vec4 q,float x,float d){ return abs(d-q.x-q.z*sin(x*.012+q.w))-q.y; }
  float bas(float x,float z){ return -6e-5*z*max(z,0.)-1.7e-4*x*x; }
  float T(float x,float d){
    float y=9.*sin(d*.0105+sin(x*.008)*1.4)+7.*sin(x*.016+d*.0037)+2.5*sin(now*2.1+d*.013);
    for(int i=0;i<5;i++){ vec4 q=rip[i]; if(q.w>0.){ float r=length(vec2(x-q.x,d-q.y)); y-=q.w*exp(-q.z*2.7-r*.0095)*cos(r*.05-q.z*15.); } }
    for(int i=0;i<8;i++){ vec4 q=bump[i]; if(q.y>0.){ float e=(d-q.x-(q.w>.5?0.:14.*sin(x*.014+q.x)))/q.z; y+=q.y*exp(-e*e); } }
    float s=0.; for(int i=0;i<8;i++) if(gap[i].y>0.) s=max(s,1.-smoothstep(-16.,12.,ged(gap[i],x,d)));
    return mix(y,${POOL.toFixed(1)},s); }`;
const VS=`#version 300 es
  precision highp float; in vec2 g; uniform vec2 view, off; uniform vec4 cam; out vec4 w; ${SHARED}
  void main(){ float z=-150.+2450.*pow(g.y,1.9), k=${F}./(${F}.+z), Z=view.y/440., x=cam.x+(g.x*2.-1.)*min((view.x*.5+70.)/(k*Z),2100.), d=cam.z+z, y=T(x,d); w=vec4(x,d,z,y);
    vec2 s=vec2(view.x*.5+(x-cam.x)*k*Z, view.y*.34+(cam.y-y-bas(x,z))*k*Z)+off; float q=1./k; gl_Position=vec4((s.x/view.x*2.-1.)*q,(1.-s.y/view.y*2.)*q,0.,q); }`;
const FS=`#version 300 es
  precision highp float; in vec4 w; uniform vec4 cam; uniform vec3 zone; uniform float fine, hurt; out vec4 o; ${SHARED}
  float hs(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
  float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
  // hjernevindinger: seks bølger med samme længde lægges sammen, og furerne ligger, hvor summen er nul
  float gy(vec2 p){ p+=26.*vec2(sin(p.y*.013+1.),sin(p.x*.017)); float v=0., a=.3; for(int i=0;i<6;i++){ v+=sin(dot(p,vec2(cos(a),sin(a)))*.047+a*9.7); a+=.5236+.07*float(i); } return abs(v)*.62; }
  float hump(float v){ float r=1.-clamp(v,0.,1.); return sqrt(max(0.,1.-r*r)); }
  void main(){
    float x=w.x, d=w.y, z=w.z; vec2 p=vec2(x,d); float v=gy(p), e=2.2, far=exp(-max(z,0.)/1500.);
    float h0=T(x,d)+22.*hump(v), hx=T(x+e,d)+22.*hump(gy(p+vec2(e,0.))), hd=T(x,d+e)+22.*hump(gy(p+vec2(0.,e)));
    vec3 n=normalize(vec3(-(hx-h0)/e+x*3.4e-4,1.,-(hd-h0)/e+max(z,0.)*1.2e-4)), see=normalize(vec3(cam.x-x,cam.y-w.w,-${F}.-z)), L=normalize(vec3(-.45,.8,.18));
    float gd=1e3; for(int i=0;i<8;i++) if(gap[i].y>0.) gd=min(gd,ged(gap[i],x,d)); float deep=1.-smoothstep(-10.,${POOL.toFixed(1)}*-1.,w.w-(${POOL.toFixed(1)}));
    float art=0., mig=0., ae=0.; for(int i=0;i<8;i++){ vec4 q=bump[i]; if(q.y>0.){ float c=(d-q.x-(q.w>.5?0.:14.*sin(x*.014+q.x)))/q.z, m=1.-smoothstep(.95,1.2,abs(c)); if(q.w>.5) mig=max(mig,exp(-c*c*1.2)); else if(m>art){ art=m; ae=c; } } }
    float r=hump(v), dif=max(0.,dot(n,L)), groove=1.-smoothstep(.0,.34,v);
    vec3 top=zone.x*vec3(.98,.63,.60)+zone.y*vec3(.80,.60,.86)+zone.z*vec3(.93,.42,.44), low=zone.x*vec3(.50,.13,.24)+zone.y*vec3(.27,.13,.42)+zone.z*vec3(.36,.03,.12);
    vec3 C=mix(low,top,r*.85+.15*ns(p*.05))*(.38+.72*dif); C+=top*.16*pow(1.-max(0.,dot(n,see)),2.5);
    if(fine>.5){ float a=ns(p*.021+vec2(0.,ns(p*.05)*.9)), b=1.-smoothstep(.0,.035,abs(a-.5)), a2=ns(p*.034+40.), b2=1.-smoothstep(.0,.03,abs(a2-.5)); C=mix(C,vec3(.70,.06,.13)*(.5+.6*dif),b*.62*far); C=mix(C,vec3(.30,.18,.52)*(.5+.6*dif),b2*.38*far); }
    // tanker: lys, der løber gennem furerne
    float th=pow(max(0.,sin(ns(p*.006)*22.+d*.004-now*3.4)),14.); C+=mix(vec3(.35,.85,1.),vec3(1.,.35,.25),zone.z)*groove*th*1.5;
    C+=vec3(1.,.93,.92)*pow(max(0.,dot(n,normalize(L+see))),46.)*.5*(1.-deep);
    // dybe furer: lys kant, mørk væg og rygmarvsvæske i bunden
    C+=vec3(1.,.72,.66)*smoothstep(20.,4.,gd)*smoothstep(-8.,2.,gd)*.5; float in1=1.-smoothstep(-14.,0.,gd); C=mix(C,low*.55*(.4+dif),in1); float pool=smoothstep(-13.,-20.,gd), sp=(ns(mat2(.8,.6,-.6,.8)*p*.045+now*.8)+ns(mat2(.6,-.8,.8,.6)*p*.021-now*.5)+ns(mat2(.96,.28,-.28,.96)*p*.09-now))*.42; C=mix(C,vec3(.03,.24,.34)+vec3(.1,.62,.72)*pow(sp,3.)+vec3(.02,.2,.24)*sin(now*2.+x*.03),pool);
    // pulsåre
    vec3 ar=vec3(.86,.08,.13)*(.35+.9*max(0.,1.-ae*ae*.8))+vec3(1.,.75,.7)*exp(-pow((ae-.25)*5.,2.))*.6; ar*=1.+.35*sin(x*.045-now*9.); C=mix(C,ar,art*(1.-pool));
    C=mix(C,vec3(1.,.16,.34)*(.8+.5*sin(x*.06+now*22.)*sin(x*.021-now*13.))+vec3(1.,.8,.5)*pow(mig,6.),mig*.9);
    vec3 fog=zone.x*vec3(.33,.10,.26)+zone.y*vec3(.15,.10,.36)+zone.z*vec3(.36,.03,.10); C=mix(fog,C,far*.92+.08*(1.-smoothstep(600.,2000.,z))); C=mix(C,vec3(1.,.2,.3),hurt*.25); o=vec4(pow(C,vec3(.92)),1.); }`;
class Brain {
  constructor(gl){
    this.gl=gl; const sh=(t,s)=>{ const q=gl.createShader(t); gl.shaderSource(q,s); gl.compileShader(q); if(!gl.getShaderParameter(q,gl.COMPILE_STATUS)&&!gl.isContextLost()) console.error(gl.getShaderInfoLog(q)); return q; }, p=this.p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS)); gl.bindAttribLocation(p,0,'g'); gl.linkProgram(p); this.ok=gl.getProgramParameter(p,gl.LINK_STATUS);
    const N=96, M=230, v=[], x=[]; for(let j=0;j<=M;j++) for(let i=0;i<=N;i++) v.push(i/N,1-j/M); for(let j=0;j<M;j++) for(let i=0;i<N;i++){ const a=j*(N+1)+i, b=a+N+1; x.push(a,a+1,b,a+1,b+1,b); }      // fjernest først
    this.n=x.length; this.vao=gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),gl.STATIC_DRAW); gl.bindVertexArray(null);
    this.u=Object.fromEntries(['view','off','cam','zone','fine','hurt','now','gap','bump','rip'].map(k=>[k,gl.getUniformLocation(p,k)])); }
  draw(q){ const gl=this.gl, u=this.u; gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.disable(gl.BLEND); gl.uniform2f(u.view,VW,VH); gl.uniform2f(u.off,q.x,q.y); gl.uniform4f(u.cam,...q.cam,0); gl.uniform3f(u.zone,...q.zone); gl.uniform1f(u.fine,gfx==='fast'?0:1); gl.uniform1f(u.hurt,q.hurt); gl.uniform1f(u.now,q.now); gl.uniform4fv(u.gap,q.gap); gl.uniform4fv(u.bump,q.bump); gl.uniform4fv(u.rip,q.rip); gl.drawElements(gl.TRIANGLES,this.n,gl.UNSIGNED_SHORT,0); gl.bindVertexArray(null); gl.enable(gl.BLEND); }
}
/* ---------- samme overflade i spillet ---------- */
const sst=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
const ged=(q,x,d)=>Math.abs(d-q.d-q.a*Math.sin(x*.012+q.s))-q.w;
const bas=(x,z)=>-6e-5*z*Math.max(z,0)-1.7e-4*x*x;
function terr(g,x,d,solid){           // solid: kun det, hun kan stå på. Migrænebølger rammer i stedet
  let y=9*Math.sin(d*.0105+Math.sin(x*.008)*1.4)+7*Math.sin(x*.016+d*.0037)+2.5*Math.sin(g.now*2.1+d*.013);
  for(const q of g.rip){ const r=Math.hypot(x-q.x,d-q.d); y-=q.a*Math.exp(-q.t*2.7-r*.0095)*Math.cos(r*.05-q.t*15); }
  for(const q of g.nb){ if(solid&&q.m) continue; const e=(d-q.d-(q.m?0:14*Math.sin(x*.014+q.d)))/q.w; y+=q.h*Math.exp(-e*e); }
  let s=0; for(const q of g.ng) s=Math.max(s,1-sst(-16,12,ged(q,x,d))); return lerp(y,POOL,s);
}
const pro=(g,x,y,z)=>{ const k=F/(F+z), Z=VH/440; return [VW/2+(x-g.cx)*k*Z, VH*.34+(g.cy-y-bas(x,z))*k*Z, k*Z]; };
const ZN=[{d:0,n:'PANDELAPPEN',c:'#ffb0a8'},{d:10000,n:'ISSELAPPEN',c:'#d8b0ff'},{d:B0-600,n:'MIGRÆNEN',c:'#ff6a6a'}];
const NOTE=[262,330,392], boss=hiRes(()=>spr(120,104,s=>{ const R=['#3a0418','#8a0c2c','#d8203c','#ff6a5a'], D=['#2a0214','#5a0a24','#8a1430']; for(const [x,y,a,b] of [[34,40,26,24],[60,28,28,22],[86,40,26,24],[26,60,20,19],[94,60,20,19],[60,58,38,28]]) s.ell(x,y,a,b,R); for(const [x,y,u,v] of [[60,6,60,32],[40,18,34,34],[80,18,86,34],[20,42,34,46],[100,42,86,46],[46,10,52,26],[74,10,68,26],[14,62,28,62],[106,62,92,62]]) s.cap(x,y,u,v,1.5,1.5,D); s.poly([[30,48],[54,58],[50,68],[34,64]],'#ffe95a').poly([[90,48],[66,58],[70,68],[86,64]],'#ffe95a').ell(45,61,3.2,4,['#2a0214']).ell(75,61,3.2,4,['#2a0214']); s.poly([[38,76],[46,72],[53,77],[60,72],[67,77],[74,72],[82,76],[76,88],[67,83],[60,89],[53,83],[44,88]],'#1a0210').poly([[46,75],[50,81],[53,77]],'#fff').poly([[74,75],[70,81],[67,77]],'#fff'); }));
const V=[430,535,625], G=1150;       // hop og de to næste gyngehop
const hj={id:'hjerne',name:'Hjernen',sub:'Løb og gyng, set bagfra',text:'Hjernen viser en tanke. Husk ruten, og hop den samme vej på nerveknuderne. Krydsede nerver bytter om på højre og venstre, og til sidst venter Migrænen.',
  get keys(){ return `${label('l')} og ${label('r')} styrer, W og ${label('d')} skifter fart, ${label('u')} hopper, hold for at svæve, musen sigter, ${label('s')} skyder, ${label('dash')} er dash`; },tkeys:'Venstre finger styrer, højre finger skyder. HOP hopper, og holder du den, svæver du',pkeys:'Venstre pind styrer, {u} hopper, hold for at svæve, højre pind sigter, {s} skyder, {dash} er dash',btn:['jump','HOP'],get goal(){ return KON.g?.boss?'MIGRÆNEN':'Hjernen'; },amb:[255,255,255],
  pic:()=>H.b_hop?.[0]||art.tube,
  init(g){ Object.assign(g,{x3:0,vx:0,h:0,vh:0,d:0,sp:380,now:0,land:true,air:0,lv:0,press:9,gr:0,fuel:1,cx:0,cy:205,ch:0,rip:[],ng:[],nb:[],gaps:[],nbAll:[],ob:[],fj:[],sk:[],yaw:0,cool:0,sq:0,run:0,zi:-1,best:0,all:0,glide:false,lakes:[],lake:null,cross:false,cx9:0,str:null,boss:null,zap:[]}); if(this.cp){ g.d=this.cp; g.t=5; this.cp=0; } this.build(g); g.ob=g.ob.filter(o=>o.d>g.d+200); g.fj=g.fj.filter(e=>e.d>g.d+500); g.lakes=g.lakes.filter(l=>l.d0>g.d); this.near(g); },
  build(g){ const n=seeded(41), rn=(a,b)=>a+n()*(b-a), gap=(d,w,a=26)=>g.gaps.push({d,w,a,s:rn(0,6)}), pul=(d,h=30,w=30)=>g.nbAll.push({d,h,w}), O=(k,d,x=0,o={})=>g.ob.push({k,d,x,...o}), foe=(k,d,x)=>g.fj.push({k,d,x,x0:x,t:rn(0,6),...({virus:{hp:1,r:26,h:30},phage:{hp:2,r:30,h:66},tardi:{hp:5,r:36,h:34}})[k]});
    const bue=(d,l,top,c=5,x=0)=>{ for(let i=0;i<c;i++){ const f=i/(c-1); O('minde',d-l/2+l*f,x+Math.sin(d+i*.6)*0,{h:34+top*4*f*(1-f)}); } }, tal=(d,x)=>{ for(let i=0;i<4;i++) O('minde',d+i*90,x+i*18,{h:34}); };
    const lake=(d,rows,o)=>this.sea(g,d,rows,o), port=d=>O('port',d);
    // pandelappen: hop, knuder og den første rute
    tal(1250,-60); gap(2050,64); bue(2050,300,62); foe('virus',2600,60); pul(3000); bue(3300,400,150,5); gap(3300,110);
    lake(4000,[[1],[2],[1],[0]]); foe('virus',6200,-80); foe('virus',6300,80); O('plak',6650,0); lake(7700,[1,0,1],{husk:1}); O('kaffe',9700,0,{h:40});
    // isselappen: krydsede nerver, knuder der glider, og en længere rute
    port(10500); for(const [d,x] of [[11000,-150],[11000,0],[11420,150],[11420,0],[11840,-150],[11840,0],[12260,150],[12260,-150]]) O('plak',d,x*1.05); for(const [d,x] of [[10900,150],[11320,-150],[11740,150],[12160,0]]) tal(d-60,x); port(12700);
    foe('phage',13100,-60); lake(13700,[[0,2],[1],[0,2],[1],[1]],{sway:1}); foe('tardi',16350,0); port(16700); O('gnist',17150,-120,{v:90}); O('plak',17150,110); lake(17500,[[1],[0],[1]]); port(19350);
    lake(20550-0,[1,2,1,0],{husk:1}); 
    g.ob.sort((a,b)=>a.d-b.d); g.fj.sort((a,b)=>a.d-b.d); g.need=g.ob.filter(o=>o.k==='minde').length; },
  // et stykke væske med rækker af nerveknuder. Med husk er kun én knude i hver række den rigtige
  sea(g,d,rows,o={}){ const st=400, l={d0:d,d1:d+st*rows.length+240,i:-1,good:0,pv:0,...o,rows:rows.map((q,i)=>({d:d+300+i*st,n:o.husk?[0,1,2]:q,ok:o.husk?q:null,res:0,lane:-1,s:i*1.7}))}; g.lakes.push(l); g.gaps.push({d:(l.d0+l.d1)/2,w:(l.d1-l.d0)/2,a:10,s:d%6}); if(!o.husk) rows.forEach((q,i)=>{ const a=l.rows[i]; g.ob.push({k:'minde',d:a.d-200,x:(q[0]-1)*LANE,h:112},{k:'minde',d:a.d,x:(q[0]-1)*LANE,h:52}); }); return l; },
  nx(g,l,a,i){ return (i-1)*LANE+(l.sway?Math.sin(g.now*1.25+a.s)*46:0); },
  aim(g,d,y){ const T=Math.max(.3,(d-g.d)/g.lake.v); g.vh=(y-g.h)/T+G*T/2; g.land=false; g.glide=false; g.air=0; g.sq=-.16; },
  nextRow(g){ const l=g.lake; l.miss=false; l.i++; if(l.i<l.rows.length) this.aim(g,l.rows[l.i].d,8); else this.aim(g,l.d1+50,terr(g,g.x3,l.d1+50,true)); },
  sail(g,dt){                          // hoppene mellem knuderne er automatiske. Spillerens opgave er at styre hen til den rigtige
    const l=g.lake; g.vh-=G*dt; g.h+=g.vh*dt; if(l.miss){ if(g.h<=POOL){ this.splashDown(g); K.hurt(); this.nextRow(g); } return; }
    if(l.i>=l.rows.length){ if(g.d>=l.d1+50){ l.done=true; g.lake=null; g.h=terr(g,g.x3,g.d,true); g.vh=0; g.land=true; g.gr=0; g.sq=.2; g.press=9; this.splash(g,g.x3,g.d,16); if(l.husk) this.recall(g,l); } return; }
    const a=l.rows[l.i]; if(g.d<a.d) return; const i=a.n.find(i=>Math.abs(this.nx(g,l,a,i)-g.x3)<NODE+6); if(i===undefined){ l.miss=true; a.res=-1; return; }
    a.lane=i; g.h=8; const p=pro(g,g.x3,8,0); if(a.ok===null||a.ok===i){ a.res=1; l.good++; puff(p[0],p[1],16,['#8fe8ff','#fff'],150,{g:200,up:50}); tone(NOTE[i]*2,.28,'triangle',.13,NOTE[i]*2); tone(NOTE[i],.2,'sine',.12,NOTE[i]); if(l.husk) this.zapB(g,3); }
    else { a.res=-1; shake=8; puff(p[0],p[1],24,['#ff3f5a','#ffe95a','#fff'],210,{g:0}); tone(90,.35,'sawtooth',.13,60); popup(p[0],p[1]-120,'FORKERT','#ff6a6a'); g.inv=0; K.hurt(); if(g.boss&&g.boss.hp>0) g.boss.hp=Math.min(g.boss.max,g.boss.hp+5); } this.nextRow(g); },
  recall(g,l){ const all=l.good===l.rows.length, p=pro(g,g.x3,g.h,0); if(!all) return; popup(p[0],p[1]-150,'HUSKET!','#8ff5e0'); [0,4,7,12].forEach((n,i)=>tone(523*2**(n/12),.2,'triangle',.1,523*2**(n/12),i*.07)); g.score+=10; if(g.boss){ this.zapB(g,16); if(g.boss.hp>0&&g.hp<g.max) g.hp++; } else if(g.hp<g.max) g.hp++; },
  zapB(g,n){ const b=g.boss; if(!b||b.hp<=0) return; g.zap.push({t:.3,n}); this.hurtB(g,n); shake=Math.max(shake,n>5?9:3); noise(.2,.1,3500); },
  hurtB(g,n){ const b=g.boss; b.hp-=n; b.fl=.08; if(b.hp<=0&&!g.end){ b.hp=0; const p=pro(g,b.x,b.y,b.z); for(let i=0;i<4;i++) puff(p[0],p[1],30,['#fff','#ffe95a','#ff4a5a','#8a0c2c'],120+i*90,{g:40}); shake=14; noise(.7,.25,600); g.str=null; for(const w of g.nbAll) if(w.m) w.off=true; K.win(); } },
  splashDown(g){ const p=pro(g,g.x3,POOL,0); puff(p[0],p[1]-10,26,['#8fe8ff','#d8ffff','#3fb8d0'],190,{g:500,up:120}); noise(.3,.14,1400); g.h=POOL; },
  strike(g,lanes){ g.str={lanes,t:0}; tone(1200,.5,'square',.03,1500); },
  // Migrænen: bølger, lyn i banerne og en rute at huske. Hver runde er hårdere end den forrige
  boss1(g,dt){ let b=g.boss; if(!b){ if(g.d<B0) return; b=g.boss={hp:100,max:100,x:0,y:330,z:1500,t:0,st:0,n:0,cd:1.6,fl:0}; popup(VW/2,VH*.24,'MIGRÆNEN','#ff6a6a'); tone(60,1.4,'sawtooth',.16,140); shake=10; }
    b.t+=dt; b.fl-=dt; b.z=lerp(b.z,520,1-Math.exp(-1.6*dt)); b.x=lerp(b.x,g.lakes.some(l=>l.husk&&!l.done)?330:Math.sin(b.t*.8)*150,1-Math.exp(-2.5*dt)); b.y=250+Math.sin(b.t*1.7)*20; if(g.end) return; const L=b.st/3|0, kind=b.st%3; if(g.lakes.some(l=>!l.done)) return; if((b.cd-=dt)>0) return;
    if(kind===0){ g.nbAll.push({d:g.d+1500,h:50,w:28,m:1}); tone(70,.7,'sawtooth',.09,150); b.cd=b.n%3===1?.42:L?1.25:1.45; if(L&&b.n%3===2) this.strike(g,[Math.random()*3|0]); if(++b.n>=4+Math.min(3,L)){ b.n=0; b.st++; b.cd=2.7; } }
    else if(kind===1){ const f=Math.random()*3|0, one=L===0&&b.n<2; this.strike(g,one?[f]:[0,1,2].filter(i=>i!==f)); b.cd=lerp(1.65,1.25,Math.min(1,L/2)); if(++b.n>=4+Math.min(2,L)){ b.n=0; b.st++; b.cd=1.9; } }
    else { const m=3+Math.min(2,L), q=[]; let a=1; for(let i=0;i<m;i++){ const o=[0,1,2].filter(i=>Math.abs(i-a)<=1&&(i!==a||Math.random()<.25)); a=o[Math.random()*o.length|0]; q.push(a); } this.sea(g,g.d+700+m*230,q,{husk:1}); b.st++; b.cd=1.2; } },
  near(g){ const ok=(q,w)=>q.d+w>g.d-260&&q.d-w<g.d+2350; g.ng=g.gaps.filter(q=>ok(q,q.w+q.a)).slice(0,8); g.nb=g.nbAll.filter(q=>!q.off&&ok(q,60)).slice(0,8); },
  splash(g,x,d,a){ g.rip.unshift({x,d,a,t:0}); g.rip.length=Math.min(5,g.rip.length); },
  up(g,v,lv){ g.vh=v; g.land=false; g.air=0; g.lv=lv; g.press=9; g.sq=-.16; this.splash(g,g.x3,g.d,10+lv*7); [0,4,7].slice(0,lv+1).forEach((n,i)=>tone(260*2**(n/12),.12,'square',.05,520*2**(n/12),i*.04)); if(lv>0){ const p=pro(g,g.x3,g.h,0); popup(p[0],p[1]-135*p[2],lv>1?'SUPERGYNG!':'GYNG!',lv>1?'#ffe95a':'#8ff5e0'); puff(p[0],p[1],10+lv*8,['#ffd0d8','#fff','#ff8ab4'],130+lv*50,{g:200,up:40}); } g.best=Math.max(g.best,lv); },
  jumped(g){ this.up(g,V[g.gr<.15&&g.hopped?Math.min(2,g.lv+1):0],g.gr<.15&&g.hopped?Math.min(2,g.lv+1):0); g.hopped=true; },
  ouch(g){ if(g.dashT>0) return false; return K.hurt(); },
  step(g,dt,c){
    g.now+=dt; for(const q of g.rip) q.t+=dt; g.rip=g.rip.filter(q=>q.t<1.6); g.sq*=Math.exp(-9*dt); const dead=g.end<0, z3=g.d>B0-600, prog=clamp(g.d/B0,0,1), sea=g.lake; if(dead) this.cp=g.d>B0-900?B0-900:g.d>10000?10100:0;
    const base=lerp(430,560,prog)-c.y*80, want=g.end>0?300:base+(g.dashT>0?620:0); if(!sea) g.sp=lerp(g.sp,want,1-Math.exp(-(g.dashT>0?18:4)*dt)); g.d+=g.sp*dt;
    if(g.cross&&!g.end) c.x=-c.x; if(c.dash&&g.dashC<=0){ g.dashT=.24; g.dashC=1.5; g.dx=c.x*640; if(g.vh<0) g.vh=0; noise(.14,.08,3000); }
    g.vx=g.dashT>0?g.dx:lerp(g.vx,c.x*330,1-Math.exp(-(g.land?11:7)*dt)); g.x3=clamp(g.x3+g.vx*dt,-EDGE,EDGE); this.near(g);
    // hop, gyng og svæv. Trykket huskes et øjeblik før landing
    const hit=c.jump&&!g.jh; g.jh=c.jump; g.press+=dt; if(hit) g.press=0; const t=terr(g,g.x3,g.d,true);
    if(!sea){ const l=g.lakes.find(l=>!l.done&&g.d>=l.d0-24); if(l&&g.end>=0){ g.lake=l; l.v=clamp(g.sp,440,560); g.sp=l.v; this.nextRow(g); g.kast=true; tone(260,.2,'square',.06,640); this.splash(g,g.x3,g.d,18); } }
    if(g.lake) this.sail(g,dt); else if(g.land){ g.gr+=dt; if(g.gr>.15){ g.hopped=false; g.lv=0; } g.fuel=Math.min(1,g.fuel+dt*1.6); g.run+=g.sp*dt; if(t<-55) { g.land=false; g.vh=0; g.air=0; g.hopped=false; } else g.h=t;
      const p=g.nb.find(q=>!q.m&&Math.abs(g.d-q.d-14*Math.sin(g.x3*.014+q.d))<q.w*.7); if(p&&g.land){ this.artery(g,p); } else if(g.land&&g.press<.2&&!g.end){ this.jumped(g); } }
    else { g.air+=dt; g.glide=false; if(!(g.dashT>0)){ g.vh-=G*dt; if(!c.jump&&g.vh>210&&!g.kast) g.vh-=G*1.1*dt; if(c.jump&&g.vh<-50&&g.fuel>0){ g.vh=Math.max(g.vh,-50); g.fuel-=dt/1.15; g.glide=true; } } g.h+=g.vh*dt;
      if(g.vh<=0) g.kast=false; if(g.h<=t&&g.vh<=0||g.h<t-34){ const p=g.nb.find(q=>!q.m&&Math.abs(g.d-q.d-14*Math.sin(g.x3*.014+q.d))<q.w);
        if(t<-55||g.h<t-34){ this.fald(g); } else if(p) this.artery(g,p); else { const f=-g.vh; g.h=t; g.vh=0; g.land=true; g.gr=0; g.glide=false; g.sq=clamp(f/2400,.05,.26); this.splash(g,g.x3,g.d,clamp(f/26,5,24)); tone(120,.1,'sine',.09,60); if(g.press<.2&&!g.end){ g.hopped=true; this.jumped(g); } } } }
    // kameraet følger kun hende, aldrig sigtekornet
    g.cx=g.x3; g.ch=lerp(g.ch,Math.max(-20,g.h)*.62,1-Math.exp(-7*dt)); g.cy=205+g.ch; const q=pro(g,g.x3,g.h,0); g.x=-999; g.y=-999; g.px=q[0]; g.py=q[1];
    // sigte: retningen er fri, men afstanden til sigtekornet er altid den samme med pind og fingre
    if(touch||pad.on){ g.yaw=c.drag===null?0:clamp(norm(c.drag+Math.PI/2),-1.15,1.15); g.ty=null; } else if(mouse.on) this.mouse(g);
    g.cool-=dt; if(c.fire&&g.cool<=0&&!g.end){ g.cool=.14; const s=1500; g.sk.push({x:g.x3+15,h:g.h+44,d:g.d+20,vx:Math.sin(g.yaw)*s,vd:Math.cos(g.yaw)*s+g.sp,t:.95,h1:g.ty}); tone(rnd(820,900),.07,'triangle',.06,300); }
    for(const s of g.sk){ const a=s.d; s.t-=dt; s.x+=s.vx*dt; s.d+=s.vd*dt; const gh=terr(g,s.x,s.d,true); s.h=lerp(s.h,s.h1??Math.max(gh,-20)+36,1-Math.exp(-7*dt)); for(const e of g.fj) if(e.hp>0&&e.d>a-34&&e.d<s.d+34&&Math.abs(e.x-s.x)<e.r+9&&Math.abs(e.y-s.h)<72){ s.t=0; this.hitE(g,e,1); break; } if(s.t>0&&g.boss&&g.boss.hp>0&&a<g.d+g.boss.z&&s.d>=g.d+g.boss.z-20&&Math.abs(s.x-g.boss.x)<125){ s.t=0; this.hurtB(g,.2); const p=pro(g,s.x,g.boss.y-40,g.boss.z); puff(p[0],p[1],3,C.med,90); tone(300,.04,'square',.025,200); } if(s.t>0) for(const o of g.ob) if(o.k==='plak'&&o.d>a-20&&o.d<s.d+20&&Math.abs(o.x-s.x)<52){ s.t=0; o.hp=(o.hp??4)-1; const p=pro(g,o.x,o.y+30,o.d-g.d); puff(p[0],p[1],5,['#ffe9a0','#c9a040'],90); if(o.hp<=0){ o.got=1; g.score+=2; puff(p[0],p[1],26,['#ffe9a0','#c9a040','#fff'],170); noise(.2,.12,900); } else tone(300,.04,'square',.03,200); break; } } g.sk=g.sk.filter(s=>s.t>0);
    // fjender: hop på dem, og bliv kastet op
    for(const e of g.fj){ const z=e.d-g.d; if(z>1700) break; e.t+=dt; e.fl=(e.fl||0)-dt; if(e.k==='virus') e.x=e.x0+Math.sin(e.t*1.7)*42; if(e.k==='tardi'){ e.x+=clamp(g.x3-e.x,-70,70)*dt; e.d-=60*dt; } if(e.k==='phage'){ e.x=lerp(e.x,g.x3,1-Math.exp(-.8*dt)); e.d-=40*dt; } e.y=Math.max(terr(g,e.x,e.d,true),-10)+e.h+(e.k==='phage'?Math.sin(e.t*3)*10:Math.abs(Math.sin(e.t*4))*8);
      if(z<34&&z>-30&&e.hp>0&&!g.end&&Math.abs(e.x-g.x3)<e.r+15){ const over=g.h-e.y; if(g.dashT>0) this.hitE(g,e,9); else if(!g.land&&g.vh<60&&over>-26&&over<46){ this.hitE(g,e,9); g.h=Math.max(g.h,e.y+10); g.hopped=true; this.up(g,V[Math.min(2,g.lv+1)],Math.min(2,g.lv+1)); } else if(over<e.r&&over>-70) this.ouch(g); } } g.fj=g.fj.filter(e=>e.hp>0&&e.d>g.d-160);
    for(const o of g.ob){ const z=o.d-g.d; if(z>1700) break; if(o.k==='gnist') o.x=clamp(o.x+(o.v||0)*dt,-210,210), Math.abs(o.x)>=210&&(o.v*=-1); o.y=o.k==='minde'||o.k==='kaffe'?o.h:Math.max(terr(g,o.x,o.d,true),-20);
      if(o.k==='port'){ if(z<0){ o.got=1; if(!g.end){ g.cross=!g.cross; g.cx9=1; flash=.12; tone(g.cross?700:300,.35,'sawtooth',.08,g.cross?250:800); const p=pro(g,g.x3,g.h,0); popup(p[0],p[1]-150,g.cross?'HØJRE OG VENSTRE ER BYTTET!':'NORMALT IGEN',g.cross?'#ffe95a':'#8ff5e0'); } } continue; }
      if(o.k==='minde'||o.k==='kaffe'){ if(Math.abs(z)<40&&Math.abs(o.x-g.x3)<58&&Math.abs(o.y-g.h-32)<62&&!dead){ if(o.k==='kaffe'&&g.hp>=g.max) continue; o.got=1; const p=pro(g,o.x,o.y,0); puff(p[0],p[1],14,o.k==='kaffe'?['#ffd8a0','#fff']:['#8fe8ff','#fff','#ffb0e0'],130,{g:0}); if(o.k==='kaffe'){ g.hp++; popup(p[0],p[1]-30,'+1','#ff8ab4'); tone(520,.2,'triangle',.1,1040); } else { g.n++; g.score++; if(g.n%25===0&&g.hp<g.max){ g.hp++; popup(p[0],p[1]-60,'25 MINDER: +1 HJERTE','#ff8ab4'); } tone(640+(g.n%8)*70,.12,'triangle',.09,900+(g.n%8)*90); } } }
      else if(z<26&&z>-26&&!g.end&&Math.abs(o.x-g.x3)<(o.k==='plak'?56:62)&&g.h-o.y<(o.k==='plak'?58:46)){ if(o.k==='plak'&&g.dashT>0){ o.got=1; noise(.2,.12,900); } else this.ouch(g); } } g.ob=g.ob.filter(o=>!o.got&&o.d>g.d-160);
    // ruten vises i en tankeboble, før væsken kommer
    for(const l of g.lakes) if(l.husk&&!l.done&&g.lake!==l&&g.d>l.d0-l.rows.length*230-420){ const a=l.pv; l.pv+=dt; const n=Math.floor((l.pv-.5)/.42), o=Math.floor((a-.5)/.42); if(n!==o&&n>=0&&n<l.rows.length) tone(NOTE[l.rows[n].ok]*2,.26,'triangle',.13,NOTE[l.rows[n].ok]*2); }
    // lyn i banerne: først en advarsel, så slår det ned
    if(g.str){ const q=g.str, a=q.t; q.t+=dt; if(a<.95&&q.t>=.95){ noise(.25,.2,2600); tone(140,.3,'sawtooth',.12,50); shake=Math.max(shake,7); } if(q.t>=.95&&q.t<1.1&&!g.end&&q.lanes.some(i=>Math.abs((i-1)*LANE-g.x3)<LANE/2-8)) this.ouch(g); if(q.t>1.25) g.str=null; }
    this.boss1(g,dt); for(const z of g.zap) z.t-=dt; g.zap=g.zap.filter(z=>z.t>0); g.lakes=g.lakes.filter(l=>!l.done); g.gaps=g.gaps.filter(q=>q.d+q.w>g.d-400);
    // migrænebølger
    for(const w of g.nbAll) if(w.m){ w.d-=210*dt; const e=w.d-g.d; if(!w.off&&e<16){ if(e<-150) w.off=true; if(!w.did&&e>-16&&!g.end){ if(g.h-terr(g,g.x3,g.d,true)<34){ w.did=1; if(this.ouch(g)){ this.up(g,430,0); g.kast=true; } } } } } g.nbAll=g.nbAll.filter(w=>!(w.m&&w.off));
    if(z3&&!g.end) shake=Math.max(shake,.7+Math.sin(g.now*2.2)*.5); g.cx9=Math.max(0,g.cx9-dt*1.4);
    const zi=g.d<ZN[1].d?0:g.d<ZN[2].d?1:2; if(zi!==g.zi){ if(g.zi>=0) popup(VW/2,VH*.3,ZN[zi].n,ZN[zi].c); g.zi=zi; } g.p=g.boss?g.boss.hp/g.boss.max:prog;
  },
  artery(g,p){ const big=p.h>40; g.h=Math.max(g.h,terr(g,g.x3,g.d,true)); this.up(g,big?860:680,2); g.kast=true; g.hopped=true; shake=Math.max(shake,big?7:3); tone(90,.4,'sine',.2,320); },
  fald(g){ const p=pro(g,g.x3,POOL,0); puff(p[0],p[1]-10,26,['#8fe8ff','#d8ffff','#3fb8d0'],190,{g:500,up:120}); noise(.3,.14,1400); g.h=Math.max(g.h,POOL); K.hurt(); g.vh=g.sp>0&&g.gaps.some(q=>q.w>300&&Math.abs(q.d-g.d)<q.w)?760:600; g.kast=true; g.lv=0; g.hopped=false; g.fuel=1; g.land=false; g.press=9; },
  hitE(g,e,n){ const p=pro(g,e.x,e.y,e.d-g.d); e.hp-=n; e.fl=.08; puff(p[0],p[1],4,C.med,80); if(e.hp<=0){ g.score+=e.k==='tardi'?4:2; puff(p[0],p[1],18,['#fff','#ff8a8a','#b01c38'],150,{g:60}); tone(rnd(180,240),.14,'square',.06,60); noise(.09,.07); shake=Math.max(shake,2.5); } else tone(300,.04,'square',.03,200); },
  mouse(g){ g.ty=null; const b=g.boss; if(b&&b.hp>0){ const p=pro(g,b.x,b.y,b.z); if(Math.hypot((p[0]-mouse.x)/130,(p[1]-mouse.y)/110)<p[2]){ const u=(mouse.x-p[0])/p[2]; g.yaw=Math.atan2(b.x+u-g.x3-15,b.z); g.ty=b.y; return; } } for(const e of g.fj){ const z=e.d-g.d; if(z<60||z>1500||e.y===undefined) continue; const p=pro(g,e.x,e.y,z); if(Math.hypot(p[0]-mouse.x,p[1]-mouse.y)<e.r*p[2]){ g.yaw=Math.atan2(e.x-g.x3-15,z+g.sp*0); g.ty=e.y; return; } }      // kun når prikken selv ligger på fjenden
    let z=1300; for(let q=70;q<1300;q+=30) if(pro(g,g.x3,34,q)[1]<=mouse.y){ z=q; break; } const x=(mouse.x-VW/2)/(F/(F+z)*VH/440); g.yaw=clamp(Math.atan2(x-15,z),-1.25,1.25); },
  zone(g){ const a=sst(9400,10400,g.d+500), b=sst(B0-1400,B0-500,g.d+500); return [1-a,a*(1-b),b]; },
  draw(g){
    const zn=this.zone(g), mix3=(...c)=>`rgb(${[0,1,2].map(i=>Math.round(c.reduce((s,q,j)=>s+q[i]*zn[j],0)))})`; grad(ctx,0,0,VW,VH*.66,mix3([22,10,44],[10,10,48],[44,4,20]),mix3([110,38,86],[64,40,130],[130,18,38])); R(ctx,mix3([110,38,86],[64,40,130],[130,18,38]),0,VH*.655,VW,VH);
    this.sky(g,zn);
    const f=(n,a)=>{ const o=new Float32Array(n*4); a.forEach((q,i)=>o.set(q,i*4)); return o; };
    if(!(GPU&&GPU.mesh(Brain,{cam:[g.cx,g.cy,g.d],zone:zn,hurt:Math.max(0,flash)*2,now:g.now,gap:f(8,g.ng.map(q=>[q.d,q.w,q.a,q.s])),bump:f(8,g.nb.map(q=>[q.d,q.h,q.w,q.m?1:0])),rip:f(5,g.rip.map(q=>[q.x,q.d,q.t,q.a]))}))) this.flat(g,zn);
    if(g.str) this.lanes(g); const all=[]; for(const l of g.lakes) for(const a of l.rows) if(a.d<g.d+1650) for(const i of a.n) all.push({k:'knude',d:a.d+1,l,a,i}); if(g.boss) all.push({k:'boss',d:g.d+g.boss.z}); for(const o of g.ob){ if(o.d>g.d+1650) break; if(o.y!==undefined) all.push(o); } for(const e of g.fj){ if(e.d>g.d+1650) break; if(e.y!==undefined) all.push(e); } for(const s of g.sk) all.push(Object.assign(s,{k:'skud'})); all.push({k:'hun',d:g.d}); all.sort((a,b)=>b.d-a.d);
    for(const o of all){ const z=o.d-g.d; if(z<-200) continue; ctx.globalAlpha=clamp((1600-z)/300,0,1)*clamp((z+200)/110,0,1); const al=ctx.globalAlpha;
      if(o.k==='hun'){ ctx.globalAlpha=1; this.hun(g); continue; }
      if(o.k==='knude'){ this.knob(g,o,z,al); continue; } if(o.k==='boss'){ ctx.globalAlpha=1; this.bossD(g); continue; }
      if(o.k==='port'){ const gy=q=>terr(g,q,o.d,true), a=pro(g,-215,gy(-215),z), b=pro(g,215,gy(215),z), h=190*a[2], c=g.cross?'#8ff5e0':'#ffe95a'; for(const q of [a,b]){ ctx.lineWidth=13*q[2]; ctx.strokeStyle='#3a1a5a'; ctx.beginPath(); ctx.moveTo(q[0],q[1]); ctx.lineTo(q[0],q[1]-h); ctx.stroke(); ctx.drawImage(glow(c),q[0]-60*q[2],q[1]-h-60*q[2],120*q[2],120*q[2]); disc(c,q[0],q[1]-h,13*q[2],al); } for(const [w,co] of [[5,c],[1.8,'#ffffff']]){ ctx.strokeStyle=co; ctx.lineWidth=Math.max(.8,w*a[2]*2); for(const [u,v] of [[a,b],[b,a]]){ ctx.beginPath(); ctx.moveTo(u[0],u[1]-h); for(let j=1;j<=8;j++) ctx.lineTo(lerp(u[0],v[0],j/8)+(j<8?rnd(-6,6)*a[2]:0),lerp(u[1]-h,v[1]-12*a[2],j/8)+(j<8?rnd(-6,6)*a[2]:0)); ctx.stroke(); } } continue; }
      if(o.k==='skud'){ const p=pro(g,o.x,o.h,z), k=p[2]; dot(ctx,C.med[0],p[0],p[1],8*k+1); dot(ctx,C.med[1],p[0],p[1],6*k+.8); dot(ctx,C.med[2],p[0]-1,p[1]-1,2.6*k+.4); continue; }
      const p=pro(g,o.x,o.y,z), k=p[2], gy=terr(g,o.x,o.d,true), sh=pro(g,o.x,gy,z); if(gy>-40){ ctx.globalAlpha=al*.32; ctx.fillStyle='#200414'; ctx.beginPath(); ctx.ellipse(sh[0],sh[1],(o.r||(o.k==='plak'?50:18))*k,(o.r||20)*.28*k,0,0,6.28); ctx.fill(); ctx.globalAlpha=al; }
      if(o.k==='minde'){ const r=17*k*(1+.06*Math.sin(time*5+o.d)); ctx.globalAlpha=al*.5; ctx.drawImage(glow('#8fe8ff'),p[0]-r*2.3,p[1]-r*2.3,r*4.6,r*4.6); disc('#5fc8ff',p[0],p[1],r,.45*al); ctx.globalAlpha=al; const im=[I.heart,art.tube,I.gold,I.cell[1]][(o.d/45|0)%4]; at0(im,p[0],p[1],Math.sin(time*2+o.d)*.2,17/Math.max(im.lw,im.lh)*1.3*k); circle('#e8fbff',p[0],p[1],r,Math.max(.7,1.8*k),al); disc('#ffffff',p[0]-r*.4,p[1]-r*.45,r*.2,.9*al); }
      else if(o.k==='kaffe'){ disc('#fff0b0',p[0],p[1],30*k,.35*al); ctx.globalAlpha=al; at0(I.coffee,p[0],p[1],0,1.35*k); }
      else if(o.k==='plak'){ for(let i=0;i<11;i++){ const h=n=>{ const v=Math.sin(o.d*.7+o.x+i*n)*437.5; return v-Math.floor(v); }, r=(26-i*1.2)*(.8+h(3.1)*.5)*k, x=p[0]+(h(12.9)-.5)*84*k*(1-i/16), y=p[1]-(8+i*5.4)*k; disc('#6a4410',x,y+2*k,r+1.6*k,al); disc(['#c99a3a','#e0b850','#f0d27a'][i%3],x,y,r,al); disc('#fff0b8',x-r*.3,y-r*.35,r*.3,.8*al); } }
      else if(o.k==='gnist'){ ctx.globalAlpha=al*.5; ctx.drawImage(glow('#ffe95a'),p[0]-80*k,p[1]-50*k,160*k,90*k); ctx.globalAlpha=al; for(let i=0;i<6;i++){ const a=i*1.05+Math.floor(time*14)*1.7; ctx.strokeStyle=i%2?'#ffffff':'#ffe95a'; ctx.lineWidth=Math.max(.8,2.6*k); ctx.beginPath(); let x=p[0]+Math.cos(a)*52*k, y=p[1]+Math.sin(a)*13*k; ctx.moveTo(x,y); for(let j=1;j<5;j++){ x=lerp(x,p[0],.3)+rnd(-13,13)*k; y-=rnd(6,17)*k; ctx.lineTo(x,y); } ctx.stroke(); } }
      else { const im=o.k==='virus'?E.virus[(time*6|0)%2]:E[o.k][(time*8|0)%E[o.k].length]; at0(o.fl>0&&im.flash?im.flash:im,p[0],p[1],o.k==='virus'?Math.sin(time*2+o.d)*.25:0,k*(o.k==='tardi'?1.9:1.75),o.x>g.x3?1:-1); } }
    ctx.globalAlpha=1; if(g.dashT>0||g.sp>640) for(let i=0;i<18;i++){ const a=i*.7+time*3, r=90+(time*900+i*53)%(VH*.6); disc('#ffe0ea',g.px+Math.cos(a)*r,g.py-40+Math.sin(a)*r,1.5,.6); }
  },
  knob(g,o,z,al){ const {l,a,i}=o, x=this.nx(g,l,a,i), y=8+Math.sin(g.now*2+a.s+i)*2.5-(a.res&&a.lane===i?9*Math.exp(-(g.d-a.d)/160):0), p=pro(g,x,y,z), k=p[2], q=pro(g,x,POOL,z), hit=a.res&&a.lane===i, c=hit?a.res>0?['#0a5f86','#36c9e8','#d8fbff','#8fe8ff']:['#6a0a1c','#ff3f5a','#ffd0c0','#ff5f6f']:['#3a2070','#a88af0','#efe6ff','#c0a8ff'];
    ctx.strokeStyle=c[0]; for(const s of [-.7,-.25,.25,.7]){ ctx.lineWidth=Math.max(1,9*k); ctx.beginPath(); ctx.moveTo(p[0]+s*NODE*k*.7,p[1]+6*k); ctx.lineTo(p[0]+s*NODE*k*1.1+Math.sin(g.now*2+s*9)*4*k,lerp(p[1],q[1],.6)); ctx.lineTo(p[0]+s*NODE*k*1.5,q[1]); ctx.stroke(); }
    ctx.globalAlpha=al*(hit?.8:.45); ctx.drawImage(glow(c[3]),p[0]-NODE*1.9*k,p[1]-NODE*1.1*k,NODE*3.8*k,NODE*2.2*k); ctx.globalAlpha=al; const e=(col,r,dy)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.ellipse(p[0],p[1]+dy*k,NODE*r*k,NODE*r*.36*k,0,0,6.28); ctx.fill(); }; e('#1a0a3a',1.06,13); e(c[0],1.04,8); e(c[1],1,0); e(c[0],.76,-1); e(c[1],.7,-1); e(c[2],.34+.06*Math.sin(time*6+a.d),-2); },
  lanes(g){ const q=g.str, on=q.t>=.95; for(const i of q.lanes) for(let z=1250;z>-120;z-=z>500?125:62){ const m=x=>pro(g,x,Math.max(terr(g,x,g.d+z,true),-15)+3,z), n=x=>{ const w=z-(z>500?125:62); return pro(g,x,Math.max(terr(g,x,g.d+w,true),-15)+3,w); }, a=(i-1)*LANE-LANE/2+7, b=a+LANE-14; ctx.globalAlpha=on?.75*(1-(q.t-.95)/.3):.2+.3*q.t+(time*12%2<1?.16:0); shape(ctx,on?'#fff6c0':'#ffd23a',[m(a),m(b),n(b),n(a)]); }
    if(on) for(const i of q.lanes) for(let j=0;j<3;j++){ const x=(i-1)*LANE, z=60+j*230, p=pro(g,x,0,z); ctx.globalAlpha=1; for(const [w,c] of [[9,'#ffb03a'],[3,'#ffffff']]){ ctx.strokeStyle=c; ctx.lineWidth=w*p[2]; ctx.beginPath(); ctx.moveTo(p[0]+rnd(-40,40),0); for(let y=1;y<7;y++) ctx.lineTo(p[0]+rnd(-22,22)*p[2],p[1]*y/7); ctx.lineTo(p[0],p[1]); ctx.stroke(); } } ctx.globalAlpha=1; },
  bossD(g){ const b=g.boss, p=pro(g,b.x,b.y,b.z), k=p[2]*2.7*(1+.03*Math.sin(b.t*7)); if(g.end>0) ctx.globalAlpha=Math.max(0,g.endT/1.1); ctx.drawImage(glow('#ff3040'),p[0]-150*k,p[1]-130*k,300*k,260*k); for(let i=0;i<5;i++){ const a=i*1.26+b.t*.7; ctx.strokeStyle=i%2?'#ffe95a':'#ff8a9a'; ctx.lineWidth=2; ctx.beginPath(); let x=p[0]+Math.cos(a)*48*k, y=p[1]+Math.sin(a)*38*k; ctx.moveTo(x,y); for(let j=0;j<4;j++){ x+=Math.cos(a)*11*k+rnd(-7,7)*k; y+=Math.sin(a)*9*k+rnd(-7,7)*k; ctx.lineTo(x,y); } ctx.stroke(); } at0(b.fl>0&&boss.flash?boss.flash:boss,p[0],p[1],Math.sin(b.t*2.3)*.07,k); for(const z of g.zap) for(const [w,c] of [[10,'#36c9e8'],[4,'#ffffff']]){ ctx.strokeStyle=c; ctx.lineWidth=w*(z.n>5?1.8:.8); ctx.beginPath(); ctx.moveTo(g.px,g.py-30); for(let j=1;j<8;j++) ctx.lineTo(lerp(g.px,p[0],j/8)+rnd(-14,14),lerp(g.py-30,p[1],j/8)+rnd(-14,14)); ctx.lineTo(p[0],p[1]); ctx.stroke(); } ctx.globalAlpha=1; },
  bubble(g,l){                         // tankeboblen med ruten: nederste række er det første hop
    const n=l.rows.length, sail=g.lake===l, i=Math.floor((l.pv-.5)/.42), show=!sail&&i<n, sp=touch?20:22, w=sp*4.2, h=sp*(n+.9), x=VW/2, y=touch&&!pad.on?70:64, al=clamp(l.pv*4,0,1); if(al<=0) return; ctx.globalAlpha=al*.93; rr(ctx,'#ffffff',x-w/2-3,y-3,w+6,h+6,20); rr(ctx,'#1c1244',x-w/2,y,w,h,17); ctx.globalAlpha=al; for(const [a,b,q] of [[w/2+2,h+10,6],[w/2-14,h+23,3.6]]) disc('#ffffff',x+a-w/2,y+b,q,al);
    for(let r=0;r<n;r++) for(let k=0;k<3;k++){ const a=l.rows[r], X=x+(k-1)*sp*1.15, Y=y+h-sp*(r+.95), now=show&&r===i&&a.ok===k, was=show&&r<i&&a.ok===k, res=a.res&&a.lane===k; disc(res?a.res>0?'#36e0c8':'#ff3f5a':now?'#ffe95a':was?'#a8923a':'#4a3a86',X,Y,now?8.5:5.5,al); if(now) ctx.drawImage(glow('#ffe95a'),X-24,Y-24,48,48); } ctx.globalAlpha=1; text(show?'HUSK RUTEN':sail?'HOP DEN SAMME VEJ':'NU!',x,y-9,13,'#ffe95a','center',700); },
  hun(g){ const gy=terr(g,g.x3,g.d,true), Z=VH/440; if(gy>-50){ const s=pro(g,g.x3,gy,0), q=clamp(1-(g.h-gy)/320,.35,1); ctx.globalAlpha=.4*q; ctx.fillStyle='#200414'; ctx.beginPath(); ctx.ellipse(s[0],s[1],24*q*Z,7*q*Z,0,0,6.28); ctx.fill(); ctx.globalAlpha=1; }
    if(g.cross&&!g.end) for(const d of [-1,1]){ const x=g.px+d*52*Z, y=g.py-46*Z; shape(ctx,'#ffe95a',[[x-d*8,y-8],[x+d*8,y],[x-d*8,y+8]]); }
    if(!H.b_lob||K.blink()||g.end<0) return; const im=!g.land?(g.glide?H.b_svaev[(time*10|0)%3]:g.vh>0?H.b_hop[(time*8|0)%2]:H.b_fald[(time*10|0)%3]):g.gr<.07?H.b_land[0]:H.b_lob[(g.run*.026|0)%10], sq=g.sq; ctx.save(); ctx.translate(g.px,g.py+3); ctx.rotate(g.vx*.00055); ctx.scale(1.4*Z*(1+sq),1.4*Z*(1-sq)); put(ctx,im,-im.ax,-im.ay); ctx.restore();
    if(g.glide) for(let i=0;i<3;i++) disc(['#8fe8ff','#ffffff','#ff8ab4'][i],g.px+rnd(-9,9),g.py+rnd(4,30),rnd(1.5,4),.7); if(g.cool>.08) disc(C.med[1],g.px+24*Z,g.py-64*Z,6*Z,.85); },
  // nerveceller i det fjerne, der sender lyn til hinanden
  sky(g,zn){ const n=9, pts=[]; for(let i=0;i<n;i++){ const x=((i*.137+.05-g.cx*.00006-(g.d*.0000045)*(1+i%3)*0)%1+1)%1*VW*1.1-VW*.05, y=VH*(.07+.19*((i*37%11)/11)); pts.push([x,y]); } const col=zn[2]>.5?'#ff8a7a':'#b8a8ff', nu=Math.floor(time*1.6);
    pts.forEach(([x,y],i)=>{ ctx.strokeStyle=col; for(let j=0;j<6;j++){ const a=j*1.05+i, r=26+(i*j*13)%30; ctx.globalAlpha=.2; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y); const mx=x+Math.cos(a)*r*.55, my=y+Math.sin(a)*r*.4; ctx.lineTo(mx,my); ctx.lineTo(mx+Math.cos(a+.5)*r*.5,my+Math.sin(a+.5)*r*.35); ctx.moveTo(mx,my); ctx.lineTo(mx+Math.cos(a-.6)*r*.45,my+Math.sin(a-.6)*r*.35); ctx.stroke(); } disc(col,x,y,5.5,.4); const hot=(nu*7+i*5)%9===0; if(hot){ const [u,v]=pts[(i+1+nu%3)%n]; ctx.globalAlpha=.75*(1-(time*1.6)%1); ctx.drawImage(glow(col),x-40,y-40,80,80); ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(x,y); for(let j=1;j<7;j++) ctx.lineTo(lerp(x,u,j/7)+Math.sin(j*9+nu)*9,lerp(y,v,j/7)+Math.cos(j*7+nu)*9); ctx.lineTo(u,v); ctx.stroke(); } }); ctx.globalAlpha=1; },
  flat(g,zn){ const st=34, o=g.d%st, top=[[250,160,152],[205,152,220],[236,108,112]], m=k=>`rgb(${[0,1,2].map(i=>Math.round(top.reduce((s,q,j)=>s+q[i]*zn[j],0)*k))})`; let last=null; for(let z=1700-o;z>-150;z-=z>500?st*2:st){ const d=g.d+z, a=[-900,-300,-150,0,150,300,900].map(x=>pro(g,g.cx+x,terr(g,g.cx+x,d),z)); if(last) for(let i=0;i<6;i++){ const y=terr(g,g.cx+[-600,-220,-75,75,220,600][i],d); shape(ctx,y<-60?'#0f5a70':g.nb.some(q=>Math.abs(q.d-d)<q.w)?(g.nb.some(q=>q.m&&Math.abs(q.d-d)<q.w)?'#ff3f6a':'#d01828'):m(.55+.45*clamp(1-z/1900,0,1)*(Math.round(d/st)%2?1:.88)),[last[i],last[i+1],a[i+1],a[i]]); } last=a; } },
  front(g){ const hl=g.lakes.find(l=>l.husk&&l.pv>0); if(hl) this.bubble(g,hl); if(g.cross) for(const x of [0,VW-7]){ ctx.globalAlpha=.55+.25*Math.sin(time*8); R(ctx,'#ffe95a',x,0,7,VH); ctx.globalAlpha=1; } const Z=VH/440, x=touch&&!pad.on?VW/2-52:14, y=touch&&!pad.on?VH-20:32; rr(ctx,'#0d1228',x,y,104,9,4); if(g.fuel>.02) rr(ctx,g.fuel<.3?'#ff5f6f':'#8fe8ff',x+2,y+2,100*g.fuel,5,2.5); text('SVÆV',x+110,y+9,10,'#8fe8ff'); text(`${g.n} minder`,touch&&!pad.on?VW-100:VW-14,touch&&!pad.on?24:42,11,'#8fe8ff','right');
    if((touch||pad.on)&&!g.end){ const p=pro(g,g.x3+15+Math.sin(g.yaw)*520,34,Math.cos(g.yaw)*520); circle('#0a0c1c',p[0],p[1],9*Z,4,.8); circle('#ffffff',p[0],p[1],9*Z,1.8,.95); disc('#ff3f7f',p[0],p[1],2.6*Z); }
    const u=touch&&!pad.on?'HOP':label('u').toUpperCase(), T=[[1550,1980,`${u}: HOP OVER FUREN`],[2720,2980,'PULSÅRER KASTER DIG OP'],[3450,4500,'STYR MOD KNUDERNE'],[9950,10480,'KRYDSEDE NERVER: STYR MODSAT'],[B0+150,B0+1100,`BØLGER: ${u}. HOLD OVER DOBBELTE`]].find(q=>g.d>q[0]&&g.d<q[1]); if(T&&g.t>4&&!g.end&&time*4%2<1.6) text(T[2],VW/2,VH*.24,16,'#ffd86a','center',700); }
};
KON.list.unshift(hj);
hj.test={terr,pro};
}

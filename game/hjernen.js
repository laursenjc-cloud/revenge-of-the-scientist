'use strict';
/* ================= HJERNEN (prøvebane) =================
   Set bagfra: Dr. Foxenfield løber af sig selv hen over hjernen. x er sidelæns, h er højden, d er afstanden fremad.
   terr() i JavaScript og T() i grafikkortets program er den samme formel, så hun står præcis på det, man ser. Ret dem altid sammen. */
{
const K=KON.kit, {H,art,at0,foot,disc,circle,ctl,norm}=K, F=330, LEN=31200, EDGE=235, POOL=-105;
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
const ZN=[{d:0,n:'PANDELAPPEN',c:'#ffb0a8'},{d:10000,n:'ISSELAPPEN',c:'#d8b0ff'},{d:20000,n:'MIGRÆNEN',c:'#ff6a6a'}];
const V=[430,535,625], G=1150;       // hop og de to næste gyngehop
const hj={id:'hjerne',name:'Hjernen',sub:'Løb og gyng, set bagfra',text:'Overfladen er blød og gynger. Tryk hop igen, lige når du lander, så hopper du højere hver gang. Spring over de dybe furer, og saml minder.',
  get keys(){ return `${label('l')} og ${label('r')} styrer, W og ${label('d')} skifter fart, ${label('u')} hopper, hold for at svæve, musen sigter, ${label('s')} skyder, ${label('dash')} er dash`; },tkeys:'Venstre finger styrer, højre finger skyder. HOP hopper, og holder du den, svæver du',pkeys:'Venstre pind styrer, {u} hopper, hold for at svæve, højre pind sigter, {s} skyder, {dash} er dash',btn:['jump','HOP'],goal:'Hjernen',amb:[255,255,255],
  pic:()=>H.b_hop?.[0]||art.tube,
  init(g){ Object.assign(g,{x3:0,vx:0,h:0,vh:0,d:0,sp:380,now:0,land:true,air:0,lv:0,press:9,gr:0,fuel:1,cx:0,cy:205,ch:0,rip:[],ng:[],nb:[],gaps:[],nbAll:[],ob:[],fj:[],sk:[],yaw:0,cool:0,sq:0,run:0,zi:-1,best:0,all:0,wv:3,glide:false,dv:0}); this.build(g); this.near(g); },
  build(g){ const n=seeded(41), rn=(a,b)=>a+n()*(b-a), gap=(d,w,a=26)=>g.gaps.push({d,w,a,s:rn(0,6)}), pul=(d,h=30,w=30)=>g.nbAll.push({d,h,w}), O=(k,d,x=0,o={})=>g.ob.push({k,d,x,...o}), foe=(k,d,x)=>g.fj.push({k,d,x,x0:x,t:rn(0,6),...({virus:{hp:1,r:26,h:30},phage:{hp:2,r:30,h:66},tardi:{hp:5,r:36,h:34}})[k]});
    const bue=(d,l,top,c=5,x=0)=>{ for(let i=0;i<c;i++){ const f=i/(c-1); O('minde',d-l/2+l*f,x+Math.sin(d+i*.6)*0,{h:34+top*4*f*(1-f)}); } }, tal=(d,x)=>{ for(let i=0;i<4;i++) O('minde',d+i*90,x+i*18,{h:34}); };
    // pandelappen: lær at hoppe, gynge og svæve
    tal(1300,-60); gap(2350,62); bue(2350,300,62); gap(3250,70); bue(3250,320,62); foe('virus',3900,-70); foe('virus',4080,80); tal(4350,40);
    pul(5000); bue(5330,420,150,6); gap(5330,120); foe('virus',6050,0); O('plak',6450,-120); O('plak',6450,40);
    for(let i=0;i<3;i++){ gap(7150+i*430,66,14); } bue(7365,220,40,3); bue(7795,260,95,3); O('kaffe',8060,0,{h:150}); foe('phage',8700,60); foe('virus',9000,-90); foe('virus',9050,110); tal(9250,-120);
    // isselappen: bredere furer, gnister og fager
    gap(10500,95); bue(10500,360,70); O('gnist',11050,-110,{v:70}); O('gnist',11300,110,{v:-70}); foe('phage',11600,0); pul(12050); bue(12420,480,170,6); gap(12420,150);
    foe('virus',13050,-140); foe('virus',13100,0); foe('virus',13150,140); O('plak',13600,-60); O('plak',13600,150); gap(14100,80,40); for(let i=0;i<4;i++) gap(14900+i*455,78,12); bue(15125,200,50,3); bue(15580,220,100,3); bue(16035,240,150,3); O('kaffe',16500,0,{h:175});
    foe('tardi',17000,0); O('gnist',17350,0,{v:120}); foe('phage',17700,-100); foe('phage',17850,100); gap(18250,120,30); bue(18250,420,80); pul(18900); foe('phage',19250,0); tal(19350,-40);
    // migrænen: bølger ruller mod hende, og hele hjernen ryster
    gap(20900,85); O('gnist',21350,-120,{v:60}); O('gnist',21350,120,{v:-60}); foe('virus',21900,-60); foe('virus',21960,70); gap(22500,100); O('kaffe',22900,-60,{h:60}); O('plak',23350,-150); O('plak',23350,0); O('plak',23350,150); pul(23800); bue(24180,480,170,5); gap(24180,155);
    foe('tardi',24900,-90); foe('tardi',25000,100); for(let i=0;i<3;i++) gap(25700+i*480,84,10); bue(25940,220,60,3); bue(26420,240,120,3); foe('phage',27300,-80); foe('phage',27400,80); O('gnist',27800,0,{v:150}); O('kaffe',28150,60,{h:60}); gap(28500,90);
    // den store fure mellem hjernehalvdelene
    pul(29300,52,46); gap(29900,470,18); for(let i=0;i<7;i++) O('minde',29480+i*135,0,{h:150+260*Math.sin(Math.PI*(.12+i/8))});
    g.ob.sort((a,b)=>a.d-b.d); g.fj.sort((a,b)=>a.d-b.d); g.need=g.ob.filter(o=>o.k==='minde').length; },
  near(g){ const ok=(q,w)=>q.d+w>g.d-260&&q.d-w<g.d+2350; g.ng=g.gaps.filter(q=>ok(q,q.w+q.a)).slice(0,8); g.nb=g.nbAll.filter(q=>!q.off&&ok(q,60)).slice(0,8); },
  splash(g,x,d,a){ g.rip.unshift({x,d,a,t:0}); g.rip.length=Math.min(5,g.rip.length); },
  up(g,v,lv){ g.vh=v; g.land=false; g.air=0; g.lv=lv; g.press=9; g.sq=-.16; this.splash(g,g.x3,g.d,10+lv*7); [0,4,7].slice(0,lv+1).forEach((n,i)=>tone(260*2**(n/12),.12,'square',.05,520*2**(n/12),i*.04)); if(lv>0){ const p=pro(g,g.x3,g.h,0); popup(p[0],p[1]-135*p[2],lv>1?'SUPERGYNG!':'GYNG!',lv>1?'#ffe95a':'#8ff5e0'); puff(p[0],p[1],10+lv*8,['#ffd0d8','#fff','#ff8ab4'],130+lv*50,{g:200,up:40}); } g.best=Math.max(g.best,lv); },
  jumped(g){ this.up(g,V[g.gr<.15&&g.hopped?Math.min(2,g.lv+1):0],g.gr<.15&&g.hopped?Math.min(2,g.lv+1):0); g.hopped=true; },
  ouch(g){ if(g.dashT>0) return false; return K.hurt(); },
  step(g,dt,c){
    g.now+=dt; for(const q of g.rip) q.t+=dt; g.rip=g.rip.filter(q=>q.t<1.6); g.sq*=Math.exp(-9*dt); const dead=g.end<0, z3=g.d>20000, prog=clamp(g.d/LEN,0,1);
    const base=lerp(430,560,prog)-c.y*80, want=g.end>0?300:base+(g.dashT>0?620:0); g.sp=lerp(g.sp,want,1-Math.exp(-(g.dashT>0?18:4)*dt)); g.d+=g.sp*dt;
    if(c.dash&&g.dashC<=0){ g.dashT=.24; g.dashC=1.5; g.dx=c.x*640; if(g.vh<0) g.vh=0; noise(.14,.08,3000); }
    g.vx=g.dashT>0?g.dx:lerp(g.vx,c.x*330,1-Math.exp(-(g.land?11:7)*dt)); g.x3=clamp(g.x3+g.vx*dt,-EDGE,EDGE); this.near(g);
    // hop, gyng og svæv. Trykket huskes et øjeblik før landing
    const hit=c.jump&&!g.jh; g.jh=c.jump; g.press+=dt; if(hit) g.press=0; const t=terr(g,g.x3,g.d,true);
    if(g.land){ g.gr+=dt; if(g.gr>.15){ g.hopped=false; g.lv=0; } g.fuel=Math.min(1,g.fuel+dt*1.6); g.run+=g.sp*dt; if(t<-55) { g.land=false; g.vh=0; g.air=0; g.hopped=false; } else g.h=t;
      const p=g.nb.find(q=>!q.m&&Math.abs(g.d-q.d-14*Math.sin(g.x3*.014+q.d))<q.w*.7); if(p&&g.land){ this.artery(g,p); } else if(g.land&&g.press<.2&&!g.end){ this.jumped(g); } }
    else { g.air+=dt; g.glide=false; if(!(g.dashT>0)){ g.vh-=G*dt; if(!c.jump&&g.vh>210&&!g.kast) g.vh-=G*1.1*dt; if(c.jump&&g.vh<-50&&g.fuel>0){ g.vh=Math.max(g.vh,-50); g.fuel-=dt/1.15; g.glide=true; } } g.h+=g.vh*dt;
      if(g.vh<=0) g.kast=false; if(g.h<=t&&g.vh<=0||g.h<t-34){ const p=g.nb.find(q=>!q.m&&Math.abs(g.d-q.d-14*Math.sin(g.x3*.014+q.d))<q.w);
        if(t<-55||g.h<t-34){ this.fald(g); } else if(p) this.artery(g,p); else { const f=-g.vh; g.h=t; g.vh=0; g.land=true; g.gr=0; g.glide=false; g.sq=clamp(f/2400,.05,.26); this.splash(g,g.x3,g.d,clamp(f/26,5,24)); tone(120,.1,'sine',.09,60); if(g.press<.2&&!g.end){ g.hopped=true; this.jumped(g); } } } }
    // kameraet følger kun hende, aldrig sigtekornet
    g.cx=g.x3; g.ch=lerp(g.ch,Math.max(-20,g.h)*.62,1-Math.exp(-7*dt)); g.cy=205+g.ch; const q=pro(g,g.x3,g.h,0); g.x=-999; g.y=-999; g.px=q[0]; g.py=q[1];
    // sigte: retningen er fri, men afstanden til sigtekornet er altid den samme med pind og fingre
    if(touch||pad.on){ g.yaw=c.drag===null?0:clamp(norm(c.drag+Math.PI/2),-1.15,1.15); g.ty=null; } else if(mouse.on) this.mouse(g);
    g.cool-=dt; if(c.fire&&g.cool<=0&&!g.end){ g.cool=.14; const s=1500; g.sk.push({x:g.x3+15,h:g.h+44,d:g.d+20,vx:Math.sin(g.yaw)*s,vd:Math.cos(g.yaw)*s+g.sp,t:.95,h1:g.ty}); tone(rnd(820,900),.07,'triangle',.06,300); }
    for(const s of g.sk){ const a=s.d; s.t-=dt; s.x+=s.vx*dt; s.d+=s.vd*dt; const gh=terr(g,s.x,s.d,true); s.h=lerp(s.h,s.h1??Math.max(gh,-20)+36,1-Math.exp(-7*dt)); for(const e of g.fj) if(e.hp>0&&e.d>a-34&&e.d<s.d+34&&Math.abs(e.x-s.x)<e.r+9&&Math.abs(e.y-s.h)<72){ s.t=0; this.hitE(g,e,1); break; } if(s.t>0) for(const o of g.ob) if(o.k==='plak'&&o.d>a-20&&o.d<s.d+20&&Math.abs(o.x-s.x)<52){ s.t=0; o.hp=(o.hp??4)-1; const p=pro(g,o.x,o.y+30,o.d-g.d); puff(p[0],p[1],5,['#ffe9a0','#c9a040'],90); if(o.hp<=0){ o.got=1; g.score+=2; puff(p[0],p[1],26,['#ffe9a0','#c9a040','#fff'],170); noise(.2,.12,900); } else tone(300,.04,'square',.03,200); break; } } g.sk=g.sk.filter(s=>s.t>0);
    // fjender: hop på dem, og bliv kastet op
    for(const e of g.fj){ const z=e.d-g.d; if(z>1700) break; e.t+=dt; e.fl=(e.fl||0)-dt; if(e.k==='virus') e.x=e.x0+Math.sin(e.t*1.7)*42; if(e.k==='tardi'){ e.x+=clamp(g.x3-e.x,-70,70)*dt; e.d-=60*dt; } if(e.k==='phage'){ e.x=lerp(e.x,g.x3,1-Math.exp(-.8*dt)); e.d-=40*dt; } e.y=Math.max(terr(g,e.x,e.d,true),-10)+e.h+(e.k==='phage'?Math.sin(e.t*3)*10:Math.abs(Math.sin(e.t*4))*8);
      if(z<34&&z>-30&&e.hp>0&&!g.end&&Math.abs(e.x-g.x3)<e.r+15){ const over=g.h-e.y; if(g.dashT>0) this.hitE(g,e,9); else if(!g.land&&g.vh<60&&over>-26&&over<46){ this.hitE(g,e,9); g.h=Math.max(g.h,e.y+10); g.hopped=true; this.up(g,V[Math.min(2,g.lv+1)],Math.min(2,g.lv+1)); } else if(over<e.r&&over>-70) this.ouch(g); } } g.fj=g.fj.filter(e=>e.hp>0&&e.d>g.d-160);
    for(const o of g.ob){ const z=o.d-g.d; if(z>1700) break; if(o.k==='gnist') o.x=clamp(o.x+(o.v||0)*dt,-210,210), Math.abs(o.x)>=210&&(o.v*=-1); o.y=o.k==='minde'||o.k==='kaffe'?o.h:Math.max(terr(g,o.x,o.d,true),-20);
      if(o.k==='minde'||o.k==='kaffe'){ if(Math.abs(z)<40&&Math.abs(o.x-g.x3)<58&&Math.abs(o.y-g.h-32)<62&&!dead){ if(o.k==='kaffe'&&g.hp>=g.max) continue; o.got=1; const p=pro(g,o.x,o.y,0); puff(p[0],p[1],14,o.k==='kaffe'?['#ffd8a0','#fff']:['#8fe8ff','#fff','#ffb0e0'],130,{g:0}); if(o.k==='kaffe'){ g.hp++; popup(p[0],p[1]-30,'+1','#ff8ab4'); tone(520,.2,'triangle',.1,1040); } else { g.n++; g.score++; tone(640+(g.n%8)*70,.12,'triangle',.09,900+(g.n%8)*90); } } }
      else if(z<26&&z>-26&&!g.end&&Math.abs(o.x-g.x3)<(o.k==='plak'?56:62)&&g.h-o.y<(o.k==='plak'?58:46)){ if(o.k==='plak'&&g.dashT>0){ o.got=1; noise(.2,.12,900); } else this.ouch(g); } } g.ob=g.ob.filter(o=>!o.got&&o.d>g.d-160);
    // migrænebølger
    if(z3&&g.d<27600&&!g.end&&(g.wv-=dt)<0){ g.wv=lerp(4.6,3.2,clamp((g.d-20000)/7600,0,1)); if(!g.gaps.some(q=>Math.abs(q.d-g.d-1000)<q.w+190)) { g.nbAll.push({d:g.d+1650,h:50,w:30,m:1}); tone(70,1,'sawtooth',.09,150); } else g.wv=.35; }
    for(const w of g.nbAll) if(w.m){ w.d-=210*dt; const e=w.d-g.d; if(!w.off&&e<16){ if(e<-150) w.off=true; if(!w.did&&e>-16&&!g.end){ if(g.h-terr(g,g.x3,g.d,true)<34){ w.did=1; if(this.ouch(g)){ this.up(g,430,0); g.kast=true; } } } } } g.nbAll=g.nbAll.filter(w=>!(w.m&&w.off));
    if(z3&&!g.end) shake=Math.max(shake,1.1+Math.sin(g.now*2.2)*.7);
    const zi=g.d<ZN[1].d?0:g.d<ZN[2].d?1:2; if(zi!==g.zi){ if(g.zi>=0) popup(VW/2,VH*.3,ZN[zi].n,ZN[zi].c); g.zi=zi; } g.p=prog; if(g.d>LEN&&!g.end) K.win();
  },
  artery(g,p){ const big=p.h>40; g.h=Math.max(g.h,terr(g,g.x3,g.d,true)); this.up(g,big?860:680,2); g.kast=true; g.hopped=true; shake=Math.max(shake,big?7:3); tone(90,.4,'sine',.2,320); },
  fald(g){ const p=pro(g,g.x3,POOL,0); puff(p[0],p[1]-10,26,['#8fe8ff','#d8ffff','#3fb8d0'],190,{g:500,up:120}); noise(.3,.14,1400); g.h=Math.max(g.h,POOL); K.hurt(); g.vh=g.sp>0&&g.gaps.some(q=>q.w>300&&Math.abs(q.d-g.d)<q.w)?760:600; g.kast=true; g.lv=0; g.hopped=false; g.fuel=1; g.land=false; g.press=9; },
  hitE(g,e,n){ const p=pro(g,e.x,e.y,e.d-g.d); e.hp-=n; e.fl=.08; puff(p[0],p[1],4,C.med,80); if(e.hp<=0){ g.score+=e.k==='tardi'?4:2; puff(p[0],p[1],18,['#fff','#ff8a8a','#b01c38'],150,{g:60}); tone(rnd(180,240),.14,'square',.06,60); noise(.09,.07); shake=Math.max(shake,2.5); } else tone(300,.04,'square',.03,200); },
  mouse(g){ g.ty=null; for(const e of g.fj){ const z=e.d-g.d; if(z<60||z>1500||e.y===undefined) continue; const p=pro(g,e.x,e.y,z); if(Math.hypot(p[0]-mouse.x,p[1]-mouse.y)<e.r*p[2]){ g.yaw=Math.atan2(e.x-g.x3-15,z+g.sp*0); g.ty=e.y; return; } }      // kun når prikken selv ligger på fjenden
    let z=1300; for(let q=70;q<1300;q+=30) if(pro(g,g.x3,34,q)[1]<=mouse.y){ z=q; break; } const x=(mouse.x-VW/2)/(F/(F+z)*VH/440); g.yaw=clamp(Math.atan2(x-15,z),-1.25,1.25); },
  zone(g){ const a=sst(9400,10400,g.d+500), b=sst(19400,20400,g.d+500); return [1-a,a*(1-b),b]; },
  draw(g){
    const zn=this.zone(g), mix3=(...c)=>`rgb(${[0,1,2].map(i=>Math.round(c.reduce((s,q,j)=>s+q[i]*zn[j],0)))})`; grad(ctx,0,0,VW,VH*.66,mix3([22,10,44],[10,10,48],[44,4,20]),mix3([110,38,86],[64,40,130],[130,18,38])); R(ctx,mix3([110,38,86],[64,40,130],[130,18,38]),0,VH*.655,VW,VH);
    this.sky(g,zn);
    const f=(n,a)=>{ const o=new Float32Array(n*4); a.forEach((q,i)=>o.set(q,i*4)); return o; };
    if(!(GPU&&GPU.mesh(Brain,{cam:[g.cx,g.cy,g.d],zone:zn,hurt:Math.max(0,flash)*2,now:g.now,gap:f(8,g.ng.map(q=>[q.d,q.w,q.a,q.s])),bump:f(8,g.nb.map(q=>[q.d,q.h,q.w,q.m?1:0])),rip:f(5,g.rip.map(q=>[q.x,q.d,q.t,q.a]))}))) this.flat(g,zn);
    const all=[]; for(const o of g.ob){ if(o.d>g.d+1650) break; if(o.y!==undefined) all.push(o); } for(const e of g.fj){ if(e.d>g.d+1650) break; if(e.y!==undefined) all.push(e); } for(const s of g.sk) all.push(Object.assign(s,{k:'skud'})); all.push({k:'hun',d:g.d}); all.sort((a,b)=>b.d-a.d);
    for(const o of all){ const z=o.d-g.d; if(z<-200) continue; ctx.globalAlpha=clamp((1600-z)/300,0,1)*clamp((z+200)/110,0,1); const al=ctx.globalAlpha;
      if(o.k==='hun'){ ctx.globalAlpha=1; this.hun(g); continue; }
      if(o.k==='skud'){ const p=pro(g,o.x,o.h,z), k=p[2]; dot(ctx,C.med[0],p[0],p[1],8*k+1); dot(ctx,C.med[1],p[0],p[1],6*k+.8); dot(ctx,C.med[2],p[0]-1,p[1]-1,2.6*k+.4); continue; }
      const p=pro(g,o.x,o.y,z), k=p[2], gy=terr(g,o.x,o.d,true), sh=pro(g,o.x,gy,z); if(gy>-40){ ctx.globalAlpha=al*.32; ctx.fillStyle='#200414'; ctx.beginPath(); ctx.ellipse(sh[0],sh[1],(o.r||(o.k==='plak'?50:18))*k,(o.r||20)*.28*k,0,0,6.28); ctx.fill(); ctx.globalAlpha=al; }
      if(o.k==='minde'){ const r=17*k*(1+.06*Math.sin(time*5+o.d)); ctx.globalAlpha=al*.5; ctx.drawImage(glow('#8fe8ff'),p[0]-r*2.3,p[1]-r*2.3,r*4.6,r*4.6); disc('#5fc8ff',p[0],p[1],r,.45*al); ctx.globalAlpha=al; const im=[I.heart,art.tube,I.gold,I.cell[1]][(o.d/45|0)%4]; at0(im,p[0],p[1],Math.sin(time*2+o.d)*.2,17/Math.max(im.lw,im.lh)*1.3*k); circle('#e8fbff',p[0],p[1],r,Math.max(.7,1.8*k),al); disc('#ffffff',p[0]-r*.4,p[1]-r*.45,r*.2,.9*al); }
      else if(o.k==='kaffe'){ disc('#fff0b0',p[0],p[1],30*k,.35*al); ctx.globalAlpha=al; at0(I.coffee,p[0],p[1],0,1.35*k); }
      else if(o.k==='plak'){ for(let i=0;i<11;i++){ const h=n=>{ const v=Math.sin(o.d*.7+o.x+i*n)*437.5; return v-Math.floor(v); }, r=(26-i*1.2)*(.8+h(3.1)*.5)*k, x=p[0]+(h(12.9)-.5)*84*k*(1-i/16), y=p[1]-(8+i*5.4)*k; disc('#6a4410',x,y+2*k,r+1.6*k,al); disc(['#c99a3a','#e0b850','#f0d27a'][i%3],x,y,r,al); disc('#fff0b8',x-r*.3,y-r*.35,r*.3,.8*al); } }
      else if(o.k==='gnist'){ ctx.globalAlpha=al*.5; ctx.drawImage(glow('#ffe95a'),p[0]-80*k,p[1]-50*k,160*k,90*k); ctx.globalAlpha=al; for(let i=0;i<6;i++){ const a=i*1.05+Math.floor(time*14)*1.7; ctx.strokeStyle=i%2?'#ffffff':'#ffe95a'; ctx.lineWidth=Math.max(.8,2.6*k); ctx.beginPath(); let x=p[0]+Math.cos(a)*52*k, y=p[1]+Math.sin(a)*13*k; ctx.moveTo(x,y); for(let j=1;j<5;j++){ x=lerp(x,p[0],.3)+rnd(-13,13)*k; y-=rnd(6,17)*k; ctx.lineTo(x,y); } ctx.stroke(); } }
      else { const im=o.k==='virus'?E.virus[(time*6|0)%2]:E[o.k][(time*8|0)%E[o.k].length]; at0(o.fl>0&&im.flash?im.flash:im,p[0],p[1],o.k==='virus'?Math.sin(time*2+o.d)*.25:0,k*(o.k==='tardi'?1.9:1.75),o.x>g.x3?1:-1); } }
    ctx.globalAlpha=1; if(g.dashT>0||g.sp>640) for(let i=0;i<18;i++){ const a=i*.7+time*3, r=90+(time*900+i*53)%(VH*.6); disc('#ffe0ea',g.px+Math.cos(a)*r,g.py-40+Math.sin(a)*r,1.5,.6); }
  },
  hun(g){ const gy=terr(g,g.x3,g.d,true), Z=VH/440; if(gy>-50){ const s=pro(g,g.x3,gy,0), q=clamp(1-(g.h-gy)/320,.35,1); ctx.globalAlpha=.4*q; ctx.fillStyle='#200414'; ctx.beginPath(); ctx.ellipse(s[0],s[1],24*q*Z,7*q*Z,0,0,6.28); ctx.fill(); ctx.globalAlpha=1; }
    if(!H.b_lob||K.blink()||g.end<0) return; const im=!g.land?(g.glide?H.b_svaev[(time*10|0)%3]:g.vh>0?H.b_hop[(time*8|0)%2]:H.b_fald[(time*10|0)%3]):g.gr<.07?H.b_land[0]:H.b_lob[(g.run*.026|0)%10], sq=g.sq; ctx.save(); ctx.translate(g.px,g.py+3); ctx.rotate(g.vx*.00055); ctx.scale(1.4*Z*(1+sq),1.4*Z*(1-sq)); put(ctx,im,-im.ax,-im.ay); ctx.restore();
    if(g.glide) for(let i=0;i<3;i++) disc(['#8fe8ff','#ffffff','#ff8ab4'][i],g.px+rnd(-9,9),g.py+rnd(4,30),rnd(1.5,4),.7); if(g.cool>.08) disc(C.med[1],g.px+24*Z,g.py-64*Z,6*Z,.85); },
  // nerveceller i det fjerne, der sender lyn til hinanden
  sky(g,zn){ const n=9, pts=[]; for(let i=0;i<n;i++){ const x=((i*.137+.05-g.cx*.00006-(g.d*.0000045)*(1+i%3)*0)%1+1)%1*VW*1.1-VW*.05, y=VH*(.07+.19*((i*37%11)/11)); pts.push([x,y]); } const col=zn[2]>.5?'#ff8a7a':'#b8a8ff', nu=Math.floor(time*1.6);
    pts.forEach(([x,y],i)=>{ ctx.strokeStyle=col; for(let j=0;j<6;j++){ const a=j*1.05+i, r=26+(i*j*13)%30; ctx.globalAlpha=.2; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y); const mx=x+Math.cos(a)*r*.55, my=y+Math.sin(a)*r*.4; ctx.lineTo(mx,my); ctx.lineTo(mx+Math.cos(a+.5)*r*.5,my+Math.sin(a+.5)*r*.35); ctx.moveTo(mx,my); ctx.lineTo(mx+Math.cos(a-.6)*r*.45,my+Math.sin(a-.6)*r*.35); ctx.stroke(); } disc(col,x,y,5.5,.4); const hot=(nu*7+i*5)%9===0; if(hot){ const [u,v]=pts[(i+1+nu%3)%n]; ctx.globalAlpha=.75*(1-(time*1.6)%1); ctx.drawImage(glow(col),x-40,y-40,80,80); ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(x,y); for(let j=1;j<7;j++) ctx.lineTo(lerp(x,u,j/7)+Math.sin(j*9+nu)*9,lerp(y,v,j/7)+Math.cos(j*7+nu)*9); ctx.lineTo(u,v); ctx.stroke(); } }); ctx.globalAlpha=1; },
  flat(g,zn){ const st=34, o=g.d%st, top=[[250,160,152],[205,152,220],[236,108,112]], m=k=>`rgb(${[0,1,2].map(i=>Math.round(top.reduce((s,q,j)=>s+q[i]*zn[j],0)*k))})`; let last=null; for(let z=1700-o;z>-150;z-=z>500?st*2:st){ const d=g.d+z, a=[-900,-300,-150,0,150,300,900].map(x=>pro(g,g.cx+x,terr(g,g.cx+x,d),z)); if(last) for(let i=0;i<6;i++){ const y=terr(g,g.cx+[-600,-220,-75,75,220,600][i],d); shape(ctx,y<-60?'#0f5a70':g.nb.some(q=>Math.abs(q.d-d)<q.w)?(g.nb.some(q=>q.m&&Math.abs(q.d-d)<q.w)?'#ff3f6a':'#d01828'):m(.55+.45*clamp(1-z/1900,0,1)*(Math.round(d/st)%2?1:.88)),[last[i],last[i+1],a[i+1],a[i]]); } last=a; } },
  front(g){ const Z=VH/440, x=touch&&!pad.on?VW/2-52:14, y=touch&&!pad.on?VH-20:32; rr(ctx,'#0d1228',x,y,104,9,4); if(g.fuel>.02) rr(ctx,g.fuel<.3?'#ff5f6f':'#8fe8ff',x+2,y+2,100*g.fuel,5,2.5); text('SVÆV',x+110,y+9,10,'#8fe8ff'); text(`${g.n} af ${g.need} minder`,touch&&!pad.on?VW-100:VW-14,touch&&!pad.on?24:42,11,'#8fe8ff','right');
    if((touch||pad.on)&&!g.end){ const p=pro(g,g.x3+15+Math.sin(g.yaw)*520,34,Math.cos(g.yaw)*520); circle('#0a0c1c',p[0],p[1],9*Z,4,.8); circle('#ffffff',p[0],p[1],9*Z,1.8,.95); disc('#ff3f7f',p[0],p[1],2.6*Z); }
    const u=touch&&!pad.on?'HOP':label('u').toUpperCase(), T=[[1750,2250,`${u}: HOP OVER FUREN`],[2700,3150,`${u} IGEN, LIGE NÅR DU LANDER: GYNG HØJERE`],[4550,4960,'PULSÅRER KASTER DIG OP'],[6900,7500,`HOLD ${u} FOR AT SVÆVE`],[20150,20800,'HOP OVER DE RØDE BØLGER'],[28750,29260,'DEN STORE FURE: SVÆV!']].find(q=>g.d>q[0]&&g.d<q[1]); if(T&&g.t>4&&!g.end&&time*4%2<1.6) text(T[2],VW/2,VH*.24,16,'#ffd86a','center',700); }
};
KON.list.unshift(hj);
hj.test={terr,pro};
}

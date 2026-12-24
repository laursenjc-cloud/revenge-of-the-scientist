'use strict';
/* ================= NERVEBANEN =================
   Set bagfra: Dr. Foxenfield kører på tre nervetråde op gennem rygmarven. Spiltype i SP (baner.js), og skud, fjender og ting deles med Hjernen (hjernen.js).
   Knuderne (Ranviers indsnøringer) ligger for hver 400 enheder. Hopper hun på en knude, springer hun til den næste og lader op; fuld opladning er et aktionspotentiale.
   bx(), by() og roll() findes både her og i grafikkortets program. Ret dem altid sammen. */
{
const K=KON.kit, {H,at0,disc,circle}=K, X=SP.fn, {put1}=X, END=()=>respawnT>0?-1:bossState==='dead'?1:0, F=330, LANE=150, NP=400, B0=54000, CPS=[15600,30800,42400,B0-1200], G=1500, R0=44, NG=12;
const LN=i=>(i-1)*LANE, sst=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
const TW=[[17600,6400],[43200,6400]];              // her vrider hele bundtet sig en omgang
const bx=d=>900*Math.sin(d*.0005), bxd=d=>.45*Math.cos(d*.0005), by=d=>420*Math.sin(d*.00043+1), byd=d=>.1806*Math.cos(d*.00043+1), roll=d=>.4*Math.sin(d*.0006)+TW.reduce((s,[a,l])=>s+6.28319*sst(a,a+l,d),0);
const pro=(g,x,y,z)=>{ const d=g.d+z, a=roll(d)-roll(g.d), c=Math.cos(a), s=Math.sin(a), X=x*c-y*s+bx(d)-bx(g.d)-bxd(g.d)*z, Y=x*s+y*c+by(d)-by(g.d)-byd(g.d)*z, k=F/(F+z), Z=VH/440; return [VW/2+(X-g.cx)*k*Z, VH*.36+(g.cy-Y)*k*Z, k*Z]; };
const inGap=(q,l,d)=>(q.m>>l&1)&&Math.abs(d-q.d)<q.w, solid=(g,l,d)=>!g.gaps.some(q=>inGap(q,l,d));
const terr=(g,x,d)=>{ const l=clamp(Math.round(x/LANE)+1,0,2); return solid(g,l,d)?0:-300; };
/* ---------- nervetrådene på grafikkortet ---------- */
const SHARED=`
  uniform float now; uniform vec4 cam; uniform vec3 gap[${NG}];
  float bx(float d){ return 900.*sin(d*.0005); } float by(float d){ return 420.*sin(d*.00043+1.); }
  float ss(float a,float b,float v){ float t=clamp((v-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
  float roll(float d){ return .4*sin(d*.0006)${TW.map(([a,l])=>`+6.28319*ss(${a}.,${a+l}.,d)`).join('')}; }`;
const VS=`#version 300 es
  precision highp float; in vec2 g; uniform vec2 view, off; uniform vec4 fib[26]; ${SHARED}
  out vec3 n, w; out vec4 t; flat out float lane;
  float edge(float d){ float e=1e3; if(lane<-.5) return e; for(int i=0;i<${NG};i++) if(gap[i].y>0.&&mod(floor(gap[i].z/exp2(lane)),2.)>.5) e=min(e,abs(d-gap[i].x)-gap[i].y); return e; }
  float rad(float d,float R,float s){ float P=lane<-.5?700.:${NP}., q=d+s*97.*step(lane,-.5), nd=abs(q-P*floor(q/P+.5)), r=R*(1.-.36*(1.-smoothstep(9.,25.,nd))+.12*exp(-pow((nd-36.)/15.,2.))), e=edge(d); return r*(1.+.6*exp(-pow((e-30.)/24.,2.)))*sqrt(clamp(e/22.,0.,1.)); }
  void main(){ vec4 f=fib[gl_InstanceID]; lane=f.w; float s=float(gl_InstanceID), z=-150.+1950.*pow(g.y,1.7), d=cam.z+z, a=(g.x*2.-1.)*3.14159, R=rad(d,f.z,s), dR=(rad(d+3.,f.z,s)-rad(d-3.,f.z,s))/6.;
    vec2 c=f.xy; if(lane<-.5) c+=vec2(sin(d*.0021+s*2.),cos(d*.0017+s*3.))*55.;
    vec2 p=c+R*vec2(sin(a),cos(a)); float q=roll(d)-roll(cam.z), C=cos(q), S=sin(q); mat2 M=mat2(C,S,-S,C); p=M*p+vec2(bx(d)-bx(cam.z)-.45*cos(cam.z*.0005)*z, by(d)-by(cam.z)-.1806*cos(cam.z*.00043+1.)*z);
    n=vec3(M*vec2(sin(a),cos(a)),-dR); w=vec3(p-cam.xy,z); t=vec4(a,d,edge(d),s);
    float k=${F}./(${F}.+z), Z=view.y/440.; vec2 o=vec2(view.x*.5+w.x*k*Z,view.y*.36-w.y*k*Z)+off; float h=1./k; gl_Position=vec4((o.x/view.x*2.-1.)*h,(1.-o.y/view.y*2.)*h,0.,h); }`;
const FS=`#version 300 es
  precision highp float; in vec3 n, w; in vec4 t; flat in float lane; uniform vec3 zone, hot; uniform float power, fine, hurt; ${SHARED} out vec4 o;
  float hs(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
  float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 N=normalize(n), V=normalize(vec3(-w.xy,-${F}.-w.z)); float nv=dot(N,V); if(nv<0.||t.z<0.) discard;
    float a=t.x, d=t.y, P=lane<-.5?700.:${NP}., q=d+t.w*97.*step(lane,-.5), nd=abs(q-P*floor(q/P+.5)), node=1.-smoothstep(8.,22.,nd), far=exp(-max(w.z,0.)/1050.);
    vec3 my=zone.x*vec3(.55,.70,1.)+zone.y*vec3(.86,.60,1.)+zone.z*vec3(1.,.60,.46), lo=zone.x*vec3(.07,.12,.42)+zone.y*vec3(.24,.07,.42)+zone.z*vec3(.34,.05,.10), el=mix(vec3(.25,.92,1.),vec3(1.,.82,.25),max(zone.z*.55,power));
    float L=max(0.,dot(N,normalize(vec3(-.35,.9,-.35)))); vec3 C=mix(lo,my,.12+.8*L);
    if(fine>.5){ float m=ns(vec2(a*7.,d*.03)), v=ns(vec2(a*3.+d*.012,d*.018)); C*=.86+.24*m; C=mix(C,lo*.8,(1.-smoothstep(.0,.05,abs(v-.5)))*.55); C*=.93+.07*sin(d*.42+a*3.); }
    C*=1.-.35*(exp(-pow((nd-25.)/5.,2.)));
    C+=my*.55*pow(1.-nv,3.)+vec3(1.)*pow(max(0.,dot(N,normalize(V+vec3(-.35,.9,-.35)))),40.)*.55;
    float dim=1.;
    if(lane>-.5){ float run=pow(max(0.,sin(d*.0075-now*11.+lane*2.1)),22.); C=mix(C,el*(1.1+.25*sin(now*9.+d)),node*.9); C+=el*run*(.35+.5*smoothstep(.2,1.,N.y)); C+=el*exp(-pow(a*7.,2.))*(.35+.4*power); C+=el*.8*exp(-pow((t.z-14.)/12.,2.));
      float h=lane<.5?hot.x:lane<1.5?hot.y:hot.z; C=mix(C,vec3(1.,.82,.2)*(.7+.4*sin(now*30.)),h*.75); }
    else { float run=pow(max(0.,sin(d*.004-now*6.+t.w*1.7)),40.); C=mix(C*.42,el*.8,node*.5)+el*run*.5; dim=.8; }
    vec3 fog=zone.x*vec3(.035,.05,.17)+zone.y*vec3(.09,.035,.17)+zone.z*vec3(.17,.03,.06); C=mix(fog,C,clamp(far*dim*(1.-smoothstep(1300.,1800.,w.z)),0.,1.)); C=mix(C,vec3(1.,.2,.3),hurt*.25); o=vec4(pow(C,vec3(.9)),1.); }`;
const FIB=(()=>{ const n=seeded(7), l=[]; for(let i=0;i<20;i++){ const a=i*2.39996+.4, up=Math.sin(a)>.1, r=(up?620:400)+n()*380; l.push([Math.cos(a)*r*1.15,Math.sin(a)*r,45+n()*70,-1]); } l.sort((a,b)=>Math.hypot(b[0],b[1])-Math.hypot(a[0],a[1])); return l; })();
class Nerve {
  constructor(gl){ this.gl=gl; const sh=(t,s)=>{ const q=gl.createShader(t); gl.shaderSource(q,s); gl.compileShader(q); if(!gl.getShaderParameter(q,gl.COMPILE_STATUS)&&!gl.isContextLost()) console.error(gl.getShaderInfoLog(q)); return q; }, p=this.p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS)); gl.bindAttribLocation(p,0,'g'); gl.linkProgram(p); this.ok=gl.getProgramParameter(p,gl.LINK_STATUS);
    const N=20, M=260, v=[], x=[]; for(let j=0;j<=M;j++) for(let i=0;i<=N;i++) v.push(i/N,1-j/M); for(let j=0;j<M;j++) for(let i=0;i<N;i++){ const a=j*(N+1)+i, b=a+N+1; x.push(a,a+1,b,a+1,b+1,b); }
    this.n=x.length; this.vao=gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),gl.STATIC_DRAW); gl.bindVertexArray(null);
    this.u=Object.fromEntries(['view','off','cam','zone','hot','fine','hurt','now','power','gap','fib'].map(k=>[k,gl.getUniformLocation(p,k)])); }
  draw(q){ const gl=this.gl, u=this.u; gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.disable(gl.BLEND); gl.uniform2f(u.view,VW,VH); gl.uniform2f(u.off,q.x,q.y); gl.uniform4f(u.cam,...q.cam,0); gl.uniform3f(u.zone,...q.zone); gl.uniform3f(u.hot,...q.hot); gl.uniform1f(u.fine,gfx==='fast'?0:1); gl.uniform1f(u.hurt,q.hurt); gl.uniform1f(u.now,q.now); gl.uniform1f(u.power,q.power); gl.uniform3fv(u.gap,q.gap); gl.uniform4fv(u.fib,q.fib); gl.drawElementsInstanced(gl.TRIANGLES,this.n,gl.UNSIGNED_SHORT,0,q.fib.length/4); gl.bindVertexArray(null); gl.enable(gl.BLEND); }
}
/* ---------- figurer ---------- */
const bossArt=hiRes(()=>spr(120,120,s=>{ const B=['#4a1a02','#a84a06','#ffa51e','#fff0a0'], W=['#10101c','#2a2c44','#565c86']; for(let i=0;i<11;i++){ const a=i*.571+.2, r=i%2?56:47; s.poly([[60+Math.cos(a-.2)*30,62+Math.sin(a-.2)*30],[60+Math.cos(a)*r,62+Math.sin(a)*r],[60+Math.cos(a+.2)*30,62+Math.sin(a+.2)*30]],i%2?'#ffd23a':'#ff8a1e'); }
  for(const q of [-1,1]){ s.cap(60+q*22,34,60+q*34,14,5,4.5,W).cap(60+q*34,14,60+q*48,8,4.5,4,W); s.cap(60+q*48,8,60+q*56,4,1.6,1,['#7a3a0a','#e08a3a','#ffd08a']).cap(60+q*48,9,60+q*57,11,1.6,1,['#7a3a0a','#e08a3a','#ffd08a']); }
  s.ell(60,62,36,34,B); s.poly([[34,48],[56,60],[50,70],[36,64]],'#fffbe0').poly([[86,48],[64,60],[70,70],[84,64]],'#fffbe0').ell(47,62,3.4,4.2,['#3a0a02']).ell(73,62,3.4,4.2,['#3a0a02']); s.poly([[38,78],[46,74],[52,80],[60,74],[68,80],[74,74],[82,78],[74,90],[67,84],[60,92],[53,84],[46,90]],'#3a0a02'); }));
SP.art.kort=bossArt; X.RAD.kort=52;
// tre signalstoffer: hvert har sin form, sin farve og sin receptor
const SIG=[{n:'SEROTONIN',c:'#ff7ab8',p:null},{n:'DOPAMIN',c:'#ffd84a',p:[[0,-1.15],[1.08,.75],[-1.08,.75]]},{n:'ACETYLKOLIN',c:'#7dffb0',p:[[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]]}];
const sig=(i,x,y,r,al=1,hul)=>{ const q=SIG[i], f=(c,m)=>{ ctx.globalAlpha=al; if(q.p) shape(ctx,c,q.p.map(([a,b])=>[x+a*r*m,y+b*r*m])); else disc(c,x,y,r*m,al); }; if(!hul){ ctx.globalAlpha=al*.6; ctx.drawImage(glow(q.c),x-r*2.6,y-r*2.6,r*5.2,r*5.2); } f('#0a0c1c',1.32); f(q.c,1.08); f(hul?'#120a2a':'#ffffff',hul?.78:.45); ctx.globalAlpha=1; };
const ZN=[{d:0,n:'RYGMARVEN',c:'#8fd8ff'},{d:15800,n:'SYNAPSERNE',c:'#d8b0ff'},{d:31000,n:'KNÆKKEDE TRÅDE',c:'#ffd84a'},{d:B0-700,n:'KORTSLUTNINGEN',c:'#ffa04a'}];
const B=SP.modes.brain, V=[520,600,660], bolt=(a,b,n,j,w,c)=>{ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(a[0],a[1]); for(let i=1;i<n;i++) ctx.lineTo(lerp(a[0],b[0],i/n)+rnd(-j,j),lerp(a[1],b[1],i/n)+rnd(-j,j)); ctx.lineTo(b[0],b[1]); ctx.stroke(); };
SP.modes.nerve={terr, pro, spot:B.spot, adopt:B.adopt, aimAt:B.aimAt, shots:B.shots, smash:B.smash, puls:B.puls, foes:B.foes, things:B.things, paint:B.paint, cps:CPS.map(d=>d/B0),
  keys:()=>pad.on?`Venstre pind skifter tråd, ned dukker. ${label('u')} hopper, og på en lysende knude springer du videre|Højre pind sigter, ${label('s')} skyder, ${label('dash')} er dash`:touch?'Venstre finger skifter tråd, ned dukker. Højre finger skyder|HOP hopper, og på en lysende knude springer du videre':`${label('l')}/${label('r')} skifter tråd, ${label('d')} dukker. ${label('u')} hopper, og på en lysende knude springer du videre|Musen sigter, ${label('s')} skyder, ${label('dash')} er dash`,
  init(){ spawn={x:0,y:0,D:0}; this.place(); },
  respawn(){ this.place(); },
  place(){ const D0=spawn.D|0, M=SP.M; cam.x=cam.y=0; const g=M.g=Object.assign(structuredClone(this.S0),{x3:0,vx:0,ln:1,sx:0,rep:0,h:0,vh:0,d:D0,sp:480,now:0,land:true,air:0,gr:0,press:9,cx:0,cy:200,ch:0,yaw:0,ty:null,sq:0,zi:-1,glide:false,lp:null,duck:0,kn:0,mv:0,ap:0,str:null,zap:[],cp:CPS.filter(x=>x<=D0).length});
    g.ob=g.ob.filter(o=>o.d>D0+300&&!M.broke?.has(o.d)); g.q=g.q.filter(e=>e.d>D0+600); g.syn=g.syn.filter(s=>s.d0>D0); this.look(g,0); },
  build(){ const g=this.S0={gaps:[],ob:[],q:[],syn:[]}, it=(k,d,l=1,h=40,o={})=>put1(k,0,0,{d,X:LN(l),H:h,...o}), O=(k,d,l=1,o={})=>g.ob.push({k,d,x:LN(l),ln:l,...o}), gap=(d,w,m=7)=>g.gaps.push({d,w,m}), foe=(k,d,l)=>g.q.push({k,d,X:LN(l)}), tal=(d,l,n=4)=>{ for(let i=0;i<n;i++) it('dish',d+i*95,l,34); }, plak=(d,...l)=>l.forEach(q=>O('plak',d,q)), tog=(d,l,n=260)=>O('tog',d,l,{len:n}), gem=(d,l,k,o={})=>{ O('plak',d,l,{big:1}); it(k,d+30,l,40,{shut:d,...o}); };
    const isl=(d,ls,bro)=>ls.forEach((l,j)=>{ const q=d+j*NP; if(l>=0) gap(q,95,7^(1<<l)); it('dish',q+(j<ls.length-1?200:20),j<ls.length-1&&l>=0&&ls[j+1]>=0?(l+ls[j+1])/2:Math.max(l,0),j<ls.length-1?112:36); if(j<ls.length-1&&!bro) gap(q+200,112); }), syn=(d,t,rec,flip)=>g.syn.push(this.syn(g,d,t,rec,flip));
    // rygmarven: skift tråd, hop, og spring fra knude til knude
    tal(1300,0); plak(2200,1); tal(2350,2); plak(3000,2,1); tal(3250,0); O('lav',4200,1,{all:1}); for(let i=0;i<5;i++){ it('dish',4800+i*NP,1,36); it('dish',5000+i*NP,1,112); } foe('virus',7000,0); foe('virus',7000,2); O('lav',7400,1,{all:1}); it('multi',7900,1);
    syn(8800,0,[1,0,2]); O('høj',11000,1,{all:1}); tal(10900,1,3); plak(11700,0,2); tog(12700,1); tog(13400,0); tog(13400,2); it('coffee',13200,1); gem(14300,2,'gold',{id:'8,a'}); foe('phage',14700,1);
    // synapserne: tråden vrider sig, og signalstoffet skal ramme sin receptor
    it('shield',16200,1); isl(17200,[-1,1,1,2,2,1,-1]); tog(20200,0); tog(20200,1); tog(21000,1); tog(21000,2); O('høj',21700,1,{all:1}); O('lav',22300,1,{all:1}); foe('blob',22700,1); foe('virus',22900,0);
    syn(24000,1,[2,0,1],1); foe('drone',26300,1); plak(26700,0,1); it('adr',27000,2); tog(27800,2); tog(27800,0); gem(28500,0,'chest'); O('høj',29000,1,{all:1}); foe('phage',29500,2); it('coffee',30300,1); tog(30500,0); tog(30500,2);
    // knækkede tråde: øer af knuder, tog og stød blandet
    isl(32000,[-1,0,1,2,1,0,1,-1]); it('gold',34200,1,150,{id:'8,b'}); it('atp',35300,1); tog(35900,0); tog(35900,2); tog(36600,1,420); tog(37400,0,420); O('lav',38000,1,{all:1}); O('høj',38500,1,{all:1}); foe('drone',38800,0); foe('blob',39000,2);
    syn(40000,2,[2,1,0],2); it('coffee',42000,1); plak(42500,0,1); tog(43200,2); tog(43200,1); isl(44000,[-1,1,2,1,0,0,1,2,-1]); tog(47800,0); tog(47800,2); tog(48500,1); O('høj',49100,1,{all:1}); gem(49700,2,'life'); gem(50300,0,'gold',{id:'8,c'}); foe('phage',50600,1); syn(51200,0,[2,1,0],2); it('coffee',53300,0); it('shield',53300,2);
    g.ob.sort((a,b)=>a.d-b.d); g.q.sort((a,b)=>a.d-b.d); },
  syn(g,d,t,rec,flip=0){ const s={d0:d+60,d1:d+960,t,rec,flip,st:0}; g.gaps.push({d:(s.d0+s.d1)/2,w:(s.d1-s.d0)/2,m:7}); return s; },
  leap(g,to,top,o={}){ g.lp={a:g.d,b:to,h0:g.h,top,...o}; g.land=false; g.glide=false; g.air=0; g.sq=-.16; g.press=9; },
  up(g,v){ g.lp=null; g.vh=v; g.land=false; g.air=0; g.press=9; g.sq=-.16; tone(280,.12,'square',.05,560); },
  gain(g,n){ if(g.ap>0||END()) return; g.mv=clamp(g.mv+n,0,1); if(g.mv<1) return; g.mv=0; const p=pro(g,g.x3,g.h,0); popup(p[0],p[1]-150,'AKTIONSPOTENTIALE!','#ffe95a'); [0,4,7,12].forEach((n,i)=>tone(440*2**(n/12),.25,'sawtooth',.07,880*2**(n/12),i*.05)); noise(.4,.14,3500); flash=.2; shake=9; if(boss) this.zapB(g,.12); else g.ap=3.6; },
  zapB(g,n){ if(!boss) return; g.zap.push({t:.4,n}); damage(boss,boss.max*n,boss.x,boss.y-boss.h/2); },
  ouch(g){ if(bossState==='dead'||g.ap>0) return false; const q=X.ouch(); if(q){ g.mv=Math.max(0,g.mv-.35); g.kn=0; } return q; },
  after(){ const g=SP.M.g; g.str=null; g.ob=[]; g.syn=[]; if(g.lp) g.lp.syn=null; g.gaps=g.gaps.filter(q=>q.d-q.w<g.d+40); },
  amb:()=>[205,208,232],
  step(dt,c,dead){ const g=SP.M.g, end=END(); c.jump||=c.act; if(end){ c.fire=c.jump=c.dash=false; c.x=c.y=0; } P.dashT-=dt; g.now+=dt; g.sq*=Math.exp(-9*dt); if(dead){ g.d+=60*dt; this.look(g,dt); return; }
    const prog=clamp(g.d/B0,0,1); if(g.ap>0){ g.ap-=dt; P.dashT=Math.max(P.dashT,.05); } if(c.dash&&P.dashC<=0){ P.dashT=.24; P.dashC=dashTime()+.24; g.dsh=.24; noise(.14,.08,3000); } g.dsh=(g.dsh||0)-dt;
    const want=end>0?320:lerp(570,740,prog)+(P.adr>0?50:0)+(g.ap>0?260:0)+Math.min(90,g.kn*12)+(g.dsh>0?560:0); g.sp=lerp(g.sp,want,1-Math.exp(-(g.dsh>0?18:4)*dt)); g.d+=g.sp*dt;
    // skift tråd: ét tryk er én tråd, og holder man, fortsætter det
    const sx=c.x>.45?1:c.x<-.45?-1:0; if(sx&&(sx!==g.sx||(g.rep-=dt)<0)){ const l=clamp(g.ln+sx,0,2); g.rep=sx!==g.sx?.26:.17; if(l!==g.ln){ g.ln=l; tone(330+l*70,.06,'triangle',.06,500+l*70); } } g.sx=sx; const x0=g.x3; g.x3=lerp(g.x3,LN(g.ln),1-Math.exp(-15*dt)); g.vx=(g.x3-x0)/dt;
    const dk=c.y>.5; g.duck=dk&&g.land?.12:g.duck-dt; if(dk&&!g.land&&!g.lp&&!g.glide) g.vh-=2600*dt;
    const hit=c.jump&&!g.jh; g.jh=c.jump; g.press+=dt; if(hit) g.press=0;
    for(const s of g.syn) if(!s.st&&g.d>=s.d0-20&&!END()){ s.st=1; this.leap(g,s.d1+70,190,{syn:s}); const q=pro(g,g.x3,0,0); puff(q[0],q[1],24,[SIG[s.t].c,'#fff','#8fe8ff'],190,{g:0}); tone(240,.5,'sine',.13,720); noise(.2,.09,1800); }
    if(g.lp){ const l=g.lp, u=(g.d-l.a)/(l.b-l.a); g.air+=dt; P.ammo=Math.min(100,P.ammo+70*dt); g.vh=u<.5?90:-90; g.h=lerp(l.h0,0,Math.min(1,u))+4*l.top*u*(1-u); if(l.syn) this.flight(g,l.syn,u); if(u>=1){ g.lp=null; g.h=0; g.vh=-120; if(solid(g,g.ln,g.d)) this.down(g,l); } }
    else if(g.land){ g.gr+=dt; if(g.gr>.22) g.kn=0; P.ammo=Math.min(100,P.ammo+160*dt); if(solid(g,g.ln,g.d)) g.co=0; else if((g.co=(g.co||0)+dt)>.15){ g.land=false; g.vh=0; g.air=0; g.co=0; } }      // et kort øjeblik til at nå hoppet
    else { g.air+=dt; g.glide=false; if(!(g.dsh>0)){ g.vh-=G*dt; if(c.jump&&g.vh<-50&&P.ammo>0&&!dk){ g.vh=Math.max(g.vh,-50); if(P.atp<=0) P.ammo=Math.max(0,P.ammo-87*dt/(1+.25*up('fly'))); g.glide=true; } } else g.vh=Math.max(g.vh,0); g.h+=g.vh*dt;
      if(g.h<=0&&g.vh<=0&&g.h>-45&&solid(g,g.ln,g.d)&&Math.abs(g.x3-LN(g.ln))<75) this.down(g); else if(g.h<-110) this.fald(g); }
    if(g.land&&g.press<.17&&!END()) this.jump(g);
    if(!g.ap&&g.gr>.6&&g.land) g.mv=Math.max(0,g.mv-.02*dt);
    this.look(g,dt); this.aimAt(g,c,dt); this.shots(g,dt); this.foes(g,dt); this.things(g,dt);
    if(g.cp<CPS.length&&g.d>CPS[g.cp]){ X.save({x:0,y:0,D:CPS[g.cp]},P.x,P.y-60); g.cp++; }
    if(g.str){ const q=g.str, a=q.t; q.t+=dt; if(a<.95&&q.t>=.95){ noise(.25,.2,2600); tone(140,.3,'sawtooth',.12,50); shake=Math.max(shake,7); } if(q.t>=.95&&q.t<1.1&&!END()&&q.lanes.includes(g.ln)&&Math.abs(g.x3-LN(g.ln))<60) this.ouch(g); if(q.t>1.25) g.str=null; }
    this.boss1(g,dt); for(const z of g.zap) z.t-=dt; g.zap=g.zap.filter(z=>z.t>0); g.gaps=g.gaps.filter(q=>q.d+q.w>g.d-400); g.syn=g.syn.filter(s=>s.d1>g.d-300);
    let zi=0; while(zi<ZN.length-1&&g.d>ZN[zi+1].d) zi++; if(zi!==g.zi){ if(g.zi>=0) popup(VW/2,VH*.3,ZN[zi].n,ZN[zi].c); g.zi=zi; } SP.M.p=prog; if(end>0&&(SP.M.out+=dt)>3.2) win(); },
  // et hop lige på en knude bliver til et spring til den næste
  jump(g){ const n=Math.round(g.d/NP)*NP; if(Math.abs(g.d-n)<100){ g.kn++; g.gr=0; this.leap(g,n+NP,92,{kn:1}); this.gain(g,.075); if(boss) this.zapB(g,.005); const p=pro(g,g.x3,0,n-g.d), k=[0,2,4,7,9,12,14,16][Math.min(7,g.kn-1)]; tone(392*2**(k/12),.22,'triangle',.13,392*2**(k/12)); tone(196*2**(k/12),.14,'square',.04,392*2**(k/12)); puff(p[0],p[1],14,['#8ff5ff','#fff','#ffe95a'],170,{g:0}); if(g.kn===3||g.kn%5===0) popup(p[0],p[1]-130,g.kn+' I TRÆK!','#8ff5e0'); }
    else { this.up(g,V[0]); g.kn=0; } },
  down(g,l){ g.land=true; g.lp=null; g.h=0; g.vh=0; g.gr=0; g.glide=false; g.sq=.13; const p=pro(g,g.x3,0,0); puff(p[0],p[1],6,['#8ff5ff','#fff'],110,{g:200}); tone(150,.07,'sine',.07,80);
    if(l?.syn){ const s=l.syn, ok=s.rec[g.ln]===s.t; s.st=2; s.ok=ok; if(ok){ popup(p[0],p[1]-140,SIG[s.t].n+' BUNDET!',SIG[s.t].c); [0,4,7].forEach((n,i)=>tone(523*2**(n/12),.2,'triangle',.1,523*2**(n/12),i*.06)); puff(p[0],p[1]-20,30,[SIG[s.t].c,'#fff'],230,{g:0}); P.hp=Math.min(maxHp(),P.hp+1); this.gain(g,.3); }
      else { popup(p[0],p[1]-140,'FORKERT RECEPTOR','#ff6a6a'); P.inv=0; tone(90,.35,'sawtooth',.13,60); if(this.ouch(g)&&boss) boss.hp=Math.min(boss.max,boss.hp+boss.max*.05); } } },
  // undervejs i de svære synapser bytter receptorerne plads, eller et enzym laver signalstoffet om
  flight(g,s,u){ if(s.flip&&!s.fl&&u>.3){ s.fl=1; tone(700,.25,'square',.06,300); if(s.flip===1){ s.rec.push(s.rec.shift()); popup(VW/2,VH*.24,'RECEPTORERNE BYTTER PLADS!','#d8b0ff'); } else { s.t=(s.t+1)%3; popup(VW/2,VH*.24,'NYT SIGNALSTOF!',SIG[s.t].c); } } },
  fald(g){ const p=pro(g,g.x3,-100,0); puff(p[0],p[1],20,['#8fe8ff','#fff','#ffe95a'],190,{g:0}); g.h=-110; this.ouch(g); let n=Math.ceil((g.d+190)/NP)*NP; for(let i=0;i<8;i++,n+=NP){ const l=[g.ln,1,0,2].find(l=>solid(g,l,n)); if(l!==undefined&&solid(g,l,n+20)){ g.ln=l; break; } } this.leap(g,n+10,150); P.ammo=100; tone(200,.3,'sine',.12,520); },
  strike(g,lanes){ g.str={lanes,t:0}; tone(1200,.5,'square',.03,1500); },
  boss1(g,dt){ let b=boss; if(bossState==='wait'){ if(g.d<B0||END()) return; b=X.fight('kort',0,0); Object.assign(b,{X:0,H:330,d:g.d+1500,R:75,z3:1500,st:0,n:0,cd:1.8,til:0}); popup(VW/2,VH*.24,'KORTSLUTNINGEN','#ffa04a'); }
    if(!b||END()) return; X.clocks(b,dt); b.t+=dt; b.z3=lerp(b.z3,600,1-Math.exp(-1.6*dt)); b.d=g.d+b.z3; b.X=lerp(b.X,Math.sin(b.t*.8)*150,1-Math.exp(-2.5*dt)); b.H=235+Math.sin(b.t*1.7)*20; if(g.d<b.til||(b.cd-=dt*DF.boss)>0) return; const L=b.st>>2, kind=b.st%4, next=(n,cd)=>{ if(++b.n>=n){ b.n=0; b.st++; b.cd=cd; } }, any=()=>Math.random()*3|0, put=(k,l,o={})=>g.ob.push({k,d:g.d+1600,x:LN(l),ln:l,...o});
    if(kind===0){ const f=any(), one=L===0&&b.n<2; for(const l of [0,1,2]) if(one?l===f:l!==f) put('tog',l,{len:260}); tone(160,.3,'sawtooth',.06,420); b.cd=lerp(1.35,1,Math.min(1,L/2)); next(5+Math.min(2,L),2); }
    else if(kind===1){ if(b.n%2) put(Math.random()<.5?'lav':'høj',1,{all:1}); else { const f=any(); this.strike(g,L===0&&!b.n?[f]:[0,1,2].filter(l=>l!==f)); } b.cd=lerp(1.5,1.15,Math.min(1,L/2)); next(6,1.8); }
    else if(kind===2){ const d=Math.ceil((g.d+1500)/NP)*NP, n=7; let l=1; for(let j=0;j<n;j++){ if(j&&j<n-1){ l=clamp(l+any()-1,0,2); if(L) g.gaps.push({d:d+j*NP,w:95,m:7^(1<<l)}); } if(j<n-1) g.gaps.push({d:d+j*NP+200,w:112,m:7}); } b.til=d+n*NP-600; b.cd=.8; b.st++; }
    else { const d=Math.ceil((g.d+1300)/NP)*NP, r=[0,1,2].sort(()=>Math.random()-.5); g.syn.push(this.syn(g,d,any(),r,L?1+any()%2:0)); b.til=d+1000; b.cd=1; b.st++; } },
  look(g,dt){ g.cx=g.x3*.8; g.ch=lerp(g.ch,Math.max(-30,g.h)*.55,1-Math.exp(-7*dt)); g.cy=200+g.ch; const q=pro(g,g.x3,g.h,0); P.x=g.px=q[0]; P.y=g.py=q[1]; for(const e of enemies) this.spot(g,e); },
  // forhindringer, der kun findes her: impulser (tog), lave og høje strømbuer
  hind(g,o,z,dt){ if(o.k==='plak'){ if(g.ap>0&&z<60){ this.smash(g,o); return true; } return Math.abs(z)>40; } if(o.k==='tog'){ o.d-=430*dt*D.spd*.8; if(o.k==='tog'&&!o.s&&z<900){ o.s=1; tone(220,.35,'sawtooth',.04,520); } }
    if(END()||g.ap>0) return true; const her=o.all||o.ln===g.ln&&Math.abs(g.x3-LN(o.ln))<70; if(her&&(o.k==='tog'?z<26&&z>-o.len&&g.h<62:Math.abs(z)<22&&(o.k==='lav'?g.h<36:g.duck<=0&&g.h<150))) this.ouch(g); return true; },
  mouse(g){ g.ty=null; for(const e of enemies){ const z=e.d-g.d; if(z<60||z>1500||e.hp<=0) continue; if(Math.hypot(e.x-mouse.x,e.y-e.h/2-mouse.y)<e.r*(e===boss?1.7:1)){ g.yaw=Math.atan2(e.X-g.x3-15,z); g.ty=e.H; return; } }
    let z=1300; for(let q=70;q<1300;q+=30) if(pro(g,g.x3,34,q)[1]<=mouse.y){ z=q; break; } const p=pro(g,0,34,z); g.yaw=clamp(Math.atan2((mouse.x-p[0])/p[2]-g.x3-15,z),-1.25,1.25); },
  zone(g){ const a=sst(15000,16600,g.d+400), b=sst(B0-1500,B0-500,g.d+400); return [1-a,a*(1-b),b]; },
  draw(){ const g=SP.M.g, zn=this.zone(g), mx=(...c)=>`rgb(${[0,1,2].map(i=>Math.round(c.reduce((s,q,j)=>s+q[i]*zn[j],0)))})`; grad(ctx,0,0,VW,VH,mx([8,12,42],[24,8,44],[44,6,16]),mx([10,16,52],[28,12,54],[56,12,22]));
    const v=pro(g,0,60,1500), hc=zn[2]>.5?'#ff9a4a':zn[1]>.5?'#b88aff':'#4ab8ff'; ctx.globalAlpha=.5; ctx.drawImage(glow(hc),v[0]-VH*.55,v[1]-VH*.55,VH*1.1,VH*1.1); ctx.globalAlpha=1;
    const vis=g.gaps.filter(q=>q.d-q.w<g.d+1850).slice(0,NG), gp=new Float32Array(NG*3), fb=touch||gfx==='fast'?FIB.filter((q,i)=>i%2):FIB, fa=[...fb,[LN(0),-R0,R0,0],[LN(2),-R0,R0,2],[0,-R0,R0,1]], hot=[0,1,2].map(i=>g.str?.lanes.includes(i)?g.str.t>=.95?1.3:.35+.4*g.str.t:0); vis.forEach((q,i)=>gp.set([q.d,q.w,q.m],i*3));
    if(!(GPU&&GPU.mesh(Nerve,{cam:[g.cx,g.cy,g.d],zone:zn,hot,hurt:Math.max(0,flash)*1.5,power:g.ap>0?1:g.mv*.35,now:g.now,gap:gp,fib:new Float32Array(fa.flat())}))) this.flat(g,zn);
    this.motes(g,hc); if(!END()) this.rings(g);
    const all=[]; for(const s of g.syn) if(s.d1<g.d+1500) for(const i of [0,1,2]) all.push({k:'rec',d:s.d1+70,s,i}); for(const e of enemies) if(e.d<g.d+1650) all.push(e===boss?{k:'boss',d:e.d}:{k:'foe',d:e.d,e}); for(const i of items) if(i.d!==undefined&&!i.shut&&i.d<g.d+1650&&i.d>g.d-160) all.push({k:'item',d:i.d,i}); for(const o of g.ob) if(o.d<g.d+1650&&o.y!==undefined) all.push(o); for(const s of shots) all.push({k:'skud',d:s.D,s}); for(const q of spores) all.push({k:'kugle',d:q.d,q}); all.push({k:'hun',d:g.d}); all.sort((a,b)=>b.d-a.d);
    for(const o of all){ const z=o.d-g.d; if(z<-200&&o.k!=='tog') continue; ctx.globalAlpha=clamp((1600-z)/300,0,1)*clamp((z+200)/110,0,1); const al=ctx.globalAlpha; if(o.k==='hun'){ ctx.globalAlpha=1; this.hun(g); } else if(o.k==='boss'){ ctx.globalAlpha=1; this.bossD(g); } else if(o.k==='rec') this.rec(g,o,z,al); else if(o.k==='tog') this.tog(g,o,z); else if(o.k==='lav'||o.k==='høj') this.bue(g,o,z,al); else this.paint(g,o,z,al,0); }
    for(const i of items) if(i.d===undefined) drawItem(i,0); ctx.globalAlpha=1; if(g.str?.t>=.95) for(const l of g.str.lanes) for(let j=0;j<3;j++){ const p=pro(g,LN(l),0,60+j*230); bolt([p[0]+rnd(-40,40),0],p,7,20*p[2],8*p[2],'#ffb03a'); bolt([p[0]+rnd(-40,40),0],p,7,20*p[2],3*p[2],'#ffffff'); }
    if(g.dsh>0||g.ap>0) for(let i=0;i<22;i++){ const a=i*.7+time*3, r=90+(time*1100+i*53)%(VH*.7); disc(g.ap>0?'#ffe95a':'#d8f4ff',g.px+Math.cos(a)*r,g.py-40+Math.sin(a)*r,1.6,.6); } },
  rings(g){ const n0=Math.ceil((g.d-95)/NP)*NP; for(let i=2;i>=0;i--){ const d=n0+i*NP, z=d-g.d, l=g.ln; if(!solid(g,l,d)||z<-110) continue; const p=pro(g,LN(l),4,z), k=p[2], nu=Math.abs(z)<100; ctx.globalAlpha=(nu?1:.75-.22*i); ctx.drawImage(glow(nu?'#ffe95a':'#5fe8ff'),p[0]-85*k,p[1]-52*k,170*k,104*k); ctx.strokeStyle=nu?'#fff6b0':'#aef6ff'; ctx.lineWidth=Math.max(1,(nu?6:4)*k); ctx.beginPath(); ctx.ellipse(p[0],p[1],(nu?54:44)*k,(nu?19:15)*k,0,0,6.28); ctx.stroke(); } ctx.globalAlpha=1; },
  motes(g,c){ const m=touch?24:54; for(let i=0;i<m;i++){ const h=k=>{ const v=Math.sin(i*12.99+k*78.2)*43758.5; return v-Math.floor(v); }, z=(((i*37.7-g.d*1.1)%1500)+1500)%1500-110, a=h(1)*6.283, r=230+h(2)*520, q=[Math.cos(a)*r,60+Math.sin(a)*r*.8], p=pro(g,q[0],q[1],z), w=pro(g,q[0],q[1],z+16+g.sp*.05); ctx.globalAlpha=.6*clamp((1300-z)/900,0,1); ctx.strokeStyle=c; ctx.lineWidth=Math.max(.6,2.2*p[2]); ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(w[0],w[1]); ctx.stroke(); } ctx.globalAlpha=1; },
  tog(g,o,z){ const n=Math.ceil(o.len/38), w=[]; for(let i=n;i>=0;i--){ const q=z+i*38; if(q>1650||q<-190) continue; const p=pro(g,LN(o.ln),30,q), k=p[2], al=clamp((1650-q)/250,0,1)*clamp((q+190)/90,0,1), r=(i?26-9*i/n:34)*k; ctx.globalAlpha=al*.55; ctx.drawImage(glow(i?'#ff7a3a':'#ffd84a'),p[0]-r*2.3,p[1]-r*2.3,r*4.6,r*4.6); disc(i?'#ff8a2a':'#ffb83a',p[0],p[1],r,al); disc('#fff6d0',p[0],p[1],r*.55,al); if(i%2===0) light(p[0],p[1],90*k,'#ff9a3a',.9,.2); w.push([p[0]+rnd(-9,9)*k,p[1]+rnd(-16,16)*k,k]); if(!i&&q>0) for(let j=0;j<5;j++){ const a=j*1.26+Math.floor(time*16); ctx.globalAlpha=al; bolt(p,[p[0]+Math.cos(a)*62*k,p[1]+Math.sin(a)*46*k],4,8*k,2.4*k,j%2?'#fff':'#ffe95a'); } } ctx.globalAlpha=1; for(let i=1;i<w.length;i++) bolt(w[i-1],w[i],2,5*w[i][2],Math.max(.8,3*w[i][2]),'#ffffff'); },
  bue(g,o,z,al){ const hi=o.k==='høj', c=hi?'#ff6ad0':'#ffe95a', ys=hi?[62,92,122]:[16,34], a=[LN(0)-62,LN(2)+62]; for(const x of a){ const b=pro(g,x,-30,z), t=pro(g,x,hi?150:52,z); ctx.globalAlpha=al; ctx.lineCap='round'; for(const [w,q] of [[17,'#0a0c1c'],[11,'#4a5080'],[4,'#a8b4e8']]){ ctx.strokeStyle=q; ctx.lineWidth=w*b[2]; ctx.beginPath(); ctx.moveTo(b[0],b[1]); ctx.lineTo(t[0],t[1]); ctx.stroke(); } ctx.drawImage(glow(c),t[0]-50*b[2],t[1]-50*b[2],100*b[2],100*b[2]); disc(c,t[0],t[1],13*b[2],al); }
    for(const y of ys){ const p=pro(g,a[0],y,z), q=pro(g,a[1],y,z), k=p[2]; ctx.globalAlpha=al; bolt(p,q,12,7*k,Math.max(1.5,9*k),c); bolt(p,q,12,7*k,Math.max(.8,3.4*k),'#ffffff'); } const m=pro(g,0,hi?92:25,z); light(m[0],m[1],260*m[2],c,.9,.2); ctx.globalAlpha=1; },
  rec(g,o,z,al){ const s=o.s, i=o.i, p=pro(g,LN(i),58,z), k=p[2], b=pro(g,LN(i),-6,z), q=s.st===2&&i===g.ln, sw=s.fl&&s.flip===1?1+.25*Math.max(0,Math.sin(time*18))*(g.lp?1:0):1; ctx.globalAlpha=al; ctx.strokeStyle='#d8c8ff'; ctx.lineWidth=9*k; ctx.beginPath(); ctx.moveTo(b[0],b[1]); ctx.lineTo(p[0],p[1]+40*k); ctx.stroke(); sig(s.rec[i],p[0],p[1],42*k*sw,al*(q?.4:1),true); light(p[0],p[1],150*k,SIG[s.rec[i]].c,1,.2); },
  bossD(g){ const b=boss, p=pro(g,b.X,b.H,b.d-g.d), k=p[2]*2.8*(1+.04*Math.sin(b.t*9)); ctx.drawImage(glow('#ff8a1e'),p[0]-160*k,p[1]-150*k,320*k,300*k); for(let i=0;i<7;i++){ const a=i*.9+Math.floor(time*12)*.7; bolt([p[0]+Math.cos(a)*40*k,p[1]+Math.sin(a)*38*k],[p[0]+Math.cos(a)*84*k,p[1]+Math.sin(a)*74*k],5,7*k,2.2,i%2?'#ffe95a':'#ffffff'); } at0(b.flash>0&&time*20%2<.7&&bossArt.flash?bossArt.flash:bossArt,p[0],p[1],Math.sin(b.t*2.3)*.09,k); light(p[0],p[1],190*k,'#ffa04a',1,.2); for(const z of g.zap){ const w=z.n>.1; for(let j=w?3:1;j--;){ bolt([g.px,g.py-40],p,9,w?22:12,w?11:5,'#36c9e8'); bolt([g.px,g.py-40],p,9,w?22:12,w?4:2,'#ffffff'); } } },
  hun(g){ const Z=VH/440, gy=solid(g,g.ln,g.d)?0:-300; if(gy>-50){ const s=pro(g,g.x3,2,0), q=clamp(1-g.h/320,.35,1); ctx.globalAlpha=.45*q; ctx.fillStyle='#050818'; ctx.beginPath(); ctx.ellipse(s[0],s[1],26*q*Z,8*q*Z,0,0,6.28); ctx.fill(); ctx.globalAlpha=1; }
    const s=g.syn.find(s=>s.st<2&&g.d>s.d0-1100); if(s&&END()>=0){ const y=g.py-(118+5*Math.sin(time*5))*Z; sig(s.t,g.px,y,15*Z*(s.fl&&s.flip===2?1+.3*Math.max(0,Math.sin(time*20)):1)); }
    if(!H.b_skin||END()<0||P.inv>0&&P.dashT<=0&&time*16%2<1) return; const c=g.ap>0?'#ffe95a':'#5fe8ff';
    if(g.land){ for(let i=0;i<5;i++){ const a=rnd(-1,1); ctx.globalAlpha=.9; bolt([g.px+a*18*Z,g.py],[g.px+a*46*Z,g.py+rnd(2,20)*Z],3,5,1.8,i%2?'#ffffff':c); } } ctx.globalAlpha=g.ap>0?.9:.35+.5*g.mv; const gl=(g.ap>0?95:58)*Z; ctx.drawImage(glow(c),g.px-gl,g.py-38*Z-gl,gl*2,gl*2); ctx.globalAlpha=1; light(g.px,g.py-30*Z,(g.ap>0?260:150)*Z,c,1,.12);
    const im=g.duck>0?H.b_duk[0]:g.land?g.gr<.05?H.b_land[0]:H.b_skin[(time*9|0)%4]:g.glide?H.b_svaev[(time*10|0)%3]:g.vh>0?H.b_hop[(time*8|0)%2]:H.b_fald[(time*10|0)%3], sq=g.sq; ctx.save(); ctx.translate(g.px,g.py+3); ctx.rotate(clamp(g.vx*.0004,-.42,.42)); ctx.scale(1.4*Z*(1+sq),1.4*Z*(1-sq)); put(ctx,im,-im.ax,-im.ay); ctx.restore();
    if(P.recoil>.04) disc(CELLS[sel].c[1],g.px+24*Z,g.py-64*Z,6*Z,.85); if(P.shield) circle('#9fe0ff',g.px,g.py-44*Z,58*Z,2.5,.7); if(P.atp>0||P.adr>0) disc(P.atp>0?'#8fe89a':'#ff8a98',g.px,g.py-40*Z,50*Z,.16); },
  flat(g,zn){ const m=['#8fb0ff','#c890ff','#ff9a78'][zn.indexOf(Math.max(...zn))]; for(let z=1700-g.d%40;z>-140;z-=40) for(const l of [0,1,2]){ const d=g.d+z+20, nd=Math.abs(d-Math.round(d/NP)*NP); if(!solid(g,l,d)) continue; const q=nd<22, w=q?28:42, a=pro(g,LN(l)-w,-14,z+40), b=pro(g,LN(l)+w,-14,z+40), c=pro(g,LN(l)+w,-14,z), e=pro(g,LN(l)-w,-14,z); ctx.globalAlpha=clamp(1-z/1800,.15,1); shape(ctx,g.str?.lanes.includes(l)?'#ffd23a':q?'#8ff5ff':m,[a,b,c,e]); } ctx.globalAlpha=1; },
  // målerne: spændingen over cellemembranen fra -70 til +30 mV
  front(){ const g=SP.M.g; if(!boss) SP.bar(SP.M.p||0,this.cps); const x=14, y=touch&&!pad.on?56:50, w=100, v=g.ap>0?g.ap/3.6:g.mv; rr(ctx,'#0a0c1ccc',x-2,y-2,w+4,9,4); if(v>.02) rr(ctx,g.ap>0||v>.8?'#ffe95a':'#b88aff',x,y,w*v,5,2); text(g.ap>0?'+30 mV':`${Math.round(-70+100*g.mv)} mV`,x+w+6,y+6,10,g.ap>0?'#ffe95a':'#d8b8ff');
    const u=touch&&!pad.on?'HOP':label('u').toUpperCase(), n=touch&&!pad.on?'NED':pad.on?'PIND NED':label('d').toUpperCase(), s=g.syn.find(s=>s.st<2&&g.d>s.d0-1100), T=[[1500,2700,'SKIFT TRÅD'],[3500,4150,`${u}: HOP OVER STRØMMEN`],[4400,6600,`${u} PÅ DE LYSENDE KNUDER`],[10300,10980,`${n}: DUK DIG`],[16300,17500,'HOP FRA KNUDE TIL KNUDE'],[B0+150,B0+1500,'LAD OP PÅ KNUDERNE, OG GIV HAM STØD']].find(q=>g.d>q[0]&&g.d<q[1]); if(END()) return; if(s) text(`LAND PÅ RECEPTOREN TIL ${SIG[s.t].n}`,VW/2,VH*.2,15,SIG[s.t].c,'center',700); else if(T&&time*4%2<1.6) text(T[2],VW/2,VH*.24,16,'#ffd86a','center',700); }
};
SP.modes.nerve.test={solid,LN,pro};
}

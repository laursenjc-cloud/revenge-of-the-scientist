// Laver en ny udgave af spillet: game/ -> dist/, som programmet på computeren henter opdateringer fra.
// Brug: node udgiv.mjs   (tæller udgaven op med 1, men kun hvis noget er ændret)
import fs from 'fs'; import path from 'path'; import {createHash} from 'crypto'; import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)), game=path.join(here,'../game'), dist=path.join(here,'../dist'), font=path.join(here,'node_modules/@fontsource/pixelify-sans');
const SHELL=1; // hæv kun, hvis spillet kræver en nyere main.js, så gamle programmer ikke henter noget, de ikke kan køre
const out={}, once=(s,a,b)=>{ if(s.split(a).length!==2) throw Error('Fandt ikke præcis én: '+a); return s.replace(a,()=>b); };
for(const f of fs.readdirSync(game)) if(f!=='index.html') out[f]=fs.readFileSync(path.join(game,f));
let css=''; for(const w of [400,600,700]){ const n=`pixelify-sans-latin-${w}-normal.woff2`; out[n]=fs.readFileSync(path.join(font,'files',n)); css+=`@font-face{font-family:'Pixelify Sans';font-weight:${w};src:url(${n})}`; }
out['font-licens.txt']=fs.readFileSync(path.join(font,'LICENSE'));
const src=path.join(game,'index.html'), html=fs.readFileSync(src,'utf8'), NR=/const UDGAVE=\d+;/;
if(html.split(NR).length!==2) throw Error('Fandt ikke const UDGAVE');
const mf=path.join(dist,'udgave.json'), old=fs.existsSync(mf)?JSON.parse(fs.readFileSync(mf,'utf8')):{udgave:0,files:{}};
function render(n){                  // spillets side med nummer, indbygget skrifttype og knappen Luk spillet
  let s=html.replace(NR,`const UDGAVE=${n};`);
  s=s.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/,()=>`<style>${css}</style>`).replace(/<link[^>]*(gstatic|googleapis)[^>]*>\n?/g,'');
  if(!s.includes(css)||/googleapis|gstatic/.test(s)) throw Error('Skrifttypen blev ikke lagt ind');
  s=once(s,'<button id="full">Fuld skærm</button>','<button id="full">Fuld skærm</button><button id="quit" type="button">Luk spillet</button>');
  s=s.replace('  #full{',()=>"  #quit{font:600 clamp(13px,2.2vmin,30px) 'Pixelify Sans',monospace;margin-top:12px;padding:6px 18px;border:2px solid #8a3a4a;border-radius:6px;background:#2a1220;color:#ffd0d4;cursor:pointer} #quit:focus-visible{outline:3px solid #fff}\n  #full{");
  const i=s.lastIndexOf('</script>')+9;
  out['index.html']=Buffer.from(s.slice(0,i)+"\n<script>$('quit').addEventListener('click',e=>{ e.stopPropagation(); saveLab(); window.close(); });</script>"+s.slice(i));
  const files={}; for(const f of Object.keys(out).sort()) files[f]=createHash('sha256').update(out[f]).digest('hex'); return files;
}
if(JSON.stringify(old.files)===JSON.stringify(render(old.udgave))) console.log('Intet er ændret siden udgave '+old.udgave);
else {
  const n=old.udgave+1, files=render(n); fs.writeFileSync(src,html.replace(NR,`const UDGAVE=${n};`));
  fs.rmSync(dist,{recursive:true,force:true}); fs.mkdirSync(dist); for(const f in out) fs.writeFileSync(path.join(dist,f),out[f]); fs.writeFileSync(mf,JSON.stringify({udgave:n,shell:SHELL,files},null,1)+'\n'); console.log('Udgave '+n+' er klar i dist/');
}

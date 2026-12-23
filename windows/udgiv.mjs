// Laver en ny udgave af spillet: game/ -> dist/, som programmet på computeren henter opdateringer fra.
// Brug: node udgiv.mjs   (tæller udgaven op med 1, men kun hvis noget er ændret)
import fs from 'fs'; import path from 'path'; import {createHash} from 'crypto'; import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)), game=path.join(here,'../game'), dist=path.join(here,'../dist'), font=path.join(here,'node_modules/@fontsource/pixelify-sans');
const SHELL=1; // hæv kun, hvis spillet kræver en nyere main.js, så gamle programmer ikke henter noget, de ikke kan køre
const out={}, once=(s,a,b)=>{ if(s.split(a).length!==2) throw Error('Fandt ikke præcis én: '+a); return s.replace(a,()=>b); };
for(const f of fs.readdirSync(game)) if(f!=='index.html') out[f]=fs.readFileSync(path.join(game,f));
let css=''; for(const w of [400,600,700]){ const n=`pixelify-sans-latin-${w}-normal.woff2`; out[n]=fs.readFileSync(path.join(font,'files',n)); css+=`@font-face{font-family:'Pixelify Sans';font-weight:${w};src:url(${n})}`; }
out['font-licens.txt']=fs.readFileSync(path.join(font,'LICENSE'));
let s=fs.readFileSync(path.join(game,'index.html'),'utf8');
s=s.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/,()=>`<style>${css}</style>`).replace(/<link[^>]*(gstatic|googleapis)[^>]*>\n?/g,'');
if(!s.includes(css)||/googleapis|gstatic/.test(s)) throw Error('Skrifttypen blev ikke lagt ind');
s=once(s,'<button id="full">Fuld skærm</button>','<button id="full">Fuld skærm</button><button id="quit" type="button">Luk spillet</button>');
s=s.replace('  #full{',()=>"  #quit{font:600 clamp(13px,2.2vmin,30px) 'Pixelify Sans',monospace;margin-top:12px;padding:6px 18px;border:2px solid #8a3a4a;border-radius:6px;background:#2a1220;color:#ffd0d4;cursor:pointer} #quit:focus-visible{outline:3px solid #fff} #udg{position:absolute;right:12px;bottom:8px;font-size:13px;opacity:.6}\n  #full{");
const i=s.lastIndexOf('</script>')+9;
s=s.slice(0,i)+"\n<script>$('quit').addEventListener('click',e=>{ e.stopPropagation(); saveLab(); window.close(); }); { const u=document.createElement('div'); u.id='udg'; u.textContent='Udgave '+(new URLSearchParams(location.search).get('u')||''); $('menu').append(u); }</script>"+s.slice(i);
out['index.html']=Buffer.from(s);
const files={}; for(const f of Object.keys(out).sort()) files[f]=createHash('sha256').update(out[f]).digest('hex');
const mf=path.join(dist,'udgave.json'), old=fs.existsSync(mf)?JSON.parse(fs.readFileSync(mf,'utf8')):{udgave:0,files:{}};
if(JSON.stringify(old.files)===JSON.stringify(files)) console.log('Intet er ændret siden udgave '+old.udgave);
else { fs.rmSync(dist,{recursive:true,force:true}); fs.mkdirSync(dist); for(const f in out) fs.writeFileSync(path.join(dist,f),out[f]); fs.writeFileSync(mf,JSON.stringify({udgave:old.udgave+1,shell:SHELL,files},null,1)+'\n'); console.log('Udgave '+(old.udgave+1)+' er klar i dist/'); }

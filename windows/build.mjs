// Bygger programmet i ud/. Brug: node build.mjs   (kræver: npm ci && node node_modules/electron/install.js)
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; import * as R from 'resedit';
const here=path.dirname(fileURLToPath(import.meta.url)), NAME='Revenge of the Scientist', out=path.join(here,'../ud',NAME), dist=path.join(here,'../dist'), n=JSON.parse(fs.readFileSync(path.join(dist,'udgave.json'),'utf8')).udgave;
fs.rmSync(out,{recursive:true,force:true}); fs.cpSync(path.join(here,'node_modules/electron/dist'),out,{recursive:true,verbatimSymlinks:true});
for(const f of fs.readdirSync(out+'/locales')) if(!['en-US.pak','da.pak'].includes(f)) fs.rmSync(out+'/locales/'+f);
fs.rmSync(out+'/resources/default_app.asar',{force:true});
const app=out+'/resources/app'; fs.mkdirSync(app); fs.copyFileSync(here+'/main.js',app+'/main.js'); fs.cpSync(dist,app+'/game',{recursive:true});
fs.writeFileSync(app+'/package.json',JSON.stringify({name:'revenge-of-the-scientist',productName:NAME,version:`1.0.${n}`,main:'main.js',opdatering:'https://raw.githubusercontent.com/laursenjc-cloud/revenge-of-the-scientist/main/dist/'}));
fs.writeFileSync(out+'/LÆS MIG.txt',['REVENGE OF THE SCIENTIST','','1. Pak hele zip-filen ud (højreklik, "Udpak alle"). Start ikke spillet inde fra zip-filen.',`2. Dobbeltklik på "${NAME}.exe". Alle filerne i mappen skal blive sammen.`,'','Spillet virker uden internet. Med internet leder det efter en ny udgave, når det starter.','F11 skifter mellem fuld skærm og vindue.',''].join('\r\n'));
if(fs.existsSync(out+'/electron.exe')){
  const x=R.NtExecutable.from(fs.readFileSync(out+'/electron.exe'),{ignoreCert:true}), r=R.NtExecutableResource.from(x), png=fs.readFileSync(here+'/icon.png'), h=Buffer.alloc(22);
  h.writeUInt16LE(1,2); h.writeUInt16LE(1,4); h.writeUInt16LE(1,10); h.writeUInt16LE(32,12); h.writeUInt32LE(png.length,14); h.writeUInt32LE(22,18);
  const ico=R.Data.IconFile.from(Buffer.concat([h,png])); for(const g of R.Resource.IconGroupEntry.fromEntries(r.entries)) R.Resource.IconGroupEntry.replaceIconsForResource(r.entries,g.id,g.lang,ico.icons.map(i=>i.data));
  const v=R.Resource.VersionInfo.fromEntries(r.entries)[0], l=v.getAllLanguagesForStringValues()[0]; v.setStringValues(l,{ProductName:NAME,FileDescription:NAME,InternalName:NAME,OriginalFilename:NAME+'.exe',CompanyName:'',LegalCopyright:''}); v.setFileVersion(1,0,n,0,l); v.setProductVersion(1,0,n,0,l); v.outputToResourceEntries(r.entries);
  r.outputResource(x); fs.writeFileSync(`${out}/${NAME}.exe`,Buffer.from(x.generate())); fs.rmSync(out+'/electron.exe');
}
console.log('Bygget udgave '+n+' i '+path.relative(process.cwd(),out));

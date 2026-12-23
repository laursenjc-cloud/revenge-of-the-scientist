// Starter det byggede program og prøver: spil, gem, opdatering, ødelagt opdatering, uden net, luk.
const {_electron}=require('playwright-core'), fs=require('fs'), path=require('path'), os=require('os'), http=require('http'), {createHash}=require('crypto');
const win=process.platform==='win32', src=path.join(__dirname,'../ud/Revenge of the Scientist'), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rots-')), dir=path.join(tmp,'app'), user=path.join(tmp,'bruger'), srv=path.join(tmp,'net');
const ok=(c,t)=>{ console.log((c?'ok   ':'FEJL ')+t); if(!c) process.exitCode=1; };
(async()=>{
  fs.cpSync(src,dir,{recursive:true,verbatimSymlinks:true}); fs.cpSync(path.join(__dirname,'../dist'),srv,{recursive:true});
  const m=JSON.parse(fs.readFileSync(srv+'/udgave.json')), n=m.udgave, put=(k,extra)=>{ const b=Buffer.concat([fs.readFileSync(path.join(__dirname,'../dist/baner.js')),Buffer.from(extra)]); fs.writeFileSync(srv+'/baner.js',b); m.udgave=k; m.files['baner.js']=createHash('sha256').update(b).digest('hex'); fs.writeFileSync(srv+'/udgave.json',JSON.stringify(m)); };
  let on=true; const s=http.createServer((q,r)=>{ const f=path.join(srv,path.basename(q.url)); if(!on||!fs.existsSync(f)){ r.writeHead(404); return r.end(); } r.end(fs.readFileSync(f)); }); await new Promise(r=>s.listen(0,'127.0.0.1',r));
  const pj=dir+'/resources/app/package.json', j=JSON.parse(fs.readFileSync(pj)); j.opdatering=`http://127.0.0.1:${s.address().port}/`; fs.writeFileSync(pj,JSON.stringify(j));
  const run=async(name,fn)=>{ const a=await _electron.launch({executablePath:path.join(dir,win?'Revenge of the Scientist.exe':'electron'),args:['--user-data-dir='+user,...(win?[]:['--no-sandbox'])],timeout:40000}); const p=await a.firstWindow(), err=[]; p.on('pageerror',e=>err.push(e.message));
    for(let i=0;;i++){ try{ await p.waitForFunction(()=>window.SP&&P&&$('levels').children.length===7,null,{timeout:4000}); break; }catch(e){ if(i>8) throw e; } } await fn(p); ok(!err.length,name+': ingen fejl i spillet '+err.join()); const c=new Promise(r=>a.on('close',()=>r(true))); await p.evaluate(()=>setTimeout(()=>$('quit').click(),50)); ok(await Promise.race([c,new Promise(r=>setTimeout(()=>r(false),10000))]),name+': lukker'); };
  const ver=p=>p.evaluate(()=>$('udg').textContent);
  await run('første start',async p=>{ ok(await ver(p)==='Udgave '+n,await ver(p)); ok(await p.evaluate(()=>document.fonts.load("700 20px 'Pixelify Sans'").then(f=>f.length>0)),'skrifttypen følger med'); await p.click('#go'); await p.keyboard.down('d'); await p.waitForTimeout(1500); await p.keyboard.up('d'); const x=await p.evaluate(()=>[playing,P.x/24]); ok(x[0]&&x[1]>4,'løber til felt '+x[1].toFixed(1)); await p.keyboard.press('p'); await p.evaluate(()=>{ lab.dish=123; saveLab(); }); if(process.env.BILLEDE) await p.screenshot({path:process.env.BILLEDE}); });
  put(n+1,'\nwindow.NY=1;'); await run('ny udgave',async p=>{ ok(await ver(p)==='Udgave '+(n+1)&&await p.evaluate(()=>window.NY===1),'opdateret til '+await ver(p)); ok(await p.evaluate(()=>lab.dish)===123,'fremskridt bevaret'); });
  put(n+2,'\nwindow.NY=2;'); fs.appendFileSync(srv+'/baner.js','ødelagt'); await run('ødelagt udgave',async p=>ok(await ver(p)==='Udgave '+(n+1),'bliver på '+await ver(p)));
  on=false; await run('uden adgang',async p=>{ ok(await ver(p)==='Udgave '+(n+1),'bruger '+await ver(p)); ok(await p.evaluate(()=>lab.dish)===123,'fremskridt stadig bevaret'); });
  s.close(); process.exit();
})().catch(e=>{ console.error(e); process.exit(1); });

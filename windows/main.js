'use strict';
// Programmet: viser spillet i fuld skærm og henter selv nye udgaver. Uden internet bruges den nyeste, der allerede ligger på maskinen.
const {app,BrowserWindow,Menu,net}=require('electron'), path=require('path'), fs=require('fs'), {createHash}=require('crypto');
const SHELL=1, URL0=require('./package.json').opdatering, own=path.join(__dirname,'game');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
const sha=b=>createHash('sha256').update(b).digest('hex');
// et gyldigt manifest har kun almindelige filnavne, så en opdatering aldrig kan skrive uden for sin egen mappe
const valid=m=>m&&Number.isInteger(m.udgave)&&m.udgave>0&&m.files&&m.files['index.html']&&Object.entries(m.files).every(([f,h])=>/^[a-z0-9][a-z0-9.-]*$/i.test(f)&&/^[0-9a-f]{64}$/.test(h));
function read(dir){ try{ const m=JSON.parse(fs.readFileSync(path.join(dir,'udgave.json'),'utf8')); return valid(m)&&Object.entries(m.files).every(([f,h])=>sha(fs.readFileSync(path.join(dir,f)))===h)?m:null; }catch{ return null; } }
async function get(f,ms){ const r=await net.fetch(URL0+f,{signal:AbortSignal.timeout(ms),cache:'no-store'}); if(!r.ok) throw Error(f+' '+r.status); return Buffer.from(await r.arrayBuffer()); }
async function newest(splash){
  const root=path.join(app.getPath('userData'),'udgaver'); fs.mkdirSync(root,{recursive:true});
  let best={dir:own,n:read(own)?.udgave||0};
  for(const d of fs.readdirSync(root)){ const dir=path.join(root,d), m=/^\d+$/.test(d)?read(dir):null; if(m&&m.udgave>best.n) best={dir,n:m.udgave}; }
  try{
    const raw=await get('udgave.json',3500), m=JSON.parse(raw);
    if(valid(m)&&m.udgave>best.n&&(m.shell||1)<=SHELL){
      splash(); const tmp=path.join(root,'henter'); fs.rmSync(tmp,{recursive:true,force:true}); fs.mkdirSync(tmp);
      await Promise.all(Object.entries(m.files).map(async([f,h])=>{ let b=null; try{ b=fs.readFileSync(path.join(best.dir,f)); }catch{} if(!b||sha(b)!==h) b=await get(f,25000); if(sha(b)!==h) throw Error('forkert indhold: '+f); fs.writeFileSync(path.join(tmp,f),b); }));
      fs.writeFileSync(path.join(tmp,'udgave.json'),raw); const dir=path.join(root,String(m.udgave)); fs.rmSync(dir,{recursive:true,force:true}); fs.renameSync(tmp,dir); best={dir,n:m.udgave};
    }
  }catch(e){ console.log('Ingen opdatering:',e.message); }
  try{ for(const d of fs.readdirSync(root)) if(path.join(root,d)!==best.dir) fs.rmSync(path.join(root,d),{recursive:true,force:true}); }catch{}
  return best;
}
if(!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(async()=>{
  Menu.setApplicationMenu(null);
  const w=new BrowserWindow({width:1280,height:720,fullscreen:true,show:false,backgroundColor:'#05060c',title:'Revenge of the Scientist',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false}});
  app.on('second-instance',()=>{ if(w.isMinimized()) w.restore(); w.focus(); });
  w.webContents.setWindowOpenHandler(()=>({action:'deny'})); w.webContents.on('will-navigate',e=>e.preventDefault());
  w.webContents.on('before-input-event',(e,i)=>{ if(i.type==='keyDown'&&i.key==='F11'){ w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
  w.show();
  const v=await newest(()=>w.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent('<body style="margin:0;height:100vh;display:grid;place-items:center;background:#05060c;color:#8fe8ff;font:28px monospace">Henter ny udgave …</body>')).catch(()=>{}));
  if(!w.isDestroyed()) w.loadFile(path.join(v.dir,'index.html'),{query:{u:String(v.n)}});
});
app.on('window-all-closed',()=>app.quit());

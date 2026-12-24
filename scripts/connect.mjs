// Connects your Spotify. Run it yourself, now and about every six months: node scripts/connect.mjs
import http from 'http';import{fileURLToPath}from'url';import crypto from 'crypto';import{execFileSync,spawnSync,spawn}from'child_process';
import{ACCOUNTS,token,songs}from'./spotify.mjs';import{save}from'./cards.mjs';
const REPO='jahirxpikachuu/jahirxpikachuu',BACK='http://127.0.0.1:8888/callback',assets=new URL('../assets/',import.meta.url);
const stop=m=>{console.error('\n'+m);process.exit(1)};
// Reads one line. Hidden answers show a star per character, so you can see that the paste arrived.
const read=(q,hide)=>new Promise(r=>{const i=process.stdin;let v='';process.stdout.write(q);i.setRawMode?.(true);i.setEncoding('utf8');i.resume();
  const on=d=>{for(const c of d.replace(/\x1b\[[0-9;]*[~A-Za-z]/g,'')){
    if(c==='\x03'){i.setRawMode?.(false);console.log();process.exit(130)}
    if(c==='\r'||c==='\n'){i.off('data',on);i.setRawMode?.(false);i.pause();console.log();return r(v.trim())}
    if(c==='\x7f'){if(v){v=v.slice(0,-1);process.stdout.write('\b \b')}}else if(c>=' '){v+=c;process.stdout.write(hide?'*':c)}}};i.on('data',on)});
const ask=async(q,name,hide)=>{for(;;){const v=await read(q,hide);if(/^[0-9a-f]{32}$/i.test(v))return v;
  console.log(/[•●*·]/.test(v)?`   Those are the dots, not the real ${name}. On the Spotify page, click "View client secret" first. Then copy the letters and numbers.\n`:`   That is ${v.length} characters. A ${name} has exactly 32 letters and numbers. Try again.\n`)}};
if(spawnSync('gh',['auth','status'],{stdio:'ignore'}).status!==0)stop('GitHub is not signed in on this Mac. Run: gh auth login');
const id=await ask('1. Paste your Spotify Client ID, then press Enter: ','Client ID');
const secret=await ask('2. Paste your Client Secret, then press Enter (it shows as stars): ','Client Secret',true);
const state=crypto.randomBytes(16).toString('hex');
const code=await new Promise(done=>{
  const s=http.createServer((q,a)=>{const u=new URL(q.url,BACK);if(u.pathname!=='/callback'){a.writeHead(404).end();return}
    const good=u.searchParams.get('state')===state&&u.searchParams.get('code');a.writeHead(good?200:400,{'Content-Type':'text/html; charset=utf-8',Connection:'close'}).end(`<body style="font:20px system-ui;background:#17122e;color:#f5eee3;padding:60px">${good?'Connected. You can close this tab and go back to the terminal.':'That did not work. Go back to the terminal and run the command again.'}`);
    if(u.searchParams.get('state')!==state)return;s.close();good?done(good):stop('Spotify was not approved: '+(u.searchParams.get('error')||'no code'))});
  s.on('error',e=>stop(e.code==='EADDRINUSE'?'Port 8888 is busy. Close the other window running this command and try again.':e.message));
  s.listen(8888,'127.0.0.1',()=>{const url=ACCOUNTS+'/authorize?'+new URLSearchParams({response_type:'code',client_id:id,scope:'user-read-recently-played user-top-read',redirect_uri:BACK,state});console.log('\n3. Your browser is opening. Click Agree on the Spotify page.\n   If nothing opens, go to:\n   '+url);spawn('open',[url],{stdio:'ignore',detached:true}).unref()});
  setTimeout(()=>stop('No answer after 5 minutes. Run the command again.'),300000).unref()});
try{
  const t=await token(id,secret,{grant_type:'authorization_code',code,redirect_uri:BACK});
  const s=await songs(t.access_token);
  for(const[n,v]of Object.entries({SPOTIFY_CLIENT_ID:id,SPOTIFY_CLIENT_SECRET:secret,SPOTIFY_REFRESH_TOKEN:t.refresh_token}))execFileSync('gh',['secret','set',n,'-R',REPO],{input:v,stdio:['pipe','ignore','inherit']});
  save(fileURLToPath(assets),s);
  console.log(`\nDone. Spotify is connected and the keys are saved as GitHub secrets.\nLast played: ${s.last?`${s.last.name}, ${s.last.artist}`:'nothing yet'}\nTop this month: ${s.top.map(x=>x.name).join(' / ')||'nothing yet'}\n\nGo back to Claude and say: connected`);process.exit(0)
}catch(e){stop(e.code==='invalid_client'?'Spotify rejected the keys. Copy both again and rerun the command.':e.code===403?'Spotify refused access. Check that Premium is active on the account that owns the app.':e.message)}

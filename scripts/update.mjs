// Run by the scheduled job: node update.mjs <folder> <readme>. Old cards stay in place if anything fails.
import fs from 'fs';import crypto from 'crypto';import{token,songs}from'./spotify.mjs';import{save,link}from'./cards.mjs';
const[,,dir,readme]=process.argv,{SPOTIFY_CLIENT_ID:id,SPOTIFY_CLIENT_SECRET:secret,SPOTIFY_REFRESH_TOKEN:first}=process.env;
if(!id||!secret||!first){console.log('::error::Spotify keys are missing. Run scripts/connect.mjs.');process.exit(1)}
// Spotify may swap the refresh token for a new one. The new one is kept encrypted with the client secret.
const file=dir+'/token.enc',key=salt=>crypto.scryptSync(secret,salt,32);
const seal=t=>{const s=crypto.randomBytes(16),iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key(s),iv),d=Buffer.concat([c.update(t),c.final()]);return Buffer.concat([s,iv,c.getAuthTag(),d]).toString('base64')};
const open=()=>{try{const b=Buffer.from(fs.readFileSync(file,'utf8'),'base64'),d=crypto.createDecipheriv('aes-256-gcm',key(b.subarray(0,16)),b.subarray(16,28));d.setAuthTag(b.subarray(28,44));return Buffer.concat([d.update(b.subarray(44)),d.final()]).toString()}catch{return null}};
try{
  let t,used;for(used of[open(),first].filter(Boolean)){try{t=await token(id,secret,{grant_type:'refresh_token',refresh_token:used});break}catch(e){if(e.code!=='invalid_grant')throw e}}
  if(!t){console.log('::error::Spotify permission has expired. Run scripts/connect.mjs to reconnect.');process.exit(1)}
  const now=t.refresh_token||used;if(now===first)fs.rmSync(file,{force:true});else if(now!==open())fs.writeFileSync(file,seal(now));
  const s=await songs(t.access_token);
  const html=save(dir,s);if(html)link(readme,html);
  console.log(html?'Cards and links updated.':'::warning::Spotify sent no songs. Keeping the old cards.')
}catch(e){if(e.code==='invalid_client'){console.log('::error::Spotify rejected the app keys. Check them in the Spotify dashboard.');process.exit(1)}console.log('::warning::'+e.message+'. Keeping the old cards.')}

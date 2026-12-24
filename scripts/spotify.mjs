// Talks to Spotify: signs in with stored keys and reads the songs for the cards.
export const ACCOUNTS=process.env.SPOTIFY_ACCOUNTS||'https://accounts.spotify.com',API=process.env.SPOTIFY_API||'https://api.spotify.com';
export async function token(id,secret,body){
  const r=await fetch(ACCOUNTS+'/api/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(id+':'+secret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body),signal:AbortSignal.timeout(20000)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(`Spotify sign-in failed: ${j.error||r.status}`),{code:j.error||r.status});
  return j}
const song=t=>({name:t.name,artist:t.artists.map(a=>a.name).join(', ')});
export async function songs(access){
  const get=async p=>{const r=await fetch(API+p,{headers:{Authorization:'Bearer '+access},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Object.assign(new Error(`Spotify answered ${r.status} for ${p.split('?')[0]}`),{code:r.status});return r.json()};
  const [last,top]=await Promise.all([get('/v1/me/player/recently-played?limit=1'),get('/v1/me/top/tracks?time_range=short_term&limit=3')]);
  return{last:last.items[0]&&song(last.items[0].track),top:top.items.map(song)}}

import {writeFile} from 'node:fs/promises';
import {normalize} from './releases.mjs';
const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'mishmesh-web-flasher'};
if(process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
const items=[];
for(let page=1;page<=10;page++){
  const res=await fetch('https://api.github.com/repos/burakcan/MeshCore-mishmesh/releases?per_page=100&page='+page,{headers});
  if(!res.ok)throw Error('GitHub API '+res.status);
  const batch=await res.json();if(!Array.isArray(batch))throw Error('Invalid release response');
  items.push(...batch);if(batch.length<100)break;
}
const catalog=normalize(items);
if(!catalog.length||!catalog[0].files.some(f=>f.type==='flash'))throw Error('No stable firmware');
const proxyUrl=(process.env.FIRMWARE_PROXY_URL??'').trim();
if(proxyUrl){const u=new URL(proxyUrl);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Invalid proxy URL');}
await writeFile(new URL('../public/flasher/releases.json',import.meta.url),JSON.stringify(catalog,null,2)+'\n');
await writeFile(new URL('../public/flasher/runtime.json',import.meta.url),JSON.stringify({proxyUrl},null,2)+'\n');
console.log(catalog.map(r=>r.version+': '+r.files.length).join(', '));

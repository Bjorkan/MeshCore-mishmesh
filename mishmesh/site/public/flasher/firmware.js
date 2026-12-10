export async function verifyFirmware(blob,file){
  if(blob.size!==file.size) throw Error('Firmware size does not match the official release.');
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));
  const digest='sha256:'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  if(digest!==file.digest) throw Error('Firmware SHA-256 does not match the official release.');
  return blob;
}
export async function fetchFirmware(config,file){
  const urls=[file.url];
  if(config.proxyUrl) urls.unshift(config.proxyUrl.replace(/\/$/,'')+'/asset/'+encodeURIComponent(file.tag)+'/'+encodeURIComponent(file.name));
  for(const url of urls){
    let response,blob;
    try{response=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(30000)});if(!response.ok)continue;blob=await response.blob();}
    catch{continue;}
    return verifyFirmware(blob,file);
  }
  throw Error('Firmware download blocked or unavailable. Download the original ZIP, select it under Local ZIP, then try again. No firmware has been written.');
}

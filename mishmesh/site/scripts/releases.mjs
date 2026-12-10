export function normalize(releases) {
  const pattern=/^(WioTrackerL1|WioTrackerL1Eink|GAT562_30S_Mesh_Kit)_companion_radio_(ble|usb)_mishmesh_mm-(v\d+\.\d+\.\d+)_mc-(v\d+\.\d+\.\d+)-([a-f0-9]{7,40})\.(zip|uf2)$/;
  const stable=releases.filter(r=>!r.draft&&!r.prerelease&&/^mishmesh-v\d+\.\d+\.\d+$/.test(r.tag_name)).sort((a,b)=>{const av=a.tag_name.slice(10).split(".").map(Number),bv=b.tag_name.slice(10).split(".").map(Number);return bv[0]-av[0]||bv[1]-av[1]||bv[2]-av[2]}).slice(0,5);
  return stable.map(r=>({version:r.tag_name.slice("mishmesh-".length),tag:r.tag_name,notes:r.body||"",files:(r.assets||[]).flatMap(a=>{
    const m=pattern.exec(a.name);
    if(!m||m[3]!==r.tag_name.slice("mishmesh-".length)||a.browser_download_url!==`https://github.com/burakcan/MeshCore-mishmesh/releases/download/${r.tag_name}/${a.name}`||!/^sha256:[a-f0-9]{64}$/.test(a.digest||"")||!Number.isSafeInteger(a.size)||a.size<=0||a.size>10*1024*1024)return [];
    return [{name:a.name,url:a.browser_download_url,digest:a.digest,size:a.size,board:m[1],mode:m[2],type:m[6]==="zip"?"flash":"download"}];
  })}));
}

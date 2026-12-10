import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {normalize} from '../scripts/releases.mjs';
import {availableVersions} from '../public/flasher/catalog.js';
import {verifyFirmware} from '../public/flasher/firmware.js';
const releases=JSON.parse(await readFile(new URL('../public/flasher/releases.json',import.meta.url),'utf8'));
test('release catalog has at most five stable versions and correct board/mode pairs',()=>{
  assert.ok(releases.length&&releases.length<=5);
  for(const board of ['WioTrackerL1','WioTrackerL1Eink','GAT562_30S_Mesh_Kit'])for(const mode of ['ble','usb']){
    const choices=availableVersions(releases,board,mode);assert.ok(choices.length);
    for(const r of choices){assert.equal(r.zip.board,board);assert.equal(r.uf2.board,board);assert.equal(r.zip.mode,mode);assert.equal(r.uf2.mode,mode);assert.ok(r.zip.url.startsWith('https://github.com/burakcan/MeshCore-mishmesh/releases/download/'));}
  }
});
test('reject drafts, prereleases and foreign asset URLs',()=>{
  const r=releases[0],f=r.files[0],a={name:f.name,browser_download_url:f.url,digest:f.digest,size:f.size};
  const item={tag_name:r.tag,assets:[a,{...a,browser_download_url:'https://example.com/a.zip'}]};
  const result=normalize([item,{...item,draft:true},{...item,prerelease:true}]);assert.equal(result.length,1);assert.equal(result[0].files.length,1);
});
test('local and downloaded binaries require size and SHA-256 match',async()=>{
  const b=new Blob(['abc']),f={size:3,digest:'sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'};
  assert.equal(await verifyFirmware(b,f),b);
  await assert.rejects(verifyFirmware(b,{...f,size:4}));
  await assert.rejects(verifyFirmware(b,{...f,digest:'sha256:bad'}));
});

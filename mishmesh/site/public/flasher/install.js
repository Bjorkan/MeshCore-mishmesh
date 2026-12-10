import {availableVersions} from './catalog.js';
import {fetchFirmware,verifyFirmware} from './firmware.js';
const root=document.querySelector('#web-flasher');
const $=id=>root.querySelector('#flash-'+id);
const boardButtons=[...root.querySelectorAll('[data-board]')],modeButtons=[...root.querySelectorAll('[data-mode]')];
const version=$('version'),local=$('local'),start=$('start'),dfu=$('dfu'),progress=$('progress');
let board='WioTrackerL1',mode='ble',releases=[],runtime={},choices=[],busy=false;
const supported=Boolean(window.isSecureContext&&navigator.serial&&crypto.subtle);
const message=text=>{$('status').textContent=text;};
$('browser').textContent=supported?'Web Serial is available.':'Use desktop Chrome or Edge for direct USB flashing, or download a UF2.';
function selected(){return choices.find(r=>r.version===version.value);}
function controls(){
  for(const b of [...boardButtons,...modeButtons])b.disabled=busy;
  version.disabled=busy||!choices.length;local.disabled=busy||!selected();
  start.disabled=busy||!supported||!selected();dfu.disabled=busy||!supported;
}
function choose(buttons,key,value){
  for(const b of buttons){const on=b.dataset[key]===value;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));}
}
function display(){
  const r=selected();local.value='';progress.value=0;
  $('base').textContent=r?'MeshCore base: '+(r.zip.name.match(/_mc-(v[\d.]+)-/)?.[1]??'Unknown'):'';
  $('notes').hidden=!r?.notes;$('changelog').textContent=r?.notes??'';
  $('release').href=r?'https://github.com/burakcan/MeshCore-mishmesh/releases/tag/'+r.tag:'https://github.com/burakcan/MeshCore-mishmesh/releases';
  for(const [id,file] of [['zip',r?.zip],['uf2',r?.uf2]]){const link=$(id);link.href=file?.url??'https://github.com/burakcan/MeshCore-mishmesh/releases';}
  message(r?'Ready. '+(!runtime.proxyUrl?'If direct download is blocked, use Local ZIP.':'Choose the bootloader port to flash.'):'No matching release available.');controls();
}
function update(){
  const previous=version.value;choices=availableVersions(releases,board,mode);
  version.replaceChildren(...choices.map(r=>new Option(r.version,r.version)));
  if(choices.some(r=>r.version===previous))version.value=previous;
  display();
}
boardButtons.forEach(b=>b.addEventListener('click',()=>{if(busy)return;board=b.dataset.board;choose(boardButtons,'board',board);update();}));
modeButtons.forEach(b=>b.addEventListener('click',()=>{if(busy)return;mode=b.dataset.mode;choose(modeButtons,'mode',mode);update();}));
version.addEventListener('change',display);
local.addEventListener('change',()=>message(local.files[0]?'Local ZIP selected. It will be verified before flashing.':'No local ZIP selected.'));
async function run(fn){
  if(busy)return;busy=true;controls();
  const prevent=e=>{e.preventDefault();e.returnValue='';};
  window.addEventListener('beforeunload',prevent);
  try{await fn();}catch(e){message('Error: '+(e?.message??String(e)));}finally{busy=false;controls();window.removeEventListener('beforeunload',prevent);}
}
dfu.addEventListener('click',()=>run(async()=>{
  const port=await navigator.serial.requestPort();
  const {Dfu}=await import('./dfu.js');
  message('Entering DFU mode...');await Dfu.forceDfuMode(port);
  message('Choose the newly enumerated bootloader serial port when flashing.');
}));
start.addEventListener('click',()=>{
  const r=selected(),file=local.files[0];if(!r||!supported||busy)return;
  run(async()=>{
    // requestPort must be called within the click's user activation.
    const port=await navigator.serial.requestPort();
    message('Downloading and verifying official firmware...');progress.value=0;
    const blob=file?await verifyFirmware(file,r.zip):await fetchFirmware(runtime,r.zip);
    const {Dfu}=await import('./dfu.js');
    message('Flashing '+r.version+' — do not disconnect.');
    const device=new Dfu(port);
    await device.dfuUpdate(blob,p=>{progress.value=Math.min(99,Math.max(0,p));});
    progress.value=100;message('Flash complete. The board should reboot.');
  });
});
async function json(name){const res=await fetch(new URL(name,import.meta.url));if(!res.ok)throw Error('HTTP '+res.status);return res.json();}
try{[releases,runtime]=await Promise.all([json('releases.json'),json('runtime.json')]);update();}
catch(e){message('Could not load release catalog. Use the UF2 instructions or reload.');controls();}

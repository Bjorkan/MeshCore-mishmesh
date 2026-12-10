import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
await mkdir('screenshots',{recursive:true});
try{
  for(const viewport of [{width:1280,height:900},{width:375,height:812}]){
    const page=await browser.newPage({viewport});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:4173/MeshCore-mishmesh/');
    await page.locator('#flash-version').waitFor();
    await page.waitForFunction(()=>!document.querySelector('#flash-version').disabled);
    await page.evaluate(()=>document.fonts.ready);
    assert.ok(await page.locator('#web-flasher').isVisible());
    assert.ok(await page.locator('#flash-version option').count()<=5);
    for(const theme of ['dark','light']){
      await page.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
      const styles=await page.evaluate(()=>{
        const original=document.querySelector('#apps .item'),item=document.querySelector('#web-flasher .item'),oldBtn=document.querySelector('.hero .btn'),btn=document.querySelector('#flash-start');
        const a=getComputedStyle(original),b=getComputedStyle(item),c=getComputedStyle(oldBtn),d=getComputedStyle(btn);
        return {font:a.fontFamily===b.fontFamily&&c.fontFamily===d.fontFamily,border:c.borderTopWidth===d.borderTopWidth,radius:c.borderRadius===d.borderRadius,overflow:document.documentElement.scrollWidth>innerWidth,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll("body *")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1;}).slice(0,20).map(e=>({tag:e.tagName,id:e.id,class:e.className.toString(),right:e.getBoundingClientRect().right}))};
      });
      await page.locator('#install').screenshot({path:'screenshots/install-'+viewport.width+'-'+theme+'.png',animations:'disabled'});
      console.log('Layout',viewport.width,theme,JSON.stringify(styles));
      assert.ok(styles.font&&styles.border&&styles.radius);assert.equal(styles.overflow,false,JSON.stringify(styles.offenders));
    }
    await page.locator('[data-board="GAT562_30S_Mesh_Kit"]').click();
    await page.locator('[data-mode="usb"]').click();
    assert.match(await page.locator('#flash-zip').getAttribute('href'),/GAT562_30S_Mesh_Kit_companion_radio_usb/);
    await page.locator('[data-tab="uf2"]').click();assert.ok(await page.locator('[data-panel="uf2"]').isVisible());
    await page.locator('[data-tab="src"]').click();assert.ok(await page.locator('[data-panel="src"]').isVisible());
    await page.locator('[data-tab="web"]').click();assert.ok(await page.locator('#web-flasher').isVisible());
    assert.deepEqual(errors,[]);await page.close();
  }
}finally{await browser.close();}

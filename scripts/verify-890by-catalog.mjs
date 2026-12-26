import {chromium, expect} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try {
  const context=await browser.newContext();
  const page=await context.newPage();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  for(const path of ['/tools','/tools/','/tools/?catalog-check=1']) {
    const response=await page.goto('https://890.by'+path);
    assert.equal(response.status(),200);
    await page.waitForLoadState('networkidle');
    const grid=page.locator('astro-island[component-url*="FilteredToolsList"] > div.grid');
    const card=grid.locator('.card-interactive').filter({hasText:'1pwd — одноразовая передача паролей'});
    await expect(card).toHaveCount(1);
    await expect(card).toBeVisible();
    assert.equal(await card.locator('a[href="/tools/1pwd/"]').count(),1);
    await page.getByRole('button',{name:'безопасность',exact:true}).click();
    await expect(card).toBeVisible();
    await page.getByRole('button',{name:'Все',exact:true}).click();
    await page.getByRole('button',{name:'backup',exact:true}).click();
    await expect(card).toHaveCount(0);
    await page.getByRole('button',{name:'Все',exact:true}).click();
    await expect(card).toHaveCount(1);
    console.log(JSON.stringify({path,status:response.status(),nativeCard:true,filters:true}));
  }
  assert.deepEqual(errors,[]);
  await page.screenshot({path:'reports/catalog-fixed.png',fullPage:true});
  const noJs=await browser.newContext({javaScriptEnabled:false});
  const staticPage=await noJs.newPage();await staticPage.goto('https://890.by/tools/');
  assert.ok(await staticPage.locator('.grid a[href="/tools/1pwd/"]').isVisible());
  console.log('Card is also visible without JavaScript.');
} finally {await browser.close();}

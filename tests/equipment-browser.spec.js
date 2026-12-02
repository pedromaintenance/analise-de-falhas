import {test,expect} from '@playwright/test';
import {row} from './fixture.js';
test('sprites locais na frota importada, sem requisição de dados externos',async({page},testInfo)=>{
 const requests=[];page.on('request',r=>requests.push(r.url()));await page.goto('/');await expect(page.locator('body')).toHaveAttribute('data-pm-libraries','ready');
 await page.locator('#file').setInputFiles({name:'equipment.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([row,{...row,assetSerialNumber:'SYNTHETIC-DRILL',assetModel:'MD6250',assetName:'DEMO-DRILL'}]))});
 await expect(page.locator('#source')).toContainText('2 agrupamentos válidos');
 await page.locator(testInfo.project.name==='mobile'?'[data-mobile-tab="fleet"]':'#nav [data-tab="fleet"]').click();
 const card=page.locator('#fleetgrid .asset').filter({hasText:row.assetName});const img=card.locator('img');await expect(img).toBeVisible();await expect.poll(()=>img.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);await expect(img).toHaveAttribute('src','./equipment/cat777e_v3.webp');
 await expect(page.locator('#fleetgrid .asset').filter({hasText:'DEMO-DRILL'}).locator('img')).toHaveCount(0);
 expect(requests.filter(u=>/^https?:/.test(u)&&!u.startsWith('http://127.0.0.1:4173/'))).toEqual([]);
});

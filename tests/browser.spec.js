import {test,expect} from '@playwright/test';
import {utils,write} from 'xlsx';
import {row,headers,csv,xml} from './fixture.js';
function files(){const w=utils.book_new();utils.book_append_sheet(w,utils.aoa_to_sheet([headers,headers.map(k=>row[k])]),'Test');return [['csv',Buffer.from(csv())],['json',Buffer.from(JSON.stringify([row]))],['xml',Buffer.from(xml())],['xlsx',Buffer.from(write(w,{type:'buffer',bookType:'xlsx'}))]];}
test('quatro formatos, anonimização e navegação',async({page},testInfo)=>{
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url());});
 await page.goto('/');await expect(page.locator('body')).toHaveAttribute('data-pm-libraries','ready');await expect(page.locator('body')).toHaveAttribute('data-pm-visuals','ready');await expect(page.locator('#pm-chart-trend canvas').first()).toBeVisible();
 for(const [ext,buffer] of files()){
  await page.locator('#file').setInputFiles({name:'synthetic.'+ext,mimeType:'application/octet-stream',buffer});await expect(page.locator('#file')).toHaveValue('');await expect(page.locator('#source')).toContainText('1 agrupamentos válidos');
  await expect(page.locator('#kpis')).toContainText('Contador alto');
  expect(await page.content()).not.toContain(row.assetSerialNumber);expect(await page.content()).not.toContain(row.assetName);expect(await page.content()).not.toContain(row.locationAddress);
  await expect(page.locator('#rows')).toContainText('ZZ123***');
 }
 const mobile=testInfo.project.name==='mobile';await expect(page.locator('#severity option[value="Média"]')).toHaveCount(1);await page.locator('#severity').selectOption('Média',{force:true}).catch(async()=>{await page.locator('#pmFiltersPanel').evaluate(e=>e.open=true);await page.locator('#severity').selectOption('Média')});await expect(page.locator('#rows')).toContainText('ZZ123***');await page.locator('#severity').selectOption('',{force:true});await page.locator(mobile?'[data-mobile-tab="triage"]':'#nav [data-tab="triage"]').click();await expect(page.locator('#triage')).toBeVisible();if(!mobile){await expect(page.locator('#pm-grid-triage .tabulator-row').first()).toBeVisible();await expect(page.locator('#pm-grid-triage')).toContainText('PM-001')}else{await expect(page.locator('#groups')).toBeVisible()}await page.locator(mobile?'[data-mobile-tab="dossier"]':'#nav [data-tab="dossier"]').click();await expect(page.locator('#dossier')).toBeVisible();
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

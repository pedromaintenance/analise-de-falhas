import {test,expect} from '@playwright/test';
import {row} from './fixture.js';
test('histórico opt-in, reabertura, revisão e exclusão',async({page},testInfo)=>{
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
 const dbName='pm-fault-intelligence-investigations-v1';
 async function openHistory(){if(testInfo.project.name==='mobile'){await page.locator('[data-mobile-tab="more"]').click();await page.locator('[data-mobile-tab="history"]').click()}else await page.locator('#nav [data-tab="history"]').click()}
 async function enable(){await expect(page.locator('#pmHistoryWorkspace')).toBeHidden();await page.locator('#pmHistoryConsent').check();await page.locator('#pmHistoryEnable').click();await expect(page.locator('#pmHistoryWorkspace')).toBeVisible()}
 await page.goto('/');await expect(page.locator('body')).toHaveAttribute('data-pm-history','ready');
 expect(await page.evaluate(async name=>(await indexedDB.databases()).some(d=>d.name===name),dbName)).toBe(false);
 await page.locator('#file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([row]))});
 await expect(page.locator('#source')).toContainText('1 agrupamentos válidos');
 await page.locator(testInfo.project.name==='mobile'?'[data-mobile-tab="dossier"]':'#nav [data-tab="dossier"]').click();
 await page.locator('#pmHistoryCapture').click();await expect(page.locator('#history')).toBeVisible();
 expect(await page.evaluate(async name=>(await indexedDB.databases()).some(d=>d.name===name),dbName)).toBe(false);
 await enable();await expect(page.locator('#pmHistoryContext')).toContainText(row.assetSerialNumber);
 await expect(page.locator('#pmHistoryContext')).toContainText(row.assetName);
 await page.locator('#pmHistoryTitle').fill('Investigação sintética de teste');
 await page.locator('#pmHistoryHypothesis').fill('Verificar condição');
 await page.locator('#pmHistorySave').click();await expect(page.locator('#pmHistoryCount')).toHaveText('1 de 1 investigações');
 await page.reload();await expect(page.locator('body')).toHaveAttribute('data-pm-history','ready');await openHistory();await enable();
 await expect(page.locator('#pmHistoryList')).toContainText('Investigação sintética de teste');
 await page.locator('#pmHistoryList').getByRole('button',{name:'Abrir',exact:true}).click();
 await expect(page.locator('#pmHistoryHypothesis')).toHaveValue('Verificar condição');
 await expect(page.locator('#pmHistoryContext')).toContainText(row.assetSerialNumber);
 await page.locator('#pmHistoryCaseStatus').selectOption('Encaminhada');await page.locator('#pmHistorySave').click();
 await expect(page.locator('#pmHistoryList')).toContainText('Encaminhada');
 const records=await page.evaluate(async name=>{const d=await new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});try{return await new Promise((resolve,reject)=>{const q=d.transaction('cases').objectStore('cases').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}finally{d.close()}},dbName);
 expect(records[0].revision).toBe(2);expect(records[0].snapshot.serial).toBe(row.assetSerialNumber);expect(JSON.stringify(records)).not.toContain(row.locationAddress);
 page.once('dialog',d=>d.accept());await page.locator('#pmHistoryClear').click();await expect(page.locator('#pmHistoryCount')).toHaveText('0 de 0 investigações');
 await page.locator('#pmHistoryDisable').click();await expect(page.locator('#pmHistoryWorkspace')).toBeHidden();
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

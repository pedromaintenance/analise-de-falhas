import {test,expect} from '@playwright/test';
import {row} from './fixture.js';
test('busca local e rede de associações sem cruzar ativos',async({page},testInfo)=>{
 const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
 await page.goto('/');await expect(page.locator('body')).toHaveAttribute('data-pm-knowledge','ready');
 const base={...row,faultCodeKeyDescription:'Pressão baixa do acumulador'};
 const next={...base,faultCodeKeyEid:'285',sourceName:'ECM TESTE B',faultCodeKeyDescription:'Pressão hidráulica',startTime:new Date(Date.parse(row.startTime)+60000).toISOString()};
 const other={...base,assetSerialNumber:'SYNTHETIC-OTHER',faultCodeKeyEid:'286',faultCodeKeyDescription:'Teste isolado'};
 await page.locator('#file').setInputFiles({name:'knowledge.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([base,next,other]))});
 await expect(page.locator('#source')).toContainText('3 agrupamentos válidos');
 async function open(section){if(testInfo.project.name==='mobile'){await page.locator('[data-mobile-tab="more"]').click();await page.locator('[data-mobile-tab="'+section+'"]').click()}else await page.locator('#nav [data-tab="'+section+'"]').click()}
 await open('glossary');await page.locator('#gSearch').fill('acumuladr');await expect(page.locator('#gRows')).toContainText('EID 284');
 await page.locator('#gSearch').fill('EID 287');await expect(page.locator('#gInfo')).toContainText('0 associações');
 await page.locator('#gSearch').fill('EID 285');await expect(page.locator('#gRows')).toContainText('EID 285');await expect(page.locator('#gRows')).not.toContainText('EID 284');
 await open('correlation');await page.locator('#pmCorrRun').click();
 await expect(page.locator('#pmGraphInfo')).toContainText('1 de 1 ligações');await expect(page.locator('#pmGraphCanvas canvas').first()).toBeVisible();
 await expect(page.locator('#pmCorrRows')).toContainText('EID 284');await expect(page.locator('#pmCorrRows')).not.toContainText('EID 286');
 await page.locator('#pmPairMin').selectOption('2');await expect(page.locator('#pmGraphInfo')).toContainText('Execute a análise');
 expect(await page.content()).not.toContain(row.locationAddress);expect(errors).toEqual([]);expect(external).toEqual([]);
});

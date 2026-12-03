import {test,expect} from '@playwright/test';
import {row} from './fixture.js';
test('comparativo por TAG e descrição',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('body')).toHaveAttribute('data-pm-matrix','ready');
 const a={...row,assetName:'TEST-TAG-A',faultCodeKeyDescription:'Falha A'},b={...a,startTime:new Date(Date.parse(a.startTime)+60000).toISOString()},c={...a,assetSerialNumber:'TEST-SERIAL-B',assetName:'TEST-TAG-B',faultCodeKeyDescription:'Falha B',faultCodeKeyEid:'285'};
 await page.locator('#file').setInputFiles({name:'matrix.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([a,b,c]))});
 await expect(page.locator('#source')).toContainText('3 agrupamentos válidos');
 if(testInfo.project.name==='mobile'){await page.locator('[data-mobile-tab="more"]').click();await page.locator('[data-mobile-tab="matrix"]').click()}else await page.locator('#nav [data-tab="matrix"]').click();
 await expect(page.locator('#matrix')).toBeVisible();await expect(page.locator('#cmpChart svg')).toBeVisible();
 await page.locator('#cmpPresence').click();await expect(page.locator('#cmpMetric')).toHaveValue('presence');await expect(page.locator('#cmpChart .cmp-bar')).toHaveCount(2);
 await page.locator('#cmpStyle').selectOption('table');await expect(page.locator('#cmpTable')).toBeVisible();await expect(page.locator('#cmpTable tbody tr').first()).toContainText('TEST-TAG-A');
 await page.locator('#cmpFault').click();await expect(page.locator('#cmpMetric')).toHaveValue('assets');await expect(page.locator('#cmpSeries')).toHaveValue('all');await expect(page.locator('#cmpChart .cmp-bar')).toHaveCount(2);await page.locator('#cmpStack').click();await expect(page.locator('#cmpKpis')).toContainText('Agrupamentos elegíveis');
 await page.locator('#cmpPicker summary').click();await page.locator('#cmpNone').click();await expect(page.locator('#cmpChart')).toContainText('Sem dados');
 await page.locator('#cmpOptions label').filter({hasText:'Falha A'}).locator('input').check();await expect(page.locator('#cmpChart .cmp-bar')).toHaveCount(1);expect(errors).toEqual([]);
});

test('perfis opt-in, seleção em lote e cobertura',async({page},testInfo)=>{
 await page.goto('/');await expect(page.locator('body')).toHaveAttribute('data-pm-matrix','ready');
 const a={...row,assetName:'PROFILE-TAG-A',faultCodeKeyDescription:'Pressão teste'},b={...row,assetSerialNumber:'PROFILE-SERIAL-B',assetName:'PROFILE-TAG-B',faultCodeKeyDescription:'Nível teste',faultCodeKeyEid:'285'};
 await page.locator('#file').setInputFiles({name:'profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([a,b]))});await expect(page.locator('#source')).toContainText('2 agrupamentos válidos');
 if(testInfo.project.name==='mobile'){await page.locator('[data-mobile-tab="more"]').click();await page.locator('[data-mobile-tab="matrix"]').click()}else await page.locator('#nav [data-tab="matrix"]').click();
 await page.locator('#cmpStack').click();await expect(page.locator('#cmpCoverage')).toContainText('100%');await page.locator('#cmpPicker summary').click();await page.locator('#cmpNone').click();await page.locator('#cmpSearch').fill('Pressao');await page.locator('#cmpAddMatches').click();await expect(page.locator('#cmpChart .cmp-bar')).toHaveCount(1);
 await page.locator('#cmpProfiles summary').click();await page.locator('#cmpProfileName').fill('Perfil teste');await page.locator('#cmpSaveSeries').check();await page.locator('#cmpSaveProfile').click();await expect(page.locator('#cmpProfileStatus')).toContainText('Perfil salvo');
 const raw=await page.evaluate(()=>localStorage.getItem('pm-fault-intelligence-comparative-profiles-v1'));expect(raw).not.toContain('PROFILE-TAG');expect(raw).not.toContain('PROFILE-SERIAL');expect(raw).not.toContain(row.assetSerialNumber);
 await page.locator('#cmpFault').click();await page.locator('#cmpLoadProfile').click();await expect(page.locator('#cmpSeries')).toHaveValue('desc');await expect(page.locator('#cmpChart .cmp-bar')).toHaveCount(1);
 page.once('dialog',d=>d.accept());await page.locator('#cmpDeleteProfile').click();await expect(page.locator('#cmpProfileStatus')).toContainText('Perfil excluído');
});

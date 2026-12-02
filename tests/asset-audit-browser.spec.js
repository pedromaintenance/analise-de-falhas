import {test,expect} from '@playwright/test';
test('auditoria distingue arte, variante, pendência e escopo local',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/assets-audit/');
 await expect(page.locator('[data-model="777E"]')).toHaveAttribute('data-status','exact');
 await expect(page.locator('[data-model="777-05"]')).toHaveAttribute('data-status','family');
 await expect(page.locator('[data-model="MD6250"]')).toHaveAttribute('data-status','missing');
 await page.locator('#status').selectOption('missing');await expect(page.locator('[data-model="777E"]')).toHaveCount(0);
 await page.locator('details').first().locator('summary').click();await page.locator('#models').fill('777E\nNEW-MODEL');await page.locator('#apply').click();
 await expect(page.locator('#cards article')).toHaveCount(2);await expect(page.locator('[data-model="NEW-MODEL"]')).toHaveAttribute('data-status','missing');expect(errors).toEqual([]);
});

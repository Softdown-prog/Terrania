import {test,expect} from '@playwright/test';
test('catalog loads on desktop and Android with the old API unavailable',async({page})=>{
 const apiRequests:string[]=[];
 await page.route('**/market/catalog',route=>{apiRequests.push(route.request().url());return route.abort();});
 await page.route('https://api-rpg.analysepro.com/**',route=>{apiRequests.push(route.request().url());return route.abort();});
 await page.goto('/mercado/');
 await expect(page.getByRole('heading',{name:'Catálogo de itens'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Gel de slime'})).toBeVisible();
 await expect(page.locator('.catalog-grid li').first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(apiRequests).toEqual([]);
});

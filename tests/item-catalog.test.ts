import test from 'node:test';import assert from 'node:assert/strict';
import {soloCatalog,catalogItems} from '../src/net/itemCatalog.ts';
test('solo catalog presents the real public items without trading or internal attributes',()=>{
 const items=soloCatalog();
 assert.ok(items.length>10);
 assert.ok(items.some(i=>i.id==='gel'));
 assert.ok(items.some(i=>i.rarity==='rare'));
 assert.ok(items.every(i=>!i.tradeEnabled && !('attributes' in i)));
});
test('catalog items must be real validated data, never a fallback or duplicated inventory',()=>{
 const item={id:'gel',name:'Gel de slime',category:'material',rarity:'common',maxStack:99,tradeEnabled:false};
 assert.equal(catalogItems({items:[item]}).length,1);assert.throws(()=>catalogItems({items:[item,item]}));
 assert.throws(()=>catalogItems({items:[{...item,maxStack:-1}]}));assert.throws(()=>catalogItems({ok:true}));
});

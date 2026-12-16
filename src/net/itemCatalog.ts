import {gameCatalog} from './gameCatalog.ts';

export interface CatalogItem { id:string;name:string;category:string;rarity:string;maxStack:number;tradeEnabled:boolean; }
export function catalogItems(value:unknown):CatalogItem[] {
 if(!value||typeof value!=='object'||!('items' in value)||!Array.isArray(value.items)||value.items.length>200)throw Error('Invalid catalogue');
 const seen=new Set<string>();
 return value.items.map((item:unknown)=>{
  if(!item||typeof item!=='object')throw Error('Invalid item');
  const i=item as Record<string,unknown>;
  if(typeof i['id']!=='string'||!/^[a-z][a-z0-9-]{0,63}$/.test(i['id'])||seen.has(i['id'])||
   typeof i['name']!=='string'||i['name'].length<1||i['name'].length>80||
   typeof i['category']!=='string'||!['material','consumable','food','weapon','equipment','collectible'].includes(i['category'])||
   typeof i['rarity']!=='string'||!['common','rare'].includes(i['rarity'])||
   typeof i['maxStack']!=='number'||!Number.isInteger(i['maxStack'])||i['maxStack']<1||i['maxStack']>999||
   typeof i['tradeEnabled']!=='boolean')throw Error('Invalid item');
  seen.add(i['id']);return {id:i['id'],name:i['name'],category:i['category'],rarity:i['rarity'],maxStack:i['maxStack'],tradeEnabled:i['tradeEnabled']};
 });
}

/** Read-only encyclopedia of public game definitions, bundled with this release. */
export function soloCatalog():CatalogItem[] {
 return catalogItems({items:gameCatalog()
  .map(({id,name,category,rarity,maxStack})=>({id,name,category,rarity,maxStack,tradeEnabled:false}))
  .sort((a,b)=>a.category.localeCompare(b.category)||a.id.localeCompare(b.id))});
}

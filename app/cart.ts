export const sizes = ['XS','S','M','L','XL'] as const;
export type Size = typeof sizes[number];
export type CartLine = { productId:string; size:Size; quantity:number };
export const CART_STORAGE_KEY='samiz-runway-demo-bag-v1';
export const lineKey=(line:Pick<CartLine,'productId'|'size'>)=>`${line.productId}:${line.size}`;
export function addItem(lines:CartLine[],productId:string,size:Size):CartLine[]{
 const existing=lines.find(l=>l.productId===productId&&l.size===size);
 return existing?lines.map(l=>l===existing?{...l,quantity:Math.min(99,l.quantity+1)}:l):[...lines,{productId,size,quantity:1}];
}
export function setQuantity(lines:CartLine[],key:string,quantity:number):CartLine[]{
 if(!Number.isFinite(quantity))return lines;
 const count=Math.min(99,Math.max(0,Math.trunc(quantity)));
 return count===0?lines.filter(l=>lineKey(l)!==key):lines.map(l=>lineKey(l)===key?{...l,quantity:count}:l);
}
export function parseCart(raw:string|null,allowedIds:readonly string[]):CartLine[]{
 if(!raw)return [];
 try{
  const data:unknown=JSON.parse(raw);
  if(!data||typeof data!=='object'||!('version' in data)||data.version!==1||!('lines' in data)||!Array.isArray(data.lines))return [];
  const result:CartLine[]=[];
  for(const line of data.lines.slice(0,100)){
   if(!line||typeof line!=='object'||typeof line.productId!=='string'||!allowedIds.includes(line.productId)||!sizes.includes(line.size)||!Number.isInteger(line.quantity)||line.quantity<=0)continue;
   const existing=result.find(l=>l.productId===line.productId&&l.size===line.size);
   const quantity=Math.min(99,line.quantity);
   if(existing)existing.quantity=Math.min(99,existing.quantity+quantity);
   else result.push({productId:line.productId,size:line.size,quantity});
  }
  return result;
 }catch{return []}
}

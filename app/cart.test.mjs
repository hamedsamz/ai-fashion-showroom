import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addItem,setQuantity,parseCart,lineKey} from './cart.ts';
const allowed=['4641','4632'];
test('repeat additions merge by garment and size, independent of model presentation',()=>{
 let cart=addItem([],'4641','M');cart=addItem(cart,'4641','M');cart=addItem(cart,'4641','S');cart=addItem(cart,'4632','M');
 assert.equal(cart.length,3);assert.equal(cart[0].quantity,2);assert.equal(cart.reduce((n,line)=>n+line.quantity,0),4);
});
test('quantity can be edited or removed, and cannot exceed the limit',()=>{
 const base=addItem([],'4641','M'),key=lineKey(base[0]);
 assert.equal(setQuantity(base,key,1000)[0].quantity,99);
 assert.deepEqual(setQuantity(base,key,0),[]);
 assert.deepEqual(setQuantity(base,key,NaN),base);
 assert.equal(addItem([{...base[0],quantity:99}],'4641','M')[0].quantity,99);
});
test('cart survives a storage round trip without accepting unexpected stored fields',()=>{
 const raw=JSON.stringify({version:1,lines:[{productId:'4641',size:'M',quantity:2,unexpected:1}]});
 const restored=parseCart(raw,allowed);assert.deepEqual(restored,[{productId:'4641',size:'M',quantity:2}]);
});
test('malformed or outdated stored data cannot break the cart',()=>{
 for(const value of [null,'not json','null','[]','{}','{"version":2,"lines":[]}'])assert.deepEqual(parseCart(value,allowed),[]);
 const lines=[{productId:'unknown',size:'M',quantity:2},{productId:'4641',size:'XXL',quantity:1},{productId:'4641',size:'M',quantity:-2},{productId:'4632',size:'S',quantity:2.5}];
 assert.deepEqual(parseCart(JSON.stringify({version:1,lines}),allowed),[]);
});
test('duplicate stored rows merge and overlarge quantities are bounded',()=>{
 const lines=[{productId:'4641',size:'L',quantity:90},{productId:'4641',size:'L',quantity:50},{productId:'4632',size:'S',quantity:1}];
 assert.deepEqual(parseCart(JSON.stringify({version:1,lines}),allowed),[{productId:'4641',size:'L',quantity:99},{productId:'4632',size:'S',quantity:1}]);
});


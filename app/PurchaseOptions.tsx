'use client';
import { useId } from 'react';
import { sizes, type Size } from './cart';
import type { Product } from './catalog';
import s from './runway.module.css';
export default function PurchaseOptions({product,size,onSize,onAdd,feedback='',onViewCart}:{product:Product;size:Size|undefined;onSize:(value:Size)=>void;onAdd:()=>void;feedback?:string;onViewCart?:()=>void}){
 const id=useId();
 return <div className={s.purchaseOptions}>
  <fieldset className={s.sizes} aria-describedby={`${id}-help`}><legend>Choose size <span>Demo options</span></legend><div>{sizes.map(value=><button key={value} type="button" aria-label={`Size ${value} for ${product.name}`} aria-pressed={size===value} onClick={()=>onSize(value)}>{value}</button>)}</div></fieldset>
  <div className={s.addArea}><button type="button" className={s.addButton} disabled={!size} onClick={onAdd}>Add to demo bag <span aria-hidden="true">↗</span></button><p id={`${id}-help`}>{size?'Save this look to your demo bag. No purchase or order.':'Select a size to try the demo shopping flow.'}</p>{feedback&&<div className={s.purchaseFeedback} role="status"><span>{feedback}</span>{onViewCart&&<button onClick={onViewCart}>View demo bag</button>}</div>}</div>
 </div>;
}


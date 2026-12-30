'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import s from './runway.module.css';
import { products, productIds } from './catalog';
import { addItem, setQuantity, parseCart, lineKey, CART_STORAGE_KEY, type CartLine, type Size } from './cart';
import PurchaseOptions from './PurchaseOptions';
const filters=[['All','All'],['Knitwear','Knitwear'],['Outerwear','Outerwear'],['Activewear','Activewear']];
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
const wrap=(v:number,n:number)=>((v%n)+n)%n;
const LIVE='https://www.samizai.com';
const photo=(id:string,variant:number)=>variant===1?`${LIVE}/showroom/models/${id}.webp`:`${LIVE}/showroom/runway/${id}.webp`;
function Chevron({next=false}:{next?:boolean}){return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={next?'m9 5 7 7-7 7':'m15 5-7 7 7 7'} stroke="currentColor" strokeWidth="1.4"/></svg>}
export default function Runway(){
 const [category,setCategory]=useState('All'); const [position,setPosition]=useState(0);const positionRef=useRef(0);
 const [dragging,setDragging]=useState(false);const suppress=useRef(false);
 const drag=useRef<{id:number;x:number;y:number;start:number;step:number;moved:boolean;lastX:number;lastT:number;velocity:number}|null>(null);
 const [variants,setVariants]=useState<Record<string,number>>({});
 const cartDialog=useRef<HTMLDialogElement>(null);
 const [cart,setCart]=useState<CartLine[]>([]);
 const [cartReady,setCartReady]=useState(false);
 const [selectedSizes,setSelectedSizes]=useState<Record<string,Size>>({});
 const [notice,setNotice]=useState('');
 const [lastAddedId,setLastAddedId]=useState<string|null>(null);
 const count=cart.reduce((total,line)=>total+line.quantity,0);
 useEffect(()=>{try{setCart(parseCart(localStorage.getItem(CART_STORAGE_KEY),productIds))}catch{/* Storage may be unavailable. */}setCartReady(true)},[]);
 useEffect(()=>{if(!cartReady)return;try{localStorage.setItem(CART_STORAGE_KEY,JSON.stringify({version:1,lines:cart}))}catch{/* The cart still works for this session. */}},[cart,cartReady]);
 useEffect(()=>{if(!notice)return;const timeout=window.setTimeout(()=>setNotice(''),3000);return()=>window.clearTimeout(timeout)},[notice]);
 useEffect(()=>{const html=document.documentElement;const previous={lang:html.lang,dir:html.dir};html.lang='en';html.dir='ltr';return()=>{html.lang=previous.lang;html.dir=previous.dir}},[]);
 const openCart=()=>cartDialog.current?.showModal();

 const list=products.filter(p=>category==='All'||p.category===category);
 const index=wrap(Math.round(position),list.length);const current=list[index];const variant=variants[current.id]??0;
 const size=selectedSizes[current.id];
 const selectSize=(value:Size)=>setSelectedSizes(old=>({...old,[current.id]:value}));
 const addCurrent=()=>{
  if(!size||!cartReady)return;
  setLastAddedId(current.id);
  const existing=cart.find(line=>line.productId===current.id&&line.size===size);
  if(existing&&existing.quantity>=99){setNotice('The maximum quantity is 99 per size.');return;}
  setCart(old=>addItem(old,current.id,size));
  setNotice(`${current.name}, size ${size}, added to your demo bag.`);
 };

 const dialog=useRef<HTMLDialogElement>(null);const viewport=useRef<HTMLDivElement>(null);
 const [zoom,setZoom]=useState(1.85);const [focus,setFocus]=useState({x:50,y:32});const [original,setOriginal]=useState(false);
 const pointers=useRef(new Map<number,{x:number;y:number}>());const pinch=useRef({distance:0,zoom:1.85});const pan=useRef({x:0,y:0,ox:50,oy:32});
 const setPos=(value:number)=>{positionRef.current=value;setPosition(value)};
 const choose=(target:number)=>{const delta=target-wrap(Math.round(positionRef.current),list.length);const nearest=Math.abs(delta)>list.length/2?delta-Math.sign(delta)*list.length:delta;setPos(Math.round(positionRef.current)+nearest)};
 const move=(direction:number)=>setPos(Math.round(positionRef.current)+direction);
 const openDetails=()=>{if(suppress.current)return;setOriginal(false);setZoom(1.85);setFocus({x:50,y:32});pointers.current.clear();dialog.current?.showModal()};
 const startDrag=(e:ReactPointerEvent<HTMLDivElement>)=>{
  if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
  suppress.current=false;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:positionRef.current,step:parseFloat(getComputedStyle(e.currentTarget).getPropertyValue('--step'))||240,moved:false,lastX:e.clientX,lastT:performance.now(),velocity:0};
 };
 const updateDrag=(e:ReactPointerEvent<HTMLDivElement>)=>{
  const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved){if(Math.abs(dy)>Math.abs(dx)+8){drag.current=null;return}if(Math.abs(dx)<7)return;d.moved=true;suppress.current=true;setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)}
  e.preventDefault();const now=performance.now(),dt=now-d.lastT;if(dt>0)d.velocity=.6*d.velocity+.4*(e.clientX-d.lastX)/dt;d.lastX=e.clientX;d.lastT=now;setPos(d.start-dx/d.step);
 };
 const endDrag=(e:ReactPointerEvent<HTMLDivElement>,cancel=false)=>{
  const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;setDragging(false);
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  if(d.moved){const velocity=performance.now()-d.lastT<100?d.velocity:0;setPos(Math.round(positionRef.current+(cancel?0:clamp(-velocity*110/d.step,-1.2,1.2))))}
 };
 useEffect(()=>{const v=viewport.current;if(!v)return;const wheel=(e:WheelEvent)=>{if(!dialog.current?.open)return;e.preventDefault();setZoom(z=>clamp(z-e.deltaY*.0025,1,3.5))};v.addEventListener('wheel',wheel,{passive:false});return()=>v.removeEventListener('wheel',wheel)},[]);
 return <main className={s.root} lang="en" dir="ltr" onKeyDown={e=>{if(dialog.current?.open||cartDialog.current?.open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}}}>
 <header className={s.header}><a href="https://www.samizai.com/" className={s.studio}>SAMIZ<span>STUDIO</span></a><div className={s.brand}>The Runway Edit<small>BY SAMIZ AI</small></div><nav className={s.topNav}><a href="https://www.samizai.com/showroom">Wardrobe</a><span>Runway</span><button className={s.cartButton} aria-label={`Open demo bag, ${count} ${count===1?'item':'items'}`} onClick={openCart}><svg width="20" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z" stroke="currentColor" strokeWidth="1.4"/><path d="M8 8V6a4 4 0 0 1 8 0v2" stroke="currentColor" strokeWidth="1.4"/></svg><span>Demo bag</span><b>{count}</b></button></nav></header>
 <div className={s.demoBanner}><b>Interactive portfolio demo</b><span>Independent concept · No real orders or checkout</span></div>
 <section className={s.intro}><div><span className={s.eyebrow}>ONE COLLECTION. DIFFERENT PERSPECTIVES.</span><h1>Try the <em>look.</em></h1><p dir="ltr">Familiar pieces. A fresh perspective. Drag the models to explore each look.</p></div><div className={s.introRight}><span>THE EVERYDAY COLLECTION</span><p dir="ltr">10 garments · 20 model presentations</p></div></section>
 <nav className={s.filters} dir="ltr" aria-label="Filter garments">{filters.map(([value,label])=><button key={value} aria-pressed={category===value} onClick={()=>{setCategory(value);setPos(0)}}>{label}</button>)}</nav>
 <section className={s.runwaySection} aria-label="Interactive fashion runway" tabIndex={0}>
  <div className={`${s.track} ${dragging?s.dragging:''}`} data-position={position.toFixed(3)} data-current={current.id} onPointerDown={startDrag} onPointerMove={updateDrag} onPointerUp={e=>endDrag(e)} onPointerCancel={e=>endDrag(e,true)} onClickCapture={e=>{if(suppress.current){e.preventDefault();e.stopPropagation();suppress.current=false}}}>
   <div className={s.floor} aria-hidden="true"/>
   {list.map((p,i)=>{let distance=(i-position)%list.length;if(distance>list.length/2)distance-=list.length;if(distance< -list.length/2)distance+=list.length;const depth=Math.abs(distance);const visible=depth<3;const selected=index===i;const v=variants[p.id]??0;return <article key={p.id} data-look={p.id} data-selected={selected} className={`${s.look} ${selected?s.active:''}`} aria-hidden={!visible} style={{'--distance':distance,'--scale':Math.max(.7,1-depth*.065),opacity:visible?Math.min(1,3-depth):0,zIndex:10-Math.round(depth),pointerEvents:visible?'auto':'none'} as CSSProperties}>
    <div className={s.figureShadow} aria-hidden="true"/>
    <button className={s.figureButton} tabIndex={visible?0:-1} aria-label={`View ${p.description} in ${p.color}`} aria-pressed={selected} onClick={()=>selected?openDetails():choose(i)}>
     <img key={`${p.id}-${v}`} className={`${s.modelImage} ${v===1?s.studioPhoto:''}`} src={photo(p.id,v)} alt={`Model wearing ${p.description} in ${p.color}, presentation ${v+1}`} draggable={false} onError={e=>{if(!e.currentTarget.src.includes('/models/'))e.currentTarget.src=`${LIVE}/showroom/models/${p.id}.webp`}}/>
    </button>
    {selected&&<button className={s.hotspot} tabIndex={visible?0:-1} aria-label={`View details and zoom ${p.description}`} onClick={openDetails}><i/><span>Garment details</span></button>}
    <div className={s.lookCaption}><span>{String(i+1).padStart(2,'0')}</span><b>{p.color}</b></div>
   </article>})}
  </div>
 </section>
 <section className={s.controls}>
  <div className={s.product} aria-live="polite"><span className={s.eyebrow}>{current.category} / {current.color}</span><h2>{current.name}</h2><p dir="ltr">{current.description}</p></div>
  <div className={s.casting}><span dir="ltr">One garment. Two perspectives.</span><div>{[0,1].map(v=><button key={v} aria-pressed={variant===v} aria-label={`Show model ${v+1} wearing ${current.description}`} onClick={()=>setVariants(old=>({...old,[current.id]:v}))}><img src={photo(current.id,v)} alt=""/><span>MODEL {v+1}</span></button>)}</div></div>
  <div className={s.navigation}><div className={s.navButtons}><button aria-label="Previous model" onClick={()=>move(-1)}><Chevron/></button><span><b>{String(index+1).padStart(2,'0')}</b> / {String(list.length).padStart(2,'0')}</span><button aria-label="Next model" onClick={()=>move(1)}><Chevron next/></button></div><div className={s.progress} role="progressbar" aria-label="Collection position" aria-valuemin={1} aria-valuemax={list.length} aria-valuenow={index+1}><span style={{width:`${100/list.length}%`,left:`${index/list.length*100}%`}}/></div><small dir="ltr">Drag the models to explore</small></div>
 </section>
 <section className={s.purchase} aria-label="Select a size and add a look to your demo bag"><PurchaseOptions product={current} size={size} onSize={selectSize} onAdd={addCurrent}/></section>
 <footer className={s.footer}><span>CURATED BY SAMIZ STUDIO</span><p dir="ltr">AI-assisted model and garment visualizations. Independent design study, not affiliated with the depicted clothing brands. No sales or checkout.</p><a href="https://www.samizai.com/showroom">Explore the wardrobe</a></footer>
 <dialog className={s.dialog} ref={dialog} aria-labelledby="runway-detail-title" onClose={()=>pointers.current.clear()} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <header className={s.dialogHeader}><div><span className={s.eyebrow}>THE LOOK, UP CLOSE</span><h2 id="runway-detail-title">{current.name}</h2></div><button className={s.close} aria-label="Close garment details" onClick={()=>dialog.current?.close()}>×</button></header>
  <div ref={viewport} className={s.zoomViewport} data-zoom={zoom.toFixed(2)} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});pan.current={x:e.clientX,y:e.clientY,ox:focus.x,oy:focus.y};if(pointers.current.size===2){const[a,b]=Array.from(pointers.current.values());pinch.current={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom}}}} onPointerMove={e=>{const box=e.currentTarget.getBoundingClientRect();if(!pointers.current.has(e.pointerId)){if(e.pointerType==='mouse')setFocus({x:clamp((e.clientX-box.left)/box.width*100,0,100),y:clamp((e.clientY-box.top)/box.height*100,0,100)});return}pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.current.size===2){const[a,b]=Array.from(pointers.current.values());if(pinch.current.distance>0)setZoom(clamp(pinch.current.zoom*Math.hypot(a.x-b.x,a.y-b.y)/pinch.current.distance,1,3.5))}else setFocus({x:clamp(pan.current.ox-(e.clientX-pan.current.x)/box.width*100,0,100),y:clamp(pan.current.oy-(e.clientY-pan.current.y)/box.height*100,0,100)})}} onPointerUp={e=>{pointers.current.delete(e.pointerId);const left=Array.from(pointers.current.values())[0];if(left)pan.current={x:left.x,y:left.y,ox:focus.x,oy:focus.y}}} onPointerCancel={e=>pointers.current.delete(e.pointerId)}>
   <img src={original?`${LIVE}/showroom/garments/${current.id}.webp`:photo(current.id,variant)} alt={original?`AI-assisted garment detail for ${current.description}`:`Details of ${current.description} on the model`} draggable={false} style={{transform:`scale(${zoom})`,transformOrigin:`${focus.x}% ${focus.y}%`}}/>
  </div>
  <div className={s.zoomControls}><button aria-label="Zoom out" disabled={zoom<=1} onClick={()=>setZoom(v=>clamp(v-.25,1,3.5))}>−</button><input type="range" aria-label="Zoom level" min="1" max="3.5" step=".05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/><button aria-label="Zoom in" disabled={zoom>=3.5} onClick={()=>setZoom(v=>clamp(v+.25,1,3.5))}>+</button><output>{Math.round(zoom*100)}%</output><button className={s.photoToggle} onClick={()=>{setOriginal(v=>!v);setZoom(1);setFocus({x:50,y:35})}}>{original?'View on model':'Garment view'}</button></div>
  <div className={s.detailPurchase}><PurchaseOptions product={current} size={size} onSize={selectSize} onAdd={addCurrent} feedback={lastAddedId===current.id?notice:''} onViewCart={()=>{dialog.current?.close();openCart();setNotice('')}}/><p className={s.detailDemoNote}>Demo only. Garment imagery is illustrative, not a verified fit or product offer.</p></div>
  <p className={s.zoomHelp} dir="ltr">Drag to inspect details. Use the scroll wheel or pinch to zoom.</p>
 </dialog>
 <div className={`${s.toast} ${notice?s.toastVisible:''}`} role="status" aria-live="polite">{notice&&<><span>{notice}</span><button onClick={()=>{dialog.current?.close();openCart();setNotice('')}}>View demo bag</button></>}</div>
 <dialog ref={cartDialog} className={s.cartDrawer} aria-labelledby="cart-title" onClick={e=>{if(e.target===cartDialog.current)cartDialog.current.close()}}>
  <header className={s.cartHeader}><div><span className={s.eyebrow}>YOUR EDIT</span><h2 id="cart-title">Your demo bag <small>({count})</small></h2></div><button aria-label="Close demo bag" className={s.close} onClick={()=>cartDialog.current?.close()}>×</button></header>
  {cart.length===0?<div className={s.emptyCart}><span className={s.emptyIcon} aria-hidden="true">＋</span><h3>Your demo bag is empty.</h3><p>Find your next favourite on the runway.</p><button onClick={()=>cartDialog.current?.close()}>Explore the collection</button></div>:<>
   <ul className={s.cartItems}>{cart.map(line=>{const p=products.find(product=>product.id===line.productId);if(!p)return null;const key=lineKey(line);return <li key={key} className={s.cartItem}>
    <img src={photo(p.id,0)} alt={p.description}/><div className={s.cartItemInfo}><h3>{p.name}</h3><p>{p.color} · Size {line.size}</p><div className={s.quantityControls}><button aria-label={`Decrease quantity of ${p.name}, size ${line.size}`} onClick={()=>setCart(old=>setQuantity(old,key,line.quantity-1))}>−</button><output aria-label={`Quantity of ${p.name}, size ${line.size}`}>{line.quantity}</output><button disabled={line.quantity>=99} aria-label={`Increase quantity of ${p.name}, size ${line.size}`} onClick={()=>setCart(old=>setQuantity(old,key,line.quantity+1))}>+</button><button className={s.removeItem} aria-label={`Remove ${p.name}, size ${line.size}`} onClick={()=>setCart(old=>setQuantity(old,key,0))}>Remove</button></div></div>
   </li>})}</ul>
   <footer className={s.cartSummary}><div><span>Saved items</span><strong>{count}</strong></div><p>Interactive shopping demo. Your selections stay in this browser. No checkout, payment, or order placement.</p><button onClick={()=>cartDialog.current?.close()}>Continue exploring</button></footer>
  </>}
 </dialog>
 </main>
}


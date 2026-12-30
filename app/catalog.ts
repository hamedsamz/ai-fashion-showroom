export const products=[
{id:'4641',name:'The monogram knit',description:'Monogram crewneck sweater',color:'Powder blue',hex:'#a9c3d4',category:'Knitwear'},
{id:'4640',name:'The everyday knit',description:'Relaxed crewneck sweater',color:'Oatmeal',hex:'#c9bda5',category:'Knitwear'},
{id:'4632',name:'The denim icon',description:'Cropped denim trucker jacket',color:'Washed indigo',hex:'#698398',category:'Outerwear'},
{id:'4633',name:'The textured puffer',description:'Textured zip-front puffer jacket',color:'Taupe mélange',hex:'#8f8571',category:'Outerwear'},
{id:'4634',name:'The quilted layer',description:'Diamond-quilted hooded jacket',color:'Sage',hex:'#929882',category:'Outerwear'},
{id:'4635',name:'The winter white',description:'Diamond-quilted hooded jacket',color:'Ivory',hex:'#eeeae0',category:'Outerwear'},
{id:'4636',name:'The light layer',description:'Lightweight zip-front jacket',color:'Olive',hex:'#747966',category:'Outerwear'},
{id:'4637',name:'The movement bra',description:'Racerback sports bra',color:'Crimson',hex:'#b51e34',category:'Activewear'},
{id:'4638',name:'The movement bra',description:'Racerback sports bra',color:'Olive',hex:'#7b8051',category:'Activewear'},
{id:'4639',name:'The movement bra',description:'Racerback sports bra',color:'Charcoal',hex:'#414349',category:'Activewear'},
];
export type Product = typeof products[number];
export const productIds=products.map(p=>p.id);

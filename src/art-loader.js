// Both offline editions load the same groups. A selected cabinet needs only
// its frame, control panel and cart, even when the wardrobe has many themes.
const FactoryArt=(()=>{
'use strict';
const routes={quest:'远征地图',wardrobe:'外观收藏',photo:'车站相册',titan:'巨像讨伐',supply:'星轨补给',cardSeason:'邮局悬赏',mill:'工业园'};
function create(images,groups,url){
 const inFlight=new Map(),batches=new Map(),finished=new Set(),early=new Set(groups.title);
 function sheet(name){
   if(images[name])return Promise.resolve();
   if(inFlight.has(name))return inFlight.get(name);
   const task=new Promise((ok,fail)=>{
     const image=new Image();
     image.decoding='async';
     image.onload=async()=>{
       try{
         if(image.decode&&!early.has(name))await image.decode();
         images[name]=image;
         ok();
       }catch(e){fail(e)}
     };
     image.onerror=()=>fail(Error('无法读取图集 '+name));
     image.src=url(name);
   }).finally(()=>inFlight.delete(name));
   inFlight.set(name,task);
   return task;
 }
 function load(key){
   if(batches.has(key))return batches.get(key);
   const style=key.startsWith('style:')?Number(key.slice(6)):0;
   const names=style?['cart','panel','frame'].map(part=>part+style):groups[key];
   if(!names)throw Error('缺少图集分组 '+key);
   let index=0;
   async function next(){while(index<names.length)await sheet(names[index++])}
   const work=Promise.all(Array.from({length:Math.min(10,names.length)},next))
     .then(()=>finished.add(key))
     .catch(e=>{batches.delete(key);throw e});
   batches.set(key,work);
   return work;
 }
 function needed(id,state){
   const style=id==='load'&&state?.badges?.style;
   if(style&&finished.has('wardrobe'))return '';
   const key=style?'style:'+style:id==='lastRide'?'photo':id==='jukebox'?'mill':id;
   if(finished.has(key)||!style&&!Object.hasOwn(routes,key))return '';
   return key;
 }
 // Keep actions synchronous for a loaded area. A late callback cannot
 // reopen an area after its originating dialog or session was closed.
 function gate(current,loading,report){
   let pending=false;
   return (id,action)=>{
     if(pending)return true;
     const start=current();
     if(!start)return true;
     const key=needed(id,start.ui.incoming);
     if(!key)return false;
     pending=true;
     const origin=start.ui.modal;
     const wait=setTimeout(()=>{
       if(current()!==start)return;
       loading.textContent='正在打开'+(routes[key]||'机台外观')+'…';
       loading.hidden=false;
     },160);
     load(key).then(()=>{
       clearTimeout(wait);pending=false;
       if(current()!==start)return;
       loading.hidden=true;
       if(start.ui.modal===origin)action();
     }).catch(e=>{clearTimeout(wait);pending=false;if(current()===start)report(e)});
     return true;
   };
 }
 return {load,needed,gate};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryArt;

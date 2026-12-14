// Local player handbook. It owns input only while its native dialog is open.
const FactoryHandbook=(()=>{
'use strict';
function create(canvas,canOpen,onChange){
 const dialog=document.getElementById('manual'),book=dialog.querySelector('.book');
 const field=dialog.querySelector('input'),counter=dialog.querySelector('output');
 const prev=dialog.querySelector('[data-book="prev"]'),next=dialog.querySelector('[data-book="next"]');
 let loading=null,ready=false,scroll=0,index=0,marks=[],query='',entered=false;
 function load(){
   if(ready)return Promise.resolve();
   if(loading)return loading;
   book.replaceChildren();
   loading=fetch('manual/guide.html').then(res=>{
     if(!res.ok)throw Error('Missing handbook');
     return res.text();
   }).then(html=>{
     // This fragment comes only from the bundled, escaped Markdown renderer.
     const template=document.createElement('template');
     template.innerHTML=html;
     book.replaceChildren(template.content);
     ready=true;
     if(dialog.open&&field.value)search();
   }).catch(()=>{
     book.textContent='图文说明未能加载。可以打开分享包里的「游戏说明.html」。按 Esc 回到游戏。';
   }).finally(()=>{loading=null});
   return loading;
 }
 function open(){
   if(dialog.open||!canOpen())return;
   entered=true;onChange(true);
   dialog.showModal();
   load().then(()=>{if(dialog.open)dialog.scrollTop=scroll});
   field.focus({preventScroll:true});
   field.select();
 }
 function close(){
   if(!entered)return;
   scroll=dialog.scrollTop;
   entered=false;
   dialog.close();
   onChange(false);
   canvas.focus({preventScroll:true});
 }
 function step(delta){
   marks[index]?.classList.remove('current');
   index=marks.length?(index+delta+marks.length)%marks.length:0;
   prev.disabled=next.disabled=marks.length<2;
   counter.textContent=marks.length?(index+1)+' / '+marks.length:query?'未找到':'';
   if(!marks.length)return;
   const item=marks[index];
   item.classList.add('current');
   item.scrollIntoView({block:'center'});
 }
 function search(){
   if(!ready)return;
   const term=field.value.trim().toLowerCase();
   if(term===query)return;
   query=term;
   const dirty=new Set();
   for(const mark of marks){
     dirty.add(mark.parentNode);
     mark.replaceWith(document.createTextNode(mark.textContent));
   }
   for(const el of dirty)el.normalize();
   marks=[];index=0;
   if(query){
     const walk=document.createTreeWalker(book.querySelector('article'),NodeFilter.SHOW_TEXT);
     const nodes=[];
     while(walk.nextNode())nodes.push(walk.currentNode);
     for(const node of nodes){
       const value=node.data,lower=value.toLowerCase();
       let at=0,match=lower.indexOf(query);
       if(match===-1)continue;
       const out=document.createDocumentFragment();
       while(match>=0){
         const mark=document.createElement('mark');
         mark.textContent=value.slice(match,match+query.length);
         out.append(value.slice(at,match),mark);marks.push(mark);
         at=match+query.length;match=lower.indexOf(query,at);
       }
       out.append(value.slice(at));node.replaceWith(out);
     }
   }
   step(0);
 }
 field.addEventListener('input',e=>{if(!e.isComposing)search()});
 field.addEventListener('compositionend',search);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('click',e=>{
   const action=e.target.closest('button')?.dataset.book;
   if(action==='close')close();
   if(action==='prev'||action==='next')step(action==='prev'?-1:1);
   const link=e.target.closest('a[href^="#"]');
   if(link){
     e.preventDefault();
     book.querySelector(link.hash)?.scrollIntoView({block:'start'});
     link.blur();
   }
 });
 window.addEventListener('keydown',e=>{
   if(!dialog.open&&e.code!=='F1')return;
   e.stopImmediatePropagation();
   if(e.isComposing||e.keyCode===229)return;
   if(e.code==='F1'){
     e.preventDefault();
     if(!e.repeat){if(dialog.open)close();else open()}
   }else if(e.code==='Escape'){
     e.preventDefault();if(!e.repeat)close();
   }else if(e.code==='KeyF'&&(e.ctrlKey||e.metaKey)){
     e.preventDefault();field.focus({preventScroll:true});field.select();
   }else if(e.code==='F3'||(e.code==='Enter'||e.code==='NumpadEnter')&&e.target===field){
     e.preventDefault();step(e.shiftKey?-1:1);
   }else if(e.code==='PageDown'||e.code==='PageUp'){
     e.preventDefault();dialog.scrollBy({top:(e.code==='PageDown'?1:-1)*dialog.clientHeight*.78});
   }
 },true);
 return {open,close,get active(){return dialog.open},get ready(){return ready}};
}
return {create};
})();

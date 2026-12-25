/* Timepals public sample-only preview: establish real cross-origin isolation before SQLite loads. */
(async()=>{
 const path=new URL(document.currentScript.src).pathname;
 const base=path.slice(0,path.lastIndexOf('/')+1);
 const key='timepals-pages-coi-retry:'+base;
 const ready=()=>document.readyState==='loading'?new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true})):Promise.resolve();
 const status=async message=>{await ready();let panel=document.getElementById('pages-compat-status');if(!panel){panel=document.createElement('div');panel.id='pages-compat-status';panel.setAttribute('role','status');panel.style.cssText='padding:18px;background:#fff3e0;color:#222;font:16px/1.5 system-ui,sans-serif';document.body.prepend(panel)}panel.textContent=message;};
 const start=async()=>{
  await ready();
  document.getElementById('pages-compat-status')?.remove();
  try{sessionStorage.removeItem(key)}catch{}
  for(const oldScript of document.querySelectorAll('script[data-pages-src]')){
   const node=document.createElement('script');node.src=oldScript.dataset.pagesSrc;node.async=false;
   const loaded=new Promise((resolve,reject)=>{node.onload=resolve;node.onerror=reject});oldScript.replaceWith(node);await loaded;
  }
  for(const frame of document.querySelectorAll('iframe[data-preview-src]'))frame.src=frame.dataset.previewSrc;
 };
 try {
  if(self.crossOriginIsolated&&typeof SharedArrayBuffer!=='undefined'){await start();return}
  if(window.top!==window){await status('Open this preview directly in Chrome or another supported browser. The parent preview must establish storage isolation.');return}
  if(!navigator.serviceWorker||!self.isSecureContext){await status('This public demo needs HTTPS and Service Worker support. Open it in a current Chrome browser.');return}
  await status('Preparing the local Timepals demo storage…');
  // A single bounded reload. We never repeatedly reload or replace another site's service worker.
  let tries=0;try{tries=Number(sessionStorage.getItem(key)||'0')}catch{}
  if(tries>=1){await status('This browser could not isolate demo storage. Try a normal Chrome tab; private modes may disable local storage.');return}
  await navigator.serviceWorker.register(base+'pages-coi-sw.js',{scope:base,updateViaCache:'none'});
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller){
   await Promise.race([new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true})),new Promise((_,reject)=>setTimeout(()=>reject(Error('No service worker controller')),8000))]);
  }
  if(!navigator.serviceWorker.controller?.scriptURL.endsWith(base+'pages-coi-sw.js'))throw Error('Unexpected service worker scope');
  try{sessionStorage.setItem(key,'1')}catch{throw Error('Cannot establish bounded retry')}
  location.reload();
 } catch(e) {await status('This browser cannot start the local demo: '+(e?.message||'storage unavailable')+'. Try a current Chrome browser.');}
})();

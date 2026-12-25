// Only the Pages build has a release id. A local file works without a worker.
(()=>{
 const release=document.documentElement.dataset.release;
 if(!release||!('serviceWorker' in navigator))return;
 const workers=navigator.serviceWorker;
 let pending=false,reloading=false;
 function apply(){
  if(!pending||reloading||document.hidden||mode==="play"||modal.open)return;
  reloading=true;
  location.reload();
 }
 function checkVersion(){workers.controller?.postMessage('get-release')}
 workers.addEventListener('message',event=>{
  if(event.source!==workers.controller||!event.data?.bramblehop)return;
  pending=event.data.bramblehop!==release;
  apply();
 });
 workers.addEventListener('controllerchange',checkVersion);
 // Catch a change that happened while a game, dialog or drag was active.
 setInterval(apply,1000);
 // Reuse our registration offline and avoid racing registration against update().
 const scope=new URL('./',location.href).href;
 workers.getRegistration(scope).then(existing=>{
  if(existing?.scope===scope&&existing.active)return existing;
  return workers.register('./sw.js',{scope,updateViaCache:'none'});
 }).then(registration=>{
  function refresh(){
   if(document.hidden)return;
   checkVersion();
   if(navigator.onLine)registration.update().catch(()=>{});
  }
  if(registration.active)refresh();
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('online',refresh);
  setInterval(refresh,60000);
 }).catch(error=>console.warn('Offline installation unavailable',error));
})();

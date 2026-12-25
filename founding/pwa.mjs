const install=document.getElementById('horizon-install'),status=document.getElementById('horizon-install-status');
let deferred=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(install&&status){
 const update=()=>{if(standalone()){install.hidden=true;status.textContent='Running as an installed app.';}else{install.hidden=!deferred;status.textContent=deferred?'Install for quick access and offline use.':'Use your browser’s Install or Add to Home Screen menu when supported.';}};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;update();});
 window.addEventListener('appinstalled',()=>{deferred=null;update();});
 install.addEventListener('click',async()=>{if(!deferred)return;const prompt=deferred;deferred=null;try{await prompt.prompt();await prompt.userChoice;}catch{}update();});
 update();
 if('serviceWorker' in navigator&&window.isSecureContext){navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>{document.getElementById('horizon-offline-status').textContent='Offline setup requested. Browser storage and updates determine availability.';}).catch(()=>{document.getElementById('horizon-offline-status').textContent='Offline shell not available; website still works online.';});}
}

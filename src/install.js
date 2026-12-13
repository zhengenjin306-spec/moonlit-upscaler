(()=>{
 const ready=document.querySelector('#offline'),install=document.querySelector('#install'),help=document.querySelector('#guide');let promptEvent;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.textContent='安装到桌面'});
 window.addEventListener('appinstalled',()=>{install.hidden=true;help.hidden=true});
 install.onclick=async()=>{if(!promptEvent){help.hidden=!help.hidden;return}const e=promptEvent;promptEvent=null;await e.prompt();await e.userChoice;install.textContent='添加到桌面'};
 if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)install.hidden=true;
 if(!('serviceWorker' in navigator)){ready.textContent='本机处理 · 浏览器不支持缓存';return}
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(()=>{ready.textContent='●　已可离线使用'}).catch(()=>{ready.textContent='本机处理 · 离线缓存失败'});
})();

// Frontend version: Q055
(function(){
'use strict';
const dialog=document.getElementById('login-screen'),message=document.getElementById('login-message'),form=document.getElementById('login-form'),loading=document.getElementById('session-restore');
if(!dialog||!form)return;
const gate={ready:false,restoring:false,
 beginRestore(){this.restoring=true;if(loading)loading.hidden=false},
 finishRestore(){this.restoring=false;if(loading)loading.hidden=true},
 open(){this.finishRestore();if(typeof dialog.showModal==='function'){try{if(dialog.open&&dialog.matches(':modal'))return}catch(ignored){}if(dialog.open)dialog.close();try{dialog.showModal();return}catch(ignored){}}dialog.setAttribute('open','')},
 problem(){if(!document.body.classList.contains('auth-locked')||gate.restoring&&gate.ready)return;gate.open();if(message)message.textContent='רכיבי המערכת עדיין לא נטענו במלואם. נא לרענן את הדף באמצעות Ctrl+F5. אם הבעיה נמשכת, יש לוודא שכל קובצי הממשק הועלו.'}
};
window.LoginGate=gate;
dialog.addEventListener('cancel',event=>event.preventDefault());
dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation()}});
form.addEventListener('submit',event=>{if(!gate.ready){event.preventDefault();event.stopImmediatePropagation();gate.problem()}},true);
window.addEventListener('error',gate.problem,true);
let saved=false;try{saved=!!sessionStorage.getItem('calc-session')}catch(ignored){}
if(saved)gate.beginRestore();else gate.open();
})();

// Frontend version: Q049
(function(){
'use strict';
const dialog=document.getElementById('login-screen'),message=document.getElementById('login-message'),form=document.getElementById('login-form');
if(!dialog||!form)return;
const gate={ready:false,open(){
 if(typeof dialog.showModal==='function'){
  try{if(dialog.open&&dialog.matches(':modal'))return}catch(ignored){}
  if(dialog.open)dialog.close();
  try{dialog.showModal();return}catch(ignored){}
 }
 dialog.setAttribute('open','');
},problem(){if(!document.body.classList.contains('auth-locked'))return;gate.open();if(message)message.textContent='חלק מקובצי המערכת לא נטענו כראוי. יש לרענן את הדף בלחיצה על Ctrl+F5. אם התקלה נמשכת, יש לוודא שכל תיקיית הממשק הועלתה.'}};
window.LoginGate=gate;
dialog.addEventListener('cancel',event=>event.preventDefault());
dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation()}});
form.addEventListener('submit',event=>{if(!gate.ready){event.preventDefault();event.stopImmediatePropagation();gate.problem()}},true);
window.addEventListener('error',gate.problem,true);
gate.open();
})();

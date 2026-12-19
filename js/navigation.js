// Frontend version: Q036
'use strict';
(()=>{
 const header=document.getElementById('app-header'),toggle=document.getElementById('mobile-menu-toggle'),nav=document.getElementById('main-navigation'),mobile=matchMedia('(max-width:1200px)');
 const current=document.getElementById('mobile-current-page');
 function updateSelection(hash=location.hash){const links=Array.from(nav.querySelectorAll('a'));const selected=links.find(link=>link.getAttribute('href')===(hash||'#home')&&!link.hidden)||links[0];if(!selected)return;current.textContent=selected.textContent.trim();links.forEach(link=>{const active=link===selected;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')})}
 window.addEventListener('hashchange',()=>updateSelection());
 document.addEventListener('session-ready',()=>updateSelection());
 function close(restoreFocus=false){header.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','פתיחת תפריט ראשי');if(restoreFocus)toggle.focus()}
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';header.classList.toggle('menu-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'סגירת תפריט ראשי':'פתיחת תפריט ראשי')});
 nav.addEventListener('click',event=>{const link=event.target.closest('a');if(link){updateSelection(link.getAttribute('href'));close()}});
 document.addEventListener('click',event=>{if(!header.contains(event.target))close()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){event.preventDefault();close(true)}});
 header.addEventListener('focusout',event=>{if(event.relatedTarget&&!header.contains(event.relatedTarget))close()});
 mobile.addEventListener('change',()=>close());
 document.addEventListener('session-cleared',()=>{close();updateSelection('#home')});
 close();updateSelection();
})();

// Frontend version: Q049
'use strict';
const ViewRouter=(()=>{
 const views=Array.from(document.querySelectorAll('#app-main > [data-view]'));let active='';
 function requested(){return location.hash.slice(1)||'home'}
 function allowed(view){return typeof Auth.canElement==='function'?Auth.canElement(view):(!view.dataset.permission||Auth.can(view.dataset.permission))}
 function refresh({focus=false,scroll=true}={}){const wanted=requested(),view=views.find(v=>v.id===wanted&&allowed(v))||views.find(v=>v.id==='home');if(!view)return;
 views.forEach(v=>{v.hidden=v!==view||!allowed(v);v.setAttribute('aria-hidden',String(v.hidden))});
 if(wanted!==view.id&&Auth.user)history.replaceState(null,'','#'+view.id);
 document.querySelectorAll('#main-navigation a').forEach(link=>{const selected=link.getAttribute('href')==='#'+view.id;link.classList.toggle('active',selected);if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
 const link=Array.from(document.querySelectorAll('#main-navigation a')).find(a=>a.getAttribute('href')==='#'+view.id),label=document.getElementById('mobile-current-page');if(label&&link)label.textContent=link.textContent.trim();
 if(typeof CategoryNavigation!=='undefined')CategoryNavigation.refresh();const changed=active!==view.id;active=view.id;document.body.dataset.view=active;
 if(typeof CalculatorModules!=='undefined')CalculatorModules.activate(active);if(changed&&scroll)window.scrollTo({top:0,behavior:'instant'});if(focus&&changed){const heading=view.querySelector('h1,h2');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}}
 }
 function go(id,{replace=false,focus=true}={}){if(!views.some(v=>v.id===id&&allowed(v)))id='home';if(location.hash!=='#'+id)history[replace?'replaceState':'pushState'](null,'','#'+id);refresh({focus})}
 document.addEventListener('click',event=>{if(event.defaultPrevented||event.button>0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const link=event.target.closest('a[href^="#"]');if(!link||link.target==='_blank'||link.hasAttribute('download'))return;const id=link.getAttribute('href').slice(1);if(views.some(v=>v.id===id)){event.preventDefault();go(id)}});
 window.addEventListener('hashchange',()=>refresh({focus:true}));window.addEventListener('popstate',()=>refresh({focus:true}));
 document.addEventListener('session-ready',()=>refresh({focus:false}));document.addEventListener('session-cleared',()=>go('home',{replace:true,focus:false}));
 refresh({scroll:false});return {refresh,go,get active(){return active}};
})();

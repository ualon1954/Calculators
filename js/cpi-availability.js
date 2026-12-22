// Frontend version: Q058
'use strict';
const CpiAvailability=(()=>{
 let revision=0,pending=null;
 const permitted=()=>['cpi','retirement','property'].some(p=>Auth.can(p));
 function apply(data){const month=/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month||'')?data.month.slice(5)+'/'+data.month.slice(0,4):'',updated=new Date(data.updatedAt),date=data.updatedAt&&Number.isFinite(updated.getTime())?new Intl.DateTimeFormat('he-IL',{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',year:'numeric'}).format(updated):'';for(const id of ['cpi-latest-index','retirement-latest-index']){const node=$(id);node.textContent=month?'המדד האחרון הזמין: '+month+(date?' · עודכן '+date:''):'לא זמין מדד מעודכן';node.classList.toggle('needs-attention',!data.available||!!data.needsReview);node.title=data.needsReview?'נדרשת בדיקת נתוני המדד':''}}
 async function load(){if(!permitted())return;const epoch=Auth.epoch,request=revision;if(pending)return pending;const task=(async()=>{try{const data=await API.call('cpi.meta');if(epoch===Auth.epoch&&request===revision)apply(data)}catch(error){if(epoch===Auth.epoch&&request===revision)for(const id of ['cpi-latest-index','retirement-latest-index'])$(id).textContent='לא ניתן לטעון את מצב המדד'}})();pending=task;try{return await task}finally{if(pending===task)pending=null}}
 $('retirement-cpi-refresh').onclick=()=>busy($('retirement-cpi-refresh'),load,'מרענן…');
 document.addEventListener('session-ready',load);document.addEventListener('session-cleared',()=>{revision++;pending=null;for(const id of ['cpi-latest-index','retirement-latest-index']){$(id).textContent='';$(id).title='';$(id).classList.remove('needs-attention')}});return {load,apply};
})();
if(Auth.user)CpiAvailability.load();

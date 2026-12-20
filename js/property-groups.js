// Frontend version: Q051
'use strict';
(()=>{
 const form=$('property-form'),groups=Array.from(form.querySelectorAll('.property-input-group'));
 function refresh(){for(const group of groups){const amounts=(group.dataset.costFields==='property-renovation'&&typeof PropertyRenovations!=='undefined'?PropertyRenovations.rows().map(row=>Number(row.value)):group.dataset.costFields.split(',').map(id=>Number(InputFields.raw(id)))).filter(value=>Number.isFinite(value)&&value>0),summary=group.querySelector('[data-cost-summary]');summary.textContent=amounts.length?amounts.length+' הוצאות · ₪ '+new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(amounts.reduce((a,b)=>a+b,0)):'לא הוזנו הוצאות'}}
 function reset(){groups.forEach(group=>group.open=false);refresh()}
 form.addEventListener('input',refresh);form.addEventListener('property-renovations-changed',refresh);
 // Native validation can fire before submit; expose hidden invalid controls before browser focus.
 form.addEventListener('invalid',event=>{const group=event.target.closest('.property-input-group');if(group)group.open=true},true);
 $('property-clear').addEventListener('click',reset);document.addEventListener('session-cleared',reset);refresh();
})();

// Frontend version: Q054
'use strict';
const PropertyRenovations=(()=>{
 const container=$('property-renovation-rows'),add=$('property-renovation-add'),form=$('property-form');let serial=0;
 const entries=[{element:container.querySelector('[data-renovation-entry]'),amount:$('property-renovation'),date:$('property-renovation-date')}];
 function updateDates(){entries.forEach(row=>row.date.required=Number(InputFields.raw(row.amount.id))>0)}
 function rows(){return entries.map(row=>({value:InputFields.raw(row.amount.id),date:row.date.value}))}
 function notify(){entries.forEach((row,i)=>row.element.querySelector('strong').textContent='שיפוץ / השבחה '+(i+1));add.disabled=entries.length>=20;form.dispatchEvent(new Event('property-renovations-changed'));form.dispatchEvent(new Event('input',{bubbles:true}))}
 function remove(row){if(entries.indexOf(row)<=0)return;InputFields.unregisterMoney(row.amount.id);DateFields.unregister(row.date);entries.splice(entries.indexOf(row),1);row.element.remove();notify();add.focus()}
 function append(){if(entries.length>=20)return;const id='property-renovation-extra-'+(++serial),element=document.createElement('div');element.className='renovation-entry';element.setAttribute('data-renovation-entry','');element.innerHTML='<div class="renovation-entry-heading"><strong></strong><button type="button" class="quiet" aria-label="הסרת שורת שיפוץ">הסרה ×</button></div><div class="fields"><label>עלות שיפוץ / השבחה (₪)<input id="'+id+'" type="text" inputmode="decimal" autocomplete="off" data-money-input min="0" max="1000000000"></label><label>תאריך תשלום<input id="'+id+'-date" type="date" min="1999-03-01"></label></div>';container.append(element);const row={element,amount:document.getElementById(id),date:document.getElementById(id+'-date')};entries.push(row);InputFields.registerMoney(row.amount);DateFields.register(row.date);row.amount.addEventListener('input',()=>row.date.required=Number(InputFields.raw(row.amount.id))>0);element.querySelector('button').addEventListener('click',()=>remove(row));notify();row.amount.focus()}
 function reset(){for(const row of entries.slice(1)){InputFields.unregisterMoney(row.amount.id);DateFields.unregister(row.date);row.element.remove()}entries.splice(1);add.disabled=false;form.dispatchEvent(new Event('property-renovations-changed'))}
 add.addEventListener('click',append);$('property-clear').addEventListener('click',reset);document.addEventListener('session-cleared',reset);return {rows,append,reset,updateDates};
})();

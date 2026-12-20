// Frontend version: Q052
'use strict';
const InputFields=(()=>{
 const moneyIds=["property-buy","property-sell","property-purchaseTax","property-buyLegal","property-buyBroker","property-buyOther","property-renovation","property-sellLegal","property-sellBroker","property-sellOther",'salary','pension','amount','retirement-grants','retirement-capitalization','retirement-prior190','spread-amount','spread-other','spread-pension'],numericIds=['points','exemption'],ids=[...moneyIds,...numericIds];
 const raw=id=>$(id).value.replace(/,/g,'');
 function format(field){const value=field.value,plain=value.replace(/,/g,'');if(!/^\d*(?:\.\d{0,2})?$/.test(plain))return;const position=field.selectionStart,offset=position==null?null:value.slice(0,position).replace(/,/g,'').length,parts=plain.split('.');parts[0]=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');field.value=parts.join('.');if(offset!==null&&typeof field.setSelectionRange==='function'){let seen=0,caret=0;while(caret<field.value.length&&seen<offset){if(field.value[caret]!==',')seen++;caret++}field.setSelectionRange(caret,caret)}}
 function message(field,text){field.setCustomValidity(text);field.setAttribute('aria-invalid',String(!!text));const hint=$(field.id+'-validation');hint.textContent=text;hint.hidden=!text}
 function validate(id,touch=true){const field=$(id);if(touch)field.dataset.validated='true';if(field.disabled||(['salary','pension','exemption'].includes(id)&&!field.required)){message(field,'');return true}const value=moneyIds.includes(id)?raw(id):field.value;let error='';
 if(field.validity?.badInput||(!value&&field.required))error='יש להזין מספר תקין';
 else if(value){if(!/^\d+(?:\.\d+)?$/.test(value)||!Number.isFinite(Number(value)))error='יש להזין מספר חיובי או אפס, ללא אותיות';else if(moneyIds.includes(id)&&!/^\d+(?:\.\d{1,2})?$/.test(value))error='יש להזין סכום עם עד שתי ספרות אחרי הנקודה';else if(field.min!==''&&Number(value)<Number(field.min))error='הערך חייב להיות לפחות '+field.min;else if(field.max!==''&&Number(value)>Number(field.max))error=id==='exemption'?'אחוז הפטור חייב להיות בין 0 ל־'+field.max+'%':'הערך המרבי הוא '+field.max;else if(id==='points'&&Math.abs(Number(value)*4-Math.round(Number(value)*4))>1e-8)error='נקודות הזיכוי ניתנות בקפיצות של 0.25 (למשל 2.25 או 2.5)';}
 if(touch||field.dataset.validated==='true')message(field,error);return !error;
 }
 function refreshTaxMode(){for(const id of ['salary','pension','exemption']){const field=$(id);if(!field.required)message(field,'');else if(field.dataset.validated==='true')validate(id,false)}}
 function validateForm(formId){const form=$(formId);let ok=true;for(const id of ids){const field=$(id);if(form.contains(field)&&!validate(id))ok=false}if(!form.reportValidity())ok=false;return ok}
 function reset(formId){const form=$(formId);for(const id of ids){const field=$(id);if(form.contains(field)){delete field.dataset.validated;message(field,'')}}}
 function setMoney(id,value){$(id).value=String(value);format($(id));validate(id,false)}
 function bind(id){const field=$(id),hint=document.createElement('small');hint.id=id+'-validation';hint.className='field-validation';hint.hidden=true;hint.setAttribute('aria-live','polite');field.insertAdjacentElement('afterend',hint);const described=field.getAttribute('aria-describedby');field.setAttribute('aria-describedby',((described||'')+' '+hint.id).trim());field.addEventListener('input',()=>{if(moneyIds.includes(id))format(field);validate(id)});field.addEventListener('blur',()=>validate(id));if(moneyIds.includes(id))format(field)}
 for(const id of ids)bind(id);
 function registerMoney(field){if(ids.includes(field.id))return;moneyIds.push(field.id);ids.push(field.id);bind(field.id)}
 function unregisterMoney(id){for(const list of [moneyIds,ids]){const at=list.indexOf(id);if(at>=0)list.splice(at,1)}}
 return {raw,format,validate,validateForm,reset,refreshTaxMode,setMoney,registerMoney,unregisterMoney};
})();

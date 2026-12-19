// Frontend version: Q039
'use strict';
const DateFields=(()=>{
 const format=value=>{const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);return match?match[3]+'/'+match[2]+'/'+match[1]:'dd/mm/yyyy'};
 const fields=new Map();
 function register(input){if(fields.has(input))return;
  const wrapper=document.createElement('span'),display=document.createElement('span');wrapper.className='date-field';display.className='date-field-display';display.setAttribute('aria-hidden','true');input.before(wrapper);wrapper.append(display,input);
  const update=()=>{display.textContent=format(input.value);display.classList.toggle('is-empty',!input.value)};
  input.addEventListener('input',update);input.addEventListener('change',update);const reset=()=>queueMicrotask(update);input.form?.addEventListener('reset',reset);update();fields.set(input,{update,reset,form:input.form});
 }
 Array.from(document.querySelectorAll('input[type="date"]')).forEach(register);
 return {format,register,unregister(input){const entry=fields.get(input);if(!entry)return;input.removeEventListener('input',entry.update);input.removeEventListener('change',entry.update);entry.form?.removeEventListener('reset',entry.reset);fields.delete(input)},refresh(){fields.forEach(entry=>entry.update())}};
})();

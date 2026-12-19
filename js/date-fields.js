// Frontend version: Q036
'use strict';
const DateFields=(()=>{
 const format=value=>{const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);return match?match[3]+'/'+match[2]+'/'+match[1]:'dd/mm/yyyy'};
 const fields=Array.from(document.querySelectorAll('input[type="date"]')).map(input=>{
  const wrapper=document.createElement('span'),display=document.createElement('span');wrapper.className='date-field';display.className='date-field-display';display.setAttribute('aria-hidden','true');input.before(wrapper);wrapper.append(display,input);
  const update=()=>{display.textContent=format(input.value);display.classList.toggle('is-empty',!input.value)};
  input.addEventListener('input',update);input.addEventListener('change',update);input.form?.addEventListener('reset',()=>queueMicrotask(update));update();return update;
 });
 return {format,refresh(){fields.forEach(update=>update())}};
})();

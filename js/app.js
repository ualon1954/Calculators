// Frontend version: Q059
'use strict';
let mode='salary',indices=[],taxRevision=0,cpiRevision=0,taxController=null,cpiController=null,cpiWasCleared=false;
function blankInputs(form){$(form).querySelectorAll('input,select,textarea').forEach(field=>{if(['checkbox','radio'].includes(field.type))field.checked=false;else field.value=''});InputFields.reset(form);if(typeof DateFields!=='undefined')DateFields.refresh()}
function invalidateTax(immediate=false){$('tax-transfer-note').hidden=true;taxRevision++;taxController?.abort();ResultPanels.hide('tax-result',immediate);$('tax-error').textContent=''}
function invalidateCpi(immediate=false){cpiRevision++;cpiController?.abort();ResultPanels.hide('cpi-result',immediate);$('cpi-error').textContent=''}
function clearTax(focus=true){$('tax-transfer-note').hidden=true;invalidateTax(!focus);blankInputs('tax-form');if(focus)$('year').focus()}
function clearCpi(focus=true){invalidateCpi(!focus);cpiWasCleared=true;blankInputs('cpi-form');if(focus)$('amount').focus()}
function setTaxMode(next){mode=next;document.querySelectorAll('[data-mode]').forEach(button=>{button.classList.toggle('selected',button.dataset.mode===mode);button.setAttribute('aria-pressed',String(button.dataset.mode===mode))});$('salary-field').hidden=mode==='pension';$('salary').required=mode!=='pension';['pension-field','exemption-field'].forEach(id=>$(id).hidden=mode==='salary');$('pension').required=$('exemption').required=mode!=='salary';InputFields.refreshTaxMode()}
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{invalidateTax();setTaxMode(button.dataset.mode)}));
$('tax-clear').onclick=()=>clearTax();$('cpi-clear').onclick=()=>clearCpi();
$('tax-form').addEventListener('input',()=>invalidateTax());
$('cpi-form').addEventListener('input',event=>{if(['start','end'].includes(event.target.id))cpiWasCleared=true;invalidateCpi()});
$('tax-form').onsubmit=event=>{
 event.preventDefault();if($('tax-submit').disabled||!InputFields.validateForm('tax-form'))return;$('tax-error').textContent='';const epoch=Auth.epoch,revision=taxRevision,controller=new AbortController();taxController=controller;
 const input={mode,year:$('year').value,period:$('period').value,salary:InputFields.raw('salary'),pension:InputFields.raw('pension'),points:$('points').value,exemption:$('exemption').value};
 return busy($('tax-submit'),async()=>{ResultPanels.hide('tax-result',true);
 try{const result=await API.call('tax.calculate',{input},{signal:controller.signal});if(epoch!==Auth.epoch||revision!==taxRevision||controller.signal.aborted)return;ResultPanels.show('tax-result',TaxResult.render(result,input))}
 catch(error){if(epoch===Auth.epoch&&revision===taxRevision&&!controller.signal.aborted){$('tax-error').textContent=error.message;ResultPanels.hide('tax-result')}}
 finally{if(taxController===controller){taxController=null;$('tax-result').removeAttribute('aria-busy')}}},'מחשב…')
};
async function loadCpi(){
 const epoch=Auth.epoch;invalidateCpi();return busy($('refresh'),async()=>{try{
 let data;try{data=await API.call('cpi.data')}catch(error){if(error.code==='NO_DATA'&&Auth.user?.role==='admin'&&!Auth.simulationAdmin&&!CpiSync.attempted){await CpiSync.sync();data=await API.call('cpi.data')}else throw error}
 if(epoch!==Auth.epoch)return;if((data.warning||Date.now()-new Date(data.updatedAt).getTime()>36*60*60*1000)&&Auth.user?.role==='admin'&&!Auth.simulationAdmin&&!CpiSync.attempted){try{await CpiSync.sync();data=await API.call('cpi.data')}catch(error){CpiSync.show(error.message,true)}}if(epoch!==Auth.epoch)return;
 indices=data.indices.sort((a,b)=>a.month.localeCompare(b.month));if(!indices.length)throw Error('אין נתוני מדד');
 const latest=indices.at(-1),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date());for(const id of ['start','end']){$(id).disabled=false;$(id).max=today}if(!cpiWasCleared&&!$('end').value)$('end').value=today;$('cpi-submit').disabled=false;
 if(typeof CpiAvailability!=='undefined')CpiAvailability.apply({available:true,month:latest.month,updatedAt:data.updatedAt,needsReview:!!data.warning});$('cpi-status').textContent='מדד אחרון: '+latest.month+' · עודכן: '+new Date(data.updatedAt).toLocaleString('he-IL')+(data.warning?' · '+data.warning:'');
 }catch(error){if(epoch===Auth.epoch)$('cpi-error').textContent=error.message}},'טוען מדדים…')
}
$('refresh').onclick=loadCpi;
$('cpi-form').onsubmit=event=>{
 event.preventDefault();if($('cpi-submit').disabled||!InputFields.validateForm('cpi-form'))return;$('cpi-error').textContent='';const epoch=Auth.epoch,revision=cpiRevision,controller=new AbortController();cpiController=controller;
 const input={method:'known-date',amount:InputFields.raw('amount'),start:$('start').value,end:$('end').value,floor:false};
 return busy($('cpi-submit'),async()=>{ResultPanels.hide('cpi-result',true);
 try{const data=await API.call('cpi.calculate',input,{signal:controller.signal});if(epoch!==Auth.epoch||revision!==cpiRevision||controller.signal.aborted)return;ResultPanels.show('cpi-result',CpiResult.render(data))}
 catch(error){if(epoch===Auth.epoch&&revision===cpiRevision&&!controller.signal.aborted){$('cpi-error').textContent=error.message;ResultPanels.hide('cpi-result')}}
 finally{if(cpiController===controller){cpiController=null;$('cpi-result').removeAttribute('aria-busy')}}},'מחשב…')
};
document.addEventListener('session-ready',async()=>{const epoch=Auth.epoch;if(Auth.can('tax'))try{const t=await API.call('tax.meta');if(epoch!==Auth.epoch)return;$('tax-status').textContent='נתונים מאומתים מהשרת · '+t.verifiedAt;$('exemption').max=t.maxExemptionPercent;InputFields.refreshTaxMode();$('pension-note').textContent='תקרת קצבה מזכה: '+money(t.pensionCeilingMonthly)+' לחודש. פטור מרבי: '+t.maxExemptionPercent+'%. יש להזין אחוז אישי לפי אישור.'}catch(error){if(epoch===Auth.epoch)$('tax-error').textContent=error.message}if(epoch===Auth.epoch&&Auth.can('cpi'))loadCpi()});
document.addEventListener('session-cleared',()=>{clearTax(false);clearCpi(false);indices=[];$('start').replaceChildren();$('end').replaceChildren();$('start').disabled=$('end').disabled=$('cpi-submit').disabled=true;setTaxMode('salary')});
setTaxMode(mode);ResultPanels.hide('tax-result',true);ResultPanels.hide('cpi-result',true);


// Frontend version: Q054
'use strict';
const CalculatorModules=(()=>{
 let instance=null,pending=null;
 async function activate(id){if(instance&&!Auth.can('bmi'))instance.clear(false);if(id!=='bmi'||!Auth.can('bmi'))return;if(instance){instance.activate();return;}const epoch=Auth.epoch;$('bmi-load-status').textContent='טוען מחשבון…';try{if(!pending)pending=Promise.all([import('./bmi-engine.js?v='+APP_VERSION.version),import('./bmi.js?v='+APP_VERSION.version)]);const [engine,view]=await pending;if(epoch!==Auth.epoch||!Auth.can('bmi'))return;if(!instance)instance=view.mount(engine.BmiCalculator);else instance.activate();$('bmi-load-status').textContent=''}catch(error){pending=null;if(epoch===Auth.epoch)$('bmi-load-status').textContent='לא ניתן לטעון את המחשבון. נסו לפתוח אותו שוב.'}}
 return {activate};
})();
if(typeof ViewRouter!=='undefined')CalculatorModules.activate(ViewRouter.active);

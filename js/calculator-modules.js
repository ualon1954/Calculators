// Frontend version: Q055
'use strict';
const CalculatorModules=(()=>{
 const entries={bmi:{engine:'bmi-engine',view:'bmi',exportName:'BmiCalculator'},diabetes:{engine:'diabetes-engine',view:'diabetes',exportName:'DiabetesCalculator'}};
 async function activate(id){for(const [key,item]of Object.entries(entries))if(item.instance&&!Auth.can(key))item.instance.clear(false);const item=entries[id];if(!item||!Auth.can(id))return;if(item.instance){item.instance.activate();return}const epoch=Auth.epoch;$(id+'-load-status').textContent='טוען מחשבון…';try{if(!item.pending)item.pending=Promise.all([import('./'+item.engine+'.js?v='+APP_VERSION.version),import('./'+item.view+'.js?v='+APP_VERSION.version)]);const [engine,view]=await item.pending;if(epoch!==Auth.epoch||!Auth.can(id))return;if(!item.instance)item.instance=view.mount(engine[item.exportName]);else item.instance.activate();$(id+'-load-status').textContent=''}catch(error){item.pending=null;if(epoch===Auth.epoch)$(id+'-load-status').textContent='לא ניתן לטעון את המחשבון. נסו לבחור אותו שוב.'}}
 return {activate};
})();
if(typeof ViewRouter!=='undefined')CalculatorModules.activate(ViewRouter.active);

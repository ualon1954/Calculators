// Frontend version: Q058
'use strict';
export const DiabetesCalculator={
 number(value){if(!['string','number'].includes(typeof value)||String(value).trim()===''||!Number.isFinite(Number(value))||Number(value)<=0)throw Error('יש להזין ערך מספרי חיובי.');return Number(value)},
 a1c(value){const a1c=this.number(value);if(a1c<4||a1c>14)throw Error('טווח ההזנה במחשבון הוא 4% עד 14%.');const mgdl=28.7*a1c-46.7;return {a1c,mgdl,mmol:mgdl/18}},
 convert(value,unit){const input=this.number(value);if(!['mgdl','mmol'].includes(unit))throw Error('יש לבחור יחידת מדידה.');const mgdl=unit==='mgdl'?input:input*18,mmol=unit==='mmol'?input:input/18;if(!Number.isFinite(mgdl)||!Number.isFinite(mmol))throw Error('הערך גדול מדי להמרה.');return {mgdl,mmol,value:unit==='mgdl'?mmol:mgdl,unit:unit==='mgdl'?'mmol':'mgdl'}}
};

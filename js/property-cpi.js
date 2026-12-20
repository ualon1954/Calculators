// Frontend version: Q053
'use strict';
const PropertyCpiSync={
 async calculate(input,{signal}={}){
  const epoch=Auth.epoch,check=()=>{if(signal?.aborted||epoch!==Auth.epoch)throw Error('החישוב בוטל')};
  check();try{return await API.call('property.calculate',{input},{signal})}catch(error){check();if(error.code!=='HISTORIC_CPI_UNAVAILABLE')throw error;if(Auth.simulationAdmin)throw Error('לא ניתן להשלים מדדים דרך הדפדפן בתצוגה כמשתמש. יש לחזור למנהל ולהשלים את המדדים תחילה.');if(Auth.user?.role!=='admin')throw Error('משיכת המדדים בשרת נכשלה. יש לבקש ממנהל המערכת להריץ את החישוב פעם אחת כדי להשלים את המדדים.');}
  $('property-progress').textContent='משלים מדדים היסטוריים דרך הדפדפן…';
  const {months}=await API.call('property.cpi.months',{input},{signal});check();
  if(!Array.isArray(months)||!months.length||months.length>29||months.some(m=>!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)))throw Error('רשימת המדדים שהתקבלה אינה תקינה');
  const rows=await Promise.all(months.map(async month=>{const period=month.slice(5)+'-'+month.slice(0,4),url='https://api.cbs.gov.il/index/data/price?id=120010&format=json&download=false&coef=true&startPeriod='+period+'&endPeriod='+period;let raw;try{const response=await fetch(url,{credentials:'omit',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000),headers:{Accept:'application/json'}});if(!response.ok)throw Error();raw=await response.json()}catch(e){check();throw Error('לא ניתן לקבל מדדים היסטוריים גם דרך הדפדפן. נסה שוב מאוחר יותר.')}check();const series=raw?.month?.find(s=>Number(s.code)===120010),date=series?.date?.find(d=>String(d.year)+'-'+String(d.month).padStart(2,'0')===month);if(!date)throw Error('חסר מדד לחודש '+month);const variants=[date.currBase,...(Array.isArray(date.prevBase)?date.prevBase:[])].filter(v=>v&&typeof v.baseDesc==='string'&&Number.isFinite(v.value)&&v.value>0).map(v=>({base:v.baseDesc.trim().replace(/\s+/g,' '),value:v.value}));if(!variants.length)throw Error('חסר בסיס מדד לחודש '+month);return {month,variants}}));
  const common=rows[0].variants.map(v=>v.base).filter(base=>rows.every(row=>row.variants.some(v=>v.base===base))),base=common.find(b=>/^2010\s/.test(b))||common[0];if(!base)throw Error('לא נמצא בסיס מדד משותף לכל התאריכים');const compactRows=rows.map(row=>({month:row.month,variants:[row.variants.find(v=>v.base===base)]}));
  check();await API.call('property.cpi.import',{input,rows:compactRows},{signal});check();$('property-progress').textContent='המדדים הושלמו. מחשב מס שבח…';return API.call('property.calculate',{input},{signal});
 }
};

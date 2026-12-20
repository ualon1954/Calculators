// Frontend version: Q050
'use strict';
const CpiResult=(()=>{
 const amount=value=>'<bdi class="cpi-money" dir="ltr"><span class="currency-symbol">₪</span><span>'+new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+'</span></bdi>';
 const date=value=>{const m=String(value??'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'/'+m[2]+'/'+m[1]:safe(value)};
 const month=value=>{const m=String(value??'').match(/^(\d{4})-(\d{2})$/);return m?m[2]+'/'+m[1]:safe(value)};
 const publication=value=>'<bdi dir="ltr">'+date(value.date)+' '+safe(value.time)+'</bdi>';
 function render(data){const r=data.result;return '<div class="eyebrow">הסכום לאחר הצמדה</div><div class="big">'+amount(r.updated)+'</div>'+detail('תקופת ההצמדה','<bdi dir="ltr">'+date(data.dates.start)+' – '+date(data.dates.end)+'</bdi>')+detail('סכום מקורי',amount(r.amount))+detail('הפרשי הצמדה',amount(r.difference))+detail('שינוי ביחס למדד הבסיס',r.percent.toFixed(3)+'%')+detail('מדד בסיס — '+month(data.start.month),String(data.start.value))+detail('מדד יעד — '+month(data.end.month),String(data.end.value))+detail('מועד פרסום מדד הבסיס',publication(data.start.release))+detail('מועד פרסום מדד היעד',publication(data.end.release))+'<p class="note">בסיס: '+safe(data.start.base)+'</p><small>נוסחה: סכום × מדד יעד ÷ מדד בסיס.</small>'+(data.warning?'<p class="note">'+safe(data.warning)+'</p>':'')}
 return {render,date,month,amount};
})();

// Frontend version: Q051
'use strict';
const TaxResult={
 amount(value,fractionDigits=2){return new Intl.NumberFormat('en-US',{minimumFractionDigits:fractionDigits,maximumFractionDigits:fractionDigits}).format(value)},
 currency(value,fractionDigits=2){return '<span class="currency-amount" dir="ltr"><span class="currency-symbol">₪</span><bdi dir="ltr">'+this.amount(value,fractionDigits)+'</bdi></span>'},
 render(result,input){
  if(!Number.isFinite(result.netIncome)||!Number.isFinite(result.marginalRate))throw Error('יש לעדכן את Engine.gs לגרסה הנוכחית');
  const monthly=input.period==='monthly',divisor=monthly?12:1,period=monthly?'חודשי':'שנתי',monetary=value=>this.currency(value/divisor),rate=new Intl.NumberFormat('he-IL',{maximumFractionDigits:2}).format(result.marginalRate*100);
  const line=(label,value,kind='neutral',formatted=false)=>'<div class="tax-step tax-line-'+kind+'"><span>'+label+'</span><strong>'+(formatted?value:monetary(value))+'</strong></div>';
  const rows=result.rows.filter(row=>row.amount>0).map(row=>'<tr><td><bdi dir="ltr">'+Math.round(row.rate*100)+'%</bdi></td><td>'+monetary(row.amount)+'</td><td>'+monetary(row.tax)+'</td></tr>').join('');
  return '<div class="tax-result-heading"><span>תוצאת החישוב · '+period+'</span><small>'+safe(input.year)+'</small></div><div class="tax-result-list">'+
   line('הכנסה לפני פטור',result.income)+line('שווי הפטור',result.exempt,'exempt')+line('הכנסה חייבת',result.taxable)+line('מס לפני נקודות זיכוי',result.gross,'gross')+line('שווי נקודות זיכוי',result.credit,'credit')+(result.surtax>0?line('מס יסף',result.surtax,'gross'):'')+line('מס הכנסה לתשלום',result.annualTax,'tax')+line('מס שולי','<bdi dir="ltr">'+rate+'%</bdi>','marginal',true)+line('נטו לתשלום',result.netIncome,'net')+'</div>'+
   (rows?'<details class="tax-bracket-group"><summary>מדרגות המס · '+period+' <span class="tax-chevron" aria-hidden="true">⌄</span></summary><div class="table-scroll"><table class="tax-brackets"><thead><tr><th>שיעור</th><th>הכנסה במדרגה</th><th>מס</th></tr></thead><tbody>'+rows+'</tbody></table></div></details>':'')+
   '<p class="tax-result-footnote">הנטו הוא לאחר מס הכנסה בלבד. שווי נקודות הזיכוי מוצג במלואו; הזיכוי בפועל מוגבל לגובה המס.</p>';
 }
};

// Frontend version: Q019
'use strict';
const TaxResult={
amount(value){return new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)},
currency(value){return '<span class="currency-amount" dir="ltr"><bdi dir="ltr">'+this.amount(value)+'</bdi><span class="currency-symbol">₪</span></span>'},
render(result,input){
 if(!Number.isFinite(result.netIncome)||!Number.isFinite(result.marginalRate))throw Error('יש לעדכן את Engine.gs ואת פריסת השרת לגרסה החדשה');
 const monthly=input.period==='monthly',divisor=monthly?12:1,unit=monthly?'לחודש':'לשנה',period=monthly?'חודשי':'שנתי',year=safe(input.year),points=safe(input.points),hasPension=input.mode!=='salary';
 const monetary=value=>this.currency(value/divisor),rate=new Intl.NumberFormat('he-IL',{maximumFractionDigits:2}).format(result.marginalRate*100);
 const metric=(kind,label,value,note)=>'<div class="tax-metric tax-metric-'+kind+'"><span class="tax-metric-label">'+label+'</span><strong>'+value+'</strong><small>'+note+'</small></div>';
 const line=(label,value,total=false)=>'<div class="tax-step'+(total?' tax-step-total':'')+'"><span>'+label+'</span><strong>'+monetary(value)+'</strong></div>';
 const rows=result.rows.filter(row=>row.amount>0).map(row=>'<tr><td>'+Math.round(row.rate*100)+'%</td><td>'+monetary(row.amount)+'</td><td>'+monetary(row.tax)+'</td></tr>').join('');
 return '<div class="tax-result-heading"><span>תוצאת החישוב · '+period+'</span><span class="tax-year">'+year+'</span></div>'+
 '<div class="tax-totals"><div class="tax-total tax-total-tax"><div class="tax-total-label">מס הכנסה <small>'+unit+'</small></div><strong>'+monetary(result.annualTax)+'</strong></div><div class="tax-total tax-total-net"><div class="tax-total-label">תשלום נטו <small>'+unit+'</small></div><strong>'+monetary(result.netIncome)+'</strong><span class="tax-net-caption">לאחר מס הכנסה בלבד</span></div></div>'+
 '<div class="tax-metrics">'+metric('credit','שווי נקודות זיכוי',monetary(result.credit),points+' נקודות · '+unit)+metric('exempt','שווי הפטור',monetary(result.exempt),hasPension?'פטור לקצבה · '+unit:'ללא פטור לקצבה')+metric('marginal','מס שולי','<bdi dir="ltr">'+rate+'%</bdi>','מדרגת המס, כולל מס יסף כשחל')+'</div>'+
 '<details class="tax-breakdown"><summary><span>איך חושב המס?</span><span class="tax-breakdown-caption">פירוט '+period+' <span class="tax-chevron" aria-hidden="true">⌄</span></span></summary><div class="tax-breakdown-body">'+line('הכנסה שהוזנה לפני פטור',result.income)+(hasPension?line('פחות פטור לקצבה',result.exempt):'')+line('הכנסה חייבת',result.taxable)+line('מס לפני נקודות זיכוי',result.gross)+line('פחות זיכוי שנוצל',Math.min(result.credit,result.gross))+(result.surtax>0?line('מס יסף',result.surtax):'')+line('מס הכנסה לתשלום',result.annualTax,true)+(rows?'<h3 class="tax-brackets-title">מדרגות המס · '+period+'</h3><table class="tax-brackets"><thead><tr><th>שיעור</th><th>הכנסה במדרגה</th><th>מס</th></tr></thead><tbody>'+rows+'</tbody></table>':'')+'</div></details>'+
 '<p class="tax-result-footnote">הנטו הוא ההכנסה שהוזנה, פחות מס הכנסה בלבד. שווי נקודות הזיכוי מוצג במלואו; בפועל הזיכוי מוגבל לגובה המס.</p>';
}
};

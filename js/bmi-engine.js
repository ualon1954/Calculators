// Frontend version: Q058
'use strict';
export const BmiCalculator={
 category(value){return value<18.5?{key:'under',label:'תת־משקל'}:value<25?{key:'normal',label:'בטווח התקין'}:value<30?{key:'over',label:'עודף משקל'}:{key:'high',label:'השמנה'}},
 calculate(input){const number=(value,min,max,label,integer=false)=>{if(!['number','string'].includes(typeof value)||String(value).trim()===''||!Number.isFinite(Number(value))||Number(value)<min||Number(value)>max||integer&&!Number.isInteger(Number(value)))throw Error('יש להזין '+label+' בין '+min+' ל־'+max);return Number(value)};const age=number(input.age,20,100,'גיל בשנים',true),height=number(input.height,100,230,'גובה בס״מ'),weight=number(input.weight,20,350,'משקל בק״ג');if(!['male','female'].includes(input.sex))throw Error('יש לבחור מין לצורך נוסחת האנרגיה במנוחה');const square=(height/100)**2,bmi=weight/square,bmr=input.sex==='male'?88.362+13.397*weight+4.799*height-5.677*age:447.593+9.247*weight+3.098*height-4.330*age;return {age,height,weight,sex:input.sex,bmi,bmr,category:this.category(bmi),rangeLow:18.5*square,rangeHigh:24.9*square,formula:'harris-benedict-revised-1984'}}
};

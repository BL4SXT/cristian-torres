(function(){
 'use strict';
 // Export rule logic for reproducible tests; keep the browser demo self-contained.
 function invoiceDraft(quantity,unitPrice){
   const q=Number(quantity),p=Number(unitPrice);
   const invalidQuantity=String(quantity).trim()===''||!Number.isInteger(q)||q<1||q>1000;
   const invalidPrice=String(unitPrice).trim()===''||!Number.isInteger(p)||p<1||p>100000000;
   if(invalidQuantity||invalidPrice)return {valid:false,invalidQuantity,invalidPrice};
   const subtotal=q*p,tax=Math.round(subtotal*19/100);
   return {valid:true,subtotal,tax,total:subtotal+tax};
 }
 if(typeof module==='object'&&module.exports){module.exports={invoiceDraft};return}
 const $=selector=>document.querySelector(selector),$$=selector=>[...document.querySelectorAll(selector)];
 const root=document.documentElement;
 let lang='en',validated=false;
 const copy={
  en:{title:'Cristian Torres — Web & process automation',ready:'Ready to validate.',ok:'Draft validated. The demo rules passed; nothing was sent.',error:'Draft blocked. Use a whole quantity (1–1,000) and unit price (1–100,000,000 COP).',edited:'Values updated. Validate the draft to check the rules.'},
  es:{title:'Cristian Torres — Web y automatización de procesos',ready:'Listo para validar.',ok:'Borrador validado. Pasó las reglas de ejemplo; no se envió nada.',error:'Borrador bloqueado. Usa una cantidad entera (1–1.000) y un precio unitario (1–100.000.000 COP).',edited:'Valores actualizados. Valida el borrador para comprobar las reglas.'}
 };
 let status='ready';
 function render(){
  const q=$('#quantity'),p=$('#unit-price'),result=invoiceDraft(q.value,p.value);
  const fmt=new Intl.NumberFormat(lang==='es'?'es-CO':'en-US',{maximumFractionDigits:0});
  ['subtotal','tax','total'].forEach(k=>$('#'+k).textContent=result.valid?fmt.format(result[k]):'—');
  q.setAttribute('aria-invalid',String(validated&&!result.valid&&result.invalidQuantity));
  p.setAttribute('aria-invalid',String(validated&&!result.valid&&result.invalidPrice));
  const el=$('#demo-result');el.textContent=copy[lang][status];el.dataset.state=status==='error'?'error':status==='ok'?'ok':'ready';
  return result;
 }
 function setLang(next,persist=true){
  lang=next==='es'?'es':'en';root.lang=lang;root.dataset.lang=lang;
  document.title=copy[lang].title;
  $$('[data-lang-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.langChoice===lang)));
  if(persist){try{localStorage.setItem('ct-lang',lang)}catch{}}
  render();
 }
 function validate(){validated=true;status=invoiceDraft($('#quantity').value,$('#unit-price').value).valid?'ok':'error';render();}
 $('#invoice-form').addEventListener('submit',e=>{e.preventDefault();validate()});
 ['#quantity','#unit-price'].forEach(id=>$(id).addEventListener('input',()=>{validated=false;status='edited';render()}));
 $('#try-error').addEventListener('click',()=>{$('#quantity').value='0';validate()});
 $('#reset-demo').addEventListener('click',()=>{$('#quantity').value='4';$('#unit-price').value='125000';validated=false;status='ready';render()});
 $$('[data-lang-choice]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.langChoice)));
 let saved;try{saved=localStorage.getItem('ct-lang')}catch{}
 setLang(saved==='en'||saved==='es'?saved:(navigator.language||'en').toLowerCase().startsWith('es')?'es':'en',false);
})();

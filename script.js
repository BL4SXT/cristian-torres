(function(){
 'use strict';
 function invoiceDraft(quantity,unitPrice){
   const q=Number(quantity),p=Number(unitPrice);
   const invalidQuantity=String(quantity).trim()===''||!Number.isInteger(q)||q<1||q>1000;
   const invalidPrice=String(unitPrice).trim()===''||!Number.isInteger(p)||p<1||p>100000000;
   if(invalidQuantity||invalidPrice)return {valid:false,invalidQuantity,invalidPrice};
   const subtotal=q*p,tax=Math.round(subtotal*19/100);
   return {valid:true,subtotal,tax,total:subtotal+tax};
 }
 function reconcileInvoice(quantity,unitPrice,recordedTotal){
   const draft=invoiceDraft(quantity,unitPrice),r=Number(recordedTotal);
   const invalidRecorded=String(recordedTotal).trim()===''||!Number.isInteger(r)||r<0||r>119000000000;
   const difference=draft.valid&&!invalidRecorded?r-draft.total:null;
   return {...draft,calculated:draft.valid,invalidRecorded,difference,valid:draft.valid&&!invalidRecorded&&difference===0};
 }
 if(typeof module==='object'&&module.exports){module.exports={invoiceDraft,reconcileInvoice};return}
 const $=selector=>document.querySelector(selector),$$=selector=>[...document.querySelectorAll(selector)];
 const root=document.documentElement;
 let lang='en',validated=false;
 const copy={
  en:{title:'Cristian Torres — Web design & automation',ready:'Ready to reconcile.',ok:'Reconciled. The amounts match.',mismatch:'Record blocked. Recorded and calculated totals differ.',error:'Check the whole-number quantity, unit price and recorded total.',edited:'Values updated. Reconcile the amounts to check the difference.'},
  es:{title:'Cristian Torres — Diseño web y automatización',ready:'Listo para conciliar.',ok:'Registro conciliado. Los importes coinciden.',mismatch:'Registro bloqueado. El total registrado no coincide con el calculado.',error:'Revisa la cantidad, el precio unitario y el total registrado: deben ser enteros y estar dentro del rango.',edited:'Valores actualizados. Concilia los importes para comprobar la diferencia.'}
 };
 let status='ready';
 function current(){return reconcileInvoice($('#quantity').value,$('#unit-price').value,$('#recorded-total').value)}
 function render(){
  const result=current();
  const fmt=new Intl.NumberFormat(lang==='es'?'es-CO':'en-US',{maximumFractionDigits:0});
  ['subtotal','tax','total'].forEach(k=>$('#'+k).textContent=result.calculated?fmt.format(result[k]):'—');
  $('#difference').textContent=result.difference===null?'—':(result.difference>0?'+':'')+fmt.format(result.difference);
  $('#quantity').setAttribute('aria-invalid',String(validated&&!!result.invalidQuantity));
  $('#unit-price').setAttribute('aria-invalid',String(validated&&!!result.invalidPrice));
  $('#recorded-total').setAttribute('aria-invalid',String(validated&&(result.invalidRecorded||result.difference!==null&&result.difference!==0)));
  const el=$('#demo-result');el.textContent=copy[lang][status];el.dataset.state=status==='error'||status==='mismatch'?'error':status==='ok'?'ok':'ready';
 }
 function setLang(next,persist=true){
  lang=next==='es'?'es':'en';root.lang=lang;root.dataset.lang=lang;
  document.title=copy[lang].title;
  $$('[data-lang-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.langChoice===lang)));
  if(persist){try{localStorage.setItem('ct-lang',lang)}catch{}}
  render();
 }
 function validate(){validated=true;const r=current();status=!r.calculated||r.invalidRecorded?'error':r.valid?'ok':'mismatch';render()}
 $('#invoice-form').addEventListener('submit',e=>{e.preventDefault();validate()});
 ['#quantity','#unit-price','#recorded-total'].forEach(id=>$(id).addEventListener('input',()=>{validated=false;status='edited';render()}));
 function setSample(total){$('#quantity').value='4';$('#unit-price').value='125000';$('#recorded-total').value=String(total)}
 $('#try-error').addEventListener('click',()=>{setSample(585000);validate()});
 $('#reset-demo').addEventListener('click',()=>{setSample(595000);validated=false;status='ready';render()});
 $$('[data-lang-choice]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.langChoice)));
 let saved;try{saved=localStorage.getItem('ct-lang')}catch{}
 setLang(saved==='en'||saved==='es'?saved:(navigator.language||'en').toLowerCase().startsWith('es')?'es':'en',false);
})();

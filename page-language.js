(function(){
 'use strict';
 const root=document.documentElement, buttons=[...document.querySelectorAll('[data-lang-choice]')];
 function setLang(value,save=true){
  const lang=value==='es'?'es':'en';root.lang=lang;root.dataset.lang=lang;
  document.title=lang==='es'?document.body.dataset.titleEs:document.body.dataset.titleEn;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.langChoice===lang)));
  if(save){try{localStorage.setItem('ct-lang',lang)}catch{}}
  document.dispatchEvent(new CustomEvent('ct-language',{detail:lang}));
 }
 buttons.forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.langChoice)));
 let saved;try{saved=localStorage.getItem('ct-lang')}catch{}
 setLang(saved==='en'||saved==='es'?saved:(navigator.language||'en').toLowerCase().startsWith('es')?'es':'en',false);
 document.querySelector('#print-cv')?.addEventListener('click',()=>window.print());
})();

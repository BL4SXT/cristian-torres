const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const {invoiceDraft,reconcileInvoice}=require('../script.js');
test('Invoice prototype calculates subtotal, illustrative tax and total',()=>{
 assert.deepEqual(invoiceDraft('4','125000'),{valid:true,subtotal:500000,tax:95000,total:595000});
 assert.deepEqual(invoiceDraft(1,101),{valid:true,subtotal:101,tax:19,total:120});
});
test('Invoice prototype blocks zero, negative, fractional, missing, infinite and excess values',()=>{
 for(const [q,p] of [[0,10],[-1,10],[1.5,10],['',10],[1,''],[1,0],[1,1.5],[1,Infinity],[1001,10],[1,100000001]])assert.equal(invoiceDraft(q,p).valid,false,[q,p].join(','));
});
test('Reconciliation identifies a match, surplus, shortfall and invalid recorded amount',()=>{
 assert.equal(reconcileInvoice(4,125000,595000).valid,true);
 assert.equal(reconcileInvoice(4,125000,585000).difference,-10000);
 assert.equal(reconcileInvoice(4,125000,605000).difference,10000);
 assert.equal(reconcileInvoice(4,125000,605000).valid,false);
 for(const r of ['',-1,1.5,Infinity,119000000001])assert.equal(reconcileInvoice(4,125000,r).invalidRecorded,true);
 assert.equal(reconcileInvoice(0,125000,0).calculated,false);
});
test('Homepage, catalogue and tool pages reference existing local files and valid local fragment IDs',()=>{
 for(const file of ['index.html','tools.html','ads-reader.html','invoice-collections.html','lead-source-checker.html','cv.html','pdf-reader.html','service-intake.html']){
  const content=fs.readFileSync(path.join(root,file),'utf8');
  const ids=[...content.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size,'duplicate ID in '+file);
  for(const m of content.matchAll(/\b(?:href|src)="([^"]+)"/g)){
   let url=m[1];
   if(!url||/^[a-z][a-z\d+.-]*:|^\/\//i.test(url)||url.includes("'")||url.includes('{'))continue;
   const [pathname,fragment]=url.split('#'),f=pathname.split('?')[0]||file;
   const target=path.join(root,f);
   assert.equal(fs.existsSync(target),true,file+': '+url);
   if(fragment&&f.endsWith('.html')&&!['sample','utm'].includes(fragment)){
    const t=fs.readFileSync(target,'utf8');assert.ok(t.includes('id="'+fragment+'"'),file+': '+url);
   }
  }
 }
});
test('Home language switch and invoice error/validation flow update interactive state',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const elements=new Map();
 function el(value=''){const handlers={};return {dataset:{},value,textContent:'',handlers,attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){handlers[k]=fn}}}
 for(const m of html.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)){elements.set('#'+m[1],el(m[0].match(/\bvalue="([^"]*)"/)?.[1]||''))}
 const en=el(),es=el();en.dataset.langChoice='en';es.dataset.langChoice='es';
 const rootEl={dataset:{},lang:'en'},storage={};
 const ctx=vm.createContext({document:{documentElement:rootEl,querySelector:s=>elements.get(s),querySelectorAll:()=>[en,es]},navigator:{language:'en'},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},Intl});
 vm.runInContext(fs.readFileSync(path.join(root,'script.js'),'utf8'),ctx);
 const get=id=>elements.get('#'+id);
 assert.equal(get('total').textContent,'595,000');get('try-error').handlers.click();assert.equal(get('demo-result').dataset.state,'error');assert.equal(get('recorded-total').attrs['aria-invalid'],'true');assert.equal(get('difference').textContent,'-10,000');
 get('quantity').value='0';get('quantity').handlers.input();get('invoice-form').handlers.submit({preventDefault(){}});assert.equal(get('quantity').attrs['aria-invalid'],'true');
 get('reset-demo').handlers.click();get('invoice-form').handlers.submit({preventDefault(){}});assert.equal(get('demo-result').dataset.state,'ok');
 es.handlers.click();assert.equal(rootEl.lang,'es');assert.equal(storage['ct-lang'],'es');assert.match(get('demo-result').textContent,/Registro conciliado/);assert.equal(es.attrs['aria-pressed'],'true');
});

const {createSummary}=require('../service-intake.js');
test('Motora service request reflects selected values and safe plain-text notes',()=>{
 const d={vehicle:'car',service:'maintenance',time:'morning',notes:'Review brakes'};
 assert.match(createSummary(d,'en'),/Morning/);
 assert.match(createSummary(d,'es'),/Mantenimiento preventivo/);
 assert.match(createSummary(d,'en'),/Review brakes/);
 assert.match(createSummary({...d,notes:''},'es'),/Observaciones: Ninguna/);
 assert.throws(()=>createSummary({...d,time:'invalid'}));
});
test('CV is readable HTML and original PDF files have explicit download controls',()=>{
 const cv=fs.readFileSync(path.join(root,'cv.html'),'utf8');
 assert.match(cv,/id="experience-heading"/);
 for(const name of ['Cristian_Torres_CV.pdf','Cristian_Torres_CV_English_Web_Automation.pdf']){
  assert.ok(cv.includes('href="'+name+'" download'));
  assert.equal(fs.readFileSync(path.join(root,name)).subarray(0,5).toString(),'%PDF-');
 }
 assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'),/href="cv.html"/);
});
test('Primary palette foreground/background combinations meet 4.5:1 contrast',()=>{
 const lum=hex=>{let a=hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
 const pairs=[['152a35','f4f2ec'],['164b72','f4f2ec'],['53616a','f4f2ec'],['c8de69','112f3b'],['152a35','c8de69'],['9b3325','f7e7e1'],['ffaf63','232623'],['242622','ffaf63']];
 for(const [a,b] of pairs){const [hi,lo]=[lum(a),lum(b)].sort((x,y)=>y-x);const r=(hi+.05)/(lo+.05);assert.ok(r>=4.5,a+' '+b+' '+r.toFixed(2));}
});

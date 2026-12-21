const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const {invoiceDraft}=require('../script.js');
test('Invoice prototype calculates subtotal, illustrative tax and total',()=>{
 assert.deepEqual(invoiceDraft('4','125000'),{valid:true,subtotal:500000,tax:95000,total:595000});
 assert.deepEqual(invoiceDraft(1,101),{valid:true,subtotal:101,tax:19,total:120});
});
test('Invoice prototype blocks zero, negative, fractional, missing, infinite and excess values',()=>{
 for(const [q,p] of [[0,10],[-1,10],[1.5,10],['',10],[1,''],[1,0],[1,1.5],[1,Infinity],[1001,10],[1,100000001]])assert.equal(invoiceDraft(q,p).valid,false,[q,p].join(','));
});
test('Homepage, catalogue and tool pages reference existing local files and valid local fragment IDs',()=>{
 for(const file of ['index.html','tools.html','ads-reader.html','invoice-collections.html','lead-source-checker.html']){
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
 assert.equal(get('total').textContent,'595,000');get('try-error').handlers.click();assert.equal(get('demo-result').dataset.state,'error');assert.equal(get('quantity').attrs['aria-invalid'],'true');
 get('reset-demo').handlers.click();get('invoice-form').handlers.submit({preventDefault(){}});assert.equal(get('demo-result').dataset.state,'ok');
 es.handlers.click();assert.equal(rootEl.lang,'es');assert.equal(storage['ct-lang'],'es');assert.match(get('demo-result').textContent,/Borrador validado/);assert.equal(es.attrs['aria-pressed'],'true');
});

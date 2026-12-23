// Script-level integration (small DOM harness; not a substitute for real browser QA).
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root=path.join(__dirname,'..');
function page(file,hash='#sample',language='en'){
 const html=readFileSync(path.join(root,file),'utf8');
 const els=new Map();
 function el(){
  const children=new Map();
  return {value:'',hidden:false,disabled:false,validity:{badInput:false},innerHTML:'',textContent:'',style:{},dataset:{},classList:{toggle(){}},
   setAttribute(k,v){this[k]=v},appendChild(){},addEventListener(){},querySelector(s){if(!children.has(s))children.set(s,el());return children.get(s)},click(){this.onclick?.({target:this})}};
 }
 for(const m of html.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)){
  const e=el();e.hidden=/\bhidden\b/.test(m[0]);e.value=m[0].match(/\bvalue="([^"]*)"/)?.[1]||'';els.set('#'+m[1],e);
 }
 for(const [k,v] of Object.entries({'#dfmt':'dmy','#mlang':'es','#numberFormat':'en'}))if(els.has(k))els.get(k).value=v;
 const document={querySelector:s=>els.get(s),querySelectorAll:()=>[],createElement:el,documentElement:{}};
 const ctx=vm.createContext({document,navigator:{language},location:{hash},URL,console,setTimeout,alert(){}});ctx.window=ctx;
 vm.runInContext(readFileSync(path.join(root,'tool-data.js'),'utf8'),ctx);
 const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
 vm.runInContext(inline,ctx);
 return { els, ctx, run:code=>vm.runInContext(code,ctx), get:s=>els.get('#'+s) };
}
test('Ads demo works; malformed rows are excluded, optional CTR not invented, empty upload clears old output',()=>{
 const p=page('ads-reader.html');assert.equal(p.get('out').hidden,false);assert.equal(p.run('ads.length'),6);assert.match(p.get('inputStatus').textContent,/Sample data loaded/);assert.match(p.get('sum').value,/FINDINGS \(sample dataset\)/);assert.equal(p.run('ads.reduce((s,a)=>s+a.leads,0)'),38);
 p.run(`load('Ad name,Amount spent,Results,Impressions,Link clicks\\n__proto__,100,2,100,10\\nBad,N/A,0,50,5\\nA,40,1,N/A,5\\nBroken,20')`);
 assert.equal(p.run('ads.length'),2);assert.match(p.get('inputStatus').textContent,/Imported file loaded/);assert.match(p.get('sum').value,/FACTS \(from your export\)/);assert.equal(p.run('ads.reduce((s,a)=>s+a.spend,0)'),140);assert.match(p.get('inputStatus').textContent,/Excluded: 2/);
 assert.equal(p.run("ads.find(a=>a.name==='A').ctr"),null);
 p.run("setLang('es')");assert.match(p.get('inputStatus').textContent,/Excluidos: 2/);assert.match(p.get('inputStatus').textContent,/Archivo importado/);
 p.run("load('invalid')");assert.equal(p.get('out').hidden,true);
});
test('Invoice sample works and is non-contactable; invalid amount and date do not enter totals',()=>{
 const p=page('invoice-collections.html');assert.equal(p.get('out').hidden,false);assert.equal(p.run('demoMode'),true);assert.match(p.get('inputStatus').textContent,/Sample data loaded/);
 p.run(`load('Client,Invoice,Due date,Amount,Status,Phone\\n__proto__,1,01/10/2026,100,Pending,3001112233\\nInvalid date,2,31/02/2026,200,Pending,\\nBad amount,3,01/10/2026,N/A,Pending,\\nPaid,4,01/10/2026,500,Paid,')`);
 assert.equal(p.run('groups.length'),1);assert.match(p.get('inputStatus').textContent,/Imported file loaded/);assert.equal(p.run('groups[0].total'),100);assert.match(p.get('inputStatus').textContent,/Excluded: 2/);
 p.run("load('Client,Due date,Amount\\nA,31/02/2026,100')");assert.equal(p.get('out').hidden,true);
});
test('Leads demo works, collision keys and escaped variants render, international numbers remain distinct',()=>{
 const p=page('lead-source-checker.html');assert.equal(p.get('out').hidden,false);assert.match(p.get('inputStatus').textContent,/Sample data loaded/);
 p.run(`load('phone,utm_campaign,utm_source\\n+57 3001112233,__proto__,facebook\\n+1 3001112233,<b>X</b>,facebook\\n+1 3001112233,<B>x</B>,facebook\\ninvalid,constructor,')`);
 assert.match(p.get('inputStatus').textContent,/Missing or invalid contact records: 1/);assert.match(p.get('inputStatus').textContent,/Imported file loaded/);
 assert.equal(p.run('group(map.campaign).length'),3);
 assert.match(p.get('bycamp').innerHTML,/&lt;B&gt;x&lt;\/B&gt;/);
 assert.doesNotMatch(p.get('bycamp').innerHTML,/<B>x<\/B>/);
 p.run("load('phone,utm_campaign\\nwrong')");assert.equal(p.get('out').hidden,true);
});
test('UTM builder sample validates URLs, output preserves fragment, invalid link cannot be copied',()=>{
 const p=page('lead-source-checker.html','#utm');
 assert.match(p.get('u_url').value,/\{\{campaign.name\}\}/);
 p.get('u_base').value='https://example.com/?utm_source=old#hero';p.run('ub()');
 assert.match(p.get('u_url').value,/utm_source=facebook.*#hero$/);
 p.get('u_base').value='javascript:alert(1)';p.run('ub()');
 assert.equal(p.get('u_url').value,'');assert.equal(p.get('cpurl').disabled,true);
});

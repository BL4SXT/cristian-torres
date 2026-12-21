const test = require('node:test');
const assert = require('node:assert/strict');
const {parseCSV,parseNumber,parseDate,toCSV,normalizeContact,contactLink,buildUTM}=require('../tool-data.js');
test('CSV detects delimiter outside quoted fields and reads BOM, CRLF, escaped quotes and multiline cells',()=>{
 const d=parseCSV('\uFEFF"Client, name";Amount\r\n"ACME ""North""\nbranch";10\r\nBeta;20');
 assert.deepEqual(d.header,['Client, name','Amount']);assert.deepEqual(d.rows,[['ACME "North"\nbranch','10'],['Beta','20']]);assert.deepEqual(d.lines,[2,4]);
});
test('CSV accepts TSV; tracks malformed record starting lines',()=>{
 const d=parseCSV('name\tamount\nA\t10\nBad\nB\t20\textra\nC\t30');
 assert.deepEqual(d.lines,[2,5]);assert.deepEqual(d.invalid,[3,4]);
});
test('CSV rejects unclosed quotes, malformed quotes and empty data',()=>{
 for(const s of ['a,b\n"x,1','a,b\nx"y,1','a,b\n"x"y,1'])assert.throws(()=>parseCSV(s),/csv_quote/);
 assert.throws(()=>parseCSV('a,b\n'),/csv_empty/);
});
test('explicit numeric locale differentiates grouping and decimals',()=>{
 assert.equal(parseNumber('1,234.56','en'),1234.56);
 assert.equal(parseNumber('1.234,56','es'),1234.56);
 assert.equal(parseNumber('0','es'),0);
 assert.equal(parseNumber('1.234','en'),1.234);
 assert.equal(parseNumber('1.234','es'),1234);
});
test('missing or malformed numbers never become zero',()=>{
 for(const v of ['',null,'N/A','abc123','12,34','1.2.3','Infinity','$100','12-3','1e5'])assert.equal(parseNumber(v),null);
});
test('calendar date validation rejects rollover and accepts leap dates',()=>{
 assert.equal(parseDate('31/02/2026'),null);assert.equal(parseDate('2025-02-29'),null);
 assert.equal(parseDate('29/02/2024').getDate(),29);assert.equal(parseDate('12/21/2026','mdy').getMonth(),11);
 assert.equal(parseDate('2026-01-01junk'),null);
});
test('spreadsheet export escapes formula-looking text without converting numeric negatives',()=>{
 assert.equal(toCSV([['=1+1',' @test','-123',-123,'a,b','line\r\nb']]),"'=1+1,' @test,'-123,-123,\"a,b\",\"line\r\nb\"");
});
test('contact normalization retains international prefix and rejects malformed contacts',()=>{
 assert.equal(normalizeContact('+57 300 111 2233'),'573001112233');
 assert.notEqual(normalizeContact('+1 300 111 2233'),normalizeContact('+57 300 111 2233'));
 assert.equal(normalizeContact('User@example.com'),'user@example.com');
 assert.equal(normalizeContact('not a contact'),'');
 assert.equal(contactLink('foo@example.com" onclick="x','57','s','m'),null);
 assert.match(contactLink('3001112233','57','s','m').url,/^https:\/\/wa.me\/573001112233\?/);
});
test('UTM preserves query and fragment, replaces supplied key, and preserves Meta macros',()=>{
 const d=buildUTM('https://example.com/landing?UTM_SOURCE=old&x=1#hero',[['source','facebook'],['campaign','{{campaign.name}}'],['content','a & b']]);
 assert.equal(d.url,'https://example.com/landing?x=1&utm_source=facebook&utm_campaign={{campaign.name}}&utm_content=a%20%26%20b#hero');
});
test('UTM rejects unsafe or incomplete URLs; params can be copied without a base',()=>{
 for(const u of ['javascript:alert(1)','https://user:pass@example.com','example.com','file:///tmp/a'])assert.equal(buildUTM(u,[['source','fb']]).invalid,true);
 assert.deepEqual(buildUTM('',[['source','fb']]),{url:'',params:'utm_source=fb',invalid:false});
 assert.equal(buildUTM('https://example.com/#top',[]).url,'https://example.com/#top');
});

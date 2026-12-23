import {getDocument,GlobalWorkerOptions} from './vendor/pdfjs/pdf.min.mjs';
GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
const $=id=>document.getElementById(id);
const maxBytes=15*1024*1024,maxPages=50,maxChars=1000000;
let busy=false,output='',statusKey='ready',statusArg=0;
const words={
 en:{ready:'Choose a PDF or open the sample file.',loading:'Extracting text…',valid:'Text extracted. Pages: ',empty:'No selectable text found. This may be a scanned PDF; OCR is not available.',bad:'Invalid, damaged or password-protected PDF. Choose an unprotected digital PDF.',size:'File limit: 15 MB.',pages:'Page limit: 50 pages.',length:'Document exceeds the text limit (1 million characters).',sample:'Unable to open the sample file. Select a PDF.',selected:'File selected. Choose Extract text.',page:'Page',noText:'[No selectable text on this page]'},
 es:{ready:'Selecciona un PDF o abre el archivo de muestra.',loading:'Extrayendo texto…',valid:'Texto extraído. Páginas: ',empty:'No se encontró texto seleccionable. Puede ser un PDF escaneado; no hay OCR.',bad:'PDF inválido, dañado o protegido por contraseña. Selecciona un PDF digital sin protección.',size:'Límite de archivo: 15 MB.',pages:'Límite de páginas: 50.',length:'El documento supera el límite de texto (1 millón de caracteres).',sample:'No se pudo abrir el archivo de muestra. Selecciona un PDF.',selected:'Archivo seleccionado. Pulsa Extraer texto.',page:'Página',noText:'[Sin texto seleccionable en esta página]'}
};
function lang(){return document.documentElement.dataset.lang==='es'?'es':'en'}
function show(key,arg=0){statusKey=key;statusArg=arg;const el=$('status');el.textContent=words[lang()][key]+(key==='valid'?arg:'');el.dataset.state=['bad','size','pages','length','empty','sample'].includes(key)?'error':'normal'}
function update(){ $('pdf-file').disabled=busy;$('extract').disabled=busy||!$('pdf-file').files.length;$('sample').disabled=busy;$('clear').disabled=busy;$('export').disabled=busy||!output}
function resetOutput(){output='';$('extracted').value='';update()}
export function joinTextItems(items){return items.map(i=>typeof i.str==='string'?i.str+(i.hasEOL?'\n':' '):'').join('').replace(/[ \t]+\n/g,'\n').trim()}
export async function extractPdf(data,{pageLabel='Page',emptyLabel='[No selectable text on this page]'}={}){
 if(data.byteLength>maxBytes)throw new Error('size');
 if(!new TextDecoder().decode(data.slice(0,1024)).includes('%PDF-'))throw new Error('bad');
 let task;
 try{
 task=getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,enableXfa:false,useWasm:false,stopAtErrors:true});
 const pdf=await task.promise;
 if(pdf.numPages>maxPages)throw new Error('pages');
 let count=0,chars=0;const pages=[];
 for(let i=1;i<=pdf.numPages;i++){
  const page=await pdf.getPage(i),tc=await page.getTextContent(),text=joinTextItems(tc.items);
  if(text)count++;
  chars+=text.length;if(chars>maxChars)throw new Error('length');
  pages.push(pageLabel+' '+i+'\n'+(text||emptyLabel));page.cleanup();
 }
 return {text:count?pages.join('\n\n'):'',pages:pdf.numPages};
 } finally{if(task)await task.destroy()}
}
async function read(source){
 busy=true;resetOutput();show('loading');update();
 try{
 const data=await source();
 const r=await extractPdf(data,{pageLabel:words[lang()].page,emptyLabel:words[lang()].noText});
 output=r.text;$('extracted').value=output;show(output?'valid':'empty',r.pages);
 }catch(e){show(['size','pages','length','sample'].includes(e.message)?e.message:'bad')}
 finally{busy=false;update()}
}
if(typeof document!=='undefined'){
 $('pdf-file').addEventListener('change',()=>{resetOutput();show($('pdf-file').files.length?'selected':'ready');update()});
 $('extract').addEventListener('click',()=>{const f=$('pdf-file').files[0];if(f)read(async()=>{if(f.size>maxBytes)throw new Error('size');return new Uint8Array(await f.arrayBuffer())})});
 $('sample').addEventListener('click',()=>{ $('pdf-file').value='';read(async()=>{return Uint8Array.from(atob('JVBERi0xLjMKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQ29udGVudHMgOCAwIFIgL01lZGlhQm94IFsgMCAwIDU5NS4yNzU2IDg0MS44ODk4IF0gL1BhcmVudCA3IDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9QYWdlTW9kZSAvVXNlTm9uZSAvUGFnZXMgNyAwIFIgL1R5cGUgL0NhdGFsb2cKPj4KZW5kb2JqCjYgMCBvYmoKPDwKL0F1dGhvciAoYW5vbnltb3VzKSAvQ3JlYXRpb25EYXRlIChEOjIwMjYxMjIxMTMxNzM0LTA1JzAwJykgL0NyZWF0b3IgKGFub255bW91cykgL0tleXdvcmRzICgpIC9Nb2REYXRlIChEOjIwMjYxMjIxMTMxNzM0LTA1JzAwJykgL1Byb2R1Y2VyIChSZXBvcnRMYWIgUERGIExpYnJhcnkgLSBcKG9wZW5zb3VyY2VcKSkgCiAgL1N1YmplY3QgKHVuc3BlY2lmaWVkKSAvVGl0bGUgKFNlcnZpY2UgaW52b2ljZSBzYW1wbGUpIC9UcmFwcGVkIC9GYWxzZQo+PgplbmRvYmoKNyAwIG9iago8PAovQ291bnQgMSAvS2lkcyBbIDQgMCBSIF0gL1R5cGUgL1BhZ2VzCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDMzMgo+PgpzdHJlYW0KR2FzSkxkN1Y7MSdTYylOJ2BYL3NNOlNLMlNhRSEhJEE3VCMlRDE9Z1g7UCEnQUFraUtuRFdjJzBlOm45TztwNz1xdTRMLCtSUGxZPj4haClpVD51S3FJIipjXl5Jcz9hT21IV3FrLWc8TyQzTlA6Q2k+RT9sQlw0TS9lWmsvblxtUWZ1bkVAWU1VYnJUQ1s9ZCFXKWwvNDo7KiFsM2VnYUkrMl5aS3NKZyxHdGVTQ0NbKVNCZHVIdWI6VEw8RyNtcjtvKWhDdTMvUVo7cys6WyxtX0RHN0EnJylNPUQuTTAmODchX3EnTl8rSmpKLyknXjQqRUJua0ZeWE9nY0ZuTUBfTzo3PF1ja3BeVyRfSl5wLi0oVFdDZmo3ImxGS0ZbRzNTTzdlXjokSXU3SWI2MSVnOyZUOjc9LElzRDVFTkxQQDQiYlZxZCohfj5lbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA5CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDA2MSAwMDAwMCBuIAowMDAwMDAwMTAyIDAwMDAwIG4gCjAwMDAwMDAyMDkgMDAwMDAgbiAKMDAwMDAwMDMyMSAwMDAwMCBuIAowMDAwMDAwNTI0IDAwMDAwIG4gCjAwMDAwMDA1OTIgMDAwMDAgbiAKMDAwMDAwMDg2NyAwMDAwMCBuIAowMDAwMDAwOTI2IDAwMDAwIG4gCnRyYWlsZXIKPDwKL0lEIApbPDYwZTc1NTU1ZDBkYzE0MzQ4ZDM4Y2E4NTk2NGRkYzQ4Pjw2MGU3NTU1NWQwZGMxNDM0OGQzOGNhODU5NjRkZGM0OD5dCiUgUmVwb3J0TGFiIGdlbmVyYXRlZCBQREYgZG9jdW1lbnQgLS0gZGlnZXN0IChvcGVuc291cmNlKQoKL0luZm8gNiAwIFIKL1Jvb3QgNSAwIFIKL1NpemUgOQo+PgpzdGFydHhyZWYKMTM0OAolJUVPRgo='),c=>c.charCodeAt(0))})});
 $('clear').addEventListener('click',()=>{ $('pdf-file').value='';resetOutput();show('ready');update()});
 $('export').addEventListener('click',()=>{if(!output)return;const url=URL.createObjectURL(new Blob([output],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='pdf-extracted-text.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 document.addEventListener('ct-language',()=>show(statusKey,statusArg));update();show('ready');
}

(function(){
 const labels={
 en:{car:'Passenger car',utility:'SUV or pickup',maintenance:'Preventive maintenance',diagnostic:'General diagnosis',inspection:'Pre-trip inspection',repair:'Mechanical repair',flex:'Flexible',morning:'Morning',afternoon:'Afternoon',title:'MOTORA — Service request (concept)',vehicle:'Vehicle',service:'Service',time:'Preferred time',notes:'Notes',none:'None',footer:'Draft only. No booking has been made.'},
 es:{car:'Automóvil',utility:'Camioneta',maintenance:'Mantenimiento preventivo',diagnostic:'Diagnóstico general',inspection:'Inspección antes de viaje',repair:'Reparación mecánica',flex:'Flexible',morning:'Mañana',afternoon:'Tarde',title:'MOTORA — Solicitud de servicio (concepto)',vehicle:'Vehículo',service:'Servicio',time:'Horario preferido',notes:'Observaciones',none:'Ninguna',footer:'Solo borrador. No se ha realizado ninguna reserva.'}
 };
 function createSummary(data,lang='en'){
  const l=labels[lang]||labels.en;
  if(!['car','utility'].includes(data.vehicle)||!['maintenance','diagnostic','inspection','repair'].includes(data.service)||!['flex','morning','afternoon'].includes(data.time))throw new Error('Invalid choice');
  return [l.title,l.vehicle+': '+l[data.vehicle],l.service+': '+l[data.service],l.time+': '+l[data.time],l.notes+': '+(String(data.notes||'').trim().slice(0,280)||l.none),l.footer].join('\n\n');
 }
 if(typeof module==='object'&&module.exports){module.exports={createSummary};return}
 const $=id=>document.getElementById(id),form=$('service-form'),result=$('request-result'),summary=$('request-summary');let draft;
 function render(){if(draft)summary.textContent=createSummary(draft,document.documentElement.lang)}
 form.addEventListener('submit',e=>{e.preventDefault();draft={vehicle:new FormData(form).get('vehicle'),service:$('service').value,time:$('time').value,notes:$('notes').value};render();form.hidden=true;result.hidden=false;result.focus()});
 $('edit-request').addEventListener('click',()=>{form.hidden=false;result.hidden=true;$('service').focus()});
 $('download-request').addEventListener('click',()=>{if(!draft)return;const u=URL.createObjectURL(new Blob([summary.textContent],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='motora-service-request.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 function localize(){
  const l=labels[document.documentElement.lang]||labels.en;
  ['service','time'].forEach(id=>Array.from($(id).options).forEach(o=>o.textContent=l[o.value]));
  $('notes').placeholder=document.documentElement.lang==='es'?'Ej. Ruido al frenar':'e.g. Noise when braking';
  render();
 }
 document.addEventListener('ct-language',localize);localize();
})();

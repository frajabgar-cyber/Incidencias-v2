'use strict';
const $=id=>document.getElementById(id), form=$('form');
const fields=[...form.elements].filter(e=>e.name).map(e=>e.name);

const noticeInput=form.elements.namedItem('notice');
function noticeVisibility(value){
 return {details:['Sí, verbalmente','Sí, por escrito','Sí, verbalmente y por escrito'].includes(value),reference:['Sí, por escrito','Sí, verbalmente y por escrito'].includes(value)};
}
function refreshNotice(){
 const v=noticeVisibility(noticeInput.value);
 $('noticeDetails').hidden=!v.details;$('noticeReferenceLabel').hidden=!v.reference;
}
noticeInput.addEventListener('change',refreshNotice);

const catalogV22=new Map([["Actuaciones en dominio público",{"ref":"41.2.a / 41.3.c","hint":"Actuación, dimensiones, distancia, zona ocupada, estado y autorización comprobada."}],["Actuaciones en servidumbre o afección",{"ref":"41.3.b / 41.4.a","hint":"Actuación, zona, distancia, dimensiones, autorización y perjuicios observados."}],["Obras en zona de limitación a la edificabilidad",{"ref":"41.2.c / 41.3.a","hint":"Obra, estado, distancia y si es conservación de una instalación existente."}],["Aumento del volumen de edificaciones",{"ref":"41.2.d","hint":"Edificación, ampliación observada, dimensiones y distancia."}],["Construcción o modificación de accesos",{"ref":"41.2.e","hint":"Acceso nuevo, cambio físico o de uso; estado, ubicación y autorización comprobada."}],["Daños o alteraciones del equipamiento viario",{"ref":"41.2.b / 41.3.e","hint":"Elemento, daño, plataforma afectada y consecuencias observadas."}],["Daños o alteraciones de elementos de seguridad y ordenación",{"ref":"41.2.f / 41.3.d","hint":"Elemento, daño, funcionalidad y riesgo observado."}],["Daños por exceso de peso, carga o gálibo",{"ref":"41.2.g","hint":"Daño, vehículo y datos acreditados de peso, carga o gálibo."}],["Publicidad prohibida",{"ref":"41.2.h / 41.3.i; RGC 103 y 111.2","hint":"Mensaje, anunciante, visibilidad desde tramo no urbano o captación de atención, soporte/cimientos y estado de retirada."}],["Cartel informativo sin autorización acreditada",{"ref":"LC 37.3; RGC 104–107 y 111.2; valorar LC 41 según hechos","hint":"Contenido, actividad en el predio, autorización comprobada y soporte/cimientos."}],["Incumplimiento de requerimiento de retirada de publicidad o carteles",{"ref":"41.2.h; RGC 107.2 y 111.2","hint":"Referencia y plazo del requerimiento, comprobación de notificación en oficina y elementos que permanecen."}],["Publicidad o cartel con posible afección a seguridad viaria",{"ref":"LC 37.4; RGC 107; valorar LC 41 según hechos","hint":"Altura total del conjunto, distancia desde su proyección más próxima a la arista de calzada, tramo urbano o no, afección observada."}],["Instalaciones luminosas perjudiciales",{"ref":"41.2.i / 41.3.j; RGC 107 y 111.3","hint":"Tipo, ubicación, deslumbramiento o confusión observada y estado de restitución."}],["Vertidos, depósitos y abandonos",{"ref":"41.3.f / 41.4.b","hint":"Material, extensión, volumen estimado, explanación o dominio público exterior."}],["Actividades molestas o insalubres",{"ref":"41.3.g","hint":"Actividad en zona de afección, molestias observadas y medidas existentes."}],["Incumplimiento de retirada o modificación de servicios afectados",{"ref":"41.3.k","hint":"Servicio afectado, obligación acreditada, referencia y estado de cumplimiento."}],["Deficiencias en la explotación de concesiones",{"ref":"41.2.k / 41.3.l","hint":"Servicio, interrupción, duración, usuarios afectados y circunstancias acreditadas."}]]);
const simpleCatalog=new Map([["Obras e instalaciones","Tipo de obra, dimensiones, distancia y estado de ejecución."],["Usos y ocupaciones","Actividad, superficie ocupada, distancia y circunstancias."],["Accesos","Construcción, modificación o cambio de uso; estado y autorización."],["Publicidad y carteles","Mensaje, soporte, dimensiones, distancia, visibilidad cuando proceda y requerimientos previos."],["Vertidos y depósitos","Material, extensión, volumen estimado y ubicación."],["Daños a la carretera","Elemento afectado, alcance, funcionalidad y riesgo observado."],["Servicios afectados","Servicio, obligación o requerimiento y estado de cumplimiento."],["Otros","Descripción objetiva de los hechos, incluidas incidencias de concesiones."]]);
const categoryInput=form.elements.namedItem('category');
const roadTypeInput=form.elements.namedItem('roadType'),roadInput=form.elements.namedItem('road'),zoneInput=form.elements.namedItem('zone');
function suggestRoadType(){const road=roadInput.value.trim().toUpperCase();if(/^(?:A-7|A-92|AP-7)$/.test(road))roadTypeInput.value='av';else if(/^(?:N-340A?|N-347)$/.test(road))roadTypeInput.value='cv';else roadTypeInput.value='';refreshZones()}
function refreshZones(){
 const distances={'Dominio público':[8,3],'Servidumbre':[25,8],'Afección':[100,50],'Zona de limitación a la edificabilidad':[50,25]};
 for(const option of zoneInput.options){const d=distances[option.value];if(d)option.textContent=option.value+' ('+(roadTypeInput.value==='av'?d[0]+' m':roadTypeInput.value==='cv'?d[1]+' m':d[0]+' m autovía / '+d[1]+' m convencional')+')'}
}
const roadChoice=$('roadChoice');
function markManualPK(){form.elements.namedItem('pkSource').value='Introducción manual'}
form.elements.namedItem('pk').addEventListener('input',markManualPK);
roadInput.addEventListener('input',markManualPK);
function normalizeRoad(value){return /^N-340a$/i.test(String(value||'').trim())?'N-340A':value}
function syncRoadChoice(){
 roadInput.value=normalizeRoad(roadInput.value);
 const v=roadInput.value.trim();
 const match=Array.from(roadChoice.options).find(o=>o.value&&o.value!=='__other__'&&o.value.toUpperCase()===v.toUpperCase());
 roadChoice.value=match?match.value:v?'__other__':'';
 $('roadManualLabel').hidden=roadChoice.value!=='__other__';
}
roadChoice.addEventListener('change',()=>{
 const choice=roadChoice.value;
 $('roadManualLabel').hidden=choice!=='__other__';
 roadInput.value=choice==='__other__'?'':choice;markManualPK();
 suggestRoadType();dirty();
 if(choice==='__other__')roadInput.focus();
});
roadInput.addEventListener('change',suggestRoadType);roadTypeInput.addEventListener('change',refreshZones);

function restoreHistoricalCategory(value){
 for(const option of categoryInput.querySelectorAll('[data-historical]'))option.remove();
 if(typeof value==='string'&&value&&!Array.from(categoryInput.options).some(option=>option.value===value)){
 const option=document.createElement('option');option.value=value;option.textContent=value+' (registro anterior)';option.dataset.historical='true';categoryInput.append(option);
 }
}
function refreshCatalog(){
 const item=catalogV22.get(categoryInput.value),hint=simpleCatalog.get(categoryInput.value)||item?.hint;
 $('catalogReference').hidden=true;$('catalogReference').textContent=item?'Referencia orientativa: '+(item.ref.startsWith('LC')?'':'LC ')+item.ref:'';
 $('catalogHint').hidden=!hint;$('catalogHint').textContent=hint||'';
}
categoryInput.addEventListener('change',()=>{for(const option of categoryInput.querySelectorAll('[data-historical]'))if(!option.selected)option.remove();refreshCatalog()});

let db, current=null, pending=Promise.resolve(), revision=0, savedRevision=0, timer, urls=[], busy=false;
const status=(s='')=>{$('status').textContent=s};
const el=(tag,txt,cls)=>{let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const btn=(txt,fn,cls='secondary')=>{let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b};
const dateLocal=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const timeLocal=(d=new Date())=>`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
const id=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const fmt=s=>s?new Date(s).toLocaleString('es-ES'): '—';
const ref=r=>`AL-${r.id}`;
function openDB(){return new Promise((ok,no)=>{const q=indexedDB.open('uce-incidencias-piloto-v2',1);q.onupgradeneeded=()=>q.result.createObjectStore('records',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);q.onblocked=()=>no(Error('Base de datos bloqueada por otra pestaña'));})}
function transaction(mode,work){return new Promise((ok,no)=>{let t=db.transaction('records',mode),q;try{q=work(t.objectStore('records'))}catch(e){t.abort();no(e);return}t.oncomplete=()=>ok(q?.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error('Operación cancelada'));})}
const list=()=>transaction('readonly',s=>s.getAll());
const store=r=>transaction('readwrite',s=>s.put(r));

const PROFILE_KEY='uce-incidencias-inspector-v1';
function getProfile(){try{return (localStorage.getItem(PROFILE_KEY)||'').slice(0,100)}catch{return ''}}
function refreshProfile(){const name=getProfile();$('profileInspector').value=name;$('profileSummary').textContent=name?'Vigilante: '+name:'Configurar vigilante'}
$('saveProfile').onclick=()=>{const name=$('profileInspector').value.trim();try{if(name)localStorage.setItem(PROFILE_KEY,name);else localStorage.removeItem(PROFILE_KEY);refreshProfile();$('profileSettings').open=false;status(name?'Identificación guardada en este dispositivo.':'Identificación habitual eliminada.')}catch{status('No se pudo guardar la identificación. Puedes introducirla en cada acta.')}};
refreshProfile();
function refreshIdentity(){const get=k=>form.elements.namedItem(k).value;const name=get('inspector').trim();const date=get('date');$('identitySummary').textContent=[name||'Vigilante pendiente',date?date.split('-').reverse().join('/'):'Fecha pendiente'].join(' · ')}
function hasData(r,keys){return keys.some(k=>typeof r.data[k]==='string'&&r.data[k].trim()&&!['No determinado','Sin determinar','No comprobada','Desconocida / no comprobada','Pendiente de revisión','No, ninguno','No consta (registro anterior)'].includes(r.data[k]))}
function collapseSections(){for(const section of form.querySelectorAll('.inspection-section'))section.open=false}
function setupDetails(r){collapseSections();$('incidentExtra').open=hasData(r,['notice','noticeRecipient','noticeReference','action','authorization','partyStatus','party']);$('reviewDetails').open=hasData(r,['legal','classification','review']);$('identityDetails').open=!r.data.inspector;refreshIdentity()}
form.addEventListener('input',refreshIdentity);
form.addEventListener('change',refreshIdentity);

function revoke(){urls.forEach(URL.revokeObjectURL);urls=[]}
function objectURL(blob){const url=URL.createObjectURL(blob);urls.push(url);return url}
const ACTIVE_KEY='uce-incidencias-active-v1';
let activeMemory=null;
function readActive(){
 for(const area of ['sessionStorage','localStorage']){try{const v=JSON.parse(window[area].getItem(ACTIVE_KEY)||'null');if(v&&typeof v.id==='string'&&v.id.length<=100)return v}catch(e){}}
 return activeMemory;
}
function clearActive(){
 activeMemory=null;for(const area of ['sessionStorage','localStorage']){try{window[area].removeItem(ACTIVE_KEY)}catch(e){}}
}
function rememberActive(view='editor',photoPending){
 if(!current)return;
 const prior=readActive(),sections=Array.from(form.querySelectorAll('.inspection-section')).map(x=>x.open);
 const v={id:current.id,view,sections,photoPending:photoPending===undefined?!!(prior?.id===current.id&&prior.photoPending):!!photoPending};
 activeMemory=v;for(const area of ['sessionStorage','localStorage']){try{window[area].setItem(ACTIVE_KEY,JSON.stringify(v))}catch(e){}}
}
function show(name){for(const x of ['home','editor','preview','settings'])$(x).hidden=x!==name;$('settingsOpen').hidden=name!=='home';document.body.classList.toggle('editing',name==='editor');if(name==='editor'||name==='preview')rememberActive(name);else clearActive();window.scrollTo(0,0)}
for(const section of form.querySelectorAll('.inspection-section'))section.addEventListener('toggle',()=>{if(current&&!$('editor').hidden)rememberActive('editor')});
function collect(){if(!current)return;refreshSectionHints();roadInput.value=normalizeRoad(roadInput.value);const pk=form.elements.namedItem('pk'),source=form.elements.namedItem('pkSource');if(pk.value.trim()&&!source.value)source.value='Introducción manual';for(const k of fields)current.data[k]=form.elements.namedItem(k).value;}
function save(){clearTimeout(timer);timer=null;if(!current)return Promise.resolve(true);collect();const r=structuredClone(current),rev=++revision;r.updated=new Date().toISOString();current.updated=r.updated;$('saveState').textContent='Guardando…';pending=pending.catch(()=>{}).then(()=>store(r)).then(()=>{savedRevision=rev;if(rev===revision)$('saveState').textContent='✓ Guardado en este dispositivo';return true}).catch(e=>{status('No se pudo guardar: '+e.message+'. No cierres la página; libera espacio y vuelve a intentar.');$('saveState').textContent='Cambios sin guardar';return false});return pending}
function dirty(){if(!current)return;current.state='draft';delete current.remittance;refreshSectionHints();$('print').disabled=true;$('saveState').textContent='Cambios pendientes';clearTimeout(timer);timer=setTimeout(save,300)}
async function home(){if(busy)return;if(current&&!(await save()))return;current=null;revoke();show('home');await renderList()}
async function renderList(){const all=(await list()).sort((a,b)=>b.updated.localeCompare(a.updated));$('draftCount').textContent=all.filter(r=>r.state==='draft').length;$('readyCount').textContent=all.filter(r=>r.state==='ready'&&!r.remittance).length;$('sentCount').textContent=all.filter(r=>r.state==='ready'&&r.remittance).length;refreshRoadFilter(all);refreshBackupReminder(all.length);const filtered=filterRecords(all);$('resultsCount').textContent=filtered.length+' de '+all.length+' inspecciones';const root=$('records');root.replaceChildren();for(const r of filtered){const card=el('div',undefined,'record');const title=el('h3',undefined,'road-heading'),road=normalizeRoad(r.data.road)||'Sin carretera';const shield=el('span',road,'road-shield '+(/^AP?-\d+$/i.test(road)?'motorway':/^N-\d+[A-Z]?$/i.test(road)?'national':'other-road'));title.append(shield,el('span',r.data.pk?'PK '+r.data.pk:'Sin PK'));const tag=el('span',r.state==='ready'?(r.remittance?'Remitida · confirmación manual':'Preparada para revisión'):'Borrador','tag '+(r.state==='ready'?(r.remittance?'sent-tag':'ready-tag'):'draft-tag'));const shortRef=el('p',ref(r).slice(0,11).toUpperCase());shortRef.title=ref(r);card.append(title,el('p',r.data.category||'Sin tipo','record-category'),el('p',[r.data.town,r.data.date].filter(Boolean).join(' · ')),tag,shortRef);const row=el('div',undefined,'row');row.append(btn('Abrir',()=>edit(r)),btn('Nueva visita',()=>newVisit(r)),btn('Exportar',()=>exportRecords([r])),btn('Eliminar',async()=>{if(confirm('¿Eliminar esta inspección del dispositivo? Esta acción no se puede deshacer.')){await transaction('readwrite',s=>s.delete(r.id));await renderList()}},'danger'));if(r.parentId)card.append(el('p','Visita de seguimiento · '+('AL-'+r.parentId).slice(0,11).toUpperCase(),'muted'));card.append(row);root.append(card)}if(!root.children.length)root.append(el('p','No hay inspecciones que mostrar.','muted'))}
async function edit(r){status();revoke();current=r;$('photoStatus').textContent='';$('visitOrigin').hidden=!r.parentId;$('visitOrigin').textContent=r.parentId?'Visita de seguimiento de AL-'+r.parentId:'';restoreHistoricalCategory(r.data.category);form.reset();for(const k of fields)if(r.data[k]!==undefined)form.elements.namedItem(k).value=r.data[k];syncRoadChoice();if(r.data.notice===undefined)noticeInput.value='No consta (registro anterior)';refreshNotice();$('ref').textContent=ref(r).slice(0,11).toUpperCase();$('ref').title=ref(r);$('print').disabled=r.state!=='ready';renderGPS();renderPhotos();setupDetails(r);refreshCatalog();if(!r.data.roadType)suggestRoadType();else refreshZones();refreshSectionHints();show('editor');await save()}
$('new').onclick=()=>edit({id:id(),state:'draft',created:new Date().toISOString(),updated:new Date().toISOString(),data:{date:dateLocal(),time:timeLocal(),inspector:getProfile(),notice:'No, ninguno'},gps:null,photos:[]});
$('back').onclick=home;$('settingsOpen').onclick=()=>show('settings');$('settingsBack').onclick=home;$('search').oninput=()=>renderList().catch(e=>status(e.message));form.addEventListener('input',e=>{if(e.target.name)dirty()});form.addEventListener('change',e=>{if(e.target.name)dirty()});$('save').onclick=save;
function parseDGT(data){
 if(!data||data.error||!Array.isArray(data.results))return null;
 const v=Object.fromEntries(data.results.filter(x=>x&&typeof x.paramName==='string').map(x=>[x.paramName.toLowerCase(),x.value]));
 if(v.info==null||String(v.info).trim()===''||Number(v.info)!==0||typeof v.carretera!=='string'||v.km==null||String(v.km).trim()==='')return null;
 const road=v.carretera.trim().toUpperCase().replace(/\s*[-–]\s*/g,'-');
 if(!/^[A-Z]{1,4}-\d{1,4}[A-Z]?$/.test(road))return null;
 const raw=String(v.km).trim().replace(',','.');if(!/^\d{1,4}(?:\.\d+)?$/.test(raw))return null;
 const m=Math.round(Number(raw)*1000);if(m>=10000000)return null;
 return {road,pk:Math.floor(m/1000)+'+'+String(m%1000).padStart(3,'0'),source:'DGT (PK estimado, sin verificar)'};
}
async function lookupJSON(url,timeoutMs){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),timeoutMs);
 try{const response=await fetch(url,{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('HTTP '+response.status);return await response.json()}finally{clearTimeout(t)}
}
function gpsMessage(message){$('gpsStatus').textContent=message}
function dgtInfo(data){
 if(data?.error)return 'error API '+String(data.error.code||'desconocido');
 if(!Array.isArray(data?.results))return 'respuesta sin resultados';
 const v=Object.fromEntries(data.results.filter(x=>x&&typeof x.paramName==='string').map(x=>[x.paramName.toLowerCase(),x.value]));
 if(v.info==null||String(v.info).trim()==='')return 'respuesta sin código info';
 switch(Number(v.info)){case 0:return 'código 0: carretera o PK no interpretable ('+String(v.carretera??'—').slice(0,40)+' / '+String(v.km??'—').slice(0,25)+')';case 1:return 'código 1: coordenadas fuera de España';case 2:return 'código 2: ninguna carretera en el radio';default:return 'código '+String(v.info).slice(0,20)}
}
function dgtURL(g,radius,projected=false){
 const rad=Math.PI/180,R=6378137;
 const x=projected?R*g.lon*rad:g.lon;
 const y=projected?R*Math.log(Math.tan(Math.PI/4+g.lat*rad/2)):g.lat;
 const p=new URLSearchParams({X_long:x.toFixed(projected?3:6),Y_lat:y.toFixed(projected?3:6),Radio_busqueda:String(radius),Sistema_referencia:projected?'3857':'4326',f:'json'});
 return 'https://gis.dgt.es/server/rest/services/Geoprocesos/XYaPK/GPServer/XYaPK/execute?'+p;
}

function insideRing(p,ring){let inside=false;for(let i=0,k=ring.length-1;i<ring.length;k=i++){const [x,y]=ring[i],[a,b]=ring[k];if((y>p[1])!==(b>p[1])&&p[0]<(a-x)*(p[1]-y)/(b-y)+x)inside=!inside}return inside}
function insideGeometry(p,g){const polygons=g?.type==='Polygon'?[g.coordinates]:g?.type==='MultiPolygon'?g.coordinates:[];return polygons.some(poly=>poly.length&&insideRing(p,poly[0])&&!poly.slice(1).some(ring=>insideRing(p,ring)))}
function municipalityFromGeoJSON(data,g){const names=new Set();for(const f of data.features||[]){const p=f.properties||{};if(p.nationallevelname!=='Municipio'&&!/4thOrder\/?$/i.test(p.nationallevel||''))continue;if(typeof p.nameunit==='string'&&insideGeometry([g.lon,g.lat],f.geometry))names.add(p.nameunit.trim())}return names.size===1?[...names][0]:''}
async function lookupMunicipalityIGN(g){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);
 try{
 const e=0.00001;
 const params=new URLSearchParams({bbox:[g.lon-e,g.lat-e,g.lon+e,g.lat+e].join(','),limit:'50',f:'json'});
 const res=await fetch('https://api-features.ign.es/collections/administrativeunit/items?'+params,{signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!res.ok)throw Error('HTTP '+res.status);
 const data=await res.json();
 if(!Array.isArray(data.features))throw Error('respuesta inesperada');
 if(data.links?.some(l=>l.rel==='next'))throw Error('demasiados recintos');
 const name=municipalityFromGeoJSON(data,g);
 return {name,error:name?'':'sin recinto municipal inequívoco'};
 }catch(e){return {name:'',error:e.name==='AbortError'?'tiempo agotado':e.message==='Failed to fetch'||e instanceof TypeError?'conexión no disponible':String(e.message).slice(0,100)}}finally{clearTimeout(t)}
}
function cartoMunicipality(data){
 const p=data?.type==='Feature'?data.properties:data;
 const name=typeof p?.muni==='string'?p.muni.trim():'';
 return name.length>0&&name.length<=100&&!/^(null|undefined|sin municipio)$/i.test(name)?name:'';
}
async function lookupMunicipality(g){
 const primary=await lookupMunicipalityIGN(g);
 if(primary.name)return {...primary,provider:'IGN'};
 const params=new URLSearchParams({lon:String(g.lon),lat:String(g.lat)});
 try{
  const data=await lookupJSON('https://www.cartociudad.es/geocoder/api/geocoder/reverseGeocode?'+params,8000);
  const name=cartoMunicipality(data);
  if(name)return {name,provider:'CartoCiudad',error:''};
  return {name:'',error:'IGN: '+primary.error+' · CartoCiudad: sin municipio'};
 }catch(e){return {name:'',error:'IGN: '+primary.error+' · CartoCiudad: '+(e.name==='AbortError'?'tiempo agotado':e.message.startsWith('HTTP')?e.message:'conexión no disponible')}}
}
let townRequest=0;
async function detectMunicipality(g,rid){
 const token=++townRequest,town=form.elements.namedItem('town'),initial=town.value;
 $('retryTown').hidden=true;
 if(initial.trim()){$('townStatus').textContent='Municipio introducido conservado.';return}
 $('townStatus').textContent='Detectando municipio…';
 const {name,error,provider}=await lookupMunicipality(g);
 if(token!==townRequest||current?.id!==rid||current.gps!==g)return;
 if(town.value!==initial||town.value.trim()){$('townStatus').textContent='Municipio introducido conservado.';return}
 if(!name){$('townStatus').textContent=error+'. Introducir manualmente o reintentar.';$('retryTown').hidden=false;return}
 town.value=name;dirty();await save();
 if(token===townRequest&&current?.id===rid&&current.gps===g)$('townStatus').textContent=provider==='CartoCiudad'?'CartoCiudad: municipio de dirección próxima. Comprobar.':'Municipio IGN: comprobar.';
}
$('retryTown').onclick=()=>{if(current?.gps&&navigator.onLine)detectMunicipality(current.gps,current.id);else $('townStatus').textContent='Sin conexión o GPS registrado.'};
function renderGPS(){townRequest++;$('retryTown').hidden=!current.gps||!!form.elements.namedItem('town').value.trim();gpsMessage('');$('townStatus').textContent='';$('gpsWide').hidden=true;let g=current.gps;$('coords').hidden=!g;$('coords').textContent=g?`${g.lat.toFixed(6)}, ${g.lon.toFixed(6)} · precisión estimada ±${Math.round(g.accuracy)} m · ${fmt(g.at)}`:'';$('map').hidden=!g;if(g)$('map').href=`https://www.openstreetmap.org/?mlat=${g.lat}&mlon=${g.lon}#map=17/${g.lat}/${g.lon}`}
function detectRoad(radius=100){
 if(!current||!navigator.geolocation){gpsMessage('GPS no disponible.');return}
 const rid=current.id,road=form.elements.namedItem('road'),pk=form.elements.namedItem('pk'),town=form.elements.namedItem('town'),source=form.elements.namedItem('pkSource');
 const initial=[road.value,pk.value,town.value,source.value,roadChoice.value];$('gps').disabled=true;$('gpsWide').disabled=true;$('gpsWide').hidden=true;gpsMessage('Obteniendo GPS…');
 navigator.geolocation.getCurrentPosition(async p=>{
  try{
   if(current?.id!==rid)return;
   const g={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,at:new Date(p.timestamp).toISOString()};
   current.gps=g;renderGPS();dirty();if(!await save())return;
   if(current?.id!==rid)return;
   if(!navigator.onLine){gpsMessage('GPS registrado. Sin conexión: introduce carretera y PK.');return}
   detectMunicipality(g,rid);
   let point=null,diagnostics=[];
   gpsMessage('Consultando DGT…');
   for(const projected of [false,true]){
    if(current?.id!==rid||current.gps!==g)return;
    try{const d=await lookupJSON(dgtURL(g,radius,projected),12000);point=parseDGT(d);if(point)break;diagnostics.push('DGT '+(projected?'3857':'4326')+': '+dgtInfo(d))}
    catch(e){diagnostics.push('DGT '+(projected?'3857':'4326')+': '+(e.name==='AbortError'?'tiempo agotado':e.message.startsWith('HTTP')?e.message:'conexión no disponible'))}
   }
   if(current?.id!==rid||current.gps!==g)return;
   if(!point){gpsMessage('Sin resultado. '+diagnostics.join(' · ')+'. Introduce carretera y PK.');$('gpsWide').hidden=radius>=500;return}
   const message='DGT: '+point.road+' · '+point.pk+(radius>100?' (búsqueda hasta '+radius+' m)':'')+'. Comprueba la propuesta.';
   if(roadChoice.value!==initial[4]||road.value!==initial[0]||pk.value!==initial[1]||source.value!==initial[3]||road.value.trim()||pk.value.trim()){gpsMessage(message+' No se sustituyen los datos existentes.');return}
   if(radius>100&&!confirm(message+' ¿Usar esta propuesta como estimación sin verificar?')){gpsMessage(message+' No aplicada.');return}
   road.value=point.road;syncRoadChoice();pk.value=point.pk;source.value=point.source;suggestRoadType();
   dirty();const saved=await save();if(saved&&current?.id===rid)gpsMessage(message);
  }catch(e){if(current?.id===rid)gpsMessage('No se pudo completar la localización. Introduce los datos manualmente.')}
  finally{$('gps').disabled=false;$('gpsWide').disabled=false}
 },e=>{$('gps').disabled=false;$('gpsWide').disabled=false;if(current?.id===rid)gpsMessage('GPS no disponible: '+(e.code===1?'permiso denegado':e.code===3?'tiempo agotado':'posición no disponible')+'.')},{enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
$('gps').onclick=()=>detectRoad(100);
$('gpsWide').onclick=()=>detectRoad(500);
function renderPhotos(){closePhoto();revoke();const root=$('photos');root.replaceChildren();for(const [i,p] of current.photos.entries()){let row=el('div',undefined,'photo'),im=el('img');im.src=objectURL(p.blob);im.alt='Fotografía '+(i+1);const zoom=btn('',()=>openPhoto(p,i),'photo-zoom');zoom.setAttribute('aria-label','Ampliar fotografía '+(i+1));zoom.append(im);let details=el('div');let l=el('label','Descripción '+(i+1)),t=el('textarea');t.rows=2;t.maxLength=1000;t.value=p.caption||'';t.oninput=()=>{p.caption=t.value;dirty()};l.append(t);const controls=el('div',undefined,'photo-controls'),up=btn('↑',()=>movePhoto(i,-1)),down=btn('↓',()=>movePhoto(i,1));up.disabled=i===0;down.disabled=i===current.photos.length-1;up.setAttribute('aria-label','Mover fotografía hacia arriba');down.setAttribute('aria-label','Mover fotografía hacia abajo');controls.append(up,down);details.append(l,el('p',fmt(p.added),'muted'),controls,btn('Eliminar foto',()=>{if(confirm('¿Eliminar esta fotografía?')){current.photos.splice(i,1);renderPhotos();dirty();save()}},'danger'));row.append(zoom,details);root.append(row)}}
function beforePhoto(e){
 if(!current||busy){e.preventDefault();return}
 const rid=current.id;
 if(timer!=null||savedRevision!==revision){
  e.preventDefault();$('photoStatus').textContent='Guardando incidencia antes de abrir fotografías…';
  save().then(ok=>{if(current?.id===rid)$('photoStatus').textContent=ok?'Incidencia guardada. Pulsa de nuevo Cámara o Galería.':'No se ha podido guardar. Inténtalo de nuevo.'});return
 }
 rememberActive('editor',true);$('photoStatus').textContent='';
}
async function addPhotos(e){
 const target=readActive()?.id,files=Array.from(e.target.files||[]);e.target.value='';
 if(!current)await appReady;
 if(!current||busy||target!==current.id){if(files.length)status('No se pudo asociar la fotografía a la inspección. Abre la incidencia y vuelve a incorporarla.');return}
 if(!files.length){rememberActive('editor',false);return}
 busy=true;try{let count=0;for(const f of files){if(current.photos.length>=20){status('Límite piloto: 20 fotografías por inspección.');break}if(!f.type.startsWith('image/')||f.size>20*1024*1024){status('Se ha omitido un archivo no compatible o superior a 20 MB.');continue}current.photos.push({id:id(),name:f.name,blob:f,added:new Date().toISOString(),caption:''});count++}
 if(count){renderPhotos();dirty();if(await save()){$('photoStatus').textContent='';rememberActive('editor',false)}else $('photoStatus').textContent='No se ha completado el guardado de las fotografías.'}
 else rememberActive('editor',false);
 }finally{busy=false}
}
for(const input of [$('camera'),$('gallery')]){
 input.addEventListener('click',beforePhoto);
 input.addEventListener('change',addPhotos);
 input.addEventListener('cancel',()=>{if(current)rememberActive('editor',false)});
}
function normalizePK(value){const s=value.trim();if(/^\d{1,4}\+$/.test(s))return Number(s.slice(0,-1))+"+000";let m=s.match(/^(\d{1,4})\+(\d{1,3})$/);if(m)return `${Number(m[1])}+${m[2].padStart(3,'0')}`;m=s.match(/^(\d{1,4})[,.](\d{1,3})$/);if(m)return `${Number(m[1])}+${m[2].padEnd(3,'0')}`;if(/^\d{1,7}$/.test(s)){const digits=s.padStart(4,'0');return `${Number(digits.slice(0,-3))}+${digits.slice(-3)}`}return value}
function maskPK(value){if(/^\d{3,6}$/.test(value))return value.slice(0,3)+'+'+value.slice(3);return value}
const pkInput=form.elements.namedItem("pk");
let lastPK='';
pkInput.addEventListener("focus",()=>{lastPK=pkInput.value});
function updatePK(e){
 const raw=pkInput.value;
 if(raw===lastPK)return;
 if(/^\d{3}\+$/.test(lastPK)&&raw===lastPK.slice(0,-1)){pkInput.value=raw.slice(0,-1)}
 else if(!e?.inputType?.startsWith('delete')){
 const formatted=maskPK(raw);
 if(formatted!==raw){pkInput.value=formatted;try{pkInput.setSelectionRange(formatted.length,formatted.length)}catch{}}
 }
 lastPK=pkInput.value;
}
pkInput.addEventListener("input",updatePK);
pkInput.addEventListener("keyup",updatePK);
function finishPK(){const normalized=normalizePK(pkInput.value);if(normalized!==pkInput.value){pkInput.value=normalized;dirty()}lastPK=pkInput.value}
pkInput.addEventListener("change",finishPK);
pkInput.addEventListener("blur",finishPK);

function valid(){pkInput.value=normalizePK(pkInput.value);collect();for(const k of fields){const f=form.elements.namedItem(k);if(f.required&&(!f.value.trim()||!f.checkValidity())){for(let p=f.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;if(f===roadInput&&$('roadManualLabel').hidden){roadChoice.focus()}else{f.reportValidity();f.focus()}status('Completa los campos obligatorios y comprueba el formato del PK (ej. 376+250).');return false}}if(['Estimación pendiente de verificar','DGT (PK estimado, sin verificar)','CartoCiudad (PK próximo, sin verificar)'].includes(current.data.pkSource)){status('El PK se considera provisional y figurará así en el acta.')}return true}
form.onsubmit=async e=>{e.preventDefault();if(busy||!valid())return;current.state='ready';refreshSectionHints();if(await save()){$('print').disabled=false;status('Inspección preparada para revisión técnica. No se ha remitido ni registrado.');preview()}};
$('print').onclick=()=>{if(current?.state==='ready')preview()};$('edit').onclick=()=>{resetSharePanel('review');revoke();renderPhotos();collapseSections();show('editor')};$('printNow').onclick=async()=>{if(!current||current.state!=='ready')return;const button=$('printNow');button.disabled=true;const originalTitle=document.title;try{await Promise.all(Array.from($('report').querySelectorAll('img')).map(im=>im.decode?im.decode().catch(()=>{}):Promise.resolve()));document.title=pdfFilename(current,reportMode).replace(/\.pdf$/,'');window.print()}finally{button.disabled=false;setTimeout(()=>{document.title=originalTitle},1000)}};

let reportMode='acta';
function reportShortRef(r){return ref(r).slice(0,11).toUpperCase()}
function reportDate(d){return d.date?d.date.split('-').reverse().join('/'):'—'}
function pdfFilename(r,mode){
 const safe=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9+_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,80);
 const d=r.data;return [safe(d.date)||'Sin_fecha',safe(normalizeRoad(d.road))||'Sin_carretera',d.pk?'PK'+safe(d.pk):'Sin_PK',safe(d.category)||'Incidencia',reportShortRef(r),mode==='review'?'Revision':'Acta'].join('_')+'.pdf';
}
function reportHeader(root,r,mode){
 const d=r.data,head=el('div',undefined,'report-brand'),logo=el('img');logo.src='rce-icon.svg';logo.alt='RCE';
 const brand=el('div');brand.append(el('strong','Incidencias RCE'),el('p','Unidad de Carreteras del Estado en Almería'));head.append(logo,brand);root.append(head);
 root.append(el('h1',mode==='review'?'REVISIÓN TÉCNICA DE INCIDENCIA':'ACTA DE INSPECCIÓN DE CARRETERAS'));
 const meta=el('div',undefined,'report-meta');meta.append(el('span','Ref.: '+reportShortRef(r)),el('span','Fecha de inspección: '+reportDate(d)));root.append(meta);
 root.append(el('p',mode==='review'?'DOCUMENTO INTERNO · PENDIENTE DE VALIDACIÓN':'DOCUMENTO DE TRABAJO · PENDIENTE DE FIRMA Y REVISIÓN','report-status'));if(r.parentId)root.append(el('p','Visita de seguimiento de AL-'+r.parentId,'report-fineprint'));
}
function reportHeading(root,n,title){root.append(el('h2',n+'  '+title))}
function reportGrid(root,rows){
 const dl=el('dl',undefined,'report-grid');
 for(const [k,v] of rows){const item=el('div',undefined,'report-cell');item.append(el('dt',k),el('dd',v||'—'));dl.append(item)}
 root.append(dl);
}
function reportRows(root,rows){
 const dl=el('dl',undefined,'report-rows');
 for(const [k,v] of rows){if(typeof v!=='string'||!v.trim())continue;const item=el('div',undefined,'report-row');item.append(el('dt',k),el('dd',v));dl.append(item)}
 if(dl.children.length)root.append(dl);
}
function reportFooter(root,r,mode){
 const f=el('div',undefined,'report-end');f.append(el('p','Identificador local completo: '+ref(r),'report-fineprint'),el('p',mode==='review'?'Documento interno no validado ni registrado.':'Documento sin firma electrónica ni registro administrativo.','report-fineprint'));root.append(f);
}
function renderActa(root,r){
 const d=r.data;
 reportHeading(root,'01','IDENTIFICACIÓN Y LOCALIZACIÓN');
 reportGrid(root,[['Carretera',normalizeRoad(d.road)],['Punto kilométrico',d.pk],['Municipio',d.town],['Margen (PK creciente)',d.margin==='Ambos'?'Ambos márgenes':d.margin],['Zona afectada',d.zone],['Vigilante',d.inspector]]);
 const geo=el('div',undefined,'report-geo');
 if(['Estimación pendiente de verificar','DGT (PK estimado, sin verificar)','CartoCiudad (PK próximo, sin verificar)'].includes(d.pkSource))geo.append(el('p','PK estimado, pendiente de verificar.'));
 if(r.gps)geo.append(el('p','GPS de la inspección: '+r.gps.lat.toFixed(6)+', '+r.gps.lon.toFixed(6)+' · precisión estimada ±'+Math.round(r.gps.accuracy)+' m · '+fmt(r.gps.at)));
 if(d.direction&&!['No determinado','Sin determinar'].includes(d.direction))geo.append(el('p','Sentido (dato anterior): '+d.direction));
 if(geo.children.length)root.append(geo);
 reportHeading(root,'02','HECHOS CONSTATADOS');
 root.append(el('p',d.category||'Sin tipo','report-category'),el('p',d.description||'Sin descripción','report-description'));
 if(d.priority&&d.priority!=='Ordinaria')root.append(el('p','Prioridad operativa: '+d.priority,'report-priority'));
 reportHeading(root,'03','ACTUACIONES REALIZADAS');
 const visibility=noticeVisibility(d.notice);
 reportRows(root,[['Aviso realizado',d.notice||'No consta (registro anterior)'],...(visibility.details?[['Destinatario',d.noticeRecipient]]:[]),...(visibility.reference?[['Referencia del escrito',d.noticeReference]]:[]),['Otras actuaciones',d.action],['Autorización administrativa',d.authorization||'No consta'],['Interesado',d.partyStatus||'No consta'],['Datos del interesado',d.party]]);
 reportHeading(root,'04','REPORTAJE FOTOGRÁFICO');
 if(!r.photos.length)root.append(el('p','Sin fotografías incorporadas.','report-small'));
 else{
  for(let i=0;i<r.photos.length;i+=2){
   const row=el('div',undefined,'report-photo-row');
   for(let k=i;k<Math.min(i+2,r.photos.length);k++){
    const p=r.photos[k],f=el('figure'),im=el('img');im.src=objectURL(p.blob);im.alt='Fotografía '+(k+1);
    const caption=el('figcaption');caption.append(el('strong','Fotografía '+(k+1)));
    if(p.caption?.trim())caption.append(el('p',p.caption));
    if(p.added)caption.append(el('p','Incorporada: '+fmt(p.added),'report-photo-time'));
    f.append(im,caption);row.append(f);
   }
   root.append(row);
  }
  root.append(el('p','La hora de incorporación no acredita la fecha de captura.','report-fineprint'));
 }
 const signature=el('div',undefined,'report-signature');signature.append(el('strong','El vigilante de carreteras'),el('div',undefined,'signature-space'),el('p',d.inspector||'—'),el('p','Firma pendiente','report-fineprint'));root.append(signature);
 reportFooter(root,r,'acta');
}
function renderTechnical(root,r){
 const d=r.data;
 reportHeading(root,'01','IDENTIFICACIÓN DE LA INSPECCIÓN');
 reportGrid(root,[['Carretera',normalizeRoad(d.road)],['Punto kilométrico',d.pk],['Municipio',d.town],['Zona afectada',d.zone],['Tipo de incidencia',d.category],['Tipo de carretera',d.roadType==='av'?'Autopista / autovía':d.roadType==='cv'?'Convencional / multicarril':'Sin determinar']]);
 reportHeading(root,'02','REVISIÓN TÉCNICA');
 reportRows(root,[['Referencia normativa',d.legal||'Pendiente de determinar'],...(catalogV22.has(d.category)?[['Referencia orientativa histórica (no calificación)',catalogV22.get(d.category).ref]]:[]),['Calificación provisional',d.classification||'Pendiente de revisión'],['Observaciones',d.review]]);
 reportFooter(root,r,'review');
}
function renderReport(mode){
 if(!current||current.state!=='ready')return;
 reportMode=mode;const r=current,root=$('report');root.replaceChildren();reportHeader(root,r,mode);
 if(mode==='review')renderTechnical(root,r);else renderActa(root,r);
 $('actaView').setAttribute('aria-pressed',String(mode==='acta'));$('reviewView').setAttribute('aria-pressed',String(mode==='review'));
 $('pdfName').textContent='Nombre del PDF: '+pdfFilename(r,mode);resetSharePanel(mode);
}
function preview(){if(!current||current.state!=='ready')return;revoke();renderReport('acta');show('preview')}
$('actaView').onclick=()=>{revoke();renderReport('acta')};
$('reviewView').onclick=()=>{revoke();renderReport('review')};

const toDataURL=b=>new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function exportRecords(records,full=false){try{let out=[];for(const r of records){const photos=[];for(const p of r.photos){const {blob,...rest}=p;photos.push({...rest,dataURL:await toDataURL(blob)})}out.push({...r,photos})}const blob=new Blob([JSON.stringify({format:'uce-incidencias-v2',records:out})],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=`incidencias-${dateLocal()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);if(full){writeBackupPref('last',new Date().toISOString());writeBackupPref('snooze','');refreshBackupReminder(records.length)}status('Copia generada. Comprueba que se ha guardado fuera de la aplicación y custódiala adecuadamente.')}catch(e){status('Error de exportación: '+e.message)}}
$('exportAll').onclick=async()=>exportRecords(await list(),true);
$('importFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>100*1024*1024)throw Error('Copia superior a 100 MB');const j=JSON.parse(await f.text());if(j.format!=='uce-incidencias-v2'||!Array.isArray(j.records)||j.records.length>1000)throw Error('Formato no válido');const existing=new Set((await list()).map(r=>r.id));let rows=[];for(const r of j.records){if(!r||typeof r.id!=='string'||!/^[a-f0-9-]{32,36}$/i.test(r.id)||!r.data||!Array.isArray(r.photos)||r.photos.length>20)throw Error('Registro no válido');if(existing.has(r.id))continue;const data={};for(const k of fields){if(r.data[k]!==undefined&&typeof r.data[k]!=='string')throw Error('Campo no válido');if(r.data[k]!==undefined)data[k]=r.data[k].slice(0,10000)}let photos=[];for(const p of r.photos){if(typeof p.dataURL!=='string'||!/^data:image\/[a-z0-9.+-]+;base64,/i.test(p.dataURL)||p.dataURL.length>28*1024*1024)throw Error('Fotografía no válida');const [h,b64]=p.dataURL.split(',');const raw=atob(b64),arr=Uint8Array.from(raw,c=>c.charCodeAt(0));photos.push({id:id(),name:String(p.name||''),caption:String(p.caption||'').slice(0,1000),added:String(p.added||''),blob:new Blob([arr],{type:h.slice(5,h.indexOf(';'))})})}let gps=null;if(r.gps&&Number.isFinite(r.gps.lat)&&Math.abs(r.gps.lat)<=90&&Number.isFinite(r.gps.lon)&&Math.abs(r.gps.lon)<=180&&Number.isFinite(r.gps.accuracy)&&r.gps.accuracy>=0)gps={lat:r.gps.lat,lon:r.gps.lon,accuracy:r.gps.accuracy,at:String(r.gps.at||'')};rows.push({id:r.id,state:'draft',data,photos,gps,...(typeof r.parentId==='string'&&/^[a-f0-9-]{32,36}$/i.test(r.parentId)?{parentId:r.parentId}:{}),created:new Date().toISOString(),updated:new Date().toISOString()});existing.add(r.id)}if(!confirm(`Importar ${rows.length} inspecciones como borradores, sin sobrescribir las existentes?`))return;await transaction('readwrite',s=>{for(const r of rows)s.add(r)});await renderList();status(`${rows.length} inspecciones importadas.`)}catch(err){status('No se ha importado la copia: '+err.message)}};
function network(){$('network').textContent=navigator.onLine?'Con conexión':'Sin conexión'}window.addEventListener('online',network);window.addEventListener('offline',network);network();function persistOnSuspend(){if(current){rememberActive($('preview').hidden?'editor':'preview');save()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)persistOnSuspend()});window.addEventListener('pagehide',persistOnSuspend);
const appReady=(async()=>{try{
 db=await openDB();const previous=readActive();let recovered=false;
 if(previous?.id){
  const record=await transaction('readonly',s=>s.get(previous.id));
  if(record){
   await edit(record);const sections=Array.from(form.querySelectorAll('.inspection-section'));
   if(Array.isArray(previous.sections))sections.forEach((section,i)=>section.open=!!previous.sections[i]);
   if(previous.photoPending){const section=$('camera').closest('.inspection-section');if(section)section.open=true;$('photoStatus').textContent='Incidencia recuperada. Si la foto no se incorporó, repite la captura o añádela desde Galería.';rememberActive('editor',false)}
   else if(previous.view==='preview'&&record.state==='ready'){preview()}
   else rememberActive('editor',false);
   recovered=true;
  }else clearActive();
 }
 if(!recovered)await renderList();
 $('new').disabled=false;if('serviceWorker'in navigator&&location.protocol!=='file:')configureUpdates().catch(e=>status('Caché offline no disponible: '+e.message))
 }catch(e){$('new').disabled=true;status('No se puede abrir el almacenamiento local: '+e.message)}})();

async function configureUpdates(){
 const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
 const offer=()=>{
  if(!reg.waiting||!navigator.serviceWorker.controller)return;
  if(document.getElementById('updateApp'))return;
  const button=document.createElement('button');button.id='updateApp';button.type='button';button.className='secondary';button.textContent='Nueva versión disponible · Actualizar';
  document.querySelector('main').prepend(button);
  button.onclick=async()=>{
   button.disabled=true;
   if(current&&!(await save())){button.disabled=false;return}
   const worker=reg.waiting;if(!worker){location.reload();return}
   navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
   worker.postMessage({type:'ACTIVATE_UPDATE'});
  };
 };
 reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')offer()})});
 offer();if(navigator.onLine)reg.update().catch(()=>{});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine)reg.update().catch(()=>{})});
}

function refreshSectionHints(){
 if(!current)return;
 const get=k=>form.elements.namedItem(k).value.trim(),pk=get('pk'),road=normalizeRoad(get('road')),margin=get('margin'),n=current.photos.length;
 const items=[
 [[road,pk?'PK '+pk:'',margin&&margin!=='Sin determinar'?'Margen '+margin.toLowerCase():''].filter(Boolean).join(' · ')||'Pendiente de localizar',!!road&&/^\d{1,4}\+\d{3}$/.test(pk)],
 [get('category')||'Pendiente de describir',!!get('category')&&!!get('description')],
 [n?n+' fotografía'+(n===1?' incorporada':'s incorporadas'):'Sin fotografías',n>0],
 [current.state==='ready'?(current.remittance?'Remitida · confirmación manual':'Acta preparada'):'Pendiente de preparar',current.state==='ready']
 ];
 for(const [i,[hint,done]] of items.entries()){$('sectionHint'+(i+1)).textContent=hint;const mark=$('sectionCheck'+(i+1));mark.textContent=done?'✓':'○';mark.classList.toggle('complete',done)}
}
let preparedPdf=null,pdfGeneration=0;
function resetSharePanel(mode){
 pdfGeneration++;preparedPdf=null;$('sharePanel').hidden=mode!=='acta';$('generatePDF').hidden=false;$('generatePDF').disabled=false;$('sharePDF').hidden=true;$('downloadPDF').hidden=true;$('shareStatus').textContent='';refreshRemittance();
}
function refreshRemittance(){
 const sent=current?.remittance;
 $('sentStatus').textContent=sent?'Remisión declarada: '+fmt(sent.at)+' · '+sent.channel:'Sin remisión confirmada.';
 $('markSent').textContent=sent?'Anular confirmación':'Confirmar remisión';
}
$('generatePDF').onclick=async()=>{
 if(!current||current.state!=='ready'||reportMode!=='acta')return;
 const token=++pdfGeneration,record=current,button=$('generatePDF');button.disabled=true;$('shareStatus').textContent='Generando PDF en el dispositivo…';
 try{
  const blob=await createRcePdf($('report'));if(token!==pdfGeneration||current!==record||reportMode!=='acta'||current.state!=='ready')return;
  preparedPdf=new File([blob],pdfFilename(record,'acta'),{type:'application/pdf'});
  let shareable=false;try{shareable=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[preparedPdf]})}catch{}
  $('sharePDF').hidden=!shareable;$('downloadPDF').hidden=false;button.hidden=true;
  $('shareStatus').textContent=shareable?'PDF preparado. Elige WhatsApp, correo u otra aplicación autorizada.':'PDF preparado. Guárdalo y compártelo desde Archivos.';
 }catch(e){if(token===pdfGeneration)$('shareStatus').textContent='No se pudo generar el PDF: '+e.message+'. Utiliza Imprimir / PDF.'}
 finally{if(token===pdfGeneration)button.disabled=false}
};
$('sharePDF').onclick=async()=>{
 if(!preparedPdf||!current||current.state!=='ready'||reportMode!=='acta')return;
 try{await navigator.share({files:[preparedPdf]});$('shareStatus').textContent='Menú de compartir completado. Confirma la remisión solo si has enviado el acta.'}
 catch(e){if(e.name!=='AbortError')$('shareStatus').textContent='No se pudo compartir. Guarda el PDF y envíalo desde Archivos.'}
};
$('downloadPDF').onclick=()=>{
 if(!preparedPdf)return;const url=URL.createObjectURL(preparedPdf),a=el('a');a.href=url;a.download=preparedPdf.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
};
$('markSent').onclick=async()=>{
 if(!current||current.state!=='ready'||reportMode!=='acta')return;
 const record=current,previous=record.remittance;
 if(previous){if(!confirm('¿Anular la confirmación local de remisión?'))return;delete record.remittance}
 else{
  const channel=prompt('Canal autorizado por el que has remitido el acta (WhatsApp, correo u otro):','WhatsApp');
  if(channel===null||!channel.trim())return;
  if(!confirm('¿Confirmas que has remitido esta versión del acta? No acredita recepción ni registro administrativo.'))return;
  record.remittance={at:new Date().toISOString(),channel:channel.trim().slice(0,100)}
 }
 if(!await save()){if(previous)record.remittance=previous;else delete record.remittance;return}
 if(current===record){refreshRemittance();refreshSectionHints()}
};

/* 2.6 — seguimiento, filtros, fotografías y copias */
function stateOf(r){return r.state==='ready'?(r.remittance?'sent':'ready'):'draft'}
function refreshRoadFilter(records){
 const select=$('filterRoad'),previous=select.value;
 const usual=Array.from(roadChoice.options).map(o=>o.value).filter(v=>v&&v!=='__other__');
 const key=v=>String(normalizeRoad(v)||'').trim().toUpperCase();
 const roads=[...new Set([...usual,...records.map(r=>r.data.road)].map(key).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
 select.replaceChildren(new Option('Todas',''),...roads.map(v=>new Option(v,v)));if(roads.includes(previous))select.value=previous;
}
function filterRecords(records){
 const q=$('search').value.trim().toLowerCase(),road=$('filterRoad').value,state=$('filterState').value,type=$('filterType').value,period=$('filterDate').value,today=dateLocal();
 const min=new Date();if(period&&period!=='today')min.setDate(min.getDate()-Number(period)+1);
 const first=period==='today'?today:dateLocal(min);
 return records.filter(r=>{
  const d=r.data,conservation=String(d.category||'').startsWith('Conservación:');
  return (!q||[ref(r),r.parentId,d.road,d.pk,d.category,d.town].join(' ').toLowerCase().includes(q))&&(!road||String(normalizeRoad(d.road)||'').trim().toUpperCase()===road)&&(!state||stateOf(r)===state)&&(!type||(type==='conservacion'?conservation:!conservation&&!!d.category))&&(!period||!!d.date&&d.date>=first&&d.date<=today);
 });
}
for(const k of ['filterRoad','filterState','filterType','filterDate'])$(k).onchange=()=>renderList().catch(e=>status(e.message));
$('clearFilters').onclick=()=>{for(const k of ['filterRoad','filterState','filterType','filterDate','search'])$(k).value='';renderList().catch(e=>status(e.message))};
async function newVisit(parent){
 if(busy||current)return;
 if(!confirm('¿Crear una nueva visita en esta ubicación? Se conservarán la localización y el tipo de incidencia, pero no los hechos, fotografías, GPS ni actuaciones anteriores. Comprueba los datos en campo.'))return;
 const data={date:dateLocal(),time:timeLocal(),inspector:getProfile(),notice:'No, ninguno'};
 for(const k of ['road','pk','margin','town','roadType','zone','category'])if(typeof parent.data[k]==='string')data[k]=parent.data[k];
 if(data.pk)data.pkSource='Estimación pendiente de verificar';
 const now=new Date().toISOString();
 await edit({id:id(),parentId:parent.id,state:'draft',created:now,updated:now,data,gps:null,photos:[]});status('Nueva visita creada. Comprueba la localización y documenta los nuevos hechos.');
}
function closePhoto(){
 const viewer=$('photoViewer');if(viewer.open)viewer.close();$('photoViewerImage').removeAttribute('src');$('photoViewerCaption').textContent='';
}
function openPhoto(p,i){
 $('photoViewerTitle').textContent='Fotografía '+(i+1);$('photoViewerCaption').textContent=p.caption||'';$('photoViewerImage').src=objectURL(p.blob);$('photoViewer').showModal();
}
$('closePhotoViewer').onclick=closePhoto;
$('photoViewer').addEventListener('close',()=>{$('photoViewerImage').removeAttribute('src')});
function movePhoto(i,step){
 if(!current||busy)return;const photos=current.photos,k=i+step;if(k<0||k>=photos.length)return;
 [photos[i],photos[k]]=[photos[k],photos[i]];renderPhotos();dirty();save();
}
function readBackupPref(k){try{return localStorage.getItem('rce-backup-v1-'+k)||''}catch{return ''}}
function writeBackupPref(k,v){try{localStorage.setItem('rce-backup-v1-'+k,v)}catch{}}
function refreshBackupReminder(count){
 const last=readBackupPref('last'),snooze=readBackupPref('snooze'),age=Date.now()-Date.parse(last),due=!last||!Number.isFinite(age)||age>=7*86400000;
 $('backupReminder').hidden=!count||!due||Date.parse(snooze)>Date.now();
 $('backupMessage').textContent=last?'Han pasado 7 días o más desde la última copia generada.':'Todavía no consta una copia de seguridad completa.';
 $('backupSettingsStatus').textContent=last?'Última copia generada: '+fmt(last):'No consta ninguna copia completa generada.';
}
$('backupNow').onclick=async()=>exportRecords(await list(),true);
$('backupLater').onclick=()=>{writeBackupPref('snooze',new Date(Date.now()+86400000).toISOString());$('backupReminder').hidden=true};
$('exportExcel').onclick=async()=>{
 try{
  const records=filterRecords((await list()).sort((a,b)=>b.updated.localeCompare(a.updated)));
  if(!records.length){status('No hay inspecciones que coincidan con los filtros.');return}
  const rows=[['Referencia','Fecha','Carretera','PK','Municipio','Margen','Zona afectada','Tipo de incidencia','Estado documento','Prioridad','Fotografías','Fecha remisión','Canal remisión','Visita de seguimiento de']];
  for(const r of records){const d=r.data,state=stateOf(r);rows.push([ref(r),d.date,normalizeRoad(d.road),d.pk,d.town,d.margin==='Ambos'?'Ambos márgenes':d.margin,d.zone,d.category,state==='sent'?'Remitida (confirmación manual)':state==='ready'?'Preparada':'Borrador',d.priority,String(r.photos.length),state==='sent'?fmt(r.remittance.at):'',state==='sent'?r.remittance.channel:'',r.parentId?'AL-'+r.parentId:''])}
  const blob=makeRceWorkbook(rows),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='Incidencias_RCE_'+dateLocal()+'.xlsx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status('Listado Excel generado: '+records.length+' inspecciones.');
 }catch(e){status('No se pudo generar el Excel: '+e.message)}
};

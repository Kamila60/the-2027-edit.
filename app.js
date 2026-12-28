const $=s=>document.querySelector(s),view=$('#view'),dlg=$('#dlg');
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.flat().filter(Boolean));return e};
const THEMES={cherry:'Cherry Club',strawberry:'Strawberry Milk',matcha:'Matcha Diaries',espresso:'Espresso Club',blue:'Blue Sunday',vanilla:'Vanilla Girl',midnight:'Midnight Muse',lavender:'Lavender Haze'};
let tasks=[],prefs={name:'Kamila',phrase:'The art of becoming.',theme:'cherry'},lastBackup='';
let timer;const say=m=>{$('#status').textContent=m;clearTimeout(timer);timer=setTimeout(()=>$('#status').textContent='',5000)};
async function save(action,ok='Guardado'){try{await action();tasks=await DB.all();render();say(ok);return true}catch(e){say('No se pudo guardar. Tu texto sigue aquí; copia o exporta antes de cerrar.');return false}}
const button=(text,onclick,cls='')=>h('button',{type:'button',textContent:text,onclick,className:cls});
const field=(text,input)=>h('label',{},text,input);
function modal(...kids){dlg.replaceChildren(...kids);dlg.showModal()}
function confirmBox(text,yes){modal(h('p',{textContent:text}),button('Cancelar',()=>dlg.close()),' ',button('Confirmar',async()=>{dlg.close();await yes()},'primary'))}
function edit(t){
 const title=h('input',{value:t?.title||'',maxLength:200,required:true}),date=h('input',{type:'date',value:t?t.date:U.localISO()}),cat=h('input',{value:t?.category||'',maxLength:40}),pri=h('input',{type:'checkbox',checked:!!t?.priority});
 let dirty=false;const close=()=>{if(!dirty||close.armed)return dlg.close();close.armed=true;say('Hay cambios sin guardar. Pulsa Cancelar otra vez para descartarlos.')};
 const form=h('form',{oninput:()=>{dirty=true;close.armed=false},onsubmit:async e=>{e.preventDefault();if(!title.value.trim())return say('Escribe un título.');const now=new Date().toISOString();
  if(await save(()=>DB.put({id:t?.id||Date.now().toString(36)+Math.random().toString(36).slice(2),type:'task',title:title.value.trim(),date:date.value,category:cat.value.trim(),priority:pri.checked,done:t?.done||false,createdAt:t?.createdAt||now,updatedAt:now})))dlg.close()}},
  h('h2',{textContent:t?'Editar tarea':'Nueva tarea'}),field('Título',title),field('Fecha (opcional)',date),field('Categoría',cat),field('Prioridad',pri),button('Cancelar',close),' ',h('button',{textContent:'Guardar tarea',className:'primary'}));
 dlg.oncancel=e=>{if(dirty){e.preventDefault();close()}};modal(form)}
function list(items,empty,manage){if(!items.length)return h('p',{textContent:empty});
 return h('ul',{},items.map(t=>h('li',{className:t.done?'done':''},
  h('input',{type:'checkbox',checked:t.done,ariaLabel:'Completar '+t.title,onchange:()=>save(()=>DB.put({...t,done:!t.done,updatedAt:new Date().toISOString()}))}),
  h('span',{textContent:t.title},h('small',{textContent:[t.date,t.category,t.priority?'Prioridad':''].filter(Boolean).join(', ')})),
  manage&&button('Editar',()=>edit(t)),manage&&button('Eliminar',()=>confirmBox(`¿Eliminar «${t.title}»?`,()=>save(()=>DB.remove(t.id),'Tarea eliminada'))))))}
const block=(title,...kids)=>h('section',{},h('h2',{textContent:title}),...kids);
function home(){const d=new Date(),hr=d.getHours(),today=U.localISO(d),open=tasks.filter(t=>!t.done),due=tasks.filter(t=>t.date===today),p=U.yearProgress(d);
 return [h('p',{textContent:d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}),h('h1',{textContent:`${hr<12?'Buenos días':hr<19?'Buenas tardes':'Buenas noches'}, ${prefs.name}`}),h('p',{className:'quote',textContent:prefs.phrase}),button('Agregar tarea',()=>edit(),'primary'),
 h('div',{className:'grid'},block('Tres prioridades',list(open.filter(t=>t.priority).slice(0,3),'Marca una tarea como prioridad y aparecerá aquí.')),
  block('Para hoy',list(due,'No hay tareas para hoy.'),due.length?h('p',{textContent:`${U.percent(due)} % completado`}):''),
  block('Pendientes',list(open.slice(0,6),'Todo en calma. Agrega tu primera tarea.')),
  block('Tu 2027',h('progress',{max:100,value:p,ariaLabel:'Avance del año'}),h('p',{textContent:d.getFullYear()<2027?'El año comienza el 1 de enero.':`${p} % del año recorrido`})))]}
function taskPage(){return [h('h1',{textContent:'Tareas'}),button('Agregar tarea',()=>edit(),'primary'),list([...tasks].sort((a,b)=>a.done-b.done||(a.date||'9999').localeCompare(b.date||'9999')),'Aún no hay tareas.',true)]}
function settings(){
 const name=h('input',{value:prefs.name,maxLength:40}),phrase=h('input',{value:prefs.phrase,maxLength:120}),theme=h('select',{},Object.entries(THEMES).map(([v,t])=>h('option',{value:v,textContent:t,selected:v===prefs.theme})));
 const out=h('textarea',{rows:6,readOnly:true,hidden:true,ariaLabel:'Respaldo en texto'}),file=h('input',{type:'file',accept:'.json,application/json'}),replace=h('input',{type:'checkbox'});
 const exportAll=async()=>{out.value=JSON.stringify({app:'the-2027-edit',schema:1,exportedAt:new Date().toISOString(),prefs,records:tasks});out.hidden=false;
  const a=h('a',{href:URL.createObjectURL(new Blob([out.value],{type:'application/json'})),download:`2027-edit-${U.localISO()}.json`});a.click();
  try{lastBackup=U.localISO();await DB.setMeta('lastBackup',lastBackup)}catch{}say('Si no se descargó el archivo, copia el texto y guárdalo como .json.')};
 const importIt=async()=>{const f=file.files[0];if(!f)return say('Elige un archivo.');if(f.size>5e6)return say('El archivo supera 5 MB.');let b;try{b=U.parseBackup(await f.text())}catch(e){return say(e.message)}
  confirmBox(replace.checked?`Se borrarán tus ${tasks.length} tareas y quedarán las ${b.records.length} del respaldo.`:`Se combinarán ${b.records.length} tareas; si se repiten, gana la más reciente.`,()=>save(()=>DB.import(b.records,replace.checked),'Respaldo importado'))};
 return [h('h1',{textContent:'Ajustes'}),h('div',{className:'grid'},block('Tu edición',field('Nombre',name),field('Frase personal',phrase),field('Tema',theme),button('Guardar cambios',()=>save(async()=>{const next={name:name.value.trim()||'Kamila',phrase:phrase.value.trim(),theme:theme.value};await DB.setMeta('prefs',next);prefs=next}),'primary')),
  block('Respaldos',h('p',{textContent:`Último respaldo: ${lastBackup||'ninguno'}. Tus datos viven solo en este navegador; si borras sus datos, se pierden. El respaldo no va cifrado.`}),button('Exportar todo',exportAll),out,field('Importar respaldo',file),field('Reemplazar en lugar de combinar',replace),button('Importar',importIt)))]}
function render(){document.documentElement.dataset.theme=THEMES[prefs.theme]?prefs.theme:'cherry';const r=location.hash.slice(1),key=['tareas','ajustes'].includes(r)?r:'inicio';
 view.replaceChildren(...({inicio:home,tareas:taskPage,ajustes:settings})[key]());
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
(async()=>{try{tasks=await DB.all();prefs={...prefs,...await DB.getMeta('prefs')};lastBackup=await DB.getMeta('lastBackup')||'';addEventListener('hashchange',render);render()}
catch{view.textContent='No se pudo abrir el almacenamiento. Revisa que no estés en navegación privada y recarga. No se borró nada.'}})();

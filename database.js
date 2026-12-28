(function(g){
let dbp;
const open=()=>dbp||(dbp=new Promise((ok,no)=>{const q=indexedDB.open('the-2027-edit',1);
 q.onupgradeneeded=e=>{if(e.oldVersion<1){q.result.createObjectStore('records',{keyPath:'id'});q.result.createObjectStore('meta',{keyPath:'key'})}};
 q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();ok(q.result)};q.onerror=()=>{dbp=null;no(q.error)}}));
async function run(store,mode,fn){const db=await open();return new Promise((ok,no)=>{const t=db.transaction(store,mode);let r;
 t.oncomplete=()=>ok(r&&r.result);t.onabort=t.onerror=()=>no(t.error||Error('Error de almacenamiento'));
 try{r=fn(t.objectStore(store))}catch(e){t.abort();no(e)}})}
g.DB={all:()=>run('records','readonly',s=>s.getAll()),put:r=>run('records','readwrite',s=>s.put(r)),remove:id=>run('records','readwrite',s=>s.delete(id)),
 getMeta:async k=>(await run('meta','readonly',s=>s.get(k)))?.value,setMeta:(key,value)=>run('meta','readwrite',s=>s.put({key,value})),
 // Una sola transacción: se importa todo o nada
 async import(list,replace){const old=new Map((await this.all()).map(r=>[r.id,r]));await run('records','readwrite',s=>{if(replace)s.clear();for(const r of list)if(replace||!old.has(r.id)||r.updatedAt>old.get(r.id).updatedAt)s.put(r)})}};
})(globalThis);

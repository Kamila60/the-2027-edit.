// Ejecutar: npm i fake-indexeddb && node tests/test.js
require('fake-indexeddb/auto');require('../utils.js');require('../database.js');const assert=require('assert');
const t={id:'a',type:'task',title:'x',date:'2028-02-29',category:'',priority:false,done:false,createdAt:'2027-01-01T00:00:00Z',updatedAt:'2027-01-01T00:00:00Z'};
const backup=r=>JSON.stringify({app:'the-2027-edit',schema:1,records:r});
(async()=>{
 await DB.put(t);await DB.put({...t,title:'y'});let a=await DB.all();assert(a.length===1&&a[0].title==='y');console.log('OK crear y editar sin duplicar');
 assert.equal(U.percent([{done:true},{done:false}]),50);assert.equal(U.percent([]),0);console.log('OK progreso');
 await DB.remove('a');assert.equal((await DB.all()).length,0);console.log('OK eliminar');
 assert(U.validDate('2028-02-29')&&!U.validDate('2027-02-29'));console.log('OK bisiesto');
 await DB.import(U.parseBackup(backup([t])).records,false);await DB.import([t],false);assert.equal((await DB.all()).length,1);console.log('OK importar válido sin duplicados');
 assert.throws(()=>U.parseBackup('{'));assert.throws(()=>U.parseBackup(backup([{id:1}])));console.log('OK rechazar corrupto');
 await assert.rejects(DB.import([{...t,id:'b'},{sinId:1}],true));assert.equal((await DB.all())[0].id,'a');console.log('OK fallo de importación conserva datos');
})().catch(e=>{console.error(e);process.exit(1)});

(function(g){
const pad=n=>String(n).padStart(2,'0');
const localISO=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const validDate=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const [y,m,d]=s.split('-').map(Number);return localISO(new Date(y,m-1,d))===s};
const yearProgress=(d,year=2027)=>{const a=Date.UTC(year,0,1),n=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),len=(Date.UTC(year+1,0,1)-a)/864e5;return Math.round(Math.min(len,Math.max(0,(n-a)/864e5+1))/len*100)};
const percent=t=>t.length?Math.round(t.filter(x=>x.done).length/t.length*100):0;
const validRecord=r=>!!r&&r.type==='task'&&typeof r.id==='string'&&r.id!==''&&typeof r.title==='string'&&r.title.trim()!==''&&r.title.length<=200&&typeof r.done==='boolean'&&typeof r.priority==='boolean'&&typeof r.category==='string'&&(r.date===''||validDate(r.date))&&!isNaN(Date.parse(r.createdAt))&&!isNaN(Date.parse(r.updatedAt));
function parseBackup(text){let b;try{b=JSON.parse(text)}catch{throw Error('El archivo no es un JSON válido.')}
 if(!b||b.app!=='the-2027-edit'||b.schema!==1||!Array.isArray(b.records)||!b.records.every(validRecord)||new Set(b.records.map(r=>r.id)).size!==b.records.length)throw Error('El respaldo está dañado o no es compatible. No se cambió nada.');return b}
g.U={localISO,validDate,yearProgress,percent,validRecord,parseBackup};
})(globalThis);

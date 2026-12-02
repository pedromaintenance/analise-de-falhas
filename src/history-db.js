import Dexie from 'dexie';
import {MAX_CASES,newCase,reviseCase} from './history-contract.js';
// Distinct database name; no sync, no cloud, no automatic opening.
export const DB_NAME='pm-fault-intelligence-investigations-v1';
export function createHistoryDB(){
 const db=new Dexie(DB_NAME,{autoOpen:false,addons:[]});
 db.version(1).stores({cases:'++id, asset, status, updatedAt'});
 db.on('versionchange',()=>db.close());
 return {
  open:()=>db.open(),
  close:()=>db.close(),
  list:()=>db.cases.orderBy('updatedAt').reverse().toArray(),
  save:(snapshot,input)=>db.transaction('rw',db.cases,async()=>{if(await db.cases.count()>=MAX_CASES)throw Error('Limite de 500 investigações. Exporte ou exclua uma antes de salvar.');return db.cases.add(newCase(snapshot,input))}),
  update:(id,revision,input)=>db.transaction('rw',db.cases,async()=>{const old=await db.cases.get(id);if(!old)throw Error('Investigação não encontrada.');if(old.revision!==revision)throw Error('Registro alterado em outra aba. Atualize o histórico.');await db.cases.put(reviseCase(old,input));}),
  remove:(id,revision)=>db.transaction('rw',db.cases,async()=>{const old=await db.cases.get(id);if(!old||old.revision!==revision)throw Error('Registro alterado ou excluído. Atualize o histórico.');await db.cases.delete(id)}),
  clear:()=>db.cases.clear()
 };
}

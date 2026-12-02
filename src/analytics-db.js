import * as duckdb from '@duckdb/duckdb-wasm';
import wasmURL from '@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url';
import workerURL from '@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url';
import {Table,vectorFromArray,Utf8,Float64} from 'apache-arrow';
import {QUERIES,SUMMARY_SQL,jsSummary,compareSummary} from './sql-contract.js';

const textFields=['asset','tag','model','machine','family','code','source','system','severity','utc_day'];
const numberFields=['alarm_count','high_count','medium_count','low_count'];
export function toArrow(rows){
 return new Table(Object.fromEntries([...textFields.map(k=>[k,vectorFromArray(rows.map(r=>r[k]),new Utf8())]),...numberFields.map(k=>[k,vectorFromArray(rows.map(r=>r[k]),new Float64())])]));
}
function unpack(table){
 const keys=table.schema.fields.map(f=>f.name);
 return table.toArray().map(row=>Object.fromEntries(keys.map(k=>[k,typeof row[k]==='bigint'?Number(row[k]):row[k]])));
}
export async function runAnalytics(rows,key){
 if(!Object.hasOwn(QUERIES,key))throw Error('Consulta não autorizada.');
 if(!rows.length)throw Error('Não há agrupamentos no recorte.');
 const worker=new Worker(workerURL);
 const db=new duckdb.AsyncDuckDB(new duckdb.VoidLogger(),worker);
 let conn;
 try{
  await db.instantiate(wasmURL);
  conn=await db.connect();
  // No arbitrary SQL, URL reads, extension installs, persistent files or external tables.
  await conn.query('SET autoinstall_known_extensions=false');
  await conn.query('SET autoload_known_extensions=false');
  await conn.query('SET enable_external_access=false');
  await conn.insertArrowTable(toArrow(rows),{name:'pm_clusters',create:true});
  const summary=unpack(await conn.query(SUMMARY_SQL))[0];
  const result=await conn.query(QUERIES[key].sql);
  return {summary,checks:compareSummary(jsSummary(rows),summary),columns:result.schema.fields.map(f=>f.name),rows:unpack(result)};
 }finally{
  if(conn){try{await conn.close()}catch{}}
  try{await db.terminate()}finally{worker.terminate()}
 }
}

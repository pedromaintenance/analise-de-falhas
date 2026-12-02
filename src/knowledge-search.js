import MiniSearch from 'minisearch';
const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const fields=['make','model','machine','type','code','cid','fmi','eid','spn','ec','desc','ecm','system','condition'];
const tokenize=s=>normalize(s).match(/[a-z0-9]+(?:[.-][a-z0-9]+)*/g)||[];
export function createKnowledgeIndex(){
 let source=null,docs=[],index=null;
 function set(rows){if(rows===source)return;source=rows;docs=rows.map((r,id)=>({id,...Object.fromEntries(fields.map(k=>[k,String(r[k]??'')]))}));index=new MiniSearch({fields,storeFields:[],tokenize,processTerm:normalize});index.addAll(docs)}
 function search(rows,q,facets={},mode='smart'){
  set(rows);const query=normalize(q);
  const allowed=d=>Object.entries(facets).every(([key,value])=>!value||d[key]===String(value));
  if(!query)return docs.filter(allowed).map(d=>rows[d.id]);
  if(mode==='exact')return docs.filter(d=>allowed(d)&&normalize(fields.map(k=>d[k]).join(' ')).includes(query)).map(d=>rows[d.id]);
  const terms=tokenize(query);
  if(!terms.length)return [];
  // A query containing a numeric token must never fuzz digits or silently drop them.
  const numeric=terms.filter(t=>/\d/.test(t));
  const strictCodes=/\b(cid|fmi|eid|spn|ec)\b/.test(query)||numeric.length>0;
  const exactTerms=new Set(numeric);
  const explicit=[...query.matchAll(/\b(cid|fmi|eid|spn|ec)\s*[:#-]?\s*(\d+)\b/g)].map(m=>[m[1],m[2]]);
  const results=index.search(query,{combineWith:'AND',boost:{code:6,cid:5,fmi:4,eid:5,spn:5,ec:4,model:3,system:2,desc:2,ecm:2},prefix:term=>!strictCodes&&term.length>=3,fuzzy:term=>!strictCodes&&term.length>=5?0.2:false,filter:r=>{const d=docs[r.id];if(!allowed(d)||!explicit.every(([field,value])=>normalize(d[field])===value))return false;return [...exactTerms].every(t=>fields.some(k=>tokenize(d[k]).includes(t))) }});
  return results.map(r=>rows[r.id]);
 }
 function reset(){source=null;docs=[];index=null}
 return {search,reset};
}

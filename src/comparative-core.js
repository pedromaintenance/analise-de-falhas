function pmMatrixDimension(r,kind,labelAsset){
 if(kind==='asset')return {key:r.asset,label:labelAsset(r.asset)};
 if(kind==='day'){const d=new Date(r.time).toISOString().slice(0,10);return {key:d,label:d}}
 if(kind==='code')return {key:JSON.stringify([r.type,r.code,r.ecm,r.ec||'',r.desc||'']),label:[r.type,r.code,r.ecm,r.ec?'EC '+r.ec:'',r.desc].filter(Boolean).join(' · ')};
 const value=String(r[kind]||'Não informado');return {key:value,label:value};
}
function pmMatrixBuild(rows,xDim,sDim,metric,labelAsset,selected=null,maxX=40,maxS=8,order='label'){
 const xMap=new Map(),sMap=new Map(),cells=new Map(),assets=new Set();
 let unknown=0,matched=0;
 for(const r of rows){
  const x=pmMatrixDimension(r,xDim,labelAsset),s=pmMatrixDimension(r,sDim,labelAsset);
  if(selected&&!selected.has(s.key))continue;
  matched++;assets.add(r.asset);xMap.set(x.key,x);sMap.set(s.key,s);
  const v=metric==='presence'||metric==='clusters'?1:r[({counts:'count',high:'l3',medium:'l2',low:'l1'})[metric]];
  let map=cells.get(x.key);if(!map){map=new Map();cells.set(x.key,map)}
  let c=map.get(s.key);if(!c){c={value:0,known:0,unknown:0};map.set(s.key,c)}
  if(typeof v!=='number'||!Number.isFinite(v)||v<0){unknown++;c.unknown++}
  else{c.known++;c.value=metric==='presence'?1:c.value+v}
 }
 const xTotals=new Map(),sTotals=new Map();let total=0;
 for(const [x,map] of cells)for(const [s,c] of map){xTotals.set(x,(xTotals.get(x)||0)+c.value);sTotals.set(s,(sTotals.get(s)||0)+c.value);total+=c.value}
 const cmp=(a,b)=>a.label.localeCompare(b.label,'pt-BR',{numeric:true});
 const allX=[...xMap.values()].sort((a,b)=>order==='volume'?((xTotals.get(b.key)||0)-(xTotals.get(a.key)||0)||cmp(a,b)):cmp(a,b));
 const allS=[...sMap.values()].sort((a,b)=>(sTotals.get(b.key)||0)-(sTotals.get(a.key)||0)||cmp(a,b));
 const xs=allX.slice(0,maxX),ss=allS.slice(0,maxS);
 const cell=(x,s)=>cells.get(x)?.get(s)||{value:0,known:0,unknown:0};
 const visibleTotal=xs.reduce((a,x)=>a+ss.reduce((b,s)=>b+cell(x.key,s.key).value,0),0);
 return {xs,ss,allX,allS,cell,cells,total,visibleTotal,unknown,matched,assets:assets.size};
}
export {pmMatrixDimension,pmMatrixBuild};

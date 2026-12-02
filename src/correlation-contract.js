// Source-qualified codes prevent conflating identical numbers from different ECMs.
export function correlationKey(r){return [r.model||'Modelo não informado',r.ecm||'Fonte não informada',r.type||'Família não informada',r.code||'Código não informado'].join(' · ')}
export function correlate(rows,minutes,cap=150000){
 const byAsset=new Map(),pairs=new Map();let examined=0,truncated=false;
 if(!Number.isFinite(minutes)||minutes<=0)throw Error('Janela inválida.');
 for(const r of rows){if(!byAsset.has(r.asset))byAsset.set(r.asset,[]);byAsset.get(r.asset).push(r)}
 outer:for(const [asset,arr] of byAsset){arr.sort((a,b)=>a.time-b.time);for(let i=0;i<arr.length;i++){const a=arr[i],ka=correlationKey(a);for(let j=i+1;j<arr.length&&arr[j].time-a.time<=minutes*60000;j++){if(examined>=cap){truncated=true;break outer}examined++;const b=arr[j],kb=correlationKey(b);if(ka===kb)continue;const names=[ka,kb].sort(),key=JSON.stringify(names);let p=pairs.get(key);if(!p){p={a:names[0],b:names[1],assetSet:new Set(),n:0,min:Infinity,max:0};pairs.set(key,p)}p.assetSet.add(asset);p.n++;const delta=(b.time-a.time)/60000;p.min=Math.min(p.min,delta);p.max=Math.max(p.max,delta)}}}
 return {pairs:[...pairs.values()].map(p=>({a:p.a,b:p.b,assets:p.assetSet.size,n:p.n,min:p.min,max:p.max})).sort((a,b)=>b.assets-a.assets||b.n-a.n||a.a.localeCompare(b.a)||a.b.localeCompare(b.b)),examined,truncated}
}
export function graphProjection(pairs,limit=40,sort='assets'){
 const ordered=[...pairs].sort((a,b)=>sort==='pairs'?b.n-a.n||b.assets-a.assets||a.a.localeCompare(b.a):b.assets-a.assets||b.n-a.n||a.a.localeCompare(b.a));
 const selected=ordered.slice(0,Math.max(1,Math.min(100,Number(limit)||40)));
 const nodes=new Map(),edges=[];
 const add=key=>{if(!nodes.has(key))nodes.set(key,{id:'n'+nodes.size,label:key,degree:0});return nodes.get(key)};
 for(const p of selected){const a=add(p.a),b=add(p.b);a.degree++;b.degree++;edges.push({id:'e'+edges.length,source:a.id,target:b.id,pairs:p.n,assets:p.assets,min:p.min,max:p.max,a:p.a,b:p.b})}
 return {nodes:[...nodes.values()],edges,total:pairs.length};
}

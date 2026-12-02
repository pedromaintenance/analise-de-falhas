export const STATUS=['Aberta','Em investigação','Aguardando evidência','Encaminhada','Concluída'];
export const MAX_CASES=500,MAX_EVIDENCE=50;
const str=(v,max=400)=>String(v??'').trim().slice(0,max);
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
const date=v=>Number.isFinite(v)?new Date(v).toISOString():'';
export function makeSnapshot(rows,groups,context){
 if(!rows.length)throw Error('Selecione um equipamento com registros no recorte.');
 if(rows.some(r=>r.asset!==context.asset))throw Error('O recorte contém equipamentos diferentes.');
 const sum=k=>rows.reduce((s,r)=>s+count(r[k]),0);
 const evidence=groups.filter(g=>g.asset===context.asset);
 return {version:1,asset:str(context.asset),tag:str(context.tag),serial:str(rows[0].serial||context.asset),model:str(rows[0].model),demo:!!context.demo,from:str(context.from,30),to:str(context.to,30),filters:str(context.filters,1500),clusters:rows.length,alarmCount:sum('count'),high:sum('l3'),medium:sum('l2'),low:sum('l1'),native:rows.some(r=>r.l1!==undefined),evidenceCount:evidence.length,evidence:evidence.slice(0,MAX_EVIDENCE).map(g=>({code:str(g.code),source:str(g.ecm),system:str(g.system),priority:str(g.priority),clusters:count(g.n),first:date(g.first),last:date(g.last)}))};
}
export function editable(input){
 const title=str(input.title,160);if(!title)throw Error('Informe um título.');
 if(!STATUS.includes(input.status))throw Error('Status inválido.');
 return {title,status:input.status,hypothesis:str(input.hypothesis,4000),notes:str(input.notes,8000),nextAction:str(input.nextAction,4000),reference:str(input.reference,160)};
}
export function newCase(snapshot,input,now=Date.now()){
 if(!snapshot?.asset||!snapshot.clusters)throw Error('Evidência ausente.');
 return {...editable(input),snapshot,asset:snapshot.asset,createdAt:now,updatedAt:now,revision:1};
}
export function reviseCase(existing,input,now=Date.now()){return {...existing,...editable(input),updatedAt:now,revision:existing.revision+1}}

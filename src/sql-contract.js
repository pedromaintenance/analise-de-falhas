// Only explicitly allowed fields cross the SQL boundary. Customer TAG/series are local; no address or free text.
export const SQL_MAX_ROWS=250000;
const string=v=>String(v??'');
const number=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
export function projectSQLRows(rows){
 if(rows.length>SQL_MAX_ROWS)throw Error('Recorte excede 250 mil agrupamentos; restrinja os filtros.');
 return rows.map(r=>({asset:string(r.asset),tag:string(r.tag),model:string(r.model),machine:string(r.machine),family:string(r.type),code:string(r.code),source:string(r.ecm),system:string(r.system),severity:string(r.severity),utc_day:new Date(r.time).toISOString().slice(0,10),alarm_count:number(r.count),high_count:number(r.l3),medium_count:number(r.l2),low_count:number(r.l1)}));
}
export function jsSummary(rows){
 const total=key=>rows.reduce((a,r)=>a+(r[key]??0),0);
 return {clusters:rows.length,assets:new Set(rows.map(r=>r.asset)).size,alarm_count:total('alarm_count'),high_count:total('high_count'),medium_count:total('medium_count'),low_count:total('low_count'),native_clusters:rows.filter(r=>r.high_count!==null&&r.medium_count!==null&&r.low_count!==null).length};
}
export function compareSummary(js,sql){
 return Object.keys(js).map(key=>({key,js:js[key],sql:sql[key],equal:Number.isSafeInteger(js[key])&&Number.isSafeInteger(sql[key])&&js[key]===sql[key]}));
}
const metrics="count(*)::DOUBLE AS clusters, coalesce(sum(alarm_count),0)::DOUBLE AS alarm_count, coalesce(sum(high_count),0)::DOUBLE AS high_count, coalesce(sum(medium_count),0)::DOUBLE AS medium_count, coalesce(sum(low_count),0)::DOUBLE AS low_count";
export const SUMMARY_SQL="SELECT "+metrics+", count(DISTINCT asset)::DOUBLE AS assets, count(*) FILTER (WHERE high_count IS NOT NULL AND medium_count IS NOT NULL AND low_count IS NOT NULL)::DOUBLE AS native_clusters FROM pm_clusters";
const group=(fields,order='clusters DESC')=>"SELECT "+fields+", "+metrics+" FROM pm_clusters GROUP BY "+fields+" ORDER BY "+order+", "+fields+" LIMIT 500";
export const QUERIES=Object.freeze({
 assets:{label:'Carga por ativo e modelo',sql:group('asset, tag, model')},
 models:{label:'Modelos e categorias',sql:group('model, machine')},
 codes:{label:'Códigos por família e fonte',sql:group('family, code, source')},
 systems:{label:'Sistemas por modelo',sql:group('system, model')},
 source:{label:'ECM × sistema',sql:group('source, system')},
 days:{label:'Evolução diária UTC',sql:group('utc_day','utc_day DESC')},
 severity:{label:'Severidade máxima do agrupamento',sql:group('severity')}
});
export const SQL_LABELS=Object.freeze({clusters:'Agrupamentos',assets:'Ativos distintos',alarm_count:'Contagem informada',high_count:'Contador alto',medium_count:'Contador médio',low_count:'Contador baixo',native_clusters:'Agrupamentos com três contadores',asset:'Número de série / ID',tag:'TAG',model:'Modelo',machine:'Categoria',family:'Família',code:'Código',source:'Fonte / ECM',system:'Sistema proposto',utc_day:'Dia UTC (início)',severity:'Severidade máxima'});

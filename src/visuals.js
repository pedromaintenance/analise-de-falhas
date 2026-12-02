import {createCharts,rankingOption,severityOption,trendOption,heatOption} from './charts.js';
import {createTables} from './tables.js';
import './visuals.css';
export function createVisuals(){
 const charts=createCharts(),tables=createTables();let actions={};
 function connect(a){actions=a}
 function update(s){
  const mobile=window.matchMedia('(max-width:760px)').matches;
  if(s.section==='overview'){
   charts.show('trend',trendOption(s.rows),p=>{if(p.componentType==='series'&&p.name)actions.date?.(p.name)},mobile?280:320,s.rows.length);
   charts.show('sevchart',severityOption(s.sev),p=>{if(p.componentType==='series')actions.filter?.('severity',p.name)},290,s.sev.some(x=>x[1]>0));
   charts.show('pareto',rankingOption(s.rankings.pareto,s.total,true,mobile),p=>{if(p.componentType==='series')actions.code?.(p.name)},mobile?350:330,s.rankings.pareto.length);
   for(const [id,key] of [['rank','asset'],['systems','system'],['models','model'],['ecms','ecm']]){
    const items=s.rankings[id];const labelMap=new Map(s.assets.map(a=>[a.asset,a.label||a.asset]));const opts=rankingOption(items,s.total,false,mobile);if(id==='rank')opts.yAxis.axisLabel.formatter=v=>{const label=labelMap.get(v)||v;return label.length>32?label.slice(0,31)+'…':label};if(id==='rank')opts.tooltip.formatter=ps=>{const p=Array.isArray(ps)?ps[0]:ps;return (labelMap.get(p.name)||p.name)+' · '+Number(p.value).toLocaleString('pt-BR')};charts.show(id,opts,p=>{if(p.componentType==='series')actions.filter?.(key,p.name)},Math.max(240,Math.min(12,items.length)*26+50),items.length);
   }
   charts.show('heat',heatOption(s.rows,s.assets,s.endRef),p=>{if(p.componentType==='series'){const [x,y]=p.value;const d=new Date(s.endRef-1-(6-x)*86400000).toISOString().slice(0,10);actions.heat?.(s.assets[y]?.asset,d)}},Math.max(260,Math.min(12,s.assets.length)*25+100),s.assets.length);
  }
  if(s.section==='dossier'){
   for(const id of ['pmDossierSystems','pmDossierCodes']){
    const items=s.rankings[id];charts.show(id,rankingOption(items,0,false,mobile),id==='pmDossierCodes'?p=>{if(p.componentType==='series')actions.dossierCode?.(p.name)}:null,Math.max(240,Math.min(12,items.length)*26+50),items.length);
   }
  }
  tables.show(s.section,s.tableRows);
 }
 function reset(){charts.reset();tables.reset()}
 return {connect,update,reset};
}

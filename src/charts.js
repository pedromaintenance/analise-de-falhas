import * as echarts from 'echarts/core';
import {BarChart,LineChart,PieChart,HeatmapChart} from 'echarts/charts';
import {GridComponent,TooltipComponent,LegendComponent,DataZoomComponent,VisualMapComponent,ToolboxComponent,AriaComponent} from 'echarts/components';
import {CanvasRenderer} from 'echarts/renderers';
echarts.use([BarChart,LineChart,PieChart,HeatmapChart,GridComponent,TooltipComponent,LegendComponent,DataZoomComponent,VisualMapComponent,ToolboxComponent,AriaComponent,CanvasRenderer]);

const gold='#C3942C', muted='#A9ABB0', axis='#41464E', severity=['Alta','Média','Baixa','Desconhecida'], colors=['#FF7375','#F5C65D','#78CA9D','#A5A8B0'];
const number=v=>Number(v).toLocaleString('pt-BR');
const clip=(v,n=27)=>String(v).length>n?String(v).slice(0,n-1)+'…':String(v);
const common=()=>({animation:false,backgroundColor:'transparent',textStyle:{color:muted,fontFamily:'system-ui, sans-serif'},aria:{enabled:true},tooltip:{trigger:'axis',renderMode:'richText',confine:true,backgroundColor:'#24282E',borderColor:axis,textStyle:{color:'#F5F3ED',fontSize:12}},grid:{left:10,right:15,top:35,bottom:35,containLabel:true},toolbox:{show:false}});
const cat=(data,extra={})=>({type:'category',data,axisLine:{lineStyle:{color:axis}},axisLabel:{color:muted,fontSize:11},...extra});
const val=(extra={})=>({type:'value',minInterval:1,axisLabel:{color:muted,fontSize:10,formatter:v=>number(v)},splitLine:{lineStyle:{color:'#30343A'}},...extra});
export function rankingOption(items,total=0,pareto=false,mobile=false){
 const list=items.slice(0,12),labels=list.map(x=>x[0]),values=list.map(x=>x[1]);
 const base=common();
 if(pareto){
  let acc=0;const percent=values.map(v=>{acc+=v;return total?100*acc/total:0});
  return {...base,grid:{left:10,right:15,top:32,bottom:mobile?65:50,containLabel:true},legend:{top:0,textStyle:{color:muted},data:['Quantidade','Acumulado (%)']},xAxis:cat(labels,{axisLabel:{color:muted,rotate:35,interval:0,formatter:v=>clip(v,mobile?13:22)}}),yAxis:[val(),val({min:0,max:100,minInterval:undefined,axisLabel:{color:muted,formatter:'{value}%'},splitLine:{show:false}})],series:[{name:'Quantidade',type:'bar',data:values,itemStyle:{color:gold},barMaxWidth:40},{name:'Acumulado (%)',type:'line',yAxisIndex:1,data:percent.map(v=>Math.round(v*10)/10),symbolSize:5,itemStyle:{color:'#86C7FF'},lineStyle:{width:2}}]};
 }
 return {...base,grid:{left:8,right:45,top:12,bottom:22,containLabel:true},xAxis:val(),yAxis:cat(labels,{inverse:true,axisLabel:{color:muted,fontSize:10,formatter:v=>clip(v,mobile?17:28)}}),series:[{type:'bar',data:values,itemStyle:{color:gold,borderRadius:[0,3,3,0]},barMaxWidth:18,label:{show:true,position:'right',color:muted,fontSize:10,formatter:p=>number(p.value)}}]};
}
export function severityOption(items){
 return {...common(),color:colors,tooltip:{trigger:'item',renderMode:'richText',confine:true},legend:{bottom:0,textStyle:{color:muted,fontSize:11}},series:[{type:'pie',radius:['44%','73%'],center:['50%','44%'],avoidLabelOverlap:true,label:{show:false},data:items.map(([name,value])=>({name,value,itemStyle:{color:colors[severity.indexOf(name)]||gold}}))}]};
}
export function trendOption(rows){
 const map=new Map();
 for(const r of rows){const date=new Date(r.time).toISOString().slice(0,10);if(!map.has(date))map.set(date,[0,0,0,0]);let i=severity.indexOf(r.severity);map.get(date)[i<0?3:i]++}
 const dates=[...map.keys()].sort(),zoom=dates.length>20;
 return {...common(),color:colors,grid:{left:12,right:12,top:44,bottom:zoom?66:30,containLabel:true},legend:{top:0,textStyle:{color:muted,fontSize:10}},xAxis:cat(dates,{axisLabel:{color:muted,formatter:v=>v.slice(5),hideOverlap:true}}),yAxis:val(),dataZoom:zoom?[{type:'inside',start:0,end:100},{type:'slider',height:17,bottom:8,start:0,end:100,textStyle:{color:muted}}]:[],series:severity.map((name,i)=>({name,type:'bar',stack:'clusters',barMaxWidth:28,data:dates.map(d=>map.get(d)[i])}))};
}
export function heatOption(rows,assets,endRef){
 const days=Array.from({length:7},(_,i)=>new Date(endRef-1-(6-i)*86400000).toISOString().slice(0,10)),names=assets.slice(0,12).map(a=>a.asset),labels=assets.slice(0,12).map(a=>a.label||a.asset),map=new Map();
 for(const r of rows){const k=JSON.stringify([r.asset,new Date(r.time).toISOString().slice(0,10)]);map.set(k,(map.get(k)||0)+1)}
 const cells=names.flatMap((name,y)=>days.map((day,x)=>[x,y,map.get(JSON.stringify([name,day]))||0]));
 return {...common(),grid:{left:8,right:8,top:20,bottom:55,containLabel:true},tooltip:{trigger:'item',renderMode:'richText',confine:true,formatter:p=>labels[p.value[1]]+' · '+days[p.value[0]]+' · '+number(p.value[2])+' agrupamentos'},xAxis:cat(days,{axisLabel:{color:muted,fontSize:10,formatter:v=>v.slice(5)}}),yAxis:cat(names,{inverse:true,axisLabel:{color:muted,fontSize:10,formatter:v=>clip(labels[names.indexOf(v)]||v,26)}}),visualMap:{min:0,max:Math.max(1,...cells.map(c=>c[2])),calculable:false,orient:'horizontal',left:'center',bottom:0,textStyle:{color:muted},inRange:{color:['#23262B','#805D20','#E5B64F']}},series:[{type:'heatmap',data:cells,label:{show:true,color:'#F5F3ED',fontSize:10},itemStyle:{borderWidth:1,borderColor:'#191C20'}}]};
}
export function createCharts(){
 const entries=new Map();
 function show(id,option,onClick,height=300,hasData=true){
  const old=document.getElementById(id);if(!old)return;
  let entry=entries.get(id);
  if(!entry){const host=document.createElement('div');host.className='pm-echart';host.id='pm-chart-'+id;host.setAttribute('role','img');host.setAttribute('aria-label',old.closest('article')?.querySelector('h2')?.textContent||id);old.after(host);entry={host,old,chart:null,observer:null};entries.set(id,entry)}
  const {host}=entry;if(!hasData){old.classList.remove('pm-echart-replaced');host.hidden=true;entry.chart?.clear();return}host.hidden=false;host.style.height=height+'px';
  if(!host.getClientRects().length||host.clientWidth===0)return;
  try{
   if(!entry.chart){entry.chart=echarts.init(host,null,{renderer:'canvas'});entry.observer=new ResizeObserver(()=>{if(host.clientWidth>0)entry.chart?.resize()});entry.observer.observe(host)}
   entry.chart.setOption(option,{notMerge:true});entry.chart.off('click');if(onClick)entry.chart.on('click',onClick);entry.chart.resize();
   old.classList.add('pm-echart-replaced');host.dataset.ready='true';
  }catch(e){old.classList.remove('pm-echart-replaced');host.hidden=true;entry.observer?.disconnect();entry.chart?.dispose();entries.delete(id);host.remove();console.warn('Falha gráfica; modo nativo preservado.',e.message)}
 }
 function reset(){for(const e of entries.values()){e.observer?.disconnect();e.chart?.dispose();e.old.classList.remove('pm-echart-replaced');e.host.remove()}entries.clear()}
 return {show,reset};
}

(function(){
 const sec=$('matrix');
 sec.innerHTML='<h2>Comparativo de falhas</h2><p class="muted">Selecione período, frota, sistema e severidade nos filtros gerais. Configure aqui as categorias, séries e medidas do gráfico.</p><div class="panel"><div class="toolbar"><button id="cmpPresence">Presença por equipamento</button><button id="cmpStack">Falhas por equipamento</button><button id="cmpFault">Ativos afetados por falha</button><button id="cmpHeat">Mapa de calor</button></div><div class="cmp-controls"><label>Categoria / eixo<select id="cmpX"></select></label><label>Séries / cores<select id="cmpSeries"></select></label><label>Medida<select id="cmpMetric"><option value="clusters">Agrupamentos</option><option value="presence">Presença (0 ou 1)</option><option value="counts">Contagem informada</option><option value="high">Contador alto</option><option value="medium">Contador médio</option><option value="low">Contador baixo</option><option value="assets">Ativos distintos por célula</option></select></label><label>Apresentação<select id="cmpStyle"><option value="auto">Automático (recomendado)</option><option value="hstack">Barras horizontais empilhadas</option><option value="hgroup">Barras horizontais agrupadas</option><option value="stacked">Colunas empilhadas</option><option value="grouped">Colunas agrupadas</option><option value="heat">Mapa de calor / presença</option><option value="table">Matriz / tabela</option></select></label><label>Ordenação<select id="cmpOrder"><option value="volume">Maior valor primeiro</option><option value="label">Nome / data (entre maiores)</option></select></label><label>Categorias exibidas<select id="cmpMaxX"><option>10</option><option selected>20</option><option>40</option><option>80</option><option>150</option></select></label><label>Séries exibidas<select id="cmpMaxS"><option>4</option><option selected>8</option><option>12</option><option>20</option></select></label></div><details id="cmpPicker"><summary>Escolher tipos de falha / séries</summary><p id="cmpSelection" class="muted"></p><div class="toolbar"><label>Buscar séries<input id="cmpSearch" type="search" placeholder="Descrição, código ou fonte"></label><button id="cmpAll">Todas (automático)</button><button id="cmpNone">Limpar seleção</button></div><div id="cmpOptions" class="cmp-options"></div></details></div><div class="cmp-kpis" id="cmpKpis"></div><div class="panel"><div class="toolbar"><button class="primary" id="cmpCSV">Exportar dados CSV</button><button id="cmpSVG">Exportar gráfico SVG</button></div><p id="cmpNote" class="muted" aria-live="polite"></p><div id="cmpLegend" class="cmp-legend"></div><div id="cmpChart" class="cmp-chart"></div><p id="cmpInspect" class="cmp-inspect" aria-live="polite">Selecione uma barra para consultar o valor.</p><details id="cmpTableDetails"><summary>Dados do gráfico (matriz)</summary><div class="cmp-table"><table id="cmpTable"></table></div></details><p class="muted">Zero não comprova ausência física de falha. N/I = contador não informado. Data = início UTC do agrupamento.</p></div>';
 const dims=[['asset','Equipamento (TAG / série)'],['model','Modelo'],['system','Sistema proposto'],['desc','Descrição da falha'],['code','Código + ECM + descrição'],['type','Família de código'],['ecm','Fonte / ECM'],['severity','Severidade máxima'],['condition','Condição proposta'],['day','Dia UTC']];
 for(const [id,def] of [['cmpX','asset'],['cmpSeries','desc']]){for(const [k,l] of dims)$(id).add(new Option(l,k));if(id==='cmpSeries')$(id).add(new Option('Sem divisão (total)','all'));$(id).value=def}
 const metrics={clusters:'Agrupamentos',presence:'Presença por célula',counts:'Contagem informada',high:'Contador alto',medium:'Contador médio',low:'Contador baixo',assets:'Ativos distintos por célula'};
 const colors=['#5798ec','#6dbb82','#e28b60','#e6c453','#a78bd9','#5abfbe','#ec819f','#9ba7b8','#ca9846','#8bc3f5','#8ab66b','#db9ad1','#bd7865','#7b8de2','#c4ce73','#5aa4a1','#e7a7a1','#b2a6e3','#9cbece','#d4a87c'];
 let selected=null,universe=[],last=null,chartSvg=null,labels=new Map();
 const el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
 const NS='http://www.w3.org/2000/svg';
 const sv=(tag,attrs={},t)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(t!==undefined)e.textContent=t;return e};
 function labelAsset(id){return labels.get(id)||id}
 function updateLabels(){const counts=new Map();for(const a of pmAssetRegistry.values())if(a.tag)counts.set(a.tag,(counts.get(a.tag)||0)+1);labels=new Map([...pmAssetRegistry].map(([id,a])=>[id,a.tag?(counts.get(a.tag)>1?a.tag+' · '+id:a.tag):id]))}
 function picker(){
  const q=norm($('cmpSearch').value),matches=universe.filter(s=>!q||norm(s.label).includes(q));
  $('cmpSelection').textContent=(selected===null?'Todas as séries elegíveis':selected.size+' séries selecionadas')+' · '+matches.length+' opções'+(matches.length>200?' (primeiras 200; refine a busca)':'');
  const nodes=matches.slice(0,200).map(s=>{const l=el('label'),b=el('input');b.type='checkbox';b.checked=selected===null||selected.has(s.key);b.onchange=()=>{if(selected===null)selected=new Set(universe.map(v=>v.key));if(b.checked)selected.add(s.key);else selected.delete(s.key);draw()};l.append(b,el('span',s.label));return l});
  $('cmpOptions').replaceChildren(...nodes);
 }
 function actualStyle(style,m,metric,dim){
  if(style!=='auto')return style;
  if(metric==='presence'&&m.ss.length>1)return 'heat';
  return ['asset','day','model'].includes(dim)&&m.xs.length<=12&&m.ss.length<=5&&m.xs.every(x=>x.label.length<=16)?'stacked':'hstack';
 }
 function wrap(value,n,limit=3){
  let s=String(value),out=[];
  while(s.length>n&&out.length<limit-1){let p=s.lastIndexOf(' ',n);if(p<n/2)p=n;out.push(s.slice(0,p));s=s.slice(p).trimStart()}
  out.push(s.length>n?s.slice(0,n-1)+'…':s);return out;
 }
 function drawChart(m,style,metric){
  const host=$('cmpChart');host.replaceChildren();chartSvg=null;
  if(!m.xs.length||!m.ss.length){host.append(el('p','Sem dados com valor positivo para a seleção. Zeros e medidas ausentes permanecem no CSV.'));return}
  const available=Math.max(300,host.clientWidth-20),horizontal=style==='hstack'||style==='hgroup',heat=style==='heat',grouped=style==='grouped'||style==='hgroup';
  const labelW=Math.min(Math.max(115,available*.36),m.xs.some(x=>x.label.length>22)?330:190);
  const rows=m.xs.map(x=>({x,vs:m.ss.map((s,j)=>({s,j,c:m.cell(x.key,s.key)})).filter(v=>v.c.value>0)}));
  const rh=rows.map(r=>Math.max(46,wrap(r.x.label,Math.max(14,Math.floor((labelW-15)/7))).length*16+14,horizontal&&grouped?r.vs.length*23+12:0));
  const W=heat?Math.max(available,labelW+85*m.ss.length+20):horizontal?available:Math.max(available,80+m.xs.length*Math.max(66,grouped?m.ss.length*18+12:66));
  const left=horizontal||heat?labelW:55,right=horizontal?48:18,top=heat?90:45,H=horizontal||heat?top+rh.reduce((a,b)=>a+b,0)+30:360,plotW=W-left-right,plotH=225;
  let rawMax=0;for(const r of rows){const v=r.vs.map(o=>o.c.value);rawMax=Math.max(rawMax,grouped||heat?Math.max(0,...v):v.reduce((a,b)=>a+b,0))}
  const tick=rawMax<=4?1:Math.ceil(rawMax/4),max=Math.max(1,Math.ceil(rawMax/tick)*tick);
  const svg=sv('svg',{xmlns:NS,width:W,height:H,viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Gráfico '+metrics[metric]});
  const txt=(x,y,t,extra={})=>sv('text',{x,y,fill:'#e3e6eb','font-size':12,...extra},t);
  function multiline(x,y,s,n,align='start'){const lines=wrap(s,n),t=txt(x,y,'',{'text-anchor':align});lines.forEach((line,i)=>t.append(sv('tspan',{x,dy:i?15:0},line)));t.append(sv('title',{},s));svg.append(t)}
  function bar(attrs,x,s,c){const rect=sv('rect',{...attrs,class:'cmp-bar',tabindex:0});const d=x.label+' | '+s.label+' | '+metrics[metric]+': '+fmt(c.value)+(c.unknown?' · '+fmt(c.unknown)+' sem medida':'');rect.setAttribute('aria-label',d);rect.append(sv('title',{},d));rect.onclick=()=>{$('cmpInspect').textContent=d};rect.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();rect.onclick()}};svg.append(rect)}
  svg.append(sv('rect',{width:W,height:H,fill:'#15171b'}),txt(12,19,metrics[metric],{'font-weight':600}));
  if(horizontal||heat){
   if(heat){const cw=plotW/m.ss.length;m.ss.forEach((s,j)=>multiline(left+(j+.5)*cw,36,s.label,Math.max(9,Math.floor(cw/7)),'middle'))}
   else for(let v=0;v<=max;v+=tick){const x=left+plotW*v/max;svg.append(sv('line',{x1:x,x2:x,y1:top-5,y2:H-24,stroke:'#343940','stroke-dasharray':'3 4'}),txt(x,top-12,fmt(v),{'text-anchor':'middle','font-size':10,fill:'#a9abb0'}))}
   let y=top;
   rows.forEach((r,i)=>{
    const center=y+rh[i]/2;
    if(i%2===0)svg.append(sv('rect',{x:0,y,width:W,height:rh[i],fill:'#fff','fill-opacity':.025}));
    const n=Math.max(14,Math.floor((labelW-15)/7));multiline(10,center-(wrap(r.x.label,n).length-1)*7+4,r.x.label,n);
    if(heat){
     const cw=plotW/m.ss.length;
     m.ss.forEach((s,j)=>{const c=m.cell(r.x.key,s.key),cx=left+(j+.5)*cw;if(!c.value){if(c.unknown)svg.append(txt(cx,center+4,'N/I',{'text-anchor':'middle','font-size':10,fill:'#a9abb0'}));return}
      const opacity=metric==='presence'?1:.25+.75*c.value/rawMax;bar({x:left+j*cw+4,y:center-15,width:cw-8,height:30,rx:4,fill:metric==='presence'?'#6dbb82':'#d8af56','fill-opacity':opacity},r.x,s,c);
      svg.append(txt(cx,center+4,fmt(c.value),{'text-anchor':'middle','font-size':11,fill:opacity>.65?'#15171b':'#f5f3ed','font-weight':600,'pointer-events':'none'}));
     });
    }else{
     let acc=0;r.vs.forEach((v,j)=>{const w=plotW*v.c.value/max,x=left+(grouped?0:plotW*acc/max),bh=grouped?16:24,yy=grouped?center-r.vs.length*23/2+j*23+3:center-bh/2;bar({x,y:yy,width:Math.max(.5,w),height:bh,rx:2,fill:colors[v.j]},r.x,v.s,v.c);if(grouped||w>42)svg.append(txt(grouped?x+w+5:x+w/2,yy+bh/2+4,fmt(v.c.value),{'text-anchor':grouped?'start':'middle','font-size':11,fill:grouped?'#e3e6eb':'#111418','font-weight':600,'pointer-events':'none'}));acc+=v.c.value});
     if(!grouped)svg.append(txt(left+plotW*acc/max+5,center+4,fmt(acc),{'font-size':11,'font-weight':600}));
    }
    y+=rh[i];
   });
  }else{
   const cw=plotW/m.xs.length,scale=v=>plotH*v/max;
   for(let v=0;v<=max;v+=tick){const y=top+plotH-scale(v);svg.append(sv('line',{x1:left,x2:W-right,y1:y,y2:y,stroke:'#343940','stroke-dasharray':'3 4'}),txt(left-7,y+4,fmt(v),{'text-anchor':'end','font-size':11,fill:'#a9abb0'}))}
   rows.forEach((r,i)=>{const center=left+(i+.5)*cw,bw=grouped?Math.min(24,(cw-10)/r.vs.length):Math.min(55,cw*.65);let acc=0;
    r.vs.forEach((v,j)=>{const x=grouped?center-r.vs.length*bw/2+j*bw:center-bw/2,y=top+plotH-scale(grouped?v.c.value:acc+v.c.value);bar({x,y,width:Math.max(1,bw-1),height:scale(v.c.value),rx:2,fill:colors[v.j]},r.x,v.s,v.c);if(grouped)svg.append(txt(x+bw/2,y-5,fmt(v.c.value),{'font-size':10,'text-anchor':'middle','pointer-events':'none'}));acc+=v.c.value});
    if(!grouped)svg.append(txt(center,top+plotH-scale(acc)-5,fmt(acc),{'text-anchor':'middle','font-size':11,'font-weight':600}));
    multiline(center,top+plotH+18,r.x.label,Math.max(8,Math.floor(cw/7)),'middle');
   });
  }
  host.append(svg);chartSvg=svg;
 }
 function drawTable(m){
  const head=el('thead'),tr=el('tr'),body=el('tbody');tr.append(el('th','Categoria'));
  for(const s of m.ss)tr.append(el('th',s.label));tr.append(el('th','Total exibido'));head.append(tr);
  for(const x of m.xs){const r=el('tr');r.append(el('td',x.label));let total=0;for(const s of m.ss){const c=m.cell(x.key,s.key);total+=c.value;r.append(el('td',c.unknown&&!c.known?'N/I':c.value?fmt(c.value)+(c.unknown?'*':''):'—'))}r.append(el('td',fmt(total)));body.append(r)}
  $('cmpTable').replaceChildren(head,body);
 }
 function draw(){
  if(sec.hidden)return;
  updateLabels();const sDim=$('cmpSeries').value,xDim=$('cmpX').value,metric=$('cmpMetric').value,style=$('cmpStyle').value;
  const options=new Map();for(const r of view){const s=pmMatrixDimension(r,sDim,labelAsset);options.set(s.key,s)}
  universe=[...options.values()].sort((a,b)=>a.label.localeCompare(b.label,'pt-BR',{numeric:true}));picker();
  const m=pmMatrixBuild(view,xDim,sDim,metric,labelAsset,selected,Number($('cmpMaxX').value),Number($('cmpMaxS').value),$('cmpOrder').value);last=m;const actual=actualStyle(style,m,metric,xDim);
  $('cmpKpis').innerHTML=pmKpi('Agrupamentos elegíveis',fmt(m.matched),'Após seleção de séries')+pmKpi('Ativos distintos',fmt(m.assets),'Com registros no recorte')+pmKpi(metric==='presence'?'Células com presença':metric==='assets'?'Soma de ativos por célula':'Valor conhecido',fmt(m.total),metric==='presence'?'Não é total de ativos':metrics[metric])+pmKpi('Valor exibido',fmt(m.visibleTotal),'Limites do gráfico');
  $('cmpNote').textContent=metrics[metric]+' · '+m.xs.length+'/'+m.allX.length+' categorias · '+m.ss.length+'/'+m.allS.length+' séries. '+(m.emptyX?m.emptyX+' categorias sem valor nas séries exibidas ocultadas. ':'')+(metric==='assets'?'Ativos distintos em cada célula; não somar entre falhas como total de frota. ':'')+(m.unknown?fmt(m.unknown)+' agrupamentos sem medida; totais somam apenas valores conhecidos. ':'')+(m.xs.length<m.allX.length||m.ss.length<m.allS.length?'Gráfico limitado; CSV inclui toda a seleção. ':'')+(metric==='presence'&&style==='stacked'?'Altura = número de séries presentes. ':'')+'Período: '+($('start').value||'início')+' a '+($('end').value||'fim')+' UTC.';
  $('cmpLegend').replaceChildren(...m.ss.map((s,i)=>{const span=el('span'),dot=el('i');dot.style.background=colors[i];span.append(dot,el('span',s.label));return span}));
  $('cmpInspect').textContent='Selecione uma barra para consultar o valor.';$('cmpChart').hidden=style==='table';$('cmpLegend').hidden=style==='table'||actual==='heat';$('cmpInspect').hidden=style==='table';
  if(style==='table'){$('cmpTableDetails').open=true;chartSvg=null}else drawChart(m,actual,metric);
  drawTable(m);$('cmpSVG').disabled=!chartSvg;$('cmpCSV').disabled=!m.matched;
 }
 function preset(x,s,m,style){$('cmpX').value=x;$('cmpSeries').value=s;$('cmpMetric').value=m;$('cmpStyle').value=style;selected=null;draw()}
 $('cmpPresence').onclick=()=>preset('asset','desc','presence','heat');
 $('cmpStack').onclick=()=>preset('asset','desc','clusters','auto');
 $('cmpFault').onclick=()=>preset('desc','all','assets','hstack');
 $('cmpHeat').onclick=()=>preset('desc','asset','clusters','heat');
 for(const id of ['cmpX','cmpMetric','cmpStyle','cmpOrder','cmpMaxX','cmpMaxS'])$(id).onchange=draw;
 $('cmpSeries').onchange=()=>{selected=null;$('cmpSearch').value='';draw()};$('cmpSearch').oninput=picker;$('cmpAll').onclick=()=>{selected=null;draw()};$('cmpNone').onclick=()=>{selected=new Set();draw()};
 $('cmpCSV').onclick=()=>{if(!last)return;const m=last,rows=[['Dimensão','Categoria','Chave categoria','Série','Chave série','Medida','Valor conhecido','Agrupamentos sem medida','Agrupamentos com medida','Início UTC','Fim UTC']];const ss=new Map(m.allS.map(s=>[s.key,s]));for(const x of m.allX)for(const [k,c] of m.cells.get(x.key)||[]){rows.push([$('cmpX').value,x.label,x.key,ss.get(k).label,k,metrics[$('cmpMetric').value],c.unknown&&!c.known?'':c.value,c.unknown,c.known,$('start').value,$('end').value])}download('PM-comparativo-falhas.csv',rows)};
 $('cmpSVG').onclick=()=>{if(!chartSvg)return;const copy=chartSvg.cloneNode(true),w=Number(copy.getAttribute('width')),h=Number(copy.getAttribute('height')),lh=last.ss.length*30+40;copy.setAttribute('height',h+lh);copy.setAttribute('viewBox','0 0 '+w+' '+(h+lh));copy.append(sv('rect',{x:0,y:h,width:w,height:lh,fill:'#15171b'}));last.ss.forEach((s,i)=>{const y=h+22+i*30;copy.append(sv('rect',{x:20,y:y-10,width:12,height:12,fill:colors[i]}),sv('text',{x:40,y,fill:'#e5e7eb','font-size':11},s.label))});copy.prepend(sv('desc',{},$('cmpNote').textContent));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));const a=el('a');a.href=url;a.download='PM-comparativo-falhas.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 let resizeWidth=0;const resizeObserver=new ResizeObserver(()=>{const w=$('cmpChart').clientWidth;if(!sec.hidden&&last&&w>0&&Math.abs(w-resizeWidth)>8&&$('cmpStyle').value!=='table'){resizeWidth=w;drawChart(last,actualStyle($('cmpStyle').value,last,$('cmpMetric').value,$('cmpX').value),$('cmpMetric').value)}});resizeObserver.observe($('cmpChart'));
 const oldTab=tab;tab=function(t){oldTab(t);if(t==='matrix')draw()};
 const oldRender=render;render=function(){oldRender();if(!sec.hidden)draw()};
 const oldInit=init;init=function(){selected=null;oldInit()};
 document.body.dataset.pmMatrix='ready';
})();

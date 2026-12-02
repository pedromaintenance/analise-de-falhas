(function(){
 const sec=$('matrix');
 sec.innerHTML='<h2>Comparativo de falhas</h2><p class="muted">Selecione período, frota, sistema e severidade nos filtros gerais. Configure aqui as categorias, séries e medidas do gráfico.</p><div class="panel"><div class="toolbar"><button id="cmpPresence">Presença por equipamento</button><button id="cmpStack">Falhas por equipamento</button><button id="cmpFault">Equipamentos por falha</button></div><div class="cmp-controls"><label>Eixo horizontal<select id="cmpX"></select></label><label>Séries / cores<select id="cmpSeries"></select></label><label>Medida<select id="cmpMetric"><option value="clusters">Agrupamentos</option><option value="presence">Presença (0 ou 1)</option><option value="counts">Contagem informada</option><option value="high">Contador alto</option><option value="medium">Contador médio</option><option value="low">Contador baixo</option></select></label><label>Apresentação<select id="cmpStyle"><option value="stacked">Colunas empilhadas</option><option value="grouped">Colunas agrupadas</option><option value="table">Matriz / tabela</option></select></label><label>Ordenação<select id="cmpOrder"><option value="label">Nome / data</option><option value="volume">Maior valor</option></select></label><label>Categorias exibidas<select id="cmpMaxX"><option>20</option><option selected>40</option><option>80</option><option>150</option></select></label><label>Séries exibidas<select id="cmpMaxS"><option>4</option><option selected>8</option><option>12</option><option>20</option></select></label></div><details id="cmpPicker"><summary>Escolher tipos de falha / séries</summary><p id="cmpSelection" class="muted"></p><div class="toolbar"><label>Buscar séries<input id="cmpSearch" type="search" placeholder="Descrição, código ou fonte"></label><button id="cmpAll">Todas (automático)</button><button id="cmpNone">Limpar seleção</button></div><div id="cmpOptions" class="cmp-options"></div></details></div><div class="cmp-kpis" id="cmpKpis"></div><div class="panel"><div class="toolbar"><button class="primary" id="cmpCSV">Exportar dados CSV</button><button id="cmpSVG">Exportar gráfico SVG</button></div><p id="cmpNote" class="muted" aria-live="polite"></p><div id="cmpLegend" class="cmp-legend"></div><div id="cmpChart" class="cmp-chart"></div><p id="cmpInspect" class="cmp-inspect" aria-live="polite">Selecione uma barra para consultar o valor.</p><details id="cmpTableDetails"><summary>Dados do gráfico (matriz)</summary><div class="cmp-table"><table id="cmpTable"></table></div></details><p class="muted">Zero não comprova ausência física de falha. N/I = contador não informado. Data = início UTC do agrupamento.</p></div>';
 const dims=[['asset','Equipamento (TAG / série)'],['model','Modelo'],['system','Sistema proposto'],['desc','Descrição da falha'],['code','Código + ECM + descrição'],['type','Família de código'],['ecm','Fonte / ECM'],['severity','Severidade máxima'],['condition','Condição proposta'],['day','Dia UTC']];
 for(const [id,def] of [['cmpX','asset'],['cmpSeries','desc']]){for(const [k,l] of dims)$(id).add(new Option(l,k));$(id).value=def}
 const metrics={clusters:'Agrupamentos',presence:'Presença por célula',counts:'Contagem informada',high:'Contador alto',medium:'Contador médio',low:'Contador baixo'};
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
 function drawChart(m,style,metric){
  const host=$('cmpChart');host.replaceChildren();chartSvg=null;
  if(!m.xs.length||!m.ss.length){host.append(el('p','Sem dados para a seleção.'));return}
  const grouped=style==='grouped',step=grouped?Math.max(65,m.ss.length*16+16):75,W=Math.max(640,90+m.xs.length*step),H=345,left=65,top=20,plotH=225,cw=(W-left-18)/m.xs.length;
  let rawMax=0;
  for(const x of m.xs){const vals=m.ss.map(s=>m.cell(x.key,s.key).value);rawMax=Math.max(rawMax,grouped?Math.max(0,...vals):vals.reduce((a,b)=>a+b,0))}
  const tick=rawMax<=4?1:Math.max(1,Math.ceil(rawMax/4)),max=Math.max(1,Math.ceil(rawMax/tick)*tick),scale=v=>plotH*v/max;
  const svg=sv('svg',{xmlns:NS,width:W,height:H,viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Gráfico '+metrics[metric]});
  svg.append(sv('rect',{width:W,height:H,fill:'#15171b'}));
  for(let v=0;v<=max;v+=tick){const y=top+plotH-scale(v);svg.append(sv('line',{x1:left,x2:W-18,y1:y,y2:y,stroke:'#343940','stroke-dasharray':'3 4'}),sv('text',{x:left-7,y:y+4,fill:'#a9abb0','font-size':11,'text-anchor':'end'},fmt(v)))}
  m.xs.forEach((x,i)=>{
   const center=left+(i+.5)*cw,bw=grouped?Math.min(18,(cw-8)/m.ss.length):Math.min(42,cw*.68);let acc=0;
   m.ss.forEach((s,j)=>{
    const c=m.cell(x.key,s.key),v=c.value;if(!v)return;
    const xpos=grouped?center-bw*m.ss.length/2+j*bw:center-bw/2;
    const detail=x.label+' | '+s.label+' | '+metrics[metric]+': '+fmt(v)+(c.unknown?' · '+fmt(c.unknown)+' sem medida':'');
    const rect=sv('rect',{x:xpos,y:top+plotH-scale(grouped?v:acc+v),width:Math.max(2,bw-1),height:scale(v),rx:grouped?2:0,fill:colors[j],class:'cmp-bar',tabindex:0,'aria-label':detail});
    rect.append(sv('title',{},detail));const inspect=()=>{$('cmpInspect').textContent=detail};rect.onclick=inspect;rect.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect()}};
    svg.append(rect);if(!grouped)acc+=v;
   });
   const y=top+plotH+14,label=x.label.length>25?x.label.slice(0,24)+'…':x.label;
   const txt=sv('text',{x:center,y,fill:'#d4d7db','font-size':11,'text-anchor':'end',transform:'rotate(-42 '+center+' '+y+')'},label);txt.append(sv('title',{},x.label));svg.append(txt);
  });
  host.append(svg);chartSvg=svg;
 }
 function drawTable(m){
  const head=el('thead'),tr=el('tr'),body=el('tbody');tr.append(el('th','Categoria'));
  for(const s of m.ss)tr.append(el('th',s.label));tr.append(el('th','Total exibido'));head.append(tr);
  for(const x of m.xs){const r=el('tr');r.append(el('td',x.label));let total=0;for(const s of m.ss){const c=m.cell(x.key,s.key);total+=c.value;r.append(el('td',c.unknown&&!c.known?'N/I':fmt(c.value)+(c.unknown?'*':'')))}r.append(el('td',fmt(total)));body.append(r)}
  $('cmpTable').replaceChildren(head,body);
 }
 function draw(){
  if(sec.hidden)return;
  updateLabels();const sDim=$('cmpSeries').value,xDim=$('cmpX').value,metric=$('cmpMetric').value,style=$('cmpStyle').value;
  const options=new Map();for(const r of view){const s=pmMatrixDimension(r,sDim,labelAsset);options.set(s.key,s)}
  universe=[...options.values()].sort((a,b)=>a.label.localeCompare(b.label,'pt-BR',{numeric:true}));picker();
  const m=pmMatrixBuild(view,xDim,sDim,metric,labelAsset,selected,Number($('cmpMaxX').value),Number($('cmpMaxS').value),$('cmpOrder').value);last=m;
  $('cmpKpis').innerHTML=pmKpi('Agrupamentos elegíveis',fmt(m.matched),'Após seleção de séries')+pmKpi('Ativos distintos',fmt(m.assets),'Com registros no recorte')+pmKpi(metric==='presence'?'Células com presença':'Valor conhecido',fmt(m.total),metric==='presence'?'Não é total de ativos':metrics[metric])+pmKpi('Valor exibido',fmt(m.visibleTotal),'Limites do gráfico');
  $('cmpNote').textContent=metrics[metric]+' · '+m.xs.length+'/'+m.allX.length+' categorias · '+m.ss.length+'/'+m.allS.length+' séries. '+(m.unknown?fmt(m.unknown)+' agrupamentos sem medida; totais somam apenas valores conhecidos. ':'')+(m.xs.length<m.allX.length||m.ss.length<m.allS.length?'Gráfico limitado; CSV inclui toda a seleção. ':'')+(metric==='presence'&&style==='stacked'?'Altura = número de séries presentes. ':'')+'Período: '+($('start').value||'início')+' a '+($('end').value||'fim')+' UTC.';
  $('cmpLegend').replaceChildren(...m.ss.map((s,i)=>{const span=el('span'),dot=el('i');dot.style.background=colors[i];span.append(dot,el('span',s.label));return span}));
  $('cmpInspect').textContent='Selecione uma barra para consultar o valor.';$('cmpChart').hidden=style==='table';$('cmpLegend').hidden=style==='table';$('cmpInspect').hidden=style==='table';
  if(style==='table'){$('cmpTableDetails').open=true;chartSvg=null}else drawChart(m,style,metric);
  drawTable(m);$('cmpSVG').disabled=!chartSvg;$('cmpCSV').disabled=!m.matched;
 }
 function preset(x,s,m,style){$('cmpX').value=x;$('cmpSeries').value=s;$('cmpMetric').value=m;$('cmpStyle').value=style;selected=null;draw()}
 $('cmpPresence').onclick=()=>preset('asset','desc','presence','grouped');
 $('cmpStack').onclick=()=>preset('asset','desc','clusters','stacked');
 $('cmpFault').onclick=()=>preset('desc','asset','presence','grouped');
 for(const id of ['cmpX','cmpMetric','cmpStyle','cmpOrder','cmpMaxX','cmpMaxS'])$(id).onchange=draw;
 $('cmpSeries').onchange=()=>{selected=null;$('cmpSearch').value='';draw()};$('cmpSearch').oninput=picker;$('cmpAll').onclick=()=>{selected=null;draw()};$('cmpNone').onclick=()=>{selected=new Set();draw()};
 $('cmpCSV').onclick=()=>{if(!last)return;const m=last,rows=[['Dimensão','Categoria','Chave categoria','Série','Chave série','Medida','Valor conhecido','Agrupamentos sem medida','Agrupamentos com medida','Início UTC','Fim UTC']];const ss=new Map(m.allS.map(s=>[s.key,s]));for(const x of m.allX)for(const [k,c] of m.cells.get(x.key)||[]){rows.push([$('cmpX').value,x.label,x.key,ss.get(k).label,k,metrics[$('cmpMetric').value],c.unknown&&!c.known?'':c.value,c.unknown,c.known,$('start').value,$('end').value])}download('PM-comparativo-falhas.csv',rows)};
 $('cmpSVG').onclick=()=>{if(!chartSvg)return;const copy=chartSvg.cloneNode(true),w=Number(copy.getAttribute('width')),h=Number(copy.getAttribute('height')),lh=last.ss.length*30+40;copy.setAttribute('height',h+lh);copy.setAttribute('viewBox','0 0 '+w+' '+(h+lh));copy.append(sv('rect',{x:0,y:h,width:w,height:lh,fill:'#15171b'}));last.ss.forEach((s,i)=>{const y=h+22+i*30;copy.append(sv('rect',{x:20,y:y-10,width:12,height:12,fill:colors[i]}),sv('text',{x:40,y,fill:'#e5e7eb','font-size':11},s.label))});copy.prepend(sv('desc',{},$('cmpNote').textContent));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));const a=el('a');a.href=url;a.download='PM-comparativo-falhas.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const oldTab=tab;tab=function(t){oldTab(t);if(t==='matrix')draw()};
 const oldRender=render;render=function(){oldRender();if(!sec.hidden)draw()};
 const oldInit=init;init=function(){selected=null;oldInit()};
 document.body.dataset.pmMatrix='ready';
})();

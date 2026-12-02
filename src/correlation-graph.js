import cytoscape from 'cytoscape';
import {graphProjection} from './correlation-contract.js';
import './knowledge.css';
export function mountGraph(root){
 root.innerHTML='<h3>Rede de associações temporais</h3><p class="muted">Cada nó representa modelo, fonte, família e código. As ligações não têm direção causal. A espessura representa pares de agrupamentos observados no mesmo equipamento.</p><div class="toolbar"><label>Limite de ligações<select id="pmGraphLimit"><option>20</option><option selected>40</option><option>70</option><option>100</option></select></label><label>Priorizar<select id="pmGraphSort"><option value="assets">Ativos distintos</option><option value="pairs">Pares de agrupamentos</option></select></label><button id="pmGraphFit" type="button">Enquadrar rede</button></div><p id="pmGraphInfo" class="muted" role="status"></p><div id="pmGraphCanvas" class="pm-graph-canvas" aria-label="Rede interativa de códigos correlacionados"></div><div id="pmGraphDetails" class="pm-graph-details" aria-live="polite">Selecione um nó ou uma ligação para consultar as evidências.</div>';
 const $=id=>document.getElementById(id);
 let cy=null,pairs=[],partial=false,observer=null,completed=false;
 const detail=message=>{$('pmGraphDetails').textContent=message};
 const format=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:2});
 function destroy(){observer?.disconnect();observer=null;cy?.destroy();cy=null;$('pmGraphCanvas').replaceChildren()}
 function draw(){
  destroy();const p=graphProjection(pairs,$('pmGraphLimit').value,$('pmGraphSort').value);
  $('pmGraphInfo').textContent=(completed?(partial?'Resultado parcial · ':'')+p.edges.length+' de '+p.total+' ligações · '+p.nodes.length+' nós':'Execute a análise de correlação para construir a rede.');
  $('pmGraphFit').disabled=!p.edges.length;
  detail('Selecione um nó ou uma ligação para consultar as evidências.');
  if(!p.edges.length){$('pmGraphCanvas').textContent=completed?'Nenhuma associação no recorte.':'Aguardando análise.';return}
  if(!$('pmGraphCanvas').getClientRects().length)return;
  const max=Math.max(1,...p.edges.map(e=>e.pairs)),maxDegree=Math.max(1,...p.nodes.map(n=>n.degree));
  try{
   cy=cytoscape({container:$('pmGraphCanvas'),elements:[...p.nodes.map(n=>({data:{...n,short:n.label.split(' · ').slice(-2).join(' · '),size:26+20*n.degree/maxDegree}})),...p.edges.map(e=>({data:{...e,width:1+7*e.pairs/max}}))],style:[
    {selector:'node',style:{'background-color':'#C3942C','width':'data(size)','height':'data(size)','label':'data(short)','font-size':10,'color':'#F5F3ED','text-wrap':'wrap','text-max-width':125,'text-outline-width':2,'text-outline-color':'#14171B','text-valign':'bottom','text-margin-y':5,'border-width':1,'border-color':'#e8c474'}},
    {selector:'edge',style:{'width':'data(width)','line-color':'#75889b','opacity':0.75,'curve-style':'bezier','target-arrow-shape':'none','source-arrow-shape':'none'}},
    {selector:':selected',style:{'overlay-color':'#86C7FF','overlay-opacity':0.25,'border-color':'#86C7FF'}},
    {selector:'.dim',style:{'opacity':0.15}}
   ],layout:{name:'cose',animate:false,randomize:true,nodeRepulsion:7000,idealEdgeLength:90,padding:35},minZoom:0.2,maxZoom:3,wheelSensitivity:0.2});
   cy.on('tap','node',ev=>{const n=ev.target;cy.elements().addClass('dim');n.closedNeighborhood().removeClass('dim');detail(n.data('label')+' — '+n.data('degree')+' ligações exibidas; grau da rede limitada, não criticidade.');});
   cy.on('tap','edge',ev=>{const e=ev.target,d=e.data();cy.elements().addClass('dim');e.removeClass('dim');e.connectedNodes().removeClass('dim');detail(d.a+' ↔ '+d.b+' | '+format(d.assets)+' ativos distintos · '+format(d.pairs)+' pares · intervalo '+format(d.min)+'–'+format(d.max)+' min. Associação, não causa.');});
   cy.on('tap',ev=>{if(ev.target===cy){cy.elements().removeClass('dim');detail('Selecione um nó ou uma ligação.')}});
   observer=new ResizeObserver(()=>{if(cy&&$('pmGraphCanvas').clientWidth){cy.resize()}});observer.observe($('pmGraphCanvas'));
  }catch(e){destroy();$('pmGraphCanvas').textContent='Rede indisponível. Consulte a tabela de correlações.';console.warn(e.message)}
 }
 $('pmGraphLimit').onchange=$('pmGraphSort').onchange=draw;$('pmGraphFit').onclick=()=>cy?.fit(undefined,35);
 function update(result){pairs=result?.pairs||[];partial=!!result?.truncated;completed=!!result;draw()}
 return {update,redraw:draw,clear:()=>update(null)};
}

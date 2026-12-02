import {TabulatorFull as Tabulator} from 'tabulator-tables';
import 'tabulator-tables/dist/css/tabulator_midnight.min.css';

const plain=(title,field,extra={})=>({title,field,formatter:'plaintext',headerFilter:'input',headerFilterPlaceholder:'Filtrar…',minWidth:105,...extra});
const num=(title,field)=>plain(title,field,{sorter:'number',hozAlign:'right',headerFilter:'number',minWidth:95});
function priority(cell){const span=document.createElement('span');const value=String(cell.getValue()||'');span.textContent=value;span.className='badge '+({Alta:'red','Atenção':'yellow','Média':'yellow',Baixa:'green',Indefinida:'gray',Desconhecida:'gray'}[value]||'gray');return span}
const pri=(title,field)=>plain(title,field,{formatter:priority,minWidth:115});
const columns={
 triage:[pri('Triagem','priority'),plain('TAG','tag'),plain('Número de série','asset'),plain('Modelo','model'),plain('Fonte','ecm'),plain('Código','code'),plain('Descrição','desc',{minWidth:220,widthGrow:3}),plain('Sistema','system'),num('Agrupamentos','n'),num('Contagem','sum'),plain('Primeiro UTC','first'),plain('Último UTC','last'),plain('Encaminhamento','action',{minWidth:240,widthGrow:3})],
 records:[plain('Início UTC','time',{minWidth:180}),plain('TAG','tag'),plain('Número de série','serial'),plain('Modelo','model'),plain('Família','type'),plain('Código','code'),plain('Fonte','ecm'),pri('Severidade máxima','severity'),num('Alto','l3'),num('Médio','l2'),num('Baixo','l1'),num('Contagem','count'),plain('Sistema','system'),plain('Descrição','desc',{minWidth:240,widthGrow:3}),plain('Indução informada','operator'),num('Medidor','hours')],
 glossary:[plain('Fabricante','make'),plain('Modelo','model'),plain('Tipo de máquina','machine'),plain('Família','type'),plain('Código','code'),plain('EC original','ec'),plain('Descrição original','desc',{minWidth:250,widthGrow:3}),plain('Fonte','ecm'),plain('Sistema proposto','system'),plain('Condição proposta','condition',{minWidth:180})],
 dossier:[pri('Triagem','priority'),plain('TAG','tag'),plain('Número de série','asset'),plain('Fonte','ecm'),plain('Código','code'),plain('Descrição','desc',{minWidth:240,widthGrow:3}),num('Agrupamentos','n'),plain('Encaminhamento','action',{minWidth:220,widthGrow:3})],
 correlation:[plain('Código A','a',{minWidth:210,widthGrow:2}),plain('Código B','b',{minWidth:210,widthGrow:2}),num('Ativos distintos','assets'),num('Pares de agrupamentos','n'),num('Menor intervalo (min)','min'),num('Maior intervalo (min)','max')]
};
const bodyIds={triage:'groups',records:'rows',glossary:'gRows',dossier:'pmDossierGroups',correlation:'pmCorrRows'};
export function createTables(){
 const entries=new Map();
 const desktop=window.matchMedia('(min-width:761px)');
 function hide(key){const e=entries.get(key);if(e){e.section.classList.remove('pm-modern-table-ready');e.box.hidden=true}}
 function show(key,rows){
  if(!desktop.matches||!columns[key])return;
  const section=document.getElementById(key),body=document.getElementById(bodyIds[key]);
  if(!section||section.hidden||!body)return;
  let e=entries.get(key);
  if(!e){
   const native=body.closest('.scroll');const box=document.createElement('div');box.className='pm-modern-table';box.hidden=true;
   const controls=document.createElement('div');controls.className='pm-table-controls';const note=document.createElement('span');note.textContent='Filtros por coluna e ordenação locais à tabela. A exportação CSV existente usa os filtros gerais.';
   const reset=document.createElement('button');reset.type='button';reset.textContent='Limpar filtros da tabela';controls.append(note,reset);
   const grid=document.createElement('div');grid.id='pm-grid-'+key;box.append(controls,grid);native.before(box);
   e={section,box,grid,table:null,built:false,latest:rows};entries.set(key,e);
   try{
    box.hidden=false;
    e.table=new Tabulator(grid,{data:rows,columns:columns[key],layout:'fitDataStretch',height:'min(65vh, 720px)',pagination:true,paginationSize:50,paginationSizeSelector:[25,50,100],paginationCounter:'rows',placeholder:'Sem registros no recorte',locale:'pt-br',langs:{'pt-br':{pagination:{page_size:'Linhas',page_title:'Página',first:'Primeira',first_title:'Primeira página',last:'Última',last_title:'Última página',prev:'Anterior',prev_title:'Página anterior',next:'Próxima',next_title:'Próxima página',all:'Todas',counter:{showing:'Exibindo',of:'de',rows:'linhas',pages:'páginas'}}}},columnDefaults:{resizable:true,headerSort:true,tooltip:false},renderVertical:'virtual'});
    e.table.on('tableBuilt',()=>{e.built=true;e.table.replaceData(e.latest).then(()=>{e.section.classList.add('pm-modern-table-ready')}).catch(()=>hide(key))});reset.onclick=()=>{e.table.clearHeaderFilter();e.table.clearSort()};
   }catch(err){box.hidden=true;hide(key);console.warn('Tabela nativa preservada.',err.message)}
  }else{
   e.latest=rows;
   if(e.built){e.box.hidden=false;e.section.classList.add('pm-modern-table-ready');e.table.replaceData(rows).then(()=>e.table.redraw(true)).catch(()=>hide(key))}
  }
 }
 function reset(){for(const e of entries.values()){e.section.classList.remove('pm-modern-table-ready');try{e.table?.destroy()}catch{}e.box.remove()}entries.clear()}
 return {show,hide,reset};
}

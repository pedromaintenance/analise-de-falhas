import {QUERIES,SQL_LABELS,projectSQLRows} from './sql-contract.js';
import './sql-workbench.css';
const $=id=>document.getElementById(id);
const fmt=v=>v===null||v===undefined?'—':typeof v==='number'?v.toLocaleString('pt-BR'):String(v);
function cell(tag,value){const x=document.createElement(tag);x.textContent=fmt(value);return x}
function table(target,columns,rows){target.replaceChildren();const head=document.createElement('thead'),tr=document.createElement('tr');for(const k of columns)tr.append(cell('th',SQL_LABELS[k]||k));head.append(tr);const body=document.createElement('tbody');for(const row of rows){const r=document.createElement('tr');for(const k of columns)r.append(cell('td',row[k]));body.append(r)}target.append(head,body)}
export function mountSQL(root,bridge){
 root.innerHTML='<div class="panel"><h3>Consultas SQL predefinidas · DuckDB-Wasm</h3><p class="muted">Banco temporário em memória. Apenas o recorte dos filtros gerais é carregado. Não há console livre, cruzamento com arquivos externos nem persistência.</p><div class="toolbar"><label>Consulta<select id="pmSQLQuery"></select></label><button type="button" class="primary" id="pmSQLRun">Executar análise SQL</button><button type="button" id="pmSQLExport" disabled>Exportar resultado CSV</button></div><details><summary>SQL executado (somente leitura)</summary><pre id="pmSQLCode"></pre></details><p id="pmSQLStatus" role="status" class="notice">Selecione uma consulta para iniciar o motor local.</p></div><div class="panel"><h3>Validação cruzada · JavaScript × DuckDB</h3><p class="muted">Conferência exata de sete métricas inteiras; divergências bloqueiam a exportação SQL.</p><div class="scroll"><table id="pmSQLChecks"></table></div></div><div class="panel"><h3>Resultado da consulta</h3><p class="muted">Até 500 grupos por consulta. Totais da validação consideram todo o recorte. Dias sem registros não são inferidos como zero.</p><div class="scroll"><table id="pmSQLResult"></table></div></div>';
 for(const [key,q] of Object.entries(QUERIES))$('pmSQLQuery').add(new Option(q.label,key));
 let generation=0,busy=false,latest=null;
 function reset(message){generation++;latest=null;delete $('pmSQLStatus').dataset.result;$('pmSQLExport').disabled=true;$('pmSQLChecks').replaceChildren();$('pmSQLResult').replaceChildren();$('pmSQLStatus').textContent=message}
 function invalidate(){reset('Recorte alterado. Execute novamente para atualizar os resultados.')}
 function queryChanged(){$('pmSQLCode').textContent=QUERIES[$('pmSQLQuery').value].sql;reset('Consulta selecionada. Execute a análise.')}
 $('pmSQLQuery').onchange=queryChanged;queryChanged();
 $('pmSQLRun').onclick=async()=>{
  if(busy)return;
  reset('Inicializando DuckDB-Wasm e processando o recorte local…');const token=generation;busy=true;$('pmSQLRun').disabled=true;
  try{
   const rows=projectSQLRows(bridge.snapshot());const key=$('pmSQLQuery').value;
   const {runAnalytics}=await import('./analytics-db.js');
   const result=await runAnalytics(rows,key);
   if(token!==generation)return;
   const checks=result.checks.map(c=>({metric:SQL_LABELS[c.key]||c.key,js:c.js,sql:c.sql,status:c.equal?'OK':'DIVERGÊNCIA'}));
   table($('pmSQLChecks'),['metric','js','sql','status'],checks);
   for(const [i,label] of ['Métrica','JavaScript','DuckDB','Conferência'].entries())$('pmSQLChecks').tHead.rows[0].cells[i].textContent=label;
   for(const [i,c] of checks.entries())$('pmSQLChecks').tBodies[0].rows[i].lastCell.className=c.status==='OK'?'green':'red';
   table($('pmSQLResult'),result.columns,result.rows);
   const pass=result.checks.every(c=>c.equal);
   $('pmSQLStatus').textContent=(pass?'Conferência aprovada · ':'Divergência detectada · ')+rows.length.toLocaleString('pt-BR')+' agrupamentos · '+result.rows.length+' grupos retornados. '+(result.summary.native_clusters===0?'Base sem contadores nativos separados. ':'')+'Motor liberado da memória após a consulta.';
   $('pmSQLStatus').dataset.result=pass?'pass':'fail';
   if(pass){latest=result;$('pmSQLExport').disabled=false}
  }catch(e){if(token===generation){$('pmSQLStatus').textContent='Motor SQL indisponível: '+String(e.message||e).slice(0,240)+'. O motor JavaScript permanece ativo.';$('pmSQLStatus').dataset.result='error'}}
  finally{busy=false;$('pmSQLRun').disabled=false}
 };
 $('pmSQLExport').onclick=()=>{if(latest)bridge.exportCSV('PM-resultado-SQL.csv',[latest.columns.map(k=>SQL_LABELS[k]||k),...latest.rows.map(r=>latest.columns.map(k=>r[k]))])};
 return {invalidate};
}

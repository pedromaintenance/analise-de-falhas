import Papa from 'papaparse';
import {read,utils} from 'xlsx';
import Ajv from 'ajv';

const ajv=new Ajv({allErrors:false,strict:true});
const scalar={anyOf:[{type:'string'},{type:'number'}]};
const optional={anyOf:[{type:'string'},{type:'number'},{type:'boolean'},{type:'null'}]};
const properties=Object.fromEntries([
 'assetSerialNumber','assetModel','faultTypeName','startTime','severityLevel1Count','severityLevel2Count','severityLevel3Count'
].map(k=>[k,scalar]));
for(const k of ['assetMakeName','assetName','faultCodeKeyDescription','faultCodeKeyCid','faultCodeKeyFmi','faultCodeKeyEid','faultCodeKeySpn','isOperatorInducedFault','combinedServiceMeterReadingReading','combinedServiceMeterReadingUnitOfMeasure','sourceName','locationAddress'])properties[k]=optional;
const check=ajv.compile({type:'object',required:['assetSerialNumber','assetModel','faultTypeName','startTime','severityLevel1Count','severityLevel2Count','severityLevel3Count'],properties,additionalProperties:true});
export function validRow(row){return !!check(row)}

export function parseCSV(text){
 let s=String(text).replace(/^\uFEFF/,'');let sep=s.match(/^sep=([,;\t])\r?\n/i);
 if(sep)s=s.slice(sep[0].length);
 const parsed=Papa.parse(s,{delimiter:sep?.[1]||'',delimitersToGuess:[',',';','\t'],dynamicTyping:false,skipEmptyLines:false,download:false});
 if(parsed.errors.some(e=>e.code==='MissingQuotes'))throw new Error('CSV contém aspas não fechadas.');
 if(!parsed.data.length)throw new Error('CSV vazio.');
 return parsed.data;
}
export function parseXLSX(buffer){
 const wb=read(buffer,{type:'array',cellDates:false,cellFormula:false,cellHTML:false,cellStyles:false,sheetRows:250001});
 if(wb.Workbook?.WBProps?.date1904)throw new Error('Calendário Excel 1904 ainda não suportado; exporte CSV.');
 return wb.SheetNames.map(name=>{
 const ws=wb.Sheets[name];const range=ws['!fullref']||ws['!ref'];
 if(range){const r=utils.decode_range(range);if(r.e.r-r.s.r+1>250000||r.e.c-r.s.c+1>256)throw new Error('Planilha excede limite de 250 mil linhas ou 256 colunas.')}
 return {name,rows:utils.sheet_to_json(ws,{header:1,raw:true,defval:'',blankrows:true})};
 });
}

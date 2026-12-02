import {describe,it,expect} from 'vitest';
import {parseCSV,parseXLSX,validRow} from '../src/ingestion.js';
import {utils,write} from 'xlsx';
import {row,headers,csv} from './fixture.js';
describe('ingestão',()=>{
 it('preserva códigos e contadores CSV como texto',()=>{const a=parseCSV(csv());expect(a[0]).toEqual(headers);expect(a[1][headers.indexOf('severityLevel3Count')]).toBe('2');});
 it('suporta delimitadores e campo entre aspas',()=>expect(parseCSV('sep=;\nA;B\n"1;2";003')[1]).toEqual(['1;2','003']));
 it('rejeita aspas não fechadas',()=>expect(()=>parseCSV('A;B\n"broken;2')).toThrow());
 it('preserva números XLSX',()=>{const w=utils.book_new();utils.book_append_sheet(w,utils.aoa_to_sheet([headers,headers.map(k=>row[k])]),'Test');const a=parseXLSX(write(w,{type:'array',bookType:'xlsx'}));expect(a[0].rows[0]).toEqual(headers);expect(a[0].rows[1][headers.indexOf('severityLevel3Count')]).toBe(2);});
 it('valida estrutura sem coerção',()=>{expect(validRow(row)).toBe(true);expect(validRow({...row,severityLevel3Count:{bad:true}})).toBe(false);expect(validRow({...row,startTime:null})).toBe(false);});
});

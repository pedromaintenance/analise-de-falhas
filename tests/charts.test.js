import {describe,it,expect} from 'vitest';
import {rankingOption,trendOption,heatOption,severityOption} from '../src/charts.js';
describe('opções dos gráficos',()=>{
 it('preserva o denominador completo do Pareto',()=>{const o=rankingOption([['A',4],['B',2]],10,true);expect(o.series[1].data).toEqual([40,60]);});
 it('tendência por agrupamento usa severidade máxima e UTC',()=>{const t=Date.UTC(2026,0,1),o=trendOption([{time:t,severity:'Alta'},{time:t,severity:'Média'},{time:t+86400000,severity:'Baixa'}]);expect(o.xAxis.data).toEqual(['2026-01-01','2026-01-02']);expect(o.series.map(s=>s.data)).toEqual([[1,0],[1,0],[0,1],[0,0]]);});
 it('heatmap conta por ativo e dia, não por contador',()=>{const t=Date.UTC(2026,0,1),o=heatOption([{asset:'PM-001',time:t},{asset:'PM-001',time:t}], [{asset:'PM-001'}],t+86400000);expect(o.series[0].data.at(-1)).toEqual([6,0,2]);});
 it('severidade preserva os contadores recebidos',()=>expect(severityOption([['Alta',3],['Média',5]]).series[0].data.map(x=>x.value)).toEqual([3,5]));
});

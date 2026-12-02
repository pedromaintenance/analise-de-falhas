import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
export function buildAudit(target='public'){
 const html=readFileSync('index.html','utf8'),template=readFileSync('scripts/asset-audit-template.html','utf8');
 const manifest=JSON.parse(readFileSync('scripts/equipment-manifest.json','utf8')),reference=JSON.parse(readFileSync('scripts/audit-models.json','utf8'));
 const sprite=html.slice(html.indexOf('function sprite('),html.indexOf('function pmMachineIcon('));
 const categories=html.slice(html.indexOf('const machineRules='),html.indexOf('const systemRules='));
 const brand=html.match(/<img class="pm-brand"[^>]*>/)?.[0];assert(brand&&sprite.startsWith('function sprite(')&&categories.startsWith('const machineRules='));
 const resolve=new Function("const norm=v=>String(v??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();"+sprite+";return sprite")();
 for(const model of reference){const r=resolve(model);if(r)assert(Object.hasOwn(manifest.files,r.file),'Unpublished mapping '+model)}
 const output=template.replace('<!--PM_LOGO-->',()=>brand).replace('/*PM_GENERATED_DATA*/',()=> 'const MANIFEST='+JSON.stringify(manifest)+',REFERENCE='+JSON.stringify(reference)+';').replace('/*PM_GENERATED_RULES*/',()=>sprite+'\n'+categories);
 for(const m of output.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
 const dir=join(target,'assets-audit');mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'index.html'),output);console.log('Asset audit page prepared: '+reference.length+' reference models');
}

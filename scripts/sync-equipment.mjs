import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {buildAudit} from './build-asset-audit.mjs';
const m=JSON.parse(readFileSync(new URL('./equipment-manifest.json',import.meta.url),'utf8'));
const dir=join(process.argv[2]||'public','equipment');mkdirSync(dir,{recursive:true});
for(const [name,sha] of Object.entries(m.files)){
 const url='https://raw.githubusercontent.com/'+m.source+'/'+m.commit+'/'+m.directory+'/'+name;
 const data=execFileSync('curl',['--fail','--silent','--show-error','--location','--retry','3','--max-time','60',url],{maxBuffer:8*1024*1024});
 const actual=createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
 if(actual!==sha)throw Error('Asset integrity mismatch: '+name);
 writeFileSync(join(dir,name),data);console.log('Verified '+name+' ('+data.length+' bytes)');
}

buildAudit(process.argv[2]||'public');

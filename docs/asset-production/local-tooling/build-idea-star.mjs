import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
const lab=dirname(fileURLToPath(import.meta.url));
const asset=resolve(lab,'projects/2b1-experience/idea-star');
function run(args){const r=spawnSync(process.execPath,args,{cwd:lab,stdio:'inherit'});if(r.status!==0)process.exit(r.status||1)}
run(['tools/sculta/bin/sculta.mjs','eval','--strict','--critique','--profile','visual','--scene','--out',asset+'/idea-star.raw.glb','--render',asset+'/idea-star-quad.png','--view','quad','--size','1024',asset+'/idea-star.sculta']);
run(['tools/sculta/bin/sculta.mjs','render','--strict','--scene','--out',asset+'/idea-star-preview.png','--view','iso','--size','1024',asset+'/idea-star.sculta']);
run(['optimize.mjs',asset+'/idea-star.raw.glb',asset+'/idea-star.glb','Idea Star','2B1 Creative']);
// Explicit delivery step. Only own artwork + reports go into the website; tools stay here.
const website=resolve(lab,'../site/experience/assets/custom');await mkdir(website,{recursive:true});
for(const file of ['idea-star.glb','idea-star-preview.png'])await copyFile(resolve(asset,file),resolve(website,file));
const docs=resolve(lab,'../site/docs/asset-production');await mkdir(docs,{recursive:true});
for(const file of ['idea-star.sculta','idea-star.glb.summary.json','idea-star.glb.validation.json'])await copyFile(resolve(asset,file),resolve(docs,file));
const summary=JSON.parse(await readFile(asset+'/idea-star.glb.summary.json','utf8'));
await writeFile(resolve(docs,'IDEA-STAR-PROVENANCE.json'),JSON.stringify({asset:'2B1 Idea Star',author:'2B1 Creative',kind:'Original procedural design; not image reconstruction',tool:'Sculta 0.6.0 MIT, local WASM',toolRevision:'b7079ac750f59270f8466f65af9dbf2e28db71de',optimization:'glTF-Transform 4.5.1; meshoptimizer 1.3.0',ownership:'Agency-owned brand artwork; source and exported mesh may be handed to the owner. No third-party mesh or texture used.',source:'idea-star.sculta',delivery:'experience/assets/custom/idea-star.glb',costUSD:0,...summary},null,2)+'\n');

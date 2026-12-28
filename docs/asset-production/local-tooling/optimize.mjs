import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,weld,meshopt} from '@gltf-transform/functions';
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import validator from 'gltf-validator';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {basename} from 'node:path';

const [input,output,assetName='Custom asset',author='2B1 Creative']=process.argv.slice(2);
if(!input||!output)throw new Error('Usage: node optimize.mjs input.glb output.glb [asset-name] [author]');
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const document=await io.read(input),root=document.getRoot();
// Sculta's analytic/quad editing metadata belongs in the source master, not the browser delivery.
for(const p of [root,...root.listNodes(),...root.listMeshes(),...root.listMaterials(),...root.listMeshes().flatMap(m=>m.listPrimitives())])p.setExtras({});
root.setExtras({author,asset:assetName,purpose:'Source master retained separately.'});
await document.transform(dedup(),prune(),weld(),meshopt({encoder:MeshoptEncoder,level:'high'}));
await io.write(output,document);
const data=await readFile(output),report=await validator.validateBytes(new Uint8Array(data),{uri:basename(output),maxIssues:200});
await writeFile(output+'.validation.json',JSON.stringify(report,null,2)+'\n');
const decoded=await io.read(output);let triangles=0;
for(const mesh of decoded.getRoot().listMeshes())for(const p of mesh.listPrimitives())triangles+=(p.getIndices()?.getCount()||p.getAttribute('POSITION').getCount())/3;
const summary={inputBytes:(await stat(input)).size,outputBytes:data.length,triangles,nodes:decoded.getRoot().listNodes().length,meshes:decoded.getRoot().listMeshes().length,materials:decoded.getRoot().listMaterials().length,sha256:createHash('sha256').update(data).digest('hex'),validatorErrors:report.issues.numErrors,validatorWarnings:report.issues.numWarnings};
await writeFile(output+'.summary.json',JSON.stringify(summary,null,2)+'\n');console.log(summary);
if(report.issues.numErrors)process.exitCode=1;

const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/ASSET-LICENSES.json'),'utf8'));
function glb(file){
  const data=fs.readFileSync(path.join(root,'experience/assets/people',file));
  assert.equal(data.toString('ascii',0,4),'glTF');assert.equal(data.readUInt32LE(4),2);assert.equal(data.readUInt32LE(8),data.length);
  return JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
}
test('every sourced visual file matches its recorded checksum, free budget and redistribution license',()=>{
  assert.equal(manifest.budgetUSD,0);
  for(const asset of manifest.assets){
    const data=fs.readFileSync(path.join(root,asset.file));
    assert.equal(data.length,asset.bytes,asset.file);
    assert.equal(crypto.createHash('sha256').update(data).digest('hex'),asset.sha256,asset.file);
    assert.ok(['MIT','CC0-1.0'].includes(asset.license));assert.equal(asset.costUSD,0);
  }
});
test('both actor quality levels contain actual skinned geometry and matching seated-animation bones',()=>{
  for(const [id,gender] of [['Female_Adult_01','female'],['Male_Adult_01','male']]){
    const animation=glb('rocketbox-anims-'+gender+'.glb');
    const clip=animation.animations.find(a=>a.name==='sit_table_idle');assert.ok(clip);
    for(const lod of ['low','mid']){
      const actor=glb(id+'.'+lod+'.glb');assert.ok(actor.skins.length);assert.ok(actor.meshes.length);
      assert.ok(actor.extensionsRequired.includes('EXT_meshopt_compression'));
      const names=new Set(actor.nodes.map(n=>n.name));
      for(const channel of clip.channels)assert.ok(names.has(animation.nodes[channel.target.node].name),'Missing animated bone');
    }
  }
});
test('the renderer module graph resolves locally, including GLTFLoader dependencies',()=>{
  const seen=new Set();
  function visit(file){
    if(seen.has(file))return;seen.add(file);
    const source=fs.readFileSync(file,'utf8');
    for(const match of source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)){
      const specifier=match[1];
      // Documentation examples in vendor comments can contain public import-map paths.
      if(!specifier.startsWith('.'))continue;
      const target=path.resolve(path.dirname(file),specifier.split('?')[0]);assert.ok(fs.existsSync(target),target);visit(target);
    }
  }
  visit(path.join(root,'experience/studio-renderer.js'));
  visit(path.join(root,'experience/film.js'));
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
test('original Idea Star delivery is self-contained, validated and compatible with the existing meshopt loader',()=>{
  const provenance=JSON.parse(fs.readFileSync(path.join(root,'docs/asset-production/IDEA-STAR-PROVENANCE.json'),'utf8'));
  const data=fs.readFileSync(path.join(root,provenance.delivery));
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),provenance.sha256);
  assert.equal(provenance.validatorErrors,0);assert.equal(provenance.validatorWarnings,0);
  assert.equal(data.toString('ascii',0,4),'glTF');assert.equal(data.readUInt32LE(8),data.length);
  const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
  assert.ok(json.extensionsRequired.includes('EXT_meshopt_compression'));
  assert.ok(json.buffers.every(b=>!b.uri));assert.equal(json.meshes.length,6);assert.equal(json.materials.length,4);
  assert.ok(fs.existsSync(path.join(root,'experience/vendor/meshopt_decoder.module.js')));
});

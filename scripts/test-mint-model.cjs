const fs=require('node:fs'),assert=require('node:assert/strict');
for(const folder of ['mint-hamster','sketchfab-hamster']){
const b=fs.readFileSync('assets/models/'+folder+'/hamster-rigged.glb');
assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(8),b.length);
const size=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+size)),bin=b.subarray(28+size);
function values(index){const a=g.accessors[index],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type],bytes=a.componentType===5123?2:4,read=a.componentType===5123?'readUInt16LE':'readFloatLE';return Array.from({length:a.count},(_,i)=>Array.from({length:n},(_,j)=>bin[read]((v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||n*bytes)+j*bytes)));}
const mesh=g.meshes[0].primitives[0],weights=values(mesh.attributes.WEIGHTS_0),joints=values(mesh.attributes.JOINTS_0);
assert.equal(weights.length,g.accessors[mesh.attributes.POSITION].count);
for(let i=0;i<weights.length;i++){assert(Math.abs(weights[i].reduce((a,b)=>a+b,0)-1)<1e-5);assert(weights[i].every(w=>Number.isFinite(w)&&w>=0));assert(joints[i].every(j=>j>=0&&j<g.skins[0].joints.length));}
assert.equal(values(g.skins[0].inverseBindMatrices).length,g.skins[0].joints.length);
assert.deepEqual(g.animations.map(a=>a.name).sort(),['Idle','Sit','Sleep','Walk','Wave']);
for(const clip of g.animations)for(const channel of clip.channels){const s=clip.samplers[channel.sampler],times=values(s.input).flat(),frames=values(s.output);assert.equal(times.length,frames.length);assert(times.every((t,i)=>i===0||t>times[i-1]));assert(frames.flat().every(Number.isFinite));assert(g.skins[0].joints.includes(channel.target.node));if(channel.target.path==='rotation')for(const q of frames)assert(Math.abs(Math.hypot(...q)-1)<1e-5);}
const walk=g.animations.find(a=>a.name==='Walk');assert(walk.channels.some(c=>g.nodes[c.target.node].name==='LeftFoot'));assert(walk.channels.some(c=>g.nodes[c.target.node].name==='RightFoot'));
if(folder==='sketchfab-hamster')assert(g.accessors[mesh.indices].count/3<=45000,'Runtime triangle budget');
console.log(folder+': valid skin weights, bone indices, bind matrices and five finite animation clips.');
}

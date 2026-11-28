// Offline tool: node scripts/optimize-sketchfab-hamster.cjs <meshopt_simplifier.cjs>
// Use the official meshoptimizer v0.25 JS simplifier; it is not an app dependency.
const fs=require('node:fs'),path=require('node:path');
const simplifier=require(path.resolve(process.argv[2]||'temp/model-trial/meshopt_simplifier.cjs'));
(async()=>{
 await simplifier.ready;
 const source='模型源文件/sketchfab-hamster/hamster.glb',b=fs.readFileSync(source),len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len)),bin=b.subarray(28+len);
 function read(index){const a=g.accessors[index],v=g.bufferViews[a.bufferView],width={VEC3:3,VEC2:2,SCALAR:1}[a.type],Type=a.componentType===5126?Float32Array:Uint32Array;const result=new Type(a.count*width);for(let i=0;i<a.count;i++)for(let k=0;k<width;k++)result[i*width+k]=bin[a.componentType===5126?'readFloatLE':'readUInt32LE']((v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||width*4)+k*4);return result}
 const p=g.meshes[0].primitives[0],positions=read(p.attributes.POSITION),normals=read(p.attributes.NORMAL),uv=read(p.attributes.TEXCOORD_0),indices=read(p.indices),attrs=new Float32Array(positions.length/3*5);
 for(let i=0;i<positions.length/3;i++)attrs.set([normals[i*3],normals[i*3+1],normals[i*3+2],uv[i*2],uv[i*2+1]],i*5);
 const [reduced,error]=simplifier.simplifyWithAttributes(indices,positions,3,attrs,5,[.1,.1,.1,.2,.2],null,120000,.012,['LockBorder']);
 const [remap,count]=simplifier.compactMesh(reduced),oldViews=g.bufferViews;g.bufferViews=[];g.accessors=[];const chunks=[];let offset=0;
 function view(bytes){const padded=Buffer.alloc(Math.ceil(bytes.length/4)*4);bytes.copy(padded);const id=g.bufferViews.length;g.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length});offset+=padded.length;chunks.push(padded);return id}
 function access(array,type,component){const width={SCALAR:1,VEC2:2,VEC3:3}[type],a={bufferView:view(Buffer.from(array.buffer)),componentType:component,count:array.length/width,type};if(type==='VEC3'){a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<array.length;i++){a.min[i%3]=Math.min(a.min[i%3],array[i]);a.max[i%3]=Math.max(a.max[i%3],array[i])}}g.accessors.push(a);return g.accessors.length-1}
 for(const [name,input,width] of [['POSITION',positions,3],['NORMAL',normals,3],['TEXCOORD_0',uv,2]]){const out=new Float32Array(count*width);for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff)out.set(input.subarray(i*width,i*width+width),remap[i]*width);p.attributes[name]=access(out,width===3?'VEC3':'VEC2',5126)}
 p.indices=access(reduced,'SCALAR',5125);
 for(const image of g.images){const v=oldViews[image.bufferView];image.bufferView=view(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength))}
 g.buffers=[{byteLength:offset}];g.asset.extras={source:'https://sketchfab.com/3d-models/hamster-e9b90769611e41cdb28476d9f0284ff5',author:'Hariidesu',license:'CC-BY-4.0',modifications:'meshoptimizer v0.25 topology-preserving simplification; UVs and normals retained',originalTriangles:indices.length/3,triangles:reduced.length/3,error};
 const json=Buffer.from(JSON.stringify(g)),jp=Buffer.alloc(Math.ceil(json.length/4)*4,32);json.copy(jp);const header=Buffer.alloc(20);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+jp.length+offset,8);header.writeUInt32LE(jp.length,12);header.writeUInt32LE(0x4e4f534a,16);const bh=Buffer.alloc(8);bh.writeUInt32LE(offset);bh.writeUInt32LE(0x004e4942,4);fs.writeFileSync(source.replace('.glb','-optimized.glb'),Buffer.concat([header,jp,bh,...chunks]));console.log(JSON.stringify({triangles:reduced.length/3,vertices:count,error,originalTriangles:indices.length/3}));
})();

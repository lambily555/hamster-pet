const assert=require('node:assert/strict'),sim=require('../src/town-sim.js');
const make=count=>({...sim.defaults(),npcs:Array.from({length:count},(_,i)=>({id:'sample-'+i,name:'resident-'+i,coat:'pudding',alive:true})),offspring:[],npcOffspring:[]});
for(const count of [0,1,9,19,20,30]){
 const state=make(count);sim.assignResidentModels(state);
 const assigned=state.npcs.filter(n=>n.modelVariant),counts=['mint','sketchfab'].map(v=>assigned.filter(n=>n.modelVariant===v).length);
 assert.equal(assigned.length,Math.min(count,20));assert.ok(counts.every(n=>n<=10));assert.ok(Math.abs(counts[0]-counts[1])<=1);assert.equal(state.npcs.length,count);
 const before=Object.fromEntries(assigned.map(n=>[n.id,[n.modelVariant,n.coat]]));state.npcs.reverse();sim.assignResidentModels(state);
 for(const n of assigned)assert.deepEqual([n.modelVariant,n.coat],before[n.id]);
}
const state=make(24);state.npcs[0].id=state.mainId;state.npcs[1].alive=false;state.npcs[2].transferredToMain=true;sim.assignResidentModels(state);
assert.ok(state.npcs.slice(0,3).every(n=>!n.modelVariant));
const syrian=state.npcs.filter(n=>n.modelVariant==='sketchfab');assert.equal(syrian.length,10);
for(const coat of ['chocolate','fire','rust','golden','cream','black'])assert.ok(syrian.some(n=>n.coat===coat));
const before=structuredClone(state);state.npcs.find(n=>n.modelVariant==='mint').alive=false;sim.assignResidentModels(state);
assert.equal(state.npcs.filter(n=>n.alive&&n.modelVariant==='mint').length,10);
for(const n of before.npcs.filter(n=>n.modelVariant))assert.equal(state.npcs.find(x=>x.id===n.id).coat,n.coat);
console.log('Resident allocation: 10 + 10, stable identities, diverse coats, main/deceased excluded, vacancies filled.');

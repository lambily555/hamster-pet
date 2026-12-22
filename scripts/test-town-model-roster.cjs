const assert=require('node:assert/strict');
(async()=>{
 const {assignTownModels,residentAppearance}=await import('../src/town-resident-models.js');
 for(let count=0;count<=60;count++){
   const npcs=Array.from({length:count},(_,i)=>({id:'n'+i,coat:'pudding'}));
   const state={mainId:'owner',npcs:[...npcs,{id:'owner'},{id:'dead',alive:false},{id:'former',transferredToMain:true}],offspring:npcs.slice(0,1)};
   const snapshot=JSON.stringify(state);
   assignTownModels(state);
   const before=npcs.map(residentAppearance);
   const groups=['balanced','sketchfab','mint','booth'].map(v=>before.filter(n=>n.variant===v));
   const sizes=groups.map(group=>group.length);
   assert.equal(sizes.reduce((a,b)=>a+b,0),count);
   assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1);
   if(count>=16)assert.deepEqual(new Set(groups[0].map(n=>n.coat)),new Set(['three-line','violet','pudding','silver']));
   assert.deepEqual(residentAppearance({id:'owner'}),{variant:'balanced',coat:'three-line'});
   assert.equal(JSON.stringify(state),snapshot);
   state.npcs.reverse();assignTownModels(state);
   assert.deepEqual(npcs.map(residentAppearance),before);
 }
 console.log('Four resident models passed for 0-60 residents, owner, exclusions, coat rotation and reorder.');
})().catch(e=>{console.error(e);process.exitCode=1});

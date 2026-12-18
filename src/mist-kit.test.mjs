import {test} from 'node:test';import assert from 'node:assert/strict';
import {MIST_ORDER,MIST_KIT,mistPhase,mistWindow,mistMotion,mistContact,mistDeflects,mistDefends,mistConceals,mistCastReason,mistCatalogId,mistTechniqueForCatalog} from './mist-kit.ts';
import {getStyle} from './data/breathing.ts';
test('seven real catalog forms have finite resources and all authored strike windows',()=>{assert.deepEqual(MIST_ORDER.map(id=>MIST_KIT[id].name),getStyle('mist').forms.map(f=>f.name));for(const id of MIST_ORDER){const f=MIST_KIT[id];assert.equal(mistTechniqueForCatalog(mistCatalogId(id)),id);assert.ok(f.cooldown>=f.windup+f.active+f.recovery);assert.ok(f.stamina>0&&f.stamina<=100);const slots=new Set();for(let t=0;t<8;t+=.001){const w=mistWindow(id,t);if(w>=0)slots.add(w);}assert.equal(slots.size,f.hits.length);assert.equal(mistPhase(id,20),'done');assert.ok(mistCastReason(id,0,0));assert.ok(mistCastReason(id,100,1));assert.equal(mistCastReason(id,100,0),'');}assert.equal(MIST_KIT.layers.hits.length,8);assert.equal(mistTechniqueForCatalog('water-01'),null);});
test('all movement is continuous and frame independent, and starts after preparation',()=>{for(const id of MIST_ORDER){const f=MIST_KIT[id];assert.deepEqual(mistMotion(id,0,f.windup),{x:0,y:0});let x=0,y=0;for(let t=0;t<8;t+=.01){const d=mistMotion(id,t,t+.01);x+=d.x;y+=d.y;assert.ok(Math.hypot(d.x,d.y)<15);}assert.ok(Math.abs(x-f.advance)<1e-7,id);assert.ok(Math.abs(y)<1e-7,id);assert.deepEqual(mistMotion(id,10,12),{x:0,y:0});}});
test('thrust has a narrow forward lane; eight cuts do not hit during windup or recovery',()=>{const p={x:0,y:0};assert.equal(mistContact('haze',.45,p,0,{x:100,y:0}),true);assert.equal(mistContact('haze',.45,p,0,{x:100,y:30}),false);assert.equal(mistContact('haze',.45,p,0,{x:-40,y:0}),false);assert.equal(mistWindow('layers',.2),-1);assert.equal(mistWindow('layers',1.6),-1);});
test('Third Form scatters bounded projectiles only during its sweep, without granting melee immunity',()=>{const p={x:0,y:0},near={x:60,y:0};assert.equal(mistDeflects('scatter',.4,p,near),true);for(const t of [0,.21,.77,1])assert.equal(mistDeflects('scatter',t,p,near),false);assert.equal(mistDeflects('scatter',.4,p,{x:100,y:0}),false);for(const id of MIST_ORDER){assert.equal(mistDefends(id,.4,p,near),false);if(id!=='scatter')assert.equal(mistDeflects(id,.4,p,near),false);}});
test('Seventh Form breaks tracking only in three fast bursts; no other form conceals',()=>{const f=MIST_KIT.obscure;for(const q of [.2,.55,.9])assert.equal(mistConceals('obscure',f.windup+q*f.active),true);for(const q of [.01,.4,.7,.99])assert.equal(mistConceals('obscure',f.windup+q*f.active),false);assert.equal(mistConceals('obscure',0),false);assert.equal(mistConceals('obscure',4),false);for(const id of MIST_ORDER.filter(id=>id!=='obscure'))assert.equal(mistConceals(id,.5),false);});
test('planted sweep turns with the caster and leaves the rear open to both hits and bolts',()=>{
 const p={x:270,y:310},t=.51;
 assert.deepEqual(mistMotion('scatter',0,1.5),{x:0,y:0});
 for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  for(const sign of [1,-1]){
   const target={x:p.x+sign*Math.cos(angle)*74,y:p.y+sign*Math.sin(angle)*74};
   assert.equal(mistDeflects('scatter',t,p,target,angle),sign===1);
   assert.equal(mistContact('scatter',t,p,angle,target),sign===1);
  }
 }
});

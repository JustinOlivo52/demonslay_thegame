import {MIST_ORDER} from './mist-kit.ts';
import {test} from 'node:test';import assert from 'node:assert/strict';import {poseOrigin,CHOREOGRAPHY,POSE,CHOREOGRAPHY_ATLAS,choreographyCell,sampleChoreography} from './technique-choreography.ts';import {WATER_ORDER,WATER_KIT,waterWindow} from './water-kit.ts';import {FLAME_ORDER} from './flame-kit.ts';import {THUNDER_ORDER} from './thunder-kit.ts';import {WIND_ORDER} from './wind-kit.ts';
test('all forty revealed techniques have authored anticipation/active/recovery choreography and valid atlas cells',()=>{assert.equal(Object.keys(CHOREOGRAPHY).length,40);for(const [style,ids] of [['water',WATER_ORDER],['flame',FLAME_ORDER],['thunder',THUNDER_ORDER],['wind',WIND_ORDER],['mist',MIST_ORDER]])for(const id of ids){const spec=CHOREOGRAPHY[style+':'+id];assert.ok(spec);for(const phase of ['windup','active','recovery'])for(let i=0;i<=20;i++){const s=sampleChoreography(style,id,phase,i/20);for(let variant=0;variant<4;variant++){const c=choreographyCell(s.pose,variant);assert.ok(c.x>=0&&c.x+c.w<=CHOREOGRAPHY_ATLAS.width);assert.ok(c.y>=0&&c.y+c.h<=CHOREOGRAPHY_ATLAS.height);}}}assert.throws(()=>sampleChoreography('flame','invented','active',.5));assert.throws(()=>choreographyCell(12,0));});
test('Water Wheel includes real tucked/inverted/landing art rather than rotating an upright pose',()=>{const poses=new Set(Array.from({length:101},(_,i)=>sampleChoreography('water','wheel','active',i/100).pose));for(const p of [POSE.tuck,POSE.inverted,POSE.landing,POSE.down])assert.ok(poses.has(p));assert.ok(sampleChoreography('water','wheel','active',.4).lift>20);assert.equal(sampleChoreography('water','wheel','recovery',1).lift,0);});
test('source-led vertical cuts start from the correct guard, thrust stays point-first and Calm stays still',()=>{assert.equal(sampleChoreography('flame','sun','windup',.9).pose,POSE.down);for(const [style,id]of [['water','basin'],['flame','universe']]){assert.equal(sampleChoreography(style,id,'windup',.9).pose,POSE.high);assert.equal(sampleChoreography(style,id,'active',.8).pose,POSE.down);}assert.equal(sampleChoreography('water','ripple','active',.8).pose,POSE.thrust);for(const phase of ['windup','active','recovery'])for(const q of [0,.25,.5,.75,1])assert.equal(sampleChoreography('water','calm',phase,q).pose,POSE.still);for(const id of ['tiger','rengoku'])assert.equal(sampleChoreography('flame',id,'windup',.9).pose,POSE.high);});
test('Constant Flux contains three connected turn cycles, while ninth Water form is non-damaging footwork',()=>{assert.equal(CHOREOGRAPHY['water:flux'].active.filter(p=>p===POSE.turn).length,3);assert.deepEqual(WATER_KIT.turbulent.hits,[]);for(let t=0;t<2;t+=.01)assert.equal(waterWindow('turbulent',t),-1);assert.equal(CHOREOGRAPHY['water:turbulent'].active.includes(POSE.slash),false);});

test('strike contact starts at the authored cut/landing beat, not the first active frame',async()=>{const {flameWindow,FLAME_KIT}=await import('./flame-kit.ts');assert.equal(waterWindow('wheel',WATER_KIT.wheel.windup+.01),-1);assert.equal(waterWindow('wheel',WATER_KIT.wheel.windup+WATER_KIT.wheel.active*.5),0);assert.equal(waterWindow('basin',WATER_KIT.basin.windup+WATER_KIT.basin.active*.2),-1);assert.equal(waterWindow('basin',WATER_KIT.basin.windup+WATER_KIT.basin.active*.8),0);for(const id of ['sun','universe','rengoku']){const f=FLAME_KIT[id];assert.equal(flameWindow(id,f.windup+.01),-1);assert.equal(flameWindow(id,f.windup+f.active*.8),0);}});

test('planted sweep and thrust align each variant with the ground through the turn',()=>{
 for(let variant=0;variant<4;variant++){
  assert.equal(poseOrigin(POSE.turn,variant)*181,154);
  assert.ok(poseOrigin(POSE.thrust,variant)<.8);
  for(const id of ['haze','scatter'])for(const q of [0,.25,.5,.75,1]){
    const sample=sampleChoreography('mist',id,'active',q);
    assert.equal(sample.airborne,false);
    assert.equal(sample.lift,0);
  }
 }
});

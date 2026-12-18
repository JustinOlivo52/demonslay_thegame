import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stridePose,demonPose} from './actor-motion.ts';
test('plant anchors both boots in world space for vertical, diagonal and lateral steps',()=>{
  for(const recruit of [true,false])for(const [x,y] of [[1,0],[0,-1],[-.6,.8]])for(const leg of [0,1]){
    const start=leg*(recruit?44:48);
    const a=stridePose(start,{x,y},leg,recruit),b=stridePose(start+25,{x,y},leg,recruit);
    assert.ok(a.planted&&b.planted);
    assert.ok(Math.hypot(a.x-b.x-25*x,a.y-b.y-25*y)<1e-6);
    assert.equal(stridePose(start+50,{x,y},leg,recruit).planted,false);
  }
});
test('ordinary windups are distinct and the twin strike resets its arm',()=>{
  const signals=['claw','double','heavy','sweep','lunge'].map(id=>[.1,.5,.9].map(t=>demonPose('windup',id,t)));
  assert.equal(new Set(signals.map(s=>JSON.stringify(s))).size,5);
  assert.deepEqual([.1,.45,.65].map(t=>demonPose('strike','double',t).row),[3,2,3]);
});

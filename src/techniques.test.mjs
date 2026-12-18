import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STARTER_KITS,castPose,stepCast} from './techniques.ts';
import {STARTERS} from './character.ts';
import {POSE} from './technique-choreography.ts';

const expected={
  water:[[0,35],[190,45]],
  flame:[[155,38],[25,44]],
  thunder:[[230,45],[0,10,10,10,10,10]],
  wind:[[150,40],[0,48]]
};
function simulate(style,id,dt,target,angle=0){
  const kit=STARTER_KITS[style],p={x:0,y:0},hits=[],poses=new Set();
  const cast={id,angle,elapsed:0,impact:kit.impact(p,angle),origin:{...p},path:[{...p}],windows:new Set()};
  while(kit.phase(id,cast.elapsed)!=='done'){
    stepCast(kit,cast,dt,p,target,(x,y)=>{p.x+=x;p.y+=y;},damage=>{
      assert.equal(kit.phase(id,cast.elapsed),'active');
      hits.push(damage);
      return true;
    });
    poses.add(castPose(style,kit,cast,kit.ids[id]).pose);
  }
  return {p,hits,poses};
}
for(const [style,kit] of Object.entries(STARTER_KITS)){
  for(const [index,id] of ['surface','wheel'].entries()){
    test(style+' '+id+' follows its authored path and lands each beat once at close range',()=>{
      const [travel,...damage]=expected[style][index],f=kit.forms[id];
      assert.equal(f.name,STARTERS[style].forms[index]);
      assert.deepEqual(kit.motion(id,0,f.windup),{x:0,y:0});
      assert.equal(kit.window(id,f.windup),-1);
      assert.equal(kit.window(id,f.windup+f.active+.01),-1);
      for(const dt of [1/120,1/60,1/30,.04]){
        const {p,hits,poses}=simulate(style,id,dt,{x:0,y:50},Math.PI/2);
        assert.ok(Math.abs(p.y-travel)<1e-6&&Math.abs(p.x)<1e-6);
        assert.deepEqual(hits,damage);
        assert.ok(poses.size>=2);
        if(style==='water'&&id==='wheel')for(const pose of [POSE.tuck,POSE.inverted,POSE.landing])assert.ok(poses.has(pose));
        assert.deepEqual(simulate(style,id,dt,{x:-30,y:0}).hits,f.geometry==='circle'?damage:[]);
        assert.deepEqual(simulate(style,id,dt,{x:travel+f.reach+1,y:0}).hits,[]);
      }
    });
  }
}
test('collision stops the dash, then the attack uses the actual position',()=>{
  const kit=STARTER_KITS.thunder,p={x:0,y:0};
  const cast={id:'surface',angle:0,elapsed:0,windows:new Set(),path:[{...p}],impact:{x:0,y:0}};
  stepCast(kit,cast,1,p,{x:145,y:0},dx=>{p.x=Math.min(40,p.x+dx)},()=>assert.fail('hit through obstacle'));
  assert.equal(p.x,40);
});

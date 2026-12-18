import type {StarterStyle} from './character.ts';
import type {Point,TechniqueDefinition,TechniquePhase,TechniqueVisual} from './technique-types.ts';
import {WATER_KIT,waterPhase,waterProgress,waterMotion,waterContact,waterWindow,waterImpact} from './water-kit.ts';
import {FLAME_KIT,flamePhase,flameProgress,flameMotion,flameContact,flameWindow,flameImpact} from './flame-kit.ts';
import {THUNDER_KIT,thunderKit} from './thunder-kit.ts';
import {WIND_KIT,windKit} from './wind-kit.ts';
import {sampleChoreography} from './technique-choreography.ts';

export type Slot = 'surface' | 'wheel';
export type CastRules<Id extends string> = {
  forms: Record<Id,TechniqueDefinition>;
  phase:(id:Id,t:number)=>TechniquePhase;
  progress:(id:Id,t:number)=>number;
  window:(id:Id,t:number)=>number;
  motion:(id:Id,from:number,to:number)=>Point;
  contact:(id:Id,t:number,p:Point,angle:number,target:Point,impact:Point,yielding:boolean)=>boolean;
  impact:(p:Point,angle:number)=>Point;
};
export type ActiveCast<Id extends string> = TechniqueVisual<Id> & {windows:Set<number>};

// Keep the two existing hotkey/save slots. The selected kit owns all gameplay data.
function starters<Id extends string>(kit:CastRules<Id>, ids:Record<Slot,Id>){
  return {
    ids, forms:{surface:kit.forms[ids.surface],wheel:kit.forms[ids.wheel]},
    phase:(slot,t)=>kit.phase(ids[slot],t),
    progress:(slot,t)=>kit.progress(ids[slot],t),
    window:(slot,t)=>kit.window(ids[slot],t),
    motion:(slot,a,b)=>kit.motion(ids[slot],a,b),
    contact:(slot,t,p,angle,target,impact,yielding)=>kit.contact(ids[slot],t,p,angle,target,impact,yielding),
    impact:kit.impact
  } satisfies CastRules<Slot> & {ids:Record<Slot,Id>};
}
export const STARTER_KITS = {
  water:starters({forms:WATER_KIT,phase:waterPhase,progress:waterProgress,motion:waterMotion,contact:waterContact,window:waterWindow,impact:waterImpact},{surface:'surface',wheel:'wheel'}),
  flame:starters({forms:FLAME_KIT,phase:flamePhase,progress:flameProgress,motion:flameMotion,contact:flameContact,window:flameWindow,impact:flameImpact},{surface:'fire',wheel:'sun'}),
  thunder:starters({forms:THUNDER_KIT,...thunderKit},{surface:'flash',wheel:'rice'}),
  wind:starters({forms:WIND_KIT,...windKit},{surface:'dust',wheel:'claws'})
} satisfies Record<StarterStyle,CastRules<Slot> & {ids:Record<Slot,string>}>;

export function castPose<Id extends string>(style:string,kit:CastRules<Id>,cast:TechniqueVisual<Id>,name:string=cast.id){
  const {id,elapsed}=cast, f=kit.forms[id], phase=kit.phase(id,elapsed);
  const t=phase==='windup'?elapsed/f.windup:phase==='active'?kit.progress(id,elapsed):(elapsed-f.windup-f.active)/f.recovery;
  return sampleChoreography(style,name,phase,t);
}

// Both scenes supply terrain collision and damage handling. Stop immediately on a downing.
export function stepCast<Id extends string>(
  kit:CastRules<Id>,cast:ActiveCast<Id>,dt:number,p:Point,target:Point,
  move:(dx:number,dy:number)=>void, hit:(damage:number,index:number)=>boolean,
  yielding=false,reach=kit.forms[cast.id].reach
){
  const {id,angle,elapsed:start}=cast, f=kit.forms[id];
  const end=start+dt, delta=kit.motion(id,start,end);
  const steps=Math.max(1,Math.ceil(Math.hypot(delta.x,delta.y)/5),Math.ceil(dt/.008));
  const cos=Math.cos(angle),sin=Math.sin(angle);
  for(let i=1;i<=steps;i++){
    const time=start+dt*i/steps, m=kit.motion(id,cast.elapsed,time);
    cast.elapsed=time;
    move(cos*m.x-sin*m.y,sin*m.x+cos*m.y);
    const index=kit.window(id,time);
    if(index<0||cast.windows.has(index))continue;
    // Only the legacy debug panel can override reach.
    const enemy=reach===f.reach?target:{x:p.x+(target.x-p.x)*f.reach/reach,y:p.y+(target.y-p.y)*f.reach/reach};
    if(!kit.contact(id,time,p,angle,enemy,cast.impact,yielding))continue;
    cast.windows.add(index);
    if(!hit(f.hits[index],index))return;
  }
  const last=cast.path[cast.path.length-1];
  if(Math.hypot(p.x-last.x,p.y-last.y)>2)cast.path.push({...p});
  if(cast.path.length>90)cast.path.shift();
}

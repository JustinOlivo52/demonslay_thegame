import type Phaser from 'phaser';
import type {Point} from './technique-types';
import type {MeleeId} from './encounters';

// Both feet move in world units. During contact the root advances exactly as far
// as the foot moves back, including the vertical component of diagonal travel.
export function stridePose(distance:number,direction:Point,leg:number,recruit:boolean){
  const stride=recruit?88:96, phase=(distance/stride+leg*.5)%1;
  const planted=phase<.36, swing=Math.max(0,(phase-.36)/.64);
  const lift=Math.sin(swing*Math.PI);
  const along=stride*(planted?.18-phase:-.18*Math.cos(swing*Math.PI));
  const offset=leg?4:-4;
  return {planted,offset,x:offset+direction.x*along,y:direction.y*along-10*lift,
    knee:direction.x*(3+6*lift),rise:3*lift};
}
export function drawStride(g:Phaser.GameObjects.Graphics,x:number,ground:number,distance:number,direction:Point,color:number,recruit:boolean){
  const width=recruit?8:10;
  for(let leg=0;leg<2;leg++){
    const foot=stridePose(distance,direction,leg,recruit);
    const fx=Math.round(x+foot.x),fy=Math.round(ground+foot.y);
    const hx=Math.round(x+foot.offset),hy=Math.round(ground-27);
    const kx=Math.round((hx+fx)/2+foot.knee),ky=Math.round((hy+fy)/2-3-foot.rise);
    g.lineStyle(width,color,1);
    g.lineBetween(hx,hy,kx,ky);
    g.lineBetween(kx,ky,fx,fy-3);
    g.lineStyle(2,recruit?0x353a40:0x60655b,.65);
    g.lineBetween(hx-2,hy,kx-2,ky);
    if(recruit){
      g.lineStyle(7,0xc4c7bb,1);
      g.lineBetween(fx,fy-8,fx,fy-3);
      g.lineStyle(1,0x657376,1);
      g.lineBetween(fx-3,fy-6,fx+3,fy-6);
    }
    const toe=fx+(direction.x<0?-6:-4);
    g.fillStyle(recruit?0x332b25:color);
    g.fillRect(toe,fy-3,10,4);
    g.fillStyle(recruit?0x9b8254:0x303538);
    g.fillRect(toe,fy,10,1);
  }
}

// Row two is a rear-facing counter-pose. Flip it back toward the locked target.
export function demonPose(state:string,attack:MeleeId,progress:number){
  const t=Math.min(1,Math.max(0,progress));
  const prepare=t*(2-t);
  const ready={row:0,lean:0,reverse:false};
  const coil={row:2,lean:-.12*prepare,reverse:true};
  if(state==='windup'){
    switch(attack){
      case 'heavy':return t<.32?ready:{...coil,lean:-.24*prepare};
      case 'lunge':return {...coil,lean:.32*prepare};
      case 'double':return t<.38?coil:t<.56?ready:{...coil,lean:-.18};
      case 'sweep':return t<.28?ready:{...coil,reverse:false};
      case 'claw':return coil;
    }
  }
  if(state==='strike')return attack==='double'&&t>.32&&t<.58?coil:{row:3,lean:.16*(1-t),reverse:false};
  if(state==='downed')return {...ready,lean:.42};
  if(state==='recovery')return {...ready,lean:.19*(1-t)};
  return ready;
}

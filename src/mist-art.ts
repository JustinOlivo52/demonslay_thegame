import type Phaser from 'phaser';
import type {Point} from './technique-types';
type Graphics=Phaser.GameObjects.Graphics;

// Stepped edges and layered, drifting banks. Keep the bright caps below eye level.
function tuft(g:Graphics,x:number,y:number,r:number,opacity:number){
  if(opacity<=0)return;
  const left=2*Math.round((x-r)/2),top=2*Math.round(y/2),w=2*Math.round(r);
  for(const [a,b,h,color,k] of [
    [0,1,4,0x8ab8c6,.46],[.12,.9,0,0xb4d7dd,.78],[.25,.78,-4,0xc9e6e8,.82],
    [.31,.55,-8,0xd7f1ef,.66],[.44,.73,-6,0xe4ffff,.48],[.06,.5,2,0xe5ffff,.38]
  ]){
    g.fillStyle(color,opacity*k);
    g.fillRect(left+Math.floor(a*w/2)*2,top+h,Math.round((b-a)*w/2)*2,4);
  }
}

export function bodyMist(g:Graphics,p:Point,time:number,strength:number){
  for(let i=0;i<18;i++){
    const a=i*2.4+time*3.6,side=Math.cos(a),front=Math.sin(a);
    const radius=28+7*Math.sin(i*4.5+time*4);
    const y=p.y+16+front*8-(i%3)*14;
    const opacity=(.33+.1*front)*strength;
    tuft(g,p.x+side*radius,y,14+5*(i%3),opacity*(Math.abs(side)<.55&&y<p.y+8?.24:1));
  }
}
export function cutMist(g:Graphics,p:Point,angle:number,start:number,sweep:number,r:number,age:number,alpha:number){
  for(let i=0;i<=12;i++){
    const a=angle+start+sweep*i/12;
    const d=r+age*14+Math.sin(4*i+age*3)*4;
    tuft(g,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d-age*12,7+age*7,.32*alpha*(1-age));
  }
}
export type MistCloud={center:Point;born:number;hits:number};
export function impactMist(g:Graphics,cloud:MistCloud,clock:number){
  const age=clock-cloud.born;
  if(age>=1.2)return;
  for(let i=0;i<16;i++){
    const a=i*2.4+age*1.5,r=26+Math.sin(i*3)*6+age*20;
    tuft(g,cloud.center.x+Math.cos(a)*r,cloud.center.y+8+Math.sin(a)*r*.6-age*12,
      14+Math.sin(i*2)*5,(.07+.025*cloud.hits)*(1-age/1.2));
  }
}

import type Phaser from 'phaser';
import {keepMainSprite} from './sprite-cell-cleanup';
import {CHOREOGRAPHY_ATLAS as atlas,choreographyCell,type Pose} from './technique-choreography';
import {paintWaterTechnique} from './water-effects';
import {paintFlameTechnique} from './flame-effects';
import {paintThunderTechnique,paintWindTechnique} from './storm-effects';
import {STARTER_KITS,type Slot} from './techniques';
import type {TechniqueVisual,Point} from './technique-types';
import type {StarterStyle} from './character';

export function registerPoses(textures:Phaser.Textures.TextureManager){
  const source=textures.get('technique-choreography').getSourceImage() as HTMLImageElement;
  const {width,height,cell,poses,variants}=atlas;
  if(source.width!==width||source.height!==height)throw Error('Unexpected choreography atlas dimensions');
  const texture=textures.createCanvas('technique-choreography-clean',width,height)!;
  const context=texture.getContext();
  context.drawImage(source,0,0);
  const pixels=context.getImageData(0,0,width,height);
  keepMainSprite(pixels.data,width,height,cell);
  context.putImageData(pixels,0,0);
  texture.refresh();
  for(let pose=0;pose<poses;pose++)for(let v=0;v<variants;v++){
    const c=choreographyCell(pose as Pose,v);
    texture.add(pose*variants+v,0,c.x,c.y,c.w,c.h);
  }
  texture.setFilter(0); // Nearest neighbour
}

type Graphics=Phaser.GameObjects.Graphics;
export function paintStarter(style:StarterStyle,g:Graphics,light:Graphics,cast:TechniqueVisual<Slot>,p:Point,clock:number){
  switch(style){
    case 'water':return paintWaterTechnique(g,light,cast,p,clock);
    case 'flame':return paintFlameTechnique(g,light,{...cast,id:STARTER_KITS.flame.ids[cast.id]},p,clock);
    case 'wind':return paintWindTechnique(g,light,{...cast,id:STARTER_KITS.wind.ids[cast.id]},p,clock);
    case 'thunder':return paintThunderTechnique(g,light,{...cast,id:STARTER_KITS.thunder.ids[cast.id]},p,clock);
  }
}

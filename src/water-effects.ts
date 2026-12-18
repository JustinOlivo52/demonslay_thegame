import Phaser from 'phaser';
import {WATER_KIT,waterPhase,waterProgress,type Point,type WaterTechnique} from './water-kit';
export type WaterVisual={id:WaterTechnique;elapsed:number;angle:number;origin:Point;impact:Point;path:Point[]};
export function paintWaterTechnique(g:Phaser.GameObjects.Graphics,light:Phaser.GameObjects.Graphics,cast:WaterVisual,p:Point,clock:number){
 const f=WATER_KIT[cast.id],phase=waterPhase(cast.id,cast.elapsed),q=waterProgress(cast.id,cast.elapsed),fade=phase==='recovery'?Math.max(0,1-(cast.elapsed-f.windup-f.active)/f.recovery):1;
 const line=(points:Point[],width=8,alpha=1)=>{if(points.length<2)return;for(const [w,color,a] of [[width+4,0x174e82,.45],[width,0x318fc7,.9],[Math.max(2,width*.42),0x8ae1f0,1],[1,0xe8fcf8,.95]]){g.lineStyle(w,color,a*alpha*fade);g.beginPath();for(const [i,v]of points.entries())if(i===0)g.moveTo(v.x,v.y);else g.lineTo(v.x,v.y);g.strokePath();}for(let i=3;i<points.length;i+=7){const v=points[i];g.fillStyle(0xd5faf5,.85*alpha*fade);g.fillRect(Math.round(v.x)-2,Math.round(v.y)-2,4,2);}};
 const arc=(center:Point,r:number,a:number,length:number,width=8)=>line(Array.from({length:33},(_,i)=>{const t=i/32,angle=a+length*t;return {x:center.x+Math.cos(angle)*r,y:center.y+Math.sin(angle)*r};}),width);
 const ray=(length:number,side=0):Point=>({x:p.x+Math.cos(cast.angle)*length-Math.sin(cast.angle)*side,y:p.y+Math.sin(cast.angle)*length+Math.cos(cast.angle)*side});
 const slash=(r=f.reach,angle=cast.angle,width=9)=>arc(p,r-8,angle-1.1,2.2*Math.min(1,q*2+.15),width);
 if(cast.id==='calm'){
  const feet=p.y+18,r=WATER_KIT.calm.reach;
  if(phase==='windup'){const t=Math.min(1,cast.elapsed/f.windup),y=feet-85*(1-t*t);g.fillStyle(0xbceff4,.95);g.fillEllipse(p.x,y,4+4*t,9);light.lineStyle(1,0x8cdce9,.3);light.strokeEllipse(p.x,feet,12+28*t,5+9*t);return;}
  if(phase==='done')return;
  const opening=Math.min(1,(cast.elapsed-f.windup)/.45);
  g.fillStyle(0x408ea9,.18*fade);g.fillEllipse(p.x,feet,r*2,r*.65);
  for(let i=0;i<3;i++){const ripple=(clock*.2+i/3)%1;g.lineStyle(i===0?2:1,0xb9eff4,(.8-.35*ripple)*fade*opening);g.strokeEllipse(p.x,feet,r*2*(.65+.35*ripple)*opening,r*.65*(.65+.35*ripple)*opening);}
  light.lineStyle(1,0xe5ffff,.45*fade*opening);light.strokeEllipse(p.x,feet,r*2*opening,r*.65*opening);return;
 }
 if(phase==='windup'){light.lineStyle(1,0x96dce5,.4);light.strokeCircle(p.x,p.y,13+cast.elapsed/f.windup*9);if(cast.id==='basin'){g.lineStyle(1,0x96dce5,.4);g.strokeEllipse(cast.impact.x,cast.impact.y,f.reach*2,f.reach*1.2);}return;}
 if(phase==='done')return;
 switch(cast.id){
 case 'surface':slash(95,cast.angle,10);break;
 case 'wheel':{const lift=Math.sin(q*Math.PI)*25;const points=Array.from({length:49},(_,i)=>{const a=q*Math.PI*2+i/48*Math.PI*1.8,forward=Math.cos(a)*56,side=Math.sin(a)*12;return {x:p.x+Math.cos(cast.angle)*forward-Math.sin(cast.angle)*side,y:p.y-17-lift+Math.sin(cast.angle)*forward+Math.cos(cast.angle)*side+Math.sin(a)*72};});line(points,9);
   // Foam curls peel away from the moving rim. Keep the center clear for the flip.
   for(let i=3;i<points.length;i+=5){
     const v=points[i],next=points[i+1]??v,age=(q*3+i*.37)%1;
     const x=v.x+(next.x-v.x)*age*2,y=v.y+(next.y-v.y)*age*2+9*age*age;
     g.fillStyle(0x9eeaff,fade*(1-age)*.85);
     g.fillRect(Math.round(x)-3,Math.round(y),6,4);
     g.fillStyle(0xf2ffff,fade*(1-age));
     g.fillRect(Math.round(x)-1,Math.round(y)-2,4,2);
   }
   break;}
 case 'dance':line(cast.path,10);slash(85,cast.angle+Math.sin(q*Math.PI*6)*.25,8);for(let i=0;i<3;i++){const a=cast.angle-1+i*.9;g.fillStyle(0x7bd2ed,.55*fade);g.fillCircle(p.x+Math.cos(a+q*3)*38,p.y+Math.sin(a+q*3)*38,2);}break;
 case 'tide':{const beat=Math.min(3,Math.floor(q*4)),swing=(q*4)%1;for(let i=Math.max(0,beat-1);i<=beat;i++){const direction=i%2?-1:1;arc(p,70+i*9,cast.angle-direction*1.2,direction*(.4+1.9*(i===beat?swing:1)),8);}line(cast.path,5,.55);break;}
 case 'rain':{arc(p,60,cast.angle-.8,1.6,3);for(let i=0;i<16;i++){const x=cast.impact.x-38+(i*19)%76,y=cast.impact.y-58+((q*90+i*13)%70);g.fillStyle(0xb6edf0,.6*fade);g.fillRect(x,y,1,5);if(i%4===0){g.lineStyle(1,0x8fd4e5,.5*fade);g.strokeEllipse(x,y+18,10,4);}}break;}
 case 'whirlpool':{g.fillStyle(0x326c9e,.10*fade);g.fillCircle(p.x,p.y,f.reach);for(let i=0;i<3;i++){const pts=Array.from({length:49},(_,j)=>{const t=j/48,a=q*Math.PI*4+i*Math.PI*2/3+t*3.8,r=18+t*78;return {x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};});line(pts,6);}break;}
 case 'ripple':{const tip=ray(f.reach),base=ray(18);line([base,tip],5);for(let i=0;i<4;i++){const v=ray(50+i*28);g.lineStyle(1,0xbbf4f2,(.8-i*.12)*fade);g.strokeEllipse(v.x,v.y,10+q*9,6+q*5);}light.lineStyle(2,0xe7ffff,.6*fade);light.lineBetween(tip.x-6,tip.y,tip.x+6,tip.y);break;}
 case 'basin':{const a=cast.impact;for(let i=0;i<6;i++){const dx=(i-2.5)*10,height=(1-q)*70+18;line([{x:a.x+dx,y:a.y-height},{x:a.x+dx+Math.sin(i+q*8)*4,y:a.y}],4,.8);}for(let i=0;i<3;i++)arc(a,Math.max(8,f.reach*(q*.7+.3)-i*10),0,Math.PI*2,4);for(let i=0;i<14;i++){const angle=i*Math.PI/7,r=20+q*40;g.fillStyle(0xc6f5f1,.75*fade);g.fillRect(a.x+Math.cos(angle)*r,a.y+Math.sin(angle)*r*.7-10*Math.sin(q*Math.PI),3,3);}break;}
 case 'turbulent':{line(cast.path,3,.3);for(let i=0;i<cast.path.length;i+=5){const v=cast.path[i];g.lineStyle(1,0x9de5f1,.4*fade);g.strokeEllipse(v.x,v.y+12,20,6);g.fillStyle(0xd4f7ef,.65*fade);g.fillRect(v.x-7,v.y+5,2,4);g.fillRect(v.x+8,v.y+7,2,3);}break;}
 case 'flux':{const spin=q*Math.PI*6,pts=Array.from({length:65},(_,i)=>{const t=i/64,a=cast.angle+spin-3.8+t*3.8,r=28+t*72;return {x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};});line(pts,9+q*7);line(cast.path,4,.4);break;}
 }
}

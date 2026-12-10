// Screen fitting and compact panels. Load AFTER game.js; game.js stays unchanged.
let SW=innerWidth, SH=innerHeight, zoom=1;
const touch=matchMedia('(pointer:coarse)').matches;
const compact=()=>SW<700||SH<500;

function fitScreen(){
  SW=innerWidth;SH=innerHeight;
  zoom=Math.max(.6,Math.min(1,SH/600));           // smaller screens see more of the world
  pixelRatio=Math.min(devicePixelRatio||1,2);
  W=SW/zoom;H=SH/zoom;horizon=H*.62;
  cv.width=Math.round(SW*pixelRatio);cv.height=Math.round(SH*pixelRatio);
  cv.style.width=SW+'px';cv.style.height=SH+'px';
  c.setTransform(pixelRatio*zoom,0,0,pixelRatio*zoom,0,0);
}
addEventListener('resize',fitScreen);fitScreen();

function panel(x,y,w,h){c.fillStyle='rgba(10,20,29,.74)';c.beginPath();c.roundRect(x,y,w,h,10);c.fill();}
function label(text,x,y,col='#f5f4e9',align='left'){c.fillStyle=col;c.textAlign=align;c.fillText(text,x,y);}

const fullHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  if(!compact())return fullHUD();
  c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.font='600 11px system-ui,sans-serif';
  // Mission panel, top left
  panel(10,10,150,62);
  label(`Flowers ${Math.min(mission.flowers,mission.flowersNeeded)}/${mission.flowersNeeded}`,20,27);
  label(`Restroom ${mission.restroom?'✓':'○'}`,20,44);
  label(`Horse lands ${Math.min(mission.horseRegions.size,3)}/3`,20,61);
  // Route strip, top right
  const x=SW-170,seg=140/regions.length;
  panel(x,10,160,44);
  label(regions[regionAt(hero.x)].name,x+80,26,'#f4d88d','center');
  regions.forEach((r,i)=>box(x+10+i*seg,34,seg-1,10,rgb(r.ground)));
  circle(x+10+wrap(hero.x)/WORLD*140,39,4,'#fff2a8');
  if(toast.until>elapsed){
    const w=Math.min(SW-20,c.measureText(toast.text).width+24);
    panel(SW/2-w/2,80,w,26);label(toast.text,SW/2,97,'#fff4d5','center');
  }
  c.restore();
};

drawMountPrompt=function(text){
  if(touch)text=text.replace(/Press E|E to/g,m=>m==='E to'?'Tap Use to':'Tap Use').replace('Space to land','Jump to land');
  c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.font='600 12px system-ui,sans-serif';
  const w=Math.min(SW-20,c.measureText(text).width+24);
  // On touch screens the prompt sits near the top so it never covers the buttons.
  const y=touch?(compact()?112:240):SH-70;
  panel(SW/2-w/2,y,w,28);c.fillStyle='#fff4d5';c.textAlign='center';c.fillText(text,SW/2,y+18,w-12);
  c.restore();
};

// Gives dragons their walking and running-away behaviour.
const baseUpdate=update;
update=function(dt){
  baseUpdate(dt);
  for(const a of creatures){
    if(a.type!=='dragon')continue;
    if(a===hero.mount){a.move=hero.moving?1:0;a.run=0;a.gait=((a.gait||0)+(hero.moving?dt*3:0))%1;}
    else updateDragon(a,dt);
  }
};
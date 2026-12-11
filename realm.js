// Plains clan, cemetery offerings, fort treasures, cave scenery. Load last.
const keepX=9*SEGMENT+1300, PLAINS=8*SEGMENT;
const off=(a,b)=>wrap(a-b+WORLD/2)-WORLD/2;
const useKey=()=>touch?'tap Use':'press E';
let onTower=false,shots=[],floats=[],offered=new Set(),offerings=0,shieldAt=-9,slingAt=-9,swordAt=-9,prevClock=0;

[350,800,1500,2100].forEach((x,i)=>{const p={id:props.length,kind:'clanHut',x:PLAINS+x,d:.12+(i%2)*.14,s:1.2};props.push(p);svInitialProps.push({...p});});
const makeClan=()=>[500,720,1000,1350,1650,1950,2250].map((x,i)=>({home:PLAINS+x,x:PLAINS+x,d:.35+(i%4)*.17,hp:100,face:1,cool:0,down:0,phase:i}));
let clan=makeClan();
var clanMood='wary';

function startAtFort(){Object.assign(hero,{x:keepX,depth:.66,face:1});}
function resetRealm(){onTower=false;clan=makeClan();offered.clear();offerings=0;shots=[];floats=[];Object.assign(pack,{dawn:false,aegis:false,sling:false});}
const freshRun=window.lumenGame.newRun, oldResume=window.lumenGame.resume;
window.lumenGame.newRun=()=>{freshRun();resetRealm();startAtFort();};
window.lumenGame.restart=window.lumenGame.newRun;
window.lumenGame.resume=()=>{resetRealm();return oldResume();};
startAtFort();

// 15% damage from the fort's treasures
function wound(t){
  floats.push({x:t.x,d:t.d??t.depth,age:0,n:15});t.struck=elapsed;
  if(t===king)return damageKing(15);
  if(t.home!==undefined){t.hp-=15;if(t.hp<=0)t.down=40;return;}
  if(t.type==='dragon'){t.hp=(t.hp??100)-15;if(t.hp<=0)defeatDragon(t);return;}
  t.pct=(t.pct||0)+.15;if(t.pct<.999)return;
  t.pct=0;
  if(t.type){drop(creatures,t);corpses.push({a:t,at:elapsed});respawns.push({a:t,at:elapsed+60});pack.meat+=2;showToast('+2 meat');}
  else{t.harvested=true;t.kind='stump';t.fell=elapsed;pack.wood+=2;showToast('+2 wood');}
  notifyInventory();
}
function targets(){
  if(inCave)return king&&king.air<.45?[king]:[];
  return [...clan.filter(m=>!m.down),...creatures.filter(a=>a!==hero.mount&&!a.dead&&a.air<.18),
    ...props.filter(p=>['tree','willow','marshTree','pine','snowpine'].includes(p.kind)&&!p.harvested)];
}
const ahead=(t,range)=>{const g=off(t.x,hero.x)*hero.face;return g>-30&&g<range&&Math.abs((t.d??t.depth)-hero.depth)<.2;};
const closest=range=>targets().filter(t=>ahead(t,range)).sort((a,b)=>Math.abs(off(a.x,hero.x))-Math.abs(off(b.x,hero.x)))[0];

function climbOrOffer(){
  if(onTower){
    const g=off(hero.x,keepX);
    const item=[[-170,'dawn','Dawnblade! F now adds 15% damage'],[0,'aegis','Aegis shield! V bashes for 15%'],[170,'sling','War catapult! X hurls a boulder for 15%']].find(i=>Math.abs(g-i[0])<70);
    if(item&&!pack[item[1]]){pack[item[1]]=true;showToast(item[2],4);notifyInventory();}
    else if(g<-260){onTower=false;hero.x=keepX;hero.depth=.55;}
    return;
  }
  if(!hero.mount&&Math.abs(off(hero.x,keepX))<150&&hero.depth<.5){onTower=true;hero.x=keepX-300;hero.depth=.6;showToast('You climb to the tower top',3);return;}
  if(regionAt(hero.x)!==10)return;
  const grave=props.find(p=>p.kind==='grave'&&!offered.has(p.id)&&Math.abs(off(p.x,hero.x))<70&&Math.abs(p.d-hero.depth)<.2);
  if(!grave)return;
  if(mission.flowers-offerings<1)return showToast('Gather a wildflower first, then offer it here');
  if(hero.hp>=100)return showToast('Your health is already full');
  offerings++;offered.add(grave.id);hero.hp=Math.min(100,hero.hp+5);showToast('Flower offered · +5% health');notifyInventory();
}
addEventListener('keydown',e=>{
  if(e.repeat||!window.lumenStarted||hero.hp<=0||interior)return;
  if(e.code==='KeyE'&&!inCave)climbOrOffer();
  if(onTower)return;
  if(e.code==='KeyF'&&elapsed-swordAt>.35){swordAt=elapsed;
    const m=clan.find(m=>!m.down&&Math.abs(off(m.x,hero.x))<130&&Math.abs(m.d-hero.depth)<.28);if(m){hero.face=Math.sign(off(m.x,hero.x))||hero.face;m.hp-=34;m.struck=elapsed;floats.push({x:m.x,d:m.d,age:0,n:34});if(m.hp<=0){m.down=40;showToast('Warrior knocked out');}}
    const t=pack.dawn&&closest(130);if(t)wound(t);}
  if(e.code==='KeyV'){if(!pack.aegis)return showToast('The shield waits atop Ironwatch Fort');
    if(elapsed-shieldAt<1.2)return;shieldAt=elapsed;const t=closest(110);if(t)wound(t);}
  if(e.code==='KeyX'){if(!pack.sling)return showToast('The catapult waits atop Ironwatch Fort');
    if(elapsed-slingAt<4)return showToast('Reloading the catapult');
    slingAt=elapsed;const t=closest(520);shots.push({target:t,x:hero.x,d:hero.depth,tx:t?t.x:hero.x+hero.face*350,td:t?(t.d??t.depth):hero.depth,t:0});}
});

const beforeRealm=update;
update=function(dt){
  beforeRealm(dt);
  if(!window.lumenStarted||hero.hp<=0)return;
  if(onTower){hero.x=keepX+Math.max(-310,Math.min(250,off(hero.x,keepX)));}
  for(const m of clan){
    if(m.down){m.down=Math.max(0,m.down-dt);if(!m.down){m.hp=100;m.x=m.home;}continue;}
    m.cool-=dt;
    const g=off(hero.x,m.x),chase=!inCave&&!interior&&!onTower&&Math.abs(g)<280&&Math.abs(off(m.x,m.home))<450;
    const goal=chase&&clanMood==='hostile'?g-Math.sign(g)*38:off(m.home,m.x);
    m.moving=Math.abs(goal)>6;if(m.moving){m.x+=Math.sign(goal)*(chase?150:60)*dt;m.face=Math.sign(goal);}
    if(!chase||clanMood!=='hostile')m.wind=0;
    if(chase&&clanMood==='wary'&&!m.moving)m.face=Math.sign(g)||1;
    if(chase&&clanMood==='hostile'){m.face=Math.sign(g)||1;m.d=lerp(m.d,hero.depth,dt*1.5);
      const reach=Math.abs(g)<60&&Math.abs(m.d-hero.depth)<.14&&hero.z<35;
      if(m.wind>0){m.wind-=dt;if(m.wind<=0){m.cool=1.6;m.jab=elapsed;if(reach)hurt(8,m.face,'Clan spear');}}
      else if(reach&&m.cool<0)m.wind=.55;}
  }
  for(const s of shots){s.t+=dt;if(s.target){s.tx=s.target.x;s.td=s.target.d??s.target.depth;}if(s.t>=.8){for(const t of targets())if(Math.abs(off(t.x,s.tx))<90&&Math.abs((t.d??t.depth)-s.td)<.2)wound(t);}}
  shots=shots.filter(s=>s.t<.8);
  floats=floats.filter(f=>(f.age+=dt)<1);
};

function drawClan(m){
  const x=W/2+off(m.x,hero.x);if(x<-80||x>W+80)return;
  const y=groundY(m.d),s=.6+m.d*.55,sw=m.moving?Math.sin(elapsed*11+m.phase)*8:0,jab=elapsed-m.jab<.25?16:0;
  c.save();c.translate(x,y);c.scale(s*m.face,s);if(m.down)c.rotate(-1.5);if(elapsed-m.struck<.2)c.translate(Math.sin(elapsed*80)*4,0);
  const ln=(col,w,a,b,d,e)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();};
  oval(0,0,18,5,'#0004');ln('#5a3d2b',7,-4,-26,-5+sw,-2);ln('#5a3d2b',7,4,-26,5-sw,-2);
  poly('#8a5a35',-13,-22,-9,-55,9,-55,13,-22);ln('#d9b36a',3,-10,-50,9,-30);
  circle(0,-66,11,'#a9764f');poly('#3a261c',-12,-66,-10,-80,6,-80,11,-72,-3,-71);ln('#c7432f',3,-10,-73,10,-73);circle(6,-66,1.6,'#1c1210');
  ln('#a9764f',5,2,-48,16+jab,-38);ln('#6d4a2c',3,-8+jab,-30,34+jab,-52);poly('#cfd4d8',32+jab,-55,46+jab,-60,38+jab,-47);
  c.restore();
  if(m.wind>0){c.fillStyle='#ffcf3a';c.font='bold 22px system-ui';c.textAlign='center';c.fillText('!',x,y-100*s);}
  if(!m.down){box(x-18,y-92*s,36,5,'#000a');box(x-17,y-92*s+1,34*Math.max(0,m.hp)/100,3,'#ff7a5a');}
}
const beforeClan=drawHero;
drawHero=function(x,y,s,lift=0){
  const world=!inCave&&!onTower;
  if(world)for(const m of clan)if(m.d<=hero.depth)drawClan(m);
  beforeClan(x,y,s,lift);
  if(pack.aegis&&elapsed-shieldAt<.3)oval(x+hero.face*38*s,y-hero.z*s-40*s,14*s,30*s,'#8fd0ffbb');
  if(world)for(const m of clan)if(m.d>hero.depth)drawClan(m);
};

const sceneryBefore=drawProp;
drawProp=function(p,x,y,s,night){
  if(p.kind==='clanHut'){c.save();c.translate(x,y);c.scale(s,s);oval(0,0,60,8,'#0003');box(-42,-40,84,40,'#a97c4c');
    poly('#c9a24a',-60,-36,0,-98,60,-36);for(let i=-4;i<=4;i++){c.strokeStyle='#8f6f2e';c.lineWidth=2;c.beginPath();c.moveTo(0,-96);c.lineTo(i*13,-37);c.stroke();}
    oval(0,-4,13,24,'#2c1c14');c.restore();return;}
  if(p.kind==='cave'){c.save();c.translate(x,y);c.scale(s,s);
    poly('#4a3d42',-185,0,-150,-70,-118,-100,-95,-155,-45,-140,-5,-190,40,-150,85,-168,120,-98,160,-70,190,0);
    poly('#665459',-150,-70,-95,-155,-60,-95,-100,-40);poly('#2f252b',85,-168,120,-98,160,-70,100,-30,60,-110);
    poly('#0a0508',-70,0,-62,-55,-34,-88,6,-98,44,-76,66,-40,72,0);
    for(let i=-3;i<=3;i++)poly('#4a3d42',i*17-8,-88+i*i*5,i*17+8,-88+i*i*5,i*17,-64+i*i*6);
    const blink=Math.sin(elapsed*1.3)>-.8?3:0;oval(-12,-40,5,blink,'#ffb12e');oval(14,-40,5,blink,'#ffb12e');
    oval(-96,-4,9,7,'#d8cdb8');oval(98,-3,14,3,'#d8cdb8');c.restore();return;}
  sceneryBefore(p,x,y,s,night);
};

// Cave interior (called by frontier.js)
function caveBackdrop(){
  const g=c.createRadialGradient(W*.7,horizon,20,W*.5,horizon,W*.75);g.addColorStop(0,'#6a2c1c');g.addColorStop(.45,'#2d171b');g.addColorStop(1,'#0b070b');box(0,0,W,H,g);
  for(let layer=0;layer<3;layer++){const col=['#241318','#1a0e13','#12090e'][layer];
    for(let i=0;i<14;i++){const x=i*W/12+layer*37,h=30+(i*67+layer*41)%(70+layer*45);
      poly(col,x-34,0,x+30,0,x+6,h*.6,x,h);
      if(layer<2)poly(col,x-55,horizon+16,x-18,horizon-h*.5,x+4,horizon-h*.8,x+52,horizon+16);}}
  const floor=c.createLinearGradient(0,horizon,0,H);floor.addColorStop(0,'#35222a');floor.addColorStop(1,'#120b10');box(0,horizon+12,W,H-horizon,floor);
  for(let i=0;i<40;i++)oval((i*137)%W,horizon+20+(i*53)%Math.max(1,H-horizon-20),8+i%5*5,3+i%3,'#4a333866');
  for(const lx of [W*.22,W*.78]){const gl=.7+.3*Math.sin(elapsed*3+lx);oval(lx,H-18,90,14,`rgba(255,100,20,${gl*.8})`);oval(lx,H-18,50,7,'#ffd04a');
    for(let i=0;i<6;i++){const u=(elapsed*.4+i/6)%1;circle(lx+Math.sin(i*9+elapsed)*40,H-20-u*120,2,`rgba(255,150,50,${1-u})`);}}
  for(let i=0;i<8;i++){const u=(elapsed*.7+i*.37)%1;oval((i*211+60)%W,u*u*horizon,1.5,4,'#9fd8ff88');}
  for(let i=0;i<14;i++)oval(W*.62+(i*29)%160,horizon+22+i%3*5,6,4,'#e6b93e');
  oval(W*.35,horizon+30,11,9,'#cfc3ae');circle(W*.35-4,horizon+29,2.5,'#1a1014');circle(W*.35+4,horizon+29,2.5,'#1a1014');
  poly('#07040688',0,0,70,0,25,H*.45,55,H,0,H);poly('#07040688',W,0,W-70,0,W-30,H*.5,W-60,H,W,H);
}

function sign(lines,y){
  c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);y*=zoom;c.font='600 13px system-ui,sans-serif';c.textAlign='center';
  const w=Math.min(SW-16,Math.max(...lines.map(l=>c.measureText(l).width))+28),top=y;
  c.fillStyle='#0a141de0';c.beginPath();c.roundRect(SW/2-w/2,top,w,lines.length*19+12,10);c.fill();
  c.fillStyle='#fff0c8';lines.forEach((l,i)=>c.fillText(l,SW/2,top+21+i*19,w-14));c.restore();
}
const hudBefore=drawNavigationHUD;
drawNavigationHUD=function(){
  if(onTower){
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5f8fc4');g.addColorStop(1,'#f3d6a4');box(0,0,W,H,g);
    const floorY=groundY(.6);
    ridge(.05,floorY-30,H*.18,[90,120,140],.8,0);
    box(0,floorY-34,W,H,'#7d8087');for(let x=0;x<W;x+=64)box(x,floorY-66,40,34,'#8b8f96');
    for(let r=0;r<5;r++)for(let x=-(r%2)*40;x<W;x+=80)box(x,floorY+r*30,76,26,'#6d7077');
    const sx=o=>W/2+o;
    box(sx(-340),floorY-8,60,40,'#2a2024');
    [[-170,'dawn','Sword'],[0,'aegis','Shield'],[170,'sling','Catapult']].forEach(([o,k,n])=>{const x=sx(o);box(x-26,floorY-26,52,26,'#6a4328');box(x-26,floorY-18,52,5,'#d8ad4c');
      if(!pack[k])circle(x,floorY-36,5+Math.sin(elapsed*4+o),'#ffe58a');c.fillStyle='#fff';c.textAlign='center';c.font='12px Georgia';c.fillText(pack[k]?'Taken':n,x,floorY+16);});
    drawHero(sx(off(hero.x,keepX)),floorY,1.1,0);
    sign([`Stand by a chest and ${useKey()} to take it`,`Go to the dark stairway on the left and ${useKey()} to climb down`],H*.18);
  }
  hudBefore();
  if(onTower)return;
  for(const s of shots){const u=s.t/.8,x=W/2+off(lerp(s.x,s.x+off(s.tx,s.x),u),hero.x),y=lerp(groundY(s.d),groundY(s.td),u)-Math.sin(u*Math.PI)*170-30;
    circle(x,y,11,'#6d6460');const cx=W/2+off(s.x,hero.x),cy=groundY(s.d);box(cx-30,cy-14,60,10,'#6a4328');circle(cx-20,cy-4,8,'#3c2618');circle(cx+20,cy-4,8,'#3c2618');}
  c.fillStyle='#fff';c.font='bold 18px system-ui';c.textAlign='center';
  for(const f of floats)c.fillText(`-${f.n}%`,W/2+off(f.x,hero.x),groundY(f.d)-100-f.age*35);
};
const promptBefore=drawMountPrompt;
drawMountPrompt=function(t){
  if(onTower||inCave)return;
  const toCave=off(caveX,hero.x),y=Math.max(110,horizon-90);
  if(Math.abs(toCave)<320){
    const step=hero.mount?`1. Dismount: ${useKey()}`:Math.abs(toCave)>=130?`1. Walk ${toCave>0?'right ▶':'◀ left'} to the cave mouth`:'1. You are at the cave mouth ✓';
    return sign(['HOW TO ENTER THE CAVE',step,hero.depth<.5?'2. Close enough ✓':'2. Walk up ▲ toward the entrance',`3. Then ${useKey()}`],y);
  }
  if(Math.abs(off(keepX,hero.x))<170&&!hero.mount)return sign([hero.depth<.5?`${useKey()} to climb the tower`:`Walk up ▲ to the fort, then ${useKey()} to climb`],y);
  if(regionAt(hero.x)===10)return sign([`Offer a flower: gather one, stand at a grave, ${useKey()}`,`+5% health · flowers in hand: ${Math.max(0,mission.flowers-offerings)}`],y);
  promptBefore(t);
};

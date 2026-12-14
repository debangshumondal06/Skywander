// Lumen Trail survival expansion. Loaded after game.js and mobile.js.
// Character proportions, art, and alignment remain defined by game.js.
const pack={wood:0,meat:0,fish:0,fishingRod:false,bow:false,arrows:0,flamethrower:false,flameCharges:0};
const corpses=[],respawns=[],svPonds=[{x:1540,rx:230,depth:.43,depthRadius:.085},{x:6*SEGMENT+1780,rx:300,depth:.37,depthRadius:.11}];
let hurtAt=-9,hitAt=-9,fishCast=null,fishCooldown=0,interior=null,svEffects=[],deathShown=false;
hero.hp=100;
const gapTo=o=>wrap(o.x-hero.x+WORLD/2)-WORLD/2;
const depthOf=o=>o.d??o.depth;
const drop=(list,item)=>{const i=list.indexOf(item);if(i>=0)list.splice(i,1);};
const svDistance=(x,d)=>Math.hypot(wrap(x-hero.x+WORLD/2)-WORLD/2,(d-hero.depth)*260);

// Hidden equipment caches: meadow tent (bow), woodland hut (rod), marsh tent (flame projector).
props.push({id:props.length,x:1280,d:.75,kind:'tent',content:'bow',looted:false,s:1,hue:0});
props.push({id:props.length,x:SEGMENT+1930,d:.74,kind:'hut',content:'fishingRod',looted:false,s:1,hue:0});
props.push({id:props.length,x:6*SEGMENT+710,d:.76,kind:'tent',content:'flamethrower',looted:false,s:1,hue:0});
const svInitialProps=props.map(p=>({...p})),svInitialCreatures=creatures.map(a=>({...a}));
function nearestShelter(limit=145){let best=null,dist=limit;for(const p of props){if(p.kind!=='tent'&&p.kind!=='hut')continue;const d=svDistance(p.x,p.d);if(d<dist){best=p;dist=d;}}return best;}
function notifyInventory(){window.dispatchEvent(new CustomEvent('lumen:inventory',{detail:{pack,health:hero.hp}}));}
function hurt(amount,fromDir,why){if(hero.hp<=0)return;hero.hp=Math.max(0,hero.hp-amount);hurtAt=elapsed;hero.x+=fromDir*18;showToast(`${why} · −${amount}% health`);if(!hero.hp)showToast('You are down · press R to recover');notifyInventory();}
function lootShelter(p){if(!p||p.looted){showToast('The shelter cache is empty');return;}p.looted=true;
  if(p.content==='bow'){pack.bow=true;pack.arrows+=8;showToast('Found a bow and 8 arrows');}
  if(p.content==='fishingRod'){pack.fishingRod=true;showToast('Found a fishing rod');}
  if(p.content==='flamethrower'){pack.flamethrower=true;pack.flameCharges+=3;showToast('Found a flame projector · 3 fuel charges');}
  notifyInventory();}
function nearFishingWater(){const lake=(wrap(hero.x)-2.52*SEGMENT)/950;return (Math.abs(lake)<1.16&&hero.depth>.12&&hero.depth<.57)||svPonds.some(p=>Math.abs(wrap(hero.x-p.x+WORLD/2)-WORLD/2)<p.rx*1.15&&Math.abs(hero.depth-p.depth)<p.depthRadius*2.2);}
const sourceWaterAt=waterAt;
waterAt=function(x,d){return sourceWaterAt(x,d)||svPonds.some(p=>Math.abs(wrap(x-p.x+WORLD/2)-WORLD/2)<p.rx*.9&&Math.abs(d-p.depth)<p.depthRadius);};
const sourceDrawGround=drawGround;
drawGround=function(){sourceDrawGround();for(const p of svPonds){const dx=wrap(p.x-hero.x+WORLD/2)-WORLD/2,px=W/2+dx;if(px< -p.rx-80||px>W+p.rx+80)continue;const py=groundY(p.depth),g=c.createLinearGradient(0,py-24,0,py+24);g.addColorStop(0,'#9be2dc');g.addColorStop(.5,'#397f9a');g.addColorStop(1,'#215b70');oval(px,py,p.rx,24,g);for(let j=0;j<11;j++)box(px-p.rx*.77+(j*57)%(p.rx*1.54),py-11+(j*13)%22,19+(j%3)*8,1,'#e0ffff66');}};
function castFishing(){if(!pack.fishingRod){showToast('Find a fishing rod in the woodland hut');return;}if(!nearFishingWater()){showToast('Move to a pond or lake edge to fish');return;}if(elapsed<fishCooldown){showToast('Wait for the line to settle');return;}fishCooldown=elapsed+3.6;fishCast={started:elapsed,ends:elapsed+3.3,depth:hero.depth,x:hero.x};showToast('Fishing line cast…');}
function closestDragon(range){let best=null,bd=range;for(const a of creatures){if(a.type!=='dragon'||a.dead||a===hero.mount)continue;const dx=gapTo(a);if(dx*hero.face< -10)continue;const dist=Math.hypot(dx,(a.depth-hero.depth)*250);if(dist<bd){bd=dist;best=a;}}return best;}
function defeatDragon(d){d.dead=true;drop(creatures,d);if(hero.mount===d){hero.mount=null;d.ridden=false;}pack.meat+=2;showToast('Dragon defeated · +2 meat');notifyInventory();}
function attackDragon(kind){if(kind==='arrow'){if(!pack.bow||pack.arrows<1){showToast('Find the bow cache in the meadow tent');return;}pack.arrows--;const d=closestDragon(560);svEffects.push({kind:'arrow',age:0});if(d){d.hp=(d.hp??100)-35;showToast(`Arrow hits dragon · ${Math.max(d.hp,0)}% health`);if(d.hp<=0)defeatDragon(d);}else showToast('The arrow flies into the distance');notifyInventory();return;}
  if(!pack.flamethrower||pack.flameCharges<1){showToast('Find the flame projector in the marsh tent');return;}pack.flameCharges--;svEffects.push({kind:'flame',age:0});const d=closestDragon(260);if(d)defeatDragon(d);else showToast('Flame bursts forward, but no dragon is close enough');notifyInventory();}
function gatherWood(){let best=null,bd=95;for(const p of props){if(!['tree','willow','marshTree','pine','snowpine','ironwoodTree'].includes(p.kind)||p.harvested)continue;const d=svDistance(p.x,p.d);if(d<bd){bd=d;best=p;}}if(!best){showToast('Move close to a tree to gather wood');return;}const rich=best.kind==='ironwoodTree';best.harvested=true;best.kind='stump';best.fell=elapsed;pack.wood+=rich?4:1;showToast(rich?'Timberwood tree felled · +4 wood':'Gathered 1 wood');notifyInventory();}
function lightFire(){if(pack.wood<3){showToast('Need 3 wood to light a bonfire');return false;}pack.wood-=3;props.push({id:props.length,kind:'fire',x:hero.x+hero.face*56,d:hero.depth,s:1,out:elapsed+60});showToast('Bonfire lit');notifyInventory();return true;}
function eat(){if(hero.hp<=0){hero.hp=100;showToast('You recover and rejoin the trail');notifyInventory();return true;}if(!pack.meat&&!pack.fish){showToast('No meat or fish in your backpack');return false;}if(hero.hp>=100){showToast('Health is already full');return false;}if(pack.meat)pack.meat--;else pack.fish--;hero.hp=Math.min(100,hero.hp+25);showToast('Meal eaten · +25% health');notifyInventory();return true;}
function checkCactusCollision(){if(hero.mount?.type==='dragon'&&hero.mount.air>.12)return;if(elapsed-hurtAt<.9||hero.hp<=0)return;for(const p of props){if(p.kind!=='cactus')continue;const dx=gapTo(p);if(Math.abs(dx)<30&&Math.abs(p.d-hero.depth)<.12){hurt(5,dx>0?-1:1,'Cactus thorns');break;}}}
function strike(){if(elapsed-hitAt<.28)return;hitAt=elapsed;slashAt=elapsed;const targets=[...creatures.filter(a=>a!==hero.mount&&!a.dead&&a.air<.18),...props.filter(p=>['tree','willow','marshTree','pine','snowpine','ironwoodTree'].includes(p.kind)&&!p.harvested)].filter(o=>{const d=gapTo(o)*hero.face;return d>-25&&d<115&&Math.abs(depthOf(o)-hero.depth)<.16;}).sort((a,b)=>Math.abs(gapTo(a))-Math.abs(gapTo(b)));const t=targets.find(o=>o.type)||targets[0];if(!t)return;t.struck=elapsed;
  if(t.type==='dragon'){t.face=gapTo(t)>0?-1:1;t.breath=elapsed;hurt(14,t.face,'Dragon breath');return;}t.hp=(t.hp??(t.type?2+(Math.random()<.5):5+(Math.random()<.5)))-1;
  if(t.hp>0){if(t.type)svReact(t,true);else showToast(`Chop! ${t.hp} more`);}else if(t.type){drop(creatures,t);corpses.push({a:t,at:elapsed});respawns.push({a:t,at:elapsed+60});pack.meat+=2;showToast('+2 meat');notifyInventory();}else{const rich=t.kind==='ironwoodTree';t.harvested=true;t.kind='stump';t.fell=elapsed;pack.wood+=rich?4:2;showToast(rich?'Timberwood tree felled · +4 wood':'Tree felled · +2 wood');notifyInventory();}}
function svReact(a,wasHit){const r=Math.random(),away=gapTo(a)>0?1:-1;if(!a.tied&&r<(wasHit?.6:.45)){a.mode='flee';a.face=away;a.until=elapsed+2;}else if(wasHit||r<.7){a.mode='defend';a.face=-away;a.until=elapsed+.7;}}
function svAnimate(base){return function(x,y,s,a,night){c.save();if(a.mode==='flee')c.translate(0,-Math.abs(Math.sin(elapsed*12))*7);if(a.mode==='defend')c.translate(a.face*Math.sin(Math.min(1,(a.until-elapsed)/.7)*Math.PI)*18,0);if(elapsed-a.struck<.2)c.translate(Math.sin(elapsed*80)*4,0);base(x,y,s,a,night);c.restore();if(a.mode==='defend'){c.fillStyle='#ff6b5a';c.font='bold 22px system-ui';c.textAlign='center';c.fillText('!',x,y-110*s);}const k=(elapsed-a.breath)/.8;if(k>=0&&k<1)for(let i=0;i<7;i++)oval(x+a.face*(50+k*130+i*9)*s,y-(62-Math.sin(i*2+k*8)*14)*s,(5+k*14)*s,(3+k*7)*s,`rgba(225,245,255,${.7*(1-k)})`);};}
drawDeer=svAnimate(drawDeer);drawHorse=svAnimate(drawHorse);const originalDragonDraw=drawDragon;drawDragon=function(x,y,s,a,n){if(!a.dead)svAnimate(originalDragonDraw)(x,y,s,a,n);};
const originalProp=drawProp;
drawProp=function(p,x,y,s,night){if(p.kind==='tent'){c.save();c.translate(x,y);poly('#6d4632',-46*s,0, -36*s,-36*s,0,-61*s,39*s,-34*s,48*s,0);poly('#b77843',-34*s,-4*s,-28*s,-32*s,0,-52*s,0,-4*s);poly('#e1bf82',2*s,-4*s,34*s,-31*s,42*s,-4*s);poly('#402d27',-9*s,0,-7*s,-23*s,8*s,-23*s,10*s,0);if(!p.looted)circle(0,-71*s,4*s,'#ffd66f');c.restore();return;}
  if(p.kind==='hut'){box(x-35*s,y-39*s,70*s,39*s,'#775139');poly('#53382e',x-44*s,y-37*s,x,y-68*s,x+46*s,y-37*s);box(x-9*s,y-27*s,18*s,27*s,'#382d2a');box(x-30*s,y-30*s,13*s,12*s,'#a8d4cd');box(x+17*s,y-30*s,13*s,12*s,'#a8d4cd');if(!p.looted)circle(x,y-72*s,4*s,'#ffd66f');return;}
  if(p.kind==='fire'){const g=c.createRadialGradient(x,y-15,4,x,y-15,100);g.addColorStop(0,'#ffb34766');g.addColorStop(1,'#ffb34700');c.fillStyle=g;c.fillRect(x-105,y-120,210,210);poly('#704a31',x-22,y-5,x+22,y+4,x+24,y-3,x-20,y-12);poly('#ed6b32',x-9,y-5,x,y-33-Math.sin(elapsed*12)*4,x+9,y-5);poly('#ffe58a',x-4,y-5,x+1,y-23-Math.sin(elapsed*13)*3,x+5,y-5);return;}
  if(p.kind==='stump'){box(x-6*s,y-14*s,12*s,12*s,'#664530');oval(x,y-14*s,7*s,3*s,'#c99a66');return;}originalProp(p,x,y,s,night);};
// Cast, wait, bite, then lift: the catch comes out of the water hanging from the rod's line.
let anglerAt={x:0,y:0,s:1};
function drawFishing(){
  const t=elapsed-fishCast.started,f=hero.face,{x,y,s}=anglerAt,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
  const hand={x:x+f*19*s,y:y-38*s},back=ease(t/.3),fling=ease((t-.3)/.3),bite=t>1.45&&t<2.05,lift=ease((t-2.05)/.75);
  // rod angle above the horizon: swing back, flick forward, then heave upward
  const ang=t<.3?.8+back*1.25:2.05-fling*1.5+(bite?-.12+Math.sin(t*30)*.05:0)+lift*.75;
  const len=82*s,bend=(bite?16:lift>0?20*(1-lift*.5):3)*s;
  const tip={x:hand.x+f*Math.cos(ang)*len,y:hand.y-Math.sin(ang)*len+bend*.6};
  const water={x:x+f*155*s,y:groundY(fishCast.depth)+4};
  let end;
  if(t<.3)end={x:tip.x-f*10*s,y:tip.y+22*s};
  else if(t<.75){const u=ease((t-.3)/.45);end={x:tip.x+(water.x-tip.x)*u,y:tip.y+(water.y-tip.y)*u-Math.sin(u*Math.PI)*55*s};}
  else end={x:water.x+(tip.x+f*4-water.x)*lift+Math.sin(elapsed*7)*7*s*lift,y:water.y+(tip.y+34*s-water.y)*lift+(bite?5:lift?0:Math.sin(elapsed*4)*2)};
  c.save();c.lineCap='round';
  c.strokeStyle='#5a3718';c.lineWidth=4*s;c.beginPath();c.moveTo(hand.x-f*9*s,hand.y+6*s);c.quadraticCurveTo(hand.x+f*Math.cos(ang)*len*.6,hand.y-Math.sin(ang)*len*.6,tip.x,tip.y);c.stroke();
  circle(hand.x,hand.y+2*s,4*s,'#2b2f3f');
  c.strokeStyle='#f4eed8';c.lineWidth=1.3;c.beginPath();c.moveTo(tip.x,tip.y);c.quadraticCurveTo((tip.x+end.x)/2,(tip.y+end.y)/2+(t>.75&&!bite?18*(1-lift):0),end.x,end.y);c.stroke();
  if(t>.75){ // rings where the line meets the water
    const since=t<2.05?(t*1.6)%1:(t-2.05)/.7;if(since<1){c.strokeStyle=`rgba(228,250,255,${1-since})`;c.lineWidth=1.5;for(const k of [1,1.7]){c.beginPath();c.ellipse(water.x,water.y,(6+since*26)*k*s,(2+since*7)*k*s,0,0,7);c.stroke();}}}
  if(lift>0&&lift<.7)for(let i=-4;i<=4;i++){const u=lift/.7;oval(water.x+i*(4+u*9)*s,water.y-Math.sin(u*Math.PI)*(30-Math.abs(i)*5)*s,2*s,4*s*(1-u)+1,'#d9f6ff');}
  if(lift<=0){circle(end.x,end.y,4*s,'#ff6a4a');circle(end.x,end.y-2*s,2.4*s,'#fff2d0');}
  else{ // the little catch, wriggling head-up on the hook
    c.translate(end.x,end.y);c.rotate(Math.sin(elapsed*13)*.35*Math.min(1,lift*2));c.scale(s,s);const w=Math.sin(elapsed*19)*4;
    poly('#e8813f',0,0,7,8,5,18,0,23,-5,18,-7,8);poly('#f7b25e',0,0,-4,8,-3,18,0,21);poly('#d9602f',0,21,-7+w,32,0,28,7+w,32);circle(2,6,1.7,'#17242c');}
  c.restore();
}
const originalHero=drawHero;
drawHero=function(x,y,s,lift=0){for(const f of [...corpses]){const age=elapsed-f.at;if(age>3){drop(corpses,f);continue;}const fx=W/2+gapTo(f.a),fy=groundY(f.a.depth);c.save();c.globalAlpha=Math.min(1,3-age);c.translate(fx,fy);c.rotate(-f.a.face*Math.min(1,age*3)*1.4);c.translate(-fx,-fy);(f.a.type==='deer'?drawDeer:drawHorse)(fx,fy,.62+f.a.depth*.57,f.a,false);c.restore();}originalHero(x,y,s,lift);anglerAt={x,y,s};const top=y-hero.z*s-lift-110*s;box(x-33,top,66,10,'#10151fcc');box(x-31,top+2,62*hero.hp/100,6,hero.hp>60?'#6fe07a':hero.hp>30?'#ffc93c':'#ff4d4d');if(elapsed-hurtAt<.25)oval(x,y-40*s,40*s,55*s,'#ff303055');};
function drawSurvivalEffects(){if(interior){c.save();c.fillStyle='rgba(7,12,19,.76)';c.fillRect(0,0,W,H);const pw=Math.min(520,W-36),ph=Math.min(350,H-40),x=(W-pw)/2,y=(H-ph)/2;c.fillStyle='#46372c';c.beginPath();c.roundRect(x,y,pw,ph,22);c.fill();c.fillStyle='#b78c60';c.beginPath();c.roundRect(x+10,y+10,pw-20,ph-20,17);c.fill();c.fillStyle='#f4e5c5';c.textAlign='center';c.font='700 21px Georgia,serif';c.fillText(interior.kind==='tent'?'Explorer’s Tent':'Woodland Hut',W/2,y+48);c.font='14px Georgia,serif';c.fillStyle='#574737';c.fillText('A hidden survival cache is tucked among the supplies.',W/2,y+78);c.fillStyle='#70472f';c.beginPath();c.roundRect(W/2-67,y+105,134,76,12);c.fill();c.fillStyle='#d5a451';c.fillRect(W/2-67,y+127,134,8);const label=interior.looted?'The cache is empty.':({bow:'Bow + 8 arrows',fishingRod:'Fishing rod',flamethrower:'Flame projector + 3 fuel'}[interior.content]);c.fillStyle='#fff2d4';c.font='600 16px system-ui,sans-serif';c.fillText(label,W/2,y+218);c.fillStyle='#46372c';c.font='13px system-ui,sans-serif';c.fillText(interior.looted?'Cache searched':'Press F to place the item in your backpack',W/2,y+249);c.fillText('Press E to leave shelter',W/2,y+ph-29);c.restore();}
  if(fishCast)drawFishing();
  for(const e of svEffects){const x=W/2+hero.face*(30+e.age*(e.kind==='flame'?200:390)),y=groundY(hero.depth)-45-e.age*12;c.save();c.globalAlpha=Math.max(0,1-e.age);if(e.kind==='flame'){oval(x,y,20+e.age*9,10+e.age*4,'#ff8130');oval(x,y,10+e.age*5,5+e.age*3,'#ffe58a');}else{c.strokeStyle='#f2dda8';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y+5);c.lineTo(x+12,y-5);c.stroke();}c.restore();}}
const originalHUD=drawNavigationHUD;
drawNavigationHUD=function(){originalHUD();drawSurvivalEffects();};
const originalPrompt=drawMountPrompt;
drawMountPrompt=function(text){if(interior)return;const s=nearestShelter(155);if(s)text=`E: enter ${s.kind} · F: search cache`;else if(pack.fishingRod&&nearFishingWater())text='F: cast fishing line';else if(pack.bow)text='Q: fire bow · C: flame projector';originalPrompt(text);};

window.addEventListener('keydown',e=>{if(e.repeat||!window.lumenStarted||hero.hp<=0)return;
  if(e.code==='KeyE'){if(interior){interior=null;interactionLock=true;showToast('You step back onto the trail');return;}if(hero.mount)return;const s=nearestShelter();if(s){interior=s;interactionLock=true;hero.moving=false;showToast(s.looted?'Shelter entered · cache searched':'Shelter entered · press F to search');return;}}
  if(e.code==='KeyF'){if(interior){lootShelter(interior);return;}if(pack.fishingRod&&nearFishingWater()){castFishing();return;}strike();}
  if(e.code==='KeyQ'&&!interior)attackDragon('arrow');if(e.code==='KeyC'&&!interior)attackDragon('flame');if(e.code==='KeyG'&&!interior)gatherWood();if(e.code==='KeyR'&&!interior)eat();
});
const originalUpdate=update;
update=function(dt){if(!window.lumenStarted){hero.moving=false;return;}if(hero.hp<=0){hero.moving=false;if(!deathShown){deathShown=true;window.dispatchEvent(new CustomEvent('lumen:gameover'));}return;}if(interior){hero.moving=false;hero.prevDepth=hero.depth;clock=(clock+dt/210)%1;}else originalUpdate(dt);
  if(!interior&&hero.hp>0)checkCactusCollision();
  if(fishCast&&Math.abs(hero.x-fishCast.x)>40){fishCast=null;showToast('You reel the line back in');}
  if(fishCast&&elapsed>=fishCast.ends){fishCast=null;pack.fish++;showToast('A fish is in your backpack');notifyInventory();}
  for(let i=svEffects.length-1;i>=0;i--){svEffects[i].age+=dt;if(svEffects[i].age>1)svEffects.splice(i,1);}
  for(const a of creatures){if(a===hero.mount||a.dead||a.type==='dragon')continue;const g=gapTo(a),near=Math.abs(g)<140&&Math.abs(a.depth-hero.depth)<.22;if(near&&!a.wasNear&&!a.mode)svReact(a,false);a.wasNear=near;if(a.mode==='flee'){a.x+=a.face*260*dt;a.phase+=dt*9;}if(a.mode&&elapsed>a.until){if(a.mode==='defend'&&near&&Math.abs(g)<95&&hero.z<30)hurt(5,g>0?-1:1,a.type==='deer'?'Antler charge':'Horse kick');a.mode=null;}}
  for(const r of [...respawns])if(elapsed>r.at&&Math.abs(gapTo(r.a))>W){drop(respawns,r);delete r.a.hp;r.a.dead=false;r.a.mode=null;creatures.push(r.a);}
  for(const p of [...props])if(p.kind==='fire'&&p.out&&elapsed>p.out)drop(props,p);
  if(hero.hp<=0){hero.moving=false;if(!deathShown){deathShown=true;window.dispatchEvent(new CustomEvent('lumen:gameover'));}}
};
function restartRun(){
  props.splice(0,props.length,...svInitialProps.map(p=>({...p})));
  creatures.splice(0,creatures.length,...svInitialCreatures.map(a=>({...a})));
  Object.assign(hero,{x:540,depth:.66,z:0,vz:0,face:1,step:0,moving:false,mount:null,waterContact:false,hp:100,prevDepth:.66});
  Object.assign(pack,{wood:0,meat:0,fish:0,fishingRod:false,bow:false,arrows:0,flamethrower:false,flameCharges:0});
  mission.flowers=0;mission.restroom=false;mission.horseRegions.clear();mission.complete=false;mission.announced=false;
  corpses.length=0;respawns.length=0;svEffects.length=0;waterSplashes.length=0;fishCast=null;fishCooldown=0;interior=null;
  hurtAt=-9;hitAt=-9;deathShown=false;elapsed=0;clock=.31;last=performance.now();
  for(const k in keys)keys[k]=false;interactionLock=false;flightLock=false;window.lumenStarted=true;notifyInventory();
}
window.lumenGame={pack,lightFire,eat,restart:restartRun,notifyInventory,get health(){return hero.hp;},get interior(){return !!interior;}};

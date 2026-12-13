// Farmland, sitting in the house with helmet open, scenic windows, and taming. Load last.
let sit=null;
const FARM_T=150000;
const homeNote=()=>HD.house;
function farmOf(h){return h.farm||null;}
const ripe=p=>p&&Date.now()-p>=FARM_T;
const nearFarm=()=>{const h=HD.house;return h&&h.farm&&Math.abs(off(h.x+175,hero.x))<140&&Math.abs(h.d-hero.depth)<.24;};

// Farm drawn beside the house
const farmBase=drawWoodHouse;
drawWoodHouse=function(x,y,s){
  farmBase(x,y,s);const h=HD.house;if(!h||!h.farm)return;
  c.save();c.translate(x,y);c.scale(s,s);
  poly('#5b3d24',92,2,268,2,282,16,78,16);                                    // tilled soil
  for(let i=0;i<4;i++){const px=108+i*44,st=h.farm.plots[i],g=st?Math.min(1,(Date.now()-st)/FARM_T):-1;
    for(let r=0;r<3;r++)stroke('#3d2814',2,px-12+r*10,14,px-8+r*10,4);
    if(g>=0)for(let k=0;k<3;k++){const bx=px-10+k*11,sw=Math.sin(elapsed*2+i+k)*(2+g*2),hh=8+g*34;
      stroke(g>=1?'#d8ad4c':'#5fa84a',2.4,bx,8,bx+sw,8-hh);if(g>=1){oval(bx+sw,8-hh-3,3,6,'#e8c25a');}else circle(bx+sw,8-hh,2.4,'#7bc45e');}}
  for(let i=0;i<=8;i++){box(86+i*24,-14,3,30,'#7a5532');}box(86,-8,196,3,'#a9774a');box(86,2,196,3,'#a9774a');
  stroke('#7a5532',3,274,16,274,-50);stroke('#7a5532',3,262,-34,286,-34);circle(274,-58,7,'#e0b86a');poly('#8a5c38',264,-62,274,-76,284,-62);
  c.restore();
};

// Interior: furniture layout, three scenic windows, sitting with the helmet open
let flr=0,bal=false,inHouseWas=false;
function layout(){
  const h=HD.house,items=[];
  for(let i=0;i<h.furn.bed;i++)items.push({k:'bed',i});for(let i=0;i<h.furn.table;i++)items.push({k:'table',i});for(let i=0;i<h.furn.chair;i++)items.push({k:'chair',i});
  const per=Math.max(1,Math.ceil(items.length/h.storeys)),mine=items.slice(flr*per,(flr+1)*per),sp=Math.max(40,Math.min(80,320/Math.max(1,mine.length)));
  return mine.map((it,n)=>({...it,o:-120+n*sp}));
}
function winScene(x,y,w,hh,type){
  const day=(1-Math.cos(clock*Math.PI*2))/2,t=elapsed;
  c.save();c.beginPath();c.rect(x,y,w,hh);c.clip();
  const sky=c.createLinearGradient(0,y,0,y+hh);sky.addColorStop(0,rgb(mix([14,20,52],[110,170,225],day)));sky.addColorStop(1,rgb(mix([40,44,90],[215,232,246],day)));box(x,y,w,hh,sky);
  const sx=x+w*(.25+.5*((clock*2)%1)),sy=y+hh*.28;circle(sx,sy,9,day>.3?'#ffe19a':'#e8efff');
  for(let i=0;i<2;i++)oval(x+((i*60+t*6)%(w+60))-20,y+14+i*14,22,7,`rgba(255,255,255,${.25+day*.4})`);
  if(type===0){poly('#6a7fb0',x-10,y+hh*.6,x+w*.3,y+hh*.2,x+w*.6,y+hh*.6);poly('#f2f6ff',x+w*.22,y+hh*.32,x+w*.3,y+hh*.2,x+w*.38,y+hh*.32);poly('#587fa0',x+w*.4,y+hh*.62,x+w*.75,y+hh*.28,x+w+10,y+hh*.62);
    box(x,y+hh*.62,w,hh,'#5fa04a');for(let i=0;i<6;i++){const fx=x+10+i*(w/6),sw=Math.sin(t*2+i)*2;stroke('#3f7a38',1.5,fx,y+hh,fx+sw,y+hh*.75);circle(fx+sw,y+hh*.73,2,['#ffd36b','#ff8fb1'][i%2]);}
    for(let i=0;i<3;i++){const bx=x+((t*22+i*40)%(w+30)),by=y+22+i*8+Math.sin(t*6+i)*2;stroke('#222a44',1.2,bx-4,by-2,bx,by,bx+4,by-2);}}
  else if(type===1){box(x,y+hh*.55,w,hh,rgb(mix([20,40,80],[70,160,190],day)));for(let l=0;l<4;l++)stroke('#e8fbff88',1.2,x,y+hh*.62+l*9+Math.sin(t+l)*1.5,x+w,y+hh*.62+l*9+Math.cos(t+l)*1.5);
    const bx=x+w*.55,by=y+hh*.62+Math.sin(t*1.3)*2;poly('#6b432a',bx-22,by,bx+22,by,bx+14,by+9,bx-14,by+9);stroke('#4a3020',2,bx,by,bx,by-34);poly('#f4ead2',bx+2,by-32,bx+20,by-4,bx+2,by-4);
    box(x+w*.08,y+hh*.42,5,hh*.2,'#f1e7d4');poly('#c24b4b',x+w*.08-2,y+hh*.42,x+w*.08+2.5,y+hh*.36,x+w*.08+7,y+hh*.42);
    stroke('#fff',1.4,x+((t*18)%w),y+30,x+((t*18)%w)+5,y+27,x+((t*18)%w)+10,y+30);}
  else{box(x,y+hh*.66,w,hh,'#4f8f4a');for(let i=0;i<5;i++){const tx=x+8+i*(w/4.6),sw=Math.sin(t*1.5+i)*1.5;poly('#1f5a46',tx-9+sw,y+hh*.7,tx+sw,y+hh*.18+(i%2)*10,tx+9+sw,y+hh*.7);box(tx-1.5,y+hh*.7,3,hh*.1,'#503d34');}
    const dx=x+w*.5,dy=y+hh*.84,gr=Math.sin(t*.8)>0;oval(dx,dy-8,9,5,'#a96f43');circle(dx+8,dy-(gr?6:12),3.5,'#a96f43');stroke('#a96f43',1.6,dx-5,dy-4,dx-5,dy+1);stroke('#a96f43',1.6,dx+5,dy-4,dx+5,dy+1);}
  if(WX.k>.05){box(x,y,w,hh,`rgba(20,26,48,${.55*WX.k})`);rainLayers(WX.k,x,y,w,hh,.5);}
  if(WX.flash>.05)box(x,y,w,hh,`rgba(240,245,255,${WX.flash*.9})`);
  c.restore();
  box(x-6,y-6,w+12,6,'#2b1808');box(x-6,y+hh,w+12,6,'#2b1808');box(x-6,y-6,6,hh+12,'#2b1808');box(x+w,y-6,6,hh+12,'#2b1808');
  box(x+w/2-1,y,2,hh,'#2b1808');box(x,y+hh/2-1,w,2,'#2b1808');box(x-10,y+hh+6,w+20,5,'#8a5c38');
  poly('#9a4c3c',x-12,y-10,x+8,y-10,x+4,y+hh+4,x-12,y+hh+4);poly('#9a4c3c',x+w-8,y-10,x+w+12,y-10,x+w+12,y+hh+4,x+w+4,y+hh+4);
}
function seatedKnight(x,f,kind){
  const sy=kind==='table'?-40:kind==='bed'?-36:-28,s=1.15;
  c.save();c.translate(x,f);c.scale(s,s);
  stroke('#46526b',9,0,sy,26,sy,28,sy+(-sy)-4);stroke('#2b2f3f',7,28,-6,36,-4);stroke('#46526b',8,-4,sy,18,sy+2);
  poly('#7e1f33',-8,sy-46,-30,sy-6,-6,sy);poly('#8d9ab1',-12,sy-52,12,sy-52,12,sy,-12,sy);poly('#2f4f9e',-8,sy-44,8,sy-44,10,sy-2,-10,sy-2);box(-12,sy-8,24,4,'#5b3a29');
  stroke('#9aa7bd',6,6,sy-46,16,sy-26,26,sy-14);circle(27,sy-13,3.5,'#e0b08a');
  box(-2,sy-58,5,8,'#e0b08a');circle(2,sy-66,11,'#e0b08a');poly('#5a3420',-9,sy-70,-5,sy-82,8,sy-80,12,sy-70,6,sy-73,-4,sy-71);circle(6,sy-66,1.6,'#222');stroke('#8a4a3a',1.3,5,sy-60,9,sy-61);
  circle(40,sy+12,10,'#aebbd0');poly('#d7384f',36,sy+4,30,sy-6,42,sy+2);box(36,sy+8,10,3,'#171b2b');         // helmet resting on the knee
  c.restore();
}
function stairs(sx,f){
  const x=sx(195);poly('#6a4228',x-60,f,x+60,f,x+60,f-120,x+20,f-120);for(let i=0;i<6;i++){box(x-60+i*16,f-i*20-4,80-i*8,6,'#a9774a');}
  if(flr>0){box(x-70,f,40,6,'#2b1808');c.fillStyle='#ffe9a8';c.font='12px system-ui';c.textAlign='center';c.fillText('▼ down',sx(165),f+22);}
  if(flr<HD.house.storeys-1){c.fillStyle='#ffe9a8';c.font='12px system-ui';c.textAlign='center';c.fillText('▲ up',sx(225),f+22);}
}
function homeView(){
  if(bal)return balconyView();
  const h=HD.house,f=groundY(.6),t=elapsed,sx=o=>W/2+o,day=(1-Math.cos(clock*Math.PI*2))/2;
  box(0,0,W,H,'#4a2f1c');for(let x=0;x<W;x+=44)box(x,0,3,f,'#38220f');box(0,0,W,16,'#2b1808');for(let x=60;x<W;x+=240)box(x,0,12,f,'#2b1808');
  box(0,f,W,H-f,'#6b432a');for(let x=0;x<W;x+=70)box(x,f,2,H-f,'#3d2414');
  const ww=Math.min(104,W*.15);[[-70,0],[60,1],[190,2]].forEach(([o,ty])=>{if(!(h.storeys>1&&Math.abs(o-195)<70))winScene(sx(o)-ww/2,f-206,ww,92,ty);});
  if(flr===0){const fx=sx(-250);box(fx-50,f-130,100,130,'#6e665e');for(let r=0;r<6;r++)box(fx-50,f-130+r*22,100,2,'#4a443f');box(fx-34,f-86,68,86,'#1c1210');box(fx-58,f-138,116,10,'#8a5c38');
    for(const [col,w,hh] of [['#e8542f',22,54],['#ff9d2e',15,40],['#ffe27a',8,24]])poly(col,fx-w,f-6,fx+Math.sin(t*9)*5,f-hh-Math.sin(t*13)*5,fx+w,f-6);glow(fx,f-40,220,'#ff9d4a');}
  else{const bx=sx(-285);box(bx-34,f-150,68,150,'#2b1808');box(bx-28,f-144,56,144,rgb(mix([20,26,60],[150,200,235],day)));box(bx-1,f-144,2,144,'#2b1808');box(bx-28,f-90,56,2,'#2b1808');
    if(WX.k>.05)box(bx-28,f-144,56,144,`rgba(20,26,48,${.55*WX.k})`);}
  oval(sx(40),f+22,150,16,'#8a3b3b66');
  if(h.storeys>1)stairs(sx,f);
  const items=layout();
  items.forEach(it=>{const x=sx(it.o);if(it.k==='bed')bed(x,f,it.i);else if(it.k==='table')table(x,f);else chair(x,f);});
  const heads=[];for(const k of ['deer','horse','king'])for(let i=0;i<(h.mounted[k]||0);i++)heads.push(k);
  const hp=Math.max(1,Math.ceil(heads.length/h.storeys));heads.slice(flr*hp,(flr+1)*hp).forEach((k,n)=>headTrophy(k,sx(-120+n*86),f-262));
  if(!items.length&&flr===0&&!heads.length){c.fillStyle='#e8d7b0';c.font='italic 14px Georgia';c.textAlign='center';c.fillText('An empty house. Craft furniture and mount trophies from your Backpack.',W/2,f-60);}
  if(flr===0)box(sx(-330),f-80,50,80,'#2b1808');
  const g=off(hero.x,towerX),near=!sit&&items.find(it=>Math.abs(g-it.o)<(it.k==='bed'?55:40));
  if(sit)seatedKnight(sx(sit.o),f,sit.k);else drawHero(sx(g),f,1.15,0);
  box(0,0,W,H,`rgba(10,14,34,${.22*WX.k+(day<.35?.22:0)})`);
  const up=h.storeys>1&&flr<h.storeys-1&&Math.abs(g-225)<45,down=flr>0&&Math.abs(g-165)<45;
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';
  c.fillText(sit?`Resting with your helmet open · ${useKey()} or move to stand up`:up?`${useKey()}: climb the stairs to floor ${flr+2}`:down?`${useKey()}: go down the stairs`:near?`${useKey()}: open your helmet and sit on the ${near.k}`:flr>0&&g<-220?`${useKey()}: step out onto the balcony`:flr>0?`Floor ${flr+1} of ${h.storeys} · glass door on the left: ${useKey()} for the balcony`:`Your house · ${h.storeys} storey${h.storeys>1?'s':''} · life ${h.hp}% · door on the left: ${useKey()} to go out${h.storeys>1?' · stairs on the right':''}`,W/2,24,W-20);
}
function balconyView(){
  const f=groundY(.6),day=(1-Math.cos(clock*Math.PI*2))/2,sx=o=>W/2+o;
  drawSky();country(elapsed*.5,H*.42,Math.abs(day-.5)<.25);
  box(0,f,W,H-f,'#8a5c38');for(let x=0;x<W;x+=46)box(x,f,3,H-f,'#5e3d25');
  box(0,f-76,W,7,'#a9774a');for(let x=8;x<W;x+=34)box(x,f-69,5,69,'#7a5532');
  box(0,0,W,44,'#7a3b2e');for(let x=0;x<W;x+=40)box(x,36,32,8,'#9a4c3c');box(0,44,W,4,'#4a2b14');
  for(const px of [24,W-30])box(px,44,8,f-44,'#6a4228');
  box(sx(-330),f-110,50,110,'#2b1808');
  drawHero(sx(off(hero.x,towerX)),f,1.15,0);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText(`The balcony view · glass door on the left: ${useKey()} to go back inside`,W/2,64,W-20);
}
houseView=homeView;

// Farm, sitting and taming rules
const hmUse=use;
use=function(){
  if(onTower&&fort.house){
    const g=off(hero.x,towerX);
    if(sit){sit=null;return true;}
    if(bal){if(g<-220){bal=false;hero.x=towerX-180;}return true;}
    if(HD.house.storeys>1){
      if(flr<HD.house.storeys-1&&Math.abs(g-225)<45){flr++;hero.x=towerX+195;sit=null;showToast(`Floor ${flr+1}`,1.5);return true;}
      if(flr>0&&Math.abs(g-165)<45){flr--;hero.x=towerX+195;showToast(`Floor ${flr+1}`,1.5);return true;}
      if(flr>0&&g<-220){bal=true;hero.x=towerX-120;return true;}
      if(flr>0)return true;
    }
    if(g>-220){const it=layout().find(it=>Math.abs(g-it.o)<(it.k==='bed'?55:40));
      if(it){sit={k:it.k,o:it.o};hero.x=towerX+it.o;hero.face=1;showToast('You open your helmet and sit down',2);return true;}}
  }
  if(!onTower&&!hero.mount&&nearFarm()){harvest();return true;}
  return hmUse();
};
function farmInfoText(h){if(!h)return '';if(h.storeys<2)return '🌾 Farmland unlocks when your house has 2 storeys';if(!h.farm)return '🌾 Farmland unlocked. Till a field beside your house';
  const r=h.farm.plots.filter(ripe).length,p=h.farm.plots.filter(Boolean).length;return `🌾 Farm: ${p}/4 planted · ${r} ripe`;}
function till(){const h=HD.house;if(!h||h.storeys<2)return showToast('Farmland unlocks at 2 storeys');if(h.farm)return showToast('You already have farmland');
  if(pack.wood<6)return showToast('Tilling and fencing need 6 wood');pack.wood-=6;h.farm={plots:[null,null,null,null]};saveHouse();showToast('Farmland ready beside your house',3);notifyInventory();}
function plant(){const h=HD.house;if(!h||!h.farm)return;if(!nearHouse(420))return showToast('Walk back to your house to plant');
  let n=0;h.farm.plots=h.farm.plots.map(p=>p||(n++,Date.now()));if(!n)return showToast('Every plot is planted');saveHouse();showToast(`Planted ${n} plot${n>1?'s':''} · ripe in about 2.5 minutes`,3);}
function harvest(){const h=HD.house;if(!h||!h.farm)return;if(!nearHouse(420)&&!nearFarm())return showToast('Walk back to your farm to harvest');
  let n=0;h.farm.plots=h.farm.plots.map(p=>ripe(p)?(n++,null):p);if(!n)return showToast('Nothing is ripe yet');pack.meat+=n*2;saveHouse();showToast(`Harvest · +${n*2} meals`,3);notifyInventory();}
const tameBtn=document.createElement('button');tameBtn.id='tameBtn';tameBtn.type='button';tameBtn.hidden=true;tameBtn.textContent='Tie & tame';
tameBtn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:12;padding:12px 22px;border-radius:24px;border:2px solid #ffe29a;background:#3a2410ee;color:#ffe9a8;font:700 16px Georgia,serif;touch-action:manipulation';
document.body.appendChild(tameBtn);
const tameTarget=()=>{const h=HD.house;if(!h||hero.mount||onTower||inCave||tourAt!==null||perch||(h.pets||[]).length>=3||h.hp<=0)return null;
  return creatures.find(a=>(a.type==='deer'||a.type==='horse')&&!a.tied&&!a.ridden&&!a.dead&&Math.abs(off(a.x,hero.x))<150&&Math.abs(a.depth-hero.depth)<.25&&Math.abs(off(a.x,h.x))<340)||null;};
tameBtn.onclick=()=>{const a=tameTarget(),h=HD.house;if(!a)return;h.pets=h.pets||[];h.pets.push({id:Date.now()+h.pets.length,type:a.type,coat:a.coat||null,phase:a.phase});
  drop(creatures,a);saveHouse();syncPets();showToast(`You tied and tamed the ${a.type}. It will wait beside your house`,4);tameBtn.hidden=true;};
function syncPets(){
  const h=HD.house;if(!h||!h.pets)return;
  h.pets.forEach((p,i)=>{let a=creatures.find(c=>c.petId===p.id);
    if(!a){a={type:p.type,x:h.x-140-i*80,depth:Math.min(.9,h.d+.03*i),phase:p.phase||i,face:-1,air:0,tied:true,pet:true,petId:p.id};if(p.coat)a.coat=p.coat;creatures.push(a);}
    if(!a.ridden&&hero.mount!==a){a.tied=true;const goal=h.x-140-i*80,d=off(goal,a.x);if(Math.abs(d)>6)a.x+=Math.sign(d)*Math.min(Math.abs(d),120*.5);}});
}

// Backpack buttons for the farm
$('houseInfo').insertAdjacentHTML('afterend','<div id="farmInfo" style="font:13px/1.5 system-ui,sans-serif;margin:6px 0;color:#d9f2b0"></div><button id="tillBtn" type="button"></button><button id="plantBtn" type="button"></button><button id="harvestBtn" type="button"></button>');
$('tillBtn').onclick=till;$('plantBtn').onclick=plant;$('harvestBtn').onclick=harvest;
setInterval(()=>{
  const h=HD.house,ok=h&&h.storeys>=2,fi=$('farmInfo'),tx=farmInfoText(h);if(fi.textContent!==tx)fi.textContent=tx;
  for(const id of ['tillBtn','plantBtn','harvestBtn'])$(id).style.display=ok?'':'none';
  setBtn($('tillBtn'),'Till farmland · 6 wood',!ok||!!h.farm||pack.wood<6);
  setBtn($('plantBtn'),'Plant crops',!ok||!h.farm||h.farm.plots.every(Boolean));
  setBtn($('harvestBtn'),'Harvest ripe crops',!ok||!h.farm||!h.farm.plots.some(ripe));
},250);
helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>E in your house</td><td>Use</td><td>Open your helmet and sit on a chair, bed or table. Move to stand up</td></tr><tr><td>E at your farm</td><td>Use</td><td>Harvest ripe crops (farmland unlocks at 2 storeys)</td></tr><tr><td>Tie &amp; tame</td><td>Tie &amp; tame</td><td>Appears only when a deer or horse is next to your house</td></tr><tr><td colspan="3">');

const hmUpdate=update;let hmSync=0;
update=function(dt){
  const hx=hero.x;
  hmUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0){sit=null;tameBtn.hidden=true;return;}
  if(sit){if(onTower&&fort.house&&!bal&&!(keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD||keys.Space)){hero.x=towerX+sit.o;hero.moving=false;}else sit=null;}
  const inH=onTower&&!!fort.house;if(inH&&!inHouseWas){flr=0;bal=false;sit=null;}inHouseWas=inH;
  const h=HD.house;
  if(h&&h.storeys>=2&&!h.farmNote){h.farmNote=true;saveHouse();showToast('Farmland unlocked! Open the Backpack to till a field',5);}
  if((hmSync-=dt)<0){hmSync=.5;syncPets();}
  tameBtn.hidden=!tameTarget();
};
const hmNew=window.lumenGame.newRun,hmResume=window.lumenGame.resume;
window.lumenGame.newRun=window.lumenGame.restart=()=>{hmNew();sit=null;syncPets();};
window.lumenGame.resume=()=>{const ok=hmResume();sit=null;syncPets();return ok;};
syncPets();

// Weather over every scene (tree house, forts, cliff, balcony, tour)
const hmHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  hmHUD();
  if((onTower&&!(fort.house&&!bal)&&!aboard)||tourAt!==null)drawWeather();
  for(const w of fires)drawFire(w);
};

// Dragons: wild ones that land can be ridden, green dragons can be fought and killed
const fires=[],dragonCorpses=[],wildLater=[];
function hurtDragon(t,n){
  t.hp=(t.hp??100)-n;t.struck=elapsed;t.fight=true;t.fireT=.9;floats.push({x:t.x,d:t.depth,age:0,n});
  if(t.hp<=0){t.fight=false;dragonCorpses.push({a:t,at:elapsed});defeatDragon(t);}
}
const dragStrike=strike;
strike=function(){
  const t=creatures.filter(a=>a.type==='dragon'&&a!==hero.mount&&a.air<.6&&(()=>{const g=gapTo(a)*hero.face;return g>-25&&g<125&&Math.abs(a.depth-hero.depth)<.18;})())
    .sort((a,b)=>Math.abs(gapTo(a))-Math.abs(gapTo(b)))[0];
  if(!t)return dragStrike();
  if(elapsed-hitAt<.3)return;hitAt=elapsed;hurtDragon(t,10);
};
const dragRoam=updateDragon;
updateDragon=function(d,dt){
  if(d.fight&&!d.ridden){
    const g=off(hero.x,d.x),ad=Math.abs(g);
    if(ad>1100||hero.hp<=0){d.fight=false;return dragRoam(d,dt);}
    d.face=d.dir=g>0?1:-1;d.depth=lerp(d.depth,hero.depth,Math.min(1,dt*1.5));d.air=lerp(d.air,.3,Math.min(1,dt*3));
    const chase=ad>150;if(chase)d.x+=d.face*210*dt;d.move=1;d.run=chase?1:0;d.gait=((d.gait||0)+dt*(chase?2.4:1))%1;
    if(!chase&&(d.fireT-=dt)<0){d.fireT=2.4;d.breath=elapsed;fires.push({x:d.x+d.face*50,d:d.depth,dir:d.face,t:0});}
    return;
  }
  return dragRoam(d,dt);
};
function drawFire(w){
  const x=W/2+off(w.x,hero.x),y=groundY(w.d)-70;
  for(let i=0;i<4;i++)circle(x-w.dir*i*10,y+Math.sin(elapsed*20+i)*3,10-i*2+Math.sin(elapsed*30+i)*1.5,['#ffe27a','#ff9d2e','#e8542f','#7a2a1a88'][i]);
}
addEventListener('keydown',e=>{
  if(e.code!=='KeyE'||e.repeat||!window.lumenStarted||hero.hp<=0||interior||inCave||onTower||hero.mount)return;
  const wd=wild.find(w=>w.air<.8&&Math.abs(off(w.x,hero.x))<170&&Math.abs(w.d-hero.depth)<.25);
  if(!wd)return;
  drop(wild,wd);wildLater.push(elapsed+60);
  creatures.push({type:'dragon',x:wd.x,depth:wd.d,phase:wd.phase,face:wd.face,air:wd.air,wildOrigin:true});
},true);
const dragUpdate=update;
update=function(dt){
  dragUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0)return;
  for(const w of [...fires]){w.t+=dt;w.x+=w.dir*330*dt;
    if(Math.abs(off(w.x,hero.x))<45&&Math.abs(w.d-hero.depth)<.2&&hero.z<50){drop(fires,w);hurt(6,w.dir,'Dragon fire');}
    else if(w.t>.9)drop(fires,w);}
  for(let i=wildLater.length-1;i>=0;i--)if(elapsed>wildLater[i]&&!window.skyIsland){wildLater.splice(i,1);wild.push({x:wrap(hero.x+W*1.4*(Math.random()<.5?-1:1)),d:.35,face:1,phase:Math.random()*6,air:1.8,t:5,land:false});}
};
const dragHero=drawHero;
drawHero=function(x,y,s,lift=0){
  const world=!inCave&&!onTower;
  if(world){
    for(const f of [...dragonCorpses]){const age=elapsed-f.at;if(age>3){drop(dragonCorpses,f);continue;}
      const fx=W/2+off(f.a.x,hero.x),fy=groundY(f.a.depth);c.save();c.globalAlpha=Math.min(1,3-age);c.translate(fx,fy);c.rotate(-f.a.face*Math.min(1,age*3)*1.4);c.translate(-fx,-fy);
      drawDragon(fx,fy,.62+f.a.depth*.57,{...f.a,air:0,move:0,run:0},false);c.restore();}
    for(const d of creatures)if(d.type==='dragon'&&d.fight){const dx=W/2+off(d.x,hero.x),dy=groundY(d.depth)-150*(.62+d.depth*.57);
      box(dx-26,dy,52,6,'#000a');box(dx-25,dy+1,50*Math.max(0,(d.hp??100))/100,4,'#ff6a4a');}
  }
  dragHero(x,y,s,lift);
};
helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>Stairs and balcony</td><td>Use</td><td>In a two-storey house, use the stairs on the right. Upper floors have a glass door on the left to the balcony</td></tr><tr><td>Dragons</td><td>Hit</td><td>Green dragons fight back with small fires and can be killed. Landed dragons can be ridden with E</td></tr><tr><td colspan="3">');

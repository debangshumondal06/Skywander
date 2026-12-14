// Farmland, sitting in the house with helmet open, scenic windows, and taming. Load last.
let sit=null;
const FARM_T=240000, SEED_WOOD=3;
const homeNote=()=>HD.house;
function farmOf(h){return h.farm||null;}
const ripe=p=>p&&Date.now()-p>=FARM_T;
const nearFarm=()=>{const h=HD.house;return h&&h.farm&&Math.abs(off(h.x+175,hero.x))<140&&Math.abs(h.d-hero.depth)<.24;};

// Farm drawn beside the house
const farmBase=drawWoodHouse;
drawWoodHouse=function(x,y,s){
  farmBase(x,y,s);const h=HD.house;if(!h||!h.farm)return;
  c.save();c.translate(x,y);c.scale(s,s);
  poly('#5b3d24',92,0,268,0,286,24,74,24);                                    // tilled soil
  const wet=h.farm.plots.some(p=>p&&!ripe(p));
  // irrigation: a turning water wheel lifts water into a trough that feeds every furrow
  stroke('#6b4a2a',5,66,18,66,-18);c.save();c.translate(66,-16);c.rotate(wet?elapsed*1.6:0);for(let i=0;i<8;i++){const a=i*Math.PI/4;stroke('#8a5c38',3,0,0,Math.cos(a)*22,Math.sin(a)*22);box(Math.cos(a)*22-4,Math.sin(a)*22-3,8,6,'#a9774a');}circle(0,0,5,'#4a3020');c.restore();
  oval(60,14,22,6,'#3f8fa8');box(70,-36,204,7,'#7a5532');if(wet){box(72,-34,200,3,'#7fd4ea');for(let i=0;i<9;i++)box(74+(elapsed*46+i*23)%194,-34,8,2,'#e8fbff');}
  for(let i=0;i<4;i++){const px=108+i*44,st=h.farm.plots[i],g=st?Math.min(1,(Date.now()-st)/FARM_T):-1,growing=g>=0&&g<1;
    stroke(growing?'#2c1c0e':'#3d2814',9,px,4,px-4,22);
    if(growing){stroke('#5fc4dd',2.5,px,5,px-4,21);for(let d=0;d<3;d++){const q=(elapsed*1.3+d/3+i*.21)%1;oval(px+Math.sin(d*2)*3,-30+q*q*36,1.3,3,'#9be6f6');}
      const q=(elapsed*1.5+i*.3)%1;c.strokeStyle=`rgba(200,240,255,${1-q})`;c.lineWidth=1;c.beginPath();c.ellipse(px,8,3+q*9,1+q*3,0,0,7);c.stroke();}
    if(g<0)continue;
    for(let k=0;k<3;k++){const bx=px-13+k*13,by=10+(k%2)*7,sw=Math.sin(elapsed*1.8+i+k)*(.5+g*3),hh=g*44*(.85+k*.1);
      if(g<.12){oval(bx,by,4,2,'#8a6238');circle(bx,by-2,1.6,'#e0c58a');continue;}
      const col=g>=1?'#c9a23f':g>.75?'#8fae46':'#57a548';c.strokeStyle=col;c.lineWidth=1.6+g;c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx,by-hh*.6,bx+sw,by-hh);c.stroke();
      for(let n=1;n<=(g>.55?3:g>.3?2:1);n++){const ly=by-hh*n/4,l=3+g*8;for(const d of [-1,1])poly(col,bx,ly,bx+d*l,ly-l*.7+sw*.3,bx+d*l*.4,ly+1);}
      if(g>.75){const e=(g-.75)*4;for(let n=0;n<4;n++)for(const d of [-1,1])oval(bx+sw+d*2.2,by-hh-n*3.2,1.8*e+.6,2.6*e+.8,g>=1?'#f0cc55':'#b9cf62');}}
    if(g>=1&&Math.sin(elapsed*3+i*2)>.7)glow(px,-34,12,'#ffe98a');
    const left=Math.max(0,Math.ceil((FARM_T-(Date.now()-st))/1000));c.fillStyle='#0a141dcc';box(px-19,-60,38,13,'#0a141dcc');c.fillStyle=g>=1?'#ffe27a':'#d9f2ff';c.font='bold 10px system-ui';c.textAlign='center';c.fillText(g>=1?'RIPE':`${left/60|0}:${String(left%60).padStart(2,'0')}`,px,-50);}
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
  if(h.farm.plots.every(Boolean))return showToast('Every plot is planted');if(pack.wood<SEED_WOOD)return showToast(`Planting needs ${SEED_WOOD} wood`);pack.wood-=SEED_WOOD;
  let n=0;h.farm.plots=h.farm.plots.map(p=>p||(n++,Date.now()));saveHouse();showToast(`Planted ${n} plot${n>1?'s':''} for ${SEED_WOOD} wood · harvest in 4 minutes`,3);notifyInventory();}
function harvest(){const h=HD.house;if(!h||!h.farm)return;if(!nearHouse(420)&&!nearFarm())return showToast('Walk back to your farm to harvest');
  let n=0;h.farm.plots=h.farm.plots.map(p=>ripe(p)?(n++,null):p);if(!n)return showToast('Nothing is ripe yet');pack.meat+=n*2;saveHouse();showToast(`Harvest · +${n*2} meals`,3);notifyInventory();}
const tameBtn=document.createElement('button');tameBtn.id='tameBtn';tameBtn.type='button';tameBtn.hidden=true;tameBtn.textContent='Tie & tame';
tameBtn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:12;padding:12px 22px;border-radius:24px;border:2px solid #ffe29a;background:#3a2410ee;color:#ffe9a8;font:700 16px Georgia,serif;touch-action:manipulation';
document.body.appendChild(tameBtn);
const tameTarget=()=>{const h=HD.house;if(!h||hero.mount||onTower||inCave||tourAt!==null||perch||(h.pets||[]).length>=3||h.hp<=0)return null;
  return creatures.find(a=>(a.type==='deer'||a.type==='horse'||(a.type==='dragon'&&(a.air||0)<.18))&&!a.tied&&!a.ridden&&!a.dead&&Math.abs(off(a.x,hero.x))<150&&Math.abs(a.depth-hero.depth)<.25&&Math.abs(off(a.x,h.x))<340)||null;};
tameBtn.onclick=()=>{const a=tameTarget(),h=HD.house;if(!a)return;h.pets=h.pets||[];h.pets.push({id:Date.now()+h.pets.length,type:a.type,coat:a.coat||null,phase:a.phase});
  const mixed=h.pets.length>1&&h.pets.some(p=>p.type==='dragon')&&h.pets.some(p=>p.type!=='dragon');
  drop(creatures,a);saveHouse();syncPets();showToast(mixed?`You tamed the ${a.type}, but a dragon will not share its pen. It will attack the other animals!`:`You tied and tamed the ${a.type}. It will wait beside your house`,mixed?6:4);tameBtn.hidden=true;};
function syncPets(){
  const h=HD.house;if(!h||!h.pets)return;
  h.pets.forEach((p,i)=>{let a=creatures.find(c=>c.petId===p.id);
    if(!a){a={type:p.type,x:h.x-140-i*80,depth:Math.min(.9,h.d+.03*i),phase:p.phase||i,face:-1,air:0,tied:true,pet:true,petId:p.id};if(p.coat)a.coat=p.coat;creatures.push(a);}
    if(!a.ridden&&hero.mount!==a&&!(a.rg&&a.rg.st!=='wait')&&!a.fate){a.tied=true;const goal=h.x-140-i*80,d=off(goal,a.x);if(Math.abs(d)>6)a.x+=Math.sign(d)*Math.min(Math.abs(d),120*.5);}});
}


// ---- The dragon's temper: a tamed dragon will not share its pen. Kept beside a deer or horse it rears up, snarls,
// charges and burns the other animal to death. Keep dragons apart from other animals.
const penGoal=a=>{const h=HD.house,i=h?(h.pets||[]).findIndex(p=>p.id===a.petId):-1;return h&&i>=0?h.x-140-i*80:a.x;};
const penVictims=d=>{const h=HD.house;if(!h)return[];return creatures.filter(a=>a.pet&&a!==d&&a.type!=='dragon'&&!a.dead&&!a.fate&&a!==hero.mount&&!a.ridden&&(h.pets||[]).some(p=>p.id===a.petId));};
const penRoam=updateDragon;
function killPet(a,d){
  const h=HD.house;if(!h)return;
  h.pets=(h.pets||[]).filter(p=>p.id!==a.petId);a.fate=null;a.pet=false;
  drop(creatures,a);corpses.push({a,at:elapsed});saveHouse();syncPets();
  showToast(`The dragon killed the ${a.type}! Never pen a dragon with other animals`,5);
}
function penDragon(d,dt){
  const r=d.rg||(d.rg={st:'wait',t:3.2}),h=HD.house;
  d.air=0;d.run=0;d.move=0;d.v=0;d.hunt=null;d.fight=false;
  const v=r.victim;
  if(r.st!=='wait'&&r.st!=='return'&&(!v||!creatures.includes(v)||v.fate&&v.fate.done)){r.st='return';r.victim=null;}
  if(r.st==='wait'){
    r.t-=dt;
    const vs=penVictims(d);
    if(!vs.length){r.t=Math.max(r.t,2.6);return;}                         // a fresh arrival gets a moment before the dragon notices
    if(r.t<=0&&Math.abs(off(d.x,hero.x))<1000){                           // it only turns on them while the knight is around to see
      r.victim=vs.sort((a,b)=>Math.abs(off(a.x,d.x))-Math.abs(off(b.x,d.x)))[0];r.st='turn';r.t=1.1;d.roar=elapsed;
      r.victim.alarm=elapsed;showToast(`The dragon rears up and snarls at the ${r.victim.type}!`,3.5);
    }
  }else if(r.st==='turn'){
    d.face=d.dir=off(v.x,d.x)>0?1:-1;d.air=.12;r.t-=dt;
    if(r.t<=0){r.st='lunge';r.t=1.6;}
  }else if(r.st==='lunge'){
    const g=off(v.x,d.x);d.face=d.dir=g>0?1:-1;d.air=.06;
    if(Math.abs(g)>118){d.x+=d.face*Math.min(Math.abs(g)-118,230*dt);d.move=1;d.run=1;d.gait=((d.gait||0)+dt*2.6)%1;}
    r.t-=dt;
    if(Math.abs(g)<=120||r.t<=0){r.st='breathe';r.t=2.9;r.t0=elapsed;d.breath=elapsed;v.fate={t0:elapsed+.3};}
  }else if(r.st==='breathe'){
    d.face=d.dir=off(v.x,d.x)>0?1:-1;d.air=.12;r.t-=dt;
    if(v.fate&&elapsed-v.fate.t0>2.5){killPet(v,d);r.victim=null;r.st='roar';r.t=1.3;d.roar=elapsed;}
  }else if(r.st==='roar'){
    d.air=.1;r.t-=dt;if(r.t<=0)r.st='return';
  }else if(r.st==='return'){
    const g=off(penGoal(d),d.x);d.air=0;
    if(Math.abs(g)>6){d.face=d.dir=g>0?1:-1;d.x+=Math.sign(g)*Math.min(Math.abs(g),100*dt);d.move=1;d.run=0;d.gait=((d.gait||0)+dt*1.4)%1;}
    else{r.st='wait';r.t=2.5+Math.random()*2;d.face=-1;}
  }
}
updateDragon=function(d,dt){
  if(d.pet&&d.type==='dragon'&&!d.ridden&&hero.mount!==d)return penDragon(d,dt);
  return penRoam(d,dt);
};
const flameTongues=(x,y,s,k,n)=>{for(let i=0;i<n;i++){const fx=x+(i-(n-1)/2)*8*s+Math.sin(elapsed*9+i)*2*s,h=(14+(i%3)*7+Math.sin(elapsed*21+i*1.9)*5)*s*k,fy=y-(i%3)*9*s;
  poly('#e8542f',fx-6*s,fy,fx+Math.sin(elapsed*13+i)*3*s,fy-h,fx+6*s,fy);poly('#ff9d2e',fx-4*s,fy,fx+Math.sin(elapsed*15+i)*2*s,fy-h*.72,fx+4*s,fy);poly('#ffe27a',fx-2*s,fy,fx,fy-h*.4,fx+2*s,fy);}};
// The doomed animal: startled, then engulfed, then it falls.
const fateWrap=base=>function(x,y,s,a,night){
  const f=a.fate,alarm=a.alarm&&elapsed-a.alarm<4&&!f;
  if(!f&&!alarm)return base(x,y,s,a,night);
  const t=f?elapsed-f.t0:-1;
  c.save();c.translate(x,y);
  if(alarm||t<0){c.translate(Math.sin(elapsed*38)*2.2*s,-Math.abs(Math.sin(elapsed*10))*7*s);}
  else if(t<1.7){c.translate(Math.sin(elapsed*45)*3*s,-Math.abs(Math.sin(elapsed*12))*10*s);c.rotate(-a.face*.28*Math.sin(t*9));}
  else{const k=Math.min(1,(t-1.7)/.8),e=k*k*(3-2*k);c.rotate(-a.face*1.5*e);c.translate(0,e*4*s);}
  c.translate(-x,-y);base(x,y,s,a,night);c.restore();
  if(alarm||t<0){c.fillStyle='#ff6b5a';c.font='bold 22px system-ui';c.textAlign='center';c.fillText('!',x,y-112*s);return;}
  const fl=t<2.3?1:Math.max(.25,1-(t-2.3)/.6);
  glow(x,y-42*s,120*s,'#ff7a30');flameTongues(x,y-14*s,s,fl,7);
  for(let i=0;i<6;i++){const q=((elapsed*.9+i/6)%1);c.globalAlpha=(1-q)*.55;circle(x+Math.sin(i*2.3+q*4)*16*s,y-(70+q*70)*s,(5+q*10)*s,'#3a3636');c.globalAlpha=1;}
  for(let i=0;i<8;i++){const q=((elapsed*1.6+i*.137)%1);c.globalAlpha=1-q;circle(x+Math.sin(i*5.1)*30*s+q*Math.sin(i)*20*s,y-(30+q*90)*s,1.6*s,'#ffcf6a');c.globalAlpha=1;}
};
drawDeer=fateWrap(drawDeer);drawHorse=fateWrap(drawHorse);
// The dragon itself: roar rings, glowing eye, and a roaring jet of fire at its victim.
const penDraw=drawDragon;
drawDragon=function(x,y,s,d,night){
  penDraw(x,y,s,d,night);
  const r=d.rg;if(!d.pet||!r||r.st==='wait'||r.st==='return')return;
  const fc=d.face||1,mx=x+fc*66*s,my=y-62*s-(d.air||0)*108*s*.9;
  if(r.st==='turn'||r.st==='roar'){
    const roar=r.st==='turn'?1:Math.max(0,r.t/1.3);
    c.save();c.strokeStyle='#ffb36a';c.lineWidth=2.4;
    for(let i=0;i<3;i++){const q=((elapsed*1.8+i/3)%1);c.globalAlpha=(1-q)*.8*roar;c.beginPath();c.arc(mx,my,(10+q*46)*s,fc>0?-.9:Math.PI-.9,fc>0?.9:Math.PI+.9);c.stroke();}
    c.restore();glow(mx-fc*6*s,my-5*s,38*s,'#ff5a2a');
    c.fillStyle='#ff4a3a';c.font='bold 24px system-ui';c.textAlign='center';c.fillText('!',x,y-130*s);
  }
  if(r.st==='lunge'){glow(mx,my,34*s,'#ff7a30');}
  if(r.st==='breathe'&&r.victim){
    const v=r.victim,tx=x+off(v.x,d.x)*1+0,ty=y-34*s,len=Math.max(40,Math.abs(tx-mx)),k=Math.min(1,(elapsed-r.t0)/.35),out=Math.min(1,len*k);
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<34;i++){
      const u=((elapsed*2.6+i*.083)%1),px=mx+fc*u*len*k,py=my+(ty-my)*u*u+Math.sin(i*7.1+elapsed*18)*(3+u*12)*s,rad=(4+u*11)*s*k;
      c.globalAlpha=(1-u*.6)*.8;circle(px,py,rad,u<.35?'#fff0a0':u<.7?'#ffa23a':'#e8542f');
    }
    c.restore();glow(mx,my,30*s,'#ffcf6a');
  }
};

// Backpack buttons for the farm
$('houseInfo').insertAdjacentHTML('afterend','<div id="farmInfo" style="font:13px/1.5 system-ui,sans-serif;margin:6px 0;color:#d9f2b0"></div><button id="tillBtn" type="button"></button><button id="plantBtn" type="button"></button><button id="harvestBtn" type="button"></button>');
$('tillBtn').onclick=till;$('plantBtn').onclick=plant;$('harvestBtn').onclick=harvest;
setInterval(()=>{
  const h=HD.house,ok=h&&h.storeys>=2,fi=$('farmInfo'),tx=farmInfoText(h);if(fi.textContent!==tx)fi.textContent=tx;
  for(const id of ['tillBtn','plantBtn','harvestBtn'])$(id).style.display=ok?'':'none';
  setBtn($('tillBtn'),'Till farmland · 6 wood',!ok||!!h.farm||pack.wood<6);
  setBtn($('plantBtn'),`Plant crops · ${SEED_WOOD} wood`,!ok||!h.farm||h.farm.plots.every(Boolean)||pack.wood<SEED_WOOD);
  setBtn($('harvestBtn'),'Harvest ripe crops',!ok||!h.farm||!h.farm.plots.some(ripe));
},250);
helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>E in your house</td><td>Use</td><td>Open your helmet and sit on a chair, bed or table. Move to stand up</td></tr><tr><td>E at your farm</td><td>Use</td><td>Harvest ripe crops (farmland unlocks at 2 storeys)</td></tr><tr><td>Tie &amp; tame</td><td>Tie &amp; tame</td><td>Appears only when a deer, horse or dragon is next to your house. A tamed dragon attacks and burns any other animal kept with it</td></tr><tr><td colspan="3">');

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

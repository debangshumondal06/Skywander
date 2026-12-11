// Main quest, hit feedback, dodge roll, relics, clan choices and tutorial. Load last.
const QKEY='skywanderQuest';
const fresh=()=>({relics:[],visited:[],gifts:0,step:0,king:false});
let Q=fresh(),pending=null,freeze=0,shake=0,rollAt=-9,saveIn=2,audio=null;

const goal=document.createElement('div');
goal.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:8;pointer-events:none;text-align:center;font:600 12px system-ui,sans-serif;color:#fff4d5;background:#0a141dd0;border:1px solid #fff4;border-radius:10px;padding:6px 12px;width:max-content;max-width:min(420px,calc(100vw - 400px));min-width:190px';
if(SW<700||SH<500)goal.style.bottom='8px';else goal.style.top='64px';
document.body.appendChild(goal);

const lessons=[['Walk with the arrows',()=>hero.moving],['Hold Shift (Run) while walking',()=>hero.moving&&(keys.ShiftLeft||keys.ShiftRight)],
  ['Press Space (Jump)',()=>hero.z>10],['Press F (Hit) to strike',()=>keys.KeyF],['Press Z (Roll) to dodge',()=>elapsed-rollAt<.35]];
const relicName=i=>i===7?'Ember cloak: royal flame hurts half as much':['Swift boots: move 10% faster','Iron charm: take 8% less damage','Supply cache: 5 arrows and 1 flame fuel'][i%3];
const relics=regions.map((r,i)=>({region:i,x:i*SEGMENT+2300,d:.82}));
const has=i=>Q.relics.includes(i);
const count=k=>Q.relics.filter(i=>i!==7&&i%3===k).length;

function objective(){
  if(Q.step<lessons.length)return `Training ${Q.step+1}/${lessons.length}: ${lessons[Q.step][0]}`;
  if(Q.king)return '🏆 The Dragon King is slain. Explore for the remaining relics.';
  if(!pack.dawn)return '1/3: Claim the Dawnblade at the Sword Fort, right of Ironwatch';
  if(!has(7))return '2/3: Find the Ember cloak relic in The Everfrost (map: M)';
  return '3/3: Slay the Dragon King in the Dragonspine cave';
}
function thud(){
  if(!window.lumenSfxOn)return;
  try{audio??=new AudioContext();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
    o.type='square';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(50,t+.12);
    g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g);g.connect(audio.destination);o.start();o.stop(t+.14);}catch(_){}
}
const hurtBefore=hurt;
hurt=function(amount,dir,why){
  if(elapsed-rollAt<.4)return showToast('Dodged!',1);
  if(why==='Royal flame'&&has(7))amount/=2;
  shake=.25;hurtBefore(Math.max(1,Math.round(amount*(1-.08*count(1)))),dir,why);
};
addEventListener('keydown',e=>{
  if(e.repeat||!window.lumenStarted||hero.hp<=0||interior)return;
  if(e.code==='KeyZ'&&!hero.mount&&elapsed-rollAt>.9)rollAt=elapsed;
  if(inCave||onTower)return;
  if((e.code==='KeyF'||e.code==='KeyV')&&clan.some(m=>!m.down&&Math.abs(off(m.x,hero.x))<130&&Math.abs(m.d-hero.depth)<.28)&&clanMood!=='hostile'){clanMood='hostile';showToast('The clan will remember this',3);}
  if(e.code==='KeyE'&&clanMood!=='hostile'&&clan.some(m=>Math.abs(off(m.x,hero.x))<90&&Math.abs(m.d-hero.depth)<.22)){
    if(!pack.meat)return showToast('Bring meat to trade with the clan');
    pack.meat--;pack.arrows+=3;Q.gifts++;
    if(Q.gifts===3){clanMood='friendly';hero.hp=100;showToast('The clan names you a friend · health restored',4);}
    else showToast('Traded 1 meat for 3 arrows');
    notifyInventory();
  }
});

function save(){try{localStorage.setItem(QKEY,JSON.stringify({...Q,mood:clanMood,king:kingDead||Q.king}));}catch(_){}}
const runNew=window.lumenGame.newRun,runResume=window.lumenGame.resume;
window.lumenGame.newRun=window.lumenGame.restart=()=>{runNew();Q=fresh();clanMood='wary';pending=null;save();};
window.lumenGame.resume=()=>{const ok=runResume();if(ok){Q=fresh();clanMood='wary';try{const d=JSON.parse(localStorage.getItem(QKEY));if(d){Q=Object.assign(fresh(),d);clanMood=d.mood||'wary';pending=d;}}catch(_){}}return ok;};

const beforeQuest=update;
update=function(dt){
  if(freeze>0){freeze-=dt;return;}
  const before=hero.x;
  beforeQuest(dt);
  goal.hidden=!window.lumenStarted||hero.hp<=0||onTower||!guide.hidden;
  if(!window.lumenStarted||hero.hp<=0)return;
  if(pending){kingDead=!!pending.king;pending=null;}
  if(kingDead)Q.king=true;
  if(!hero.mount)hero.x+=(hero.x-before)*.1*count(0);
  if(elapsed-rollAt<.35&&!hero.mount)hero.x+=hero.face*480*dt;
  if(Q.step<lessons.length&&lessons[Q.step][1]())Q.step++;
  // Hit feedback: brief freeze, shake, knockback and sound
  for(const t of [...creatures,...clan,...props,king]){
    if(!t||t.struck===undefined||t.struck===t.felt)continue;
    t.felt=t.struck;freeze=.07;shake=.18;thud();
    if(t!==king&&(t.type||t.home!==undefined))t.x+=hero.face*22;
  }
  shake=Math.max(0,shake-dt);
  cv.style.transform=shake?`translate(${(Math.random()-.5)*shake*30}px,${(Math.random()-.5)*shake*20}px)`:'';
  const here=regionAt(hero.x);
  if(!Q.visited.includes(here))Q.visited.push(here);
  const r=relics[here];
  if(!inCave&&!onTower&&!has(here)&&Math.abs(off(r.x,hero.x))<45&&Math.abs(r.d-hero.depth)<.14){
    Q.relics.push(here);if(here!==7&&here%3===2){pack.arrows+=5;pack.flameCharges++;notifyInventory();}
    showToast(`Relic found · ${relicName(here)}`,4);
  }
  const text=objective();if(goal.textContent!==text)goal.textContent=text;
  if((saveIn-=dt)<0){saveIn=3;save();}
};

const beforeRoll=drawHero;
drawHero=function(x,y,s,lift=0){
  const u=(elapsed-rollAt)/.35;
  if(!inCave&&!onTower)for(const r of relics){const rx=W/2+off(r.x,hero.x);if(has(r.region)||rx<-30||rx>W+30)continue;
    const ry=groundY(r.d)-16-Math.sin(elapsed*3)*4;oval(rx,ry,17,17,'#ffe58a44');poly('#ffe58a',rx,ry-11,rx+8,ry,rx,ry+11,rx-8,ry);}
  c.save();
  if(u>=0&&u<1){c.translate(x,y-35*s);c.rotate(u*Math.PI*2*hero.face);c.translate(-x,-(y-35*s));}
  beforeRoll(x,y,s,lift);c.restore();
};
const mapBefore=toggleMap;
toggleMap=function(){
  mapBefore();
  [...guide.children].forEach((card,i)=>{if(!Q.visited.includes(i)){card.innerHTML=`<b style="font-size:24px">❔</b><br>${i+1}. Uncharted${i===7?'<br>Cloak rumoured':''}`;card.style.background='#222a35';}});
};

// A new run restarts the game clock at 0, so action timers from the last run must be cleared.
// Without this, an old roll time makes the knight dash on his own after a restart.
function clearTimers(){rollAt=swordAt=shieldAt=slingAt=slashAt=hitAt=hurtAt=-9;freeze=shake=0;cv.style.transform='';
  for(const k in keys)keys[k]=false;}
const timedNew=window.lumenGame.newRun,timedResume=window.lumenGame.resume;
window.lumenGame.newRun=window.lumenGame.restart=()=>{timedNew();clearTimers();};
window.lumenGame.resume=()=>{const ok=timedResume();if(ok)clearTimers();return ok;};

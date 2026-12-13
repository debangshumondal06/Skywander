// Optional adventure systems layered on top of the existing Lumen Trail game.
// This file keeps the original art/assets intact and is loaded after survival.js.
(() => {
  const SAVE_KEY='lumen-trail-save-v1';
  const core=window.lumenGame;
  const book={flowers:new Set(),fish:new Set(),animals:new Set(),biomes:new Set(),shelters:new Set(),pages:new Set(),trials:new Set()};
  const totals={fish:0,pages:0,dragons:0};
  const questDefs=[
    {id:'flowers',npc:'trailGuide',title:'Map the meadow',task:'Pick three wildflowers',goal:3,reward:'2 wood'},
    {id:'fish',npc:'angler',title:'A meal for the road',task:'Catch two fish',goal:2,reward:'4 arrows'},
    {id:'pages',npc:'lorekeeper',title:'The old trail journal',task:'Find all three lost pages',goal:3,reward:'Satchel capacity +8'}
  ];
  const quests=questDefs.map(q=>({...q,accepted:false,claimed:false,notified:false}));
  const trials={canyon:false,marsh:false,snow:false};
  pack.capacity=12;pack.shelterLevel=0;pack.satchelUpgraded=false;

  const newProps=[
    {kind:'trailGuide',x:3*SEGMENT+780,d:.74,name:'Mira the Trail Guide'},
    {kind:'angler',x:2*SEGMENT+310,d:.47,name:'Old Finn the Angler'},
    {kind:'lorekeeper',x:7*SEGMENT+590,d:.71,name:'Iven the Archivist'},
    {kind:'lorePage',x:SEGMENT+650,d:.40,page:'pine-map'},
    {kind:'lorePage',x:5*SEGMENT+2080,d:.53,page:'canyon-song'},
    {kind:'lorePage',x:7*SEGMENT+2190,d:.77,page:'winter-road'},
    {kind:'marshWisp',x:6*SEGMENT+2010,d:.43,page:'marsh-wisp'},
    {kind:'ravineGate',x:5*SEGMENT+1320,d:.71}
  ];
  for(const p of newProps){p.id=props.length;p.s=1;p.hue=0;p.picked=false;props.push(p);svInitialProps.push({...p});}
  svInitialCreatures.forEach((a,i)=>{a._svId=i;if(creatures[i])creatures[i]._svId=i;});
  const initialPropIds=new Set(svInitialProps.map(p=>p.id));
  const deadCreatureIds=new Set();
  let lastSavedAt=0,sfxContext=null,sfxOn=true;window.lumenSfxOn=true;

  const weight=()=>pack.wood+pack.meat+pack.fish;
  const collectSet=(key,value)=>{const set=book[key];if(!set.has(value)){set.add(value);return true;}return false;};
  function questCount(q){return q.id==='flowers'?book.flowers.size:q.id==='fish'?totals.fish:totals.pages;}
  function questChanged(){
    for(const q of quests){if(q.accepted&&!q.claimed&&!q.notified&&questCount(q)>=q.goal){q.notified=true;showToast(`Quest ready: ${q.title} · talk to ${props.find(p=>p.kind===q.npc)?.name||'the guide'}`);}}
    window.dispatchEvent(new CustomEvent('lumen:book'));
  }
  function saveRun(force=false){
    if(!window.lumenStarted||hero.hp<=0)return false;
    try{
      const store=window.localStorage;if(!store)return false;
      const data={v:1,at:Date.now(),hero:{x:Math.abs(hero.x)>=5e7?cliffX:hero.x,depth:Math.abs(hero.x)>=5e7?.62:hero.depth,face:hero.face,hp:hero.hp,mount:hero.mount?hero.mount._svId:null},pack:{...pack},mission:{flowers:mission.flowers,restroom:mission.restroom,horseRegions:[...mission.horseRegions],complete:mission.complete},
        props:props.filter(p=>initialPropIds.has(p.id)).map(p=>({id:p.id,kind:p.kind,picked:!!p.picked,harvested:!!p.harvested,looted:!!p.looted})),
        creatures:creatures.map(a=>({...a})),dead:[...deadCreatureIds],book:Object.fromEntries(Object.entries(book).map(([k,v])=>[k,[...v]])),totals:{...totals},quests:quests.map(q=>({id:q.id,accepted:q.accepted,claimed:q.claimed,notified:q.notified})),trials:{...trials}};
      store.setItem(SAVE_KEY,JSON.stringify(data));lastSavedAt=elapsed;return true;
    }catch(_){return false;}
  }
  function hasSave(){try{return !!window.localStorage?.getItem(SAVE_KEY);}catch(_){return false;}}
  function clearProgress(){
    for(const k of Object.keys(book))book[k].clear();totals.fish=0;totals.pages=0;totals.dragons=0;
    for(const t of Object.keys(trials))trials[t]=false;
    for(const q of quests){q.accepted=false;q.claimed=false;q.notified=false;}
    deadCreatureIds.clear();
  }
  function newRun(){core.restart();clearProgress();pack.capacity=12;pack.shelterLevel=0;pack.satchelUpgraded=false;try{window.localStorage?.removeItem(SAVE_KEY);}catch(_){}lastSavedAt=0;}
  function resumeRun(){
    let data;try{data=JSON.parse(window.localStorage?.getItem(SAVE_KEY)||'null');}catch(_){return false;}if(!data||data.v!==1)return false;
    core.restart();clearProgress();Object.assign(pack,data.pack||{});pack.capacity=Math.max(12,Number(pack.capacity)||12);pack.shelterLevel=Number(pack.shelterLevel)||0;
    if(data.hero){hero.x=Number(data.hero.x)||540;hero.depth=Math.max(.06,Math.min(1,Number(data.hero.depth)||.66));hero.face=data.hero.face<0?-1:1;hero.hp=Math.max(1,Math.min(100,Number(data.hero.hp)||100));}
    mission.flowers=Number(data.mission?.flowers)||0;mission.restroom=!!data.mission?.restroom;mission.horseRegions.clear();for(const r of data.mission?.horseRegions||[])mission.horseRegions.add(r);mission.complete=!!data.mission?.complete;
    for(const saved of data.props||[]){const p=props.find(x=>x.id===saved.id);if(p){p.kind=saved.kind;p.picked=!!saved.picked;p.harvested=!!saved.harvested;p.looted=!!saved.looted;}}
    const stateById=new Map((data.creatures||[]).map(a=>[a._svId,a]));deadCreatureIds.clear();for(const i of data.dead||[])deadCreatureIds.add(i);
    const restored=svInitialCreatures.map((orig,i)=>{const a={...orig,_svId:i};const saved=stateById.get(i);if(saved)Object.assign(a,saved);return a;}).filter(a=>!deadCreatureIds.has(a._svId));
    creatures.splice(0,creatures.length,...restored);
    for(const key of Object.keys(book)){book[key].clear();for(const item of data.book?.[key]||[])book[key].add(item);}
    Object.assign(totals,data.totals||{});for(const q of quests){const saved=(data.quests||[]).find(x=>x.id===q.id);if(saved)Object.assign(q,saved);}
    Object.assign(trials,data.trials||{});hero.mount=data.hero?.mount==null?null:creatures.find(a=>a._svId===data.hero.mount)||null;if(hero.mount)hero.mount.ridden=true;
    update.lastFish=pack.fish;window.lumenStarted=true;mission.announced=mission.complete;window.dispatchEvent(new CustomEvent('lumen:inventory'));window.dispatchEvent(new CustomEvent('lumen:book'));return true;
  }
  function getBookData(){return {flowers:book.flowers.size,fish:totals.fish,animals:[...book.animals],biomes:[...book.biomes],shelters:[...book.shelters],pages:[...book.pages],trials:{...trials},quests:quests.map(q=>({...q,progress:Math.min(q.goal,questCount(q))})),capacity:pack.capacity,shelterLevel:pack.shelterLevel};}
  function playSfx(kind='good'){
    if(!sfxOn)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;sfxContext??=new AC();if(sfxContext.state==='suspended')sfxContext.resume();
      const o=sfxContext.createOscillator(),g=sfxContext.createGain(),freq=kind==='hurt'?185:kind==='quest'?720:kind==='fish'?540:kind==='page'?860:kind==='craft'?390:620;
      o.type=kind==='hurt'?'triangle':'sine';o.frequency.setValueAtTime(freq,sfxContext.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(90,freq*.72),sfxContext.currentTime+.11);g.gain.setValueAtTime(.0001,sfxContext.currentTime);g.gain.exponentialRampToValueAtTime(.07,sfxContext.currentTime+.012);g.gain.exponentialRampToValueAtTime(.0001,sfxContext.currentTime+.13);o.connect(g);g.connect(sfxContext.destination);o.start();o.stop(sfxContext.currentTime+.14);
    }catch(_){}
  }

  function progressQuest(q){if(!q||q.claimed)return;const n=questCount(q);if(q.accepted&&n>=q.goal&&!q.notified){q.notified=true;showToast(`Quest ready: ${q.title} · speak to ${props.find(p=>p.kind===q.npc).name}`);playSfx('quest');}window.dispatchEvent(new CustomEvent('lumen:book'));}
  function talkTo(p){const q=quests.find(q=>q.npc===p.kind);if(!q)return;
    const say=(...lines)=>{if(typeof window.npcSpeak==='function')window.npcSpeak(p,lines);else showToast(`${p.name}: ${lines.join(' ')}`,4);};
    const hello={trailGuide:'Hello, brave knight! I am Mira, and I know every path in these meadows.',angler:'Ahh, a visitor! Old Finn has fished these waters since before you were born.',lorekeeper:'Welcome, traveller. I am Iven, keeper of the old trail journal.'}[p.kind]||'Well met, traveller.';
    if(!q.accepted){q.accepted=true;say(hello,`${q.task}, and I’ll reward you with ${q.reward}.`);playSfx('quest');}
    else if(questCount(q)>=q.goal&&!q.claimed){q.claimed=true;if(q.id==='flowers')pack.wood+=2;if(q.id==='fish')pack.arrows+=4;if(q.id==='pages'){pack.capacity+=8;pack.satchelUpgraded=true;}showToast(`Quest complete: ${q.title} · ${q.reward}`);say(`Wonderful work, knight! “${q.title}” is done.`,`Take your reward: ${q.reward}.`);playSfx('quest');window.dispatchEvent(new CustomEvent('lumen:inventory'));}
    else if(q.claimed)say('Thank you for helping the trail, brave knight.','May the road be kind to you.');else say(`Keep going, knight. ${q.task}.`,`You have ${Math.min(q.goal,questCount(q))} of ${q.goal} so far.`);
    window.dispatchEvent(new CustomEvent('lumen:book'));saveRun();}
  function nearestKind(kind,r=140){let best=null,bd=r;for(const p of props){if(p.kind!==kind)continue;const d=svDistance(p.x,p.d);if(d<bd){bd=d;best=p;}}return best;}
  function addPage(p){if(!p||p.picked)return;p.picked=true;if(p.kind==='marshWisp'){book.trials.add('Marsh wisp found');trials.marsh=true;}else{collectSet('pages',p.page);totals.pages++;}showToast(p.kind==='marshWisp'?'Marsh wisp discovered · marsh trial complete':'Journal page found · '+p.page.replaceAll('-',' '));playSfx('page');questChanged();saveRun();}

  const oldCollect=collectFlower;
  collectFlower=function(p){const got=oldCollect(p);if(got){collectSet('flowers',p.id);questChanged();playSfx('good');saveRun();}return got;};
  const oldLoot=lootShelter;
  lootShelter=function(p){const was=p?.looted;oldLoot(p);if(p&&!was&&p.looted){collectSet('shelters',p.kind+'-'+p.id);window.dispatchEvent(new CustomEvent('lumen:book'));saveRun();playSfx('good');}};
  const oldGather=gatherWood;
  gatherWood=function(){if(weight()>=pack.capacity){showToast('Backpack full · craft a larger satchel');return;}oldGather();saveRun();};
  const oldEat=eat;
  eat=function(){const hp=hero.hp,ok=oldEat();if(ok&&hero.hp>hp&&pack.shelterLevel>0){hero.hp=Math.min(100,hero.hp+10);showToast('Improved shelter meal · +10 bonus health');}saveRun();return ok;};
  const oldLight=lightFire;
  lightFire=function(){const ok=oldLight();if(ok&&regionAt(hero.x)===7&&!trials.snow){trials.snow=true;book.trials.add('Snow camp prepared');showToast('Snow route prepared · trial complete');playSfx('craft');window.dispatchEvent(new CustomEvent('lumen:book'));}saveRun();return ok;};
  const oldDefeat=defeatDragon;
  defeatDragon=function(a){if(a?._svId!=null)deadCreatureIds.add(a._svId);oldDefeat(a);totals.dragons++;collectSet('animals','dragon');progressQuest(null);saveRun();playSfx('good');};
  const oldStrike=strike;
  strike=function(){const meat=pack.meat;oldStrike();if(pack.meat>meat){collectSet('animals','deer or horse');window.dispatchEvent(new CustomEvent('lumen:book'));if(weight()>pack.capacity){pack.meat=meat;showToast('Backpack full · meat left behind');}}saveRun();};

  const beforeProps=props.length;
  const sourceProp=drawProp;
  drawProp=function(p,x,y,s,night){
    if(p.kind==='trailGuide'||p.kind==='angler'||p.kind==='lorekeeper'){
      c.save();c.translate(x,y);c.scale(s,s);oval(0,0,14,4,'#07131e55');box(-8,-38,16,29,p.kind==='angler'?'#486b6b':p.kind==='lorekeeper'?'#574d79':'#a45d47');circle(0,-47,10,'#e8c59e');circle(0,-49,2,'#28313a');if(p.kind==='angler'){box(-20,-43,2,35,'#7c5d3c');c.beginPath();c.moveTo(-19,-44);c.quadraticCurveTo(0,-59,17,-44);c.strokeStyle='#d7d2be';c.stroke();}else{poly('#44382f',-10,-53,0,-64,11,-53);}c.restore();return;
    }
    if(p.kind==='lorePage'){const k=touch?3:2.4,bob=Math.sin(elapsed*2.2+p.x)*2.5,pl=.55+.45*Math.sin(elapsed*3+p.x);
      c.save();c.translate(x,y);c.scale(s*k,s*k);oval(0,0,13,3.5,'#07131e66');
      const g=c.createRadialGradient(0,-12+bob,1,0,-12+bob,30);g.addColorStop(0,`rgba(255,236,150,${.55*pl+.2})`);g.addColorStop(1,'rgba(255,236,150,0)');c.fillStyle=g;c.fillRect(-32,-46+bob,64,64);
      c.translate(0,bob-4);c.shadowColor='#ffe598';c.shadowBlur=16;box(-9,-15,18,17,'#f6e4b4');c.shadowBlur=0;
      box(-9,-15,18,2,'#e2c98e');poly('#cfae6e',9,-4,9,2,3,2);
      box(-6,-11,12,1.3,'#8a6e44');box(-6,-8,12,1.3,'#8a6e44');box(-6,-5,8,1.3,'#8a6e44');box(-6,-2,10,1.3,'#8a6e44');
      for(let i=0;i<4;i++){const a=elapsed*1.6+i*1.57;circle(Math.cos(a)*15,-7+Math.sin(a)*9,1.2,`rgba(255,244,190,${.5+.5*Math.sin(elapsed*5+i)})`);}
      c.restore();return;}
    if(p.kind==='marshWisp'){c.save();c.shadowColor='#9bffe1';c.shadowBlur=18;circle(x,y-24*s,8*s,'#caffdf');circle(x+Math.sin(elapsed*4)*5*s,y-24*s,3*s,'#fff');c.shadowBlur=0;c.restore();return;}
    if(p.kind==='ravineGate'){c.save();c.translate(x,y);c.scale(s,s);oval(0,-1,68,12,'#1a2029');box(-65,-5,34,5,'#9b5d4f');box(31,-5,34,5,'#9b5d4f');poly('#754c4c',-67,-6,-58,-24,-49,-6);poly('#754c4c',40,-6,50,-26,61,-6);c.restore();return;}
    sourceProp(p,x,y,s,night);
  };
  const sourcePrompt=drawMountPrompt;
  drawMountPrompt=function(text){if(!window.lumenStarted)return;const npc=nearestKind('trailGuide',130)||nearestKind('angler',130)||nearestKind('lorekeeper',130);if(npc)text=`E: talk to ${npc.name}`;else if(nearestKind('lorePage',125)||nearestKind('marshWisp',105))text='E: inspect discovery';else if(regionAt(hero.x)===5&&Math.abs(wrap(hero.x-(5*SEGMENT+1320)+WORLD/2)-WORLD/2)<150)text='Jump across the canyon fissure';sourcePrompt(text);};
  const sourceHUD=drawNavigationHUD;
  drawNavigationHUD=function(){sourceHUD();if(!window.lumenStarted)return;const q=quests.find(q=>q.accepted&&!q.claimed);if(q){const x=W-224,y=214;c.save();c.fillStyle='rgba(10,20,29,.76)';c.beginPath();c.roundRect(x,y,210,53,10);c.fill();c.fillStyle='#f4d88d';c.font='700 10px system-ui,sans-serif';c.textAlign='left';c.fillText('CURRENT QUEST',x+11,y+17);c.fillStyle='#fff4d5';c.font='11px system-ui,sans-serif';c.fillText(`${q.title} · ${Math.min(questCount(q),q.goal)}/${q.goal}`,x+11,y+37);c.restore();}};

  window.addEventListener('keydown',e=>{if(e.repeat||!window.lumenStarted||hero.hp<=0||e.code!=='KeyE'||interior||hero.mount)return;
    const npc=nearestKind('trailGuide',135)||nearestKind('angler',135)||nearestKind('lorekeeper',135);if(npc){interactionLock=true;talkTo(npc);return;}
    const page=nearestKind('lorePage',125)||nearestKind('marshWisp',100);if(page){interactionLock=true;addPage(page);return;}
  });
  let canyonGate=5*SEGMENT+1320;
  function canyonCross(oldX,newX){const cycle=Math.round((oldX-canyonGate)/WORLD),gate=canyonGate+cycle*WORLD,direction=newX-oldX;return (direction>0&&oldX<gate&&newX>=gate)||(direction<0&&oldX>gate&&newX<=gate);}
  const sourceUpdate=update;
  update=function(dt){if(window.lumenStarted&&hero.hp<=0){if(!deathShown){deathShown=true;window.dispatchEvent(new CustomEvent('lumen:gameover'));}return;}if(window.lumenStarted&&hero.hp>0){const oldX=hero.x;sourceUpdate(dt);if(canyonCross(oldX,hero.x)){if(hero.z>32||hero.mount){if(!trials.canyon){trials.canyon=true;book.trials.add('Canyon leap');showToast('Canyon crossed · trial complete');playSfx('good');window.dispatchEvent(new CustomEvent('lumen:book'));}}}}
    if(!window.lumenStarted)return;
    const biome=regions[regionAt(hero.x)];collectSet('biomes',biome.name);
    for(const a of creatures){if(svDistance(a.x,a.depth)<420)collectSet('animals',a.type);}
    if(hero.mount)collectSet('animals',hero.mount.type);
    const caught=pack.fish;
    if(caught>update.lastFish){const delta=caught-update.lastFish;if(weight()>pack.capacity){pack.fish-=delta;showToast('Backpack full · the fish slips away');}else{const species=['silverfin','bluegill','moon carp'];const name=species[Math.floor(Math.random()*species.length)];collectSet('fish',name);totals.fish+=delta;questChanged();playSfx('fish');}saveRun();}
    update.lastFish=pack.fish;
    if(elapsed-lastSavedAt>5)saveRun();
  };
  update.lastFish=pack.fish;

  const baseApi=window.lumenGame;
  function upgradeSatchel(){if(pack.satchelUpgraded){showToast('Your trail satchel is already reinforced');return false;}if(pack.wood<5){showToast('Need 5 wood to reinforce the satchel');return false;}pack.wood-=5;pack.capacity+=8;pack.satchelUpgraded=true;showToast(`Satchel reinforced · capacity ${pack.capacity}`);playSfx('craft');window.dispatchEvent(new CustomEvent('lumen:inventory'));saveRun();return true;}
  function improveShelter(){if(pack.shelterLevel){showToast('Your shelter is already improved');return false;}if(pack.wood<4){showToast('Need 4 wood to improve a shelter');return false;}pack.wood-=4;pack.shelterLevel=1;showToast('Shelter improved · meals restore 10 extra health');playSfx('craft');window.dispatchEvent(new CustomEvent('lumen:inventory'));saveRun();return true;}
  function setSfx(value){sfxOn=!!value;return sfxOn;}
  window.addEventListener('lumen:inventory',saveRun);window.addEventListener('beforeunload',saveRun);window.addEventListener('pagehide',saveRun);window.setInterval(saveRun,5000);
  window.lumenGame={pack,lightFire,eat,restart:newRun,newRun,resume:resumeRun,hasSave,getBookData,upgradeSatchel,improveShelter,setSfx,playSfx,notifyInventory:baseApi.notifyInventory,get health(){return hero.hp;},get interior(){return !!interior;}};
})();

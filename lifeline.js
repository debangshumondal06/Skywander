// Lifeline: contextual touch controls, swimming and drowning, village and clan daily routines,
// panic and torch attacks, and burning. Load last.
(() => {
  const VR=regions.findIndex(r=>r.kind==='village'), PR=regions.findIndex(r=>r.kind==='grass');
  const rainNow=()=>typeof WX!=='undefined'&&WX.k>.12;
  const isNight=()=>(1-Math.cos(clock*Math.PI*2))/2<.32;
  const wrapD=(a,b)=>wrap(a-b+WORLD/2)-WORLD/2;
  const scene=()=>onTower||inCave||interior||tourAt!==null;
  svPonds.push({x:VR*SEGMENT+1500,rx:250,depth:.4,depthRadius:.1},{x:PR*SEGMENT+1300,rx:200,depth:.42,depthRadius:.09});

  // ---------- Water: swimming, drowning, and the way back to shore ----------
  const waters=()=>[{x:2.52*SEGMENT,rx:880,lo:.17,hi:.35},...svPonds.map(p=>({x:p.x,rx:p.rx*.9,lo:p.depth-p.depthRadius,hi:p.depth+p.depthRadius}))];
  function nearestWater(){
    let best=null;for(const w of waters()){const dx=off(w.x,hero.x),dist=Math.max(0,Math.abs(dx)-w.rx);if(!best||dist<best.dist)best={dist,dx,w};}
    best.v=hero.depth<best.w.lo?'▼':hero.depth>best.w.hi?'▲':'';return best;
  }
  let swimming=false,swimT=0,burning=false,burnT=0,swimWarn=0,burnCool=0;
  const inWater=()=>!hero.mount&&!perch&&!scene()&&hero.z<12&&waterAt(hero.x,hero.depth);
  function ignite(){if(burning)return;burning=true;burnT=0;showToast('Your costume is on fire! Jump into water!',4);}
  function douse(){burning=false;showToast('The fire goes out with a hiss',3);for(let i=0;i<3;i++)spawnSplash(hero.x+(i-1)*14,hero.depth,.8);}

  // ---------- Village people ----------
  const houses=props.filter(p=>p.kind==='house'&&regionAt(p.x)===VR).slice(0,6);
  const CH={villager:['sweep','chop','water'],matron:['water','sweep','sit'],farmer:['chop','water','sweep'],elder:['sit','sit','sweep']};
  const ROLES=['villager','matron','farmer','elder','villager','matron'];
  const pondX=VR*SEGMENT+1500;
  const folk=houses.map((h,i)=>{const f={id:i,role:ROLES[i],house:h,x:h.x,d:h.d,face:1,phase:i*1.7,state:i%2?'inside':'chore',t:4+i*4,chore:null,mode:'idle',spotX:h.x,spotD:h.d,doorK:0,cool:0,carry:null,panic:false,torch:false};
    if(f.state==='chore'){f.x=h.x+(i%4<2?-1:1)*90;f.d=Math.min(.92,h.d+.05);f.chore=CH[f.role][i%3];f.mode=f.chore==='sit'?'rest':'work';f.spotX=f.x;f.spotD=f.d;}
    return f;});
  const pickSpot=f=>{f.spotX=f.house.x+(Math.random()<.5?-1:1)*(70+Math.random()*90);f.spotD=Math.max(.1,Math.min(.92,f.house.d+.03+Math.random()*.1));};
  window.lifeline={folk};
  const outdoors=f=>f.state!=='inside'&&f.state!=='exiting'&&f.state!=='entering';
  function frighten(f,delay=0){if(!outdoors(f)||f.state==='panic'||f.state==='torch')return;f.state='panic';f.pt=3.4+Math.random()*1.6+delay;f.panic=true;f.torch=false;f.carry=null;f.chore=null;f.dirT=0;f.dir=Math.random()<.5?-1:1;}
  function stepFolk(f,dt){
    f.cool-=dt;f.doorK=Math.max(0,f.doorK-dt);
    const move=(tx,td,sp)=>{const dx=off(tx,f.x);f.d=lerp(f.d,td,Math.min(1,dt*1.6));if(Math.abs(dx)<8)return true;f.x+=Math.sign(dx)*Math.min(Math.abs(dx),sp*dt);f.face=Math.sign(dx);return false;};
    f.moving=false;
    switch(f.state){
      case 'inside':f.t-=dt;f.mode='idle';if(f.t<=0){if(rainNow()||isNight())f.t=6;else{f.state='exiting';f.t=.9;f.doorK=1;}}break;
      case 'exiting':f.t-=dt;if(f.t<=0){f.x=f.house.x;f.d=f.house.d+.02;pickSpot(f);f.state='toSpot';}break;
      case 'toSpot':f.mode='walk';if(move(f.spotX,f.spotD,55)){f.state='chore';f.chore=CH[f.role][Math.floor(Math.random()*3)];f.t=10+Math.random()*12;f.mode=f.chore==='sit'?'rest':'work';}break;
      case 'chore':f.t-=dt;f.mode=f.chore==='sit'?'rest':'work';if(f.t<=0||rainNow()){if(!rainNow()&&Math.random()<.35){f.state='wander';f.spotX=pondX+(Math.random()-.5)*300;f.spotD=.6;f.carry='bucket';f.chore=null;}else{f.state='return';f.chore=null;}}break;
      case 'wander':f.mode='walk';if(move(f.spotX,f.spotD,60)){f.t=(f.t>0&&f.t<9?f.t:3)-dt;f.mode='idle';if(f.t<=0||(f.t=3)&&false){f.state='return';f.t=0;}}break;
      case 'return':f.mode='walk';if(move(f.house.x,f.house.d+.02,62)){f.state='entering';f.t=.7;f.doorK=1;f.carry=null;}break;
      case 'entering':f.t-=dt;if(f.t<=0){f.state='inside';f.t=isNight()?40+Math.random()*30:rainNow()?22:14+Math.random()*22;}break;
      case 'panic':f.pt-=dt;f.dirT-=dt;if(f.dirT<=0){f.dirT=.5+Math.random()*.4;f.dir=Math.random()<.5?-1:1;f.dd=(Math.random()-.5)*.5;}
        f.x+=f.dir*215*dt;f.face=f.dir;f.d=Math.max(.1,Math.min(.92,f.d+(f.dd||0)*dt));f.mode='walk';
        if(f.pt<=0){f.state='torch';f.panic=false;f.torch=true;f.tt=55;showToast('The villagers grab torches!',3);}break;
      case 'torch':{f.tt-=dt;const g=off(hero.x,f.x),dd=hero.depth-f.d;f.mode='walk';f.face=Math.sign(g)||f.face;
        if(Math.abs(g)>46)f.x+=Math.sign(g)*Math.min(Math.abs(g),150*dt);f.d=lerp(f.d,hero.depth,Math.min(1,dt*1.5));
        if(Math.abs(g)<50&&Math.abs(dd)<.16&&hero.z<30&&f.cool<=0&&elapsed-rollAt>.35&&!burning){f.cool=3;ignite();}
        if(f.tt<=0||Math.abs(g)>1500||hero.hp<=0){f.torch=false;f.state='return';}break;}
    }
    if(f.state==='torch'||f.state==='panic')f.mode='walk';
  }
  function drawFolk(f){
    const x=W/2+off(f.x,hero.x);if(x<-90||x>W+90||!outdoors(f))return;
    const y=groundY(f.d),s=.62+f.d*.57;
    c.save();if(elapsed-(f.struck??-9)<.25)c.translate(Math.sin(elapsed*80)*3,0);
    window.twDrawWorker(f,x,y,s);c.restore();
    if(f.panic){c.fillStyle='#ffcf3a';c.font='bold 22px system-ui';c.textAlign='center';c.fillText('!',x,y-104*s);}
  }
  // doors open and shut as people come and go
  const lfProp=drawProp;
  drawProp=function(p,x,y,s,night){
    lfProp(p,x,y,s,night);
    if(p.kind!=='house'&&p.kind!=='clanHut')return;
    const k=Math.min(1,(p.doorOpen||0)*3);if(k<=0)return;
    c.save();c.translate(x,y);c.scale(s*(p.s||1),s*(p.s||1));
    if(p.kind==='house'){box(-9,-34,19,34,'#3a2412');box(-9,-34,19,34,'rgba(255,200,110,.45)');poly('#684733',-9,-34,-9+(1-k)*19,-32,-9+(1-k)*19,0,-9,0);}
    else{oval(0,-4,13,24,'#e8b868');oval(0,-4,13,24,'rgba(60,30,10,.55)');poly('#a97c4c',-13,-24,-13+(1-k)*26,-20,-13+(1-k)*26,18,-13,20);}
    c.restore();
  };

  // ---------- Plains clan: huts, chores and torches ----------
  const huts=props.filter(p=>p.kind==='clanHut');
  const CCH=['grind','stir','sit','chop'];
  let lastMood=clanMood;
  function stepClan(m,dt){
    if(m.hutT===undefined){m.homeOrig=m.home;m.hutT=15+Math.random()*35;m.choreT=3+Math.random()*8;m.hut=huts.slice().sort((a,b)=>Math.abs(off(a.x,m.home))-Math.abs(off(b.x,m.home)))[0]||null;m.pdir=1;}
    if(!m.hut||m.down){m.inside=false;return;}
    const hostile=clanMood==='hostile',gap=Math.abs(off(m.x,hero.x));
    if(m.panicT>0){m.panicT-=dt;m.pdirT=(m.pdirT||0)-dt;if(m.pdirT<=0){m.pdirT=.5+Math.random()*.4;m.pdir=Math.random()<.5?-1:1;}
      m.x+=m.pdir*190*dt;m.face=m.pdir;m.moving=true;m.wind=0;m.cool=1.8;m.chore=null;}
    if(m.torch){m.torchT-=dt;if(m.torchT<=0||!hostile)m.torch=false;
      else if(!(m.panicT>0)&&gap<50&&Math.abs(m.d-hero.depth)<.16&&hero.z<30&&(m.fireCool=(m.fireCool||0)-dt)<=0&&elapsed-rollAt>.35&&!burning){m.fireCool=3;ignite();}}
    if(m.inside){m.inT-=dt;m.chore=null;if(m.inT<=0||(hostile&&gap<420)){m.inside=false;m.x=m.hut.x;m.d=m.hut.d+.02;m.home=m.homeOrig;m.st=null;m.hutT=25+Math.random()*35;m.hut.doorOpen=.8;}return;}
    if(hostile){if(m.st==='toHut'){m.st=null;m.home=m.homeOrig;}m.chore=null;return;}
    if(m.st==='toHut'){m.chore=null;m.d=lerp(m.d,m.hut.d+.02,Math.min(1,dt*1.4));
      if(Math.abs(off(m.x,m.hut.x))<14&&Math.abs(m.d-(m.hut.d+.02))<.06){m.inside=true;m.inT=rainNow()?22:12+Math.random()*18;m.hut.doorOpen=.8;m.x=m.hut.x;}return;}
    if(!m.hunt&&((m.hutT-=dt)<=0||rainNow())){m.st='toHut';m.home=m.hut.x;return;}
    if(!m.moving&&!m.hunt&&Math.abs(off(m.x,m.home))<14){m.choreT-=dt;
      if(!m.chore&&m.choreT<=0){m.chore=CCH[Math.floor(Math.random()*CCH.length)];m.choreT=10+Math.random()*10;}
      else if(m.chore&&m.choreT<=0){m.chore=null;m.choreT=6+Math.random()*8;}}
    else if(m.moving)m.chore=null;
  }
  const lfClan=drawClan;
  drawClan=function(m){
    if(m.inside)return;
    const x=W/2+off(m.x,hero.x);if(x<-90||x>W+90)return;
    const y=groundY(m.d),s=.6+m.d*.55;
    m.role='tribal';m.panic=m.panicT>0;m.atk=m.wind>0?'wind':elapsed-m.jab<.25?'jab':null;
    m.mode=m.down?'idle':m.moving?'walk':m.chore?(m.chore==='sit'?'rest':'work'):'idle';
    c.save();if(m.down){c.translate(x,y);c.rotate(-1.5);c.translate(-x,-y);}if(elapsed-m.struck<.2)c.translate(Math.sin(elapsed*80)*4,0);
    window.twDrawWorker(m,x,y,s);c.restore();
    if(m.wind>0||m.panic){c.fillStyle='#ffcf3a';c.font='bold 22px system-ui';c.textAlign='center';c.fillText('!',x,y-104*s);}
    if(!m.down){box(x-18,y-104*s,36,5,'#000a');box(x-17,y-104*s+1,34*Math.max(0,m.hp)/100,3,'#ff7a5a');}
  };

  // striking a villager sets off the panic
  addEventListener('keydown',e=>{
    if(e.code!=='KeyF'||e.repeat||!window.lumenStarted||hero.hp<=0||scene()||hero.mount)return;
    const f=folk.find(f=>outdoors(f)&&Math.abs(off(f.x,hero.x))<115&&Math.abs(f.d-hero.depth)<.2);if(!f)return;
    hero.face=Math.sign(off(f.x,hero.x))||hero.face;f.struck=elapsed;f.x+=hero.face*26;
    if(f.state==='torch'){f.cool=Math.max(f.cool,1.2);return;}
    frighten(f);for(const o of folk)if(o!==f&&Math.abs(off(o.x,f.x))<650)frighten(o,Math.random()*1.2);
    showToast('The villagers are alarmed!',3);
  });

  // ---------- Every frame ----------
  const lfUpdate=update;
  update=function(dt){
    const bx=hero.x,bd=hero.depth;
    lfUpdate(dt);
    if(!window.lumenStarted||hero.hp<=0){swimming=false;swimT=0;burning=false;return;}
    swimming=inWater();
    if(swimming){hero.x=bx+(hero.x-bx)*.6;hero.depth=bd+(hero.depth-bd)*.6;swimT+=dt;hero.hp-=5/60*dt;
      if(swimT>45&&(swimWarn-=dt)<=0){swimWarn=18;showToast('You are tiring. Swim back to shore!',3);}
      if(hero.hp<=.05)hurt(1,0,'Drowning');}
    else{swimT=Math.max(0,swimT-dt*2);swimWarn=0;}
    if(burning){burnT+=dt;if(waterAt(hero.x,hero.depth)&&hero.z<14&&!scene())douse();else{hero.hp-=2*dt;if(hero.hp<=.05){hurt(1,0,'Burned');burning=false;}}}
    for(const f of folk)stepFolk(f,dt);
    for(const h of houses)h.doorOpen=Math.max(0,...folk.filter(f=>f.house===h).map(f=>f.doorK));
    if(lastMood!=='hostile'&&clanMood==='hostile')for(const m of clan)if(!m.down&&Math.abs(off(m.x,hero.x))<650){m.panicT=2.2+Math.random()*1.4;m.torch=true;m.torchT=60;if(m.inside){m.inside=false;m.x=m.hut.x;}}
    lastMood=clanMood;
    for(const h of huts)h.doorOpen=Math.max(0,(h.doorOpen||0)-dt);
    for(const m of clan)stepClan(m,dt);
  };
  const reset=()=>{swimming=false;swimT=0;burning=false;lastMood=clanMood;for(const f of folk){f.state='inside';f.t=4+f.id*3;f.panic=f.torch=false;f.carry=f.chore=null;f.x=f.house.x;f.d=f.house.d;}};
  const lfNew=window.lumenGame.newRun,lfResume=window.lumenGame.resume;
  window.lumenGame.newRun=window.lumenGame.restart=()=>{lfNew();reset();};
  window.lumenGame.resume=()=>{const ok=lfResume();reset();return ok;};
  addEventListener('lumen:gameover',reset);

  // ---------- Drawing: villagers, swimming, flames ----------
  const lfHero=drawHero;
  let wade=0,wadeClock=0;
  drawHero=function(x,y,s,lift=0){
    const world=!scene();
    if(world)for(const f of folk)if(f.d<=hero.depth)drawFolk(f);
    lfHero(x,y,s,lift);
    // the water closes over the knight gradually, with a soft wavy surface and no hard edges
    const step=Math.max(0,Math.min(.05,elapsed-wadeClock));wadeClock=elapsed;
    wade+=((world&&swimming?1:0)-wade)*Math.min(1,step*7);
    if(world&&wade>.02){const feet=y-hero.z*s,wy=feet+(-25+Math.sin(elapsed*3)*1.5)*s*wade,w=58*s;
      c.save();c.globalAlpha=Math.min(1,wade*1.4);
      const g=c.createLinearGradient(0,wy,0,wy+42*s);g.addColorStop(0,'rgba(116,190,205,.9)');g.addColorStop(.5,'rgba(56,128,154,.85)');g.addColorStop(1,'rgba(40,110,136,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(x-w,wy+4*s);
      for(let i=1;i<=16;i++){const u=i/16;c.lineTo(x-w+u*w*2,wy+(Math.sin(u*11+elapsed*4)*2.2+Math.pow(Math.abs(u-.5)*2,3)*4)*s);}
      c.bezierCurveTo(x+w*.9,wy+30*s,x+w*.45,wy+44*s,x,wy+44*s);c.bezierCurveTo(x-w*.45,wy+44*s,x-w*.9,wy+30*s,x-w,wy+4*s);c.fill();
      c.strokeStyle='rgba(235,250,255,.85)';c.lineWidth=1.5;c.lineCap='round';
      for(let i=0;i<3;i++){const u=(elapsed*.7+i/3)%1;c.globalAlpha=(1-u)*wade;c.beginPath();c.ellipse(x,wy+3*s,(16+u*42)*s,(3+u*7)*s,0,0,7);c.stroke();}
      c.restore();}
    if(burning){const fy=y-hero.z*s;for(let i=0;i<9;i++){const fx=x+(i-4)*5.5*s,h0=(16+(i*7)%11+Math.sin(elapsed*14+i)*5)*s,by=fy-(18+(i%4)*13)*s;
        poly('#e8542f',fx-4*s,by,fx+Math.sin(elapsed*17+i)*3*s,by-h0,fx+4*s,by);poly('#ff9d2e',fx-2.4*s,by,fx+Math.sin(elapsed*19+i)*2*s,by-h0*.7,fx+2.4*s,by);poly('#ffe27a',fx-1.2*s,by,fx,by-h0*.4,fx+1.2*s,by);}
      glow(x,fy-44*s,90*s,'#ff7a30');for(let i=0;i<4;i++){const q=(elapsed*.9+i/4)%1;circle(x+Math.sin(i*3+elapsed*2)*14*s,fy-70*s-q*50*s,4*s+q*7*s,`rgba(70,70,76,${.45*(1-q)})`);}}
    if(world)for(const f of folk)if(f.d>hero.depth)drawFolk(f);
  };
  const lfHUD=drawNavigationHUD;
  drawNavigationHUD=function(){
    lfHUD();
    if(burning&&!scene()){const g=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.9);g.addColorStop(0,'rgba(255,60,20,0)');g.addColorStop(1,`rgba(255,70,20,${.28+.12*Math.sin(elapsed*9)})`);c.fillStyle=g;c.fillRect(0,0,W,H);}
    if(!swimming&&!burning)return;
    c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.font='700 13px system-ui,sans-serif';c.textAlign='center';
    const chip=(txt,y,col)=>{const w=c.measureText(txt).width+26;c.fillStyle=col;c.beginPath();c.roundRect(SW/2-w/2,y,w,26,9);c.fill();c.fillStyle='#fff';c.fillText(txt,SW/2,y+18);};
    const base=compact()?48:136,nw=nearestWater();
    const dir=nw.dist>0?(nw.dx>0?'▶':'◀'):nw.v;
    if(burning)chip(`🔥 On fire! −2% a second · water ${nw.dist>0?`${dir} ${Math.round(nw.dist)}`:nw.v||'here'}`,base,'rgba(150,30,10,.92)');
    else if(swimming)chip(`🏊 Swimming · −5% a minute · get out of the water${swimT>45?'!':''}`,base,'rgba(20,70,110,.92)');
    c.restore();
  };

  // ---------- Touch controls that appear only when they matter ----------
  if(touch){
    document.head.insertAdjacentHTML('beforeend',`<style>@media (pointer:coarse){
      #actions{grid-template-columns:repeat(3,var(--b))!important}#actions button{order:0!important;grid-column:auto!important}
      #ctxPad{display:flex!important;flex-wrap:wrap;justify-content:flex-end;align-content:flex-end;gap:6px!important;grid-template-columns:none!important;
        left:auto!important;right:calc(10px + env(safe-area-inset-right))!important;bottom:calc(2*var(--b) + 22px + env(safe-area-inset-bottom))!important;width:calc(3*var(--b) + 12px)}
      .lfHide{display:none!important}.lfGhost{visibility:hidden!important;pointer-events:none}
      #ctxPad button{animation:lfPop .16s ease-out}@keyframes lfPop{from{transform:scale(.55);opacity:0}to{transform:scale(1);opacity:1}}}</style>`);
    const act=document.getElementById('actions'),ctxPad=document.createElement('div');ctxPad.id='ctxPad';ctxPad.className='pad';document.body.appendChild(ctxPad);
    const B=code=>document.querySelector(`[data-key="${code}"]`);
    ['KeyT','KeyZ','KeyF','ShiftLeft','Space','KeyE'].forEach(k=>{const b=B(k);if(b){b.style.gridColumn='';act.appendChild(b);}});
    ['KeyQ','KeyC','KeyV','KeyX','KeyG','KeyR'].forEach(k=>{const b=B(k);if(b)ctxPad.appendChild(b);});
    const bag=B('KeyB');if(bag)bag.classList.add('lfHide');
    let useUntil=0;
    const targetNear=r=>creatures.some(a=>a!==hero.mount&&!a.dead&&Math.abs(off(a.x,hero.x))<r&&Math.abs(a.depth-hero.depth)<.4)
      ||clan.some(m=>!m.down&&!m.inside&&Math.abs(off(m.x,hero.x))<r)||folk.some(f=>f.torch&&Math.abs(off(f.x,hero.x))<r)||(inCave&&king)
      ||(typeof flocks!=='undefined'&&flocks.some(f=>f.birds.length&&Math.abs(off(f.x,hero.x))<r));
    const safe=fn=>{try{return !!fn();}catch(_){return false;}};
    function useCtx(){
      if(hero.mount||onTower||inCave||interior||tourAt!==null||sit||window.skywanderVoyage?.state.land)return true;
      return safe(()=>nearestMount())||safe(()=>nearestFlower(72))||safe(()=>nearestShelter(155))||safe(()=>nearTeller())||safe(()=>nearX(vineX,120))||
        safe(()=>FORTS.some(f=>nearX(f.x,130)))||safe(()=>nearX(cliffX,130))||safe(()=>nearHouse(110))||safe(()=>nearFarm())||safe(()=>nearLandmark(landmarks.restroom,130))||
        safe(()=>clanMood!=='hostile'&&clan.some(m=>!m.down&&!m.inside&&Math.abs(off(m.x,hero.x))<95&&Math.abs(m.d-hero.depth)<.24))||
        safe(()=>regionAt(hero.x)===10&&props.some(p=>p.kind==='grave'&&Math.abs(off(p.x,hero.x))<75&&Math.abs(p.d-hero.depth)<.22))||
        safe(()=>props.some(p=>['trailGuide','angler','lorekeeper'].includes(p.kind)&&svDistance(p.x,p.d)<145));
    }
    const show=(code,on,ghost)=>{const b=B(code);if(!b)return;b.classList.toggle(ghost?'lfGhost':'lfHide',!on);};
    setInterval(()=>{
      const live=window.lumenStarted&&hero.hp>0,now=performance.now();
      if(live&&useCtx())useUntil=now+3500;
      show('KeyE',live&&now<useUntil,true);
      const tgt=live&&targetNear(520),close=live&&targetNear(260);
      show('KeyQ',tgt&&pack.bow&&pack.arrows>0);show('KeyC',tgt&&pack.flamethrower&&pack.flameCharges>0);
      show('KeyX',tgt&&pack.sling);show('KeyV',live);
      show('KeyG',live&&!scene()&&props.some(p=>['tree','willow','marshTree','pine','snowpine','ironwoodTree'].includes(p.kind)&&!p.harvested&&svDistance(p.x,p.d)<95));
      show('KeyR',live&&hero.hp<100&&(pack.meat>0||pack.fish>0));
      show('KeyH',live&&!scene()&&!hero.mount&&(safe(()=>climbable())||!!perch),true);
    },150);
  }
  helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>Water</td><td>—</td><td>You can wade and swim. Staying in water costs 5% health a minute, so swim back to shore</td></tr><tr><td>Fire</td><td>—</td><td>If villagers set your costume alight you lose 2% a second until you jump into water</td></tr><tr><td colspan="3">');
})();

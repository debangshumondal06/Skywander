// Skywander voyage layer: live sailing, discovered isles, shore mooring, and a return route.
// Loaded after the existing scene layers so it can preserve their controls and rendering.
(() => {
  const BASE={x:0,z:0,name:'Sea Cliff'};
  const ISLES=window.SKY_ISLANDS;
  const v={x:0,z:0,heading:0,deck:false,land:null,landX:0,landD:.72,moorSide:430,moored:'Sea Cliff',wake:0,discover:new Set(),lastUse:0,travel:0,seaDragon:null,far:[],fish:[],fishT:2,dragonClock:12,seaStrike:null,flashPrev:0,stormPhase:0,mooring:null,returnRoute:false};
  const TAU=Math.PI*2, hypot=(x,z)=>Math.hypot(x,z), wrapA=a=>((a+Math.PI*3)%TAU)-Math.PI;
  const key=k=>!!(keys[k]||keys[k.replace('Arrow','Key')] );
  const steering=()=>((keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0));
  const thrust=()=>((keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0));
  const active=()=>onTower&&aboard&&fort?.sea;
  const nearest=()=>ISLES.map(i=>({...i,d:hypot(i.x-v.x,i.z-v.z)})).sort((a,b)=>a.d-b.d)[0];
  const nearBase=()=>hypot(v.x-BASE.x,v.z-BASE.z)<145;
  const nearestShore=()=>ISLES.map(i=>({...i,d:hypot(i.x-v.x,i.z-v.z)})).filter(i=>i.d<=i.r+90).sort((a,b)=>a.d-b.d)[0]||null;
  const originalUse=use;
  const originalUpdate=update;

  function readyDeck(){v.deck=true;cockpit=false;v.viewTransition={kind:'deck',t:0,start:performance.now(),duration:1.8};ck.speedT=Math.min(ck.speedT,.08);showToast('On deck: E at the helm to steer · moor gently at a shore',4);}
  function enterHelm(){v.deck=false;cockpit=true;v.viewTransition={kind:'helm',t:0,start:performance.now(),duration:.82};showToast(touch?'Helm: ◀ ▶ steer · ▲ ▼ throttle · Use for deck':'Helm: ←/→ steer · ↑/↓ throttle · E for deck',3.5);}
  function beginMoor(isle,base=false){if(v.mooring)return;ship.anchorT=1;v.mooring={isle,base,t:0,start:performance.now(),duration:2.15};showToast(base?'Bringing her alongside Sea Cliff…':`Bringing her alongside ${isle.name}…`,2.5);}
  function dockCliff(){ship.anchorT=1;v.mooring=null;v.x=0;v.z=0;v.moored='Sea Cliff';ck.speed=ck.speedT=0;cockpit=false;v.deck=false;aboard=false;onTower=false;hero.x=cliffX;hero.depth=.6;hero.z=hero.vz=0;showToast('Lines secured at Sea Cliff. You step ashore.',4);}
  // Each island is a standalone "void" coordinate far beyond the looping mainland (see ISLAND_VOID in game.js).
  const islandBase=i=>1e8+ISLES.indexOf(i)*1e4, sideOf=i=>i.moor==='west'?-1:1, sideName=i=>i.moor==='west'?'western':'eastern';
  const islandBounds=()=>{const sd=v.moorSide<0?-1:1,far=1250;return sd>0?[-far,v.moorSide+80]:[v.moorSide-80,far];};
  function landIsland(isle){v.mooring=null;v.moored=isle.name;v.land=isle;const sd=sideOf(isle);v.moorSide=sd*430;v.landX=v.moorSide-sd*190;v.landD=.72;v.returnRoute=false;ck.speed=ck.speedT=0;ship.anchorT=1;cockpit=false;v.deck=false;aboard=false;onTower=false;window.skyIsland=true;hero.x=islandBase(isle)+v.landX;hero.depth=v.landD;hero.z=hero.vz=0;hero.face=-sd||1;hero.mount=null;v.discover.add(isle.id);showToast(`Landed at ${isle.name}. Your ship is moored at the ${sideName(isle)} shore.`,5);}
  function reboard(){if(Math.abs(v.landX-v.moorSide)>105){showToast(`Follow the shore to your ship, moored at the ${sideName(v.land)} side.`,3);return;}v.land=null;window.skyIsland=false;ship.anchorT=1;aboard=true;onTower=true;fort={x:cliffX,sea:true};towerX=cliffX;hero.x=towerX;hero.depth=.6;hero.z=hero.vz=0;cockpit=false;v.deck=true;showToast(`Back aboard · ${v.moored}. Use the helm or choose Return back.`,3.5);}
  function toggleSail(){ship.sailT=ship.sailT?0:1;showToast(ship.sailT?'Sail set · more speed, heavier steering':'Sail furled · light, steady handling',2.3);}
  function toggleAnchor(){ship.anchorT=ship.anchorT?0:1;if(ship.anchorT){v.returnRoute=false;ck.speedT=0;}showToast(ship.anchorT?'Anchor dropped · the ship holds fast.':'Anchor raised · free to sail.',2.2);}
  function toggleReturn(){if(v.returnRoute){v.returnRoute=false;ck.speedT=Math.min(ck.speedT,.3);showToast('Autopilot off · the helm is yours.',2.5);return;}v.returnRoute=true;v.mooring=null;ship.anchorT=0;cockpit=false;v.deck=true;showToast('Return back engaged · steering home to Sea Cliff. Steer or press H to take over.',4);}

  // E is context-sensitive: cockpit -> deck; gentle shore contact -> moor; otherwise deck -> helm.
  use=function(){
    if(v.land){reboard();return true;}
    if(active()){
      const speed=ck.speed;
      if(cockpit){readyDeck();return true;}
      if(v.deck&&nearBase()&&speed<.16&&!v.returnRoute){beginMoor(null,true);return true;}
      const shore=nearestShore();
      if(v.deck&&shore&&speed<.16&&!v.returnRoute){beginMoor(ISLES.find(i=>i.id===shore.id));return true;}
      if(v.deck){enterHelm();return true;}
    }
    return originalUse();
  };
  // Never let an off-screen mainland villager, shop, mount or clan member answer Use on an island.
  addEventListener('keydown',e=>{if(!v.land||e.code!=='KeyE')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)use();},true);

  // Track ship position continuously while steering. Water travel persists when the knight steps onto deck.
  update=function(dt){
    const wasActive=active(),wasLand=!!v.land;
    originalUpdate(dt);
    if(v.land&&typeof goal!=='undefined')goal.hidden=true;
    if(v.mooring){const m=v.mooring;m.t=Math.min(m.duration,(performance.now()-m.start)/1000);ck.speedT=Math.max(0,ck.speedT-dt*.8);ck.speed=lerp(ck.speed,0,Math.min(1,dt*1.35));if(m.t>=m.duration){if(m.base)dockCliff();else landIsland(m.isle);}return;}
    if(wasLand&&v.land){
      // The normal update already ran: walking, running, jumping, rolling, combat and the backpack behave exactly as on the mainland.
      const base=islandBase(v.land),[lo,hi]=islandBounds();hero.x=Math.max(base+lo,Math.min(base+hi,hero.x));v.landX=hero.x-base;v.landD=hero.depth;
      return;
    }
    if(!wasActive||!active())return;
    if(v.viewTransition){v.viewTransition.t=(performance.now()-v.viewTransition.start)/1000;if(v.viewTransition.t>=v.viewTransition.duration)v.viewTransition=null;}
    const storm=Math.max(WX.k||0,WX.mode==='storm'?.88:WX.mode==='rain'?.38:0);
    v.stormPhase+=dt*(1+storm*1.8);
    if(WX.flash>.68&&v.flashPrev<=.68)v.seaStrike={x:W*(.14+Math.random()*.72),age:0};
    v.flashPrev=WX.flash||0;
    if(v.seaStrike&&(v.seaStrike.age+=dt)>2.4)v.seaStrike=null;
    let steer=steering(),th=thrust();
    if(v.returnRoute&&(steer||th)){v.returnRoute=false;showToast('Autopilot off · the helm is yours.',2.2);}
    if(ship.anchorT>.5&&!v.returnRoute){if(th>0){ship.anchorT=0;showToast('Weigh anchor · under way.',2);}else{th=0;steer*=.5;ck.speedT=Math.max(0,ck.speedT-dt*2.4);ck.speed=lerp(ck.speed,0,Math.min(1,dt*3.2));}}
    if(v.returnRoute){const dx=-v.x,dz=-v.z,d=hypot(dx,dz);if(d<105){v.returnRoute=false;ck.speedT=0;beginMoor(null,true);return;}const desired=Math.atan2(dx,dz),delta=wrapA(desired-v.heading);steer=Math.max(-1,Math.min(1,delta*1.5));th=Math.abs(delta)>.34?-1:1;}
    const gust=storm*(Math.sin(elapsed*1.17+v.stormPhase)*.17+Math.sin(elapsed*.57+2)*.08);
    ck.wheel=lerp(ck.wheel,Math.max(-1.18,Math.min(1.18,steer*(1-.12*storm)+gust)),Math.min(1,dt*(2.6-storm*.45)));
    const sailBoost=ship.sailT>.5?1.25:1;
    const target=th>0?Math.min(1,ck.speedT+th*dt*.42):th<0?Math.max(0,ck.speedT+th*dt*.7):Math.max(0,ck.speedT-dt*.035);
    ck.speedT=target;ck.speed=lerp(ck.speed,target,Math.min(1,dt*(1.05+ck.speed*.45)));
    v.heading=wrapA(v.heading+ck.wheel*dt*(.72+ck.speed*.35)*(ship.sailT>.5?.88:1));ck.heading=v.heading;
    const velocity=ck.speed*300*sailBoost*(1-.055*storm);
    const ox=v.x,oz=v.z;
    v.x+=Math.sin(v.heading+gust*.13)*velocity*dt;v.z+=Math.cos(v.heading+gust*.13)*velocity*dt;
    SeaBeast.tick(dt);
    const wasHeld=SeaBeast.st.held,held=SeaBeast.hold(v,ox,oz);
    if(held){ck.speed=ck.speedT=0;if(!wasHeld)showToast('The sea holds the ship fast. Watch the isle… (turn away to sail on)',4.5);}
    else{v.travel+=Math.abs(velocity*dt);v.wake+=dt*(.6+velocity*.012);ck.flow=v.wake;}
    seaLife(dt);
    hero.z=0;hero.vz=0;hero.moving=ck.speed>.04;
    const targetIsle=nearest();if(targetIsle.d<850)v.discover.add(targetIsle.id);
    if(v.returnRoute&&ship.anchorT>.5)ship.anchorT=0;
  };

  const oldNew=window.lumenGame.newRun,oldResume=window.lumenGame.resume;
  function reset(){SeaBeast.reset();window.skyIsland=false;v.x=v.z=v.heading=v.wake=v.landX=v.travel=0;v.landD=.72;v.land=null;v.moorSide=430;ship.anchorT=1;v.moored='Sea Cliff';v.deck=false;v.returnRoute=false;v.mooring=v.seaDragon=v.seaStrike=v.viewTransition=null;v.far=[];v.fish=[];v.fishT=2;v.dragonClock=12;v.stormPhase=0;v.flashPrev=0;v.discover.clear();cockpit=false;ck.speed=ck.speedT=ck.wheel=ck.heading=ck.flow=0;}
  window.lumenGame.newRun=window.lumenGame.restart=()=>{oldNew();reset();};
  window.lumenGame.resume=()=>{const ok=oldResume();if(ok)reset();return ok;};

  const prevSea=seaView;
  seaView=function(){if(v.land)return islandView();if(active()&&(cockpit||v.deck))return voyageView();return prevSea();};

  function seaStorm(){return Math.max(WX.k||0,WX.mode==='storm'?.88:WX.mode==='rain'?.38:0);}
  // ---------- Sea life: sightings only. Nothing here ever approaches or touches the ship. ----------
  const rnd=Math.random;
  function spawnFar(f){const a=v.heading+(rnd()-.5)*2.3,r=2100+rnd()*1200;return Object.assign(f||{},{x:v.x+Math.sin(a)*r,z:v.z+Math.cos(a)*r,hd:rnd()*TAU,sp:5+rnd()*8,cyc:rnd()*TAU,rate:.28+rnd()*.22,kind:[0,0,1,2][(rnd()*4)|0],ph:rnd()*TAU,a:0,dying:false});}
  function seaLife(dt){
    // The near water dragon: surfaces gradually, swims across the view at a respectful distance, then sinks away.
    if(!v.seaDragon&&v.dragonClock>0)v.dragonClock-=dt;
    if(!v.seaDragon&&v.dragonClock<=0){const a=v.heading+(rnd()-.5)*1.3,r=1050+rnd()*300;v.seaDragon={x:v.x+Math.sin(a)*r,z:v.z+Math.cos(a)*r,hd:a+(rnd()<.5?1:-1)*Math.PI/2+(rnd()-.5)*.4,phase:rnd()*TAU,age:0,life:36+rnd()*14,a:0};v.dragonClock=36+rnd()*26;}
    const d=v.seaDragon;
    if(d){const dx=d.x-v.x,dz=d.z-v.z,dist=hypot(dx,dz),away=Math.atan2(dx,dz);d.age+=dt;d.life-=dt;d.phase+=dt*1.7;
      let want=d.hd;if(dist<950)want=away+(Math.sin(d.age*.3)>0?.8:-.8);else if(dist>1500)want=away+Math.PI+(Math.sin(d.age*.3)>0?.7:-.7);
      d.hd=wrapA(d.hd+Math.max(-.5,Math.min(.5,wrapA(want-d.hd)))*dt*.7);const sp=36+Math.sin(d.phase*.25)*9;d.x+=Math.sin(d.hd)*sp*dt;d.z+=Math.cos(d.hd)*sp*dt;
      if(dist>2700)d.life=Math.min(d.life,4);d.a=Math.max(0,Math.min(1,d.age/5,d.life/5));if(d.life<=0)v.seaDragon=null;}
    // Far-off sightings: 3 creatures that drift, surface and dive; they are re-seeded far from the ship out of sight.
    if(!v.far.length)for(let n=0;n<3;n++){const f=spawnFar();f.a=1;v.far.push(f);}
    for(const f of v.far){const dist=hypot(f.x-v.x,f.z-v.z);f.cyc+=dt*f.rate;f.ph+=dt*1.1;f.x+=Math.sin(f.hd)*f.sp*dt;f.z+=Math.cos(f.hd)*f.sp*dt;
      if(dist>3900||dist<1500)f.dying=true;if(f.dying){f.a-=dt*.5;if(f.a<=0)spawnFar(f);}else f.a=Math.min(1,f.a+dt*.4);}
    // Flying fish leap only under cloud, rain or storm.
    const wet=Math.max(WX.k||0,0);v.fishT-=dt;
    if(wet>.12&&v.fishT<=0&&(cockpit||v.deck)){v.fishT=(1.1+rnd()*2.6)/(.5+wet);const n=3+((rnd()*4)|0),dir=rnd()<.5?-1:1,bx=W*(.12+rnd()*.76),wy=H*(.5+rnd()*.14),hv=130+rnd()*70;
      for(let k=0;k<n;k++)v.fish.push({x:bx+k*13*dir,y:wy+rnd()*6,wy:wy+rnd()*6,vx:dir*(70+rnd()*50),vy:-(hv+rnd()*40),t:-k*.07,s:.8+rnd()*.5,sp:false});}
    for(const f of v.fish){f.t+=dt;if(f.t<0)continue;f.x+=f.vx*dt;f.vy+=520*dt;f.y+=f.vy*dt;if(f.y>=f.wy&&f.vy>0&&!f.sp){f.sp=true;f.t=0;}if(f.sp&&f.t>.9)f.dead=true;}
    v.fish=v.fish.filter(f=>!f.dead);if(wet<=.12&&!v.fish.length)v.fishT=Math.max(v.fishT,1);
  }

  // Serpentine swimmer: travelling-wave body that rises in arches above the waterline and dips back under.
  function drawSerpent(x,y,s,o){
    const N=34,len=o.len*s,face=o.face,amp=o.amp*s,pts=[];
    for(let i=0;i<=N;i++){const t=i/N,w=Math.sin(t*o.humps*TAU+o.phase),env=.4+.6*t,hh=Math.max(0,w)*amp*env*o.up;pts.push({x:x+(t-.5)*len*face*o.xs,y:y-hh,h:hh,t,w});}
    if(o.head){const hp=pts[N],lift=(.55+.45*Math.sin(o.phase*.45))*amp*1.05*o.up;hp.h=Math.max(hp.h,lift);hp.y=y-hp.h;const q=pts[N-1];q.h=Math.max(q.h,lift*.75);q.y=y-q.h;const r=pts[N-2];r.h=Math.max(r.h,lift*.45);r.y=y-r.h;}
    c.save();c.lineCap='round';c.lineJoin='round';
    c.globalAlpha=o.alpha;
    for(let i=1;i<=N;i++){const a=pts[i-1],b=pts[i];if(a.h<1&&b.h<1)continue;const t=b.t,wd=(5+17*Math.pow(t,.75))*s*o.th;
      c.strokeStyle=o.dark;c.lineWidth=wd;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
      c.strokeStyle=o.light;c.lineWidth=wd*.42;c.beginPath();c.moveTo(a.x,a.y-wd*.18);c.lineTo(b.x,b.y-wd*.18);c.stroke();
      if(i%2===0&&b.h>3*s&&o.fins){const fh=(5+9*t)*s*o.th;poly(o.fin,b.x-3*s,b.y-wd*.45,b.x-face*7*s,b.y-wd*.45-fh,b.x+face*3*s,b.y-wd*.45);}}
    // rings where the body breaks the surface, with a little spray
    for(let i=1;i<=N;i++){const a=pts[i-1],b=pts[i];if((a.h<1)!==(b.h<1)){const px=(a.x+b.x)/2,k=(elapsed*.9+i*.37)%1;c.strokeStyle=`rgba(225,255,250,${(1-k)*.55*o.alpha})`;c.lineWidth=1.2;c.beginPath();c.ellipse(px,y,(7+k*16)*s*o.th,(1.6+k*3.2)*s*o.th,0,0,TAU);c.stroke();
      for(let m=0;m<3;m++){const q=(elapsed*1.3+m*.33+i)%1;circle(px+face*(m-1)*5*s,y-q*13*s,1.1*s,`rgba(230,255,250,${(1-q)*.6*o.alpha})`);}}}
    if(o.head){const hp=pts[N],f=face,hs=s*o.th,hx=hp.x,hy=hp.y;
      poly(o.dark,hx-f*12*hs,hy+6*hs,hx-f*8*hs,hy-9*hs,hx+f*10*hs,hy-9*hs,hx+f*28*hs,hy-2*hs,hx+f*26*hs,hy+5*hs,hx+f*6*hs,hy+9*hs);
      poly(o.light,hx+f*4*hs,hy+3*hs,hx+f*26*hs,hy+3*hs,hx+f*18*hs,hy+9*hs,hx+f*4*hs,hy+9*hs);
      poly(o.fin,hx-f*6*hs,hy-8*hs,hx-f*17*hs,hy-24*hs,hx-f*1*hs,hy-10*hs);poly(o.fin,hx+f*1*hs,hy-9*hs,hx-f*5*hs,hy-28*hs,hx+f*8*hs,hy-10*hs);
      circle(hx+f*9*hs,hy-3*hs,2.4*hs,o.eye);circle(hx+f*9*hs,hy-3*hs,.9*hs,'#082320');
      if(o.glow)glow(hx+f*9*hs,hy-3*hs,16*hs,o.eye.length===7?o.eye:'#ffe889');
      for(let m=0;m<3;m++){const q=(elapsed*.6+m*.33)%1;circle(hx+f*(26+q*7)*hs,hy-1*hs-q*8*hs,(1+q)*hs,`rgba(225,255,250,${(1-q)*.45*o.alpha})`);}}
    c.restore();
  }
  function drawSeaDragon(hz){
    const d=v.seaDragon;if(!d)return;
    const dx=d.x-v.x,dz=d.z-v.z,dist=hypot(dx,dz),bearing=wrapA(Math.atan2(dx,dz)-v.heading);
    if(Math.abs(bearing)>1.35||dist>2600||d.a<=.01)return;
    const x=W/2+Math.tan(bearing)*W*.66,y=hz+Math.min(H*.17,(dist/2600)*H*.17)+10,s=Math.max(.3,Math.min(1.05,820/Math.max(380,dist))),rel=wrapA(d.hd-v.heading),face=Math.sin(rel)>=0?1:-1,xs=.45+.55*Math.abs(Math.sin(rel));
    c.save();c.beginPath();c.rect(0,hz,W,H-hz);c.clip();
    c.globalAlpha=d.a*.5;glow(x,y,110*s,'#7effd4');oval(x,y+6*s,130*s*xs,9*s,'#c7fff833');c.globalAlpha=1;
    // wake: two diverging foam lines behind the swimmer
    for(let n=0;n<2;n++){const sg=n?1:-1;c.strokeStyle=`rgba(220,255,248,${.28*d.a})`;c.lineWidth=1.3;c.beginPath();c.moveTo(x-face*60*s*xs,y+2*s);c.lineTo(x-face*(60+150)*s*xs,y+2*s+sg*(6+n*3)*s);c.stroke();}
    drawSerpent(x,y,s,{len:340,amp:52,humps:1.35,phase:d.phase,face,xs,head:true,up:1,th:1,alpha:d.a,dark:'#14574f',light:'#68c7a4',fin:'#2c8a73',eye:'#ffe889',glow:true,fins:true});
    c.restore();
  }
  function drawFarLife(hz,day){
    for(const f of v.far){const dx=f.x-v.x,dz=f.z-v.z,dist=hypot(dx,dz),bearing=wrapA(Math.atan2(dx,dz)-v.heading);if(Math.abs(bearing)>1.3||dist>4000||f.a<=.01)continue;
      const x=W/2+Math.tan(bearing)*W*.66,s=Math.max(.35,Math.min(.8,1500/dist)),y=hz+4+Math.min(H*.08,(dist/4000)*H*.08),up=Math.max(0,Math.min(1,Math.sin(f.cyc)*1.7));if(up<.03)continue;
      const rel=wrapA(f.hd-v.heading),face=Math.sin(rel)>=0?1:-1,al=f.a*.62*(day>.3?1:.8),col=day>.3?['#2b5568','#5b8fa3','#3a6f80','#d8f3ff']:['#14263a','#34546e','#22405a','#9fc4e8'];
      c.save();c.beginPath();c.rect(0,hz-60,W,70+H*.12);c.clip();
      if(f.kind===2){for(let k=0;k<3;k++){const fx=x+(k-1)*26*s*face,fh=(16+k%2*8)*s*up,fy=y+Math.sin(f.ph+k)*1.5;c.globalAlpha=al;poly(col[0],fx-9*s,fy,fx+face*3*s,fy-fh,fx+11*s,fy);}c.globalAlpha=al*.5;oval(x,y+1,48*s,2.5*s,'#e7ffff55');}
      else drawSerpent(x,y,s*.62,{len:f.kind?150:230,amp:f.kind?96:42,humps:f.kind?.62:1.1,phase:f.ph,face,xs:1,head:true,up,th:1,alpha:al,dark:col[0],light:col[1],fin:col[2],eye:'#ffe889',glow:false,fins:!f.kind});
      c.restore();}
  }
  // Far, misty rock massifs: only their upper halves rise above the haze.
  const MYST=[{x:-3700,z:2400,w:560,h:310,seed:3},{x:3600,z:3300,w:480,h:360,seed:7},{x:-600,z:6600,w:620,h:330,seed:11},{x:2900,z:-2600,w:520,h:290,seed:5}];
  function drawMystMountains(hz,day){
    for(const m of MYST){const dx=m.x-v.x,dz=m.z-v.z,dist=hypot(dx,dz),bearing=wrapA(Math.atan2(dx,dz)-v.heading);if(Math.abs(bearing)>1.25||dist>8000)continue;
      const x=W/2+Math.tan(bearing)*W*.72,sc=Math.min(1.1,2600/Math.max(1500,dist)),mw=m.w*sc*.42,mh=m.h*sc*.42,base=hz+3,fade=Math.min(1,(8000-dist)/2500);
      c.save();c.globalAlpha=.8*fade;const pk=[];for(let i=0;i<=9;i++){const t=i/9,env=Math.sin(t*Math.PI),j=(((i*7919+m.seed*104729)%100)/100);pk.push([x-mw+t*2*mw,base-mh*env*(.45+.55*j)*(i%2?1:.82)]);}
      c.beginPath();c.moveTo(x-mw,base);for(const q of pk)c.lineTo(q[0],q[1]);c.lineTo(x+mw,base);c.closePath();c.fillStyle=day>.3?'#41546d':'#18243a';c.fill();
      c.beginPath();c.moveTo(x-mw*.2,base);for(const q of pk.slice(3,7))c.lineTo(q[0],q[1]);c.lineTo(x+mw*.2,base);c.closePath();c.fillStyle=day>.3?'#52698288':'#2a3b5a88';c.fill();
      const hz2=c.createLinearGradient(0,base-mh*.75,0,base+2);hz2.addColorStop(0,day>.3?'rgba(209,175,156,0)':'rgba(86,70,102,0)');hz2.addColorStop(.7,day>.3?'rgba(209,175,156,.72)':'rgba(86,70,102,.72)');hz2.addColorStop(1,day>.3?'rgba(209,175,156,.95)':'rgba(86,70,102,.95)');c.save();c.beginPath();c.moveTo(x-mw,base);for(const q of pk)c.lineTo(q[0],q[1]);c.lineTo(x+mw,base);c.closePath();c.clip();c.fillStyle=hz2;c.fillRect(x-mw*1.05,base-mh*1.1,mw*2.1,mh*1.1+3);c.restore();
      const top=pk.reduce((a,q)=>q[1]<a[1]?q:a,pk[0]);c.globalAlpha=(.35+.35*Math.sin(elapsed*1.3+m.seed))*fade;glow(top[0],top[1]+4,16*sc+6,day>.3?'#d9c6ff':'#b99cff');
      c.restore();}
  }
  function drawFlyingFish(hz){
    for(const f of v.fish){if(f.t<0)continue;
      if(f.sp){const k=f.t/.9;c.strokeStyle=`rgba(230,255,255,${(1-k)*.7})`;c.lineWidth=1.2;c.beginPath();c.ellipse(f.x,f.wy,4+k*16,1.2+k*3.5,0,0,TAU);c.stroke();continue;}
      if(f.y>f.wy)continue;const ang=Math.atan2(f.vy,f.vx),flap=Math.sin(elapsed*40+f.x)*.35;
      c.save();c.translate(f.x,f.y);c.rotate(ang);c.scale(f.s,f.s);
      poly('#9fd2e6cc',-3,0,-1,-9-flap*6,6,-1);poly('#9fd2e6cc',-3,0,-1,9+flap*6,6,1);
      c.fillStyle='#dff6fb';c.beginPath();c.ellipse(0,0,8,2.3,0,0,TAU);c.fill();c.fillStyle='#4f86a3';c.beginPath();c.ellipse(0,-.8,7,1.2,0,0,TAU);c.fill();
      poly('#6fa6bf',-7,0,-12,-3.5,-11,0,-12,3.5);circle(5.5,-.6,.8,'#10202c');c.restore();}
  }
  function drawSeaStorm(hz){
    const storm=seaStorm();if(storm<.025&&!v.seaStrike)return;
    c.save();c.beginPath();c.rect(0,hz,W,H-hz);c.clip();
    // Rain is clipped to the exposed water/window, leaving the ship's interior legible.
    const rainCount=Math.floor(storm*82);
    c.lineWidth=1;c.strokeStyle=`rgba(213,235,250,${.18+storm*.28})`;c.beginPath();
    for(let n=0;n<rainCount;n++){const x=(n*137+elapsed*510)%(W+50)-25,y=hz+((n*79+elapsed*680)%(H-hz+30));c.moveTo(x,y);c.lineTo(x-5,y+14+storm*9);}c.stroke();
    // Breaking whitecaps and wind-driven bands intensify with the storm.
    for(let n=0;n<Math.floor(7+storm*28);n++){const ph=(elapsed*(.23+storm*.32)+n*.137)%1,x=(n*173+Math.sin(elapsed*1.7+n)*42+W*ph)%W,y=hz+18+((n*67+elapsed*(28+storm*48))%(H-hz-20));const a=(.2+storm*.46)*(0.35+.65*Math.sin(ph*Math.PI));stroke(`rgba(228,250,255,${a})`,.7+storm*1.1,x-7-storm*7,y,x+6+storm*11,y-1-Math.sin(elapsed*4+n)*2);}
    if(v.seaStrike){const hit=v.seaStrike,age=hit.age,x=hit.x,y=hz+H*.2;
      if(age<.72){c.globalAlpha=Math.max(0,1-age/.72);c.strokeStyle='#f5fbff';c.lineWidth=4;c.beginPath();c.moveTo(x-15,0);let px=x;for(let n=1;n<=9;n++){px+=(Math.sin(n*26+Math.floor(age*12))*23);c.lineTo(px,y*n/9);}c.stroke();c.strokeStyle='#a9d6ff';c.lineWidth=11;c.globalAlpha*=.25;c.stroke();
        const p=age/.72;oval(x,y+10,16+p*95,4+p*16,'rgba(218,248,255,.55)');for(let n=0;n<9;n++){const q=(age*2+n/9)%1;circle(x+Math.sin(n*9+age*5)*(18+q*55),y-7-q*55,1+q*2,`rgba(210,244,255,${1-q})`);}}
    }
    c.restore();
  }
  // ================= Scenic layer: full day cycle, richer sky/sea, detailed islands and Sea Cliff =================
  const K4=[[[7,12,34],[34,44,82]],[[77,93,159],[252,166,133]],[[76,157,213],[206,237,245]],[[72,50,112],[246,131,103]]];
  function pal(){const cl=((clock%1)+1)%1,ph=cl*4,i=Math.floor(ph)%4,k=ph-Math.floor(ph),a=K4[i],b=K4[(i+1)%4];
    return {top:mix(a[0],b[0],k),hor:mix(a[1],b[1],k),day:(1-Math.cos(cl*TAU))/2,warm:Math.pow(Math.max(0,Math.cos(4*Math.PI*(cl-.25))),1.4),cl};}
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const tone=(h,fog,P)=>{const lit=.3+.7*Math.min(1,P.day*1.15+P.warm*.25);return rgb(mix(hx(h).map(q=>q*lit),P.hor,Math.min(.88,fog)));};
  const TIMES=[['Midnight',.0],['Before dawn',.19],['Sunrise',.26],['Morning',.36],['Noon',.5],['Afternoon',.6],['Golden hour',.69],['Sunset',.76],['Dusk',.84],['Night',.92]];
  v.timeName='';v.timeFlash=0;
  function cycleTime(){const cl=((clock%1)+1)%1;let n=TIMES.find(t=>t[1]>cl+.012)||TIMES[0];clock=n[1];v.timeName=n[0];v.timeFlash=1;showToast(n[0],1.6);}
  addEventListener('keydown',e=>{if(e.code!=='KeyT')return;if(!(v.land||(active()&&(cockpit||v.deck))))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!v.mooring)cycleTime();},true);
  function paintSky(hz,P){
    const g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,rgb(P.top));g.addColorStop(1,rgb(P.hor));c.fillStyle=g;c.fillRect(0,0,W,hz);
    const sa=Math.max(0,Math.min(1,(.8-P.day)*1.6));
    if(sa>.02){c.globalAlpha=sa;for(let n=0;n<80;n++){const q=.5+.5*Math.sin(elapsed*1.7+n);circle(((n*137.5)%100)/100*W,((n*61.7)%100)/100*hz*.88,.55+(n%3)*.35*q,'#fff');}c.globalAlpha=1;}
    P.bodies=[];
    for(const [ph,isSun] of [[P.cl-.25,1],[P.cl+.25,0]]){const ang=(((ph%1)+1)%1)*TAU,sn=Math.sin(ang);if(sn<=-.04)continue;const x=W*.5-Math.cos(ang)*W*.43,y=hz-Math.max(sn,-.04)*hz*.8;P.bodies.push({x,y,sn,isSun});
      if(isSun){const low=sn<.4,col=low?'#ffae62':'#fff0b0';glow(x,y,H*(.26+(low?.1:0)),col);glow(x,y,H*.1,'#fff6d0');circle(x,y,H*.04,low?'#ffc888':'#fff6d2');}
      else{glow(x,y,H*.16,'#bcd0ff');circle(x,y,H*.03,'#eef2ff');circle(x-H*.008,y-H*.005,H*.006,'#c9d2ea');circle(x+H*.01,y+H*.008,H*.004,'#c9d2ea');}}
    if(P.warm>.05){const wg=c.createLinearGradient(0,hz-H*.22,0,hz);wg.addColorStop(0,'rgba(255,150,100,0)');wg.addColorStop(1,`rgba(255,160,100,${P.warm*.4})`);c.fillStyle=wg;c.fillRect(0,hz-H*.22,W,H*.22);}
    // soft drifting clouds, lit from the sun's side
    const br=.28+.72*P.day,cc=mix([255*br,255*br,255*br],[255,160,120],P.warm*.7),ca=.14+.3*P.day+P.warm*.1;
    for(let n=0;n<9;n++){const cx=((n*211+elapsed*(2.5+n%3*1.2))%(W+320))-160,cy=hz*(.14+((n*37)%55)/100),sz=34+(n%4)*16;c.fillStyle=rgba(cc,ca);
      for(let m=0;m<5;m++){c.beginPath();c.ellipse(cx+(m-2)*sz*.55,cy+Math.sin(m*1.7+n)*sz*.12,sz*(.6+(m%3)*.14),sz*.26,0,0,TAU);c.fill();}
      c.fillStyle=rgba(mix(cc,P.top,.5),ca*.6);c.beginPath();c.ellipse(cx,cy+sz*.18,sz*1.25,sz*.14,0,0,TAU);c.fill();}
  }
  function paintWater(hz,P){
    const d=Math.min(1,P.day*1.1),top=mix(mix([14,30,52],[96,160,172],d),P.hor,.4),mid=mix([10,26,48],[40,118,136],d),bot=mix([4,12,26],[9,34,58],d);
    const g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,rgb(top));g.addColorStop(.38,rgb(mid));g.addColorStop(1,rgb(bot));c.fillStyle=g;c.fillRect(0,hz,W,H-hz);
    // glitter path under the sun or moon
    for(const b of P.bodies||[]){const a=b.isSun?Math.min(1,b.sn*3)*(.4+.6*P.day):Math.min(1,b.sn*3)*.45*(1-P.day);if(a<=.03)continue;
      for(let n=0;n<70;n++){const q=Math.pow(n/70,1.5),yy=hz+3+q*(H-hz),sp=6+q*W*.12,xx=b.x+Math.sin(n*12.9+elapsed*(.8+n*.012))*sp*.7,l=3+q*18;c.globalAlpha=a*(.25+.75*Math.abs(Math.sin(elapsed*2.3+n*1.7)))*(1-q*.4);stroke(b.isSun?'#fff0bf':'#e6eeff',1+q*1.4,xx-l/2,yy,xx+l/2,yy);}c.globalAlpha=1;}
  }
  function tintScene(P){const n=Math.max(0,1-P.day*1.25);if(n>.02){c.fillStyle=`rgba(6,12,36,${n*.3})`;c.fillRect(0,0,W,H);}if(P.warm>.05){c.fillStyle=`rgba(255,130,70,${P.warm*.09})`;c.fillRect(0,0,W,H);}}
  const reflect=(base,fn)=>{fn();c.save();c.beginPath();c.rect(0,base+1,W,H);c.clip();c.globalAlpha=.15;c.translate(0,base*1.4);c.scale(1,-.4);fn();c.restore();};
  const jit=(n,sd)=>(((n*7919+sd*104729)%1000)/1000);

  // A far island seen across the water: layered ridges, strata, flora, beach foam, kind-specific landmarks and reflection.
  function drawIsle(i,x,base,w,h,dist,P){
    const sd=ISLES.indexOf(i)+1,fog=Math.min(.7,.1+dist/6500),T=(hh,f=0)=>tone(hh,fog+f,P),N=15,kind=i.kind;
    const env=t=>kind==='ember'?Math.max(0,1-Math.abs(t-.5)*2.1)**.8:kind==='moon'?Math.min(1,Math.min(t,1-t)*3.4)*.72+.1:kind==='mist'?(.35+.5*Math.abs(Math.sin(t*Math.PI*2.1)))*Math.sin(t*Math.PI)**.6:(.3+.7*jit(Math.floor(t*14),sd))*Math.sin(t*Math.PI)**.5;
    const prof=(sc,off)=>{const a=[];for(let k=0;k<=N;k++){const t=k/N,hh=h*env(t)*sc*(.78+.44*jit(k+off,sd));a.push([x-w*.72+t*w*1.44,base-hh]);}return a;};
    const draw=()=>{
      const back=prof(.78,7);c.beginPath();c.moveTo(x-w*.8,base);for(const q of back)c.lineTo(q[0]-w*.06,q[1]-h*.04);c.lineTo(x+w*.8,base);c.closePath();c.fillStyle=T(i.rock,.22);c.fill();
      const m=prof(1,1);const path=()=>{c.beginPath();c.moveTo(x-w*.74,base);for(const q of m)c.lineTo(q[0],q[1]);c.lineTo(x+w*.74,base);c.closePath();};
      path();c.fillStyle=T(i.rock);c.fill();
      c.save();path();c.clip();
      // sunlit face on the right of each mass, strata and a vegetated crown
      const lit=c.createLinearGradient(x-w*.7,0,x+w*.7,0);lit.addColorStop(0,'rgba(0,0,0,.28)');lit.addColorStop(.55,'rgba(0,0,0,0)');lit.addColorStop(1,`rgba(255,235,190,${.08+.22*P.day})`);c.fillStyle=lit;c.fillRect(x-w,base-h*1.6,w*2,h*1.7);
      for(let k=1;k<5;k++){const yy=base-h*k*.17;c.globalAlpha=.25;stroke(T(i.rock,-.15),1,x-w,yy+Math.sin(k)*2,x+w,yy-Math.sin(k*2)*3);}c.globalAlpha=1;
      c.beginPath();c.moveTo(x-w,base-h*1.6);for(const q of m)c.lineTo(q[0],q[1]+h*.06);c.lineTo(x+w,base-h*1.6);c.closePath();c.fillStyle=T(i.land,-.05);c.fill();
      for(let k=1;k<N;k++){const q=m[k];stroke(T(i.land,-.1),1.4,q[0],q[1]+h*.05,q[0]-1,q[1]+h*.19+jit(k,sd)*h*.12);}
      c.restore();
      // foliage tufts along the ridge, pale beach, surf
      for(let k=0;k<N*2;k++){const t=k/(N*2),q=m[Math.min(N,Math.round(t*N))],tx=x-w*.72+t*w*1.44;if(kind==='ember'&&Math.abs(t-.5)<.18)continue;
        if(kind==='thorn')stroke('#1f1a22',Math.max(1,w*.012),tx,q[1]+3,tx+(k%2?3:-3),q[1]-h*(.12+jit(k,sd)*.18));
        else circle(tx,q[1]+1,Math.max(1.5,w*.014)*(.7+jit(k,sd)),T(i.flora,k%3?0:.06));}
      poly(T('#d8c79c',.05),x-w*.78,base,x-w*.6,base-3,x-w*.2,base-1.5,x+w*.3,base-3,x+w*.78,base);
      for(let k=0;k<7;k++){const q=(elapsed*.25+k/7)%1;c.globalAlpha=(1-q)*.7;stroke('#f0ffff',1,x-w*.8+q*w*.2+k*w*.22,base+1,x-w*.65+q*w*.2+k*w*.22,base+1);}c.globalAlpha=1;
      // kind-specific features
      if(kind==='ember'){const top=m[Math.round(N/2)];glow(top[0],top[1]+4,w*.22,'#ff8a3c');stroke('#ff9a4c',Math.max(1.2,w*.01),top[0],top[1]+3,top[0]-w*.05,top[1]+h*.3,top[0]-w*.03,top[1]+h*.55);stroke('#ff7a3a',1.2,top[0]+2,top[1]+3,top[0]+w*.06,top[1]+h*.35);
        for(let k=0;k<5;k++){const q=(elapsed*.07+k*.2)%1;c.globalAlpha=(1-q)*.5;oval(top[0]+q*w*.25+Math.sin(k)*4,top[1]-q*h*.9,w*(.04+q*.08),w*(.025+q*.04),rgb(mix([90,80,86],P.hor,.4)));}c.globalAlpha=1;}
      if(kind==='moon'){const top=m[Math.round(N/2)];for(let k=-2;k<=2;k++){const cx=top[0]+k*w*.07;box(cx-1.5,top[1]-h*.18,3,h*.18,T('#cfd9ee'));}box(top[0]-w*.17,top[1]-h*.2,w*.34,2.5,T('#cfd9ee'));glow(top[0],top[1]-h*.1,w*.22,'#c0d6ff');}
      if(kind==='mist'){for(let k=0;k<4;k++){c.globalAlpha=.33;oval(x+(k-1.5)*w*.38+Math.sin(elapsed*.2+k)*9,base-h*(.12+k%2*.16),w*.34,h*.07,rgb(mix([230,240,244],P.hor,.4)));}c.globalAlpha=1;}
      if(P.day<.35&&kind!=='ember'){for(let k=0;k<3;k++)circle(x-w*.3+k*w*.3,base-h*(.2+k%2*.08),1.4,'#ffd98a');}
    };
    reflect(base,draw);
  }

  // Sea Cliff with its lighthouse: strata, grass crown, pines, cottage, jetty lantern and a sweeping beam at night.
  function drawCliff(x,base,s,dist,P){
    const w=70*s,h=70*s,fog=Math.min(.5,dist/9000),T=(hh,f=0)=>tone(hh,fog+f,P),night=Math.max(0,1-P.day*1.4);
    const draw=()=>{
      const prof=[[-w,0],[-w*.92,.34],[-w*.74,.5],[-w*.5,.46],[-w*.3,.72],[-w*.05,.86],[w*.2,.84],[w*.45,.78],[w*.62,.52],[w*.82,.4],[w,0]];
      c.beginPath();c.moveTo(x-w,base);for(const q of prof)c.lineTo(x+q[0],base-q[1]*h);c.closePath();c.fillStyle=T('#4a4f57');c.fill();
      c.save();c.clip();
      const lit=c.createLinearGradient(x-w,0,x+w,0);lit.addColorStop(0,'rgba(0,0,0,.3)');lit.addColorStop(.6,'rgba(0,0,0,0)');lit.addColorStop(1,`rgba(255,230,180,${.06+.2*P.day})`);c.fillStyle=lit;c.fillRect(x-w,base-h*1.1,w*2,h*1.1);
      const cols=['#5a5b5e','#6d6962','#7d746a','#5d5a57'];for(let k=0;k<4;k++){c.fillStyle=T(cols[k]);c.fillRect(x-w,base-h*(.2+k*.2),w*2,h*.1);}
      for(let k=0;k<9;k++){c.globalAlpha=.35;stroke('#101216',1,x-w*.85+k*w*.2,base-h*.05,x-w*.85+k*w*.2+(k%2?3:-3)*s,base-h*(.4+jit(k,3)*.4));}c.globalAlpha=1;
      c.fillStyle=T('#587a47');c.beginPath();c.moveTo(x-w,base-h*.9);for(const q of prof)c.lineTo(x+q[0],base-q[1]*h+h*.1);c.lineTo(x+w,base-h*.9);c.fill();
      c.restore();
      for(const q of [[-.55,.5],[-.35,.62],[.5,.62],[.7,.44]]){const tx=x+q[0]*w,ty=base-q[1]*h;poly(T('#2f5a3a'),tx-3.5*s,ty+1,tx,ty-12*s,tx+3.5*s,ty+1);poly(T('#3b6d46'),tx-2.5*s,ty-5*s,tx,ty-15*s,tx+2.5*s,ty-5*s);}
      // lighthouse
      const lx=x+w*.05,ly=base-h*.86,tw=7*s,th=50*s;
      poly(T('#e9e3d0'),lx-tw,ly,lx-tw*.62,ly-th,lx+tw*.62,ly-th,lx+tw,ly);
      for(let k=0;k<3;k++){const y0=ly-th*(.1+k*.3),y1=y0-th*.14,f=k=>tw*(1-(ly-k)/th*.38);poly(T('#b4443d'),lx-f(y0),y0,lx-f(y1),y1,lx+f(y1),y1,lx+f(y0),y0);}
      box(lx-tw*.95,ly-th-2*s,tw*1.9,2.4*s,T('#2c2f36'));
      const lamp=night>.1||P.warm>.3;box(lx-tw*.55,ly-th-9*s,tw*1.1,7*s,lamp?'#ffe9a8':T('#bfe3ea'));poly(T('#a94842'),lx-tw*.8,ly-th-9*s,lx,ly-th-17*s,lx+tw*.8,ly-th-9*s);
      stroke(T('#2c2f36'),1,lx,ly-th-17*s,lx,ly-th-22*s);
      // keeper's cottage and landing lantern
      box(x-w*.52,base-h*.5-9*s,13*s,9*s,T('#b99f7e'));poly(T('#7a3a33'),x-w*.52-2*s,base-h*.5-9*s,x-w*.52+6.5*s,base-h*.5-16*s,x-w*.52+15*s,base-h*.5-9*s);if(night>.1)box(x-w*.52+4*s,base-h*.5-6*s,3*s,3*s,'#ffd98a');
      box(x+w*.72,base-2*s,w*.3,2*s,T('#6b4a2e'));if(night>.1)circle(x+w*.99,base-7*s,1.6*s,'#ffd98a');
      for(let k=0;k<8;k++){const q=(elapsed*.2+k/8)%1;c.globalAlpha=(1-q)*.75;oval(x+(k-3.5)*w*.27,base+1,w*(.07+q*.07),1.3,'#f2ffff');}c.globalAlpha=1;
    };
    reflect(base,draw);
    // light: halo always, rotating beam in dim light
    const lx=x+w*.05,ly=base-h*.86-th0(s);function th0(s){return 56*s;}
    const pulse=.75+.25*Math.sin(elapsed*2.1);glow(lx,ly,(16+night*26)*s*pulse,'#f9dc8b');
    if(night>.05||P.warm>.25){const ang=elapsed*.9,k=Math.cos(ang),len=Math.min(W*.8,260*s+120);c.save();c.globalAlpha=Math.min(.6,.18+night*.5)*Math.abs(k)**.5;const dir=k>0?1:-1,bm=c.createLinearGradient(lx,0,lx+dir*len,0);bm.addColorStop(0,'rgba(255,236,170,.85)');bm.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=bm;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+dir*len,ly-len*.05-4*s);c.lineTo(lx+dir*len,ly+len*.05+4*s);c.closePath();c.fill();c.restore();}
  }
  function paintSea(hz,day){
    const storm=seaStorm();hz+=Math.sin(elapsed*1.12+v.stormPhase)*storm*4.2;
    const P=pal();paintSky(hz,P);paintWater(hz,P);
    // Layered swell contours, glints and the ship's streaming foam wake.
    for(let band=0;band<7;band++){const base=hz+15+band*(H-hz)/8,amp=(2+band*1.15)*(1+storm*.8),speed=elapsed*(.62+band*.11)+v.wake*.18;
      c.beginPath();for(let x=-16;x<=W+16;x+=22){const y=base+Math.sin(x*.018+speed+band)*amp+Math.sin(x*.041-speed*.65)*amp*.34;x===-16?c.moveTo(x,y):c.lineTo(x,y);}c.strokeStyle=band%2===0?'rgba(179,232,237,.19)':'rgba(9,41,70,.18)';c.lineWidth=1+band*.11;c.stroke();
      for(let n=0;n<10;n++){const q=(elapsed*(.07+band*.008)+n*.113+band*.09)%1,x=q*W,y=base+Math.sin(x*.018+speed+band)*amp;c.globalAlpha=(.12+Math.sin(q*Math.PI)*.3)*(1-storm*.2);stroke(day>.3?'#e1fff1':'#cedbff',.6,x-3-band*.2,y,x+5+band*.5,y-.7);}}
    c.globalAlpha=1;
    for(let row=0;row<19;row++){const y=hz+10+row*(H-hz)/21,depth=(row+1)/20,spread=(18+row*6)*(1+ck.speed*.8),drift=(v.wake*23*(.2+depth)+row*79)%W,x=(W/2+drift+W/2)%W;stroke(day>.3?'#c1edf077':'#b5ceff66',.7+depth,x-spread/2,y,x+spread/2,y+Math.sin(elapsed*2+row+v.stormPhase)*2);}
    if(ck.speed>.06){for(let side of [-1,1])for(let n=0;n<5;n++){const q=(elapsed*.12+n*.13)%1,x=W*.5+side*(24+q*W*.19),y=hz+(H-hz)*(.25+q*.5);oval(x,y,4+q*16,1+q*4,`rgba(218,250,255,${(1-q)*.28})`);}}
    drawMystMountains(hz,day);
    // Islands projected from the actual voyage coordinates and current heading.
    for(const i of ISLES){const dx=i.x-v.x,dz=i.z-v.z,dist=hypot(dx,dz),bearing=wrapA(Math.atan2(dx,dz)-v.heading);if(Math.abs(bearing)>1.15||dz< -300)continue;
      const x=W/2+Math.tan(bearing)*W*.72,scale=Math.max(.14,Math.min(2.1,980/Math.max(350,dist))),w=Math.min(W*.95,(150+i.r*.4)*scale),h=Math.min(H*.34,(70+i.r*.2)*scale),base=hz+Math.min(H*.14,(380/Math.max(400,dist))*H*.18);
      drawIsle(i,x,base,w,h,dist,P);
      if(dist<1100){c.fillStyle='#fff2d7';c.font=`700 ${Math.max(10,Math.min(14,13*scale))}px Georgia`;c.textAlign='center';c.fillText(i.name,x,base-h-9);}
    }
    // Sea Cliff: a tall lit headland with a beacon beam, visible from every heading and course.
    {const dx=-v.x,dz=-v.z,dist=hypot(dx,dz),bearing=wrapA(Math.atan2(dx,dz)-v.heading),pulse=.75+.25*Math.sin(elapsed*2.1);
      if(dist>60&&Math.abs(bearing)<1.2){const x=W/2+Math.tan(bearing)*W*.72,s=Math.max(.55,Math.min(2.6,2100/Math.max(520,dist))),y=hz+Math.min(H*.12,(440/Math.max(400,dist))*H*.2)+2,w=62*s,h=82*s;
        c.save();c.globalAlpha=Math.min(.55,.18+60/Math.max(60,dist)*3)*pulse;const bm=c.createLinearGradient(0,y-h*1.2,0,0);bm.addColorStop(0,'rgba(255,226,150,.8)');bm.addColorStop(1,'rgba(255,226,150,0)');c.fillStyle=bm;c.fillRect(x-4*s,0,8*s,y-h*1.1);c.restore();
        drawCliff(x,y,s*1.05,dist,P);
        c.fillStyle='#fff1c6';c.font=`700 ${Math.max(11,Math.min(15,12*s))}px Georgia`;c.textAlign='center';c.fillText('SEA CLIFF · HOME',x,y-h*1.68);}
    }
    SeaBeast.draw(v,hz);
    drawFarLife(hz,day);
    drawSeaDragon(hz);
    drawFlyingFish(hz);
    tintScene(P);
    if(WX.k>.02||WX.flash>.02)drawWeather();
  }
  function homeChip(){const dx=-v.x,dz=-v.z,dist=hypot(dx,dz),bearing=wrapA(Math.atan2(dx,dz)-v.heading);
      // compass chip and edge arrow: you always know where home lies
      const home=Math.round(dist),offs=Math.abs(bearing)>=1.0,dirR=bearing>0;
      c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.font='700 11px system-ui';c.textAlign='center';
      const label=`SEA CLIFF ${offs?(dirR?'▶':'◀'):'▲'} ${home>=1000?(home/1000).toFixed(1)+'k':home} leagues`;const tw=c.measureText(label).width+22;
      c.fillStyle='rgba(10,24,38,.72)';c.beginPath();c.roundRect(SW/2-tw/2,8,tw,22,11);c.fill();c.fillStyle=dist<145?'#a9f0c0':'#ffe7a5';c.fillText(label,SW/2,23);
      if(offs){const ax=dirR?SW-26:26,ay=SH*.57;c.fillStyle='rgba(255,226,150,.92)';c.beginPath();c.moveTo(ax+(dirR?12:-12),ay);c.lineTo(ax-(dirR?8:-8),ay-12);c.lineTo(ax-(dirR?8:-8),ay+12);c.closePath();c.fill();c.fillStyle='#fff1c6';c.font='700 9px system-ui';c.fillText('HOME',ax,ay+26);}
      c.restore();
  }
  function voyageView(){
    if(cockpit){const day=(1-Math.cos(clock*TAU))/2,h=H*.405;paintSea(h,day);
      // Keep the original oak-and-brass cockpit language around the live navigation view.
      const wx=W*.085,wy=H*.06,ww=W*.83,wh=H*.63;
      c.fillStyle='rgba(113,185,202,.08)';box(wx,wy,ww,wh,'rgba(113,185,202,.08)');
      c.strokeStyle='#3a2115';c.lineWidth=11;c.strokeRect(wx,wy,ww,wh);c.strokeStyle='#d8ad5c';c.lineWidth=2.5;c.strokeRect(wx+5,wy+5,ww-10,wh-10);
      for(const px of [wx+ww*.33,wx+ww*.67]){stroke('#422719',9,px,wy+4,px,wy+wh-3);stroke('#d1a255',2,px-2,wy+6,px-2,wy+wh-5);}
      stroke('#422719',8,wx+3,wy+wh*.67,wx+ww-3,wy+wh*.67);stroke('#d1a255',2,wx+5,wy+wh*.67-2,wx+ww-5,wy+wh*.67-2);
      const wood=c.createLinearGradient(0,0,W,H);wood.addColorStop(0,'#3c2114');wood.addColorStop(.45,'#88542d');wood.addColorStop(1,'#4b2a19');
      poly(wood,0,0,W*.085,0,W*.105,H,W*.045,H,W*.02,H*.68);poly(wood,W,0,W*.915,0,W*.895,H,W*.955,H,W*.98,H*.68);poly(wood,0,0,W,0,W*.965,H*.065,W*.035,H*.065);
      poly('#452719',0,H*.78,W*.1,H*.7,W*.25,H*.75,W*.38,H*.83,W*.62,H*.83,W*.75,H*.75,W*.9,H*.7,W,H*.78,W,H,0,H);
      const deck=c.createLinearGradient(0,H*.78,0,H);deck.addColorStop(0,'#9a6335');deck.addColorStop(.22,'#754523');deck.addColorStop(1,'#3b2116');poly(deck,0,H*.79,W*.12,H*.72,W*.88,H*.72,W,H*.79,W,H,0,H);
      for(let n=0;n<9;n++)stroke('#c28b4c66',1,W*(.14+n*.045),H*.81,W*(.86-n*.045),H*(.81+n*.018));
    }
    else{const day=(1-Math.cos(clock*TAU))/2,hz=H*.43;paintSea(hz,day);
      // View from the rolling deck (artwork in shipart.js).
      const storm=seaStorm(),roll=Math.sin(elapsed*1.1+v.stormPhase)*(.012+storm*.03),bob=Math.sin(elapsed*1.25+v.stormPhase)*3+ck.speed*2+storm*Math.sin(v.stormPhase*1.6)*3;
      const tr=v.viewTransition,p=tr&&tr.kind==='deck'?Math.max(0,Math.min(1,(performance.now()-tr.start)/1000/tr.duration)):1;
      c.save();c.translate(W/2,H*.72+bob);c.rotate(roll);c.translate(-W/2,-H*.72);
      ShipArt.deck({bob,p,held:SeaBeast.st.held});c.restore();
    }
    const near=nearest(),shore=nearestShore(),speed=Math.round(ck.speed*100),name=shore?shore.name:near.name,dist=Math.max(0,Math.round((shore?shore.d-shore.r:near.d)));
    c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.fillStyle='#fff2d8';c.textAlign='center';c.font='700 12px system-ui';
    const title=cockpit?'OPEN SEA · UNDER WAY':'ON DECK · OPEN SEA';c.fillText(`${title}  ·  ${v.moored==='Sea Cliff'?'from Sea Cliff':`last mooring: ${v.moored}`}`,SW/2,compact()?112:82);
    c.font='600 11px system-ui';c.fillText(`${name} · ${dist} leagues ahead · sail ${ship.sailT>.5?'set':'furled'} · speed ${speed}%`,SW/2,compact()?129:101);
    c.fillText(SeaBeast.st.held?'HOLDING POSITION · watching · turn away to sail on':v.returnRoute?'RETURNING TO SEA CLIFF · automatic course':cockpit?(touch?'◀ ▶ steer · ▲ ▼ throttle · Use: step onto deck':'←/→ steer · ↑/↓ throttle · E: step onto deck'):(shore&&ck.speed<.16?'E: moor at this rocky shore · otherwise E: helm':nearBase()&&ck.speed<.16?'E: moor at Sea Cliff · otherwise E: helm':touch?'◀ ▶ steer · ▲ ▼ throttle · Use: helm':'←/→ steer · ↑/↓ throttle · E: helm'),SW/2,compact()?146:120);
    c.restore();
    if(shore&&ck.speed<.16){c.save();c.fillStyle='#ffe5a0';c.font='bold 12px system-ui';c.textAlign='center';c.fillText(`ROCKY SHORE · ${shore.name} · reduce throttle and press ${touch?'Use':'E'} to land`,W/2,H*.61);c.restore();}
    if(nearBase()&&ck.speed<.16){c.save();c.fillStyle='#ffe5a0';c.font='bold 12px system-ui';c.textAlign='center';c.fillText(`SEA CLIFF · reduce throttle and press ${touch?'Use':'E'} to return`,W/2,H*.65);c.restore();}
    if(cockpit){const r=Math.min(W*.065,H*.09);poly('#3d2418',W*.29,H*.88,W*.71,H*.88,W*.77,H,W*.23,H);poly('#9b6738',W*.32,H*.89,W*.68,H*.89,W*.72,H,W*.28,H);
      for(const [gx,label,val,col] of [[W*.405,'SPEED',ck.speed,'#67d7da'],[W*.595,'HEADING',((v.heading%TAU+TAU)%TAU)/TAU,'#efcb72']]){const gy=H*.92,gr=Math.min(27,H*.043);circle(gx,gy,gr+4,'#382318');circle(gx,gy,gr,'#d5b36d');circle(gx,gy,gr-4,'#243344');const a=Math.PI*1.2+val*Math.PI*1.6;stroke(col,2.5,gx,gy,gx+Math.cos(a)*(gr-10),gy+Math.sin(a)*(gr-10));circle(gx,gy,3,'#ffe7a1');c.fillStyle='#f5dfad';c.font='bold 9px system-ui';c.textAlign='center';c.fillText(label,gx,gy+gr+14);}
      const x=W*.5,y=H*.805;c.save();c.translate(x,y);c.rotate(ck.wheel*.55);circle(0,0,r+7,'#382317');circle(0,0,r,'#b77a3f');for(let n=0;n<8;n++){const a=n*Math.PI/4;stroke('#e3bb65',3,Math.cos(a)*5,Math.sin(a)*5,Math.cos(a)*(r+16),Math.sin(a)*(r+16));circle(Math.cos(a)*(r+16),Math.sin(a)*(r+16),3,'#dfb75f');}c.restore();
      const tx=W*.75,ty=H*.92;stroke('#4c2d1a',7,tx,ty+8,tx,ty-34);stroke('#d7ae58',3,tx,ty+8,tx,ty-34);stroke('#d7ae58',6,tx,ty-10-ck.speed*24,tx+17,ty-24-ck.speed*24);circle(tx+18,ty-25-ck.speed*24,7,'#b74a38');}
    const hz=cockpit?H*.405:H*.43;
    if(cockpit){c.save();c.beginPath();c.rect(W*.085,H*.06,W*.83,H*.63);c.clip();drawSeaStorm(hz);c.restore();}else drawSeaStorm(hz);
    homeChip();
  }

  function drawViewTransition(){
    const a=v.viewTransition;if(!a)return;const p=Math.min(1,a.t/a.duration),fade=Math.min(1,p*4,(1-p)*4);
    c.save();c.globalAlpha=fade*.82;const g=c.createRadialGradient(W/2,H*.56,2,W/2,H*.56,H*.55);g.addColorStop(0,'rgba(195,250,244,.25)');g.addColorStop(1,'rgba(195,250,244,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let n=0;n<18;n++){const x=(n*137+elapsed*38)%W,y=H*(.35+(n*53%40)/100)+Math.sin(elapsed*2+n)*8;circle(x,y,1+(n%3),`rgba(218,255,245,${.7*fade})`);}
    c.fillStyle='#f4f5e5';c.textAlign='center';c.font='600 11px system-ui';c.fillText(a.kind==='deck'?'THE OPEN SEA · WIND ON THE DECK':'BACK TO THE HELM · COURSE AND SAIL',W/2,H*.72);c.restore();
  }
  function drawMooring(){
    const m=v.mooring,p=Math.min(1,m.t/m.duration),ease=p*p*(3-2*p),shoreY=H*(.94-ease*.16);
    c.save();c.fillStyle=`rgba(5,18,31,${.08+ease*.24})`;c.fillRect(0,0,W,H);
    const target=m.base?'Sea Cliff':m.isle.name;c.fillStyle='#fff0c6';c.textAlign='center';c.font=`700 ${Math.max(14,Math.min(22,W*.027))}px Georgia`;c.fillText(`COMING ALONGSIDE ${target.toUpperCase()}`,W/2,H*.28);
    c.font='italic 12px Georgia';c.fillStyle='#d9f4ee';c.fillText('The swell eases as the bow finds shelter',W/2,H*.28+21);
    // Shoreline closes in, foam curls around dark rocks and a mooring line is paid out.
    if(!m.base){const isl=m.isle;poly(isl.rock,0,shoreY+18,W*.13,shoreY-12,W*.26,shoreY+3,W*.38,shoreY-21,W*.54,shoreY+8,W*.72,shoreY-5,W*.85,shoreY+5,W,shoreY-14,W,H,0,H);
      for(let n=0;n<9;n++){const q=(elapsed*.18+n/9)%1,x=q*W,y=shoreY+8+Math.sin(q*19+elapsed)*5;stroke('#e8ffffaa',1.2,x-20,y,x+19,y-2);}
      c.strokeStyle='#c89c58';c.lineWidth=2;c.beginPath();c.moveTo(W*.52,H*.78);c.quadraticCurveTo(W*.45,H*.53-ease*H*.13,W*.31,H*.52);c.stroke();
    }
    const vignette=c.createRadialGradient(W*.5,H*.48,H*.2,W*.5,H*.48,H*.77);vignette.addColorStop(.58,'#07111b00');vignette.addColorStop(1,'#07111b9c');c.fillStyle=vignette;c.fillRect(0,0,W,H);
    const barW=Math.min(250,W*.46),barY=H*.88;c.fillStyle='#fff4d533';c.beginPath();c.roundRect(W/2-barW/2,barY,barW,5,3);c.fill();c.fillStyle='#f6d88d';c.beginPath();c.roundRect(W/2-barW/2,barY,barW*p,5,3);c.fill();c.restore();
  }

  function islandView(){
    const i=v.land,sd=v.moorSide<0?-1:1,day=(1-Math.cos(clock*TAU))/2,hz=H*.43,lx=v.landX,seed=ISLES.indexOf(i)+1,sx=wx=>W/2+(wx-lx);
    const P=pal();c.fillStyle='#000';c.fillRect(0,0,W,H);paintSky(hz,P);paintWater(hz,P);
    const shore=hz+H*.135;
    for(let n=0;n<12;n++){const x=(n*W*.13+Math.sin(elapsed*.7+n)*19+W)%W,y=hz+H*(.035+(n%4)*.034);stroke(n%3===0?'#effff1a8':'#c9f7ee70',.8+(n%3)*.35,x-14,y,x+20,y+Math.sin(elapsed*1.3+n)*2);}
    // Distant black-rock coast and sea stacks (far parallax).
    for(let n=-2;n<8;n++){const x=((n*W*.19-lx*.24)%(W+W*.2)+W+W*.2)%(W+W*.2)-W*.1,w=W*(.1+(n%3)*.02),height=H*(.12+((n+10)%4)*.035);poly(i.rock,x-w,hz+8,x-w*.7,hz-height*.65,x-w*.22,hz-height,x+w*.12,hz-height*.52,x+w*.5,hz-height*.86,x+w,hz+10);poly('#323a47',x-w*.68,hz+8,x-w*.38,hz-height*.63,x-w*.2,hz-height*.37,x+w*.06,hz-height*.5,x+w*.4,hz+10);}
    const center=W/2-lx*.17; if(i.kind==='mist'){for(let n=0;n<5;n++){const x=center+(n-2)*W*.18,y=hz-35-(n%2)*24;poly('#9edbd177',x-50,y+14,x-16,y-30,x+16,y-4,x+49,y+14);oval(x,y+22,55,5,'#9ee8df66');}}
    if(i.kind==='thorn'){for(let n=0;n<7;n++){const x=center+(n-3)*W*.12;stroke('#2b252e',7,x,hz+18,x-8,hz-35-(n%3)*13,x+4,hz-60-(n%2)*17);stroke(i.accent,2,x-8,hz-35-(n%3)*13,x+4,hz-60-(n%2)*17);}}
    if(i.kind==='ember'){const x=center;poly('#382e36',x-90,hz+16,x-52,hz-65,x-22,hz-115,x+6,hz-77,x+37,hz-132,x+93,hz+16);glow(x+24,hz-83,65,'#ff9a4c');for(let n=0;n<9;n++)circle(x-50+(n*37)%100,hz-90+(n*17)%55,2+(n%3),'#ffb45a88');}
    if(i.kind==='moon'){const x=center;poly('#8ea9bb',x-55,hz+20,x-38,hz-65,x-13,hz-83,x+13,hz-62,x+52,hz+20);for(let n=-2;n<=2;n++){const xx=x+n*27;circle(xx,hz-8-(n===0?20:0),7,n===0?'#d7e6ff':'#9fc7d5');}glow(x,hz-40,65,'#c9dcff');}
    // Island turf behind a scalloped tide line.
    const g=c.createLinearGradient(0,shore,0,H);g.addColorStop(0,i.land);g.addColorStop(.46,i.land);g.addColorStop(1,'#1d332e');c.fillStyle=g;c.beginPath();c.moveTo(0,H);c.lineTo(0,shore+Math.sin(elapsed*1.1)*3);for(let x=0;x<=W;x+=24)c.lineTo(x,shore+Math.sin(x*.017+elapsed*1.5)*5+Math.sin(x*.039-elapsed)*2);c.lineTo(W,H);c.closePath();c.fill();
    c.strokeStyle=i.accent+'77';c.lineWidth=26;c.beginPath();c.moveTo(0,H*.79);c.quadraticCurveTo(W*.5,H*.55,W,H*.79);c.stroke();
    // World-anchored, lifeless scenery (scrolls 1:1 with the knight): shards, boulders, mineral pools, standing flora, ruins.
    const hs=(n,k)=>((n*7919+seed*104729+k*1543)%1000)/1000;
    for(let n=0;n<90;n++){const wx=-1320+n*29+hs(n,1)*24,x=sx(wx);if(x<-40||x>W+40)continue;const y=shore+16+hs(n,2)*(H-shore-26),kd=n%6;
      if(kd===0){poly(i.accent+'aa',x-5,y,x,y-16-(n%3)*4,x+6,y);poly('#ffffff55',x-1,y-9,x,y-15-(n%3)*4,x+1,y-8);}
      else if(kd===1){oval(x,y,15+(n%4)*5,3+(n%2)*2,i.accent+'44');}
      else if(kd===2||kd===3){oval(x,y,7+(n%4)*2,3+(n%3),i.rock);circle(x-2,y-2,1.5,i.accent+'88');}
      else {const hh=22+hs(n,3)*26;stroke('#4a3a2c',3,x,y,x+1,y-hh);if(i.kind==='thorn'){stroke('#2b252e',2,x,y-hh*.6,x+9,y-hh*.9);stroke(i.accent,1.5,x,y-hh*.5,x-8,y-hh*.85);}else{circle(x,y-hh,9+hs(n,4)*6,i.flora);circle(x-4,y-hh+3,6,i.flora+'cc');}}}
    for(const rw of [-sd*380,-sd*820]){const rx=sx(rw);if(rx<-90||rx>W+90)continue;for(let n=0;n<4;n++){box(rx+n*17,H*.62,7,70,i.rock);poly(i.accent,rx+n*17-5,H*.62,rx+n*17+3,H*.54,rx+n*17+12,H*.62);}}
    for(let n=0;n<24;n++){const x=((n*89-lx)%(W+40)+W+40)%(W+40)-20,y=shore+Math.sin(x*.017+elapsed*1.5)*5+4;oval(x,y,7+(n%5)*3,2+(n%3),`rgba(229,255,246,${.2+.22*Math.sin(elapsed+n)})`);}
    // The island ends in sea on both sides: a rocky far edge and the mooring cove with a wooden jetty.
    const cove=(edgeW,dir,rocky)=>{const ex=sx(edgeW),x0=dir>0?ex:0,x1=dir>0?W:ex;if(x1<=0||x0>=W)return;const l=Math.max(0,x0),r=Math.min(W,x1);
      c.save();c.beginPath();c.rect(l,shore-6,r-l,H-shore+6);c.clip();const sg=c.createLinearGradient(0,shore,0,H);sg.addColorStop(0,'#58b0b4');sg.addColorStop(.4,'#2c7487');sg.addColorStop(1,'#0c2d49');c.fillStyle=sg;c.fillRect(l,shore-6,r-l,H-shore+6);
      for(let n=0;n<14;n++){const yy=shore+10+n*(H-shore)/14,xx=l+((n*61+elapsed*(10+n))%Math.max(30,r-l));stroke('#dffcff66',1,xx-12,yy,xx+12,yy+Math.sin(elapsed*2+n)*1.5);}c.restore();
      if(ex>-60&&ex<W+60){for(let yy=shore;yy<H;yy+=14){const o=Math.sin(yy*.09+elapsed*1.6)*4;stroke('#eafffa99',2,ex+o,yy,ex+o+dir*-6,yy+12);}if(rocky){for(let n=0;n<5;n++){const yy=shore+10+n*(H-shore)/5,rr=14+(n%3)*6;poly(i.rock,ex-dir*rr*2.2,yy+rr,ex-dir*rr*.6,yy-rr,ex+dir*rr*.4,yy-rr*.2,ex+dir*rr*.2,yy+rr);}}}};
    cove(-sd*1290,-sd,true);
    const mEdge=v.moorSide-sd*40;cove(mEdge,sd,false);
    // Jetty: timber deck from the shore out to the ship, with posts and a mooring bollard.
    {const j0=sx(mEdge-sd*30),j1=sx(v.moorSide+sd*85),l=Math.min(j0,j1),r=Math.max(j0,j1);if(r>-30&&l<W+30)ShipArt.jetty(l,r,shore,sx(v.moorSide+sd*60));}
    // Moored ship at the shore side (1:1 with the knight's walk).
    const shipX=sx(v.moorSide+sd*170),boatY=shore-6,shipTop=boatY-240*Math.max(.7,Math.min(1.15,H/660));
    if(shipX>-230&&shipX<W+230)ShipArt.moored(shipX,boatY,sd);
    tintScene(P);
    // Knight: same scale/position rule as the mainland.
    const hs2=.62+hero.depth*.57;drawHero(W/2,groundY(hero.depth),hs2,0);
    const atShip=Math.abs(v.landX-v.moorSide)<105,sName=sideName(i);
    c.save();c.fillStyle='#fff2d8';c.textAlign='center';c.font='bold 17px Georgia';c.fillText(i.name,W/2,35);c.font='italic 12px Georgia';c.fillText(i.lore,W/2,54);
    c.font='600 12px system-ui';c.fillText(atShip?(touch?'AT THE JETTY · tap Use to board your ship':'AT THE JETTY · press E to board your ship'):`Your ship is moored at the ${sName} shore`,W/2,H-18);
    if(shipX<30||shipX>W-30){const dirR=shipX>W/2,ax=dirR?W-30:30,ay=H*.57,d=Math.round(Math.abs(v.landX-v.moorSide));c.fillStyle='rgba(255,226,150,.95)';c.beginPath();c.moveTo(ax+(dirR?14:-14),ay);c.lineTo(ax-(dirR?8:-8),ay-13);c.lineTo(ax-(dirR?8:-8),ay+13);c.closePath();c.fill();c.font='700 10px system-ui';c.fillStyle='#fff1c6';c.fillText('YOUR SHIP',ax,ay+28);c.fillText(d+' m',ax,ay+41);}
    else{c.font='700 11px system-ui';c.fillStyle='#ffe7a5';c.fillText('YOUR SHIP · MOORING POINT',shipX,Math.max(74,shipTop));}c.restore();
  }

  // Render custom navigation/exploration scenes in the existing sea-cliff scene slot.
  const prevHUD=drawNavigationHUD;
  drawNavigationHUD=function(){const shipScene=active()&&(cockpit||v.deck),islandScene=!!v.land,traveling=islandScene||shipScene;if(title)title.style.display=traveling?'none':'';const help=document.getElementById('help');if(help)help.style.display=traveling?'none':'';document.body.classList.toggle('sky-voyage-active',!!shipScene);document.body.classList.toggle('sky-island-active',islandScene);updatePad(!!shipScene);if(v.land){islandView();islandStats();timeBanner();return;}prevHUD();if(v.mooring)drawMooring();else if(v.viewTransition)drawViewTransition();timeBanner();};
  // Health/stamina and the usual status strip stay available on islands (drawn by the shared HUD without mainland scenery).
  function timeBanner(dt){if(v.timeFlash<=0)return;v.timeFlash=Math.max(0,v.timeFlash-1/60/1.1);const a=v.timeFlash;c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.fillStyle=`rgba(255,244,214,${Math.min(.45,a*a*.7)})`;c.fillRect(0,0,SW,SH);c.globalAlpha=Math.min(1,a*2.2);c.fillStyle='#fff6d8';c.textAlign='center';c.font='italic 700 26px Georgia';c.shadowColor='#0008';c.shadowBlur=8;c.fillText(v.timeName,SW/2,SH*.3);c.restore();}
  function islandStats(){try{if(typeof drawStatus==='function')drawStatus();}catch(e){}}
  const mainlandPrompt=drawMountPrompt;drawMountPrompt=function(text){if(v.land)return;mainlandPrompt(text);};
  // Replace stale mooring instructions without changing the physical ship controls.
  actControl=function(id){
    if(id==='helm'){ship.helmT+=Math.PI/2;showToast('The helm is ready. Raise the sail and take the ship out to sea.',2.5);}
    else if(id==='mast'){ship.mastT=ship.mastT>.3?-1:ship.mastT<-.3?0:1;showToast('The mast turns on its gear.',2);}
    else if(id==='sail'){ship.sailT=ship.sailT?0:1;showToast(ship.sailT?'Sail set · greater speed under way':'Sail furled · steady low-speed handling',2.5);}
    else if(id==='anchor'){ship.anchorT=ship.anchorT?0:1;showToast(ship.anchorT?'Anchor lowered.':'Anchor raised.',2);}
    else if(id==='bell'){bellAt=elapsed;showToast('Ding! Ding!',1);}
    else{ship.lampT=ship.lampT?0:1;showToast(ship.lampT?'Lantern lit.':'Lantern out.',1.5);}
  };

  // Ship control pad: touch = 2x2 round buttons at the bottom-right (replaces the land action pad while sailing);
  // desktop = a compact bottom-right block with key hints. Nothing sits in the top HUD area.
  const padStyle=document.createElement('style');padStyle.textContent=`
    #skyShipPad{position:fixed;z-index:14;display:none;gap:8px;user-select:none;-webkit-user-select:none;touch-action:none;bottom:calc(14px + env(safe-area-inset-bottom));right:calc(12px + env(safe-area-inset-right));grid-template-columns:repeat(2,clamp(46px,14vmin,68px))}
    body.sky-voyage-active #skyShipPad{display:grid}
    #skyShipPad button{position:relative;width:100%;aspect-ratio:1;border-radius:50%;border:2px solid #f1d58ecc;background:#14263bd9;color:#fff3d0;font:700 clamp(9px,2.6vmin,12px)/1.05 system-ui,sans-serif;box-shadow:0 3px 14px #0006;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;cursor:pointer}
    #skyShipPad button small{display:block;font:600 8px system-ui;opacity:.85;margin-top:2px}
    #skyShipPad button kbd{display:none}
    #skyShipPad button.on{background:linear-gradient(135deg,#f4d98c,#c48d42);color:#211b13}
    #skyShipPad button[data-action=use]{border-color:#9ff0d0}
    #skyShipPad button:active{filter:brightness(1.25);transform:scale(.95)}
    #skyShipPad.busy button{opacity:.45;pointer-events:none}
    body.sky-voyage-active #actions,body.sky-voyage-active #ctxPad{display:none!important}
    @media (pointer:fine){#skyShipPad{right:16px;grid-template-columns:repeat(2,auto);bottom:calc(16px + env(safe-area-inset-bottom))}
      #skyShipPad button{width:auto;min-width:96px;height:46px;aspect-ratio:auto;border-radius:12px;flex-direction:row;gap:7px;padding:0 12px;font-size:12px}
      #skyShipPad button small{margin:0}#skyShipPad button kbd{display:inline-block;font:700 10px system-ui;padding:1px 5px;border:1px solid #f1d58e99;border-radius:5px;opacity:.9}}
  `;document.head.appendChild(padStyle);
  const pad=document.createElement('nav');pad.id='skyShipPad';pad.setAttribute('aria-label','Ship controls');
  const padBtn={};
  for(const [action,key] of [['sail','F'],['anchor','C'],['return','H'],['use','E']]){const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.dataset.action=action;b.innerHTML=`<kbd>${key}</kbd><span></span><small></small>`;
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(v.mooring)return;if(action==='use')use();else if(action==='sail')toggleSail();else if(action==='anchor')toggleAnchor();else toggleReturn();});
    b.addEventListener('contextmenu',e=>e.preventDefault());padBtn[action]=b;pad.appendChild(b);}
  document.body.appendChild(pad);
  // "Explore" appears whenever the ship is near an island: one press brings her alongside and the knight steps ashore.
  const exStyle=document.createElement('style');exStyle.textContent=`
    #skyExplore{position:fixed;z-index:15;top:calc(40px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:none;min-height:42px;padding:0 22px;border:2px solid #fff0bd;border-radius:999px;background:linear-gradient(135deg,#f4d98c,#c48d42);color:#211b13;font:700 14px Georgia,serif;box-shadow:0 4px 18px #0008;touch-action:none;cursor:pointer;white-space:nowrap;animation:skyExPulse 1.6s ease-in-out infinite}
    #skyExplore.show{display:block}#skyExplore small{font:600 10px system-ui;margin-left:7px;opacity:.75}
    @keyframes skyExPulse{50%{box-shadow:0 4px 26px #ffd97acc}}
    @media (pointer:coarse){#skyExplore small{display:none}}`;document.head.appendChild(exStyle);
  const exBtn=document.createElement('button');exBtn.id='skyExplore';exBtn.type='button';exBtn.tabIndex=-1;document.body.appendChild(exBtn);
  const timeStyle=document.createElement('style');timeStyle.textContent=`#skyTime{position:fixed;z-index:14;display:none;width:clamp(42px,12vmin,56px);aspect-ratio:1;border-radius:50%;border:2px solid #f1d58ecc;background:#14263bd9;color:#fff3d0;font:700 10px system-ui;box-shadow:0 3px 14px #0006;touch-action:none;cursor:pointer;left:calc(50% - clamp(21px,6vmin,28px));bottom:calc(14px + env(safe-area-inset-bottom))}
    body.sky-voyage-active #skyTime{display:block}@media (pointer:fine){#skyTime{left:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:auto;aspect-ratio:auto;height:46px;border-radius:12px;padding:0 14px;font-size:12px}}`;document.head.appendChild(timeStyle);
  const timeBtn=document.createElement('button');timeBtn.id='skyTime';timeBtn.type='button';timeBtn.tabIndex=-1;timeBtn.innerHTML=touch?'Time':'T · Time of day';document.body.appendChild(timeBtn);
  timeBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!v.mooring)cycleTime();});timeBtn.addEventListener('contextmenu',e=>e.preventDefault());
  const exploreTarget=()=>{if(!active()||v.mooring||v.land||!(cockpit||v.deck))return null;const n=nearest();return n&&n.d<=n.r+260?ISLES.find(i=>i.id===n.id):null;};
  function explore(){const isle=exploreTarget();if(!isle)return;v.returnRoute=false;ship.anchorT=0;beginMoor(isle);}
  exBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();explore();});
  exBtn.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(e.repeat||e.code!=='KeyX'||!exploreTarget())return;e.preventDefault();e.stopImmediatePropagation();explore();},true);
  const setBtn=(b,main,sub,on)=>{const sp=b.children[1],sm=b.children[2],k=main+'|'+sub+'|'+on;if(b._k===k)return;b._k=k;sp.textContent=main;sm.textContent=sub;b.classList.toggle('on',!!on);};
  function updatePad(show){const t=show?exploreTarget():null;exBtn.classList.toggle('show',!!t);if(t){const k='Explore '+t.name;if(exBtn._k!==k){exBtn._k=k;exBtn.innerHTML=`Explore · ${t.name}<small>X</small>`;}}if(!show)return;pad.classList.toggle('busy',!!v.mooring);
    setBtn(padBtn.sail,'Sail',ship.sailT>.5?'SET':'FURLED',ship.sailT>.5);
    setBtn(padBtn.anchor,'Anchor',ship.anchorT>.5?'DOWN':'UP',ship.anchorT>.5);
    setBtn(padBtn.return,v.returnRoute?'Cancel':'Return',v.returnRoute?'AUTOPILOT':'to Sea Cliff',v.returnRoute);
    const slow=ck.speed<.16,main=cockpit?'Deck':(v.deck&&slow&&!v.returnRoute&&(nearBase()||nearestShore()))?'Moor':v.deck?'Helm':'Use';
    setBtn(padBtn.use,main,main==='Moor'?'land here':main==='Deck'?'leave wheel':'take wheel',main==='Moor');}
  // Desktop hot-keys, only while actually sailing (they never touch mainland or island controls).
  addEventListener('keydown',e=>{if(e.repeat||v.land||v.mooring||!active()||!(cockpit||v.deck))return;const fn={KeyF:toggleSail,KeyC:toggleAnchor,KeyH:toggleReturn}[e.code];if(fn){e.preventDefault();e.stopImmediatePropagation();fn();}},true);
  window.skywanderVoyage={islands:ISLES,state:v};
})();

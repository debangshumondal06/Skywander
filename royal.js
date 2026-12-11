// Walking wizard, tree house keepsakes, riding together, grander forts, wild dragons, sea cliff. Load last.
const cliffX=2*SEGMENT+2100, MKEY='skywanderMap';
let hasMap=false,wasTree=false,mountAt=-9,lastMount=null,wizAt=170,wizDir=-1;

// Clear the view of the tree house
for(let i=props.length-1;i>=0;i--){const p=props[i];if(['tree','pine','willow'].includes(p.kind)&&Math.abs(p.x-vineX)<520){
  const j=svInitialProps.findIndex(q=>q.id===p.id);if(j>=0)svInitialProps.splice(j,1);props.splice(i,1);}}
{const p={id:Math.max(...props.map(p=>p.id))+1,kind:'cliff',x:cliffX,d:.2,s:1.3};props.push(p);svInitialProps.push({...p});}

// The wizard paces his room, and stops while telling his tale
function wizardX(){return W/2+wizAt;}
function wizard(x,f){
  const walking=chat===null,swing=walking?Math.sin(elapsed*6)*9:0,face=walking?wizDir:Math.sign(off(hero.x,towerX)+W/2-x)||-1;
  c.save();c.translate(x,f-(walking?Math.abs(Math.cos(elapsed*6))*3:0));c.scale(face,1);
  box(-9+swing,-8,12,8,'#3a2418');box(-2-swing,-8,12,8,'#3a2418');poly('#46358a',-22,-6,-9,-54,9,-54,22,-6);circle(0,-65,13,'#e8c4a0');
  poly('#e8e8ee',-10,-62,5,-26,13,-62);poly('#46358a',-22,-73,2,-118,22,-73);circle(2,-92,3,'#ffd54a');circle(6,-67,1.8,'#222');
  box(24,-84,4,84,'#7a5532');circle(26,-88,7,'#8ff4ff');c.restore();
  // keepsakes on the shelves
  for(const sy of [f-190,f-135]){box(W/2-230,sy,200,7,'#6a4a30');}
  const a=W/2-215;
  for(let i=0;i<3;i++){box(a+i*22,f-208,12,18,['#5ad1a0','#e0607a','#6aa8ff'][i]);box(a+i*22+3,f-215,6,7,'#cfd8dc');}
  circle(a+95,f-204,13,'#8fd3ee');box(a+86,f-193,18,3,'#d8ad4c');
  circle(a+135,f-202,11,'#e8e0cf');circle(a+131,f-203,3,'#222');circle(a+140,f-203,3,'#222');
  box(a+160,f-206,26,16,'#e9d6a3');box(a+157,f-208,5,20,'#a9774a');
  ['#8a3b3b','#3b6a8a','#5a7a3b','#7a5a8a'].forEach((col,i)=>box(a+i*13,f-168-i%2*5,11,33+i%2*5,col));
  poly('#d8ad4c',a+75,f-168,a+101,f-168,a+88,f-152);poly('#d8ad4c',a+75,f-136,a+101,f-136,a+88,f-152);
  poly('#c48bff',a+125,f-135,a+137,f-165,a+150,f-135);circle(a+178,f-148,12,'#ffd54a');circle(a+178,f-148,6,'#8a6a20');
}

// Sturdier looking forts and the sea cliff
const royalProp=drawProp;
drawProp=function(p,x,y,s,night){
  if(p.kind==='cliff'){c.save();c.translate(x,y);c.scale(s,s);
    poly('#6e625c',-130,0,-95,-110,-60,-130,-45,-230,20,-245,55,-170,90,-150,130,0);poly('#8d8078',-45,-230,20,-245,5,-120,-40,-90);
    poly('#5fa35a',-52,-228,-45,-240,22,-256,30,-240);for(let i=0;i<7;i++)box(-60+i*5,-25-i*30,34,5,'#d2b07c');c.restore();return;}
  if(p.kind!=='keep')return royalProp(p,x,y,s,night);
  c.save();c.translate(x,y);c.scale(s,s);oval(0,0,140,10,'#0004');
  const wall=(l,w,h,col)=>{box(l,-h,w,h,col);for(let r=0;r*14<h-8;r++)for(let i=(r%2)*13;i<w-8;i+=26)box(l+i,-h+r*14+12,18,1.5,'#0003');
    for(let i=0;i+11<=w;i+=18)box(l+i,-h-12,11,12,col);};
  wall(-95,190,88,'#767a83');wall(-120,54,140,'#898e97');wall(66,54,140,'#898e97');wall(-34,68,170,'#80858f');
  for(const [tx,top] of [[-93,-152],[93,-152],[0,-182]]){poly('#7c3038',tx-34,top,tx,top-48,tx+34,top);box(tx-1,top-72,2,26,'#3a2a22');
    poly('#d9444f',tx,top-72,tx+30+Math.sin(elapsed*5+tx)*4,top-64,tx,top-56);
    const g=night?'#ffd27a':'#27303c';for(const wy of [top+42,top+82]){box(tx-7,wy,14,20,g);circle(tx,wy,7,g);box(tx-1,wy-6,2,26,'#565b64');}}
  poly('#2a1f1c',-24,0,-24,-40,0,-62,24,-40,24,0);for(let i=-16;i<=16;i+=8)box(i,-46,2,46,'#9a8a70');for(let j=1;j<4;j++)box(-22,-j*13,44,2,'#9a8a70');
  for(const bx of [-66,48]){poly('#2f4f9e',bx,-80,bx+18,-80,bx+18,-40,bx+9,-48,bx,-40);circle(bx+9,-66,4,'#ffd04f');}
  for(const tx of [-36,36]){box(tx-2,-34,4,16,'#5a3b24');oval(tx,-38,4,7+Math.sin(elapsed*11+tx)*2,'#ff9d2e');}
  for(let i=0;i<22;i++)circle(-118+(i*7)%30,-(i*13)%95,4,'#3f7f45');c.restore();
};

// Wild dragons that fly, land, rest and take off on their own
const wild=[1,4,7].map((r,i)=>({x:r*SEGMENT+900,d:.3+i*.1,face:i%2?1:-1,phase:i*2,air:1.8,t:4+i*3,land:false}));
function drawWild(w){const x=W/2+off(w.x,hero.x);if(x<-220||x>W+220)return;
  drawDragon(x,groundY(w.d),.7+w.d*.4,{face:w.face,phase:w.phase,air:w.air,move:w.land&&w.air<.2?.5:0,run:0,gait:elapsed%1},false);}

const royalHero=drawHero;
drawHero=function(x,y,s,lift=0){
  const world=!onTower&&!inCave, together=hero.mount&&princess==='following';
  if(world)for(const w of wild)if(w.d<=hero.depth)drawWild(w);
  if(together){
    const u=Math.min(1,(elapsed-mountAt)/.9),seatY=y-(lift+34)*1;
    // she climbs up first, then the knight takes the front seat
    const px=x-hero.face*20*s,py=u<.55?lerp(y,seatY,u/.55)-Math.sin(u/.55*Math.PI)*30:seatY;
    lady(px,py,s*.85);
    if(u<.55)royalHero(x+hero.face*45*s,y,s,0);else royalHero(x+hero.face*16*s,y,s,lift);
  }else royalHero(x,y,s,lift);
  if(world)for(const w of wild)if(w.d>hero.depth)drawWild(w);
};

// Sea view from the cliff top
function seaView(){
  const day=(1-Math.cos(clock*Math.PI*2))/2,hz=H*.45,f=groundY(.6);
  const g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,rgb(mix([16,22,56],[90,165,228],day)));g.addColorStop(1,rgb(mix([80,60,100],[240,226,200],day)));box(0,0,W,H,g);
  circle(W*.75,hz-day*H*.25,30,'#ffe19a');
  const sea=c.createLinearGradient(0,hz,0,H);sea.addColorStop(0,rgb(mix([20,40,80],[70,160,190],day)));sea.addColorStop(1,'#0e3552');box(0,hz,W,H-hz,sea);
  for(let i=0;i<80;i++)box((i*131+elapsed*(8+i%7))%(W+60)-30,hz+6+(i*37)%(H-hz),12+i%5*7,2,'#e8fbff55');
  const sx=W*.68,sy=hz+(f-hz)*.55+Math.sin(elapsed*1.4)*3;
  poly('#6b432a',sx-90,sy-22,sx+95,sy-22,sx+65,sy+12,sx-65,sy+12);box(sx-92,sy-26,188,6,'#a9774a');
  for(const [m,h] of [[-35,115],[30,140]]){box(sx+m,sy-h,5,h-20,'#4a3020');poly('#f4ead2',sx+m+5,sy-h+8,sx+m+52+Math.sin(elapsed*2)*4,sy-h*.55,sx+m+5,sy-38);poly('#d9444f',sx+m+5,sy-h,sx+m+26,sy-h+7,sx+m+5,sy-h+13);}
  box(W*.8,f-26,W*.2,10,'#8a5c38');for(let i=0;i<5;i++)box(W*.81+i*W*.045,f-30,7,40,'#5e3d25');
  c.strokeStyle='#d9c7a3';c.lineWidth=2;c.beginPath();c.moveTo(sx+80,sy-20);c.quadraticCurveTo(W*.8,sy+12,W*.81,f-26);c.stroke();
  c.strokeStyle='#fff';for(let i=0;i<4;i++){const x=(elapsed*30+i*190)%W,y=H*.16+i*17+Math.sin(elapsed*2+i)*6;c.beginPath();c.moveTo(x-8,y-4);c.lineTo(x,y);c.lineTo(x+8,y-4);c.stroke();}
  poly('#6e625c',0,f,W*.58,f,W*.5,H,0,H);box(0,f,W*.58,9,'#5fa35a');box(W/2-330,f-6,50,30,'#2a2024');
  drawHero(W/2+off(hero.x,towerX),f,1.15,0);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText(`The Vast Sea · dark path on the left: ${useKey()} to climb down`,W/2,24,W-20);
}

// The wizard's map
const parchment=document.createElement('div');parchment.hidden=true;
parchment.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:35;background:#ecd9a8;color:#3a2a18;border:3px solid #8a6a3a;border-radius:10px;padding:14px 18px;width:min(340px,86vw);font:15px/1.5 Georgia,serif;text-align:center;cursor:pointer';
parchment.onclick=()=>parchment.hidden=true;document.body.appendChild(parchment);
function showMap(){
  const g=off(cliffX,vineX);
  parchment.innerHTML=`<b>📜 The wizard’s map</b><br>🌳 Tree house, Sunwake Meadow<br>┊ walk ${g>0?'right ▶':'◀ left'} ┊<br>⚓ Sea Cliff, past the lake in Mirrorwater Reach<br><br>“Climb it, and see the great sea.”<br><small>Tap to close. It is marked on your world map too.</small>`;
  parchment.hidden=false;
}
const storeMap=()=>{try{localStorage.setItem(MKEY,hasMap?'1':'');}catch(_){}};
const royalMapView=toggleMap;
toggleMap=function(){royalMapView();const card=guide.children[2];if(hasMap&&Q.visited.includes(2)&&card)card.insertAdjacentHTML('beforeend','<br>⚓ Sea Cliff');};

addEventListener('keydown',e=>{
  if(e.code!=='KeyE'||e.repeat||!window.lumenStarted||hero.hp<=0||interior||inCave||onTower||hero.mount)return;
  if(!nearX(cliffX,130))return;
  e.stopImmediatePropagation();
  if(!hasMap)return showToast('The path is hidden. Visit the wizard in the tree house for a map.',4);
  fort={x:cliffX,sea:true};towerX=cliffX;onTower=true;hero.x=cliffX-260;hero.depth=.6;showToast('You climb the great cliff',3);
},true);

const royalNew=window.lumenGame.newRun,royalResume=window.lumenGame.resume;
window.lumenGame.newRun=window.lumenGame.restart=()=>{royalNew();hasMap=wasTree=false;mountAt=-9;lastMount=null;storeMap();parchment.hidden=true;};
window.lumenGame.resume=()=>{const ok=royalResume();if(ok){try{hasMap=!!localStorage.getItem(MKEY);}catch(_){}mountAt=-9;lastMount=hero.mount;}return ok;};

const royalUpdate=update;
update=function(dt){
  royalUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0)return;
  if(hero.mount!==lastMount){lastMount=hero.mount;mountAt=elapsed;}
  const inTree=onTower&&!!fort.tree;
  if(wasTree&&!inTree){hasMap=true;storeMap();showMap();}
  wasTree=inTree;
  if(chat===null){wizAt+=wizDir*35*dt;if(wizAt<90)wizDir=1;if(wizAt>240)wizDir=-1;}
  for(const w of wild){w.t-=dt;
    if(w.t<0){w.land=!w.land;w.t=w.land?7+Math.random()*5:8+Math.random()*8;if(!w.land&&Math.random()<.5)w.face*=-1;}
    w.air=lerp(w.air,w.land?0:1.8,Math.min(1,dt*.8));
    w.x=wrap(w.x+w.face*(w.air>.2?120:w.land&&w.t>4?25:0)*dt);}
};
const royalHUD=drawNavigationHUD;
drawNavigationHUD=function(){royalHUD();if(onTower&&fort.sea)seaView();};
const royalPrompt=drawMountPrompt;
drawMountPrompt=function(t){
  if(!onTower&&!inCave&&!hero.mount&&nearX(cliffX,180,1))return sign([!hasMap?'A tall cliff. The wizard may know the way up.':hero.depth<.5?`${useKey()} to climb the cliff`:`Walk up ▲, then ${useKey()}`],Math.max(110,horizon-80));
  royalPrompt(t);
};

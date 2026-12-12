// Wooden houses, furniture and trophies, thunderstorms and shelter rules. Load last.
const HKEY='skywanderHouse';
let HD={house:null,heads:{deer:0,horse:0,king:0}};
try{const d=JSON.parse(localStorage.getItem(HKEY)||'null');if(d&&d.heads)HD=d;}catch(_){}
const saveHouse=()=>{try{localStorage.setItem(HKEY,JSON.stringify(HD));}catch(_){}};
addEventListener('beforeunload',saveHouse);
const COVER=['tree','willow','marshTree','pine','snowpine','house','keep','tower','wall','clanHut','woodhouse','stable','restroom','treehouse','cave','cliff'];
let hProp=null,houseHitAt=-9,wxAudio=null,exposed=0,seenCorpse=new WeakSet(),kingSeen=false;
const WX={mode:'clear',t:30,k:0,thunder:5,flash:0,bolt:null,shake:0,boomAt:-1};
CLIMB.woodhouse=95;

// Weather
const WSEQ=[['clear',60,95],['rain',20,30],['storm',55,80],['rain',12,18]];let wIdx=0;
function boom(){
  if(!window.lumenSfxOn)return;
  try{wxAudio??=new AudioContext();const n=wxAudio.sampleRate*1.6,b=wxAudio.createBuffer(1,n,wxAudio.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);
    const s=wxAudio.createBufferSource(),f=wxAudio.createBiquadFilter(),g=wxAudio.createGain();f.type='lowpass';f.frequency.value=260;g.gain.value=.9;
    s.buffer=b;s.connect(f);f.connect(g);g.connect(wxAudio.destination);s.start();}catch(_){}
}
function makeBolt(x){
  const pts=[[x,0]],y1=groundY(.5);let px=x;for(let i=1;i<=12;i++){px+=(Math.random()-.5)*70;pts.push([px,y1*i/12]);}
  const br=[];for(let k=0;k<2;k++){const s=pts[3+k*4];let bx=s[0],by=s[1];const arm=[[bx,by]];for(let i=0;i<4;i++){bx+=(k?1:-1)*(20+Math.random()*25);by+=30+Math.random()*20;arm.push([bx,by]);}br.push(arm);}
  return {pts,br};
}
function thunderClap(){
  WX.flash=1;WX.shake=.4;WX.boomAt=elapsed+.35;
  const h=HD.house;let x=W*(.15+Math.random()*.7);
  if(h){const hx=W/2+off(h.x,hero.x);if(hx>40&&hx<W-40)x=hx;}
  WX.bolt=makeBolt(x);
  if(h){houseHitAt=elapsed;h.hp=Math.max(0,h.hp-12);saveHouse();
    showToast(h.hp?`Lightning struck your house · life ${h.hp}%`:'Your house is badly damaged. Repair it from the Backpack',4);}
}
const sheltered=()=>inCave||onTower||props.some(p=>COVER.includes(p.kind)&&!p.harvested&&Math.abs(off(p.x,hero.x))<85&&Math.abs(p.d-hero.depth)<.22&&!(p.kind==='woodhouse'&&p.hp<=0));
function updateWeather(dt){
  if((WX.t-=dt)<0){wIdx=(wIdx+1)%WSEQ.length;const [m,a,b]=WSEQ[wIdx];WX.mode=m;WX.t=a+Math.random()*(b-a);
    if(m==='storm'){WX.thunder=3;showToast('⛈ A thunderstorm rolls in! Shelter under a tree, a fort or your house',5);}
    if(m==='clear')showToast('The storm passes',2);}
  WX.k=lerp(WX.k,WX.mode==='clear'?0:WX.mode==='rain'?.6:1,Math.min(1,dt*.5));
  if(WX.mode==='storm'&&WX.k>.7&&(WX.thunder-=dt)<0){WX.thunder=5+Math.random()*7;thunderClap();}
  if(WX.boomAt>0&&elapsed>WX.boomAt){WX.boomAt=-1;boom();}
  WX.flash=Math.max(0,WX.flash-dt*2.2);WX.shake=Math.max(0,WX.shake-dt);
  if(WX.mode==='storm'&&WX.k>.5&&!sheltered()){exposed=true;WX.exp=(WX.exp||0)+dt;if(WX.exp>=2){WX.exp=0;hurt(2,0,'Thunderstorm');}}else{exposed=false;WX.exp=0;}
}
function rainLayers(k,x0,y0,w,h,mult=1){
  for(const [n,len,sp,lw,al] of [[70,16,760,1,.28],[48,26,1000,1.6,.4],[26,40,1300,2.2,.5]]){
    c.strokeStyle=`rgba(205,225,245,${al*k})`;c.lineWidth=lw*mult;c.beginPath();
    for(let i=0;i<n*k*mult;i++){const x=x0+((i*97.3+elapsed*sp*.25)%(w+200))-100,y=y0+((i*53.7+elapsed*sp)%(h+60))-30;c.moveTo(x,y);c.lineTo(x-len*.25,y+len);}c.stroke();}
}
function bolt(b,a){
  if(!b)return;c.lineJoin='round';
  for(const [col,w] of [['#8fb4ff',10],['#ffffff',3.2]]){c.strokeStyle=col+(col==='#ffffff'?'':'88');c.globalAlpha=a;c.lineWidth=w;
    for(const arr of [b.pts,...b.br]){c.beginPath();arr.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}}
  c.globalAlpha=1;
}
function drawWeather(){
  const k=WX.k;if(k<.02&&WX.flash<.02)return;
  c.fillStyle=`rgba(12,20,46,${.4*k})`;c.fillRect(0,0,W,H);
  const g=c.createLinearGradient(0,0,0,horizon);g.addColorStop(0,`rgba(18,22,40,${.85*k})`);g.addColorStop(1,'rgba(58,68,92,0)');c.fillStyle=g;c.fillRect(0,0,W,horizon);
  for(let i=0;i<8;i++){const x=((i*263+elapsed*14)%(W+400))-200,y=28+(i*37)%90;oval(x,y,170,38,`rgba(28,32,52,${.7*k})`);oval(x+70,y-18,110,30,`rgba(38,44,66,${.6*k})`);}
  const fog=c.createLinearGradient(0,horizon-50,0,horizon+80);fog.addColorStop(0,'rgba(185,200,218,0)');fog.addColorStop(.5,`rgba(185,200,218,${.28*k})`);fog.addColorStop(1,'rgba(185,200,218,0)');c.fillStyle=fog;c.fillRect(0,horizon-50,W,130);
  rainLayers(k,0,0,W,H);
  c.fillStyle=`rgba(210,230,245,${.5*k})`;
  for(let i=0;i<34*k;i++){const ph=(elapsed*2.6+i*.37)%1,x=(i*211.3)%W,y=horizon+12+((i*79.7)%(H-horizon-14));c.globalAlpha=(1-ph)*.7*k;c.beginPath();c.ellipse(x,y,2+ph*8,1+ph*2.5,0,0,7);c.stroke();}
  c.globalAlpha=1;
  if(WX.flash>.02){c.fillStyle=`rgba(235,240,255,${WX.flash*.62})`;c.fillRect(0,0,W,H);bolt(WX.bolt,Math.min(1,WX.flash*1.6));}
}
const wxAtmo=drawAtmosphere;
drawAtmosphere=function(night,kind){wxAtmo(night,kind);drawWeather();};

// Houses
const nearHouse=(r=95)=>{const h=HD.house;return h&&Math.abs(off(h.x,hero.x))<r&&Math.abs(h.d-hero.depth)<.22;};
function syncProp(){
  const h=HD.house;
  for(let i=props.length-1;i>=0;i--)if(props[i].kind==='woodhouse'&&props[i]!==hProp)props.splice(i,1);
  if(!h){if(hProp){drop(props,hProp);hProp=null;}return;}
  if(!hProp){hProp={id:Math.max(...props.map(p=>p.id))+1,kind:'woodhouse',x:h.x,d:h.d,s:1};}
  if(!props.includes(hProp))props.push(hProp);
  hProp.x=h.x;hProp.d=h.d;hProp.hp=h.hp;
  pack.shelterLevel=1;
}
function drawWoodHouse(x,y,s){
  const h=HD.house;if(!h)return;const S=h.storeys,hp=h.hp,t=elapsed,top=-8-S*64;
  c.save();c.translate(x,y);c.scale(s,s);oval(0,0,96,9,'#0004');box(-64,-8,128,8,'#6e665e');
  for(let k=0;k<S;k++){const yb=-8-k*64;box(-58,yb-60,116,60,'#a8743f');
    for(let r=0;r<6;r++){box(-58,yb-10*(r+1),116,1.6,'#6a4220');oval(-58,yb-10*r-5,4,4.6,'#b9854f');oval(58,yb-10*r-5,4,4.6,'#b9854f');}
    box(-63,yb-62,9,62,'#7a4d28');box(54,yb-62,9,62,'#7a4d28');
    const g=(1-Math.cos(clock*Math.PI*2))/2<.4||WX.k>.4?'#ffd27a':'#9bd0e0';
    for(const wx of k?[-34,24]:[24]){box(wx-2,yb-46,24,24,'#4a2b14');box(wx,yb-44,20,20,g);box(wx+9,yb-44,2,20,'#4a2b14');box(wx,yb-35,20,2,'#4a2b14');}
    if(!k){box(-30,-8-46,26,46,'#4a2b14');box(-26,-8-42,18,38,'#6b4122');circle(-10,-8-22,2,'#d8ad4c');box(-34,-8,34,5,'#8a6a46');}
    else box(-62,yb-4,124,4,'#6a4220');}
  poly('#7a3b2e',-76,top+2,0,top-50,76,top+2);poly('#9a4c3c',-76,top+2,0,top-50,8,top-46,-66,top+2);
  for(let r=1;r<5;r++)stroke('#5a2a22',1.6,-76+r*10,top+2-r*10,76-r*10,top+2-r*10);
  box(34,top-44,14,36,'#6e665e');for(let i=0;i<4;i++){const u=(t*.4+i/4)%1;circle(41+Math.sin(t+i)*8+u*14,top-48-u*60,5+u*9,`rgba(200,200,205,${.5*(1-u)})`);}
  if(hp<70){stroke('#2b1a0e',2,-40,-30,-30,-44,-36,-56);stroke('#2b1a0e',2,30,-20,38,-36);}
  if(hp<35){poly('#2b1a0e',-58,-8,-48,-20,-38,-8);box(18,top-20,22,14,'#3a2a1c');stroke('#2b1a0e',3,-50,top+4,-20,top-14);}
  if(hp<=0){poly('#3a2a1c',-70,-8,-20,-60,40,-26,70,-8);stroke('#6a4220',5,-50,-8,0,-52);stroke('#6a4220',5,-10,-8,50,-30);}
  if(elapsed-houseHitAt<.4){glow(0,-60,140,'#fff2b0');}
  if(Math.abs(off(h.x,hero.x))<260){box(-34,top-70,68,7,'#000a');box(-33,top-69,66*hp/100,5,hp>50?'#6fe07a':hp>25?'#ffc93c':'#ff4d4d');}
  c.restore();
}
const hsProp=drawProp;
drawProp=function(p,x,y,s,night){if(p.kind==='woodhouse')return drawWoodHouse(x,y,s*(p.s||1));hsProp(p,x,y,s,night);};

// Interior
const chair=(x,f)=>{box(x-14,f-26,28,5,'#8a5c38');box(x-14,f-52,5,32,'#6a4228');box(x-14,f-52,24,4,'#6a4228');box(x-12,f-22,4,22,'#6a4228');box(x+8,f-22,4,22,'#6a4228');};
const bed=(x,f,i)=>{box(x-46,f-34,92,8,'#6a4228');box(x-46,f-52,8,52,'#6a4228');box(x+38,f-26,8,26,'#6a4228');box(x-38,f-42,76,10,'#e8dfca');oval(x-26,f-46,16,7,'#fff');poly(['#b0414a','#3f6aa8','#4f8f6b'][i%3],-0+x-34,f-40,x+34,f-40,x+34,f-26,x-34,f-26);};
const table=(x,f)=>{box(x-34,f-38,68,6,'#8a5c38');box(x-30,f-32,6,32,'#6a4228');box(x+24,f-32,6,32,'#6a4228');oval(x-8,f-42,9,4,'#d8c9a8');box(x+10,f-50,6,12,'#f4ead2');poly('#ff9d2e',x+13,f-62+Math.sin(elapsed*9)*1,x+10,f-50,x+16,f-50);};
function headTrophy(kind,x,y){
  box(x-22,y-6,44,34,'#5a3b24');
  if(kind==='deer'){poly('#a96f43',x-16,y+24,x-10,y-4,x+8,y-6,x+20,y+10,x+16,y+24);oval(x+14,y+16,9,6,'#4a352a');stroke('#d8bd91',3,x-4,y-6,x-12,y-26,x-4,y-38);stroke('#d8bd91',3,x+6,y-6,x+14,y-28,x+8,y-40);stroke('#d8bd91',2,x-12,y-26,x-22,y-30);stroke('#d8bd91',2,x+14,y-28,x+24,y-32);circle(x+4,y+8,2,'#111');}
  else if(kind==='horse'){poly('#875a3d',x-14,y+26,x-8,y-10,x+4,y-12,x+22,y+16,x+14,y+26);poly('#2b211d',x-10,y-10,x-16,y+10,x-8,y+14);circle(x+6,y+4,2,'#111');poly('#875a3d',x-2,y-12,x+2,y-24,x+8,y-10);}
  else{poly('#7a2a3a',x-18,y+24,x-14,y-2,x+20,y+4,x+22,y+20);poly('#e8dfca',x+16,y+4,x+26,y-2,x+22,y+8);poly('#e8dfca',x-12,y-2,x-20,y-22,x-6,y-4);poly('#e8dfca',x+6,y,x+4,y-20,x+14,y+2);circle(x+4,y+8,3,'#ffd24a');}
}
function houseView(){
  const h=HD.house,f=groundY(.6),t=elapsed,sx=o=>W/2+o,day=(1-Math.cos(clock*Math.PI*2))/2;
  box(0,0,W,H,'#4a2f1c');for(let x=0;x<W;x+=44)box(x,0,3,f,'#38220f');box(0,0,W,16,'#2b1808');for(let x=60;x<W;x+=240)box(x,0,12,f,'#2b1808');
  box(0,f,W,H-f,'#6b432a');for(let x=0;x<W;x+=70)box(x,f,2,H-f,'#3d2414');
  // window with weather
  const wx=sx(40),wy=f-190;box(wx-62,wy-6,124,100,'#2b1808');c.save();c.beginPath();c.rect(wx-56,wy,112,88);c.clip();
  const sky=c.createLinearGradient(0,wy,0,wy+88);sky.addColorStop(0,rgb(mix([14,20,52],[110,170,225],day)));sky.addColorStop(1,rgb(mix([40,44,90],[210,230,245],day)));box(wx-56,wy,112,88,sky);
  oval(wx+20,wy+74,60,12,'#4a8a4a');box(wx-56,wy,112,88,`rgba(20,26,48,${.55*WX.k})`);rainLayers(WX.k,wx-56,wy,112,88,.6);
  if(WX.flash>.05)box(wx-56,wy,112,88,`rgba(240,245,255,${WX.flash*.9})`);c.restore();
  box(wx-1,wy,2,88,'#2b1808');box(wx-56,wy+43,112,2,'#2b1808');poly('#9a4c3c',wx-70,wy-8,wx-56,wy-8,wx-56,wy+96,wx-70,wy+96);poly('#9a4c3c',wx+56,wy-8,wx+70,wy-8,wx+70,wy+96,wx+56,wy+96);
  // fireplace
  const fx=sx(-230);box(fx-50,f-130,100,130,'#6e665e');for(let r=0;r<6;r++)box(fx-50,f-130+r*22,100,2,'#4a443f');box(fx-34,f-86,68,86,'#1c1210');box(fx-58,f-138,116,10,'#8a5c38');
  for(const [col,w,hh] of [['#e8542f',22,54],['#ff9d2e',15,40],['#ffe27a',8,24]])poly(col,fx-w,f-6,fx+Math.sin(t*9)*5,f-hh-Math.sin(t*13)*5,fx+w,f-6);
  glow(fx,f-40,220,'#ff9d4a');box(fx-26,f-12,52,8,'#4a2b14');
  oval(sx(40),f+22,150,16,'#8a3b3b66');
  // furniture and trophies
  const items=[];for(let i=0;i<h.furn.bed;i++)items.push(['bed',i]);for(let i=0;i<h.furn.table;i++)items.push(['table',i]);for(let i=0;i<h.furn.chair;i++)items.push(['chair',i]);
  const sp=Math.max(34,Math.min(95,420/Math.max(1,items.length)));
  items.forEach(([k,i],n)=>{const x=sx(-130+n*sp);if(k==='bed')bed(x,f,i);else if(k==='table')table(x,f);else chair(x,f);});
  const heads=[];for(const k of ['deer','horse','king'])for(let i=0;i<(h.mounted[k]||0);i++)heads.push(k);
  heads.forEach((k,n)=>headTrophy(k,sx(-120+n*82),f-196+(n%2)*20));
  if(!items.length&&!heads.length){c.fillStyle='#e8d7b0';c.font='italic 14px Georgia';c.textAlign='center';c.fillText('An empty house. Craft furniture and mount trophies from your Backpack.',W/2,f-60);}
  box(sx(-330),f-80,50,80,'#2b1808');
  drawHero(sx(off(hero.x,towerX)),f,1.15,0);
  box(0,0,W,H,`rgba(10,14,34,${.22*WX.k+(day<.35?.22:0)})`);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';
  c.fillText(`Your house · ${h.storeys} storey${h.storeys>1?'s':''} · life ${h.hp}% · door on the left: ${useKey()} to go out`,W/2,24,W-20);
}

// Backpack: reinforce satchel, improve shelter, furniture, trophies, repairs
const tiers=[[5,20],[8,32],[12,48],[18,72]],nextTier=()=>tiers.find(t=>t[1]>pack.capacity);
function reinforce(){const t=nextTier();if(!t)return showToast('Your satchel is fully reinforced');if(pack.wood<t[0])return showToast(`Need ${t[0]} wood to reinforce the satchel`);
  pack.wood-=t[0];pack.capacity=t[1];pack.satchelUpgraded=true;showToast(`Satchel reinforced · capacity ${t[1]}`);notifyInventory();}
function improve(){
  const h=HD.house;
  if(!h){
    if(hero.mount||onTower||inCave||tourAt!==null||aboard||hero.z>2)return showToast('Stand on open ground to build');
    const x=hero.x+hero.face*95;
    if(waterAt(hero.x,hero.depth)||waterAt(x,hero.depth))return showToast('You cannot build a house on water');
    if(pack.wood<20)return showToast('A house needs 20 wood');
    pack.wood-=20;HD.house={x,d:hero.depth,storeys:1,hp:100,furn:{chair:0,bed:0,table:0},mounted:{deer:0,horse:0,king:0}};
    saveHouse();syncProp();showToast('You built a wooden house! Press E at its door to enter',4);
  }else{
    if(h.storeys>=5)return showToast('Your house already has five storeys');
    if(!nearHouse(300))return showToast('Walk back to your house to add a storey');
    if(pack.wood<15)return showToast('Another storey needs 15 wood');
    pack.wood-=15;h.storeys++;saveHouse();showToast(`Storey added · ${h.storeys} storeys`);
  }
  notifyInventory();
}
function maintain(){
  const h=HD.house;if(!h)return;if(!nearHouse(320))return showToast('Walk back to your house to repair it');
  if(pack.wood<6||pack.meat<3)return showToast('Repairs need 6 wood and 3 meat');
  pack.wood-=6;pack.meat-=3;h.hp=100;saveHouse();showToast('House repaired · life 100%');notifyInventory();
}
const FURN={chair:[8,2],bed:[12,1],table:[11,1]};
function craft(k){
  const h=HD.house;if(!h)return showToast('Build a house first');
  const cap=FURN[k][1]*h.storeys;if(h.furn[k]>=cap)return showToast(`Room for only ${cap} ${k}${cap>1?'s':''}. Add a storey for more`);
  if(pack.wood<FURN[k][0])return showToast(`A ${k} needs ${FURN[k][0]} wood`);
  pack.wood-=FURN[k][0];h.furn[k]++;saveHouse();showToast(`You crafted a ${k} for your house`);notifyInventory();
}
function mount(k){
  const h=HD.house;if(!h)return showToast('Build a house first');
  const used=Object.values(h.mounted).reduce((a,b)=>a+b,0);if(used>=2*h.storeys)return showToast('The walls are full. Add a storey');
  if(!HD.heads[k])return showToast('Hunt one first to keep its head');
  if(pack.meat<2)return showToast('Mounting a trophy costs 2 meat');
  pack.meat-=2;HD.heads[k]--;h.mounted[k]++;saveHouse();showToast('Trophy mounted on your wall');notifyInventory();
}
const sealBtn=id=>{const o=document.getElementById(id),n=o.cloneNode(true);o.replaceWith(n);Object.defineProperty(n,'disabled',{get(){return n.hasAttribute('disabled');},set(){}});return n;};
const satBtn=sealBtn('satchelBtn'),shBtn=sealBtn('shelterBtn');
satBtn.addEventListener('click',reinforce);shBtn.addEventListener('click',improve);
shBtn.insertAdjacentHTML('afterend',`<div id="houseInfo" style="font:13px/1.5 system-ui,sans-serif;margin:6px 0;color:#ffe9a8"></div>
<button id="repairBtn" type="button"></button><button id="chairBtn" type="button"></button><button id="bedBtn" type="button"></button><button id="tableBtn" type="button"></button>
<button id="deerBtn" type="button"></button><button id="horseBtn" type="button"></button><button id="kingBtn" type="button"></button>`);
const $=id=>document.getElementById(id);
$('repairBtn').onclick=maintain;$('chairBtn').onclick=()=>craft('chair');$('bedBtn').onclick=()=>craft('bed');$('tableBtn').onclick=()=>craft('table');
$('deerBtn').onclick=()=>mount('deer');$('horseBtn').onclick=()=>mount('horse');$('kingBtn').onclick=()=>mount('king');
const setBtn=(b,text,off)=>{if(b.textContent!==text)b.textContent=text;off?b.setAttribute('disabled',''):b.removeAttribute('disabled');};
setInterval(()=>{
  const h=HD.house,t=nextTier();
  setBtn(satBtn,t?`Reinforce satchel · ${t[0]} wood (holds ${t[1]})`:'Satchel fully reinforced',!t||pack.wood<t[0]);
  setBtn(shBtn,!h?'Improve shelter · build a house (20 wood)':h.storeys>=5?'House has five storeys':`Improve shelter · add storey ${h.storeys+1} (15 wood)`,!h?pack.wood<20:h.storeys>=5||pack.wood<15);
  const info=$('houseInfo'),txt=h?`🏠 ${h.storeys} storey${h.storeys>1?'s':''} · life ${h.hp}% · furniture ${h.furn.chair}/${h.furn.bed}/${h.furn.table} (chair/bed/table)`:'🏠 No house yet. Stand on dry land and press Improve shelter.';
  if(info.textContent!==txt)info.textContent=txt;
  setBtn($('repairBtn'),'Repair house · 6 wood + 3 meat',!h||pack.wood<6||pack.meat<3||h.hp>=100);
  setBtn($('chairBtn'),'Craft chair · 8 wood',!h||pack.wood<8);setBtn($('bedBtn'),'Craft bed · 12 wood',!h||pack.wood<12);setBtn($('tableBtn'),'Craft table · 11 wood',!h||pack.wood<11);
  for(const [k,n] of [['deer','Deer'],['horse','Horse'],['king','Dragon King']])setBtn($(k+'Btn'),`Mount ${n} head · 2 meat (heads: ${HD.heads[k]})`,!h||!HD.heads[k]||pack.meat<2);
},250);
helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>E at your house</td><td>Use</td><td>Enter your wooden house. Build it from the Backpack with Improve shelter (20 wood, +15 per storey)</td></tr><tr><td>Thunderstorms</td><td>—</td><td>Shelter under a tree, fort or house, or lose 2% health every 2 seconds</td></tr><tr><td colspan="3">');

// Rules each frame
const hsUse=use;
use=function(){
  if(onTower&&fort.house){const g=off(hero.x,towerX);if(g<-220){onTower=false;hero.x=towerX;hero.depth=.55;}return true;}
  if(!onTower&&!hero.mount&&nearHouse(95)){
    if(HD.house.hp<=0){showToast('Your house is wrecked. Repair it from the Backpack (6 wood, 3 meat)',4);return true;}
    fort={x:HD.house.x,house:true};towerX=HD.house.x;onTower=true;hero.x=towerX-260;hero.depth=.6;chat=null;return true;}
  return hsUse();
};
const hsNew=window.lumenGame.newRun,hsResume=window.lumenGame.resume;
window.lumenGame.newRun=window.lumenGame.restart=()=>{hsNew();WX.mode='clear';WX.t=30;WX.k=0;wIdx=0;syncProp();};
window.lumenGame.resume=()=>{const ok=hsResume();if(ok){WX.mode='clear';WX.t=30;WX.k=0;wIdx=0;}syncProp();return ok;};
let syncT=0,saveT=5;
const hsUpdate=update;
update=function(dt){
  hsUpdate(dt);
  if(!window.lumenStarted)return;
  if((syncT-=dt)<0){syncT=.5;syncProp();}
  if((saveT-=dt)<0){saveT=5;saveHouse();}
  if(hero.hp<=0)return;
  updateWeather(dt);
  for(const f of corpses)if(!seenCorpse.has(f)){seenCorpse.add(f);if(f.a&&elapsed-(f.a.struck??-9)<1.2&&HD.heads[f.a.type]!==undefined){HD.heads[f.a.type]++;saveHouse();showToast(`You keep the ${f.a.type}'s head`,2);}}
  if(kingDead&&!kingSeen){kingSeen=true;HD.heads.king++;saveHouse();}
  if(!kingDead)kingSeen=false;
  if(WX.shake>0&&!talking)cv.style.transform=`translate(${(Math.random()-.5)*WX.shake*16}px,${(Math.random()-.5)*WX.shake*12}px)`;
};
const hsHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  hsHUD();
  if(onTower&&fort.house)houseView();
  if(WX.mode==='storm'&&WX.k>.4&&!inCave&&tourAt===null){
    c.save();c.setTransform(pixelRatio,0,0,pixelRatio,0,0);c.font='700 13px system-ui,sans-serif';c.textAlign='center';
    const ok=!exposed,tx=ok?'⛈ Sheltered':'⛈ Thunderstorm! Shelter under a tree, fort or house',w=c.measureText(tx).width+26,y=compact()?14:106;
    c.fillStyle=ok?'#10361fe0':`rgba(${90+Math.sin(elapsed*8)*60|0},20,20,.9)`;c.beginPath();c.roundRect(SW/2-w/2,y,w,26,9);c.fill();c.fillStyle='#fff';c.fillText(tx,SW/2,y+18);c.restore();}
};
syncProp();

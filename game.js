// LUMEN TRAIL — enhanced side-scrolling adventure renderer
// Drop-in replacement for the original game.js. Requires <canvas id="world"> and
// an optional element with id="place". Controls: WASD / arrows to move, Shift to run,
// Space to jump / guide dragon flight, E to interact or mount, T to advance time.
'use strict';

const cv = document.getElementById('world');
if (!cv) throw new Error('Lumen Trail needs a canvas with id="world".');
const c = cv.getContext('2d', { alpha: false });
const title = document.getElementById('place');
let W = 0, H = 0, horizon = 0, pixelRatio = 1;

function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight; horizon = H * 0.62;
  cv.width = Math.round(W * pixelRatio); cv.height = Math.round(H * pixelRatio);
  cv.style.width = `${W}px`; cv.style.height = `${H}px`;
  c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}
window.addEventListener('resize', resize); resize();

const keys = Object.create(null);
let interactionLock = false, flightLock = false;
window.addEventListener('keydown', e => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (e.code === 'KeyT' && !e.repeat) clock = (clock + .17) % 1;
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const SEGMENT = 2600;
const regions = [
  { name:'Sunwake Meadow', ground:[104,160,83], sky:[113,191,230], accent:'#f9d86d', kind:'meadow' },
  { name:'Whispering Pines', ground:[48,102,76], sky:[101,165,193], accent:'#8bd4a0', kind:'pine' },
  { name:'Mirrorwater Reach', ground:[76,139,116], sky:[111,194,219], accent:'#a9edee', kind:'lake' },
  { name:'Lanternfall Village', ground:[141,119,83], sky:[244,171,129], accent:'#ffcc72', kind:'village' },
  { name:'The Amber Expanse', ground:[207,157,86], sky:[245,185,117], accent:'#ffdc88', kind:'desert' },
  { name:'Redglass Canyon', ground:[157,91,75], sky:[228,151,132], accent:'#ffb28e', kind:'canyon' },
  { name:'Moonfern Marsh', ground:[62,111,100], sky:[133,160,184], accent:'#8ff4d6', kind:'marsh' },
  { name:'The Everfrost', ground:[188,212,230], sky:[158,193,225], accent:'#e4f4ff', kind:'snow' },
  { name:'Goldengrass Plains', ground:[196,170,70], sky:[170,208,232], accent:'#ffe36e', kind:'grass' },
  { name:'Ironwatch Fort', ground:[112,116,92], sky:[150,176,196], accent:'#c9d3dd', kind:'fort' },
  { name:'Hollow Cemetery', ground:[76,88,80], sky:[116,122,156], accent:'#b7c4d8', kind:'cemetery' },
  { name:'Dragonspine Trail', ground:[124,108,100], sky:[170,140,150], accent:'#ff9a6a', kind:'mountain' },
  { name:'Timberwood Works', ground:[102,112,77], sky:[150,177,190], accent:'#d5a56a', kind:'ironwood' }
];
const WORLD = SEGMENT * regions.length;
// Standalone sea islands live far beyond the mainland (hero.x >= ISLAND_VOID). Such positions are never folded back
// onto the looping mainland, so no villager, animal, bird, prop or scene can ever be "near" a knight on an island.
const ISLAND_VOID = 5e7;
const wrap = v => Math.abs(v) >= ISLAND_VOID ? v : ((v % WORLD) + WORLD) % WORLD;
const landmarks={ restroom:{x:3*SEGMENT+520,depth:.73}, stable:{x:3*SEGMENT+1510,depth:.72} };
let seed = 876541;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const props = [];
regions.forEach((r, ri) => {
  const count = r.kind === 'village' ? 18 : r.kind === 'lake' ? 46 : r.kind === 'ironwood' ? 28 : 58;
  for (let i = 0; i < count; i++) {
    const depth = rand();
    let kind = r.kind;
    if (r.kind === 'meadow') kind = rand() < .22 ? 'flower' : 'tree';
    if (r.kind === 'pine') kind = rand() < .18 ? 'fern' : 'pine';
    if (r.kind === 'lake') kind = rand() < .5 ? 'reed' : 'willow';
    if (r.kind === 'village') kind = rand() < .36 ? 'house' : 'lantern';
    if (r.kind === 'desert') kind = rand() < .55 ? 'cactus' : 'duneRock';
    if (r.kind === 'canyon') kind = rand() < .65 ? 'spire' : 'duneRock';
    if (r.kind === 'marsh') kind = rand() < .5 ? 'marshTree' : 'reed';
    if (r.kind === 'snow') kind = rand() < .72 ? 'snowpine' : 'ice';
    if(r.kind==='grass') kind='grass';
    if(r.kind==='fort') kind=rand()<.5?'wall':'tower';
    if(r.kind==='cemetery') kind=rand()<.8?'grave':'deadTree';
    if(r.kind==='mountain') kind='boulder';
    if(r.kind==='ironwood') kind=rand()<.42?'ironwoodTree':rand()<.54?'cutStump':'timberLog';
    props.push({ id:props.length, x:ri*SEGMENT+80+rand()*(SEGMENT-160), d:depth, kind, picked:false, s:.68+rand()*.83,
      phase:rand()*Math.PI*2, hue:rand()*360 });
  }
  // Small foreground details provide scale and texture.
  for (let i=0;i<(r.kind==='ironwood'?64:105);i++) props.push({ x:ri*SEGMENT+rand()*SEGMENT, d:.7+rand()*.3,
    kind:r.kind==='ironwood'?'timberChip':r.kind==='grass'?'grass':r.kind==='fort'||r.kind==='cemetery'||r.kind==='mountain'?'pebble':r.kind==='snow'?'ice':r.kind==='desert'||r.kind==='canyon'?'pebble':'flower',
    id:props.length, picked:false, s:.45+rand()*.85, phase:rand()*6, hue:rand()*360 });
});
props.push({id:props.length,x:landmarks.restroom.x,d:landmarks.restroom.depth,kind:'restroom',s:1,hue:0});
props.push({id:props.length,x:landmarks.stable.x,d:landmarks.stable.depth,kind:'stable',s:1,hue:0});
const stars = Array.from({length:220}, () => [rand(),rand(),.4+rand()*1.8,rand()*6]);
const motes = Array.from({length:135}, () => [rand(),rand(),rand(),rand()*6]);
const waterSplashes = [];
const hero = { x:540, depth:.66, z:0, vz:0, face:1, step:0, moving:false, mount:null, waterContact:false };
// Wild mounts are placed in biomes that suit their seasonal habitat.
const creatures = [
  {type:'deer',x:900,depth:.69,phase:.7,face:1,air:0},
  {type:'deer',x:SEGMENT+1510,depth:.61,phase:2.3,face:-1,air:0},
  {type:'deer',x:6*SEGMENT+1080,depth:.73,phase:4.1,face:1,air:0},
  // Deer that share the dragons' hunting grounds.
  {type:'deer',x:4*SEGMENT+1400,depth:.62,phase:1.1,face:1,air:0},
  {type:'deer',x:5*SEGMENT+1600,depth:.66,phase:3.4,face:-1,air:0},
  {type:'deer',x:7*SEGMENT+1050,depth:.68,phase:2.6,face:1,air:0},
  {type:'dragon',x:5*SEGMENT+980,depth:.57,phase:1.5,face:-1,air:0},
  {type:'dragon',x:7*SEGMENT+1640,depth:.62,phase:3.8,face:1,air:0},
  {type:'dragon',x:4*SEGMENT+1950,depth:.55,phase:5.1,face:-1,air:0},
  // Lanternfall stable: a tethered group of three travel horses.
  {type:'horse',x:3*SEGMENT+1370,depth:.72,phase:.4,face:1,air:0,tied:true,coat:'#80583c'},
  {type:'horse',x:3*SEGMENT+1510,depth:.75,phase:2.2,face:-1,air:0,tied:true,coat:'#a56e45'},
  {type:'horse',x:3*SEGMENT+1650,depth:.71,phase:4.4,face:1,air:0,tied:true,coat:'#5f5149'},
  // Trail horse at the foot of Dragonspine.
  {type:'horse',x:11*SEGMENT+350,depth:.7,phase:1.3,face:1,air:0,coat:'#4a3a33'}
];
const mission={flowers:0,flowersNeeded:6,restroom:false,horseRegions:new Set(),complete:false};
let toast={text:'',until:0};
let clock=.31, elapsed=0, last=performance.now();
const lerp=(a,b,k)=>a+(b-a)*k;
const mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const rgb=a=>`rgb(${a.map(v=>Math.round(v)).join(',')})`;
const rgba=(a,alpha)=>`rgba(${a.map(v=>Math.round(v)).join(',')},${alpha})`;
const fill=col=>{c.fillStyle=col;};
function circle(x,y,r,col){fill(col);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function oval(x,y,rx,ry,col){fill(col);c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function poly(col,...p){fill(col);c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();}
function box(x,y,w,h,col){fill(col);c.fillRect(x,y,w,h);}
function regionAt(x){const w=wrap(x);return w>=0&&w<WORLD?Math.floor(w/SEGMENT):0;}
function groundColor(x){
  const wx=wrap(x), p=(wx>=0&&wx<WORLD?wx:0)/SEGMENT, i=Math.floor(p), f=p-i, a=regions[i].ground, b=regions[(i+1)%regions.length].ground;
  const blend=f<.13?mix(regions[(i+regions.length-1)%regions.length].ground,a,(f+.04)/.17):f>.87?mix(a,b,(f-.87)/.17):a;
  return blend;
}
const groundY=d=>horizon+14+d*(H-horizon-34);

function drawSky(){
  const phase=clock*4, i=Math.floor(phase), k=phase-i;
  const keysSky=[[[7,12,34],[34,44,82]],[[77,93,159],[252,166,133]],[[76,157,213],[206,237,245]],[[72,50,112],[246,131,103]]];
  const a=keysSky[i],b=keysSky[(i+1)%4];
  const g=c.createLinearGradient(0,0,0,horizon*1.12);
  g.addColorStop(0,rgb(mix(a[0],b[0],k)));g.addColorStop(1,rgb(mix(a[1],b[1],k)));
  box(0,0,W,H,g);
  const daylight=(1-Math.cos(clock*Math.PI*2))/2;
  c.globalAlpha=Math.max(0,(.88-daylight)*1.45);
  for(const s of stars){const tw=.55+.45*Math.sin(elapsed*1.8+s[3]);circle(s[0]*W,s[1]*horizon*.84,s[2]*tw,'#fff');}
  c.globalAlpha=1;
  for(const [phase,col,size] of [[clock-.25,'#fff0b0',38],[clock+.25,'#e8efff',25]]){
    const ang=((phase+1)%1)*Math.PI*2;if(Math.sin(ang)<=0)continue;
    const x=W*.5-Math.cos(ang)*W*.43,y=horizon-Math.sin(ang)*horizon*.79;
    const halo=c.createRadialGradient(x,y,size*.2,x,y,size*3.6);halo.addColorStop(0,col+'99');halo.addColorStop(1,col+'00');
    fill(halo);c.beginPath();c.arc(x,y,size*3.6,0,Math.PI*2);c.fill();circle(x,y,size,col);
  }
  // Soft drifting cloud banks.
  c.globalAlpha=.17+daylight*.38;
  for(let j=0;j<8;j++){
    const x=((j*331+elapsed*(8+j%3)-hero.x*.025)%(W+260)+W+260)%(W+260)-130;
    const y=38+(j*71)%(horizon*.43), cloud='#fff';
    oval(x,y,73,18,cloud);oval(x-24,y-11,38,23,cloud);oval(x+25,y-8,37,21,cloud);oval(x+51,y+1,34,15,cloud);
  }
  c.globalAlpha=1;return daylight;
}
function ridge(parallax,base,amp,color,daylight,layer){
  const step=54,off=hero.x*parallax;
  for(let sx=-(off%step)-step;sx<W+step;sx+=step){
    const n=Math.floor((sx+off)/step), wave=Math.sin(n*12.9898+layer*31.7)*.5+.5;
    const h=amp*(.36+.64*wave), top=base-h, width=h*(1.1+wave*.45);
    const col=mix([12,20,43],color,.28+daylight*.72);
    poly(rgb(col),sx-width,base,sx,top,sx+width,base);
    if(layer===0&&h>amp*.69){poly(rgba(mix([90,106,148],[246,249,255],daylight),.42),sx-width*.19,top+h*.27,sx,top,sx+width*.21,top+h*.28,sx+width*.04,top+h*.22,sx-width*.04,top+h*.34);}
  }
}
function drawBackdrop(daylight){
  ridge(.035,horizon*.99,H*.36,[93,111,164],daylight,0);
  ridge(.09,horizon*.99,H*.26,[66,110,133],daylight,1);
  ridge(.2,horizon*1.01,H*.16,[60,119,104],daylight,2);
  // Atmospheric veil gives distant forms depth.
  const haze=c.createLinearGradient(0,horizon*.66,0,horizon*1.13);
  haze.addColorStop(0,'#d9edff00');haze.addColorStop(1,`rgba(220,238,235,${.1+daylight*.13})`);
  box(0,horizon*.65,W,horizon*.5,haze);
}
function drawGround(){
  const g=c.createLinearGradient(0,horizon,0,H);g.addColorStop(0,'#96b778');g.addColorStop(.12,'#6f995b');g.addColorStop(1,'#203a35');box(0,horizon,W,H-horizon,g);
  for(let x=0;x<W;x+=5)box(x,horizon,6,H-horizon,rgba(groundColor(hero.x+x-W/2),.74));
  const shade=c.createLinearGradient(0,horizon,0,H);shade.addColorStop(0,'#ffffff18');shade.addColorStop(.4,'#102b2030');shade.addColorStop(1,'#07131e66');box(0,horizon,W,H-horizon,shade);
  // glimmering lake tucked into the Mirrorwater Reach.
  const lakeX=wrap(2.52*SEGMENT-hero.x+WORLD/2)-WORLD/2+W/2;
  if(lakeX>-1200&&lakeX<W+1200){
    const ly=groundY(.16), ry=groundY(.35)-ly;
    const water=c.createLinearGradient(0,ly-ry,0,ly+ry);water.addColorStop(0,'#9ae6e8');water.addColorStop(.48,'#398bb5');water.addColorStop(1,'#174e77');
    oval(lakeX,ly,950,ry,water);
    for(let j=0;j<52;j++){
      const x=lakeX-790+(j*149)%1580+Math.sin(elapsed*1.2+j)*22;
      const y=ly-ry*.72+(j*31)%(ry*1.44);
      box(x,y,18+(j%6)*8,1+(j%2),`rgba(221,250,255,${.12+(j%5)*.055})`);
    }
  }
  // Desert/canyon mesas on the far horizon.
  const ri=regionAt(hero.x), kind=regions[ri].kind;
  if(kind==='desert'||kind==='canyon'){
    for(let j=0;j<7;j++){
      const x=((j*283-hero.x*.12)%(W+250)+W+250)%(W+250)-100;
      const mh=H*(.1+(j%3)*.045), base=horizon+H*.02;
      poly(kind==='desert'?'#b77766aa':'#713f48bb',x-95,base,x-70,base-mh*.55,x-42,base-mh,x+12,base-mh*.75,x+58,base-mh*.95,x+86,base-mh*.28,x+110,base);
    }
  }
}
function drawTree(x,y,s,kind,p,night){
  c.save();c.translate(x,y);c.scale(s,s);
  const sway=Math.sin(elapsed*1.3+p.phase)*2.5;
  if(kind==='tree'||kind==='willow'||kind==='marshTree'){
    box(-5,-46,10,46,kind==='marshTree'?'#4b3d39':'#664530');
    if(kind==='willow'){
      circle(sway,-72,35,'#477c61');circle(-24+sway,-61,24,'#558e69');circle(23+sway,-61,26,'#3e7158');
      for(let i=-2;i<=2;i++)box(i*12+sway,-64,3,34,'#8db785aa');
    }else{
      circle(sway,-76,36,kind==='marshTree'?'#315f56':'#3b8149');circle(-25+sway,-58,27,kind==='marshTree'?'#477866':'#4e9a50');circle(27+sway,-59,28,kind==='marshTree'?'#2f6b5d':'#367b43');
      circle(sway-8,-92,19,kind==='marshTree'?'#679779':'#73b957');
    }
  } else if(kind==='pine'||kind==='snowpine'){
    box(-5,-19,10,19,'#503d34');
    for(let i=0;i<4;i++){
      const yy=-18-i*26,w=35-i*6;
      poly(kind==='snowpine'?'#38636b':i%2?'#236849':'#1b583f',-w,yy,0,yy-50,w,yy);
      if(kind==='snowpine')poly('#f2f8ff',-w*.48,yy-28,0,yy-50,w*.48,yy-28);
    }
  }
  c.restore();
}
function drawProp(p,x,y,s,night){
  c.save();c.translate(x,y);c.scale(s,s);
  const k=p.kind, sway=Math.sin(elapsed*1.6+p.phase)*3;
  if(!['flower','pebble','ice'].includes(k))oval(0,0,k==='house'?57:27,6,'#07131e35');
  if(k==='tree'||k==='willow'||k==='marshTree'||k==='pine'||k==='snowpine')drawTree(0,0,1,k,p,night);
  else if(k==='restroom'){
    // Small village washroom with a clear WC sign, door and tiled roof.
    box(-39,-54,78,54,'#e8dfca');box(-33,-48,66,48,'#f3ead7');
    poly('#477c82',-47,-51,0,-88,47,-51);poly('#5c9b9c',-47,-51,0,-88,7,-51);
    box(-9,-31,18,31,'#6a5745');box(17,-42,16,15,'#f8f3e7');
    c.fillStyle='#375e65';c.font='bold 8px system-ui';c.textAlign='center';c.fillText('WC',25,-32);
    box(-37,-46,6,3,'#d7c59e');
  }else if(k==='stable'){
    // Timber stable, deep open bays and a hanging lantern.
    box(-76,-67,152,67,'#76533c');box(-68,-59,136,59,'#bd976c');
    for(let bx=-50;bx<=50;bx+=50)box(bx,-57,4,57,'#76533c');
    poly('#684640',-84,-65,0,-112,84,-65);poly('#a9644d',-84,-65,0,-112,8,-65);
    box(-16,-47,33,47,'#493b33');box(-9,-39,18,39,'#725238');
    c.shadowColor='#ffc86b';c.shadowBlur=night?12:0;box(59,-54,9,12,'#ffd37c');c.shadowBlur=0;
  }else if(k==='house'){
    box(-44,-57,88,57,'#e7cba0');box(-38,-51,76,49,'#f0d8ad');
    poly('#884a46',-55,-53,0,-101,55,-53);poly('#b36c58',-55,-53,0,-101,7,-53);
    box(-9,-34,19,34,'#684733');circle(5,-18,1.5,'#e8bd73');
    const glow=night?'#ffd57a':'#88b9c4';c.shadowColor=glow;c.shadowBlur=night?20:0;box(-33,-43,17,17,glow);box(17,-43,17,17,glow);c.shadowBlur=0;
    box(49,-39,3,39,'#4b382b');circle(51,-43,7,night?'#ffb14f':'#d97053');
  }else if(k==='lantern'){
    box(-2,-58,4,58,'#594333');c.shadowColor='#ffbe5c';c.shadowBlur=night?22:7;box(-8,-48,16,20,night?'#ffc65d':'#e9b969');c.shadowBlur=0;poly('#694b39',-11,-49,0,-57,11,-49);
  }else if(k==='cactus'){
    fill('#397b51');c.beginPath();c.roundRect(-9,-73,18,73,8);c.fill();c.beginPath();c.roundRect(-29,-48,12,37,6);c.fill();box(-23,-49,18,9,'#397b51');c.beginPath();c.roundRect(15,-40,12,32,6);c.fill();box(7,-40,17,9,'#397b51');
    for(let j=0;j<5;j++)box(-2+j%2*8,-60+j*10,1,3,'#c4d68a');
  }else if(k==='spire'){
    poly('#954f4d',-49,0,-34,-71,-21,-105,-5,-66,8,-89,22,-50,43,0);poly('#b97160',-22,-12,-9,-73,-4,-35,11,-67,22,-16,15,0);
    box(-40,-5,82,5,'#744746');
  }else if(k==='reed'){
    for(let j=-3;j<=3;j++){box(j*5+sway,-29-(j&1)*9,2,30+(j&1)*9,'#477b59');oval(j*5+sway,-33-(j&1)*9,3,7,'#9a6941');}
  }else if(k==='fern'){
    for(let j=-3;j<=3;j++)poly(j%2?'#68a76b':'#438257',0,0,j*7,-14-Math.abs(j)*2,j*11,-19-Math.abs(j)*2,j*5,-9);
  }else if(k==='duneRock'||k==='pebble'){
    const size=k==='pebble'?8:22;oval(0,-size*.3,size,size*.48,k==='pebble'?'#c49c70':'#796965');oval(-size*.22,-size*.43,size*.43,size*.24,k==='pebble'?'#e1c28f':'#aa8376');
  }else if(k==='ice'){
    poly('#c7efff',-10,0,-7,-22,0,-39,9,-21,12,0);poly('#ffffff99',-5,-7,-3,-25,0,-33,0,-9);
  }else if(k==='flower'){
    box(-1,-12,2,12,'#47854a');circle(0,-14,4,`hsl(${p.hue},78%,67%)`);circle(0,-14,1.5,'#fff0b0');
  }
  c.restore();
}
// Realistic quadrupeds: stride follows ground speed, jointed legs, grazing when idle.
function drawQuadruped(x,y,s,a,k){
  const dt=Math.min(.05,Math.max(0,elapsed-(a._t??elapsed)));
  if(dt>0){const raw=a.ridden?(hero.moving?520:0):Math.abs(wrap(a.x-a._x+WORLD/2)-WORLD/2)/dt;
    a._v=lerp(a._v||0,Math.min(raw,600),.2);a._g=((a._g||0)+a._v*dt/(a._v>120?120:42))%1;}
  a._t=elapsed;a._x=a.x;
  const v=a._v||0,run=v>120,move=Math.min(1,v/12),g=a._g||0,H=k.leg;
  const bob=run?Math.sin(g*Math.PI*2)*3:Math.sin(elapsed*2+a.phase)*.6;
  const line=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();};
  const leg=(hx,off,front,col)=>{
    const p=(g+off)%1,duty=run?.4:.65,amp=(run?17:9)*move;let fx=hx,lift=0;
    if(p<duty)fx+=amp*(1-2*p/duty);else{const q=(p-duty)/(1-duty);fx+=amp*(2*q-1);lift=Math.sin(q*Math.PI)*(run?13:6)*move;}
    const top=-H+bob,kx=(hx+fx)/2+(front?1+lift*.7:-5-lift*.3),ky=-H*.45-lift*.6;
    line(col,k.thick,hx,top,kx,ky);line(col,k.thick*.5,kx,ky,fx,-lift-3);line('#241c19',k.thick*.65,fx-1,-lift-2,fx+2,-lift-1);
  };
  c.save();c.translate(x,y);c.scale(s*a.face,s);c.lineCap='round';c.lineJoin='round';
  oval(0,0,k.len+14,6,'#06131d44');
  leg(-k.len+3,run?.1:.5,false,k.dark);leg(k.len-2,run?.6:.75,true,k.dark);
  c.save();c.translate(0,bob);
  const by=-H-6,sw=Math.sin(elapsed*3+a.phase)*3+(run?-8:0);
  if(k.deer){poly(k.coat,-k.len-6,by-8,-k.len-16,by-12+sw*.5,-k.len-9,by);oval(-k.len-6,by-1,5,8,'#f3e7cf');}
  else poly(k.mane,-k.len-9,by-9,-k.len-22,by-4+sw,-k.len-24,by+24+sw,-k.len-14,by+14,-k.len-9,by+1);
  oval(0,by,k.len,k.girth,k.coat);oval(-k.len+6,by-2,k.girth,k.girth+2,k.coat);oval(k.len-5,by,k.girth-2,k.girth+1,k.coat);
  oval(0,by+k.girth*.55,k.len*.75,k.girth*.35,k.belly);
  // Neck and head lower to graze now and then
  const graze=!a.ridden&&!a.tied&&!a.mode&&v<8&&Math.sin(elapsed*.5+a.phase)>.2;
  a._h=lerp(a._h||0,graze?1:0,.06);
  c.translate(k.len-6,by-5);c.rotate(a._h*(k.deer?1.75:1.6));
  poly(k.coat,-10,0,8,-30,19,-36,17,-22,8,9);
  if(!k.deer)poly(k.mane,-11,-1,6,-33,17,-39,13,-28,0,-10);
  poly(k.coat,10,-37,20,-40,34,-23,31,-18,22,-22,12,-25);oval(31,-21,4.5,4,k.muzzle);
  poly(k.coat,12,-36,9,-50,17,-39);poly(k.dark,16,-38,18,-50,22,-38);
  circle(20,-32,1.8,'#14100e');circle(33,-21,1,'#14100e');
  if(k.deer&&a.phase<3){line('#d8bd91',2.4,15,-39,8,-54,12,-66);line('#d8bd91',2,8,-54,0,-61);line('#d8bd91',2,10,-60,18,-67);}
  c.restore();
  leg(-k.len+8,run?0:0,false,k.coat);leg(k.len-7,run?.5:.25,true,k.coat);
  if(a.ridden){oval(-1,by-k.girth+1,15,5,'#4f3d31');poly('#bd3e48',-12,by-k.girth,9,by-k.girth,12,by-k.girth+7,-11,by-k.girth+7);}
  else if(a.tied)line('#d9c7a3',1.4,k.len+12,by-18,k.len+22,0);
  c.restore();
}
function drawDeer(x,y,s,d,night){drawQuadruped(x,y,s,d,{deer:true,leg:36,len:20,girth:11,thick:6,coat:'#a96f43',dark:'#704a31',belly:'#e8d3ae',muzzle:'#4a352a'});}
function drawHorse(x,y,s,h,night){drawQuadruped(x,y,s,h,{leg:35,len:26,girth:15,thick:9,coat:h.coat||'#875a3d',dark:'#503727',belly:'#a8784f',mane:'#2b211d',muzzle:'#3d2d25'});}
// Behaviour: call updateDragon(d, dt) once per frame, per dragon (dt in seconds).
function updateDragon(d,dt){
  if(d.ridden||d.air>.18){d.move=0;d.run=0;d.v=0;return;}
  d.v=d.v||0; d.gait=d.gait||Math.random(); d.timer=(d.timer||0)-dt; d.calm=(d.calm||0)-dt;
  let gap=hero.x-d.x;
  if(typeof WORLD!=='undefined')gap=((gap%WORLD)+WORLD*1.5)%WORLD-WORLD/2;
  const near=Math.abs(gap)<180;
  // Decide once per approach: sometimes it bolts, sometimes it holds its ground.
  if(near&&!d.wasNear&&d.calm<=0&&Math.random()<.65){d.mode='run';d.timer=1.5+Math.random()*1.5;d.dir=gap>0?-1:1;}
  d.wasNear=near;
  if(d.timer<=0){
    if(d.mode==='run')d.calm=3;
    const r=Math.random();
    d.mode=r<.05?'run':r<.55?'walk':'idle';
    d.dir=Math.random()<.5?-1:1; d.timer=1.5+Math.random()*3;
  }
  const target=d.mode==='run'?250:d.mode==='walk'?45:0;
  d.v+=(target-d.v)*Math.min(1,dt*(target>d.v?5:3));
  d.x+=d.v*(d.dir||1)*dt; d.face=d.dir||d.face||1;
  d.move=Math.min(1,d.v/35); d.run=Math.max(0,Math.min(1,(d.v-60)/140));
  d.gait=(d.gait+d.v*dt/(40+d.run*80))%1; // stride matches ground speed
}

function drawDragon(x,y,s,d,night){
  const air=d.air||0, open=Math.min(1,air/.18), move=open?0:d.move||0, run=d.run||0;
  const gait=d.gait||0, flap=Math.sin(elapsed*7+d.phase), breath=Math.sin(elapsed*2+d.phase);
  const bob=move?Math.sin(gait*Math.PI*(run>.5?2:4))*(1.5+run*5):breath;
  const line=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();};

  const leg=(hx,off,col,front)=>{
    const p=(gait+off)%1, duty=.65-run*.25, amp=(13+run*9)*move;
    let fx=hx, lift=0;
    if(p<duty)fx+=amp*(1-2*p/duty);                       // foot planted
    else{const q=(p-duty)/(1-duty);fx+=amp*(2*q-1);lift=Math.sin(q*Math.PI)*(7+run*9)*move;} // swing
    const hipY=-30+bob, fy=-lift-open*10, kx=(hx+fx)/2+(front?-6:8), ky=(hipY+fy)/2+2;
    line(col,11,hx,hipY,kx,ky);line(col,7,kx,ky,fx,fy-2);
    line(col,5,fx-2,fy-2,fx+8,fy-1);
    for(let i=0;i<3;i++)poly('#e8dfc0',fx+5+i*3,fy-3,fx+10+i*3,fy,fx+5+i*3,fy);
  };
  const wing=(bone,skin,dx)=>{
    const m=(a,b)=>a+(b-a)*open;
    const sx=-3+dx, sy=-46+bob, ex=sx+m(-15,-14), ey=sy+m(-24,-52+flap*18),
      tx=sx+m(-48,-72), ty=sy+m(2,-62+flap*55);
    poly(skin,sx,sy,ex,ey,tx,ty,m(sx-36,tx+18),m(sy+6,ty+40),m(sx-24,sx-42),m(sy+4,sy-8),m(sx-12,sx-22),m(sy+10,sy+8));
    line(bone,5,sx,sy,ex,ey,tx,ty);line(bone,2,ex,ey,m(sx-30,tx+18),m(sy+5,ty+40));
  };

  c.save();c.translate(x,y);c.scale(s*d.face,s);c.lineCap='round';c.lineJoin='round';
  oval(0,0,45*(1-air*.4),7,`rgba(5,15,28,${.28*(1-air*.7)})`);
  c.translate(0,-air*108/s);

  // Far side first, for depth
  wing('#1d3a35','#4d7556',10);
  leg(-12,.5,'#1f3d36',false);leg(20,run>.5?.6:.75,'#1f3d36',true);

  // Tail sways as a chain, lifting when it runs
  let px=-24,py=-35+bob;
  for(let i=1;i<=8;i++){
    const nx=-24-i*7, ny=-35+bob+i*(2.2-run*2)+Math.sin(elapsed*(2+run*6)-i*.6+d.phase)*i*.7;
    line('#37685b',18-i*2,px,py,nx,ny);poly('#8ab77a',px,py-8+i*.7,nx+3,ny-13+i,nx,ny-6+i*.7);
    px=nx;py=ny;
  }

  // Body, belly and scales
  oval(-3,-35+bob,29,16+breath*.6,'#37685b');oval(1,-28+bob,22,8,'#a9c58a');
  for(let i=0;i<5;i++)line('#7fa26c',1.5,-12+i*7,-32+bob,-14+i*7,-23+bob);
  for(let i=0;i<14;i++)oval(-23+(i%7)*7+(i>6?3:0),-43+bob+(i>6?6:0),2.5,1.8,'#4d7f68');

  leg(-18,0,'#37685b',false);leg(14,run>.5?.5:.25,'#37685b',true);

  // Neck stretches forward when running
  const hx=44+run*10, hy=-68+run*17+bob*.6+breath;
  poly('#37685b',10,-45+bob,hx-14,hy-4,hx-2,hy+9,27,-29+bob);
  line('#a9c58a',4,25,-31+bob,hx-5,hy+8);
  poly('#8b604a',hx-6,hy-5,hx-20,hy-20,hx+1,hy-9);
  poly('#c49a6c',hx,hy-6,hx-9,hy-23,hx+7,hy-7);
  const jaw=run*6;
  poly('#2c5348',hx-3,hy+3,hx+20,hy+5+jaw,hx+2,hy+10);
  poly('#4d7961',hx-9,hy-3,hx+3,hy-9,hx+23,hy-1,hx+21,hy+4,hx-2,hy+7);
  c.shadowColor='#ffd76b';c.shadowBlur=night?10:0;circle(hx+4,hy-3,2.6,'#ffd76b');c.shadowBlur=0;
  oval(hx+4,hy-3,.8,2.2,'#17251f');circle(hx+19,hy,1.2,'#17251f');

  wing('#294b43','#6e9f77',0);
  if(d.ridden){oval(-2,-50+bob,16,5,'#443c32');poly('#d7ac55',-11,-53+bob,9,-53+bob,11,-48+bob,-10,-48+bob);}
  c.restore();
}

function drawMountPrompt(text){
  c.save();c.font='600 14px system-ui, sans-serif';c.textAlign='center';
  const width=c.measureText(text).width+30,x=W/2,y=H-44;
  c.fillStyle='rgba(10,18,27,.74)';c.beginPath();c.roundRect(x-width/2,y-20,width,34,10);c.fill();
  c.fillStyle='#fff4d5';c.fillText(text,x,y+2);c.restore();
}

function waterAt(x,depth){
  const lakeX=(wrap(x)-2.52*SEGMENT)/950;
  return Math.abs(lakeX)<.96&&depth>.17&&depth<.35;
}
function spawnSplash(x,depth,size=1){
  const drops=[];for(let i=0;i<13;i++){
    const angle=(i/13)*Math.PI*2+rand()*.24,speed=(25+rand()*72)*size;
    drops.push({angle,speed,r:1+rand()*2.1});
  }
  waterSplashes.push({x,depth,age:0,duration:.9,size,drops});
}
function drawWaterSplashes(){
  for(const splash of waterSplashes){
    const age=splash.age, progress=age/splash.duration;
    const dx=wrap(splash.x-hero.x+WORLD/2)-WORLD/2, px=W/2+dx,y=groundY(splash.depth);
    const fade=Math.max(0,1-progress), radius=(9+progress*48)*splash.size;
    c.save();c.globalAlpha=fade*.78;c.strokeStyle='#d8fbff';c.lineWidth=2.4*(1-progress)+.4;
    c.beginPath();c.ellipse(px,y,radius,radius*.3,0,0,Math.PI*2);c.stroke();
    c.globalAlpha=fade*.82;c.fillStyle='#bcefff';
    for(const drop of splash.drops){
      const travel=drop.speed*age, xx=px+Math.cos(drop.angle)*travel;
      const yy=y+Math.sin(drop.angle)*travel-58*age*age;
      c.beginPath();c.ellipse(xx,yy,drop.r*.72,drop.r*1.35,drop.angle,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
}

// Press F to swing the sword.
let slashAt=-9;
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat)slashAt=elapsed;});

let guard=0,guardClock=0;
function drawHero(x,y,s,lift=0){
  if(window.twShelterPose&&window.twShelterPose(x,y,s,lift))return;
  oval(x,y,25*s*(1-Math.min(hero.z/420,.6)),6*s,'#06131d55');
  c.save();c.translate(x,y-hero.z*s-lift);c.scale(s*hero.face,s);
  const riding=!!hero.mount, moving=hero.moving||hero.z>0;
  const swing=!riding&&hero.moving&&!hero.z?Math.sin(hero.step)*9:0;
  const bob=swing?Math.abs(Math.cos(hero.step))*2:Math.sin(elapsed*2)*.8;
  const line=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();};
  c.lineCap='round';c.lineJoin='round';

  // Dust kicked up while walking
  if(swing)for(let i=0;i<4;i++){const k=(elapsed*2+i/4)%1;
    circle(-12-k*30,-3-k*10,2+k*5,`rgba(225,205,165,${.5*(1-k)})`);}

  // Legs and steel boots
  const legs=riding?[[-5,-25,-14,-15,-19,-8],[5,-25,14,-15,19,-8]]
    :[[-6,-26,-6+swing*.5,-14,-6+swing,-3],[6,-26,6-swing*.5,-14,6-swing,-3]];
  for(const [a,b,d,e,f,g] of legs){line('#46526b',8,a,b,d,e,f,g);line('#9aa7bd',5,d,e,f,g);line('#2b2f3f',6,f,g,f+6,g);}

  c.translate(0,-bob);
  // Billowing crimson cape
  const wave=Math.sin(elapsed*7)*(moving?9:3), len=moving?52:27;
  poly('#7e1f33',-6,-57,-len,-34+wave,-len+6,-12-wave*.4,-5,-22);
  poly('#b52e43',-6,-57,-len+9,-40+wave,-14,-20,-3,-24);

  // Armour, tabard and belt
  poly('#8d9ab1',-14,-55,14,-55,12,-25,-12,-25);
  poly('#c8d2e2',-12,-54,0,-54,-2,-28,-10,-28);
  poly('#2f4f9e',-8,-48,8,-48,11,-16,0,-21,-11,-16);
  line('#ffd04f',3,0,-43,0,-27);line('#ffd04f',3,-5,-38,5,-38);
  line('#5b3a29',4,-11,-29,11,-29);

  // Shield on the back arm. It eases forward only while V (Shield on phone) is held.
  const gdt=Math.max(0,Math.min(.05,elapsed-guardClock));guardClock=elapsed;
  guard+=((keys.KeyV&&!(hero.hp<=0)?1:0)-guard)*Math.min(1,gdt*16);if(guard<.01)guard=0;
  const shield=()=>{
    line('#8d9ab1',7,-11,-49,-18+guard*28,-36-guard*2);
    c.save();c.translate(-21.5+guard*37,-36-guard*3);c.scale(1+guard*.12,1+guard*.12);c.translate(21.5,36);
  poly('#e9c46a',-31,-48,-12,-48,-13,-31,-21.5,-21,-30,-31);
  poly('#2f4f9e',-28,-45,-15,-45,-16,-32,-21.5,-26,-27,-32);
  circle(-21.5,-37,3,'#ffd04f');
    c.restore();};
  if(!guard)shield();

  // Helmet with visor and plume
  const p=Math.sin(elapsed*6)*(moving?5:2);
  poly('#d7384f',0,-83,-8,-96,-27,-91+p,-33,-76+p,-18,-83,-6,-78);
  circle(1,-69,14,'#aebbd0');poly('#aebbd0',-13,-69,15,-69,13,-56,-11,-56);
  circle(-3,-74,5,'#dfe7f3');
  line('#171b2b',4,3,-69,14,-69);line('#6d7890',2,8,-65,8,-58);
  line('#ffd04f',2,-12,-63,13,-63);

  // Sword arm, with slash trail
  const k=(elapsed-slashAt)/.28, hit=k>=0&&k<1;
  const angle=hit?-.9+k*3.3:.55+swing*.02;
  line('#9aa7bd',7,10,-49,19,-37);
  c.save();c.translate(19,-37);
  if(hit){c.strokeStyle=`rgba(255,250,220,${1-k})`;c.lineWidth=9;c.beginPath();
    c.arc(0,0,35,-2.47,angle-1.57);c.stroke();}
  c.rotate(angle);
  c.shadowColor='#bfe8ff';c.shadowBlur=hit?16:5;
  poly('#eef6ff',-3,-7,-3,-38,0,-46,3,-38,3,-7);c.shadowBlur=0;
  line('#ffd04f',4,-8,-7,8,-7);line('#5b3a29',4,0,-5,0,5);circle(0,7,3,'#ffd04f');
  circle(0,0,4.5,'#7b869d');
  c.restore();
  if(guard)shield();
  c.restore();
}

function showToast(text,duration=2.4){toast={text,until:elapsed+duration};}
function nearestFlower(limit=96){
  let best=null,bestDistance=limit;
  for(const p of props){if(p.kind!=='flower'||p.picked)continue;
    const dx=wrap(p.x-hero.x+WORLD/2)-WORLD/2, distance=Math.hypot(dx,(p.d-hero.depth)*260);
    if(distance<bestDistance){bestDistance=distance;best=p;}
  }
  return best;
}
function collectFlower(p){
  if(!p||p.picked)return false;p.picked=true;mission.flowers++;
  showToast(`Wildflower gathered · ${Math.min(mission.flowers,mission.flowersNeeded)}/${mission.flowersNeeded}`);
  updateMissionCompletion();return true;
}
function updateMissionCompletion(){
  mission.complete=mission.flowers>=mission.flowersNeeded&&mission.restroom&&mission.horseRegions.size>=3;
  if(mission.complete&&!mission.announced){mission.announced=true;showToast('Journey mission complete — the trail is yours!',4);}
}
function nearLandmark(point,radius=120){
  const dx=wrap(point.x-hero.x+WORLD/2)-WORLD/2;
  return Math.hypot(dx,(point.depth-hero.depth)*260)<radius;
}
function checkFlowerTouch(){
  const p=nearestFlower(28);if(p)collectFlower(p);
}
function drawNavigationHUD(){
  // Mission journal panel.
  const left=14,top=14,pw=Math.min(282,W-28),ph=132;
  c.save();c.fillStyle='rgba(10,20,29,.76)';c.beginPath();c.roundRect(left,top,pw,ph,14);c.fill();
  c.strokeStyle='rgba(255,255,255,.13)';c.stroke();
  c.fillStyle='#f4d88d';c.font='700 10px system-ui,sans-serif';c.textAlign='left';c.fillText('FIELD JOURNAL  ·  ACTIVE MISSION',left+14,top+21);
  c.fillStyle='#f5f4e9';c.font='600 12px system-ui,sans-serif';
  c.fillText(`Gather wildflowers  ${Math.min(mission.flowers,mission.flowersNeeded)}/${mission.flowersNeeded}`,left+14,top+46);
  c.fillText(`Visit village restroom  ${mission.restroom?'✓':'○'}`,left+14,top+69);
  c.fillText(`Ride stable horse across lands  ${Math.min(mission.horseRegions.size,3)}/3`,left+14,top+92);
  const barX=left+14,barY=top+108,barW=pw-28;
  c.fillStyle='rgba(255,255,255,.15)';c.beginPath();c.roundRect(barX,barY,barW,7,4);c.fill();
  const progress=Math.min(1,(mission.flowers/mission.flowersNeeded+(mission.restroom?1:0)+Math.min(mission.horseRegions.size,3)/3)/3);
  c.fillStyle=mission.complete?'#f4d88d':'#8ad9b1';c.beginPath();c.roundRect(barX,barY,barW*progress,7,4);c.fill();
  // Compact top-right compass and biomes strip map.
  const panelW=Math.min(204,W-28),panelH=188,px=W-panelW-14,py=14;
  c.fillStyle='rgba(10,20,29,.76)';c.beginPath();c.roundRect(px,py,panelW,panelH,14);c.fill();
  c.strokeStyle='rgba(255,255,255,.13)';c.stroke();
  const cx=px+panelW/2,cy=py+51,heading=Math.abs(hero.depth-(hero.prevDepth??hero.depth))>.001?(hero.depth>(hero.prevDepth??hero.depth)?Math.PI:0):(hero.face>0?Math.PI/2:-Math.PI/2);
  c.fillStyle='#f4d88d';c.font='700 10px system-ui,sans-serif';c.textAlign='center';c.fillText('COMPASS',cx,py+18);
  c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1;c.beginPath();c.arc(cx,cy,25,0,Math.PI*2);c.stroke();
  c.fillStyle='rgba(255,255,255,.75)';c.font='600 8px system-ui,sans-serif';c.fillText('N',cx,cy-30);c.fillText('S',cx,cy+36);c.fillText('W',cx-34,cy+3);c.fillText('E',cx+34,cy+3);
  c.save();c.translate(cx,cy);c.rotate(heading);poly('#ffce72',0,-20,-5,7,0,3,5,7);c.restore();
  const mapY=py+102,mapX=px+12,mapW=panelW-24,mapH=27,segW=mapW/regions.length;
  c.fillStyle='#e9f2eb';c.font='700 9px system-ui,sans-serif';c.fillText('WORLD ROUTE',cx,py+90);
  regions.forEach((r,i)=>{c.fillStyle=rgb(r.ground);c.fillRect(mapX+i*segW,mapY,segW-1,mapH);});
  const local=Math.min(regions.length-.01,wrap(hero.x)/SEGMENT), dotX=mapX+(local/regions.length)*mapW;
  c.fillStyle='#fff2a8';c.beginPath();c.arc(dotX,mapY+mapH/2,4,0,Math.PI*2);c.fill();
  const villageX=mapX+(3.5/regions.length)*mapW;
  c.fillStyle='#ffe1a5';c.fillRect(villageX-1,mapY-4,2,5);
  c.fillStyle='rgba(240,244,238,.72)';c.font='10px system-ui,sans-serif';c.textAlign='left';
  c.fillText(regions[regionAt(hero.x)].name,px+12,py+151);
  c.fillText(`X ${Math.round(wrap(hero.x))}   Y ${Math.round(hero.depth*100)}%`,px+12,py+169);
  c.restore();
  if(toast.until>elapsed){
    c.save();c.globalAlpha=Math.min(1,(toast.until-elapsed)*2);c.font='600 13px system-ui,sans-serif';c.textAlign='center';
    const tw=c.measureText(toast.text).width+34,tx=W/2,ty=py+panelH+23;
    c.fillStyle='rgba(10,20,29,.8)';c.beginPath();c.roundRect(tx-tw/2,ty-17,tw,32,10);c.fill();c.fillStyle='#fff4d5';c.fillText(toast.text,tx,ty+3);c.restore();
  }
}
function nearestMount(){
  let best=null, bestDistance=155;
  for(const animal of creatures){if(animal===hero.mount)continue;
    const dx=wrap(animal.x-hero.x+WORLD/2)-WORLD/2;
    const distance=Math.hypot(dx,(animal.depth-hero.depth)*260);
    if(distance<bestDistance){bestDistance=distance;best=animal;}
  }
  return best;
}
function update(dt){
  const wasAirborne=hero.z>0||(hero.mount?.type==='dragon'&&hero.mount.air>.12);
  const ax=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
  const ay=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
  const speed=(keys.ShiftLeft||keys.ShiftRight)?445:230;
  hero.prevDepth=hero.depth;
  if(hero.mount){
    const mount=hero.mount;
    const mountSpeed=mount.type==='horse'?(keys.ShiftLeft||keys.ShiftRight?900:620):mount.type==='deer'?(keys.ShiftLeft||keys.ShiftRight?720:480):(keys.ShiftLeft||keys.ShiftRight?680:410);
    hero.x+=ax*mountSpeed*dt;hero.depth=Math.max(.08,Math.min(.94,hero.depth+ay*dt*.66));
    if(ax)hero.face=ax;hero.moving=!!(ax||ay);hero.step+=dt*mountSpeed/20;
    mount.x=hero.x;mount.depth=hero.depth;mount.face=hero.face;mount.ridden=true;
    if(mount.type==='horse'){
      mission.horseRegions.add(regionAt(hero.x));
      updateMissionCompletion();
    }
    if(mount.type==='dragon'){
      if(keys.Space&&!flightLock)mount.flying=!mount.flying;
      flightLock=!!keys.Space;
      mount.air=lerp(mount.air,mount.flying?.92:0,1-Math.exp(-dt*1.35));
      hero.z=0;
    }else{mount.air=0;hero.z=0;}
    if(keys.KeyE&&!interactionLock){
      interactionLock=true;mount.ridden=false;hero.mount=null;
      hero.z=mount.type==='dragon'?mount.air*70:0;hero.vz=mount.type==='dragon'?70:0;
    }
  }else{
    if(ax)hero.face=ax;hero.x+=ax*speed*dt;hero.depth=Math.max(.06,Math.min(1,hero.depth+ay*dt*.72));
    hero.moving=!!(ax||ay);hero.step+=dt*speed/24;
    if(keys.Space&&!hero.z)hero.vz=440;
    hero.vz-=1050*dt;if(keys.Space&&hero.vz< -85)hero.vz=-85;
    hero.z=Math.max(0,hero.z+hero.vz*dt);if(!hero.z)hero.vz=0;
    if(keys.KeyE&&!interactionLock){
      interactionLock=true;
      const flower=nearestFlower(72);
      if(flower)collectFlower(flower);
      else if(nearLandmark(landmarks.restroom,125)){mission.restroom=true;showToast('Restroom visited · mission progress updated');updateMissionCompletion();}
      else {
        const animal=nearestMount();
        if(animal){hero.mount=animal;animal.ridden=true;animal.tied=false;hero.x=animal.x;hero.depth=animal.depth;hero.face=animal.face;hero.z=0;hero.vz=0;
          showToast(animal.type==='horse'?'Stable horse mounted · ride across the lands':`Mounted ${animal.type}`);
          if(animal.type==='dragon')animal.flying=true;}
      }
    }
    // Wild creatures amble through their home biome until approached.
    for(const animal of creatures){
      if(animal===hero.mount)continue;
      if(!animal.tied)animal.x+=Math.sin(elapsed*.32+animal.phase)*(animal.type==='deer'?13:animal.type==='horse'?5:8)*dt;
      animal.air=lerp(animal.air,0,dt*2);
    }
  }
  if(!keys.KeyE)interactionLock=false;
  if(!keys.Space)flightLock=false;
  checkFlowerTouch();
  if(nearLandmark(landmarks.restroom,82)&&!mission.restroom){mission.restroom=true;showToast('Lanternfall restroom discovered');updateMissionCompletion();}
  const wet=waterAt(hero.x,hero.depth);
  const mountLow=!hero.mount||hero.mount.type!=='dragon'||hero.mount.air<.12;
  const landedInWater=wasAirborne&&mountLow;
  if(wet&&mountLow&&(!hero.waterContact||landedInWater)){
    spawnSplash(hero.x,hero.depth,hero.mount?.type==='deer'?1.35:1);
    if(hero.mount?.type==='deer')spawnSplash(hero.x+hero.face*18,hero.depth,1.15);
    if(hero.mount?.type==='dragon')spawnSplash(hero.x,hero.depth,1.5);
  }
  hero.waterContact=wet&&mountLow;
  for(let i=waterSplashes.length-1;i>=0;i--){waterSplashes[i].age+=dt;if(waterSplashes[i].age>=waterSplashes[i].duration)waterSplashes.splice(i,1);}
  // Keep the traveler on the near bank of the lake unless airborne or mounted.
  const lake=(wrap(hero.x)-2.52*SEGMENT)/950;
  // The lake can be entered; swimming and drowning are handled in lifeline.js.
  clock=(clock+dt/360)%1;
}
function drawAtmosphere(night,kind){
  if(night){const tint=c.createLinearGradient(0,0,0,H);tint.addColorStop(0,'rgba(14,18,67,.25)');tint.addColorStop(1,'rgba(12,20,49,.43)');box(0,0,W,H,tint);}
  const isSnow=kind==='snow', isMarsh=kind==='marsh';
  if(isSnow||night||isMarsh){
    for(const m of motes){
      const x=(m[0]*W+Math.sin(elapsed*.7+m[3])*26+W)%W;
      if(isSnow){const y=(m[1]*H+elapsed*(20+m[2]*38))%H;circle(x,y,1+m[2]*1.8,'#f5fbff');}
      else if(isMarsh||m[2]<.43){const y=horizon+m[1]*(H-horizon)+Math.sin(elapsed*1.5+m[3])*14;
        const col=isMarsh?'#7bffdc':'#ffe58a';c.shadowColor=col;c.shadowBlur=9;circle(x,y,1.4+m[2]*1.4,`${col}${Math.floor((.45+.5*Math.sin(elapsed*2+m[3]))*255).toString(16).padStart(2,'0')}`);c.shadowBlur=0;}
    }
  }
  // Atmospheric foreground vignette.
  const v=c.createRadialGradient(W*.5,H*.45,H*.2,W*.5,H*.5,H*.8);v.addColorStop(.65,'#08132000');v.addColorStop(1,'#08132066');box(0,0,W,H,v);
}
function frame(now){
  const dt=Math.min((now-last)/1000,.045);last=now;elapsed+=dt;update(dt);
  // On a standalone island only the island scene is drawn; the mainland is not simulated or rendered at all.
  if(window.skyIsland){drawNavigationHUD();requestAnimationFrame(frame);return;}
  const daylight=drawSky();drawBackdrop(daylight);drawGround();
  const visible=[];for(const p of props){if(p.kind==='flower'&&p.picked)continue;const dx=wrap(p.x-hero.x+WORLD/2)-WORLD/2;if(Math.abs(dx)<W*.62+120)visible.push({kind:'prop',p,x:W/2+dx,d:p.d});}
  for(const animal of creatures){if(animal===hero.mount)continue;const dx=wrap(animal.x-hero.x+WORLD/2)-WORLD/2;if(Math.abs(dx)<W*.65+140)visible.push({kind:'mount',animal,x:W/2+dx,d:animal.depth});}
  visible.push({kind:'hero',d:hero.depth});if(hero.mount)visible.push({kind:'mount',animal:hero.mount,x:W/2,d:hero.depth});
  visible.sort((a,b)=>a.d-b.d||(a.kind==='hero'?1:-1));
  const biome=regions[regionAt(hero.x)],night=daylight<.36;
  for(const o of visible){const y=groundY(o.d),s=.62+o.d*.57;
    if(o.kind==='hero')drawHero(W/2,y,s,hero.mount?(hero.mount.type==='dragon'?hero.mount.air*114:32):0);
    else if(o.kind==='mount'){if(o.animal.type==='deer')drawDeer(o.x,y,s,o.animal,night);else if(o.animal.type==='horse')drawHorse(o.x,y,s,o.animal,night);else drawDragon(o.x,y,s,o.animal,night);}
    else drawProp(o.p,o.x,y,s*o.p.s,night);
  }
  drawWaterSplashes();
  drawAtmosphere(night,biome.kind);
  if(title&&title.textContent!==biome.name)title.textContent=biome.name;
  drawNavigationHUD();
  if(hero.mount){drawMountPrompt(hero.mount.type==='deer'?'Riding deer · E to dismount':hero.mount.type==='horse'?'Riding horse · E to dismount':'Dragon flight · Space to land · E to dismount');}
  else {const flower=nearestFlower(72),nearby=nearestMount();
    const shelter=typeof nearestShelter==='function'?nearestShelter(155):null;
    const fishing=typeof nearFishingWater==='function'&&nearFishingWater();
    if(shelter)drawMountPrompt('E to enter shelter · F to search cache');
    else if(fishing)drawMountPrompt('F to fish at this water');
    else if(flower)drawMountPrompt('E to pluck flower · walk close to gather');
    else if(nearLandmark(landmarks.restroom,130))drawMountPrompt('E to rest at the village restroom');
    else if(nearby)drawMountPrompt(`Press E to ride ${nearby.type==='deer'?'the deer':nearby.type==='horse'?'a stable horse':'the dragon'}`);
  }
  requestAnimationFrame(frame);
}
// Start only once every script has loaded, so the first frame never meets a missing layer.
addEventListener('DOMContentLoaded',()=>requestAnimationFrame(frame));

// Moored ship and cliff scene, lifelike NPCs and princess, climbing, rabbits, ancient map. Load last.
const SK=['#e8c4a0','#c98f64','#8d5a3b','#f0cfae'],HR=['#3a2418','#c9a24a','#d9d9de','#7a3b21','#1c1410'],CL=[['#4f8f6b','#2f5a44'],['#9a5a8c','#5e3455'],['#c9873c','#7d5120'],['#3f77a8','#27496a'],['#a8453f','#6a2a26']];
let pWalk=0,prevPx=0,pSay={text:'',until:0},pTimer=3,perch=null,bellAt=-9;
const ship={helm:0,helmT:0,mast:0,mastT:0,sail:0,sailT:0,anchor:1,anchorT:1,lamp:1,lampT:1};
const LC=[{id:'bell',o:-140,name:'Ship’s bell'},{id:'helm',o:-40,name:'Helm wheel'},{id:'mast',o:50,name:'Mast gear lever'},{id:'sail',o:135,name:'Sail winch lever'},{id:'anchor',o:200,name:'Anchor winch'},{id:'lamp',o:245,name:'Lantern rope'}];

// Detailed townsfolk
function person(x,y,s,id,face,o={}){
  const sk=SK[id%4],hr=HR[id%5],[c1,c2]=CL[id%5],t=elapsed,walk=o.walk?Math.sin(t*7+id)*7:0,br=Math.sin(t*2+id)*.8,talk=o.talk?Math.sin(t*9)*4:0;
  const wave=o.cheer?-14-Math.abs(Math.sin(t*5+id))*14:Math.max(0,Math.sin(t*.7+id*3))*-8+talk;
  c.save();c.translate(x,y);c.scale(s*face,s);oval(0,0,17,4,'#0004');
  stroke('#3b2c22',7,-4,-27,-4+walk,-5);stroke('#3b2c22',7,5,-27,5-walk,-5);stroke('#241a14',7,-4+walk,-4,3+walk,-3);stroke('#241a14',7,5-walk,-4,12-walk,-3);
  stroke(c2,6,-9,-48+br,-13,-30);                                   // back arm
  poly(c1,-12,-26,-10,-52+br,10,-52+br,13,-26);poly(c2,-12,-30,13,-30,13,-26,-12,-26);box(-12,-35,25,4,'#5a3b24');box(-2,-36,5,6,'#d8ad4c');
  poly(c2,-10,-52+br,0,-45+br,10,-52+br,4,-55+br,-4,-55+br);
  const p=o.prop??id%6;
  if(p===0){stroke('#7a5532',3,16,-4,17,-70);stroke('#7a5532',3,17,-70,23,-66);}
  if(p===2){stroke('#7a5532',2,15,-30,15,-42);box(10,-48,10,12,'#ffd36b');}
  if(p===4)stroke('#6a4a30',3,15,-2,15,-68);
  if(p===5){stroke('#6a4a30',3,15,-26,22,-44);box(17,-50,12,7,'#777');}
  stroke(c1,6,9,-48+br,15,-36+wave*.4,16,-28+wave);circle(16,-27+wave,3.2,sk);      // front arm and hand
  if(p===1){oval(18,-24,10,5,'#a9774a');for(let i=0;i<3;i++)circle(14+i*4,-28,2.5,['#e0607a','#ffd36b','#8fd36b'][i]);}
  if(p===3){oval(18,-20,6,9,'#b9794a');box(15,-31,6,5,'#8a5c38');}
  box(-2,-58+br,5,7,sk);circle(0,-65+br,10,sk);circle(-9.5,-65+br,2.2,sk);
  const st=id%4;
  if(st===0){poly(hr,-11,-66+br,-8,-79+br,8,-79+br,11,-66+br,6,-70+br,-6,-70+br);}
  else if(st===1){poly('#8a5c38',-16,-70+br,0,-84+br,16,-70+br);box(-17,-71+br,34,4,'#6a4228');}
  else if(st===2){poly(c2,-12,-62+br,-9,-81+br,9,-81+br,12,-60+br,5,-66+br,-5,-66+br);}
  else{poly(hr,-11,-67+br,0,-80+br,11,-67+br);poly(hr,-8,-58+br,0,-50+br,8,-58+br,4,-62+br,-4,-62+br);}
  circle(4,-66+br,1.6,'#1b1410');stroke('#7a4a3a',1.3,3,-60+br,7,-60.5+br+(o.talk?Math.abs(talk)*.2:0));stroke('#b8896a',1.4,8,-65+br,9.5,-63+br);
  c.restore();
}
drawTeller=function(t){
  const x=W/2+off(t.x,hero.x);if(x<-60||x>W+60)return;const y=groundY(t.d),s=.58+t.d*.5;
  person(x,y,s,t.i,hero.x<t.x?-1:1,{prop:t.i%6,talk:talking===t});
  c.fillStyle='#ffe29a';c.font='bold 16px system-ui';c.textAlign='center';c.fillText('💬',x,y-92*s+Math.sin(elapsed*3)*3);
};

// A princess who really moves
lady=function(x,y,s=1){
  const t=elapsed,fol=princess==='following',ride=fol&&hero.mount,mv=fol&&!ride?pWalk:0,sw=Math.sin(t*8)*mv,br=Math.sin(t*2)*.8,sway=Math.sin(t*1.6)*2,caged=princess==='caged';
  c.save();c.translate(x,y);c.scale(s*(fol?hero.face:-1),s);if(!ride)oval(0,0,17,4,'#0004');
  stroke('#5a3420',8,-5,-58+br,-12-mv*5,-44,-14-mv*8+sway,-24+sway*.5);stroke('#5a3420',6,-6,-50,-15-mv*9,-30,-12-mv*7+sway,-16);
  if(ride){stroke('#e9c8a0',5,0,-14,12,-6);poly('#d9568c',-9,-30,9,-30,24,-4,12,0,-9,-4);stroke('#f6e7d0',3,12,-6,18,-4);}
  else{stroke('#f1d8bc',3.5,-3,-14,-3+sw*5,-2);stroke('#f1d8bc',3.5,3,-14,3-sw*5,-2);stroke('#8a3b6a',4,-3+sw*5,-2,2+sw*5,-1);stroke('#8a3b6a',4,3-sw*5,-2,8-sw*5,-1);
    poly('#d9568c',-8,-37+br,8,-37+br,17+sw*1.5,-8,-17-sw*1.5,-8);poly('#f08ab4',-3,-37+br,3,-37+br,7+sw,-8,-7-sw,-8);
    for(let i=-2;i<=2;i++)circle(i*7+sw,-7+Math.sin(t*4+i)*1.2,2.6,'#d9568c');}
  poly('#b7396f',-7,-49+br,7,-49+br,6,-33,-6,-33);box(-6,-36,12,2.5,'#ffd54a');
  if(caged){stroke('#b7396f',4,-5,-47,-12,-58);stroke('#b7396f',4,5,-47,12,-58);circle(-12,-59,2.6,'#f0c3a0');circle(12,-59,2.6,'#f0c3a0');}
  else if(princess==='home'){stroke('#b7396f',4,-5,-47,-7,-34);stroke('#b7396f',4,5,-47,13,-61-Math.abs(Math.sin(t*5))*6);circle(13,-63-Math.abs(Math.sin(t*5))*6,2.6,'#f0c3a0');}
  else if(ride){stroke('#b7396f',4,-5,-47,-12,-36);stroke('#b7396f',4,5,-47,14,-40);circle(15,-40,2.5,'#f0c3a0');}
  else{stroke('#b7396f',4,-5,-47,-7-sw*4,-33);stroke('#b7396f',4,5,-47,9+sw*4,-34);circle(-7-sw*4,-32,2.5,'#f0c3a0');circle(9+sw*4,-33,2.5,'#f0c3a0');}
  box(-2,-56+br,4,7,'#f0c3a0');circle(1,-61+br+Math.abs(sw)*.5,9,'#f0c3a0');
  poly('#5a3420',-9,-62+br,-3,-72+br,9,-66+br,9,-60+br,3,-66+br,-4,-62+br);poly('#ffd54a',-5,-70+br,-4,-77+br,-1,-72+br,2,-78+br,4,-71+br,7,-67+br);
  circle(5,-61+br,1.4,'#222');stroke('#b04a5a',1.2,3,-57+br,6,-57.5+br);c.restore();
};
const SAYS=['Brave knight, please take me to Lanternfall Village.','Lanternfall Village is where I’ll be safe. Please lead me there.','Take me to Lanternfall Village, and I’ll follow you.'];

// Climbing
const CLIMB={tree:95,pine:95,willow:100,marshTree:95,snowpine:95,deadTree:80,house:92,clanHut:62,tower:104,wall:52,keep:165,ironwoodTree:118,guildWorkshop:150,guildRestShelter:112};
const climbable=()=>props.find(p=>CLIMB[p.kind]&&!p.harvested&&Math.abs(off(p.x,hero.x))<70&&Math.abs(p.d-hero.depth)<.2);
const busy=()=>!window.lumenStarted||hero.hp<=0||interior||inCave||onTower||tourAt!==null;
addEventListener('keydown',e=>{
  if((e.code!=='KeyR'&&e.code!=='KeyH')||e.repeat||busy()||hero.mount)return;
  if(perch){perch=null;e.stopImmediatePropagation();return;}
  const p=climbable();
  if(p){perch={p,h:CLIMB[p.kind]*(p.s||1),t0:elapsed};hero.face=Math.sign(off(p.x,hero.x))||hero.face;showToast(`You climb up. ${touch?'Tap Down or Jump':'Press R, H or Space'} to climb down`,3);e.stopImmediatePropagation();}
  else if(e.code==='KeyH'){showToast('Nothing close enough to climb',2);e.stopImmediatePropagation();}
},true);

// Rabbits and the hunters of the plains
const burrows=[7*SEGMENT+2350,8*SEGMENT+260,8*SEGMENT+950,8*SEGMENT+1600,8*SEGMENT+2300,9*SEGMENT+250,0*SEGMENT+60];
const mkHare=(i)=>{const b=burrows[i%burrows.length];return{x:b+(i%3)*90-60,d:.3+(i*.13)%.5,face:1,st:'graze',t:2+i%4,b,hop:0,i,gone:0};};
let hares=Array.from({length:12},(_,i)=>mkHare(i));
function hareUpdate(h,dt){
  if(h.gone>0){h.gone-=dt;if(h.gone<=0){Object.assign(h,mkHare(h.i));}return;}
  const near=[Math.abs(off(h.x,hero.x))<340&&Math.abs(h.d-hero.depth)<.5?hero.x:null,...clan.filter(m=>!m.down&&!m.inside&&Math.abs(off(h.x,m.x))<150).map(m=>m.x)].find(v=>v!==null);
  if(h.st==='hidden'){h.t-=dt;if(h.t<0&&near===undefined){h.st='graze';h.t=3;}return;}
  if(h.st==='graze'||h.st==='alert'){
    h.t-=dt;if(near!==undefined&&h.st==='graze'){h.st='alert';h.t=.12;h.threat=near;}
    else if(h.st==='alert'&&h.t<0){h.st='run';h.t=3.2;h.dir=off(h.b,h.x)>0?1:-1;if(Math.sign(off(h.threat,h.x))===h.dir&&Math.abs(off(h.b,h.x))<260)h.dir*=-1;}
    else if(h.st==='graze'&&h.t<0){h.t=2+Math.random()*3;if(Math.random()<.4){h.face*=-1;h.x+=h.face*20;}}
    return;}
  h.t-=dt;h.hop+=dt*14;h.x+=h.dir*320*dt;h.face=h.dir;h.d=Math.max(.12,Math.min(.9,h.d+Math.sin(h.hop*.9+h.i)*dt*.9));
  if(Math.abs(off(h.b,h.x))<25){h.st='hidden';h.t=5+Math.random()*4;h.x=h.b;}else if(h.t<0)h.st='graze',h.t=2;
}
function drawHare(h){
  if(h.gone>0||h.st==='hidden'&&false)return;const x=W/2+off(h.x,hero.x);if(x<-40||x>W+40)return;
  const y=groundY(h.d),s=(.55+h.d*.5)*1.45,run=h.st==='run',nib=h.st==='graze'&&Math.sin(elapsed*9+h.i)>.2,hop=run?Math.abs(Math.sin(h.hop))*14:0;
  if(h.st==='hidden'){c.save();c.translate(x,y);c.scale(s,s);oval(0,0,12,4,'#2a1c14');if(Math.sin(elapsed*3+h.i)>.6){circle(2,-4,2,'#e8e0d0');}c.restore();return;}
  c.save();c.translate(x,y-hop*s);c.scale(s*h.face,s);if(!hop)oval(0,hop,9,2.5,'#0004');
  const st=run?5:0;oval(-4,-8,8,6,'#b99a76');oval(3,-9,6,5,'#c7aa86');circle(-11,-9,3,'#f4efe4');
  stroke('#9a7c5a',3,-3,-6,-9-st,-1);stroke('#9a7c5a',3,5,-5,9+st,-1);
  circle(8+(nib?1:0),-10+(nib?3:0),4,'#c7aa86');const e=h.st==='alert'?-4:run?3:Math.sin(elapsed*3+h.i)*1.5;
  stroke('#c7aa86',2.4,7,-13,4+e,-22);stroke('#c7aa86',2.4,9,-13,9+e,-23);circle(10,-10+(nib?3:0),1,'#1b1410');c.restore();
}

// Everything that updates
const lvNew=window.lumenGame.newRun,lvResume=window.lumenGame.resume;
const lvReset=()=>{perch=null;hares=Array.from({length:12},(_,i)=>mkHare(i));Object.assign(ship,{helmT:0,mastT:0,sailT:0,anchorT:1,lampT:1});pSay.until=0;pTimer=3;};
window.lumenGame.newRun=window.lumenGame.restart=()=>{lvNew();lvReset();};
window.lumenGame.resume=()=>{const ok=lvResume();if(ok)lvReset();return ok;};
const lvUpdate=update;
update=function(dt){
  lvUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0){perch=null;return;}
  for(const k of ['helm','mast','sail','anchor','lamp'])ship[k]=lerp(ship[k],ship[k+'T'],Math.min(1,dt*3));
  const pv=Math.abs(pPos.x-prevPx)/Math.max(dt,.001);prevPx=pPos.x;pWalk=lerp(pWalk,pv>20&&!hero.mount?1:0,Math.min(1,dt*8));
  if(princess==='following'&&!onTower&&!inCave&&(pTimer-=dt)<0){pTimer=11;pSay={text:SAYS[Math.floor(Math.random()*SAYS.length)],until:elapsed+4.5};}
  if(perch){const q=perch;
    if(hero.mount||Math.abs(off(hero.x,q.p.x))>60||(keys.Space&&elapsed-q.t0>1))perch=null;
    else{hero.depth=lerp(hero.depth,q.p.d,Math.min(1,dt*6));hero.z=q.h*Math.min(1,(elapsed-q.t0)/.9);hero.vz=0;}}
  for(const h of hares)hareUpdate(h,dt);
  for(const m of clan){
    if(m.down||(clanMood==='hostile'&&Math.abs(off(m.x,hero.x))<300)){m.hunt=null;continue;}
    if(!m.hunt&&Math.random()<dt*.12)m.hunt=hares.find(h=>!h.gone&&h.st==='graze'&&Math.abs(off(h.x,m.x))<320&&Math.abs(off(h.x,m.home))<420)||null,m.huntT=7;
    const h=m.hunt;if(!h)continue;
    if(h.gone>0||h.st==='hidden'||(m.huntT-=dt)<0){m.hunt=null;continue;}
    const g=off(h.x,m.x);m.face=Math.sign(g)||1;m.moving=true;m.d=lerp(m.d,h.d,dt*2);
    if(Math.abs(g)>90)m.x+=m.face*230*dt;
    else if(!(m.spearAt>elapsed)){m.spearAt=elapsed+2.4;m.jab=elapsed;
      if(Math.random()<.3){h.gone=30;m.hunt=null;showToast('A clan hunter caught a rabbit',2);}else{h.st='alert';h.t=0;h.threat=m.x;}}
  }
};

// Drawing
const lvHero=drawHero;
drawHero=function(x,y,s,lift=0){
  const world=!inCave&&!onTower;
  if(world)for(const h of hares)if(h.d<=hero.depth)drawHare(h);
  if(perch&&elapsed-perch.t0<.9){const top=hero.z*s;stroke('#7a5532',3,x-9,y,x-9,y-top);stroke('#7a5532',3,x+9,y,x+9,y-top);for(let r=0;r<top;r+=16)stroke('#a9774a',2.5,x-9,y-r,x+9,y-r);}
  lvHero(x,y,s,lift);
  if(world)for(const h of hares)if(h.d>hero.depth)drawHare(h);
};

// Ship scenes
const hullY=f=>f+(H-f)*.38;
function drawShipOutside(f,bob){
  const sx=W*.66,y=hullY(f)+bob,len=W*.31;
  poly('#5a3320',sx,y-6,sx+len,y-6,sx+len-34,y+46,sx+22,y+46);poly('#7a4a2b',sx,y-24,sx+len,y-24,sx+len-8,y-6,sx+4,y-6);
  for(let r=0;r<4;r++)stroke('#3b2012',1.4,sx+10-r*0,y-1+r*12,sx+len-10-r*4,y-1+r*12);
  for(let i=0;i<6;i++){circle(sx+36+i*(len-80)/5,y+8,7,'#e8d9b0');circle(sx+36+i*(len-80)/5,y+8,4.5,ship.lamp>.5?'#ffd36b':'#27465a');}
  box(sx,y-30,len,6,'#a9774a');for(let i=0;i<=14;i++)box(sx+4+i*(len-8)/14,y-46,3,16,'#8a5c38');box(sx,y-48,len,4,'#a9774a');
  const mx=sx+len*.45,mh=f-H*.0-hullY(f)+H*.42,ang=ship.mast*.6;
  stroke('#352117',13,mx,y-30,mx,y-30-mh);stroke('#a9774a',7,mx-1,y-31,mx-1,y-30-mh);
  stroke('#e2bd72',2,mx+3,y-31,mx+3,y-30-mh);
  for(let i=0;i<=7;i++){const yy=y-30-mh*i/7;box(mx-7,yy-2,14,3,i%2?'#d0a256':'#70472b');circle(mx,yy,2,'#efd28a');}
  stroke('#d8ad4c',3,mx-7,y-30-mh*.3,mx+7,y-30-mh*.3);
  const bx=Math.cos(ang)*mh*.34,by=Math.sin(ang)*mh*.1,top=y-30-mh*.72;
  stroke('#6a4a30',6,mx-bx,top-by,mx+bx,top+by);
  const sail=.25+ship.sail*.75,sailBottom=y-80+Math.sin(elapsed*2)*3;
  poly('#f4ead2dd',mx-bx*sail,top-by*sail+4,mx+bx*sail,top+by*sail+4,mx+bx*sail*.8,sailBottom,mx-bx*sail*.8,y-80);
  for(let i=1;i<5;i++){const q=i/5;stroke('#b9aa8e99',1.2,mx-bx*sail+(2*bx*sail)*q,top-by*sail+7,mx-bx*sail*.8+(1.6*bx*sail*.8)*q,sailBottom-2);}
  stroke('#8a6340',3,mx-bx*sail,top-by*sail+4,mx+bx*sail,top+by*sail+4);
  stroke('#8a6340',3,mx-bx*sail*.8,y-80,mx+bx*sail*.8,sailBottom);
  for(let i=0;i<5;i++){const q=i/4;circle(mx-bx*sail+(2*bx*sail)*q,top-by*sail+4,2.2,'#b78b50');}
  stroke('#d9c7a3',1.6,mx,top,mx-bx*sail*.8,y-80);stroke('#d9c7a3',1.6,mx,top,mx+bx*sail*.8,sailBottom);
  poly('#d9444f',mx,top-mh*.28,mx+34+Math.sin(elapsed*5)*5,top-mh*.28+8,mx,top-mh*.28+16);stroke('#4a3020',3,mx,top,mx,top-mh*.28);
  glow(sx+len-30,y-60,50,'#ffd36b');stroke('#d9c7a3',1.4,mx,top-mh*.28,sx+len,y-44);stroke('#d9c7a3',1.4,mx,top-mh*.28,sx,y-44);
  return {sx,y};
}
seaView=function(){
  if(aboard)return cabinView();
  const day=(1-Math.cos(clock*Math.PI*2))/2,f=groundY(.6),hz=H*.42,t=elapsed;
  drawSky();
  const g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,rgb(mix([30,56,100],[96,186,214],day)));g.addColorStop(1,'#0e3552');box(0,hz,W,H-hz,g);
  poly('#4d6f8e',W*.1,hz,W*.18,hz-26,W*.3,hz);poly('#5d7e5a',W*.55,hz,W*.62,hz-18,W*.72,hz);
  box(W*.88,hz-46,8,46,'#f1e7d4');poly('#c24b4b',W*.88-3,hz-46,W*.88+4,hz-58,W*.88+11,hz-46);glow(W*.88+4,hz-52,34,'#fff0b0');
  const gl=c.createLinearGradient(0,hz,0,hz+(H-hz)*.6);gl.addColorStop(0,'#fff2b855');gl.addColorStop(1,'#fff2b800');poly(gl,W*.7,hz,W*.8,hz,W*.9,H,W*.5,H);
  for(let l=0;l<5;l++){const y=hz+12+l*(H-hz)/6;c.strokeStyle=`rgba(225,248,255,${.12+l*.05})`;c.lineWidth=1.5+l*.5;c.beginPath();
    for(let x=0;x<=W;x+=14){const yy=y+Math.sin(x*.02+t*(1+l*.3))*(2+l*1.3);x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}
  for(let i=0;i<6;i++){const a=t*.5+i*1.1,gx=W*.45+Math.cos(a)*W*.22,gy=H*.18+Math.sin(a*1.4)*30+i*9;stroke('#fff',2,gx-9,gy+Math.sin(t*9+i)*4,gx,gy,gx+9,gy+Math.sin(t*9+i)*4);}
  const bob=Math.sin(t*1.3)*3,sh=drawShipOutside(f,bob);
  // pier and moorings
  box(W*.56,f+4,W*.14,8,'#8a5c38');for(let i=0;i<8;i++)box(W*.56+i*W*.017,f+4,2,8,'#5e3d25');for(const px of [W*.58,W*.66]){box(px,f+12,8,(hullY(f)+30-f),'#4a3020');}
  for(const bx of [W*.585,W*.665]){box(bx-5,f-16,10,20,'#3a2a20');circle(bx,f-17,7,'#4a3a2e');}
  const slack=Math.sin(t*1.3)*5;stroke('#d9c7a3',2.2,W*.665,f-14,sh.sx+20,sh.y-40+slack);stroke('#d9c7a3',2.2,W*.585,f-14,sh.sx+W*.31-14,sh.y-40+slack);
  stroke('#8a5c38',9,W*.7,f+3,sh.sx+40,sh.y-30);
  // foaming cliff base
  poly('#4f4742',0,f,W*.6,f,W*.57,H,0,H);poly('#6e625c',0,f,W*.6,f,W*.59,f+30,0,f+30);
  for(let i=0;i<9;i++)stroke('#3b3331',1.6,i*W*.065,f+30+(i*37)%90,i*W*.065+40,f+34+(i*37)%90);
  for(let i=0;i<14;i++)oval(W*.5+((i*29+t*20)%W*.12),H-(i%4)*10,16+i%3*6,5,'#f4fdffaa');
  box(0,f,W*.6,10,'#6fb35f');for(let i=0;i<70;i++){const gx=i*W*.0088,sw=Math.sin(t*1.8+i*.7)*4;stroke(i%3?'#5aa04c':'#79c25f',1.8,gx,f+4,gx+sw,f-9-(i%5)*3);if(i%9===0){circle(gx+sw,f-12,2.5,['#ffd36b','#ff8fb1','#fff'][i%3]);}}
  const cx=W*.3+Math.sin(t*.6)*50;box(cx,f-3,10,3,'#c4553a');stroke('#c4553a',1.5,cx-2,f-2,cx-5,f+1);stroke('#c4553a',1.5,cx+12,f-2,cx+15,f+1);
  box(W/2-330,f-6,50,30,'#2a2024');
  drawHero(W/2+off(hero.x,towerX),f,1.15,0);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText(`The Sea Cliff · ship on the right: ${useKey()} at the far end to board · dark path on the left: ${useKey()} to climb down`,W/2,24,W-20);
};
function cabinView(){
  const f=groundY(.6),t=elapsed,sx=o=>W/2+o;
  const wall=c.createLinearGradient(0,0,W,f);wall.addColorStop(0,'#59371f');wall.addColorStop(.52,'#80502b');wall.addColorStop(1,'#462919');box(0,0,W,H,'#28180f');box(0,0,W,f,wall);
  glow(W*.52,H*.18,Math.min(W,H)*.45,'#e5a653');
  // Sealed oak wall planks, vertical ribs, pegged joints and crown beams.
  for(let y=8;y<f;y+=25){const shade=(Math.floor(y/25)%2)?'#6b4226':'#75492a';box(0,y,W,22,shade);stroke('#3e2517',1.6,0,y+22,W,y+22);stroke('#b17c45',1,0,y+2,W,y+2);}
  for(let x=0;x<=W;x+=Math.max(92,W*.17)){box(x-8,0,16,f,'#4a2c1a');box(x-3,0,4,f,'#a8733c');box(x+5,0,2,f,'#302016');for(let y=35;y<f-20;y+=44){circle(x,y,2.4,'#d0a052');circle(x+4,y+2,1,'#6b4628');}}
  box(0,0,W,16,'#3b2417');box(0,14,W,5,'#c09253');
  for(let x=W*.12;x<W;x+=W*.25){poly('#4b2d19',x-10,0,x+10,0,x+3,31,x-4,31);circle(x,20,3,'#dab46b');}
  // Four closed, brass-rimmed portholes reveal the weather outside but seal the cabin.
  const portholeY=f*.38,pr=Math.min(W*.043,H*.071),pXs=[W*.16,W*.38,W*.62,W*.84];
  for(let i=0;i<pXs.length;i++){
    const px=pXs[i],py=portholeY+Math.sin(t*.4+i)*1.4;
    c.save();c.beginPath();c.arc(px,py,pr-5,0,Math.PI*2);c.clip();
    const glass=c.createLinearGradient(px-pr,py-pr,px+pr,py+pr);glass.addColorStop(0,'#b8e5eb');glass.addColorStop(.48,'#5cacc7');glass.addColorStop(1,'#174f72');c.fillStyle=glass;c.fillRect(px-pr,py-pr,pr*2,pr*2);
    poly('#627b72',px-pr,py+3,px-pr*.48,py-8,px-pr*.1,py-2,px+pr*.32,py-12,px+pr,py+2,px+pr,py+pr,px-pr,py+pr);
    for(let q=0;q<3;q++){const yy=py+pr*.3+q*5;stroke('#d7f4f5aa',1,px-pr,yy,px+pr,yy+Math.sin(t*1.6+q+i)*1.5);}
    oval(px-pr*.4,py-pr*.46,pr*.35,pr*.12,'#fff9dc55');c.restore();
    c.beginPath();c.arc(px,py,pr,0,Math.PI*2);c.strokeStyle='#392416';c.lineWidth=8;c.stroke();c.beginPath();c.arc(px,py,pr-3,0,Math.PI*2);c.strokeStyle='#d8ad5c';c.lineWidth=2.5;c.stroke();
    for(let b=0;b<8;b++){const a=b*Math.PI/4;circle(px+Math.cos(a)*(pr-4),py+Math.sin(a)*(pr-4),2.2,'#f0d58d');}
  }
  // Lantern, mounted securely beneath the roof.
  const lanternX=W*.91,lanternSwing=Math.sin(t*1.4)*2.5;stroke('#d8bd82',2,lanternX,0,lanternX+lanternSwing,35);box(lanternX-12+lanternSwing,34,24,31,'#49301c');box(lanternX-8+lanternSwing,39,16,20,'#edb853');glow(lanternX+lanternSwing,49,90,'#ffd36b');stroke('#d8ad5c',3,lanternX-14+lanternSwing,35,lanternX+14+lanternSwing,35);
  // Mast through the cabin with visible grain, collars and a brass gear window.
  const mx=sx(95),sway=Math.sin(t*1.3)*1.5,mast=c.createLinearGradient(mx-13,0,mx+13,0);mast.addColorStop(0,'#3b2418');mast.addColorStop(.35,'#a9753d');mast.addColorStop(.62,'#d0a05a');mast.addColorStop(1,'#4c2d1b');
  box(mx-13+sway,0,26,f,mast);stroke('#e0b36c',2,mx-3+sway,0,mx-3+sway,f);stroke('#3b2115',2,mx+8+sway,0,mx+8+sway,f);
  for(let yy=24;yy<f-120;yy+=76){box(mx-16+sway,yy,32,5,'#51301b');box(mx-16+sway,yy+2,32,1,'#dfb766');circle(mx+sway,yy+2,2,'#f2d68b');}
  for(let y=42;y<f-125;y+=83){stroke('#d4a15e',1.2,mx-7+sway,y,mx-3+sway,y-18);stroke('#d4a15e',1.2,mx+4+sway,y+21,mx+9+sway,y+4);}
  c.save();c.beginPath();c.rect(mx-18,f-110,36,30);c.clip();c.fillStyle='#d8ad4c';c.translate(mx+sway,0);for(let i=0;i<5;i++){const a=ship.mast*3+i*.9,xx=Math.sin(a)*13;if(Math.cos(a)>0)box(xx-2,f-110,4,30,'#d8ad4c');}c.restore();
  box(mx-20,f-114,40,5,'#59361f');box(mx-18,f-112,36,2,'#f0cf77');box(mx-20,f-82,40,5,'#59361f');box(mx-18,f-81,36,2,'#f0cf77');
  const ctl=(o)=>sx(o);
  // bell
  const bx=ctl(-140),bs=Math.sin((t-bellAt)*9)*Math.max(0,1-(t-bellAt)/2)*.5;stroke('#4a3020',4,bx-20,30,bx+20,30);c.save();c.translate(bx,30);c.rotate(bs);stroke('#999',2,0,0,0,18);poly('#d8ad4c',-14,48,-9,18,9,18,14,48);box(-16,46,32,5,'#b8891f');circle(0,54,3,'#555');c.restore();
  // helm
  const hx=ctl(-40),hy=f-70;box(hx-11,hy+8,22,62,'#513018');box(hx-6,hy+12,5,54,'#a8753b');box(hx-19,hy+66,38,7,'#d8ad4c');c.save();c.translate(hx,hy);c.rotate(ship.helm);circle(0,0,33,'#392317');circle(0,0,28,'#a8753e');circle(0,0,22,'#4a2b19');
  for(let i=0;i<8;i++){const a=i*Math.PI/4;stroke('#e1ba69',4,Math.cos(a)*7,Math.sin(a)*7,Math.cos(a)*39,Math.sin(a)*39);circle(Math.cos(a)*39,Math.sin(a)*39,4.5,'#e4bb63');circle(Math.cos(a)*39,Math.sin(a)*39,1.7,'#fff0b3');}circle(0,0,8,'#d8ad4c');circle(0,0,3,'#fff0b3');c.restore();
  // mast lever and sail lever
  const lever=(o,v,col)=>{const lx=ctl(o);box(lx-12,f-8,24,8,'#333');box(lx-3,f-34,6,28,'#222');c.save();c.translate(lx,f-10);c.rotate(v);stroke('#999',5,0,0,0,-58);circle(0,-60,7,col);c.restore();};
  lever(50,ship.mast*.7,'#d9444f');lever(135,-.6+ship.sail*1.2,'#4aa0d9');
  // anchor winch
  const ax=ctl(200);box(ax-24,f-60,48,10,'#444');box(ax-20,f-50,10,50,'#555');box(ax+10,f-50,10,50,'#555');box(ax-14,f-46,28,34,'#8a5c38');
  for(let i=0;i<6;i++)box(ax-14,f-46+((i*6+ship.anchor*40)%34),28,2,'#59361f');stroke('#777',3,ax+22,f-30,ax+30,f-6);
  for(let i=0;i<4;i++)oval(ax+30,f-4-i*0,5,3,'#888');
  // Deck-side stores, rope coils and carved details.
  const crateX=sx(-W*.36);box(crateX,f-58,56,50,'#57351e');box(crateX+4,f-54,48,42,'#9b6937');for(let i=0;i<3;i++)box(crateX+6+i*19,f-54,4,42,'#68401f');box(crateX+2,f-60,52,6,'#d0a054');stroke('#d0a054',2,crateX+8,f-47,crateX+48,f-47);circle(crateX+28,f-41,4,'#e2c279');
  const coilX=sx(W*.34),coilY=f-17;for(let i=0;i<4;i++){c.beginPath();c.ellipse(coilX,coilY-i*1.4,18-i*2,7-i*.5,0,0,Math.PI*2);c.strokeStyle=i%2?'#c79956':'#754722';c.lineWidth=3;c.stroke();}stroke('#d8b276',2,coilX+17,coilY-4,coilX+27,coilY-18);
  for(let i=0;i<6;i++){const xx=W*.12+i*W*.15;box(xx,f-4,2,4,'#d8ad4c');}
  // lantern rope
  const lx=ctl(245),sw=Math.sin(t*2)*3;stroke('#d9c7a3',2,lx,0,lx+sw,60);box(lx+sw-7,60,14,18,ship.lamp>.5?'#ffd36b':'#5a4a30');glow(lx+sw,70,ship.lamp*110,'#ffd36b');
  stroke('#d9c7a3',3,lx+sw*.6,78,lx+sw*.6,118);circle(lx+sw*.6,120,4,'#d9c7a3');
  box(W/2-330,f-80,50,80,'#241509');
  drawHero(sx(off(hero.x,towerX)),f,1.15,0);
  const g=off(hero.x,towerX),k=LC.find(k=>Math.abs(g-k.o)<44);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';
  c.fillText(k?.id==='helm'?`${useKey()}: take the helm · enter the enclosed cockpit`:k?`${useKey()}: ${k.name}`:`Aboard the moored ship · door on the left: ${useKey()} to go up on deck`,W/2,24,W-20);
}
function actControl(id){
  if(id==='bell'){bellAt=elapsed;showToast('Ding! Ding!',1);}
  else if(id==='helm'){ship.helmT+=Math.PI/2;showToast('You turn the helm. The ship is tied up and cannot sail.',2.5);}
  else if(id==='mast'){ship.mastT=ship.mastT>.3?-1:ship.mastT<-.3?0:1;showToast('The mast turns on its gear.',2);}
  else if(id==='sail'){ship.sailT=ship.sailT?0:1;showToast(ship.sailT?'Sail set. The ship is moored and stays in port.':'Sail furled.',2.5);}
  else if(id==='anchor'){ship.anchorT=ship.anchorT?0:1;showToast(ship.anchorT?'Anchor lowered.':'Anchor raised. Ropes still hold her fast.',2.5);}
  else{ship.lampT=ship.lampT?0:1;showToast(ship.lampT?'Lantern lit.':'Lantern out.',1.5);}
}
const lvUse=use;
use=function(){
  if(onTower&&aboard){const g=off(hero.x,towerX),k=LC.find(k=>Math.abs(g-k.o)<44);if(k){actControl(k.id);return true;}}
  return lvUse();
};

// HUD extras: dialogue, climb hint, readable ancient map
const lvHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  lvHUD();
  if(tourAt!==null)return;
  if(onTower&&!fort.item&&!fort.tree&&!fort.sea&&princess==='caged')bubble('Defeat the Black Knight, then take me to Lanternfall Village!',W/2+170,groundY(.6)-110);
  if(onTower||inCave)return;
  if(princess==='following'&&elapsed<pSay.until){const mounted=hero.mount;bubble(pSay.text,mounted?W/2:W/2+off(pPos.x,hero.x),(mounted?groundY(hero.depth)-150:groundY(pPos.d)-95));}
  if(!hero.mount&&!perch&&climbable()){c.save();c.font='600 13px system-ui';c.textAlign='center';const tx=`${touch?'Tap Climb':'R or H'} to climb this`,w=c.measureText(tx).width+24;
    c.fillStyle='#0a141de0';c.beginPath();c.roundRect(W/2-w/2,H-100,w,26,9);c.fill();c.fillStyle='#fff0c8';c.fillText(tx,W/2,H-82);c.restore();}
};
document.head.insertAdjacentHTML('beforeend',`<style>
#guide{background:radial-gradient(ellipse at center,#e6cf9d 0%,#c9a96a 70%,#8a6a3a 100%)!important;color:#3a2410!important;align-content:center;gap:10px!important;grid-template-columns:repeat(4,minmax(0,200px))!important;font-family:Georgia,'Times New Roman',serif!important;box-shadow:inset 0 0 90px #4a2e1280;overflow:auto}
#guide h2{grid-column:1/-1;margin:0;text-align:center;font:italic 700 28px Georgia,serif;color:#4a2a10;text-shadow:0 1px 0 #f4e4b8;letter-spacing:1px}
#guide .lvcard{display:flex;flex-direction:column;gap:3px;text-align:left!important;background:#f1e0b4!important;color:#3a2410!important;border:2px solid #8a6a3a!important;border-left:10px solid #8a6a3a!important;border-radius:4px!important;padding:10px 12px!important;text-shadow:none!important;font-size:16px;line-height:1.3;box-shadow:2px 3px 0 #5a3a1a55}
#guide .lvcard b{font-size:26px}#guide .lvcard em{font-size:13px;color:#8a2a1a;font-style:italic}#guide .lvcard.here{background:#f8e8b0!important;border-color:#a3342a!important;border-left-color:#a3342a!important}
#guide p{grid-column:1/-1;margin:0;text-align:center;font-style:italic;color:#4a2a10}
@media (max-width:699px),(max-height:499px){#guide{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;align-content:start}#guide h2{font-size:20px}#guide .lvcard{padding:6px 8px!important;font-size:12px}#guide .lvcard b{font-size:18px}#guide .lvcard em{font-size:10px}}
</style>`);
const lvMap=toggleMap;
toggleMap=function(){lvMap();if(guide.hidden)return;const here=regionAt(hero.x);
  guide.innerHTML='<h2>✦ Map of the Lumen Lands ✦</h2>'+regions.map((r,i)=>{const seen=Q.visited.includes(i);
    return `<div class="lvcard${i===here?' here':''}" style="border-left-color:${rgb(r.ground.map(v=>v*.75))}"><b>${seen?icons[i]:'❔'}</b><span>${i+1}. ${seen?r.name:'Uncharted'}</span>${i===here?'<em>📍 You are here</em>':''}${i===2&&hasMap?'<em>⚓ Sea Cliff and waterfall</em>':''}${i===7&&!seen?'<em>A cloak is rumoured</em>':''}</div>`;}).join('')+'<p>Tap anywhere to close the map</p>';};

// Help chart and the Android Climb button
helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>R or H</td><td>Climb</td><td>Climb a nearby tree, house or hut. Press again, or Jump, to climb down. On Android the Climb button sits beside the arrows (it turns gold when something is close, and reads Down while you are up). With nothing to climb, R still eats</td></tr><tr><td colspan="3">');
{const pad=document.getElementById('move');
  if(pad){pad.insertAdjacentHTML('beforeend','<button id="climbBtn" data-key="KeyH" style="grid-area:1/1" aria-label="Climb">Climb</button>');
    // index.html already wires every [data-key] button to keyboard events. This button used to get a second set of
    // listeners here, so one tap fired H twice: climb up, then straight back down. No extra listeners now.
    const cb=pad.lastElementChild,css=document.createElement('style');
    css.textContent='#climbBtn{border-color:#ffe29a!important;font-size:12px!important;transition:background .15s,transform .15s}#climbBtn.ready{background:#d9a93acc!important;color:#10183a!important;animation:climbPulse 1s infinite}#climbBtn.up{background:#3a8f6acc!important}@keyframes climbPulse{50%{transform:scale(1.12)}}';
    document.head.appendChild(css);
    setInterval(()=>{const up=!!perch,can=!up&&window.lumenStarted&&!hero.mount&&!busy()&&!!climbable();
      cb.textContent=up?'Down':'Climb';cb.classList.toggle('up',up);cb.classList.toggle('ready',!!can);},150);}}

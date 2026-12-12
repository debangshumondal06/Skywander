// Richer skies and landscapes, livelier water, and wandering storytellers. Load last.
const kindNow=()=>regions[regionAt(hero.x)].kind;
const mod=(v,m)=>((v%m)+m)%m;

const backdropBefore=drawBackdrop;
drawBackdrop=function(day){
  const k=kindNow();
  if(day<.35){ // aurora and a shooting star
    for(let band=0;band<3;band++){c.strokeStyle=['#5dffc230','#7ab8ff28','#c48bff22'][band];c.lineWidth=26-band*5;c.beginPath();
      for(let x=0;x<=W;x+=40){const y=horizon*(.16+band*.09)+Math.sin(x*.008+elapsed*.4+band*2)*28;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    const u=(elapsed%9)/.8;if(u<1){const x=W*.8-u*260,y=40+u*110;poly('#ffffffcc',x,y,x+50,y-23,x+2,y+2);}
  }else{ // sun rays and a distant skein of birds
    for(let i=0;i<5;i++){const x=W*(.1+i*.2)+Math.sin(elapsed*.2+i)*40;poly('#fff3c012',x,0,x+45,0,x-70,horizon,x-190,horizon);}
    const bx=mod(elapsed*22-hero.x*.02,W+300)-150;c.strokeStyle='#24324a99';c.lineWidth=1.6;
    for(let i=0;i<7;i++){const x=bx-Math.abs(i-3)*22,y=horizon*.24+(i-3)*9,f=Math.sin(elapsed*6+i)*4;c.beginPath();c.moveTo(x-7,y-f);c.lineTo(x,y);c.lineTo(x+7,y-f);c.stroke();}
  }
  backdropBefore(day);
  // wooded hills and drifting mist just above the horizon
  const g=regions[regionAt(hero.x)].ground,off1=hero.x*.35;
  for(let x=-mod(off1,34)-34;x<W+34;x+=34){const n=Math.floor((x+off1)/34),h=18+mod(n*37,31),col=rgb(mix([14,26,40],g,.25+day*.4));
    oval(x,horizon+8,32,h*.55,col);if(!['desert','canyon','snow'].includes(k))poly(col,x-11,horizon,x,horizon-h,x+11,horizon);}
  for(let i=0;i<5;i++)oval(mod(i*340+elapsed*9-hero.x*.2,W+500)-250,horizon-6+i%2*12,190,13,`rgba(235,245,255,${.07+day*.06})`);
};

const groundBefore=drawGround;
drawGround=function(){
  groundBefore();
  c.strokeStyle='rgba(222,190,135,.38)';c.lineCap='round';c.lineWidth=26;c.beginPath(); // the trail
  for(let x=-20;x<=W+40;x+=30){const y=groundY(.8)+Math.sin((hero.x+x-W/2)*.004)*14;x<0?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();
  for(let i=0;i<90;i++){const x=mod(i*173-hero.x,W+60)-30,d=mod(i*.381,1),y=groundY(d),s=.5+d;
    c.strokeStyle=i%4?'#ffffff26':'#00000030';c.lineWidth=1.4;c.beginPath();c.moveTo(x-4*s,y-6*s);c.lineTo(x,y);c.lineTo(x+3*s+Math.sin(elapsed*2+i)*2,y-8*s);c.stroke();}
};

// Water: taller splashes, wading ripples and leaping fish
const splashDraw=drawWaterSplashes;
let fishAt=2,wadeAt=0,leaps=[];
drawWaterSplashes=function(){
  splashDraw();
  for(const p of waterSplashes){const u=p.age/p.duration,x=W/2+off(p.x,hero.x),y=groundY(p.depth),z=p.size;
    c.strokeStyle=`rgba(225,250,255,${1-u})`;c.lineWidth=1.5;
    for(const r of [.5,1.4]){c.beginPath();c.ellipse(x,y,u*70*z*r,u*18*z*r,0,0,Math.PI*2);c.stroke();}
    for(let i=-3;i<=3;i++)oval(x+i*(5+u*13)*z,y-Math.sin(u*Math.PI)*(44-Math.abs(i)*8)*z,2.5*z,6*z*(1-u)+1,`rgba(200,240,255,${1-u})`);}
  for(const f of leaps){const u=f.t/.9,x=W/2+off(f.x,hero.x)+u*50,y=groundY(f.d)-Math.sin(u*Math.PI)*48;
    c.save();c.translate(x,y);c.rotate((u-.5)*2.2);oval(0,0,10,4,'#ffb067');poly('#ff8a4c',-8,0,-16,-6,-16,6);circle(6,-1,1,'#222');c.restore();}
};

// Storytellers on the quiet stretches of the trail
const tellers=[
 [0,1150,'Pip the shepherd',['My grandmother saw one knight hold the old bridge all night with a broken spear.','He was afraid the whole time, she said. He stayed anyway.']],
 [1,1250,'Wren the forager',['A girl named Isolde once led a lost village through these pines.','She tied a red thread to every tenth tree, so that nobody walked alone.']],
 [3,2150,'Bram the lamplighter',['When the great storm came, our baker kept her oven burning for three days.','Travelers followed the smell of bread home. We light lanterns for her still.']],
 [4,1150,'Sefa the water carrier',['Sir Aldren crossed the Amber Expanse and gave away his last water.','The family he saved dug the first well here.']],
 [6,1200,'Old Mott',['The marsh once swallowed a whole caravan to the knees.','A stable boy laid down his own cloak and boards, and brought out every soul.']],
 [9,600,'Hale the squire',['Ironwatch never fell by force. Twelve guards held it against a host.','Their captain hid the Dawnblade up the tower for one who would defend, not conquer.']],
 [11,900,'Ysolde the bellringer',['The first knight to face the Dragon King did not win. She got the villagers out.','Strike when he rests, she told us. Even a king must catch his breath.']]
].map(([r,x,name,lines],i)=>({x:r*SEGMENT+x,d:.8,name,lines,i,met:false}));

const ui=(css)=>{const e=document.createElement('div');e.hidden=true;e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);color:#fff4d5;background:#0a141df0;border:1px solid #ffe29a;border-radius:12px;font:14px/1.5 Georgia,serif;text-align:center;width:max-content;max-width:min(440px,86vw);'+css;document.body.appendChild(e);return e;};
const note=ui('top:32%;z-index:19;padding:8px 14px;pointer-events:none'),story=ui('top:24%;z-index:20;padding:14px 20px;cursor:pointer');
let talking=null,line=0,noteTime=0;
const nearTeller=()=>tellers.find(t=>Math.abs(off(t.x,hero.x))<90&&Math.abs(t.d-hero.depth)<.22);
function tell(){
  if(talking){line++;}else{talking=nearTeller();line=0;note.hidden=true;}
  if(!talking)return;
  if(line>=talking.lines.length){talking=null;story.hidden=true;return;}
  story.hidden=false;story.innerHTML=`<b>${talking.name}</b><br>${talking.lines[line]}<br><small>${touch?'Tap':'E or click'} to continue</small>`;
}
story.onclick=tell;
// Speech for quest-givers (Mira, Old Finn, Iven): same zoom-in speech bubble the storytellers use.
window.npcSpeak=(p,lines)=>{talking={x:p.x,d:p.d,name:p.name,lines,i:0,npc:true};line=0;note.hidden=true;
  story.hidden=false;story.innerHTML=`<b>${p.name}</b><br>${lines[0]}<br><small>${touch?'Tap':'E or click'} to continue</small>`;};
addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&window.lumenStarted&&hero.hp>0&&!inCave&&!onTower&&!interior&&(talking||nearTeller())){e.stopImmediatePropagation();tell();}},true);

const sceneUpdate=update;
update=function(dt){
  sceneUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0||inCave||onTower){story.hidden=note.hidden=true;talking=null;return;}
  for(const t of tellers){const g=Math.abs(off(t.x,hero.x));
    if(g<300&&!t.met){t.met=true;noteTime=4;note.textContent=`🗣️ You meet ${t.name}. Walk close and ${useKey()} to hear a brave tale.`;note.hidden=false;}
    if(g>700)t.met=false;}
  if((noteTime-=dt)<0)note.hidden=true;
  if(talking&&Math.abs(off(talking.x,hero.x))>160){talking=null;story.hidden=true;}
  if(hero.moving&&hero.z<5&&waterAt(hero.x,hero.depth)&&(wadeAt-=dt)<0){wadeAt=.25;spawnSplash(hero.x,hero.depth,.65);}
  if((fishAt-=dt)<0){fishAt=1+Math.random()*2;
    const x=2.52*SEGMENT-600+Math.random()*1200;if(Math.abs(off(x,hero.x))<W){const d=.13+Math.random()*.1;leaps.push({x,d,t:0});spawnSplash(x,d,.7);}}
  for(const f of leaps)if((f.t+=dt)>=.9)spawnSplash(f.x+50,f.d,.8);
  leaps=leaps.filter(f=>f.t<.9);
};

function drawTeller(t){
  const x=W/2+off(t.x,hero.x);if(x<-60||x>W+60)return;
  const y=groundY(t.d),s=.55+t.d*.5,col=['#4f8f6b','#9a5a8c','#c9873c','#3f77a8'][t.i%4];
  c.save();c.translate(x,y);c.scale(s*(hero.x<t.x?-1:1),s);oval(0,0,15,4,'#0004');
  box(-7,-14,5,14,'#4a3428');box(3,-14,5,14,'#4a3428');poly(col,-14,-12,-8,-38,8,-38,14,-12);
  const b=Math.sin(elapsed*2+t.i);circle(0,-48+b,11,'#e0b08a');poly(col,-12,-50+b,0,-66+b,12,-50+b);circle(5,-48+b,1.5,'#222');
  c.strokeStyle='#6d4a2c';c.lineWidth=3;c.beginPath();c.moveTo(17,0);c.lineTo(15,-44);c.stroke();c.restore();
  c.fillStyle='#ffe29a';c.font='bold 16px system-ui';c.textAlign='center';c.fillText('💬',x,y-76*s+Math.sin(elapsed*3)*3);
}
const heroScene=drawHero;
drawHero=function(x,y,s,lift=0){
  const world=!inCave&&!onTower;
  if(world)for(const t of tellers)if(t.d<=hero.depth)drawTeller(t);
  heroScene(x,y,s,lift);
  if(world)for(const t of tellers)if(t.d>hero.depth)drawTeller(t);
};

const hudScene=drawNavigationHUD;
drawNavigationHUD=function(){
  if(!inCave&&!onTower){
    const k=kindNow(),col={meadow:'#ffc1dc',pine:'#a7d98a',grass:'#ffe58a',snow:'#ffffff',mountain:'#ff9a4a',cemetery:'#b9d8ff',marsh:'#8ff4d6',desert:'#f0d29a'}[k]||'#fff0b0';
    for(let i=0;i<28;i++){const x=mod(i*149+elapsed*(14+i%5*5)-hero.x*.5,W+40)-20,y=mod(i*97+elapsed*(k==='mountain'?-26:16+i%4*6),H);oval(x,y+Math.sin(elapsed+i)*8,2.6,1.4,col+'b0');}
    for(let x=-mod(hero.x*1.3,90);x<W+90;x+=90)for(let j=-2;j<=2;j++)poly('#0b1a1488',x+j*8-4,H,x+j*15+Math.sin(elapsed*1.5+x*.01+j)*5,H-34+Math.abs(j)*7,x+j*8+4,H);
  }
  hudScene();
};

// Dreamy skies, detailed tree house and ship, wizard's violet dragon tour, healing falls and flower discovery. Load last.
const fallsX=cliffX-240, BKEY='skywanderBowed';
let aboard=false,tourAt=null,pluckAt=-9,bowed=false;
try{bowed=!!localStorage.getItem(BKEY);}catch(_){}
{const p={id:Math.max(...props.map(p=>p.id))+1,kind:'falls',x:fallsX,d:.2,s:1.25};props.push(p);svInitialProps.push({...p});}
const stroke=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();};
const violet=(x,y,s,face,air)=>{c.save();c.filter='hue-rotate(120deg) saturate(1.7)';drawDragon(x,y,s,{face,phase:1,air,move:0,run:0},true);c.restore();};
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'66');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}

// Dreamier sky and a living landscape
const dreamSky=drawSky;
drawSky=function(){const day=dreamSky();
  glow(W*(.25+.06*Math.sin(elapsed*.11)),horizon*.3,horizon*.7,'#ff7ad9');glow(W*(.72+.05*Math.cos(elapsed*.09)),horizon*.22,horizon*.8,day>.5?'#7affe0':'#8a6bff');
  glow(W*.5,horizon,W*.45,'#ffc46b');
  for(let i=0;i<30;i++){const x=(i*173+elapsed*(4+i%4))%W,y=(i*97)%(horizon*.7)+Math.sin(elapsed+i)*6;circle(x,y,1+Math.max(0,Math.sin(elapsed*2+i))*1.4,'#fff6d8aa');}
  return day;};
function windmill(x,y,s){poly('#d9c9b0',x-9*s,y,x-5*s,y-38*s,x+5*s,y-38*s,x+9*s,y);
  for(let i=0;i<4;i++){const a=elapsed*1.3+i*Math.PI/2;stroke('#f4ead2',3*s,x,y-38*s,x+Math.cos(a)*26*s,y-38*s+Math.sin(a)*26*s);}}
const dreamBack=drawBackdrop;
drawBackdrop=function(day){dreamBack(day);
  for(let i=0;i<3;i++){const x=((i*620-hero.x*.18)%(W+500)+W+500)%(W+500)-100;windmill(x,horizon+2,.8);}};
const dreamGround=drawGround;
drawGround=function(){dreamGround();
  for(let i=0;i<4;i++){const x=((i*410+elapsed*22-hero.x)%(W+500)+W+500)%(W+500)-250;oval(x,horizon+(H-horizon)*(.25+i%2*.4),150,26,'#06142614');}};

// Detailed tree house, cliff and healing waterfall in the world
const dreamProp=drawProp;
drawProp=function(p,x,y,s,night){
  if(!['treehouse','cliff','falls'].includes(p.kind))return dreamProp(p,x,y,s,night);
  c.save();c.translate(x,y);c.scale(s,s);
  if(p.kind==='treehouse'){
    poly('#5c3f28',-30,0,-17,-40,-18,-140,18,-140,17,-40,32,0);for(let i=-2;i<=2;i++)stroke('#47301f',2,i*6,-4,i*5,-135);
    stroke('#5c3f28',12,0,-100,-80,-150);stroke('#5c3f28',12,0,-110,95,-128);
    for(let i=0;i<14;i++)circle(Math.cos(i*2.4)*85+Math.sin(elapsed+i)*2,-195+Math.sin(i*2.4)*45,32,['#2f6b3a','#3f8a48','#58a455'][i%3]);
    box(-62,-140,124,8,'#8a5c38');for(let i=-60;i<=60;i+=15)box(i,-158,3,18,'#a9774a');box(-62,-160,124,4,'#a9774a');
    box(-42,-204,84,64,'#b98a58');for(let i=-190;i<-142;i+=12)box(-42,i,84,1.5,'#6a4a30');
    poly('#6b3a86',-56,-202,0,-252,56,-202);for(let i=0;i<5;i++)stroke('#8f5aad',2,-44+i*10,-208-i*8,44-i*10,-208-i*8);
    box(-12,-180,22,40,'#3a2418');for(const wx of [-30,27]){circle(wx,-178,10,night?'#ffe08a':'#a8e4f0');stroke('#6a4a30',2,wx-10,-178,wx+10,-178);stroke('#6a4a30',2,wx,-188,wx,-168);}
    for(let i=0;i<10;i++)stroke('#d2b07c',3,38,-i*14,56,-i*14);stroke('#d2b07c',2,38,0,38,-140);stroke('#d2b07c',2,56,0,56,-140);
    for(const lx of [-56,56]){glow(lx,-122,26,'#ffd36b');circle(lx,-122,5,'#ffd36b');}
    violet(150,0,.9,-1,0);stroke('#e9d6a3',2,95,-128,128,-62);
  }else if(p.kind==='cliff'){
    poly('#5f544f',-130,0,-105,-90,-70,-125,-62,-205,-40,-240,25,-252,58,-185,95,-160,100,-90,135,0);
    poly('#887870',-40,-240,25,-252,10,-150,-30,-60,-62,-130);poly('#463d3b',58,-185,95,-160,100,-90,135,0,60,0,40,-100);
    for(let i=0;i<9;i++)stroke('#3b3331',1.5,-95+(i*47)%170,-20-i*22,-75+(i*47)%170,-32-i*22);
    poly('#5fa35a',-52,-232,-40,-244,26,-262,36,-246,20,-238);for(let i=0;i<12;i++)circle(-90+(i*31)%180,-8-(i*53)%180,5,'#4f8a48');
    for(let i=0;i<8;i++)box(-58+i*6,-22-i*28,34,5,'#d2b07c');
  }else{
    poly('#5f544f',-75,0,-60,-170,-30,-200,35,-195,62,-160,78,0);poly('#887870',-60,-170,-30,-200,-35,-60,-75,0);
    box(-26,-196,54,194,'#6fc3e8');for(let i=0;i<22;i++){const u=(elapsed*.9+i*.137)%1;box(-23+(i*17)%48,-194+u*180,2.5,14,'#ffffffbb');}
    oval(0,0,70,13,'#58b7e0');for(let i=0;i<9;i++)circle(-34+i*8.5,-4-Math.abs(Math.sin(elapsed*5+i))*10,6,'#e8fbffbb');glow(0,-30,70,'#bff3ff');
  }
  c.restore();};

// The view from the tree house, and the dragon tour
function country(t,top,warm){
  [['#8d86c9',.30,.15],['#5f7fae',.2,.35],['#3f8a72',.11,.6]].forEach(([col,a,sp],l)=>{const o=t*sp*60;
    for(let x=-(o%130)-130;x<W+130;x+=130){const n=Math.floor((x+o)/130),h=H*a*(.65+Math.abs(Math.sin(n*2.7+l))*.7),y=top+l*26;
      poly(col,x-110,y,x,y-h,x+110,y);if(!l)poly('#f4f0ff',x-24,y-h*.78,x,y-h,x+24,y-h*.78,x+6,y-h*.7);}
    box(0,top+l*26,W,30,col);});
  const f=top+70;const g=c.createLinearGradient(0,f,0,H);g.addColorStop(0,warm?'#c9b85a':'#6fae62');g.addColorStop(1,'#245246');box(0,f,W,H,g);
  c.strokeStyle='#8fdcf5';c.lineWidth=14;c.beginPath();for(let x=0;x<=W+20;x+=20){const y=f+48+Math.sin((x+t*42)*.012)*24;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  for(let i=0;i<6;i++){const x=((i*260-t*45)%(W+300)+W+300)%(W+300)-120,y=f+18+(i%3)*34;
    if(i%3===0)windmill(x,y,1);else if(i%3===1){for(let k=0;k<3;k++){box(x+k*26,y-16,20,16,'#f0d8ad');poly('#a24f45',x+k*26-3,y-16,x+k*26+10,y-29,x+k*26+23,y-16);}}
    else for(let k=0;k<14;k++){circle(x+k*11,y+Math.sin(t*2+k)*2,6,'#4f8a3a');circle(x+k*11,y+7,3,'#7b4a9f');}}
  for(let i=0;i<7;i++){const x=(t*38+i*24)%(W+200)-100,y=H*.18+Math.abs(i-3)*8,w=Math.sin(t*7+i)*5;stroke('#2a2f55',1.6,x-7,y-w,x,y,x+7,y-w);}
}
treeView=function(){
  const day=drawSky(),f=groundY(.6);country(elapsed*.5,H*.42,Math.abs(day-.5)<.25);
  box(0,f,W,H-f,'#8a5c38');for(let x=0;x<W;x+=46)box(x,f,3,H-f,'#5e3d25');for(let x=10;x<W;x+=90)box(x,f-36,6,36,'#6a4a30');box(0,f-38,W,6,'#a9774a');
  stroke('#5c3f28',26,0,0,W*.12,H*.2,W*.3,H*.14);stroke('#5c3f28',20,W,H*.1,W*.82,H*.24);
  for(let i=0;i<18;i++){const left=i<9;circle((left?(i*37)%(W*.28):W-(i*41)%(W*.2))+Math.sin(elapsed*1.5+i)*4,(i*29)%80,30,i%2?'#2f6b3a':'#4a9450');}
  for(const x of [W*.2,W*.8]){stroke('#d9c7a3',1.5,x,40,x+Math.sin(elapsed*2+x)*6,100);glow(x,108,40,'#ffd36b');circle(x+Math.sin(elapsed*2+x)*6,108,9,'#ffcf6a');}
  box(W/2-330,f-6,50,40,'#2a2024');
  violet(W/2+300,f,1.25,-1,0);stroke('#e9d6a3',2.5,W*.82,H*.24,W/2+270,f-70);
  wizard(wizardX(),f);drawHero(W/2+off(hero.x,towerX),f,1.15,0);
  if(chat!==null)bubble(WIZARD[chat],wizardX(),f-135);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText(`${useKey()}: beside the wizard for his tale · far right for a dragon tour · stairs to leave`,W/2,24,W-20);
};
wizard=function(x,f){
  const walk=chat===null,sw=walk?Math.sin(elapsed*6)*9:0,face=walk?wizDir:-1;
  c.save();c.translate(x,f);c.scale(face,1);box(-9+sw,-8,12,8,'#3a2418');box(-2-sw,-8,12,8,'#3a2418');poly('#46358a',-22,-6,-9,-54,9,-54,22,-6);
  circle(0,-65,13,'#e8c4a0');poly('#e8e8ee',-10,-62,5,-26,13,-62);poly('#46358a',-22,-73,2,-118,22,-73);circle(2,-92,3,'#ffd54a');circle(6,-67,1.8,'#222');
  box(24,-84,4,84,'#7a5532');glow(26,-88,22,'#8ff4ff');circle(26,-88,7,'#8ff4ff');c.restore();
};
function tourView(){
  const t=elapsed-tourAt;drawSky();country(t*3,H*.5+Math.sin(t*.5)*H*.04,t>14);
  const x=W*.45+Math.sin(t*.7)*40,y=H*.5+Math.sin(t*1.4)*22;
  violet(x,y+90,2,1,.9);
  // wizard in front, knight behind, riding the dragon's back
  const by=y+90-.9*108-92;
  poly('#46358a',x+4,by+34,x+14,by+2,x+26,by+2,x+36,by+34);circle(x+20,by-8,10,'#e8c4a0');poly('#46358a',x+6,by-14,x+20,by-48,x+34,by-14);
  poly('#b52e43',x-30,by+8,x-72-Math.sin(t*8)*6,by+22,x-34,by+30);box(x-34,by+6,20,28,'#8d9ab1');circle(x-24,by-4,10,'#aebbd0');box(x-22,by-6,9,3,'#171b2b');
  c.fillStyle='#fff';c.font='600 15px Georgia';c.textAlign='center';
  const dialogueY=Math.min(H-48,y+158);
  c.fillText(['“Hold tight, young knight!”','“There lie the golden fields I tend.”','“Beyond those peaks, old dragons sleep.”','“Home again. Look how small our troubles seem.”'][Math.min(3,t/6.5|0)],W/2,dialogueY,W-20);
  c.font='12px system-ui';c.fillText(`${useKey()} to land`,W/2,Math.min(H-22,dialogueY+22));
}

// Ship: sea view outside, cabin inside
const plainSea=seaView;
seaView=function(){
  if(aboard){const f=groundY(.6);box(0,0,W,H,'#3b2416');for(let y=0;y<H;y+=28)box(0,y,W,2,'#241509');for(let x=30;x<W;x+=130){box(x,0,14,f,'#59361f');const px=x+70,py=f-150;circle(px,py,30,'#a9774a');circle(px,py,23,'#6fc3e8');box(px-23,py+4+Math.sin(elapsed*2+x)*4,46,18,'#1f6f99');}
    box(0,f,W,H-f,'#6b432a');const sw=Math.sin(elapsed*1.6)*14;stroke('#999',2,W/2,0,W/2+sw,60);glow(W/2+sw,70,90,'#ffd36b');circle(W/2+sw,70,10,'#ffcf6a');
    box(W/2+60,f-34,110,10,'#8a5c38');box(W/2+70,f-24,8,24,'#59361f');box(W/2+152,f-24,8,24,'#59361f');box(W/2+80,f-37,60,3,'#ecd9a8');
    for(let i=0;i<3;i++){oval(W/2+210+i*34,f-22,15,24,'#7a4a28');box(W/2+195+i*34,f-30,30,3,'#333');}
    circle(W/2-60,f-90,28,'#8a5c38');for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.sin(elapsed)*.15;stroke('#8a5c38',5,W/2-60,f-90,W/2-60+Math.cos(a)*40,f-90+Math.sin(a)*40);}
    box(W/2-330,f-80,50,80,'#241509');drawHero(W/2+off(hero.x,towerX),f,1.15,0);
    c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText(`Aboard the moored ship · door on the left: ${useKey()} to go ashore`,W/2,24,W-20);return;}
  plainSea();
  const hz=H*.45,f=groundY(.6),sx=W*.68,sy=hz+(f-hz)*.55+Math.sin(elapsed*1.4)*3;
  for(let y=-6;y<=8;y+=7)stroke('#4a2c1a',1.5,sx-78,sy+y,sx+80,sy+y);for(let i=0;i<6;i++)circle(sx-55+i*22,sy-10,5,'#ffd36b');
  for(const [m,h] of [[-35,115],[30,140]]){stroke('#d9c7a3',1,sx-90,sy-24,sx+m+2,sy-h,sx+95,sy-24);box(sx+m-9,sy-h+20,23,9,'#6b432a');}
  stroke('#8a5c38',9,W/2+210,f,sx-60,sy-18);
  c.fillStyle='#fff';c.textAlign='center';c.font='12px system-ui';c.fillText(`Gangplank on the right: ${useKey()} to board`,W/2,44);
};
const dreamUse=use;
use=function(){
  if(tourAt!==null){tourAt=null;return true;}
  if(onTower){const g=off(hero.x,towerX);
    if(aboard){if(g<-200){aboard=false;hero.x=towerX+200;}return true;}
    if(fort.sea&&g>190){aboard=true;hero.x=towerX-180;return true;}
    if(fort.tree&&g>205){tourAt=elapsed;chat=null;return true;}}
  return dreamUse();
};

// Pluck and bow moves
const pluckBefore=collectFlower;
collectFlower=function(p){const ok=pluckBefore(p);if(ok)pluckAt=elapsed;return ok;};
const dreamNew=window.lumenGame.newRun,dreamResume=window.lumenGame.resume;
const calm=()=>{aboard=false;tourAt=null;pluckAt=-9;};
window.lumenGame.newRun=window.lumenGame.restart=()=>{dreamNew();calm();bowed=false;try{localStorage.removeItem(BKEY);}catch(_){}};
window.lumenGame.resume=()=>{const ok=dreamResume();if(ok)calm();return ok;};
const dreamUpdate=update;
update=function(dt){
  const hold=tourAt!==null,hx=hero.x,hd=hero.depth;
  dreamUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0){aboard=false;tourAt=null;return;}
  if(hold){hero.x=hx;hero.depth=hd;hero.moving=false;}
  if(onTower&&fort.tree&&!bowed){bowed=true;showToast('The wizard welcomes the knight',3);try{localStorage.setItem(BKEY,'1');}catch(_){}}
  if(tourAt!==null&&(!onTower||elapsed-tourAt>26))tourAt=null;
  if(!onTower&&!inCave&&Math.abs(off(hero.x,fallsX))<70&&hero.depth<.42&&hero.hp<100){hero.hp=Math.min(100,hero.hp+.5*dt);
    if(Math.random()<dt*2)spawnSplash(hero.x,hero.depth,.6);}
};
const dreamHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  dreamHUD();
  if(tourAt!==null)return tourView();
  if(!onTower&&!inCave&&Math.abs(off(hero.x,fallsX))<70&&hero.depth<.42){c.fillStyle='#d8fbff';c.font='bold 14px system-ui';c.textAlign='center';c.fillText('Healing falls · +0.5% health each second',W/2,horizon-40);}
};

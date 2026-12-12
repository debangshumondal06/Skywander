// Ship cockpit: the Sea Cliff vessel remains moored; helm and throttle alter only the view.
let cockpit=false;
const ck={wheel:0,speed:0,speedT:0,heading:0,flow:0};

function enterCockpit(){
  cockpit=true;ck.speedT=0;ck.speed=0;
  showToast(touch?'Cockpit: ◀ ▶ steer · ▲ ▼ throttle · Use to step back':'Cockpit: ←/→ steer · ↑/↓ throttle · E to step back',4.5);
}
function leaveCockpit(){cockpit=false;ck.speedT=0;ck.speed=0;}

// Press Use at the ship's helm to enter; Use again to step back into the cabin.
const ckUse=use;
use=function(){
  if(cockpit&&onTower&&aboard){leaveCockpit();showToast('You step back into the cabin',2);return true;}
  if(!cockpit&&onTower&&fort?.sea&&aboard){
    const helm=LC.find(item=>item.id==='helm');
    if(helm&&Math.abs(off(hero.x,towerX)-helm.o)<44){enterCockpit();return true;}
  }
  return ckUse();
};

// Keep the knight at the wheel and use directional input to steer/throttle the view only.
const ckUpdate=update;
update=function(dt){
  const hx=hero.x,hd=hero.depth;
  ckUpdate(dt);
  if(!window.lumenStarted||hero.hp<=0||!onTower||!aboard){cockpit=false;return;}
  if(!cockpit)return;
  hero.x=hx;hero.depth=hd;hero.z=0;hero.vz=0;hero.moving=false;
  const steer=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
  const throttle=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
  ck.wheel=Math.max(-2.6,Math.min(2.6,ck.wheel+steer*dt*2.4));
  if(!steer)ck.wheel*=1-Math.min(1,dt*.35);
  ck.speedT=Math.max(0,Math.min(1,ck.speedT+throttle*dt*.55));
  ck.speed=lerp(ck.speed,ck.speedT,Math.min(1,dt*1.5));
  ck.heading+=ck.wheel*dt*.1*(.35+ck.speed);
  ck.flow+=dt*(.25+ck.speed*1.8);
};

const ckNew=window.lumenGame.newRun,ckResume=window.lumenGame.resume;
window.lumenGame.newRun=window.lumenGame.restart=()=>{ckNew();leaveCockpit();ck.wheel=ck.heading=ck.flow=0;};
window.lumenGame.resume=()=>{const ok=ckResume();if(ok){leaveCockpit();ck.wheel=ck.heading=ck.flow=0;}return ok;};

const ckSea=seaView;
seaView=function(){return aboard&&cockpit?cockpitView():ckSea();};

function cockpitView(){
  const t=elapsed,TAU=Math.PI*2,day=(1-Math.cos(clock*TAU))/2;
  const hz=H*.405,k=H/700,P=W*2.2,pan=ck.heading/TAU*P;
  const wrapP=(ox,par=1)=>{let d=(((ox-pan*par)%P)+P)%P;if(d>P/2)d-=P;return W/2+d;};
  const roll=Math.sin(t*.55)*.008*(1+ck.speed)+ck.wheel*.012*ck.speed;
  const pitch=(Math.sin(t*1.25)*(2+ck.speed*5)+ck.speed*5)*k;

  // The sky and open sea beyond the bow.
  c.save();c.translate(W/2,hz);c.rotate(roll);c.translate(-W/2,-hz+pitch);
  const sky=c.createLinearGradient(0,-H*.15,0,hz+H*.1);
  sky.addColorStop(0,rgb(mix([13,19,47],[63,137,203],day)));
  sky.addColorStop(.58,rgb(mix([64,67,111],[183,218,228],day)));
  sky.addColorStop(1,rgb(mix([183,111,105],[255,220,164],day)));
  c.fillStyle=sky;c.fillRect(-W*.3,-H*.3,W*1.6,hz+H*.45);

  if(day<.46){
    for(let i=0;i<(touch?62:110);i++){
      const a=(.46-day)*1.8*(.65+.35*Math.sin(t*2+i));
      circle(wrapP((i*977)%P,.95),((i*131)%100)/100*hz*.88-H*.08,Math.max(.6,1.1*k+(i%3)*.35),`rgba(255,250,230,${Math.max(0,a)})`);
    }
    const moonX=wrapP(P*.3);glow(moonX,hz-H*.2,H*.27,'#9fbaff');circle(moonX,hz-H*.2,H*.031,'#f5f0dc');
  }else{
    const sunX=wrapP(0),sunY=hz-(.08+day*.24)*H;
    glow(sunX,sunY,H*.48,'#ffd7a0');circle(sunX,sunY,H*.044,'#fff0b8');
  }

  const cloudCol=day>.35?'255,244,239':'151,165,207';
  for(let i=0;i<(touch?7:10);i++){
    const x=wrapP(i*P/10+t*(3+i%3*2),.72),y=H*(.09+((i*37)%10)/60);
    for(let q=0;q<4;q++)oval(x+q*45*k-68*k,y+Math.sin(q*2+i+t*.12)*5*k,(82-q*10)*k,(21+q*3)*k,`rgba(${cloudCol},${.14+.035*(i%3)})`);
  }

  // Far islands, headlands and their soft reflections.
  const islands=[[-.64,.22,.062,'#58748a'],[.18,.27,.075,'#516f57'],[.92,.17,.052,'#607d96'],[-1.12,.31,.078,'#456b58'],[1.38,.23,.055,'#63768c']];
  for(const [fx,fw,fh,col] of islands){
    const x=wrapP(fx*P,.84),w=W*fw,h=H*fh;
    poly(col,x-w*.65,hz+4,x-w*.4,hz-h*.72,x-w*.15,hz-h*.58,x+w*.1,hz-h,x+w*.38,hz-h*.48,x+w*.7,hz+4);
    poly(day>.4?'#78936e':'#404d64',x-w*.38,hz-h*.68,x-w*.15,hz-h*.58,x+w*.1,hz-h,x+w*.02,hz-h*.36);
    oval(x,hz+11,w*.58,4,'#bcecff22');
  }

  const water=c.createLinearGradient(0,hz,0,H*.92);
  water.addColorStop(0,day>.35?'#5595a7':'#253b62');
  water.addColorStop(.42,day>.35?'#267084':'#173758');
  water.addColorStop(1,'#091e36');
  c.fillStyle=water;c.fillRect(-W*.25,hz,W*1.5,H-hz);
  c.strokeStyle=day>.35?'#b5e8df66':'#b2c8f455';c.lineCap='round';
  for(let l=0;l<(touch?16:26);l++){
    const yy=hz+12+l*(H-hz)*.037+Math.sin(t*1.2+l)*3;
    const span=(W*.06+(l%7)*W*.012)*(1+l*.05);
    const center=wrapP(P*.23,.44),x=center-span/2+((l*47+ck.flow*35*(.3+l*.03))%Math.max(1,span));
    c.lineWidth=.7+(l%4)*.42;c.beginPath();c.moveTo(x,yy);
    c.quadraticCurveTo(x+span*.25,yy+Math.sin(t*2+l)*2,x+span*.5,yy);
    c.stroke();
  }
  // Sun/moon road across the water.
  const reflectionX=wrapP(day>.35?0:P*.3,.46);
  for(let i=0;i<13;i++){
    const yy=hz+22+i*i*1.45,ww=(12+i*3.4)*(1+ck.speed*.15);
    oval(reflectionX+Math.sin(t*2+i)*ww*.7,yy,ww,1+i*.035,day>.35?`rgba(255,226,161,${.22-i*.012})`:`rgba(183,199,243,${.18-i*.009})`);
  }
  // A lighthouse and tiny anchored sails on the far horizon.
  const lx=wrapP(P*.39,.7);box(lx,hz-52,8,52,'#eee2c5');poly('#bd544c',lx-4,hz-52,lx+4,hz-66,lx+12,hz-52);glow(lx+4,hz-59,34,'#ffe6a1');
  for(let i=0;i<3;i++){
    const sx=wrapP(P*(.12+i*.31)+i*ck.flow*1.8,.66),sy=hz-8-(i%2)*12;
    poly('#3b383a',sx-15,sy,sx+15,sy,sx+11,sy+5,sx-11,sy+5);stroke('#402e28',2,sx,sy,sx,sy-23-i%2*9);
    poly(i===1?'#ead9bc':'#cfc9b9',sx-1,sy-22-i%2*9,sx-1,sy-5,sx+11,sy-6);
  }
  // Light spray and wind flecks at the waterline.
  for(let i=0;i<(touch?11:18);i++){
    const x=(i*97+t*(12+i%4*4)+ck.flow*8)%Math.max(1,W),y=hz+H*.035+(i%5)*5;
    oval(x,y,3+i%3,1.1,'#d9f8ff66');
  }
  c.restore();

  // Storms remain outdoors: rain and lightning are composited behind the sealed glass.
  if(WX.k>.02||WX.flash>.02)drawWeather();
  const wx=W*.09,wy=H*.065,ww=W*.82,wh=H*.64;
  c.fillStyle='rgba(126,190,207,.075)';box(wx,wy,ww,wh,c.fillStyle);
  const glassShine=c.createLinearGradient(wx,wy,wx+ww,wy+wh);glassShine.addColorStop(0,'#e8fbff20');glassShine.addColorStop(.42,'#b9ecf000');glassShine.addColorStop(1,'#ffdda011');box(wx,wy,ww,wh,glassShine);
  // Sealed glass panes and brass gaskets, with rain kept on the outside surface.
  c.strokeStyle='#3a2115';c.lineWidth=9;c.strokeRect(wx,wy,ww,wh);
  c.strokeStyle='#d8ad5c';c.lineWidth=2.5;c.strokeRect(wx+5,wy+5,ww-10,wh-10);
  for(const px of [wx+ww*.33,wx+ww*.67]){stroke('#422719',9,px,wy+4,px,wy+wh-3);stroke('#d1a255',2,px-2,wy+6,px-2,wy+wh-5);}
  stroke('#422719',8,wx+3,wy+wh*.67,wx+ww-3,wy+wh*.67);stroke('#d1a255',2,wx+5,wy+wh*.67-2,wx+ww-5,wy+wh*.67-2);
  for(let i=0;i<10;i++){const x=wx+20+(i*73)%(ww-40),y=wy+8+(i*47)%(wh-16);circle(x,y,1.4,'#f2fbff70');}

  // Warm oak frame and roof around the forward window.
  const wood=c.createLinearGradient(0,0,W,H);wood.addColorStop(0,'#3c2114');wood.addColorStop(.45,'#88542d');wood.addColorStop(1,'#4b2a19');
  poly(wood,0,0,W*.085,0,W*.105,H,W*.045,H,W*.02,H*.68);
  poly(wood,W,0,W*.915,0,W*.895,H,W*.955,H,W*.98,H*.68);
  poly(wood,0,0,W,0,W*.965,H*.065,W*.035,H*.065);
  // Brass-edged side pillars, bolts and carved trim.
  for(let i=0;i<7;i++){
    const y=H*(.12+i*.085);stroke(i%2?'#ba8650':'#d1a064',1.2,W*.018,y,W*.07,y-12);
    stroke(i%2?'#ba8650':'#d1a064',1.2,W*.93,y-12,W*.982,y);
  }
  stroke('#d3a85b',3,W*.075,0,W*.09,H);stroke('#d3a85b',3,W*.925,0,W*.91,H);
  for(let i=0;i<6;i++){
    circle(W*.079,H*(.12+i*.14),3.2,'#e6c16c');circle(W*.921,H*(.12+i*.14),3.2,'#e6c16c');
  }
  poly('#452719',0,H*.78,W*.1,H*.7,W*.25,H*.75,W*.38,H*.83,W*.62,H*.83,W*.75,H*.75,W*.9,H*.7,W,H*.78,W,H,0,H);
  const deck=c.createLinearGradient(0,H*.78,0,H);deck.addColorStop(0,'#9a6335');deck.addColorStop(.22,'#754523');deck.addColorStop(1,'#3b2116');
  poly(deck,0,H*.79,W*.12,H*.72,W*.88,H*.72,W,H*.79,W,H,0,H);
  for(let i=0;i<11;i++){
    const y=H*(.8+i*.022),half=W*(.13+i*.041);stroke('#c28b4c66',1,W/2-half,y,W/2+half,y);
  }
  for(let side of [-1,1])for(let i=0;i<8;i++){
    const u=i/8,y=H*(.75+u*.22),x=W*.5+side*W*(.15+u*.35);
    stroke('#d09a5b44',1,x,y,x+side*W*.035,y+H*.006);
  }
  // Bow rail and polished brass rail caps.
  stroke('#432719',12,W*.08,H*.75,W*.28,H*.84,W*.5,H*.88,W*.72,H*.84,W*.92,H*.75);
  stroke('#d4a758',3,W*.08,H*.735,W*.28,H*.825,W*.5,H*.865,W*.72,H*.825,W*.92,H*.735);
  for(const x of [W*.1,W*.9])circle(x,H*.745,5,'#e6c16c');

  // Helm console; steering rotates the wheel and instruments but never moves the ship.
  const baseY=H*.88,wheelX=W*.5,wheelY=H*.805,r=Math.min(W*.065,H*.09);
  poly('#3d2418',W*.32,baseY,W*.68,baseY,W*.77,H,W*.23,H);
  poly('#9b6738',W*.34,baseY,W*.66,baseY,W*.72,H,W*.28,H);
  for(let i=0;i<7;i++)stroke('#613a21',2,W*(.31+i*.063),baseY,W*(.25+i*.083),H);
  // Gauge panel and compass.
  for(const [gx,label,val,col] of [[W*.405,'SPEED',ck.speed,'#67d7da'],[W*.595,'HEADING',((ck.heading%TAU+TAU)%TAU)/TAU,'#efcb72']]){
    const gy=H*.91,gr=Math.min(29,H*.045);circle(gx,gy,gr+4,'#382318');circle(gx,gy,gr,'#d5b36d');circle(gx,gy,gr-4,'#243344');
    for(let n=0;n<9;n++){const a=Math.PI*1.2+n*Math.PI*1.6/8;stroke('#f4e7c8',1.5,gx+Math.cos(a)*(gr-8),gy+Math.sin(a)*(gr-8),gx+Math.cos(a)*(gr-4),gy+Math.sin(a)*(gr-4));}
    const a=Math.PI*1.2+val*Math.PI*1.6;stroke(col,2.5,gx,gy,gx+Math.cos(a)*(gr-10),gy+Math.sin(a)*(gr-10));circle(gx,gy,3,'#ffe7a1');
    c.fillStyle='#f5dfad';c.font=`bold ${Math.max(8,Math.min(10,H*.014))}px system-ui`;c.textAlign='center';c.fillText(label,gx,gy+gr+15);
  }
  // Brass throttle lever, controlled by up/down.
  const tx=W*.74,ty=H*.91;c.save();c.translate(tx,ty);stroke('#4c2d1a',8,0,12,0,-48);stroke('#d7ae58',3,0,12,0,-48);
  const leverY=-10-ck.speed*30;stroke('#d7ae58',6,0,leverY,19,leverY-16);circle(21,leverY-17,8,'#b74a38');circle(21,leverY-17,4,'#edba64');c.restore();
  // Large helm wheel with brass spokes.
  c.save();c.translate(wheelX,wheelY);c.rotate(ck.wheel*.55);
  circle(0,0,r+7,'#382317');circle(0,0,r,'#b77a3f');circle(0,0,r-5,'#4b2b19');
  for(let i=0;i<8;i++){const a=i*Math.PI/4;stroke('#e3bb65',3,Math.cos(a)*5,Math.sin(a)*5,Math.cos(a)*(r+16),Math.sin(a)*(r+16));circle(Math.cos(a)*(r+16),Math.sin(a)*(r+16),3.1,'#dfb75f');}
  circle(0,0,8,'#e5c16e');circle(0,0,3,'#593922');c.restore();
  // Subtle golden glass glints and framing shadows.
  const sheen=c.createLinearGradient(W*.15,H*.08,W*.85,H*.68);sheen.addColorStop(0,'#fff4cf10');sheen.addColorStop(.5,'#fff4cf00');sheen.addColorStop(1,'#ffe5a01a');box(W*.09,H*.07,W*.82,H*.62,sheen);
  c.fillStyle='#fff2d8';c.textAlign='center';c.font='bold 12px Georgia';c.fillText('SEA WATCH  ·  THE SHIP IS MOORED',W/2,H*.105,W*.7);
  c.fillStyle='#fff3da';c.font=`600 ${Math.max(10,Math.min(13,H*.019))}px system-ui`;
  c.fillText(`← → steer the view   ·   ↑ ↓ throttle the view   ·   ${useKey()} to step back`,W/2,H*.69,W*.82);
}

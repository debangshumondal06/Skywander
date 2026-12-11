// New lands, world map and the Dragon King's cave. Load last.
const caveX=11*SEGMENT+1800;
props.push({id:props.length,x:9*SEGMENT+1300,d:.2,kind:'keep',s:1.5},{id:props.length+1,x:caveX,d:.18,kind:'cave',s:1.6});
for(let i=0;i<260;i++)props.push({id:props.length,x:8*SEGMENT+rand()*SEGMENT,d:rand(),kind:'grass',s:.7+rand()*.7,phase:rand()*6});
svInitialProps.push(...props.slice(svInitialProps.length).map(p=>({...p})));

const plainProp=drawProp;
drawProp=function(p,x,y,s,night){
  const k=p.kind;
  if(!['grass','wall','tower','grave','deadTree','boulder','keep','cave'].includes(k))return plainProp(p,x,y,s,night);
  c.save();c.translate(x,y);c.scale(s,s);
  const stroke=(col,w,a,b,d,e)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();};
  const tower=(tx,h)=>{box(tx-22,-h,44,h,'#8b8f96');for(let i=-1;i<2;i++)box(tx+i*17-6,-h-12,12,12,'#8b8f96');box(tx-4,-h+18,8,18,night?'#ffcf6a':'#2d3038');};
  if(k==='grass')for(let i=-4;i<=4;i++)stroke(i%2?'#e8c84a':'#c9a52f',2,i*3,0,i*5+Math.sin(elapsed*2+p.phase+i*.4)*5,-24-(i&1)*9);
  else if(k==='wall'){box(-45,-46,90,46,'#7d8087');for(let i=0;i<4;i++)box(-45+i*24,-58,16,12,'#7d8087');box(-45,-24,90,2,'#5d6068');}
  else if(k==='tower')tower(0,104);
  else if(k==='keep'){box(-90,-80,180,80,'#74777f');tower(-90,125);tower(90,125);tower(0,155);box(-18,-46,36,46,'#352a28');poly('#b5323f',0,-167,0,-195,34,-186);}
  else if(k==='grave'){oval(0,0,20,5,'#2d332c');if(p.id%3){box(-11,-28,22,28,'#9aa0a6');circle(0,-28,11,'#9aa0a6');box(-6,-24,12,2,'#5d636b');}else{box(-3,-40,6,40,'#8c8378');box(-13,-31,26,6,'#8c8378');}}
  else if(k==='deadTree'){stroke('#3d322f',8,0,0,0,-60);stroke('#3d322f',4,0,-40,-26,-68);stroke('#3d322f',4,0,-52,24,-82);}
  else if(k==='boulder'){poly('#76645f',-42,0,-30,-34,-4,-52,24,-38,44,0);poly('#9a857c',-30,-34,-4,-52,2,-20);}
  else{poly('#51434a',-170,0,-120,-90,-60,-165,10,-130,70,-175,130,-80,180,0);oval(0,0,58,78,'#0b0710');box(-62,1,124,80,'#0000');
    c.fillStyle='#ffb08a';c.font='bold 13px Georgia';c.textAlign='center';c.fillText('Dragon King’s Cave',0,-96);}
  c.restore();
};

// Boss fight
let inCave=false,king=null,kingDead=false,lastTime=0;
function enterCave(){
  if(hero.mount){hero.mount.ridden=false;hero.mount=null;}
  inCave=true;hero.x=caveX-W*.3;hero.depth=.65;
  king=kingDead?null:{x:caveX+W*.25,depth:.6,face:-1,phase:0,air:1.2,hp:100,state:'wake',t:2,hit:false};
  showToast(kingDead?'The cave is silent. The King is slain.':'The Dragon King awakens!',3);
}
const near=(x,d,r)=>Math.abs(wrap(hero.x-x+WORLD/2)-WORLD/2)<r&&Math.abs(hero.depth-d)<.17;
function damageKing(n){
  king.hp-=n;king.struck=elapsed;
  if(king.hp<=0){king=null;kingDead=true;pack.meat+=6;notifyInventory();showToast('DRAGON KING SLAIN! +6 meat',5);}
}
addEventListener('keydown',e=>{
  if(e.repeat||!window.lumenStarted||hero.hp<=0||interior)return;
  if(!inCave){if(e.code==='KeyE'&&!hero.mount&&Math.abs(wrap(hero.x-caveX+WORLD/2)-WORLD/2)<130&&hero.depth<.5)enterCave();return;}
  if(!king)return;
  const g=wrap(king.x-hero.x+WORLD/2)-WORLD/2;
  if(e.code==='KeyF'&&king.air<.35&&g*hero.face>-40&&Math.abs(g)<150&&Math.abs(king.depth-hero.depth)<.22&&elapsed-(king.struck||-9)>.45)damageKing(king.state==='rest'?4:2);
  if(e.code==='KeyQ'&&pack.bow&&pack.arrows>0&&g*hero.face>0)damageKing(2);
  if(e.code==='KeyC'&&pack.flamethrower&&pack.flameCharges>0&&Math.abs(g)<280)damageKing(5);
},true);

const beforeCave=update;
update=function(dt){
  beforeCave(dt);
  if(elapsed<lastTime){inCave=false;king=null;kingDead=false;}
  lastTime=elapsed;
  if(!inCave||!window.lumenStarted||hero.hp<=0)return;
  const off=wrap(hero.x-caveX+WORLD/2)-WORLD/2;
  if(off<-W*.45){inCave=false;hero.x=caveX-160;return;}
  if(off>W*.44)hero.x=caveX+W*.44;
  const k=king;if(!k)return;
  const rage=k.hp<45?1.5:1,g=wrap(hero.x-k.x+WORLD/2)-WORLD/2;
  k.t-=dt*rage;
  if(k.state==='fly'){k.face=g>0?1:-1;k.air=lerp(k.air,1.2,dt*3);k.x+=Math.sign(g)*(Math.abs(g)>250?160:-90)*dt*rage;
    if(k.t<0){k.state='aim';k.t=1;k.tx=hero.x;k.td=hero.depth;}}
  else if(k.state==='aim'){if(k.t<0){k.state='fire';k.t=1.1;k.hit=false;}}
  else if(k.state==='fire'){if(!k.hit&&near(k.tx,k.td,95)&&hero.z<70){k.hit=true;hurt(24,g>0?1:-1,'Royal flame');}
    if(k.t<0){k.state='swoop';k.t=1.3;k.hit=false;k.face=g>0?1:-1;k.depth=hero.depth;}}
  else if(k.state==='swoop'){k.air=lerp(k.air,0,dt*8);k.x+=k.face*430*dt*rage;
    if(!k.hit&&k.air<.4&&near(k.x,k.depth,80)&&hero.z<45){k.hit=true;hurt(20,k.face,'Savage charge');}
    if(k.t<0){k.state='rest';k.t=2.2;}}
  else if(k.state==='rest'){k.air=0;if(k.t<0){k.state='fly';k.t=2;}}
  else if(k.t<0){k.state='fly';k.t=1.5;}
  k.x=caveX+Math.max(-W*.4,Math.min(W*.4,wrap(k.x-caveX+WORLD/2)-WORLD/2));
};

const beforeHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  if(inCave){
    caveBackdrop();
    c.fillStyle='#ffd9b0';c.textAlign='center';c.font='13px Georgia';c.fillText('◀ walk left to leave',90,horizon);
    const sx=o=>W/2+wrap(o-caveX+WORLD/2)-WORLD/2;
    if(king&&(king.state==='aim'||king.state==='fire'))oval(sx(king.tx),groundY(king.td),95,20,king.state==='aim'?`rgba(255,60,30,${.25+.2*Math.sin(elapsed*20)})`:'#ff6a1f99');
    const drawKing=()=>{if(!king)return;c.save();c.filter='hue-rotate(220deg) saturate(2)';
      drawDragon(sx(king.x),groundY(king.depth),2.1,{face:king.face,phase:0,air:king.air,move:king.state==='swoop'?1:0,run:1,gait:elapsed*2%1,struck:king.struck},true);c.restore();};
    const drawKnight=()=>drawHero(sx(hero.x),groundY(hero.depth),.62+hero.depth*.57,0);
    if(king&&king.depth>hero.depth){drawKnight();drawKing();}else{drawKing();drawKnight();}
    if(king&&king.state==='fire'){
      const mx=sx(king.x)+king.face*100,my=groundY(king.depth)-130-king.air*108,tx=sx(king.tx),ty=groundY(king.td);
      const bend=Math.sin(elapsed*18)*18,cpx=lerp(mx,tx,.52),cpy=lerp(my,ty,.52)+bend;
      c.save();c.lineCap='round';c.lineJoin='round';
      const stream=c.createLinearGradient(mx,my,tx,ty);stream.addColorStop(0,'#fff9b8');stream.addColorStop(.18,'#ffe34b');stream.addColorStop(.56,'#ff751c');stream.addColorStop(1,'rgba(214,30,8,0)');
      c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(cpx,cpy,tx,ty);c.strokeStyle=stream;c.lineWidth=42;c.shadowColor='#ff4a0b';c.shadowBlur=30;c.stroke();
      c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(cpx,cpy,tx,ty);c.strokeStyle='rgba(255,222,79,.88)';c.lineWidth=16;c.shadowColor='#ffe34b';c.shadowBlur=18;c.stroke();
      c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(cpx,cpy,tx,ty);c.strokeStyle='rgba(255,250,190,.9)';c.lineWidth=5;c.shadowBlur=8;c.stroke();
      c.shadowBlur=0;
      for(let i=0;i<32;i++){
        const u=(i/32+elapsed*1.25)%1,v=1-u,px=v*v*mx+2*v*u*cpx+u*u*tx,py=v*v*my+2*v*u*cpy+u*u*ty;
        const dx=2*v*(cpx-mx)+2*u*(tx-cpx),dy=2*v*(cpy-my)+2*u*(ty-cpy),angle=Math.atan2(dy,dx),spread=(3+u*15)*Math.sin(elapsed*20+i*2.4);
        c.save();c.translate(px-Math.sin(angle)*spread,py+Math.cos(angle)*spread);c.rotate(angle);
        c.fillStyle=i%4===0?'#fff2a1':i%3===0?'#ffb52e':'#ff5a16';c.globalAlpha=.9-u*.35;
        c.beginPath();c.ellipse(0,0,4+u*10,2+u*4,0,0,Math.PI*2);c.fill();c.restore();
      }
      for(let i=0;i<12;i++){
        const u=(i/12+elapsed*1.8)%1,px=lerp(mx,tx,u)+(Math.sin(elapsed*17+i*4)*12*u),py=lerp(my,ty,u)+(Math.cos(elapsed*15+i*3)*16*u);
        circle(px,py,1.5+((i+elapsed*8)%3),i%2?'#ffda66':'#ff7a20');
      }
      c.restore();
    }
    if(king){const bw=Math.min(420,W*.6);box(W/2-bw/2,H*.2,bw,12,'#000a');box(W/2-bw/2+2,H*.2+2,(bw-4)*king.hp/100,8,'#ff4d3d');c.fillStyle='#fff';c.fillText('DRAGON KING',W/2,H*.2-6);}
  }
  beforeHUD();
};
const beforePrompt=drawMountPrompt;
drawMountPrompt=function(t){
  if(inCave)return;
  if(Math.abs(wrap(hero.x-caveX+WORLD/2)-WORLD/2)<130&&hero.depth<.5&&!hero.mount){c.fillStyle='#ffd9b0';c.textAlign='center';c.font='bold 16px Georgia';c.fillText('E: enter the Dragon King’s cave',W/2,horizon-12);return;}
  beforePrompt(t);
};

// World map
const icons=['🌼','🌲','💧','🏮','🏜️','⛰️','🍄','❄️','🌾','🏰','🪦','🐉'];
document.head.insertAdjacentHTML('beforeend',`<style>
#mapBtn{position:fixed;right:14px;top:212px;z-index:6;font-size:22px;padding:6px 10px;border-radius:10px;border:1px solid #fff6;background:#0a141dd9}
#guide{position:fixed;inset:0;z-index:30;isolation:isolate;overflow:auto;box-sizing:border-box;background:radial-gradient(ellipse at center,#4a3441dd,#100f19f5 78%);display:grid;align-content:center;justify-content:center;gap:clamp(8px,1.5vw,18px);grid-template-columns:repeat(4,minmax(112px,170px));grid-template-rows:repeat(3,minmax(96px,auto));padding:clamp(64px,9vh,92px) clamp(18px,8vw,110px) 48px;font:13px Georgia,serif;color:#3b2a32}
#guide[hidden]{display:none}
#guide::before{content:"";position:absolute;z-index:-1;inset:clamp(10px,3vw,38px);border:10px double #8a633c;border-radius:18px;box-shadow:0 18px 60px #000b,inset 0 0 0 3px #f2d58e,inset 0 0 45px #8b553355;
  background:linear-gradient(154deg,transparent 31%,#77567a36 31.25%,#77567a36 31.7%,transparent 32%),linear-gradient(24deg,transparent 53%,#9b713933 53.25%,#9b713933 53.7%,transparent 54%),linear-gradient(137deg,transparent 67%,#71507930 67.25%,#71507930 67.7%,transparent 68%),radial-gradient(circle at 17% 22%,#956d9c55 0 5px,transparent 6px),radial-gradient(circle at 78% 71%,#956d9c55 0 6px,transparent 7px),radial-gradient(circle at 51% 42%,#bb984b42 0 3px,transparent 4px),repeating-linear-gradient(0deg,#72503909 0 1px,transparent 1px 5px),linear-gradient(135deg,#f6e2a8,#e4c982 56%,#d9bb78)}
#guide::after{content:"✦  THE OLD TRAIL MAP  ✦";position:absolute;top:clamp(22px,5vh,46px);left:0;right:0;text-align:center;color:#5d3e55;text-shadow:0 1px #fff0bf;font:bold clamp(15px,2.2vw,22px) Georgia,serif;letter-spacing:.16em;pointer-events:none}
#guide>div{position:relative;z-index:1;box-sizing:border-box;min-height:96px;border-radius:7px;padding:12px 7px 9px;text-align:center;border:2px solid #a7834b;background-image:linear-gradient(145deg,#ffefb5bb,#e7c876bb 63%,#86639855),radial-gradient(circle at 80% 18%,#fff3c877 0 2px,transparent 3px);box-shadow:0 5px 10px #4a302477,inset 0 0 0 2px #f8e6af99,inset 0 -10px 18px #76507922;color:#49343a;text-shadow:0 1px #fff0be;font-size:13px;line-height:1.35;transition:transform .18s,box-shadow .18s}
#guide>div:hover{transform:translateY(-3px);box-shadow:0 9px 18px #4a302477,inset 0 0 0 2px #f8e6af99}
#guide>div::after{content:"✧";position:absolute;right:6px;top:4px;color:#775381;font-size:13px}
#guide>div b{display:inline-block;margin:1px 0 4px;font-size:27px!important;filter:drop-shadow(0 2px 2px #76532966)}
#guide>div[style*="#222a35"]{background-image:linear-gradient(145deg,#796481dd,#44394fef 70%,#302c3d)!important;border-color:#bda65e;color:#ffe9ab;text-shadow:0 1px 3px #211828;box-shadow:0 5px 12px #21182899,inset 0 0 0 2px #dfc77b55}
@media (max-width:699px){#mapBtn{top:62px;right:10px}#guide{grid-template-columns:repeat(3,minmax(84px,1fr));grid-template-rows:repeat(4,minmax(76px,auto));gap:7px;padding:66px 18px 34px}#guide::before{inset:8px;border-width:7px}#guide::after{top:24px;font-size:15px}#guide>div{min-height:76px;padding:7px 4px;font-size:11px}#guide>div b{font-size:22px!important}}
@media (max-height:499px){#guide{align-content:start;grid-template-rows:repeat(3,minmax(74px,auto));padding-top:48px;padding-bottom:12px}#guide::after{top:12px;font-size:13px}#guide>div{min-height:74px;padding:5px 4px}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<button id="mapBtn" aria-label="World map (M)">🗺️</button><div id="guide" hidden></div>');
const guide=document.getElementById('guide');
function toggleMap(){
  guide.hidden=!guide.hidden;
  const here=regionAt(hero.x);
  guide.innerHTML=regions.map((r,i)=>`<div style="background:${rgb(r.ground.map(v=>v*.7))};${i===here?'border-color:#ffe08a':''}"><b style="font-size:24px">${icons[i]}</b><br>${i+1}. ${r.name}${i===here?'<br>📍 You are here':''}</div>`).join('');
}
document.getElementById('mapBtn').onclick=e=>{toggleMap();e.currentTarget.blur();};
guide.onclick=toggleMap;
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat)toggleMap();});

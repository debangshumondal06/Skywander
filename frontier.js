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

/* Torn, weathered 16th-century map */
#guide{--fo:clamp(10px,3vw,38px);--tw:clamp(130px,26vw,340px);--th:clamp(96px,24vh,230px)}
#guide>i{position:absolute;display:block;pointer-events:none;z-index:0}
#guide>i.wear{inset:var(--fo);border-radius:18px;mix-blend-mode:multiply;opacity:.9;box-shadow:inset 0 0 38px 6px #5a2e1099,inset 0 0 90px #7a4a2255;background:radial-gradient(circle at 76% 24%,transparent 0 26px,#7a4a2288 27px 29px,#7a4a2222 30px 58px,transparent 59px),radial-gradient(ellipse at 6% 8%,#5a2e1a88,transparent 26%),radial-gradient(ellipse at 96% 6%,#6b3b1f66,transparent 22%),radial-gradient(ellipse at 4% 96%,#4a2a1877,transparent 24%),radial-gradient(circle at 22% 62%,#8a5a2a55 0 3px,transparent 4px),radial-gradient(circle at 63% 33%,#8a5a2a55 0 2px,transparent 3px),radial-gradient(circle at 41% 84%,#8a5a2a66 0 4px,transparent 5px),radial-gradient(circle at 88% 57%,#8a5a2a55 0 2px,transparent 3px),radial-gradient(circle at 9% 38%,#8a5a2a44 0 3px,transparent 4px),linear-gradient(90deg,transparent calc(50% - 1px),#4a2c1488 50%,#fff3c877 calc(50% + 1px),transparent calc(50% + 2px)),linear-gradient(0deg,transparent calc(50% - 1px),#4a2c1477 50%,#fff3c866 calc(50% + 1px),transparent calc(50% + 2px)),url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='b'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' seed='9'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .27 0 0 0 0 .1 0 0 0 1.6 -.55'/></filter><rect width='100%' height='100%' filter='url(%23b)'/></svg>"),url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .18 0 0 0 0 .07 0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");animation:mapWearIn 1s ease-out both}
#guide>i.rose{left:calc(var(--fo) + 14px);bottom:calc(var(--fo) + 12px);width:clamp(56px,10vw,120px);aspect-ratio:1;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-50 -50 100 100' fill='none' stroke='%234a2c14' stroke-width='1'><circle r='44'/><circle r='38' stroke-dasharray='1 2'/><circle r='9'/><path d='M0-48L5-5 48 0 5 5 0 48-5 5-48 0-5-5Z' fill='%234a2c1466'/><path d='M0-34L3-3 34 0 3 3 0 34-3 3-34 0-3-3Z'/><path d='M-24-24L-3-3M24-24L3-3M24 24L3 3M-24 24L-3 3' stroke-width='.8'/><text x='-3' y='-50' font-size='9' font-family='Georgia' fill='%234a2c14' stroke='none'>N</text></svg>") center/contain no-repeat;opacity:.5;mix-blend-mode:multiply;animation:mapWearIn 1.4s ease-out both}
#guide>i.tornBurn,#guide>i.tornFibre,#guide>i.tornEdge,#guide>i.tornVoid{right:calc(var(--fo) - 6px);bottom:calc(var(--fo) - 6px);width:var(--tw);height:var(--th);transform-origin:100% 100%;animation:mapTearOpen .85s cubic-bezier(.2,.8,.2,1) .15s both}
#guide>i.tornBurn{clip-path:polygon(100.0% 0.0%,91.8% 1.8%,93.2% 5.8%,85.4% 9.4%,84.1% 14.8%,76.8% 17.6%,83.2% 18.5%,80.1% 23.9%,71.9% 27.0%,73.8% 30.9%,68.5% 34.3%,67.1% 36.7%,68.3% 39.3%,52.4% 44.4%,68.2% 46.3%,57.5% 49.4%,47.0% 52.3%,45.4% 56.5%,46.3% 61.3%,40.1% 63.2%,46.0% 67.2%,46.2% 71.3%,35.1% 73.5%,38.8% 77.0%,27.6% 79.1%,21.6% 83.5%,26.7% 87.1%,23.9% 90.8%,20.8% 92.2%,23.4% 95.8%,20.1% 100.0%,100.0% 100.0%);background:linear-gradient(135deg,#ff9a3d,#7a2f0e 35%,#2a1208);animation:mapTearOpen .85s cubic-bezier(.2,.8,.2,1) .15s both,mapEmber 2.4s ease-in-out 1s infinite}
#guide>i.tornFibre{clip-path:polygon(100.0% 0.0%,94.3% 1.8%,95.3% 5.8%,86.3% 9.4%,84.7% 14.8%,78.5% 17.6%,85.6% 18.5%,82.6% 23.9%,72.4% 27.0%,75.8% 30.9%,70.5% 34.3%,67.8% 36.7%,69.2% 39.3%,53.1% 44.4%,69.5% 46.3%,59.1% 49.4%,49.7% 52.3%,47.3% 56.5%,47.2% 61.3%,41.4% 63.2%,46.7% 67.2%,46.6% 71.3%,36.5% 73.5%,39.8% 77.0%,28.5% 79.1%,23.1% 83.5%,29.5% 87.1%,24.8% 90.8%,22.3% 92.2%,24.0% 95.8%,21.5% 100.0%,100.0% 100.0%);background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .18 0 0 0 0 .07 0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"),linear-gradient(135deg,#fbf1d2,#ecd9a4)}
#guide>i.tornEdge{clip-path:polygon(100.0% 0.0%,94.6% 1.8%,96.7% 5.8%,89.0% 9.4%,86.6% 14.8%,79.5% 17.6%,86.8% 18.5%,84.1% 23.9%,74.8% 27.0%,76.6% 30.9%,71.2% 34.3%,69.9% 36.7%,71.3% 39.3%,55.2% 44.4%,70.5% 46.3%,60.2% 49.4%,50.9% 52.3%,47.8% 56.5%,49.4% 61.3%,43.7% 63.2%,47.9% 67.2%,48.2% 71.3%,38.9% 73.5%,42.1% 77.0%,30.2% 79.1%,24.4% 83.5%,30.4% 87.1%,25.6% 90.8%,23.4% 92.2%,25.9% 95.8%,23.1% 100.0%,100.0% 100.0%);background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .18 0 0 0 0 .07 0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"),linear-gradient(135deg,#d9b86e,#a8803f)}
#guide>i.tornVoid{clip-path:polygon(100.0% 0.0%,97.4% 1.8%,98.2% 5.8%,90.1% 9.4%,88.2% 14.8%,81.2% 17.6%,88.3% 18.5%,86.0% 23.9%,75.6% 27.0%,78.8% 30.9%,73.7% 34.3%,71.6% 36.7%,73.0% 39.3%,56.1% 44.4%,73.3% 46.3%,62.1% 49.4%,51.8% 52.3%,50.4% 56.5%,51.1% 61.3%,45.2% 63.2%,50.9% 67.2%,50.2% 71.3%,40.8% 73.5%,43.6% 77.0%,32.3% 79.1%,26.4% 83.5%,31.4% 87.1%,27.8% 90.8%,25.6% 92.2%,28.3% 95.8%,24.7% 100.0%,100.0% 100.0%);background:radial-gradient(ellipse at 100% 100%,#000 45%,#050308 100%)}
#guide>i.scrap{width:10px;height:7px;background:#ead29a;clip-path:polygon(0 30%,40% 0,100% 20%,80% 100%,20% 80%);opacity:0;animation:mapScrap 2.6s ease-in infinite}
#guide>i.s1{right:calc(var(--tw)*.62);bottom:calc(var(--th)*.55);animation-delay:1s}
#guide>i.s2{right:calc(var(--tw)*.4);bottom:calc(var(--th)*.38);animation-delay:1.7s;transform:scale(.8)}
#guide>i.s3{right:calc(var(--tw)*.78);bottom:calc(var(--th)*.72);animation-delay:2.3s;transform:scale(.7)}
#guide>div{filter:sepia(.35) saturate(.85) contrast(.96)}
#guide>div::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:multiply;opacity:.75;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .18 0 0 0 0 .07 0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"),radial-gradient(ellipse at center,transparent 50%,#3a1f0a77 100%)}
@keyframes mapWearIn{from{opacity:0}}
@keyframes mapTearOpen{0%{transform:scale(.05) rotate(8deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes mapEmber{50%{filter:brightness(1.5) saturate(1.3)}}
@keyframes mapScrap{0%{opacity:0;translate:0 0;rotate:0deg}15%{opacity:.9}100%{opacity:0;translate:-14px 46px;rotate:200deg}}
@media (max-width:699px){#guide{--tw:clamp(120px,48vw,220px);--th:72px;padding-bottom:84px}#guide>i.s1,#guide>i.s2,#guide>i.s3{display:none}#guide>i.rose{width:52px;opacity:.4}}
@media (max-height:499px){#guide{--th:70px}}
@media (prefers-reduced-motion:reduce){#guide>i{animation:none!important}#guide>i.scrap{display:none}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<button id="mapBtn" aria-label="World map (M)">🗺️</button><div id="guide" hidden></div>');
const guide=document.getElementById('guide');
function toggleMap(){
  guide.hidden=!guide.hidden;
  const here=regionAt(hero.x);
  guide.innerHTML=regions.map((r,i)=>`<div style="background:${rgb(r.ground.map(v=>v*.7))};${i===here?'border-color:#ffe08a':''}"><b style="font-size:24px">${icons[i]}</b><br>${i+1}. ${r.name}${i===here?'<br>📍 You are here':''}</div>`).join('')+'<i class="wear"></i><i class="rose"></i><i class="tornBurn"></i><i class="tornFibre"></i><i class="tornEdge"></i><i class="tornVoid"></i><i class="scrap s1"></i><i class="scrap s2"></i><i class="scrap s3"></i>';
}
document.getElementById('mapBtn').onclick=e=>{toggleMap();e.currentTarget.blur();};
guide.onclick=toggleMap;
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat)toggleMap();});

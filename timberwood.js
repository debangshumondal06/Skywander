// Timberwood Works: lifelike artisans and dog, a shop for knight apparel and horse decorations,
// tree felling / climbing / rain shelter, and touch-friendly controls for this landscape. Load last.
(() => {
  const IW=regions.findIndex(r=>r.kind==='ironwood'), OKEY='skywanderOutfit';
  const inIW=()=>regionAt(hero.x)===IW;
  const npcs=()=>props.filter(p=>p.role);
  const dogProp=()=>props.find(p=>p.kind==='twDog');
  const rainy=()=>typeof WX!=='undefined'&&(WX.k>.12||WX.mode==='rain'||WX.mode==='storm');
  COVER.push('guildWorkshop','guildRestShelter');

  // ---------- Artisans ----------
  const SKIN={tailor:'#e2b48c',saddler:'#b98262',courier:'#d9a57d',sawyer:'#c99673',woodcutter:'#d4a075',villager:'#d9ab82',matron:'#e0b690',farmer:'#c89470',elder:'#d8b08e',tribal:'#b27a52'};
  const FIT={ // shirt, trousers, apron, hat
    tailor:['#8c4350','#3d3a4a','#e6d8b4','beret'],saddler:['#40596a','#4a3a2c','#8a5a30','cap'],courier:['#b8863f','#3a4a3a','#6a5a3a','hat'],
    sawyer:['#cfc4a4','#5a4a3a','#00000000','straw'],woodcutter:['#566e3d','#3e3329','#4a3a2a','hood'],villager:['#6a8f5a','#4a3d30','#d9cfae','cap'],matron:['#a9585f','#4a3a3a','#e8dcc0','scarf'],farmer:['#8a7a4a','#4a3f33','#00000000','straw'],elder:['#6a6f8a','#3d3a44','#00000000','cap'],tribal:['#9a6a3a','#6a4a30','#00000000','feather']};
  const ik=(sx,sy,tx,ty,L1,L2,bend)=>{let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);const m=L1+L2-.5;if(d>m){dx*=m/d;dy*=m/d;d=m;}
    const a=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d||1)))),b=Math.atan2(dy,dx)+bend*a;
    return [sx+Math.cos(b)*L1,sy+Math.sin(b)*L1,sx+dx,sy+dy];};
  function limbIK(col,skin,w,sx,sy,tx,ty,bend){const [ex,ey,hx,hy]=ik(sx,sy,tx,ty,18,17,bend);stroke(col,w,sx,sy,ex,ey);stroke(skin,w-1,ex,ey,hx,hy);circle(hx,hy,3,skin);return [hx,hy];}
  function legFK(col,hx,hy,a1,a2){const kx=hx+Math.sin(a1)*22,ky=hy+Math.cos(a1)*22,fx=kx+Math.sin(a2)*22,fy=ky+Math.cos(a2)*22;
    stroke(col,7.5,hx,hy,kx,ky);stroke(col,6.5,kx,ky,fx,fy);stroke('#2a1b14',6.6,fx,fy-4,fx,fy-1);stroke('#2a1b14',5,fx,fy-2,fx+7,fy-1.6);}
  const walkAng=ph=>[[Math.sin(ph)*.55,Math.sin(ph)*.16-Math.max(0,Math.cos(ph))*.5],[Math.sin(ph+Math.PI)*.55,Math.sin(ph+Math.PI)*.16-Math.max(0,Math.cos(ph+Math.PI))*.5]];

  window.twDrawWorker=function(p,x,y,s){
    const now=elapsed,dt=Math.min(.05,Math.max(0,now-(p._t??now)));
    if(dt>0){const dx=Math.abs(wrap(p.x-(p._x??p.x)+WORLD/2)-WORLD/2);p._v=lerp(p._v||0,dx/dt,.25);p._g=((p._g||0)+Math.min(p._v,160)*dt/50)%1;}
    p._t=now;p._x=p.x;
    const role=p.role,t=now+p.phase*3,[shirt,pants,apron,hat]=FIT[role],skin=SKIN[role];
    let mode=p.mode;if(mode==='walk'&&p._v<8)mode='idle';
    const talk=mode==='talk',seated=mode==='rest'||mode==='shelter',walking=mode==='walk',working=mode==='work';
    const br=Math.sin(now*1.9+p.phase)*.9,ph=(p._g||0)*Math.PI*2;
    let hipY=-44,lean=0,legs=[[-.05,0],[.07,0]],headDip=0,station=null,farT=null,nearT=null,mouth=0,extra=null;
    if(walking){legs=walkAng(ph);hipY=-44+Math.abs(Math.cos(ph))*1.6;lean=.04;}
    if(seated){hipY=-28;legs=[[1.5,-.02],[1.42,.04]];}
    c.save();c.translate(x,y);c.scale(s*p.face,s);oval(0,0,17,4,'#0004');
    // stations and work cycles
    if(working){
      if(p.chore==='sweep'){const k=Math.sin(t*3.2);legs=[[-.15,0],[.17,0]];lean=.1;headDip=4;farT=[16+k*7,-52];nearT=[24+k*7,-45];
        extra=()=>{const bx=24+k*7,ex=40+k*14;stroke('#8a6a3a',2.6,bx,-45,ex,-2);poly('#c9a24a',ex-6,-2,ex+8,-2,ex+5,-10);for(let i=0;i<4;i++){const q=(t*1.6+i/4)%1;circle(ex+10+q*14,-3-q*6,1.6+q*2,`rgba(200,185,150,${.5*(1-q)})`);}};}
      else if(p.chore==='water'){const k=Math.sin(t*1.2);legs=[[-.08,0],[.1,.02]];lean=.06;nearT=[26,-62];farT=[20,-56];
        extra=()=>{poly('#7a8a96',22,-66,34,-66,32,-52,24,-52);stroke('#7a8a96',3,34,-62,46,-52+k*2);for(let i=0;i<5;i++){const q=(t*1.4+i/5)%1;circle(47+q*4,-50+q*46,1.3,`rgba(120,190,230,${1-q})`);}box(54,-14,10,14,'#a9774a');for(let i=-1;i<=1;i++)stroke('#4f8a3a',2,59,-14,59+i*5,-22-Math.abs(i)*2);};}
      else if(p.chore==='grind'){const k=Math.sin(t*4),hh=Math.max(0,k)*18;legs=[[-.12,0],[.14,0]];lean=.08;headDip=4;nearT=[26,-62+hh];farT=[22,-60+hh];
        station=()=>{box(21,-10,26,10,'#7a5a3a');oval(34,-10,13,3,'#7a5a3a');oval(34,-18,10,3,'#4a3524');};
        extra=()=>{stroke('#6a4a2a',4,34,-62+hh,34,-24);if(k<-.7)for(let i=0;i<4;i++)circle(34+Math.cos(i*2)*6,-22-i*3,1.3,'rgba(230,210,150,.6)');};}
      else if(p.chore==='stir'){legs=[[-.06,0],[.08,0]];lean=.06;headDip=4;nearT=[28+Math.cos(t*3)*5,-48+Math.sin(t*3)*2];farT=[20,-56];
        station=()=>{box(26,-4,22,4,'#5a4a3a');oval(37,-8,11,7,'#2b241c');oval(37,-12,11,5,'#3a3a3e');oval(37,-14,9,3,'#c28a4a');for(let i=0;i<3;i++)poly(['#e8542f','#ff9d2e','#ffe27a'][i],31+i*5,-2,33+i*5+Math.sin(t*10+i)*2,-12-i*3,36+i*5,-2);};
        extra=()=>{stroke('#6a4a2a',2,28+Math.cos(t*3)*5,-48,36+Math.cos(t*3)*3,-16);for(let i=0;i<4;i++){const q=(t*.8+i/4)%1;circle(37+Math.sin(t+i)*4,-18-q*34,3+q*5,`rgba(235,235,240,${.5*(1-q)})`);}};}
      else if(role==='tailor'){
        const cyc=t%9,measure=cyc>6;legs=[[-.12,0],[.1,.02]];headDip=measure?0:5;lean=.07;
        station=()=>{box(14,-40,44,4,'#6a4a2c');box(17,-36,4,36,'#59391f');box(51,-36,4,36,'#59391f');poly('#c9b48a',16,-42,40,-42,46,-40,18,-40);poly('#9b3c45',22,-44,34,-44,38,-41,24,-41);};
        if(measure){farT=[8,-76];nearT=[40,-70+Math.sin(t*2)*2];extra=()=>{c.strokeStyle='#e8d8a8';c.lineWidth=1.4;c.beginPath();c.moveTo(8,-76);c.quadraticCurveTo(24,-62+Math.sin(t*3)*2,40,-70);c.stroke();};}
        else{farT=[24,-45];const k=Math.sin(t*5);nearT=[26+k*3,-46-Math.abs(k)*13];extra=()=>{stroke('#e8dcc0',1,26+k*3,-46-Math.abs(k)*13,24,-41);stroke('#cfd6dc',1.6,26+k*3,-47-Math.abs(k)*13,28+k*3,-52-Math.abs(k)*13);};}
      }else if(role==='saddler'){
        const u=(t*2.1)%1,up=u<.6?u/.6:1-(u-.6)/.4*1.0,hy=-47-Math.max(0,Math.min(1,u<.6?u/.6:1-(u-.6)/.15))*30;
        legs=[[-.14,0],[.12,.02]];lean=u>.6?.12:.04;headDip=4;
        station=()=>{box(16,-40,40,4,'#5a3c24');box(19,-36,4,36,'#4a2f1a');box(49,-36,4,36,'#4a2f1a');poly('#8a5a30',20,-43,46,-43,50,-41,22,-41);box(26,-47,12,6,'#7a7f86');};
        farT=[24,-46];nearT=[34,hy];
        extra=()=>{const hx=34,hyy=hy;stroke('#5a3c24',2.4,hx,hyy,hx+2,hyy-14);box(hx-4,hyy-19,10,6,'#8a8f96');
          if(u>.7&&u<.88)for(let i=0;i<5;i++){const q=(u-.7)/.18;circle(34+Math.cos(i*1.7)*q*12,-46-Math.sin(i*2.3+1)*q*10,1.3,`rgba(255,${180+i*10},90,${1-q})`);}};
      }else if(role==='woodcutter'||p.chore==='chop'){
        const u=(t/1.8)%1,wind=u<.55?u/.55:u<.7?1-(u-.55)/.15:0,th=u<.55?lerp(-.6,-1.9,u/.55):u<.7?lerp(-1.9,2.6,(u-.55)/.15):lerp(2.6,-.6,(u-.7)/.3);
        const hx=u<.55?lerp(14,-4,u/.55):u<.7?lerp(-4,30,(u-.55)/.15):lerp(30,14,(u-.7)/.3),hyy=u<.55?lerp(-60,-100,u/.55):u<.7?lerp(-100,-48,(u-.55)/.15):lerp(-48,-60,(u-.7)/.3);
        legs=[[-.3,0],[.34,.05]];lean=u<.55?-.08:u<.7?.3:.12;headDip=u>.55?4:0;
        station=()=>{box(26,-26,30,26,'#6a482c');oval(41,-26,15,4,'#d1a36c');oval(41,-26,8,2,'#8b623b');box(31,-36,20,10,'#80542f');oval(51,-31,3,5,'#c6965c');};
        farT=[hx+Math.sin(th)*14,hyy-Math.cos(th)*14];nearT=[hx,hyy];
        extra=()=>{const ex=hx+Math.sin(th)*44,ey=hyy-Math.cos(th)*44;stroke('#6a4a2a',3,hx-Math.sin(th)*6,hyy+Math.cos(th)*6,ex,ey);
          const nx=Math.cos(th)*8,ny=Math.sin(th)*8;poly('#9aa0a6',ex-nx,ey-ny,ex+nx*1.4,ey+ny*1.4,ex+Math.sin(th)*10+nx,ey-Math.cos(th)*10+ny);
          if(u>.7&&u<.9){const q=(u-.7)/.2;for(let i=0;i<6;i++)poly('#d1a36c',40+Math.cos(i*1.9)*q*18,-30-Math.abs(Math.sin(i*2.7))*q*22-q*4,44+Math.cos(i*1.9)*q*18,-30-Math.abs(Math.sin(i*2.7))*q*22-q*4,42+Math.cos(i*1.9)*q*18,-33-Math.abs(Math.sin(i*2.7))*q*22);}};
      }else if(role==='sawyer'){
        const k=Math.sin(t*3);legs=[[-.18,0],[.2,.03]];lean=.1+k*.07;headDip=5;
        farT=[26+k*9,-60];nearT=[34+k*9,-64];
        extra=()=>{stroke('#8a8f96',2.2,34+k*9,-70,72+k*9,-70);stroke('#5a3a22',4,34+k*9,-70,34+k*9,-60);
          for(let i=0;i<6;i++){const q=(t*1.3+i/6)%1;circle(62+Math.sin(i*3)*5,-70+q*62,1.2,`rgba(230,205,150,${1-q})`);}};
      }else{ // courier folds and sorts garments at the rack
        const k=Math.sin(t*2.4);legs=[[-.06,0],[.08,0]];lean=.05;headDip=3;
        farT=[22,-60+k*3];nearT=[28,-56-k*3];extra=()=>{poly('#9b3c45',20,-66+k*3,34,-60-k*3,32,-52,20,-56);};
      }
    }
    if(talk){legs=[[-.05,0],[.07,0]];nearT=[22+Math.sin(now*2.2)*5,-72+Math.sin(now*4)*4];mouth=Math.abs(Math.sin(now*9))*2.4;}
    let torchAt=null;
    if(p.panic){farT=[-6+Math.sin(now*14)*4,-104];nearT=[12+Math.sin(now*13)*4,-100];mouth=2.6;lean=-.05;}
    else if(p.torch){const wob=Math.sin(now*9)*3;if(role==='tribal'){farT=[24,-74+wob];torchAt=farT;}else{nearT=[28,-76+wob];torchAt=nearT;}}
    if(role==='tribal'&&!p.chore&&!p.panic){if(p.atk==='wind'){nearT=[-8,-74];lean=-.12;}else if(p.atk==='jab'){nearT=[36,-66];lean=.2;}}
    const sx0=lean*30,sy0=hipY-30+Math.abs(lean)*4,sh=sx0,sy=sy0;
    // far arm and leg
    if(farT)limbIK(shirt,skin,5.2,sh-2,sy+2,farT[0],farT[1],1);
    else if(walking)limbIK(shirt,skin,5.2,sh-2,sy+2,sh-2+Math.sin(ph)*16,sy+30-Math.abs(Math.sin(ph))*3,1);
    else if(seated)limbIK(shirt,skin,5.2,sh-2,sy+2,10,sy+22,1);
    else limbIK(shirt,skin,5.2,sh-2,sy+2,sh-5,sy+33+br*.3,1);
    legFK('#2f2924',-3,hipY,legs[1][0],legs[1][1]);
    if(station)station();
    // torso, belt, apron
    poly(shirt,-10,hipY,10,hipY,11+sx0,sy+br*.4,-11+sx0,sy+br*.4);
    box(-10,hipY-3,20,4,'#4a3220');box(-1,hipY-3,3,4,'#d8ad4c');
    if(apron!=='#00000000'){poly(apron,-8+sx0*.3,sy+8,8+sx0*.3,sy+8,10,hipY+20,-10,hipY+20);box(-4+sx0*.3,sy+16,8,6,'#00000022');}
    else{stroke('#7a4a2a',2.2,-6+sx0,sy+1,-5,hipY);stroke('#7a4a2a',2.2,6+sx0,sy+1,5,hipY);}
    poly(pants,-9,hipY,9,hipY,8,hipY+8,-8,hipY+8);
    legFK(pants,2,hipY,legs[0][0],legs[0][1]);
    if(seated){box(-14,-28,28,3,'#7a5532');box(-10,-25,3,25,'#5a3b22');box(7,-25,3,25,'#5a3b22');}
    // near arm
    let hand;
    if(nearT)hand=limbIK(shirt,skin,5.6,sh+2,sy+2,nearT[0],nearT[1],-1);
    else if(walking)hand=limbIK(shirt,skin,5.6,sh+2,sy+2,sh+2+Math.sin(ph+Math.PI)*16,sy+30-Math.abs(Math.sin(ph))*3,-1);
    else if(seated){const sip=(t%7)<2.2,tt=sip?Math.sin(((t%7)/2.2)*Math.PI):0;hand=limbIK(shirt,skin,5.6,sh+2,sy+2,lerp(18,12,tt),lerp(sy+18,sy-6,tt),-1);box(hand[0]-3,hand[1]-5,6,7,'#c9c9c9');}
    else hand=limbIK(shirt,skin,5.6,sh+2,sy+2,sh+5,sy+33+br*.3,-1);
    if(extra)extra();
    if(torchAt){const [tx,ty]=torchAt;stroke('#5a3a22',3,tx,ty+8,tx+2,ty-14);glow(tx+2,ty-22,44,'#ff9d4a');for(let i=0;i<3;i++)circle(tx+2+Math.sin(now*18+i)*1.5,ty-18-i*4+Math.sin(now*22+i)*1.2,6-i*1.6,['#e8542f','#ff9d2e','#ffe27a'][i]);}
    if(role==='tribal'&&!p.chore&&!p.panic&&hand){const hx0=hand[0],hy0=hand[1];
      if(p.atk==='wind'){stroke('#6a4a2a',2.6,hx0-34,hy0+6,hx0+30,hy0-6);poly('#cfd4d8',hx0+30,hy0-6,hx0+42,hy0-9,hx0+32,hy0-1);}
      else if(p.atk==='jab'){stroke('#6a4a2a',2.6,hx0-12,hy0,hx0+56,hy0-3);poly('#cfd4d8',hx0+56,hy0-3,hx0+70,hy0-6,hx0+58,hy0+3);}
      else{stroke('#6a4a2a',2.6,hx0-1,hy0+34,hx0+2,hy0-58);poly('#cfd4d8',hx0+2,hy0-58,hx0+6,hy0-72,hx0-2,hy0-60);}}
    if(p.carry==='bucket'&&hand){stroke('#7a5532',1.4,hand[0],hand[1],hand[0]+1,hand[1]+10);poly('#8a6a3c',hand[0]-6,hand[1]+10,hand[0]+8,hand[1]+10,hand[0]+6,hand[1]+24,hand[0]-4,hand[1]+24);oval(hand[0]+1,hand[1]+10,7,2,'#4a90b8');}
    // courier's pack and satchel
    if(role==='courier'){poly('#6a4a2a',-16+sx0,sy-2,-6+sx0,sy-6,-4+sx0,sy+22,-18+sx0,sy+20);box(-14+sx0,sy-9,8,5,'#8a5a30');}
    // head
    const hx=sx0*1.08,hy=sy-12+headDip+br*.3;
    stroke(skin,5,sx0,sy+1,hx,hy+7);circle(hx,hy,9,skin);circle(hx-8,hy+1,2.2,skin);
    const blink=(now*.8+p.phase)%4<.12;
    if(blink)stroke('#2a1b14',1.2,hx+3,hy-1,hx+6,hy-1);else{circle(hx+4.5,hy-1,1.5,'#fff');circle(hx+5,hy-1,.9,'#1b1410');}
    stroke('#6a4a3a',1.3,hx+3,hy-5.6,hx+7,hy-5);stroke('#b8896a',1.5,hx+8.6,hy-1,hx+10,hy+2);
    if(mouth)oval(hx+5,hy+4.6,2.2,mouth*.6,'#5a2a22');else stroke('#7a4a3a',1.3,hx+3,hy+5,hx+7,hy+4.6);
    if(role==='woodcutter'||role==='sawyer'){poly(role==='sawyer'?'#d9d9de':'#4a3626',hx-7,hy+3,hx+7,hy+4,hx+5,hy+13,hx-3,hy+14);}
    if(hat==='beret'){oval(hx-1,hy-8,12,5,'#7c3444');circle(hx-1,hy-13,2,'#7c3444');}
    else if(hat==='cap'){poly('#364b5a',hx-9,hy-3,hx-6,hy-11,hx+7,hy-11,hx+10,hy-3);box(hx+5,hy-4,8,2,'#2a3a46');}
    else if(hat==='hat'){oval(hx,hy-6,14,3,'#6a5232');poly('#7a6038',hx-7,hy-6,hx-5,hy-15,hx+6,hy-15,hx+8,hy-6);stroke('#c94a4a',1.6,hx-3,hy-14,hx-10,hy-22);}
    else if(hat==='straw'){oval(hx,hy-6,15,3.5,'#d8bc72');poly('#e2c880',hx-7,hy-6,hx-5,hy-14,hx+6,hy-14,hx+8,hy-6);}
    else if(hat==='scarf'){poly('#c9873c',hx-10,hy+3,hx-8,hy-9,hx+6,hy-10,hx+10,hy-2,hx+4,hy-5,hx-3,hy-4);stroke('#c9873c',3,hx-9,hy+2,hx-14,hy+12);}
    else if(hat==='feather'){box(hx-9,hy-8,19,3.4,'#8a3b2a');stroke('#d8c7a0',2.4,hx-3,hy-8,hx-8,hy-22);stroke('#4a90b8',1.6,hx-3,hy-9,hx-6,hy-19);poly('#2a1b14',hx-10,hy-5,hx-8,hy-11,hx+8,hy-11,hx+10,hy-5);}
    else{poly('#3e3a2a',hx-10,hy+2,hx-8,hy-11,hx+7,hy-11,hx+10,hy-1,hx+4,hy-4,hx-3,hy-3);}
    c.restore();
  };

  // ---------- The workshop dog ----------
  const dog={mode:'wander',t:3,tx:0,greetCool:0,sat:0,v:0,face:1,g:0};
  window.twDrawDog=function(p,x,y,s){
    const t=elapsed+p.phase,mode=p.mode,v=p._v||0,trot=v>14&&mode!=='sniff'?1:0,g=(p._g||0)*Math.PI*2;
    const play=mode==='play',bow=play&&Math.sin(t*2)>.25,jump=play&&!bow?Math.abs(Math.sin(t*5))*12:0,sit=mode==='sit'||mode==='scratch'||mode==='greetSit',lie=mode==='shelter';
    const sn=mode==='sniff',breath=Math.sin(t*3)*.6,wag=Math.sin(t*(sit||play||mode==='greetSit'?15:7))*(play||mode==='greetSit'?.7:.3);
    c.save();c.translate(x,y-jump);c.scale(s*p.face*1.15,s*1.15);oval(0,jump,20,3.5,'#0004');
    const bodyY=lie?-12:sit?-22:-27,hipX=-15,shX=13,bounce=trot?Math.abs(Math.sin(g))*1.8:0;
    const leg=(hx,hy,a1,a2,col)=>{const kx=hx+Math.sin(a1)*10,ky=hy+Math.cos(a1)*10,fx=kx+Math.sin(a2)*10,fy=ky+Math.cos(a2)*10;stroke(col,4,hx,hy,kx,ky);stroke(col,3.4,kx,ky,fx,fy);oval(fx+1.5,fy-.5,3.6,2,'#d9b78a');};
    const dark='#8a5a30',mid='#b9814a';
    let fa=[[0,0],[0,0]],ra=[[0,0],[0,0]];
    if(trot){fa=[[Math.sin(g)*.7,Math.sin(g)*.2-Math.max(0,Math.cos(g))*.6],[Math.sin(g+Math.PI)*.7,Math.sin(g+Math.PI)*.2-Math.max(0,Math.cos(g+Math.PI))*.6]];ra=[fa[1],fa[0]];}
    if(bow){fa=[[1.0,1.5],[1.1,1.6]];}
    if(play&&!bow){fa=[[.9,1.2],[1.0,1.3]];ra=[[-.6,-.9],[-.5,-.8]];}
    const hipY=bodyY+6+(bow?-9:0)+(sit?10:0),shY=bodyY+6+(bow?9:0);
    if(!lie){leg(shX-3,shY,fa[1][0],fa[1][1],dark);leg(hipX+3,hipY,ra[1][0],ra[1][1],dark);}
    // tail
    stroke(dark,3.4,hipX-8,bodyY+2-bounce,hipX-20,bodyY-8-(sit?0:3)+wag*10,hipX-24,bodyY-14+wag*14);
    // body
    oval(0,bodyY-bounce+breath*.3,24,10.5,mid);oval(hipX,hipY-8,13,10,mid);oval(shX,shY-8+(bow?4:0),13,10.5,'#c28c54');oval(4,bodyY+5,17,5,'#e6cfa4');
    for(let i=0;i<4;i++)stroke('#9a6a3a',1.2,-8+i*6,bodyY-8,-6+i*6,bodyY-3);
    if(lie){stroke(dark,4,12,-6,26,-3);stroke(dark,4,-12,-4,-24,-3);}
    else{if(sit){stroke(dark,4,hipX+2,hipY,hipX+14,hipY+10);oval(hipX+16,hipY+10,4,2,'#d9b78a');}
      leg(shX+4,shY,fa[0][0],fa[0][1],'#9a6a3a');if(!sit)leg(hipX-2,hipY,ra[0][0],ra[0][1],'#9a6a3a');}
    // neck and head
    let hd=sn?.95:bow?.55:lie?.5:0,hx=shX+12,hy=bodyY-11+(bow?14:0)+(sn?16:0)+(lie?10:0)-Math.sin(t*2)*.4;
    if(mode==='scratch'){hd=-.3;hy+=2;}
    stroke('#c28c54',9,shX+4,shY-13+(bow?4:0),hx,hy+3);
    c.save();c.translate(hx,hy);c.rotate(hd*(sn?1:.8));
    oval(0,0,10,8.4,'#c9945a');poly('#b9814a',4,-2,17,1,17,5,4,6);oval(17,2,3.2,2.5,'#2a1b14');
    if(sn){oval(18+Math.sin(t*22)*.9,3,3.4,2.6,'#2a1b14');}
    circle(5,-3,1.6,'#fff');circle(5.3,-3,1,'#1b1410');stroke('#5a3a1e',1,2,-6,8,-5);
    const flop=Math.sin(t*4+1)*(trot||play?4:1.2);poly('#7a4a28',-3,-5,-8+flop,-6,-9+flop*.6,6,-3,3);
    if(play||mode==='greetSit'||(trot&&v>40)){oval(12,8.2,2.6,Math.abs(Math.sin(t*10))*3.2+1,'#e06a7a');}
    c.restore();
    // sniffing nose line and playful bark
    if(sn)for(let i=0;i<3;i++){const q=(t*1.3+i/3)%1;circle(hx+18+q*8,hy+4-q*5,1.2,`rgba(255,255,255,${.5*(1-q)})`);}
    if(play&&Math.sin(t*2)<-.55){c.fillStyle='#ffe9b0';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(Math.sin(t*10)>0?'Woof!':'Arf!',hx+16,hy-16);}
    if(mode==='scratch'){const k=Math.sin(t*20)*4;stroke(dark,3.6,hipX+4,hipY-2,hx-6+k,hy+4);oval(hx-6+k,hy+4,3,2,'#d9b78a');}
    if(mode==='greetSit'){const k=Math.sin(t*5)*.2;stroke('#9a6a3a',3.6,shX+4,shY-6,shX+14,shY-18+k*10);oval(shX+16,shY-19+k*10,3.4,2.2,'#d9b78a');}
    c.restore();
  };
  function dogUpdate(dt){
    const d=dogProp();if(!d)return;
    const wet=rainy(),homeX=d.home,sX=homeX-640;
    const dx0=d.x;dog.t-=dt;dog.greetCool-=dt;
    const gap=wrap(hero.x-d.x+WORLD/2)-WORLD/2,near=Math.abs(gap)<300&&Math.abs(hero.depth-d.d)<.45&&!inCave&&!onTower;
    let mode=d.mode,target=null,speed=0;
    if(wet){mode='shelter';target=sX+100;speed=95;}
    else if(near&&dog.greetCool<=0&&dog.mode!=='greetSit'&&dog.mode!=='greetSniff'){dog.mode='greetRun';dog.t=9;}
    if(!wet&&(dog.mode==='greetRun')){mode='wander';target=hero.x-hero.face*55;speed=125;
      if(Math.abs(wrap(target-d.x+WORLD/2)-WORLD/2)<10||dog.t<0){dog.mode='greetSniff';dog.t=2.6;}}
    else if(!wet&&dog.mode==='greetSniff'){mode='sniff';target=null;d.face=Math.sign(gap)||d.face;if(dog.t<0){dog.mode='greetSit';dog.t=4;}}
    else if(!wet&&dog.mode==='greetSit'){mode='greetSit';d.face=Math.sign(gap)||d.face;if(dog.t<0||!near){dog.mode='wander';dog.greetCool=30;dog.t=1;}}
    else if(!wet){
      if(dog.t<0){const r=Math.random();dog.mode=r<.3?'wander':r<.52?'sniff':r<.72?'play':r<.88?'sit':'scratch';dog.t=3+Math.random()*4;dog.tx=homeX+(Math.random()-.5)*600;}
      mode=dog.mode;if(mode==='wander'){target=dog.tx;speed=62;}else if(mode==='sniff'){target=d.x+d.face*50;speed=16;}else if(mode==='play'){target=d.x+Math.sin(elapsed*1.7)*80;speed=60;}
    }
    if(wet&&dog.mode.startsWith('greet'))dog.mode='wander';
    d.mode=mode;
    if(target!==null){const dx=wrap(target-d.x+WORLD/2)-WORLD/2;if(Math.abs(dx)>4){d.x+=Math.sign(dx)*Math.min(Math.abs(dx),speed*dt);d.face=Math.sign(dx)||d.face;}}
    d.d=wet?.84:.84+.03*Math.sin(elapsed*.4+d.phase);
    const mv=Math.abs(wrap(d.x-dx0+WORLD/2)-WORLD/2)/Math.max(dt,.001);d._v=lerp(d._v||0,mv,.2);d._g=((d._g||0)+Math.min(d._v,140)*dt/36)%1;
  }

  // ---------- Shop: knight apparel and horse decoration ----------
  const ITEMS=[
    {id:'cape',name:'Azure Cape',slot:'knight',wood:12,fish:3,note:'Deep blue cloth, hemmed and weighted.'},
    {id:'tabard',name:'Forest Tabard',slot:'knight',wood:14,fish:4,note:'Green wool with a sturdy collar.'},
    {id:'plume',name:'Golden Plume',slot:'knight',wood:10,fish:3,note:'A bright plume for your helm.'},
    {id:'trim',name:'Gilt Trim',slot:'knight',wood:16,fish:5,note:'Gold edging along tabard and shoulders.'},
    {id:'caparison',name:'Crimson Caparison',slot:'horse',wood:15,fish:4,note:'A fringed horse blanket with gold border.'},
    {id:'bridle',name:'Brass Bridle',slot:'horse',wood:10,fish:3,note:'Polished brass rings and fine leather.'},
    {id:'ribbons',name:'Mane Ribbons',slot:'horse',wood:8,fish:2,note:'Braided ribbons that flutter at a gallop.'}];
  let outfit={owned:[],on:[]};
  try{const d=JSON.parse(localStorage.getItem(OKEY)||'null');if(d&&d.owned)outfit=d;}catch(_){}
  const saveOutfit=()=>{try{localStorage.setItem(OKEY,JSON.stringify(outfit));}catch(_){}};
  const shop=document.createElement('div');shop.hidden=true;
  // Inline display:grid overrides the browser's default [hidden] rule, so keep the
  // explicit display value synchronized whenever the dialog opens or closes.
  shop.style.cssText='position:fixed;inset:0;z-index:45;background:#120d08e8;display:none;place-items:center;font:15px Georgia,serif;color:#f4e2bc';
  shop.innerHTML='<div id="twBox" style="width:min(560px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(#3a2614,#2a1a0d);border:3px solid #a97a3e;border-radius:12px;padding:14px 16px;box-shadow:0 10px 40px #000a"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">Timberwood Works · Tailor &amp; Saddler</b><button id="twClose" type="button" aria-label="Close" style="font-size:22px;padding:4px 14px;border-radius:8px;border:0;background:#d8ad4c;color:#2a1a0d">✕</button></div><div id="twSay" style="font-style:italic;margin:6px 0;color:#e8cf9c"></div><div id="twWallet" style="margin:4px 0 8px"></div><div id="twTabs" style="display:flex;gap:8px;margin-bottom:8px"></div><div id="twList"></div></div>';
  document.body.appendChild(shop);
  let tab='knight',shopNPC=null;
  const $=id=>document.getElementById(id);
  function render(){
    $('twWallet').textContent=`In your satchel: ${pack.wood} wood · ${pack.fish} fish`;
    $('twTabs').innerHTML=['knight','horse'].map(k=>`<button type="button" data-tab="${k}" style="flex:1;padding:10px;border-radius:8px;border:2px solid #a97a3e;background:${tab===k?'#d8ad4c':'#3a2614'};color:${tab===k?'#2a1a0d':'#f4e2bc'};font:700 15px Georgia,serif">${k==='knight'?'Knight apparel':'Horse decoration'}</button>`).join('');
    $('twList').innerHTML=ITEMS.filter(i=>i.slot===tab).map(i=>{const own=outfit.owned.includes(i.id),on=outfit.on.includes(i.id);
      const b='padding:10px 12px;border-radius:8px;border:0;font:700 14px Georgia,serif;margin:4px 6px 0 0;';
      return `<div style="border:1px solid #a97a3e66;border-radius:10px;padding:10px;margin-bottom:8px;background:#00000026"><b>${i.name}</b><div style="font-size:13px;color:#d9c295">${i.note}</div>`+
        (own?`<button type="button" data-eq="${i.id}" style="${b}background:${on?'#6fae62':'#d8ad4c'};color:#1a1208">${on?'Worn · tap to remove':'Wear it'}</button>`
        :`<button type="button" data-buy="${i.id}:wood" ${pack.wood<i.wood?'disabled':''} style="${b}background:#d8ad4c;color:#1a1208;${pack.wood<i.wood?'opacity:.45':''}">${i.wood} wood</button><button type="button" data-buy="${i.id}:fish" ${pack.fish<i.fish?'disabled':''} style="${b}background:#7fb6d8;color:#0e1a22;${pack.fish<i.fish?'opacity:.45':''}">${i.fish} fish</button>`)+'</div>';}).join('');
  }
  shop.onclick=e=>{
    const t=e.target.closest('button');if(!t&&e.target===shop){closeShop();return;}if(!t)return;
    if(t.id==='twClose')return closeShop();
    if(t.dataset.tab){tab=t.dataset.tab;return render();}
    if(t.dataset.eq){const id=t.dataset.eq,i=outfit.on.indexOf(id);i>=0?outfit.on.splice(i,1):outfit.on.push(id);saveOutfit();return render();}
    if(t.dataset.buy){const [id,cur]=t.dataset.buy.split(':'),it=ITEMS.find(x=>x.id===id);if(!it||outfit.owned.includes(id))return;
      if(pack[cur]<it[cur]){showToast(`Not enough ${cur}`);return;}pack[cur]-=it[cur];outfit.owned.push(id);outfit.on.push(id);saveOutfit();notifyInventory();
      $('twSay').textContent=shopNPC&&shopNPC.role==='saddler'?'“Fine leatherwork, that. Your horse will turn heads.”':'“A fine fit, Sir Knight. Wear it well.”';showToast(`${it.name} made for you`,3);render();}
  };
  const nearNPC=()=>{if(!inIW()||onTower||inCave||interior)return null;return npcs().find(p=>Math.abs(off(p.x,hero.x))<115&&Math.abs(p.d-hero.depth)<.26&&(p.role==='tailor'||p.role==='saddler'))||null;};
  function openShop(n){shopNPC=n;tab=n.role==='saddler'?'horse':'knight';$('twSay').textContent=n.role==='saddler'?'“Bridles, blankets and ribbons for your horse. Wood or fish, either will do.”':'“Capes, tabards and plumes, cut to your measure. Wood or fish, either will do.”';shop.hidden=false;shop.style.display='grid';render();}
  function closeShop(){shop.hidden=true;shop.style.display='none';shopNPC=null;}
  addEventListener('keydown',e=>{
    if(!window.lumenStarted||hero.hp<=0)return;
    if(!shop.hidden&&(e.code==='Escape'||e.code==='KeyE')){closeShop();e.stopImmediatePropagation();return;}
    if(e.code!=='KeyE'||e.repeat||hero.mount)return;
    const n=nearNPC();if(n){openShop(n);e.stopImmediatePropagation();return;}
    if(rainy()&&inIW()||rainy()&&coverNear()){if(startShelter()){e.stopImmediatePropagation();}}
  },true);

  // Equipment on the knight and horses
  const REMAP={cape:{'#7e1f33':'#1d4a78','#b52e43':'#2f78b8'},tabard:{'#2f4f9e':'#2d7a45'},plume:{'#d7384f':'#e6bd45'}};
  const worn=id=>outfit.on.includes(id);
  const heroBefore=drawHero;
  drawHero=function(x,y,s,lift=0){
    const map={};for(const id of outfit.on)Object.assign(map,REMAP[id]||{});
    const basePoly=poly,remap=Object.keys(map).length>0;
    if(remap)poly=function(col,...p){return basePoly(map[col]||col,...p);};
    try{heroBefore(x,y,s,lift);}finally{poly=basePoly;}
    if(worn('trim')&&!sheltering){c.save();c.translate(x,y-hero.z*s-lift);c.scale(s*hero.face,s);c.strokeStyle='#e8c25a';c.lineWidth=1.8;c.lineJoin='round';
      c.beginPath();c.moveTo(-8,-48);c.lineTo(-11,-16);c.lineTo(0,-21);c.lineTo(11,-16);c.lineTo(8,-48);c.stroke();circle(-13,-53,2.4,'#e8c25a');circle(13,-53,2.4,'#e8c25a');
      c.beginPath();c.moveTo(-12,-55);c.lineTo(12,-55);c.stroke();c.restore();}
  };
  const horseBefore=drawHorse;
  drawHorse=function(x,y,s,a,night){
    horseBefore(x,y,s,a,night);
    const dress=a.ridden||a===hero.mount||a.pet;if(!dress||!(worn('caparison')||worn('bridle')||worn('ribbons')))return;
    const t=elapsed,bob=a.ridden?Math.sin(t*10)*1.5:0,head=(a._h||0)<.25;
    c.save();c.translate(x,y+bob);c.scale(s*a.face,s);
    if(worn('caparison')){poly('#a8283a',-17,-56,16,-58,25,-44,24,-27,-20,-27,-25,-44);poly('#c93a4c',-12,-54,14,-55,20,-44,-14,-44);
      c.strokeStyle='#e8c25a';c.lineWidth=1.6;c.beginPath();c.moveTo(-17,-56);c.lineTo(16,-58);c.lineTo(25,-44);c.lineTo(24,-27);c.lineTo(-20,-27);c.lineTo(-25,-44);c.closePath();c.stroke();
      for(let i=-20;i<=22;i+=5)stroke('#e8c25a',1.4,i,-27,i+Math.sin(t*4+i)*1.2,-21);circle(0,-40,4,'#e8c25a');circle(0,-40,2,'#a8283a');
      if(a.ridden){oval(-2,-56,15,5,'#4f3d31');poly('#b47b43',-14,-59,11,-59,14,-54,-12,-54);}}
    if(head&&worn('bridle')){c.strokeStyle='#4a2f1a';c.lineWidth=1.6;c.beginPath();c.moveTo(34,-82);c.lineTo(41,-72);c.lineTo(48,-66);c.moveTo(46,-73);c.lineTo(52,-67);c.stroke();circle(41,-72,2.2,'#e0b84a');circle(48,-66,2,'#e0b84a');circle(50,-69,2,'#e0b84a');
      if(a.ridden||a===hero.mount){c.strokeStyle='#4a2f1a';c.beginPath();c.moveTo(50,-68);c.quadraticCurveTo(34,-52,20,-60);c.stroke();}}
    if(head&&worn('ribbons'))for(let i=0;i<3;i++){const bx=25+i*5.5,by=-79-i*2.2,w=Math.sin(t*(a.ridden?9:3)+i)*3;poly(['#d9444f','#e8c25a','#4aa0d9'][i],bx,by,bx-6+w,by-4,bx-8+w,by+3);poly(['#d9444f','#e8c25a','#4aa0d9'][i],bx,by,bx+5,by-5+w*.3,bx+4,by+2);}
    c.restore();
  };

  // ---------- Shelter under trees and roofs ----------
  let sheltering=false,zone=null,clearT=0;
  const COVERKIND={ironwoodTree:[62,150],tree:[58,125],pine:[46,125],willow:[62,120],marshTree:[54,120],snowpine:[46,125],guildWorkshop:[150,200],guildRestShelter:[125,125],house:[60,110],woodhouse:[70,120],clanHut:[60,90],keep:[110,160],tower:[40,120]};
  const coverNear=()=>props.find(p=>COVERKIND[p.kind]&&!p.harvested&&Math.abs(off(p.x,hero.x))<85&&Math.abs(p.d-hero.depth)<.22&&!(p.kind==='woodhouse'&&p.hp<=0))||null;
  function startShelter(){
    if(!rainy()||hero.mount||busyNow())return false;
    const p=coverNear();if(!p){showToast('Find a tree or a roof to shelter under',2);return true;}
    sheltering=true;clearT=0;perch=null;showToast('You take shelter from the rain',2.5);return true;
  }
  const busyNow=()=>!window.lumenStarted||hero.hp<=0||interior||inCave||onTower||tourAt!==null||!shop.hidden;
  window.twShelterPose=function(x,y,s,lift){
    if(!sheltering||hero.mount||onTower||inCave)return false;
    const t=elapsed,sh=Math.sin(t*14)*.8;
    const map={};for(const id of outfit.on)Object.assign(map,REMAP[id]||{});const cape=map['#b52e43']||'#b52e43',capeD=map['#7e1f33']||'#7e1f33';
    c.save();c.translate(x,y-hero.z*s);c.scale(s*hero.face,s);oval(0,0,22,5,'#0005');
    stroke('#46526b',9,-2,-22,12,-24,14,-3);stroke('#2b2f3f',7,14,-3,22,-2);stroke('#46526b',8,-8,-20,-12,-3);stroke('#2b2f3f',6,-12,-3,-4,-2);
    poly('#8d9ab1',-10,-46+sh,10,-44+sh,12,-22,-10,-20);poly('#2f4f9e'==='x'?'#000':(map['#2f4f9e']||'#2f4f9e'),-7,-40,7,-38,9,-22,-8,-21);
    poly(capeD,-24,-18,-17,-60,-2,-82,18,-70,26,-44,22,-18);poly(cape,-20,-20,-13,-58,0,-76,14,-66,20,-42,17,-20);
    for(let i=0;i<4;i++)stroke(capeD,1.4,-12+i*7,-70+i*3,-14+i*8,-22);
    circle(8,-58+sh,8.5,'#aebbd0');box(10,-60+sh,8,3,'#171b2b');
    stroke('#9aa7bd',5,10,-44,18,-48);circle(19,-49,3.2,'#aebbd0');
    for(let i=0;i<4;i++){const q=(t*1.1+i/4)%1;circle(-18+i*14,-20+q*18,1.5,`rgba(170,205,235,${1-q})`);}
    c.restore();return true;
  };
  const rainBefore=rainLayers;
  rainLayers=function(k,x0,y0,w,h,mult){
    if(zone&&w===W){c.save();c.beginPath();c.rect(0,0,W,H);c.ellipse(zone.x,zone.y,zone.rx,zone.ry,0,0,Math.PI*2);c.clip('evenodd');rainBefore(k,x0,y0,w,h,mult);c.restore();}
    else rainBefore(k,x0,y0,w,h,mult);
  };

  // ---------- Climb fix, contextual controls ----------
  const climbNow=()=>{
    if(!window.lumenStarted||hero.hp<=0||interior||inCave||onTower||tourAt!==null||hero.mount)return;
    sheltering=false;
    if(perch){perch=null;return;}
    const p=climbable();
    if(p){perch={p,h:CLIMB[p.kind]*(p.s||1),t0:elapsed};hero.face=Math.sign(off(p.x,hero.x))||hero.face;showToast('You climb up. Tap Climb again or jump to come down',3);}
    else showToast('Nothing close enough to climb',2);
  };
  {const old=document.getElementById('climbBtn');if(old){const n=old.cloneNode(true);old.replaceWith(n);
    n.addEventListener('pointerdown',e=>{e.preventDefault();climbNow();});n.addEventListener('contextmenu',e=>e.preventDefault());n.addEventListener('click',e=>e.preventDefault());}}
  const bar=document.createElement('div');bar.id='twBar';
  bar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(122px + env(safe-area-inset-bottom));z-index:12;display:flex;gap:8px';
  const mk=(id,label,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.hidden=true;b.textContent=label;
    b.style.cssText='padding:12px 18px;border-radius:22px;border:2px solid #ffe29a;background:#3a2410ee;color:#ffe9a8;font:700 15px Georgia,serif;touch-action:manipulation;min-width:64px';
    b.addEventListener('pointerdown',e=>{e.preventDefault();fn();});b.addEventListener('contextmenu',e=>e.preventDefault());bar.appendChild(b);return b;};
  const bShop=mk('twShop','Shop',()=>{const n=nearNPC();if(n)openShop(n);});
  const bShelter=mk('twShelter','Shelter',()=>{if(sheltering){sheltering=false;showToast('You step out',1.5);}else startShelter();});
  const bClimb=mk('twClimb','Climb',climbNow);
  const bChop=mk('twChop','Chop',()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{code:'KeyF'})),90);});
  document.body.appendChild(bar);
  const choppable=()=>props.find(p=>p.kind==='ironwoodTree'&&!p.harvested&&Math.abs(off(p.x,hero.x))<110&&Math.abs(p.d-hero.depth)<.2);
  const hintFor=()=>{if(!inIW()||busyNow())return;};
  helpBox.innerHTML=helpBox.innerHTML.replace('<tr><td colspan="3">','<tr><td>E at tailor or saddler</td><td>Shop</td><td>In Timberwood Works, buy knight apparel and horse decorations with wood or fish. Wear them from the same screen</td></tr><tr><td>E in the rain near a tree or roof</td><td>Shelter</td><td>Take shelter. Move to step out</td></tr><tr><td>F beside an old-growth tree</td><td>Hit / Chop</td><td>Fell it for wood. R (Climb on Android) climbs it</td></tr><tr><td colspan="3">');

  // ---------- Per-frame logic ----------
  const twUpdate=update;let holdX=0,holdD=0;
  update=function(dt){
    const hx=hero.x,hd=hero.depth;
    twUpdate(dt);
    if(!window.lumenStarted||hero.hp<=0){sheltering=false;bar.hidden=true;if(!shop.hidden)closeShop();return;}
    if(!shop.hidden){hero.x=hx;hero.depth=hd;hero.moving=false;if(shopNPC){shopNPC.mode='talk';shopNPC.face=Math.sign(off(hero.x,shopNPC.x))||shopNPC.face;}render_tick();}
    const mv=keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown||keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS||keys.Space;
    if(sheltering){hero.moving=false;if(mv||hero.mount||busyNow()||!coverNear()){sheltering=false;}else{clearT=rainy()?0:clearT+dt;if(clearT>3)sheltering=false;}}
    const cv2=rainy()?coverNear():null;
    if(cv2){const sc=(.62+cv2.d*.57)*(cv2.s||1),[rx,hh]=COVERKIND[cv2.kind];zone={x:W/2+off(cv2.x,hero.x),y:groundY(cv2.d)-hh*sc/2,rx:rx*sc,ry:hh*sc/2};}else zone=null;
    dogUpdate(dt);
    // controls that show up only when useful
    const n=nearNPC(),ch=inIW()&&!busyNow()&&!perch?choppable():null,cl=inIW()&&!busyNow()&&!hero.mount?climbable():null;
    bShop.hidden=!n||!shop.hidden;bShelter.hidden=!(rainy()&&!busyNow()&&!hero.mount&&(sheltering||cv2));bShelter.textContent=sheltering?'Step out':'Shelter';
    bClimb.hidden=!(inIW()&&!busyNow()&&!hero.mount&&(cl||perch));bClimb.textContent=perch?'Climb down':'Climb';bChop.hidden=!ch;
    bar.hidden=false;
    // drips from the canopy while sheltering
    if(zone&&Math.random()<dt*3)spawnSplash(hero.x+(Math.random()-.5)*60,hero.depth,.35);
  };
  let rt=0;const render_tick=()=>{if((rt-=1)<0){rt=20;if(!shop.hidden)render();}};
  const twNew=window.lumenGame.newRun,twResume=window.lumenGame.resume;
  window.lumenGame.newRun=window.lumenGame.restart=()=>{twNew();sheltering=false;closeShop();};
  window.lumenGame.resume=()=>{const ok=twResume();sheltering=false;closeShop();return ok;};
})();

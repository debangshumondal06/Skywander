// Sea Cliff vessel: walkable top deck with an open cockpit well, boarding animations, and the cockpit interior.
(() => {
  const HATCH=-20; let stage='deck', anim=null, clockStart=0;
  const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);}, L=(a,b,t)=>a+(b-a)*t;
  const at=()=>onTower&&aboard&&fort?.sea, moored=()=>{const v=window.skywanderVoyage.state;return Math.hypot(v.x,v.z)<30&&ck.speed<.1&&!v.returnRoute;};
  const start=(kind,dur,done)=>{anim={kind,dur,done};clockStart=elapsed;hero.moving=false;};

  const oldUse=use;
  use=function(){
    if(anim)return true;
    if(onTower&&fort?.sea){
      const g=off(hero.x,towerX);
      if(!aboard&&g>190){aboard=true;stage='deck';hero.x=towerX+215;hero.face=-1;start('board',1.5,()=>{hero.x=towerX+160;});return true;}
      if(aboard&&cockpit){
        if(!moored())return oldUse();
        leaveCockpit();window.skywanderVoyage.state.deck=false;stage='deck';hero.x=towerX+HATCH;start('up',1.4);return true;}
      if(aboard&&stage==='deck'){
        if(g>140){hero.face=1;start('leave',1.5,()=>{aboard=false;hero.x=towerX+200;});}
        else if(Math.abs(g-HATCH)<60){hero.x=towerX+HATCH;start('down',1.5,()=>enterCockpit());}
        else if(g<-150){stage='cabin';hero.x=towerX-150;hero.face=1;showToast('You step into the captain’s cabin',2);}
        else showToast('Walk to the open cockpit, the cabin door or the gangplank',2.5);
        return true;}
      if(aboard&&g<-200){stage='deck';hero.x=towerX-190;showToast('Back up on the top deck',2);return true;}
    }
    return oldUse();
  };

  const oldUpdate=update;
  update=function(dt){
    const x=hero.x;oldUpdate(dt);
    if(!at()){anim=null;return;}
    if(anim){hero.x=x;hero.moving=false;hero.z=0;if(elapsed-clockStart>=anim.dur){const d=anim.done;anim=null;d&&d();}return;}
    if(!cockpit){const g=off(hero.x,towerX);hero.x=towerX+Math.max(-225,Math.min(stage==='deck'?215:250,g));}
  };
  const oldNew=window.lumenGame.newRun,oldResume=window.lumenGame.resume;
  window.lumenGame.newRun=window.lumenGame.restart=()=>{oldNew();stage='deck';anim=null;};
  window.lumenGame.resume=()=>{const ok=oldResume();if(ok){stage='deck';anim=null;}return ok;};

  const lamp=(x,y,u)=>{box(x-7*u,y,14*u,18*u,'#4a3020');box(x-4*u,y+3*u,8*u,12*u,'#ffd36b');glow(x,y+9*u,46*u,'#ffd36b');};
  const wheel=(x,y,r,a)=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#8a5528';c.lineWidth=r*.2;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.strokeStyle='#e3bb65';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.9,0,7);c.stroke();
    for(let i=0;i<8;i++){const t=i*Math.PI/4;stroke('#b77a3f',r*.11,0,0,Math.cos(t)*r*1.3,Math.sin(t)*r*1.3);circle(Math.cos(t)*r*1.32,Math.sin(t)*r*1.32,r*.11,'#e0b76a');}circle(0,0,r*.24,'#d8ad4c');circle(0,0,r*.1,'#5a3820');c.restore();};

  function topDeck(){
    const k=Math.min(W/620,H/520,1.7),sx=g=>W/2+g*k,dy=H*.62+Math.sin(elapsed*1.2)*2,t=elapsed,day=(1-Math.cos(clock*Math.PI*2))/2;
    const sky=c.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,rgb(mix([14,20,52],[90,160,225],day)));sky.addColorStop(1,rgb(mix([120,80,110],[250,215,180],day)));box(0,0,W,H,sky);
    box(0,H*.66,W,H*.34,rgb(mix([18,44,78],[60,150,175],day)));for(let i=0;i<40;i++)box((i*173+t*14)%(W+60)-30,H*.68+(i*47)%(H*.3),18+i%4*8,1.5,'#e6fbff55');
    poly('#4f4742',sx(285),H*.64,W,H*.6,W,H,sx(300),H);box(sx(285),H*.6,W,H*.05,'#5f9a55');
    // masts, sails, rigging
    for(const [g,h] of [[-120,.5],[90,.42]]){const x=sx(g),top=dy-H*h;
      for(const e of [-250,235])stroke('#d9c7a3',1,x,top+10,sx(e),dy-20*k);
      stroke('#352117',11*k,x,dy,x,top);stroke('#a9774a',5*k,x-k,dy,x-k,top);
      for(const [yy,w] of [[top+22*k,66],[top+H*h*.45,82]]){stroke('#4a3020',6*k,x-w*k,yy,x+w*k,yy);for(let i=0;i<6;i++){oval(x+(-w*.85+i*w*.34)*k,yy+7*k,w*.2*k,8*k,i%2?'#e2d3ac':'#f4ead0');stroke('#8a6340',1.5,x+(-w*.85+i*w*.34)*k,yy-3,x+(-w*.85+i*w*.34)*k,yy+15*k);}}
      poly('#d9444f',x,top-22*k,x+34*k,top-15*k+Math.sin(t*3+g)*4,x,top-7*k);}
    // hull
    poly('#5a3218',sx(-285),dy-70*k,sx(-235),dy,sx(250),dy,sx(300),dy-34*k,sx(262),dy+H*.2,sx(225),dy+H*.25,sx(-235),dy+H*.25,sx(-270),dy+H*.12);
    for(let i=1;i<8;i++)stroke('#331a0c',1.5,sx(-270),dy+i*H*.031,sx(268),dy+i*H*.031);
    box(sx(-262),dy+H*.19,520*k,5*k,'#d0a054');for(let i=0;i<5;i++){const x=sx(95+i*36);circle(x,dy+H*.09,9*k,'#d8ad5c');circle(x,dy+H*.09,6*k,'#ffd36b');circle(x-210*k,dy+H*.13,6*k,'#2b4f63');}
    // rear rail and deck planking
    for(let g=-145;g<=235;g+=20)box(sx(g),dy-34*k,4*k,34*k,'#8a5c38');box(sx(-150),dy-38*k,392*k,6*k,'#4a2a17');box(sx(-150),dy-39*k,392*k,2*k,'#e2bd72');
    box(sx(-240),dy,495*k,11*k,'#b9804a');for(let g=-235;g<250;g+=26)box(sx(g),dy,1.5,11*k,'#5a3218');
    // stern cabin and door
    box(sx(-255),dy-96*k,104*k,96*k,'#7a4a2a');box(sx(-262),dy-106*k,120*k,12*k,'#4a2a17');box(sx(-262),dy-108*k,120*k,3*k,'#e2bd72');
    box(sx(-223),dy-70*k,42*k,70*k,'#3a1f10');box(sx(-219),dy-66*k,34*k,66*k,'#5e3820');circle(sx(-191),dy-32*k,3*k,'#e6c16c');circle(sx(-202),dy-50*k,8*k,'#ffd36b');lamp(sx(-166),dy-84*k,k);
    // the open cockpit well, seen through the deck
    const x0=sx(HATCH-62),ww=124*k,wh=H*.17;box(x0-6*k,dy,ww+12*k,wh+8*k,'#d0a054');
    const room=c.createLinearGradient(0,dy,0,dy+wh);room.addColorStop(0,'#2a160b');room.addColorStop(1,'#73451f');box(x0,dy,ww,wh,room);
    for(let i=1;i<5;i++)box(x0+i*ww/5,dy,2,wh,'#2a160b66');glow(x0+ww*.5,dy+wh*.3,70*k,'#ffc873');lamp(x0+ww*.82,dy+4*k,k*.8);
    box(x0+8*k,dy+wh*.3,26*k,20*k,'#e7d3a3');stroke('#a3342a',1.5,x0+12*k,dy+wh*.3+15*k,x0+29*k,dy+wh*.3+5*k);
    box(x0+ww*.66,dy+wh*.62,7*k,wh*.38,'#4a2a17');wheel(x0+ww*.69,dy+wh*.6,wh*.2,Math.sin(t*.8)*.25);
    for(const g of [-12,12])stroke('#c99a5a',3*k,sx(HATCH+g),dy,sx(HATCH+g),dy+wh);for(let y=dy+10*k;y<dy+wh;y+=13*k)stroke('#c99a5a',3*k,sx(HATCH-12),y,sx(HATCH+12),y);
    // raised hatch lid and coaming
    poly('#6b4226',x0,dy,x0-22*k,dy-48*k,x0-12*k,dy-52*k,x0+12*k,dy);box(x0-10*k,dy-3*k,10*k,7*k,'#e2bd72');box(x0+ww,dy-3*k,10*k,7*k,'#e2bd72');
    // gangplank to the cliff
    const px=sx(232),qx=sx(305),qy=H*.62;stroke('#8a5c38',13*k,px,dy+4,qx,qy);for(let i=0;i<=5;i++)stroke('#4a2a17',2,L(px,qx,i/5),L(dy,qy,i/5)-6*k,L(px,qx,i/5),L(dy,qy,i/5)+8*k);
    stroke('#d9c7a3',2,px,dy-32*k,qx,qy-34*k);
    // the knight
    const g=off(hero.x,towerX),p=anim?Math.min(1,(t-clockStart)/anim.dur):0;
    const walk=q=>{hero.moving=true;hero.step=t*9;drawHero(L(sx(305),sx(160),q),L(qy,dy,Math.min(1,q*1.9))-Math.abs(Math.sin(t*9))*2,1.15,0);hero.moving=false;};
    if(anim?.kind==='board')walk(ease(p));
    else if(anim?.kind==='leave')walk(1-ease(p));
    else if(anim&&(anim.kind==='down'||anim.kind==='up')){const q=anim.kind==='down'?ease(p):1-ease(p);c.save();c.beginPath();c.rect(0,0,W,dy+wh);c.clip();drawHero(sx(HATCH),dy+q*wh*1.12-Math.abs(Math.sin(q*14))*3,1.15,0);c.restore();}
    else drawHero(sx(g),dy,1.15,0);
    // front rail posts keep clear of the hatch and gangplank
    for(const gg of [-140,-110,110,135])box(sx(gg),dy-12*k,5*k,23*k,'#6b4226');
    if(anim?.kind==='down'&&p>.72){c.fillStyle=`rgba(20,10,4,${(p-.72)/.28})`;c.fillRect(0,0,W,H);}
    if(anim?.kind==='up'&&p<.25){c.fillStyle=`rgba(20,10,4,${1-p/.25})`;c.fillRect(0,0,W,H);}
    const use_=useKey(),tip=Math.abs(g-HATCH)<60?`${use_}: climb down into the open cockpit`:g<-150?`${use_}: enter the cabin`:g>140?`${use_}: cross the gangplank ashore`:'Walk the deck · cabin door ← · open cockpit · gangplank →';
    c.textAlign='center';c.font='600 13px system-ui';c.fillStyle='#fff';c.fillText(anim?'':tip,W/2,72,W-20);
    if(toast.until>t){c.fillStyle='#fff4d5';c.fillText(toast.text,W/2,94,W-20);}
  }
  const oldSea=seaView;
  seaView=function(){return aboard&&!cockpit&&stage==='deck'?topDeck():oldSea();};

  // Cockpit interior, drawn around whatever sea lies beyond the window.
  function cockpitInterior(steer,speed,heading){
    const t=elapsed,wx=W*.085,wy=H*.06,ww=W*.83,wh=H*.63,u=Math.min(W/1280,H/720)*1.0+.05;
    const wood=c.createLinearGradient(0,0,W,H);wood.addColorStop(0,'#2e180c');wood.addColorStop(.5,'#7a4724');wood.addColorStop(1,'#2e180c');
    poly(wood,0,0,wx,0,wx+W*.02,H,0,H);poly(wood,W,0,W-wx,0,W-wx-W*.02,H,W,H);box(0,0,W,wy,wood);
    for(let i=1;i<8;i++){box(i*W/8-8,0,16,wy+6,'#3b2012');circle(i*W/8,wy-4,3,'#e2bd72');}
    // leaded windows with arched heads
    c.strokeStyle='#2c170b';c.lineWidth=13;c.strokeRect(wx,wy,ww,wh);c.strokeStyle='#d8ad5c';c.lineWidth=2.5;c.strokeRect(wx+7,wy+7,ww-14,wh-14);
    for(let i=1;i<3;i++){const x=wx+ww*i/3;stroke('#2c170b',12,x,wy,x,wy+wh);stroke('#c08f49',2,x-3,wy,x-3,wy+wh);}
    for(let i=0;i<3;i++){const x=wx+ww*i/3,w=ww/3;c.strokeStyle='#2c170b';c.lineWidth=7;c.beginPath();c.moveTo(x,wy+52*u);c.quadraticCurveTo(x+w*.05,wy+4,x+w/2,wy+4);c.quadraticCurveTo(x+w*.95,wy+4,x+w,wy+52*u);c.stroke();stroke('#e8fbff22',3,x+w*.12,wy+wh*.5,x+w*.34,wy+wh*.12);}
    for(const x of [wx*.5,W-wx*.5]){stroke('#d8bd82',2,x,wy,x+Math.sin(t*1.3)*4,H*.2);lamp(x+Math.sin(t*1.3)*4,H*.2,1.6*u);
      for(const y of [H*.42,H*.58]){box(x-wx*.4,y,wx*.8,6,'#2c170b');for(let i=0;i<3;i++){const bx=x-wx*.3+i*wx*.24;box(bx,y-24*u,9*u,24*u,['#3f6a5a','#7a3a34','#4a5a7a'][i]);box(bx+2*u,y-30*u,5*u,7*u,'#c9b27a');}}}
    // console
    const top=H*.76;poly('#2c170b',0,H,0,top+H*.04,W*.2,top,W*.8,top,W,top+H*.04,W,H);
    const desk=c.createLinearGradient(0,top,0,H);desk.addColorStop(0,'#a86d38');desk.addColorStop(1,'#43250f');poly(desk,0,H,0,top+H*.055,W*.2,top+8,W*.8,top+8,W,top+H*.055,W,H);
    stroke('#e2bd72',3,0,top+H*.055,W*.2,top+8,W*.8,top+8,W,top+H*.055);for(let i=1;i<12;i++)stroke('#2c170b55',1.5,W*(.2+i*.05),top+8,W*(i*.083),H);
    // chart and dividers, compass binnacle
    const mx=W*.2,my=H*.88;poly('#e7d3a3',mx-90*u,my-30*u,mx+80*u,my-36*u,mx+92*u,my+34*u,mx-84*u,my+40*u);stroke('#7a5128',1.5,mx-70*u,my+12*u,mx-30*u,my-14*u,mx+5*u,my+6*u,mx+55*u,my-16*u);circle(mx+55*u,my-16*u,4*u,'#a3342a');stroke('#c9a45a',3*u,mx+20*u,my+30*u,mx+38*u,my-6*u,mx+56*u,my+30*u);
    const dial=(x,y,r,val,label,col)=>{circle(x,y,r+6*u,'#d8ad4c');circle(x,y,r+2*u,'#5a3820');circle(x,y,r,'#f0e2bb');for(let i=0;i<12;i++){const a=i*Math.PI/6;stroke('#4a2c14',1.2,x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75,x+Math.cos(a)*r*.93,y+Math.sin(a)*r*.93);}
      stroke(col,3*u,x,y,x+Math.cos(val)*r*.7,y+Math.sin(val)*r*.7);circle(x,y,3*u,'#4a2c14');c.fillStyle='#f5dfad';c.font='bold 10px system-ui';c.textAlign='center';c.fillText(label,x,y+r+17*u);};
    dial(W*.37,H*.89,32*u,Math.PI*.8+speed*Math.PI*1.4,'SPEED','#2f8f95');dial(W*.63,H*.89,32*u,heading-Math.PI/2,'HEADING','#a3342a');
    wheel(W/2,H*.82,Math.min(W*.06,H*.095),steer*.75);
    const tx=W*.77,ty=H*.93;box(tx-22*u,ty,44*u,12*u,'#d8ad4c');const a=-.6+speed*1.2;stroke('#8d8f96',7*u,tx,ty,tx+Math.sin(a)*66*u,ty-Math.cos(a)*66*u);circle(tx+Math.sin(a)*66*u,ty-Math.cos(a)*66*u,10*u,'#b74a38');
  }
  window.ShipArt.cockpit=cockpitInterior;
})();

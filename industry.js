// Timberwood Works: a separate landscape of hand-cut timber, artisans, and a travellers’ rest.
// Artisans work on display garments and tack; none of the displays are applied to the player or riding animals.
(() => {
  const ironwoodRegion=regions.length-1;
  const guildX=ironwoodRegion*SEGMENT+1280;
  const shelterX=guildX-640;
  const staff=[
    {kind:'guildTailor',x:guildX-95,d:.78,wd:.78,role:'tailor',phase:.4,home:guildX-95,restOffset:-60,period:48,restLength:6,workFace:1},
    {kind:'guildSaddler',x:guildX+85,d:.79,wd:.79,role:'saddler',phase:2.2,home:guildX+85,restOffset:-5,period:57,restLength:7,workFace:-1},
    {kind:'guildCourier',x:guildX+260,d:.80,wd:.80,role:'courier',phase:4,home:guildX+260,restOffset:55,period:64,restLength:9,workFace:-1},
    {kind:'guildSawyer',x:guildX-300,d:.84,wd:.84,role:'sawyer',phase:1.1,home:guildX-300,restOffset:-100,period:61,restLength:7,workFace:1},
    {kind:'guildWoodcutter',x:guildX+560,d:.80,wd:.80,role:'woodcutter',phase:3.1,home:guildX+535,restOffset:100,period:53,restLength:6.5,workFace:-1}
  ];
  const industryProps=[
    {kind:'guildWorkshop',x:guildX,d:.66,s:1.5},
    {kind:'guildLogpile',x:guildX-430,d:.76,s:1.3},
    {kind:'guildLogpile',x:guildX+660,d:.79,s:1.1},
    {kind:'guildSawhorse',x:guildX-245,d:.84,s:1.35},
    {kind:'guildRestShelter',x:shelterX,d:.73,s:1.3},
    {kind:'guildGarmentRack',x:guildX+215,d:.74,s:1.45},
    {kind:'guildTackRack',x:guildX+335,d:.75,s:1.4},
    {kind:'guildShowHorse',x:guildX+440,d:.76,s:1.9},
    ...staff,
    {kind:'twDog',x:guildX+4,d:.86,s:1,home:guildX+4,phase:1.8,mode:'sniff'}
  ];
  for(const p of industryProps){p.id=props.length;p.hue=0;p.phase??=0;p.s??=1;props.push(p);svInitialProps.push({...p});}

  const rainNow=()=>typeof WX!=='undefined'&&(WX.k>.16||WX.mode==='rain'||WX.mode==='storm');
  const localX=x=>W/2+wrap(x-hero.x+WORLD/2)-WORLD/2;

  function drawWorkshop(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);oval(0,0,145,10,'#0004');
    box(-118,-92,236,92,'#8a5d38');box(-108,-82,216,82,'#b98955');
    for(let row=0;row<8;row++)box(-106,-13-row*9,212,1.5,row%2?'#704628':'#996943');
    for(const bx of [-112,-70,0,70,112]){box(bx-5,-92,10,92,'#69452d');box(bx-7,-89,3,86,'#c49b68');}
    poly('#603c32',-132,-91,0,-158,132,-91);poly('#a65d47',-125,-94,0,-153,10,-148,-112,-92);
    for(let r=0;r<5;r++)stroke('#663a31',2,-112+r*7,-99-r*10,112-r*7,-99-r*10);
    box(-104,-113,208,10,'#5c392a');box(-82,-92,164,13,'#65412d');
    // Open work bays with fine cloth, a cutting table, measuring cord and hand tools.
    box(-88,-66,58,40,'#432c21');box(-82,-61,46,29,'#d9c29c');
    for(let i=0;i<4;i++)stroke(['#9b3c45','#365b72','#56804f','#b88f48'][i],2,-78+i*11,-59,-78+i*11,-34);
    box(16,-69,71,6,'#61432d');box(23,-63,6,27,'#62432d');box(76,-63,6,27,'#62432d');
    poly('#7e2634',25,-70,45,-84,65,-70);stroke('#d7b779',2,34,-72,56,-72);
    stroke('#38383a',3,87,-42,102,-57);stroke('#77736c',5,98,-58,111,-61);glow(94,-26,24,'#ff9b4a');box(84,-30,19,4,'#4c3227');
    c.fillStyle='#f4dfb8';c.font='700 9px Georgia,serif';c.textAlign='center';c.fillText('TIMBERWOOD WORKS',0,-82);
    c.restore();
  }
  function drawLogs(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);oval(0,0,53,6,'#0003');
    for(let r=0;r<3;r++)for(let j=0;j<3-r;j++){const lx=-33+j*24+r*7,ly=-8-r*11;box(lx,ly,54,10,'#875832');oval(lx+53,ly+5,5,5,'#d0a16c');oval(lx+53,ly+5,2,2,'#79502f');stroke('#69452d',1,lx+5,ly+3,lx+40,ly+3);}
    c.restore();
  }
  function drawSawhorse(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);stroke('#63412a',7,-28,-4,-18,-35,18,-35,28,-4);stroke('#63412a',7,27,-4,18,-35,-18,-35,-27,-4);box(-34,-42,68,8,'#9a6a3e');box(-19,-51,40,7,'#b48a5a');stroke('#b3bac0',2,-22,-50,20,-50);c.restore();
  }
  function drawShelter(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);oval(0,0,114,7,'#0003');
    for(const px of [-91,0,91]){box(px-5,-84,10,84,'#62412a');box(px-2,-79,2,73,'#b08350');}
    box(-102,-87,204,9,'#74482f');poly('#654437',-123,-82,0,-132,123,-82);poly('#a45d48',-113,-85,0,-125,104,-85);
    for(let i=0;i<7;i++)stroke('#6d3e32',1.7,-102+i*28,-88-i*4,102-i*28,-88-i*4);
    box(-55,-23,110,7,'#745033');box(-48,-16,5,16,'#573b29');box(43,-16,5,16,'#573b29');
    box(-17,-43,34,5,'#8e6841');box(-13,-39,4,17,'#68482d');box(9,-39,4,17,'#68482d');
    c.fillStyle='#f0d5a0';c.font='700 9px system-ui';c.textAlign='center';c.fillText('TRAVELLERS’ REST',0,-96);c.restore();
  }
  function drawRack(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);stroke('#61412b',5,-26,-2,-26,-76,26,-76,26,-2);stroke('#61412b',4,-33,-72,33,-72);
    const cols=['#9b3341','#345778','#47764e'];for(let i=0;i<3;i++){const xx=-19+i*19;poly(cols[i],xx-8,-69,xx+8,-69,xx+12,-27,xx,-31,xx-12,-27);stroke('#dfc78f',1.6,xx,-66,xx,-37);box(xx-4,-49,8,2,'#d9b774');}
    c.restore();
  }
  function drawTackRack(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);oval(0,0,22,3,'#0003');stroke('#67462c',5,0,0,0,-66);stroke('#67462c',4,-19,-64,19,-64);
    // Bridle loops, small brass fittings, and decorative reins hang on the separate display board.
    for(let i=0;i<3;i++){const xx=-12+i*12;stroke(i===1?'#b58c49':'#784a2d',2,xx,-59,xx-3,-45,xx,-33,xx+4,-29);circle(xx,-45,2,'#e5c676');}
    stroke('#8a5735',2,-18,-25,18,-25);stroke('#dfc27b',2,-13,-20,-13,-31);stroke('#dfc27b',2,0,-20,0,-31);stroke('#dfc27b',2,13,-20,13,-31);c.restore();
  }
  function drawShowHorse(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);oval(0,0,35,4,'#0003');
    // Unadorned wooden horse form: the trimmings are displayed on the adjacent rack, not worn.
    stroke('#59422d',5,-23,-3,-22,-21,-13,-29,-8,-8);stroke('#59422d',5,20,-3,22,-21,12,-28,7,-8);
    oval(0,-31,28,12,'#996843');poly('#996843',-22,-36,-30,-33,-35,-16,-27,-21,-22,-29);oval(29,-22,5,4,'#a97b4c');
    poly('#33261e',-25,-23,-23,-7,-18,-7,-19,-23);circle(25,-31,1.3,'#241b16');c.restore();
  }
  function drawWorker(p,x,y,s){
    const raining=rainNow(),atWork=p.mode==='work',rest=p.mode==='rest'||p.mode==='shelter';
    const bob=atWork?Math.sin(elapsed*5+p.phase)*1.1:rest?Math.sin(elapsed*1.8+p.phase)*.6:Math.sin(elapsed*7+p.phase)*1.2;
    const skin=p.role==='saddler'?'#bd8663':'#dfb28b',shirt=p.role==='tailor'?'#8c4350':p.role==='saddler'?'#40596a':'#70543a';
    c.save();c.translate(x,y);c.scale(s*p.face,s);oval(0,0,11,3,'#0004');box(-7,-27+bob,14,24,shirt);
    poly(p.role==='tailor'?'#c99866':'#a98555',-6,-20+bob,6,-20+bob,8,-2,-8,-2);box(-6,-14,4,14,'#4a392d');box(2,-14,4,14,'#4a392d');
    circle(0,-37+bob,8,skin);box(-8,-42+bob,16,5,p.role==='tailor'?'#7c3444':'#364b5a');box(-8,-38+bob,16,2,'#d2b36b');
    if(atWork){
      const arm=Math.sin(elapsed*(p.role==='tailor'?9:13)+p.phase),lift=p.role==='tailor'?arm*4:Math.max(0,arm)*11;
      stroke(skin,4,-6,-24+bob,-12,-15+bob,-16,-10+bob+lift);stroke(skin,4,6,-24+bob,12,-16+bob,17,-13+bob+(p.role==='tailor'?-arm*3:lift));
      if(p.role==='saddler'){stroke('#55483f',2.4,16,-13+bob+lift,21,-25+bob+lift);poly('#c7c3b8',21,-29+bob+lift,24,-26+bob+lift,19,-24+bob+lift);}
      else{stroke('#dcc892',1.4,-16,-10+bob+lift,-11,-18+bob);stroke('#dcc892',1.4,15,-12+bob-arm*3,21,-9+bob);}
    }else{stroke(skin,4,-6,-23+bob,-12,-14+bob,-14,-12+bob);stroke(skin,4,6,-23+bob,12,-14+bob,14,-12+bob);}
    if(rest)oval(0,-2,10,3,'#9a784c');c.restore();
  }
  function drawDog(p,x,y,s){
    const t=elapsed+p.phase,sniff=p.mode==='sniff'||rainNow(),play=p.mode==='play';
    const headDip=sniff?Math.abs(Math.sin(t*3))*6:play?Math.sin(t*8)*3:0,bob=play?Math.abs(Math.sin(t*7))*3:Math.sin(t*2)*.6;
    c.save();c.translate(x,y);c.scale(s*p.face,s);oval(0,0,15,3,'#0004');
    for(const lx of [-9,8]){const step=(play?Math.sin(t*9+lx)*4:Math.sin(t*4+lx)*1.5);stroke('#68462e',3,lx,-7+bob,lx+step,-1+bob);}
    oval(0,-12+bob,16,8,'#a87542');oval(11,-16+bob+headDip,7,6,'#c18a52');poly('#65432f',8,-19+bob+headDip,7,-28+bob+headDip,14,-22+bob+headDip);circle(14,-17+bob+headDip,1,'#211a15');oval(17,-14+bob+headDip,3,2,'#33231a');
    stroke('#71472c',3,-13,-13+bob,-21,-20+Math.sin(t*4)*5);if(play){circle(-4,-29-Math.abs(Math.sin(t*6))*3,2,'#f4dfbc');circle(4,-32-Math.abs(Math.sin(t*6+1))*3,1.5,'#f4dfbc');}c.restore();
  }

  // Distinctively wooded skyline and old-growth crowns for the newly appended region.
  const oldBackdrop=drawBackdrop;
  drawBackdrop=function(day){
    oldBackdrop(day);if(regions[regionAt(hero.x)].kind!=='ironwood')return;
    for(let i=0;i<19;i++){
      const x=((i*173-hero.x*.13)%(W+260)+W+260)%(W+260)-130;
      const h=78+(i*47)%118,base=horizon+14;
      poly(i%3?'#244d3c':'#1d4034',x-47,base,x-25,base-h*.58,x-8,base-h,x+8,base-h*.73,x+31,base-h*.92,x+51,base);
      box(x-3,base-10,6,16,'#4a3829');
    }
    for(let i=0;i<6;i++){
      const x=((i*301-hero.x*.07)%(W+400)+W+400)%(W+400)-200,y=horizon-12+(i%2)*11;
      poly('#496655',x-100,y,x-32,y-58-(i%3)*14,x+19,y-38,x+84,y-73,x+130,y);
    }
  };
  const oldGround=drawGround;
  drawGround=function(){
    oldGround();if(regions[regionAt(hero.x)].kind!=='ironwood')return;
    const y=groundY(.82),offx=hero.x*.71;
    // Sawdust path, cart ruts, bark chips and small squared-off log ends.
    c.strokeStyle='rgba(188,151,98,.22)';c.lineWidth=28;c.beginPath();c.moveTo(0,y+14);c.quadraticCurveTo(W*.5,y-8,W,y+14);c.stroke();
    c.strokeStyle='rgba(69,48,33,.38)';c.lineWidth=2.3;
    for(const dy of [-6,8]){c.beginPath();for(let x=-10;x<=W+10;x+=28){const yy=y+dy+Math.sin((x+offx)*.007)*4;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}
    for(let i=0;i<32;i++){const x=((i*113-offx)%(W+80)+W+80)%(W+80)-40,yy=y+24+(i*29)%(Math.max(50,H-y-24));oval(x,yy,2+(i%3),1.2,'#c2955d88');}
  };

  function drawTimberProp(p,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    if(p.kind==='ironwoodTree'){
      oval(0,0,24,5,'#0004');box(-8,-122,16,122,'#5a402a');box(-3,-119,4,112,'#94704a');
      for(let i=0;i<3;i++)stroke('#503a27',3,-2,-31-i*28,Math.sin(p.phase+i)*5,-48-i*28);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;circle(Math.cos(a)*25,-122+Math.sin(a)*24,34,['#315c3d','#396b46','#47784b'][i%3]);}
      for(let i=-2;i<=2;i++)stroke('#a27b50',1.2,i*3,-22,i*2,-115);
    }else if(p.kind==='cutStump'){
      oval(0,0,20,5,'#0004');box(-18,-25,36,25,'#69492e');poly('#8d653d',-18,-24,-13,-34,15,-34,18,-24);oval(0,-34,16,4,'#d1a36c');oval(0,-34,10,2,'#8b623b');oval(0,-34,4,1.2,'#d1a36c');
    }else if(p.kind==='timberLog'){
      oval(0,0,37,5,'#0003');box(-36,-16,72,14,'#80542f');oval(36,-9,7,7,'#c6965c');oval(36,-9,3,3,'#704729');stroke('#5f4028',1.5,-26,-12,23,-12);
    }else if(p.kind==='timberChip'){
      poly(p.id%2?'#a57849':'#76502f',-5,0,-3,-3,5,-2,8,0,0,1);circle(-7,-1,1.4,'#d1a571');
    }
    c.restore();
  }
  const drawBefore=drawProp;
  drawProp=function(p,x,y,s,night){
    if(['ironwoodTree','cutStump','timberLog','timberChip'].includes(p.kind))return drawTimberProp(p,x,y,s);
    if(p.kind==='guildWorkshop')return drawWorkshop(x,y,s);
    if(p.kind==='guildLogpile')return drawLogs(x,y,s);
    if(p.kind==='guildSawhorse')return drawSawhorse(x,y,s);
    if(p.kind==='guildRestShelter')return drawShelter(x,y,s);
    if(p.kind==='guildGarmentRack')return drawRack(x,y,s);
    if(p.kind==='guildTackRack')return drawTackRack(x,y,s);
    if(p.kind==='guildShowHorse')return drawShowHorse(x,y,s);
    if(['guildTailor','guildSaddler','guildCourier','guildSawyer','guildWoodcutter'].includes(p.kind))return (window.twDrawWorker||drawWorker)(p,x,y,s);
    if(p.kind==='twDog')return (window.twDrawDog||drawDog)(p,x,y,s);
    return drawBefore(p,x,y,s,night);
  };

  // Workers pause and gather under the rest shelter in rain, then return to their workstations.
  const priorUpdate=update;
  update=function(dt){
    priorUpdate(dt);if(!window.lumenStarted||hero.hp<=0)return;
    const wet=rainNow();
    for(let i=0;i<staff.length;i++){
      const p=staff[i],cycle=(elapsed+p.phase*2)%p.period,scheduledRest=cycle>p.period-p.restLength;
      const slot=p.restOffset,target=wet?shelterX+slot:scheduledRest?shelterX+slot:p.home+Math.sin(elapsed*.18+p.phase)*(p.role==='courier'?16:8);
      const dx=wrap(target-p.x+WORLD/2)-WORLD/2,speed=wet?105:scheduledRest?67:56;
      if(Math.abs(dx)>4){p.x+=Math.sign(dx)*Math.min(Math.abs(dx),speed*dt);p.face=Math.sign(dx)||p.face;p.mode='walk';}
      else{p.x=target;p.mode=wet?'shelter':scheduledRest?'rest':'work';if(p.mode==='work'&&p.workFace)p.face=p.workFace;}
      p.d=wet?.77+i*.012:(p.wd??.755+i*.018);
    }
    const dog=props.find(p=>p.kind==='guildDog');if(dog){
      const t=elapsed+dog.phase,mode=wet?'shelter':(Math.floor(t/7)%5===0?'play':Math.floor(t/3.5)%4===0?'sniff':'wander');dog.mode=mode;
      const target=wet?shelterX+53:shelterX+Math.sin(t*.32)*108+Math.sin(t*.81)*20;
      const dx=wrap(target-dog.x+WORLD/2)-WORLD/2,speed=wet?90:mode==='play'?76:36;
      if(Math.abs(dx)>3){dog.x+=Math.sign(dx)*Math.min(Math.abs(dx),speed*dt);dog.face=Math.sign(dx)||dog.face;}
      dog.d=wet?.835:.815+.018*Math.sin(t*.5);
    }
  };

  // The current optional hint panel stays useful in this new land, without turning gear into a player outfit system.
  window.ironwoodHint=()=>regionAt(hero.x)===ironwoodRegion?'Timberwood Works: speak with the tailor and saddler (Use, or the Shop button) to buy knightly apparel and horse decorations with wood or fish. Fell the old-growth trees, climb them, or shelter under them in the rain.':'';
  const hudBefore=drawNavigationHUD;
  drawNavigationHUD=function(){
    hudBefore();
    const gx=localX(guildX);if(gx<-260||gx>W+260||inCave||onTower)return;
    c.save();c.textAlign='center';c.font='700 10px system-ui';c.fillStyle='#f2d99e';c.fillText('TIMBERWOOD WORKS',gx,groundY(.66)-(.62+.66*.57)*1.5*172);c.restore();
  };

  function refreshActors(){for(let i=0;i<staff.length;i++)staff[i]=props.find(p=>p.kind===industryProps[8+i].kind)||staff[i];}
  const oldNewRun=window.lumenGame.newRun,oldResume=window.lumenGame.resume;
  const resetRun=()=>{oldNewRun();refreshActors();};
  window.lumenGame.newRun=window.lumenGame.restart=resetRun;
  window.lumenGame.resume=()=>{const ok=oldResume();if(ok)refreshActors();return ok;};
})();

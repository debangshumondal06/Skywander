// The Aspidochelone: the sand-backed island-whale of old sea tales.
// It rests like an island, dives, erupts with its mouth agape, then settles again.
// Editable: position (x,z), holdRadius (how close the ship may get) and PHASES durations.
(() => {
  const B={x:200,z:7600,holdRadius:2000,far:7600};
  const PHASES=[['rest',11],['dive',4],['under',4.5],['breach',6.5],['surface',4]];
  const st={i:0,t:0,dur:11,held:false,seen:false};
  const TAU=Math.PI*2, clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const rnd=n=>{const q=Math.sin(n*127.1+311.7)*43758.5453;return q-Math.floor(q);};
  const wrap=a=>((a+Math.PI*3)%TAU)-Math.PI;
  const dist=(x,z)=>Math.hypot(B.x-x,B.z-z);

  function reset(){st.i=0;st.t=0;st.dur=11;st.held=st.seen=false;}
  function tick(dt){
    st.t+=dt;
    if(st.t>=st.dur){st.i=(st.i+1)%PHASES.length;st.t=0;const [n,d]=PHASES[st.i];st.dur=n==='rest'?9+Math.random()*6:d;}
    if(PHASES[st.i][0]==='breach')st.seen=true;
  }
  // Called after the ship has moved. Returns true when the ship must hold its place and watch.
  function hold(v,ox,oz){
    const d=dist(v.x,v.z),bearing=Math.abs(wrap(Math.atan2(B.x-v.x,B.z-v.z)-v.heading));
    if(v.returnRoute||d>B.holdRadius+2||bearing>1.5){st.held=false;return false;}
    if(!st.held){
      st.held=true;
      // settle exactly on the watching ring, and do not make the sailor wait long for the first dive
      if(dist(ox,oz)>B.holdRadius){const k=B.holdRadius/Math.max(1,d);v.x=B.x+(v.x-B.x)*k;v.z=B.z+(v.z-B.z)*k;}else{v.x=ox;v.z=oz;}
      if(st.i===0&&st.dur-st.t>3)st.t=st.dur-3;
    }else{v.x=ox;v.z=oz;}
    return true;
  }

  function blob(pts,fill){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const p=pts[i],n=pts[i+1];c.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2);}const l=pts[pts.length-1];c.lineTo(l[0],l[1]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}}
  function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fill();}
  function ell(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill();}
  function line(col,w,...p){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();}
  function sand(top){const g=c.createLinearGradient(0,top,0,10);g.addColorStop(0,'#e3c58c');g.addColorStop(.5,'#bd9a64');g.addColorStop(1,'#6d573b');return g;}
  function grain(n,w,h,seed){for(let k=0;k<n;k++){const x=(rnd(k+seed)-.5)*w,y=-rnd(k*3+seed)*h;dot(x,y,.7+rnd(k*7)*1.5,k%3?'#8a6d4499':'#f4dfae99');}}

  // The resting back: to a passing sailor, nothing but a sandy island.
  function back(){
    const shape=[[-205,6],[-168,-20],[-128,-30],[-92,-60],[-48,-55],[-8,-86],[40,-70],[78,-74],[122,-40],[166,-26],[205,6]];
    blob(shape,sand(-90));
    c.save();blob(shape);c.clip();
    for(let k=1;k<6;k++)line('#76603f66',2,-205,-k*14+4,-100,-k*14-5,-10,-k*14+3,90,-k*14-6,205,-k*14+2);
    grain(150,380,85,3);
    for(let k=0;k<6;k++){const x=-150+k*60;line('#4f3d2a77',2.5,x,-2,x+10,-22-rnd(k)*16,x+4,-38-rnd(k+9)*18);}
    c.restore();
    for(const [x,y,r] of [[-120,-30,13],[-62,-55,8],[62,-70,15],[128,-37,10]]){ell(x,y,r*1.3,r*.8,'#7d6749');ell(x-2,y-3,r*.8,r*.4,'#cfb27c');}
    // crooked, dead-looking growth that helps the disguise
    for(const [x,y,h,l] of [[-78,-60,38,-9],[2,-83,52,8],[24,-77,34,13]]){line('#4a3624',4,x,y,x+l*.3,y-h*.6,x+l,y-h);for(let k=-2;k<=2;k++)line('#536a3b',2.2,x+l,y-h,x+l+k*9,y-h-6+Math.abs(k)*3,x+l+k*15,y-h+4+Math.abs(k)*4);}
    // now and then, one eye opens in the sand
    const blink=(elapsed%7)/1.6;
    if(blink<1){const o=Math.sin(blink*Math.PI);ell(104,-24,13,6*o,'#1b120c');ell(104,-24,9,4.5*o,'#d9e35a');ell(104,-24,1.8,4.4*o,'#14100a');}
    else line('#4b3a27',2,91,-24,104,-21,117,-25);
  }

  // The quarry: a big silver fish, unaware of what lies below.
  function fish(x,y,ang,sz){c.save();c.translate(x,y);c.rotate(ang);const w=Math.sin(elapsed*17)*9;
    c.fillStyle='#8fa9b4';c.beginPath();c.moveTo(34*sz,0);c.quadraticCurveTo(4*sz,-17*sz,-26*sz,-3);c.lineTo(-44*sz,-15*sz+w);c.lineTo(-37*sz,w*.4);c.lineTo(-44*sz,15*sz+w);c.lineTo(-26*sz,4);c.quadraticCurveTo(4*sz,17*sz,34*sz,0);c.fill();
    line('#dceef2',2,-20*sz,2,22*sz,3);dot(23*sz,-3,2.6,'#10181c');c.restore();}

  // One long jaw, pointing up from the hinge. side: -1 is the skull, 1 the lower jaw.
  function jaw(side,open){
    c.save();c.rotate(side*open);c.scale(side,1);
    const shape=[[-4,45],[62,30],[88,-30],[72,-92],[84,-128],[48,-178],[40,-236],[14,-272],[0,-262],[0,45]];
    blob(shape,sand(-270));
    c.save();blob(shape);c.clip();grain(70,190,270,side<0?41:97);
    for(let k=0;k<8;k++)line('#4f3d2a88',2.5,8,-k*32,40+rnd(k)*20,-k*32-14,90,-k*32+4);c.restore();
    // raw gum and needle teeth of very uneven length
    c.fillStyle='#4c1218';c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(24,-120,4,-260);c.lineTo(0,-262);c.fill();
    for(let k=0;k<15;k++){const y=-10-k*17,x=Math.sin(Math.min(1,-y/260)*Math.PI)*11,len=13+rnd(k+side*9)*34;
      c.fillStyle=k%4?'#e6dfc2':'#b9ab85';c.beginPath();c.moveTo(x+4,y+5);c.quadraticCurveTo(x-len*.5,y,x-len,y+10+rnd(k)*9);c.lineTo(x+4,y-5);c.fill();}
    for(let k=0;k<9;k++){const x=62+rnd(k)*20,y=-10-k*14;dot(x,y,2+rnd(k+2)*4,'#d8cba8');dot(x,y,1.3,'#4a3a28');}
    // barbels and hanging weed
    for(let k=0;k<5;k++){const y=-30-k*42,x=80-k*8,w=Math.sin(elapsed*2.4+k*2)*11;c.strokeStyle=k%2?'#3d4a2c':'#6b5238';c.lineWidth=3.5-k*.3;c.beginPath();c.moveTo(x-8,y);c.quadraticCurveTo(x+28+w,y+10,x+14-w,y+58+rnd(k)*26);c.stroke();}
    // a crowd of milky eyes; the largest rolls about while it feeds
    if(side<0)for(const [x,y,r] of [[50,-108,17],[66,-72,8],[44,-150,7],[64,-42,5],[30,-178,4]]){
      ell(x,y,r*1.5,r*1.25,'#24170d');ell(x,y,r,r*.8,'#c9d6a0');ell(x+Math.sin(elapsed*3+r)*r*.45,y,r*.14,r*.62,'#0d0a04');line('#6b533a',r*.4,x-r*1.4,y-r*1.1,x+r*1.3,y-r*.55);}
    c.restore();
  }

  function hunter(p){
    const up=p<.2?1-Math.pow(1-p/.2,3):1,fall=ease((p-.7)/.3);
    const open=p<.36?.08+.5*ease((p-.04)/.2):p<.43?.58*(1-ease((p-.36)/.07))+.02:.02+(p<.68?Math.max(0,Math.sin(elapsed*9))*.07:0);
    const shake=p>.43&&p<.68?Math.sin(elapsed*23)*.09:0;
    c.save();c.translate(-fall*40,20+(1-up)*300+fall*150);c.rotate(-.22+shake+fall*1.35);
    c.fillStyle='#14070a';c.beginPath();c.moveTo(0,30);c.lineTo(Math.sin(-open)*215,-215);c.lineTo(Math.sin(open)*215,-215);c.fill();
    const caught=p>.4;
    if(!caught)fish(0,-175-ease(p/.36)*45,-1.2+Math.sin(elapsed*13)*.35,1.15);
    jaw(-1,open);jaw(1,open);
    if(caught&&p<.8)fish(14+Math.sin(elapsed*19)*5,-228,.25+Math.sin(elapsed*15)*.55,1.15);
    for(let k=0;k<12;k++){const q=(elapsed*1.3+rnd(k))%1;c.globalAlpha=(1-q)*.6;line('#e6fbff',2,-70+k*13,-150+q*150,-70+k*13,-132+q*150);}c.globalAlpha=1;
    c.restore();
  }

  // Towering sheets of water thrown up by the lunge and by the crash back down.
  function plume(power,x,h){
    if(power<=.02)return;
    for(let k=-6;k<=6;k++){const hh=h*power*(.35+rnd(k+30)*.65)*(1-Math.abs(k)/9),px=x+k*22;c.globalAlpha=.55*power;c.fillStyle='#e4f8fb';c.beginPath();c.moveTo(px-17,6);c.quadraticCurveTo(px+k*4-6,-hh*.7,px+k*11,-hh);c.quadraticCurveTo(px+k*5+8,-hh*.6,px+17,6);c.fill();dot(px+k*13,-hh-8,3+rnd(k)*4,'#f5feff');}
    c.globalAlpha=1;
  }

  function splash(power,spread){
    if(power<=.01)return;
    for(let k=0;k<90;k++){const q=(elapsed*(.9+rnd(k)*.5)+rnd(k+1))%1,side=rnd(k+2)-.5,x=side*spread*2+side*q*90,y=-Math.sin(q*Math.PI)*(25+rnd(k+3)*135)*power;
      c.globalAlpha=(1-q*.7)*power;dot(x,y,1.5+rnd(k+4)*4*(1-q*.5),k%4?'#f1fdff':'#a9dfe8');}
    for(let k=0;k<12;k++){c.globalAlpha=power*.7;ell(-spread+k*spread/5.5+Math.sin(elapsed*4+k)*8,2,22+rnd(k)*20,7+rnd(k+8)*7,'#e9fbfc');}
    c.globalAlpha=1;
  }
  function rings(alpha,grow){for(let k=0;k<4;k++){const q=(elapsed*.35+k/4)%1;c.globalAlpha=(1-q)*alpha;c.strokeStyle='#dff8f8';c.lineWidth=2;c.beginPath();c.ellipse(0,4,90+q*grow,5+q*18,0,0,TAU);c.stroke();}c.globalAlpha=1;}

  function draw(v,hz){
    const dx=B.x-v.x,dz=B.z-v.z,d=Math.hypot(dx,dz),bearing=wrap(Math.atan2(dx,dz)-v.heading);
    if(Math.abs(bearing)>1.15)return;
    // It stays a distant sight: it grows only a little as you near the watching ring.
    const near=clamp((B.far-d)/(B.far-B.holdRadius)),w=Math.min(W*(.11+.13*near),H*.55),x=W*.71+Math.tan(bearing)*W*.72,y=hz+H*(.012+.055*near),s=w/400;
    const name=PHASES[st.i][0],p=st.t/st.dur;
    let sink=1,lunge=false,spray=0,crash=0;
    if(name==='rest')sink=0;
    if(name==='dive'){sink=ease(p);spray=Math.sin(clamp(p*1.15)*Math.PI);}
    if(name==='breach'){lunge=true;spray=Math.max(.2,1-clamp(p/.3),p>.36&&p<.55?Math.sin((p-.36)/.19*Math.PI)*.8:0);if(p>.76)crash=Math.sin(clamp((p-.76)/.24)*Math.PI*.85);}
    if(name==='surface'){sink=1-ease(p);spray=Math.sin(p*Math.PI)*.45;}
    c.save();c.translate(x,y);c.scale(s,s);
    // shadow of the body beneath the water
    ell(0,13,215,17,`rgba(20,22,24,${name==='under'?.48:.3})`);
    if(sink<1){c.save();c.beginPath();c.rect(-320,-420,640,423);c.clip();c.translate(0,sink*165+Math.sin(elapsed*.8)*1.5);back();c.restore();}
    if(lunge){c.save();c.beginPath();c.rect(-420,-520,840,526);c.clip();hunter(p);c.restore();}
    if(name==='under'){for(let k=0;k<18;k++){const q=(elapsed*.8+rnd(k))%1;c.globalAlpha=(1-q)*.8;dot((rnd(k+20)-.5)*220,5-q*14,1.5+rnd(k)*4,'#e4fbff');}c.globalAlpha=1;
      // the quarry plays at the surface while something with pale eyes glides up beneath it
      for(let k=0;k<3;k++){const q=(elapsed*.9+k*.33)%1;if(k&&p>.7)continue;fish((k-1)*75*(k?1:0)+q*50-25,-Math.sin(q*Math.PI)*(38-k*6),(q-.5)*1.8,k?.45:.8);}
      const g=ease(p),ex=-190*(1-g);c.globalAlpha=.3+.7*g;ell(ex-22,12,7+g*4,2.5+g*1.5,'#dbe65c');ell(ex+22,12,7+g*4,2.5+g*1.5,'#dbe65c');ell(ex,15,60+g*40,8,'rgba(12,14,16,.5)');c.globalAlpha=1;}
    // surf where the sea meets its hide
    for(let k=0;k<15;k++){if(name==='under')break;c.globalAlpha=.45+.3*Math.sin(elapsed*2+k);ell(-182+k*26,3,15,2.5,'#eefcfa');}c.globalAlpha=1;
    rings(name==='rest'?.25:.65,name==='rest'?130:230);
    splash(spray,lunge?150:185);
    if(lunge){plume(1-clamp(p/.28),0,230);plume(p>.36&&p<.55?Math.sin((p-.36)/.19*Math.PI)*.55:0,-30,170);plume(crash,-120,290);splash(crash,230);}
    c.restore();
    c.save();c.fillStyle='#fff2d7';c.textAlign='center';c.font='700 12px Georgia';
    const label=st.seen?'THE ASPIDOCHELONE':'UNCHARTED ISLE';
    if(name==='rest'||name==='surface')c.fillText(label,x,y-s*155-4);
    c.restore();
  }
  window.SeaBeast={B,st,reset,tick,hold,draw};
})();

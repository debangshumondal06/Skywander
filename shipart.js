// Ship artwork: the open deck at sea and the ship moored at island jetties.
// Same oak, brass, cream canvas and red pennant as the Sea Cliff ship. The knight is drawn by drawHero, unchanged.
(() => {
  const L=(a,b,t)=>a+(b-a)*t, night=()=>1-(1-Math.cos(clock*Math.PI*2))/2;
  const curve=(col,w,x1,y1,qx,qy,x2,y2)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(qx,qy,x2,y2);c.stroke();};
  const grad=(y1,y2,a,b)=>{const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
  function lantern(x,y,u){box(x-2*u,y,4*u,26*u,'#3a2314');box(x-9*u,y-20*u,18*u,21*u,'#4a3020');box(x-6*u,y-17*u,12*u,15*u,ship.lamp>.5?'#ffd36b':'#5a4a30');poly('#d8ad4c',x-11*u,y-20*u,x,y-30*u,x+11*u,y-20*u);if(ship.lamp>.5&&night()>.25)glow(x,y-9*u,55*u,'#ffd36b');}
  function barrel(x,y,u){oval(x,y+2*u,26*u,7*u,'#0005');poly('#8a5c38',x-19*u,y,x-24*u,y-24*u,x-18*u,y-48*u,x+18*u,y-48*u,x+24*u,y-24*u,x+19*u,y);for(let i=-2;i<=2;i++)stroke('#5a3820',1.2*u,x+i*7*u,y,x+i*7*u,y-48*u);for(const h of [8,40])box(x-23*u,y-h*u,46*u,4*u,'#3a3a3c');oval(x,y-48*u,18*u,6*u,'#a9774a');}
  function coil(x,y,u){for(let i=0;i<5;i++){c.strokeStyle=i%2?'#c79956':'#8a5c2c';c.lineWidth=3.5*u;c.beginPath();c.ellipse(x,y-i*2*u,(30-i*3)*u,(11-i)*u,0,0,7);c.stroke();}}
  function crate(x,y,u){box(x,y-42*u,52*u,42*u,'#57351e');box(x+4*u,y-38*u,44*u,34*u,'#9b6937');stroke('#57351e',4*u,x+5*u,y-5*u,x+47*u,y-37*u);box(x-1*u,y-45*u,54*u,5*u,'#d0a054');}

  // o: {bob, p (0..1 while climbing out of the cockpit hatch, else 1), held}
  function deck(o){
    const u=Math.max(.55,Math.min(1.3,Math.min(W/1100,H/720))),cx=W/2,b=o.bob,tip=H*.555+b;
    // hull outline seen from the stern: [half width, y] from bow to stern
    const side=[[0,tip],[W*.13,H*.6+b],[W*.3,H*.68+b],[W*.44,H*.8+b],[W*.49,H*.92+b],[W*.5,H+70]];
    const shape=(k,dy)=>{c.beginPath();c.moveTo(cx,tip+dy);for(const [w,y] of side.slice(1))c.lineTo(cx+w*k,y+dy);for(const [w,y] of side.slice(1).reverse())c.lineTo(cx-w*k,y+dy);c.closePath();};
    // bowsprit and jib stay
    stroke('#352117',9*u,cx,tip+8,cx,H*.47+b);stroke('#a9774a',4*u,cx,tip+6,cx,H*.47+b);
    shape(1.07,10);c.fillStyle='#3b2012';c.fill();
    shape(1,0);c.fillStyle=grad(tip,H,'#b98048','#4e2d18');c.fill();
    c.save();shape(1,0);c.clip();
    const vy=H*.44;
    for(let i=-13;i<=13;i++){const bx=cx+i*W*.052;stroke('#3f2413aa',1.6,L(cx,bx,.08),L(vy,H+60,.08),bx,H+60);stroke('#e0ad6a33',1,L(cx,bx,.08)+2,L(vy,H+60,.08),bx+3,H+60);}
    for(let i=0;i<46;i++){const q=((i*37)%46)/46,y=L(tip+20,H,q),x=cx+(((i*71)%27)-13)*W*.052*((y-vy)/(H+60-vy));stroke('#3f2413aa',1.4,x,y,x+W*.035*q+6,y);circle(x+4,y+3,1+q*1.4,'#d0a054');}
    const sh=c.createRadialGradient(cx,H*.8,20,cx,H*.8,W*.55);sh.addColorStop(0,'rgba(255,214,150,.12)');sh.addColorStop(1,'rgba(20,8,0,.45)');c.fillStyle=sh;c.fillRect(0,0,W,H+80);
    c.restore();
    // bulwarks, balusters and brass-capped rail
    for(const s of [-1,1]){
      for(let i=0;i<side.length-1;i++){const [w1,y1]=side[i],[w2,y2]=side[i+1],h1=(12+i*11)*u,h2=(23+i*11)*u,x1=cx+s*w1,x2=cx+s*w2;
        poly('#4a2a17',x1,y1,x2,y2,x2,y2-h2*.3,x1,y1-h1*.3);
        for(let k=0;k<4;k++){const t=k/4,x=L(x1,x2,t),y=L(y1,y2,t),h=L(h1,h2,t);stroke('#8a5c38',L(2.5,8,(i+t)/5)*u,x,y-h*.25,x,y-h);circle(x,y-h*.6,L(1.5,4.5,(i+t)/5)*u,'#a9774a');}
        stroke('#3a2314',(5+i*2.2)*u,x1,y1-h1,x2,y2-h2);stroke('#d4a758',(1.5+i*.6)*u,x1,y1-h1-2*u,x2,y2-h2-2*u);}
    }
    // mast, yard, sail and rigging. Canvas sits high so the course ahead stays clear.
    const mx=cx,foot=H*.685+b,top=H*.14+b,yard=H*.21+b,sl=Math.max(0,Math.min(1,ship.sail==null?ship.sailT:ship.sail)),wind=Math.sin(elapsed*1.8)*5*u;
    for(const s of [-1,1]){const bx=cx+s*W*.3,by=H*.66+b;for(const d of [0,26])stroke('#2c1b10',2*u,mx,yard-12,bx+s*d*u,by+d*.5*u);
      for(let k=1;k<9;k++){const t=k/9;stroke('#d9c7a3aa',1.2*u,L(mx,bx,t),L(yard-12,by,t),L(mx,bx+s*26*u,t),L(yard-12,by+13*u,t));}}
    stroke('#d9c7a3',1.4*u,mx,top,cx,H*.47+b);
    oval(mx,foot+3,34*u,9*u,'#0006');stroke('#352117',20*u,mx,foot,mx,top);stroke('#a9774a',11*u,mx-2*u,foot,mx-2*u,top);stroke('#e2bd72',2.5*u,mx+4*u,foot,mx+4*u,top);
    for(let k=1;k<7;k++){const y=L(foot,top,k/7);box(mx-12*u,y-3*u,24*u,6*u,'#51301b');box(mx-12*u,y-1*u,24*u,2*u,'#dfb766');}
    const hw=W*.12,drop=H*(.025+.125*sl),sb=yard+drop;
    c.save();c.globalAlpha=o.held?.35:.93;
    const cloth=c.createLinearGradient(mx-hw,0,mx+hw,0);cloth.addColorStop(0,'#cdbd97');cloth.addColorStop(.45,'#f8efd6');cloth.addColorStop(1,'#c4b28a');
    c.fillStyle=cloth;c.beginPath();c.moveTo(mx-hw,yard);c.lineTo(mx+hw,yard);c.quadraticCurveTo(mx+hw*(.9+.2*sl)+wind,yard+drop*.55,mx+hw*.9,sb);c.quadraticCurveTo(mx+wind,sb+drop*.2*sl,mx-hw*.9,sb);c.quadraticCurveTo(mx-hw*(.9+.2*sl)+wind,yard+drop*.55,mx-hw,yard);c.fill();
    for(let i=-3;i<=3;i++)curve('#a8966f99',1.2,mx+i*hw*.27,yard,mx+i*hw*.31+wind,yard+drop*.55,mx+i*hw*.25,sb);
    if(sl>.5){curve('#b4443d',5*u,mx-hw*.96,yard+drop*.62,mx+wind,yard+drop*.74,mx+hw*.96,yard+drop*.62);}
    c.restore();
    stroke('#4a3020',9*u,mx-hw-12*u,yard,mx+hw+12*u,yard);stroke('#c08a4c',3*u,mx-hw-10*u,yard-2*u,mx+hw+10*u,yard-2*u);
    for(let i=-4;i<=4;i++)stroke('#d9c7a3',2*u,mx+i*hw*.24,yard-5*u,mx+i*hw*.24+2,yard+6*u);
    for(const s of [-1,1])stroke('#d9c7a3',1.3*u,mx+s*hw*.9,sb,cx+s*W*.24,H*.67+b);
    circle(mx,top-3*u,6*u,'#d8ad4c');poly('#d9444f',mx,top-24*u,mx+44*u,top-17*u+wind,mx,top-9*u);stroke('#4a3020',3*u,mx,top,mx,top-25*u);
    // deck fittings
    lantern(cx-W*.3,H*.665+b,u);lantern(cx+W*.3,H*.665+b,u);
    barrel(cx-W*.32,H*.8+b,u);barrel(cx-W*.32+44*u,H*.815+b,u*.85);coil(cx-W*.17,H*.76+b,u);crate(cx+W*.27,H*.8+b,u);coil(cx+W*.22,H*.83+b,u*.8);
    // cockpit hatch with its raised lid and lamplit steps
    const hx=cx-W*.13,hy=H*.875+b,hw2=58*u,hh=24*u;
    poly('#5a3820',hx-hw2,hy-hh,hx-hw2*1.05,hy-hh-52*u,hx+hw2*.95,hy-hh-52*u,hx+hw2,hy-hh);for(let i=-1;i<=1;i++)stroke('#3b2012',2,hx+i*30*u,hy-hh,hx+i*29*u,hy-hh-50*u);
    for(const d of [14,40])box(hx-hw2,hy-hh-d*u,hw2*1.98,4*u,'#3a3a3c');
    poly('#d0a054',hx-hw2-7*u,hy-hh-4*u,hx+hw2+7*u,hy-hh-4*u,hx+hw2+12*u,hy+hh+4*u,hx-hw2-12*u,hy+hh+4*u);
    poly('#190d06',hx-hw2,hy-hh,hx+hw2,hy-hh,hx+hw2+4*u,hy+hh,hx-hw2-4*u,hy+hh);glow(hx,hy+8*u,44*u,'#e5a653');
    for(let i=0;i<3;i++)box(hx-hw2*.6,hy-hh+(9+i*14)*u,hw2*1.2,4*u,'#8a5c38');
    // the knight climbs out of the hatch, then walks to the mast
    const p=o.p,end=H*.79+b;
    if(p<.55){const r=p/.55;c.save();c.beginPath();c.rect(0,0,W,hy+4*u);c.clip();drawHero(hx,hy+(1-r*r*(3-2*r))*115,1.25,0);c.restore();}
    else{const r=(p-.55)/.45,e=r*r*(3-2*r);drawHero(L(hx,cx,e),L(hy,end,e)-Math.sin(e*Math.PI)*16*u,1.25,0);}
  }

  // Ship at the jetty. (x,y) is the middle of the waterline; dir points the bow out to sea.
  function moored(x,y,dir){
    const s=Math.max(.7,Math.min(1.15,H/660)),bob=Math.sin(elapsed*1.3)*2.5,wind=Math.sin(elapsed*3)*4;
    oval(x,y+24*s,170*s,13*s,'rgba(5,25,40,.4)');
    c.save();c.translate(x,y+bob);c.scale(dir*s,s);
    // standing rigging and bowsprit behind the hull
    stroke('#4a3020',7,118,-42,190,-78);stroke('#a9774a',3,118,-43,188,-78);
    for(const [mx,h] of [[-52,150],[34,200]]){
      stroke('#d9c7a3',1.2,mx,-h,mx-55,-38);stroke('#d9c7a3',1.2,mx,-h,mx+55,-38);
      stroke('#352117',9,mx,-30,mx,-h-12);stroke('#a9774a',4.5,mx-1,-30,mx-1,-h-12);
      for(let k=1;k<6;k++)box(mx-6,-30-k*(h-30)/6,12,3,'#d0a256');
      for(const [yy,w] of [[-h+14,44],[-h*.6,56]]){stroke('#4a3020',5,mx-w,yy,mx+w,yy);
        for(let i=0;i<5;i++){oval(mx-w*.8+i*w*.4,yy+5,w*.23,6,i%2?'#e4d6b2':'#f4ead2');stroke('#8a6340',1.5,mx-w*.8+i*w*.4,yy-3,mx-w*.8+i*w*.4,yy+11);}}
      box(mx-13,-h+2,26,7,'#5a3820');
      poly('#d9444f',mx,-h-30,mx+32,-h-23+wind,mx,-h-14);stroke('#4a3020',2,mx,-h-10,mx,-h-31);
    }
    stroke('#d9c7a3',1.2,34,-200,188,-78);stroke('#d9c7a3',1.2,-52,-150,34,-200);
    // hull with raised stern cabin
    const hull=()=>{c.beginPath();c.moveTo(-132,-70);c.lineTo(-74,-66);c.lineTo(-68,-38);c.lineTo(88,-36);c.quadraticCurveTo(120,-44,146,-58);c.quadraticCurveTo(136,0,98,24);c.lineTo(-100,24);c.quadraticCurveTo(-130,4,-132,-70);c.closePath();};
    hull();c.fillStyle=grad(-70,24,'#8a5530','#3b2012');c.fill();
    c.save();hull();c.clip();for(let k=0;k<10;k++)curve('#2f190c',1.3,-135,-62+k*10,0,-42+k*10,150,-64+k*10);
    for(const [yy,col] of [[-28,'#d0a054'],[10,'#7a2f28']])curve(col,5,-135,yy,0,yy+10,150,yy-8);c.restore();
    for(let i=0;i<6;i++){const px=-82+i*34;circle(px,-8,8,'#d8ad5c');circle(px,-8,5.5,night()>.4?'#ffd36b':'#27465a');circle(px-1.5,-10,1.5,'#ffffffaa');}
    for(const px of [-116,-94]){box(px,-58,15,17,'#d8ad5c');box(px+2,-56,11,13,night()>.4?'#ffd36b':'#2b4f63');stroke('#4a2a17',1.5,px+7.5,-56,px+7.5,-43);}
    // rails and brass caps
    for(const [a,z,yy] of [[-132,-74,-68],[-64,90,-37]]){for(let px=a+4;px<z;px+=11)box(px,yy-15,3.5,15,'#a9774a');box(a,yy-19,z-a,5,'#4a2a17');box(a,yy-20,z-a,2,'#e2bd72');box(a,yy-1,z-a,4,'#a9774a');}
    lantern(-128,-92,.8);lantern(84,-62,.6);
    // anchor, figurehead scroll and wet waterline
    stroke('#d9c7a3',1.5,104,-36,108,-12);stroke('#2c2f36',4,108,-12,108,8);curve('#2c2f36',4,97,0,108,18,119,0);circle(108,-13,4,'#2c2f36');
    circle(147,-60,7,'#d8ad4c');circle(149,-62,3,'#8a5c2c');
    c.restore();
    for(let k=0;k<13;k++){c.globalAlpha=.45+.3*Math.sin(elapsed*2+k);oval(x+(k-6)*19*s,y+23*s,13*s,2.5,'#eefcfa');}c.globalAlpha=1;
    // gangplank and mooring lines down to the jetty
    const jx=x-dir*128*s;
    stroke('#6b4a2e',10*s,jx-dir*24,y+34,x-dir*78*s,y-34*s+bob);stroke('#c99a5a',2,jx-dir*24,y+29,x-dir*78*s,y-39*s+bob);
    curve('#c89c58',2,x-dir*122*s,y-52*s+bob,jx-dir*20,y-4,jx-dir*40,y+30);
  }
  // A battered landing: split planks propped up with whatever stones were to hand.
  const jit=n=>{const q=Math.sin(n*91.7+13.1)*43758.5453;return q-Math.floor(q);};
  function stone(x,y,r,n){const col=['#6f7275','#85817a','#5c5f63','#918b7e'][n%4];oval(x,y+r*.55,r*1.2,r*.35,'#0006');
    poly(col,x-r,y+r*.45,x-r*(.75+jit(n)*.3),y-r*.35,x-r*.2,y-r*(.65+jit(n+1)*.35),x+r*.6,y-r*.55,x+r,y+r*.1,x+r*.6,y+r*.55,x-r*.4,y+r*.65);
    poly('#ffffff26',x-r*.7,y-r*.3,x-r*.2,y-r*(.6+jit(n+1)*.3),x+r*.5,y-r*.5,x,y-r*.15);stroke('#2f3134',1,x-r*.15,y-r*.4,x+r*.1,y,x+r*.35,y+r*.3);
    if(n%3===0)oval(x-r*.25,y-r*.45,r*.45,r*.17,'#5f7d45cc');}
  function jetty(l,r,shore,bx){
    const w=r-l;c.fillStyle='#12303a';c.fillRect(l+9,shore+8,w-18,H-shore);
    for(let k=0,y=shore+4;y<H;k++,y+=17){
      const a=l+jit(k)*16-5,z=r-jit(k+50)*16+5,t=(jit(k+9)-.5)*7,col=['#6e4c2e','#7d5a38','#5d4028','#76604a'][k%4];
      const board=(x1,x2,y1,y2)=>{if(x2-x1<8)return;poly(col,x1,y1,x2,y2,x2-3,y2+13,x1+4,y1+14);stroke('#2b1a0d',1,x1+9,y1+5,x2-12,y2+7);stroke('#c2a07844',1,x1+3,y1+1,x2-3,y2+1);for(const nx of [x1+9,x2-9])circle(nx,(y1+y2)/2+7,1.6,'#23201e');};
      if(k%7===3){const m=l+w*(.3+jit(k)*.3);board(a,m-9,y,y+5);board(m+22,z,y+t,y);poly(col,m-9,y+5,m,y+9,m-7,y+12);}
      else if(k%9===5){board(a,l+w*.34,y,y+t);}
      else board(a,z,y,y+t);
    }
    // stones wedged along both sides, heaped at the head, and a few patching the deck
    for(let k=0,y=shore+12;y<H+10;k++,y+=21){stone(l+jit(k+3)*9-4,y,9+jit(k+7)*9,k);stone(r-jit(k+11)*9+4,y+8,10+jit(k+13)*10,k+1);}
    for(let k=0;k<9;k++)stone(l+w*k/8+(jit(k)-.5)*9,shore+2+jit(k+21)*7,8+jit(k+31)*8,k+2);
    for(let k=0;k<6;k++)stone(l+22+jit(k+61)*(w-44),shore+34+k*(H-shore-40)/6,6+jit(k+71)*7,k);
    // leaning, lashed posts and the old bollard
    for(const [px,py,lean] of [[l+6,shore+14,-7],[r-6,shore+22,9],[l+3,shore+(H-shore)*.6,6]]){stroke('#3a2717',9,px,py+18,px+lean,py-20);stroke('#8a6a44',3,px-1,py+14,px+lean-1,py-18);for(let i=0;i<3;i++)stroke('#c2a06a',1.5,px+lean*.5-6,py-6+i*4,px+lean*.5+6,py-8+i*4);}
    stone(bx,shore+27,13,5);circle(bx,shore+19,5,'#6d5a3a');stroke('#c89c58',2,bx-6,shore+20,bx+6,shore+23);
  }
  window.ShipArt={deck,moored,jetty};
})();

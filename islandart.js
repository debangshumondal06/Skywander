// Fantasy scenery for the four islands. far() sits behind the land, near() on it, magic() glows over everything.
(() => {
  const TAU=Math.PI*2, R=n=>{const q=Math.sin(n*78.233+4.7)*43758.5453;return q-Math.floor(q);};
  const night=()=>Math.max(0,1-(1-Math.cos(clock*TAU))*.7);
  const oval_=(x,y,rx,ry,col)=>oval(x,y,Math.max(.1,rx),Math.max(.1,ry),col);
  function curve(col,w,x1,y1,qx,qy,x2,y2){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(qx,qy,x2,y2);c.stroke();}
  function falls(x,y,len,w,col){const g=c.createLinearGradient(0,y,0,y+len);g.addColorStop(0,col+'ee');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-w/2,y,w,len);for(let k=0;k<5;k++){const q=(elapsed*.6+k/5)%1;box(x-w/2+R(k)*w,y+q*len,1.5,9,'#ffffffaa');}}
  // a rock torn loose from the world, hanging in the air
  function floating(x,y,s,top,rock,water){y+=Math.sin(elapsed*.7+x*.01)*5;poly(rock,x-60*s,y,x+60*s,y,x+34*s,y+22*s,x+12*s,y+58*s,x-4*s,y+36*s,x-30*s,y+28*s);poly('#0003',x,y,x+60*s,y,x+34*s,y+22*s,x+12*s,y+58*s);oval_(x,y,62*s,9*s,top);if(water)falls(x-32*s,y+3*s,90*s,9*s,water);}
  function crystal(x,y,h,w,col){glow(x,y-h*.6,h*.8,col);poly(col+'cc',x-w,y,x-w*.7,y-h*.75,x,y-h,x+w*.8,y-h*.7,x+w,y);poly('#ffffff66',x-w*.7,y-h*.75,x,y-h,x-w*.1,y);}

  function far(i,lx,hz){
    const u=Math.min(1.25,Math.max(.6,H/680)),cx=W/2-lx*.14,n=night();
    if(i.kind==='mist'){ // aurora, sky-isles spilling waterfalls, a crystal spire city
      for(let b=0;b<3;b++){c.globalAlpha=.18+n*.3;c.strokeStyle=['#7dffd4','#8fc9ff','#c7a6ff'][b];c.lineWidth=22*u;c.beginPath();for(let x=0;x<=W;x+=24){const y=hz*.28+b*26*u+Math.sin(x*.008+elapsed*.35+b*2)*30*u;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}c.globalAlpha=1;
      for(let k=-4;k<=4;k++){const x=cx+k*24*u,h=(150-Math.abs(k)*24+R(k)*30)*u;poly('#7fb8c4',x-11*u,hz+8,x-7*u,hz-h*.8,x,hz-h,x+7*u,hz-h*.8,x+11*u,hz+8);box(x-1.5,hz-h*.7,3,7,'#f4ffd0');}
      floating(cx-W*.3,hz-120*u,1.25*u,'#8fe0c0','#54707e','#bff4ff');floating(cx+W*.27,hz-165*u,.95*u,'#8fe0c0','#54707e','#bff4ff');floating(cx+W*.14,hz-70*u,.45*u,'#8fe0c0','#607b88');
    }else if(i.kind==='thorn'){ // a world-tree of black wood with a stair winding to a lit gate
      const t=cx+W*.14;
      for(const [dx,dy,w] of [[-200,-190,14],[-120,-250,17],[10,-275,19],[140,-235,15],[210,-165,11]]){curve('#2a1f2c',w*u,t,hz-90*u,t+dx*.3*u,hz+dy*u,t+dx*u,hz+dy*u);curve('#2a1f2c',5*u,t+dx*.6*u,hz+dy*.85*u,t+dx*.8*u,hz+(dy+55)*u,t+dx*1.1*u,hz+(dy+40)*u);
        for(let k=0;k<12;k++){const x=t+(dx+(R(k+dx)-.5)*110)*u,y=hz+(dy+(R(k*3+dx)-.5)*65)*u;oval_(x,y,(13+R(k)*14)*u,(9+R(k+1)*8)*u,['#8d3f6b','#b4567d','#6d2f5e'][k%3]);if(k%4===0)glow(x,y,18*u,'#ff9ad0');}}
      poly('#2f2231',t-48*u,hz+10,t-17*u,hz-70*u,t-23*u,hz-150*u,t+17*u,hz-150*u,t+19*u,hz-70*u,t+55*u,hz+10);
      for(let k=0;k<16;k++){const a=k*.55,x=t+Math.sin(a)*27*u,y=hz-k*8.5*u;if(Math.cos(a)>-.3)box(x-9*u,y,18*u,3.5*u,'#d9b98a');}
      glow(t,hz-142*u,34*u,'#ffd58a');poly('#ffd58a',t-9*u,hz-130*u,t-9*u,hz-148*u,t,hz-157*u,t+9*u,hz-148*u,t+9*u,hz-130*u);
      floating(cx-W*.27,hz-110*u,u,'#7a8c4a','#584450');
    }else if(i.kind==='ember'){ // a crowned volcano, lava rivers, and something circling
      const x=cx+W*.06,h=230*u;
      for(let k=0;k<9;k++){const q=(elapsed*.05+k/9)%1;c.globalAlpha=(1-q)*.5;oval_(x+q*170*u+Math.sin(k+elapsed)*9,hz-h-q*120*u,(22+q*55)*u,(14+q*30)*u,'#4a3640');}c.globalAlpha=1;
      glow(x,hz-h,95*u,'#ff8a3c');poly('#35252c',x-250*u,hz+12,x-120*u,hz-h*.45,x-42*u,hz-h,x-14*u,hz-h*.91,x+12*u,hz-h*1.03,x+44*u,hz-h*.95,x+130*u,hz-h*.42,x+270*u,hz+12);
      for(const [a,b,d] of [[-30,-70,-150],[4,28,-20],[36,70,155]]){curve('#ff6a26',8*u,x+a*u,hz-h*.93,x+b*u,hz-h*.4,x+d*u,hz+10);curve('#ffd36b',2.5*u,x+a*u,hz-h*.93,x+b*u,hz-h*.4,x+d*u,hz+10);}
      for(let k=0;k<16;k++){const q=(elapsed*.45+R(k))%1;circle(x+(R(k+5)-.5)*190*u*q,hz-h-Math.sin(q*Math.PI)*(40+R(k)*80)*u,2.5*(1-q)+1,'#ffb347');}
      const a=elapsed*.25,dx=x+Math.cos(a)*230*u,dy=hz-h*.95+Math.sin(a)*45*u,f=Math.sin(elapsed*4)*16*u,d=Math.sin(a)>0?-1:1;
      poly('#24161c',dx,dy,dx-14*u*d,dy-20*u-f,dx-46*u*d,dy-6*u-f,dx-20*u*d,dy+3*u);poly('#24161c',dx+8*u*d,dy,dx-4*u*d,dy-26*u-f,dx-20*u*d,dy+1);curve('#24161c',5*u,dx+28*u*d,dy-7*u,dx,dy+9*u,dx-52*u*d,dy+7*u);circle(dx+29*u*d,dy-8*u,5*u,'#24161c');
      floating(cx-W*.3,hz-105*u,u,'#b06a48','#5c3a38','#ff7a2e');
    }else{ // a colossal ringed moon over a silver temple
      const mx=cx+W*.2,my=hz*.42,r=78*u;
      glow(mx,my,r*2.4,'#c9dcff');circle(mx,my,r,'#e8efff');for(let k=0;k<9;k++)circle(mx+(R(k)-.5)*r*1.3,my+(R(k+9)-.5)*r*1.3,4+R(k+3)*13*u,'#c6d2ee');
      c.strokeStyle='#dbe6ffaa';c.lineWidth=5*u;c.beginPath();c.ellipse(mx,my,r*1.75,r*.34,-.28,-.15,Math.PI+.15);c.stroke();
      const t=cx-W*.08;for(let s=0;s<3;s++)box(t-(150-s*18)*u,hz+4-s*11*u,(300-s*36)*u,11*u,['#7d91ad','#90a5c0','#a3b8d2'][s]);
      for(let k=-3;k<=3;k++){const x=t+k*34*u,h=(k===2?52:105)*u;box(x-7*u,hz-22*u-h,14*u,h,'#c3d2ea');box(x-3*u,hz-22*u-h,3,h,'#eef4ff');box(x-11*u,hz-26*u-h,22*u,6*u,'#dce6f8');}
      poly('#b4c6e2',t-122*u,hz-132*u,t-10*u,hz-190*u,t+44*u,hz-132*u);glow(t,hz-62*u,55*u,'#a9e4ff');
      floating(cx-W*.33,hz-135*u,.9*u,'#a8c8d8','#4c5d74','#d6ecff');
    }
  }

  function near(i,sx,shore){
    const lo=shore+12,u=Math.min(1.2,Math.max(.65,H/700));
    for(let k=0;k<15;k++){const wx=-1180+k*165+R(k)*70,x=sx(wx);if(x<-90||x>W+90)continue;const y=lo+R(k+40)*(H-shore)*.16,h=(55+R(k+7)*55)*u;
      oval_(x,y+2,26*u,5*u,'#0004');
      if(i.kind==='mist'){if(k%3){crystal(x,y,h,11*u,'#8ff0dd');crystal(x+17*u,y,h*.55,8*u,'#b9a6ff');crystal(x-15*u,y,h*.4,7*u,'#9fd8ff');}
        else{curve('#4f6f6a',8*u,x,y,x-14*u,y-h*.7,x+4*u,y-h);for(let j=-3;j<=3;j++){curve('#a6f0e4',2,x+4*u,y-h,x+j*14*u,y-h-22*u,x+j*19*u+Math.sin(elapsed+j)*4,y-h+26*u);circle(x+j*19*u+Math.sin(elapsed+j)*4,y-h+27*u,3,'#e8fffa');}}}
      else if(i.kind==='thorn'){if(k%2){curve('#d8c6c0',9*u,x,y,x+10*u,y-h*.4,x,y-h*.7);oval_(x,y-h*.72,30*u,17*u,'#c2416f');oval_(x,y-h*.77,24*u,11*u,'#e56a92');for(let j=-2;j<=2;j++)circle(x+j*9*u,y-h*.78+Math.abs(j)*2,2.5,'#ffe3f0');}
        else{curve('#2b2030',9*u,x,y,x-28*u,y-h*.6,x+8*u,y-h);curve('#2b2030',5*u,x-9*u,y-h*.5,x+30*u,y-h*.55,x+25*u,y-h*.85);for(let j=0;j<5;j++)circle(x-18*u+j*11*u,y-h*(.55+R(j+k)*.4),4*u,'#ff7aa8');}}
      else if(i.kind==='ember'){poly('#3d2a2d',x-24*u,y,x-12*u,y-h*.8,x+2*u,y-h*.55,x+11*u,y-h,x+25*u,y);stroke('#ff8a3c',2.5,x-10*u,y-h*.7,x-2*u,y-h*.3,x-7*u,y);stroke('#ffc25a',1.5,x+11*u,y-h*.9,x+7*u,y-h*.4);
        const f=Math.sin(elapsed*7+k)*4;glow(x+38*u,y-20*u,30*u,'#ff8a3c');stroke('#3a2a22',4,x+38*u,y,x+38*u,y-16*u);poly('#ff7a2e',x+31*u,y-16*u,x+38*u+f,y-34*u,x+45*u,y-16*u);poly('#ffd36b',x+35*u,y-16*u,x+38*u-f*.5,y-26*u,x+41*u,y-16*u);}
      else{if(k%2){box(x-9*u,y-h,18*u,h,'#b9c9e2');for(const d of [-4,3])box(x+d*u,y-h,2,h,'#e8f0ff');box(x-14*u,y-h-7*u,28*u,8*u,'#dce6f8');poly('#8fa3c4',x-9*u,y-h-7*u,x-2*u,y-h-17*u,x+9*u,y-h-7*u);}
        else{oval_(x,y,34*u,8*u,'#bfe6ff99');oval_(x+Math.sin(elapsed+k)*6,y-1,11*u,2,'#ffffffcc');curve('#5d8a86',2,x+20*u,y,x+26*u,y-24*u,x+18*u,y-36*u);glow(x+18*u,y-37*u,17*u,'#bcd4ff');circle(x+18*u,y-37*u,5*u,'#eef4ff');}}
    }
  }

  // drifting lights: fireflies, petals, embers or moon-lanterns; brighter after dark
  function magic(i,lx,hz){
    const n=night(),col={mist:'#b9ffe9',thorn:'#ffb3d4',ember:'#ffab4a',moon:'#dbe8ff'}[i.kind];
    for(let k=0;k<46;k++){const up=i.kind==='ember'?1:i.kind==='thorn'?-1:0,q=(elapsed*(.03+R(k)*.04)+R(k+2))%1,
      x=(((R(k+9)*(W+80)-lx*.5+Math.sin(elapsed*.6+k)*22)%(W+80))+W+80)%(W+80)-40,y=hz-90+(up?(up>0?1-q:q):R(k+5))*(H-hz+40)+Math.sin(elapsed+k)*7;
      c.globalAlpha=(.3+.7*n)*(.5+.5*Math.sin(elapsed*2+k*2));if(k<14&&n>.3)glow(x,y,11,col);circle(x,y,1.3+R(k+3)*1.6,col);}
    c.globalAlpha=1;
  }
  window.IslandArt={far,near,magic};
})();

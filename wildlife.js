// Bird flocks and dragon hunting. Load last.
const flocks=[],feathers=[];
const dist=(a,b)=>wrap(a-b+WORLD/2)-WORLD/2;           // signed a - b
const newBird=(i,alt=0)=>({ox:i*34-34+Math.random()*12,alt,phase:Math.random()*6});
[700,1900,SEGMENT+800,2*SEGMENT+400,3*SEGMENT+900,4*SEGMENT+1700,5*SEGMENT+1250,6*SEGMENT+1500,7*SEGMENT+1350].forEach((x,n)=>{
  const f={x,d:.62+(n%3)*.08,state:'feed',t:0,dir:1,refill:0,birds:[]};
  for(let i=0;i<2+n%2;i++)f.birds.push(newBird(i));
  flocks.push(f);
});
const scare=f=>{if(f.state==='feed'){f.state='alarm';f.t=.45;}};   // short delay: a quick knight can strike

function eatBird(f,b){f.birds.splice(f.birds.indexOf(b),1);feathers.push({x:f.x+b.ox,d:f.d,alt:b.alt,age:0});}
function hitBird(range,maxAlt){
  for(const f of flocks)for(const b of f.birds){const g=dist(f.x+b.ox,hero.x);
    if(g*hero.face>-25&&g*hero.face<range&&Math.abs(f.d-hero.depth)<.18&&b.alt<maxAlt){
      eatBird(f,b);scare(f);pack.meat++;showToast('Bird hunted · +1 meat');notifyInventory();return;}}
}
addEventListener('keydown',e=>{
  if(e.repeat||!window.lumenStarted||hero.hp<=0||interior)return;
  if(e.code==='KeyF')hitBird(115,90);
  if(e.code==='KeyQ'&&pack.bow&&pack.arrows>0)hitBird(480,220);
},true);

// Dragons sometimes hunt deer or birds
const roam=updateDragon;
updateDragon=function(d,dt){
  if(d.ridden||d.dead){d.hunt=null;return roam(d,dt);}
  d.hungry=(d.hungry??4+Math.random()*10)-dt;
  if(d.eating>0){d.eating-=dt;d.move=0;d.run=0;d.air=0;return;}
  if(!d.hunt&&d.hungry<0){
    const prey=[...creatures.filter(a=>a.type==='deer'&&a!==hero.mount).map(a=>({deer:a})),...flocks.filter(f=>f.birds.length).map(f=>({flock:f}))]
      .filter(p=>Math.abs(dist((p.deer||p.flock).x,d.x))<1100);
    if(prey.length){d.hunt=prey[Math.floor(Math.random()*prey.length)];d.hunt.time=8;}
    d.hungry=14+Math.random()*18;
  }
  const h=d.hunt;if(!h)return roam(d,dt);
  const t=h.deer||h.flock,g=dist(t.x,d.x),td=h.deer?t.depth:t.d;
  h.time-=dt;d.face=d.dir=g>0?1:-1;d.x+=d.face*Math.min(Math.abs(g),330*dt);d.depth=lerp(d.depth,td,dt*2);
  d.move=1;d.run=1;d.gait=((d.gait||0)+dt*2.6)%1;
  d.air=Math.abs(g)<200?Math.sin((1-Math.abs(g)/200)*Math.PI)*.45:0;
  if(h.deer&&Math.abs(g)<260){t.mode='flee';t.face=d.face;t.until=elapsed+.5;}
  if(h.flock&&Math.abs(g)<150)scare(t);
  if(Math.abs(g)<55){
    if(h.deer&&creatures.includes(t)){drop(creatures,t);corpses.push({a:t,at:elapsed});respawns.push({a:t,at:elapsed+60});d.eating=3;}
    else if(h.flock){const b=t.birds.find(b=>b.alt<90);if(b){eatBird(t,b);d.eating=2;}}
    d.hunt=null;
  }else if(h.time<0||(h.deer&&!creatures.includes(t)))d.hunt=null;
};

const beforeWild=update;
update=function(dt){
  beforeWild(dt);
  if(!window.lumenStarted||hero.hp<=0||interior)return;
  for(const f of flocks){
    const near=Math.abs(dist(f.x,hero.x))<170&&Math.abs(f.d-hero.depth)<.3;
    if(near)scare(f);
    f.t-=dt;
    if(f.state==='alarm'&&f.t<0){f.state='fly';f.t=5;f.dir=dist(f.x,hero.x)>0?1:-1;}
    else if(f.state==='fly'){f.x+=f.dir*150*dt;if(f.t<0&&!near)f.state='land';}
    let up=false;
    for(const b of f.birds){
      b.alt=f.state==='fly'?Math.min(230+b.phase*8,b.alt+150*dt):Math.max(0,b.alt-90*dt);
      if(b.alt>0)up=true;
    }
    if(f.state==='land'&&!up)f.state='feed';
    // keep every group at two or three birds
    if(f.birds.length<2){f.refill+=dt;if(f.refill>5){f.birds.push(newBird(f.birds.length+1,260));f.refill=0;if(f.state==='feed')f.state='land';}}
  }
  for(let i=feathers.length-1;i>=0;i--)if((feathers[i].age+=dt)>1.2)feathers.splice(i,1);
};

function drawFlock(f){
  const fx=W/2+dist(f.x,hero.x);if(fx<-200||fx>W+200)return;
  const y=groundY(f.d),s=.62+f.d*.57;
  if(f.state!=='fly')for(let i=0;i<9;i++){const px=fx+(i*23-90)*s,py=y+(i%3)*4;box(px,py-9*s,2,9*s,'#47854a');circle(px+1,py-10*s,3.5*s,['#ffd04f','#ff8fb1','#c9a6ff'][i%3]);}
  for(const b of f.birds){
    const air=b.alt>3,peck=!air&&f.state==='feed'&&Math.sin(elapsed*5+b.phase)>.4;
    c.save();c.translate(fx+b.ox*s,y-b.alt*s);c.scale(s*(air?f.dir:Math.sin(elapsed*.6+b.phase)>0?1:-1),s);
    if(!air){oval(0,0,10,3,'#06131d44');box(-3,-6,1.5,6,'#c9822f');box(2,-6,1.5,6,'#c9822f');}
    poly('#2f5f8f',-7,-12,-19,-15,-17,-8);oval(0,-11,10,7,'#3f7fb5');oval(2,-8,7,4,'#f0b36a');
    const hx=peck?11:8,hy=peck?-6:-18;
    circle(hx,hy,5,'#3f7fb5');poly('#e9a53a',hx+4,hy-2,hx+11,hy+(peck?4:1),hx+3,hy+2);circle(hx+2,hy-1,1.1,'#101820');
    if(air){const w=Math.sin(elapsed*18+b.phase)*13;poly('#2f5f8f',-6,-13,-2,-13-w-6,7,-12);}
    else oval(-2,-12,7,3.5,'#2f5f8f');
    c.restore();
  }
}
const beforeBirds=drawHero;
drawHero=function(x,y,s,lift=0){
  const open=!onTower&&!inCave&&!window.skyIsland;
  if(open)for(const f of flocks)if(f.d<=hero.depth)drawFlock(f);
  beforeBirds(x,y,s,lift);
  if(open)for(const f of flocks)if(f.d>hero.depth)drawFlock(f);
  if(open)for(const p of feathers){const px=W/2+dist(p.x,hero.x),py=groundY(p.d)-p.alt-14;
    for(let i=0;i<6;i++)oval(px+Math.cos(i*1.7)*p.age*35,py+Math.sin(i*2.3)*12+p.age*22,4,1.5,`rgba(130,180,220,${Math.max(0,1-p.age)})`);}
};

// Controls chart, three item forts, the princess quest, vineyard tree house, speech bubbles. Load last.
const FORTS=[{x:keepX,name:'Ironwatch'},{x:9*SEGMENT+2300,item:'dawn',name:'Dawnblade'},{x:5*SEGMENT+2100,item:'aegis',name:'Aegis shield'},{x:4*SEGMENT+600,item:'sling',name:'Catapult'}];
const vineX=2100, homeX=3*SEGMENT+950, PKEY='skywanderPrincess';
const addProp=p=>{p.id=props.length;props.push(p);svInitialProps.push({...p});};
FORTS.slice(1).forEach(f=>addProp({kind:'keep',x:f.x,d:.2,s:1.1}));
for(let i=0;i<24;i++)addProp({kind:'vine',x:vineX-420+(i%12)*75,d:i<12?.14:.3,s:1});
addProp({kind:'treehouse',x:vineX,d:.22,s:1.25});

let princess='caged',foe=null,blast=null,chat=null,pPos={x:keepX,d:.6};
const stash=()=>{try{localStorage.setItem(PKEY,princess);}catch(_){}};
const castleNew=window.lumenGame.newRun,castleResume=window.lumenGame.resume;
const clearCastle=()=>{foe=blast=chat=null;fort=FORTS[0];towerX=keepX;onTower=false;};
window.lumenGame.newRun=window.lumenGame.restart=()=>{castleNew();clearCastle();princess='caged';stash();};
window.lumenGame.resume=()=>{const ok=castleResume();if(ok){clearCastle();try{princess=localStorage.getItem(PKEY)||'caged';}catch(_){}pPos={x:hero.x,d:hero.depth};}return ok;};

const vinePrev=drawProp;
drawProp=function(p,x,y,s,night){
  if(p.kind!=='vine'&&p.kind!=='treehouse')return vinePrev(p,x,y,s,night);
  c.save();c.translate(x,y);c.scale(s,s);
  if(p.kind==='vine'){box(-30,-34,4,34,'#7a5532');box(28,-34,4,34,'#7a5532');box(-30,-32,62,2,'#a5845a');
    for(let i=0;i<5;i++){oval(-22+i*12,-30+Math.sin(elapsed+i+p.id)*2,10,8,i%2?'#4f8a3a':'#6aa648');if(i%2)for(const [a,b] of [[0,0],[5,0],[2,5]])circle(-22+i*12+a,-19+b,3,'#6b3f8f');}}
  else{box(-16,-130,32,130,'#6a4a30');for(const [a,b,r] of [[-60,-170,46],[0,-210,60],[62,-168,46]])circle(a,b,r,'#3f7f45');
    box(-44,-168,88,46,'#a9774a');poly('#7c3f34',-54,-168,0,-206,54,-168);box(-12,-154,22,32,'#3a2418');box(20,-156,16,14,'#ffd977');
    for(let i=0;i<9;i++)box(-9,-12-i*13,18,3,'#d2b07c');}
  c.restore();
};

const WIZARD=['I was young when the sky cracked and the first dragon fell upon these vines.','I had no sword, only a lantern and a stubborn heart. I led it away from the village all night.','At sunrise it grew tired of chasing an old fool, and flew back to its mountain.','Bravery is not winning, child. It is staying when your knees say run.'];
const nearX=(x,r=110,d=.5)=>Math.abs(off(hero.x,x))<r&&hero.depth<d;
const climb=(f,msg)=>{fort=f;towerX=f.x;onTower=true;hero.x=f.x-260;hero.depth=.6;chat=null;
  if(f.x===keepX&&princess==='caged')foe={x:keepX+90,hp:100,t:2,mode:'guard',face:-1};showToast(msg,3);};

function use(){
  if(onTower){
    const g=off(hero.x,towerX);
    if(g<-220){onTower=false;hero.x=towerX;hero.depth=.55;foe=blast=chat=null;}
    else if(fort.tree){if(Math.abs(off(hero.x,towerX)-(wizardX()-W/2))<110){chat=chat===null?0:chat+1;if(chat>=WIZARD.length)chat=null;}}
    else if(fort.item){if(Math.abs(g)<70&&!pack[fort.item]){pack[fort.item]=true;notifyInventory();showToast(`${fort.name} claimed! Open the Backpack to learn it`,4);}}
    else if(!fort.sea&&princess==='caged'&&g>80){if(foe)showToast('Defeat the Black Knight first');else{princess='following';pPos={x:hero.x,d:hero.depth};stash();showToast('Princess freed! Escort her to Lanternfall Village',5);}}
    return true;
  }
  if(hero.mount)return false;
  if(nearX(vineX)){climb({x:vineX,tree:true},'You climb into the tree house');return true;}
  const f=FORTS.find(f=>nearX(f.x,130));if(f){climb(f,`You climb the ${f.name} tower`);return true;}
  return false;
}
addEventListener('keydown',e=>{
  if(e.repeat||!window.lumenStarted||hero.hp<=0||interior||inCave)return;
  if(e.code==='KeyE'&&use())e.stopImmediatePropagation();
  if(e.code==='KeyT'&&onTower&&fort.tree){clock=Math.abs(clock-.74)<.1?.24:.74;e.stopImmediatePropagation();}
  if(foe&&onTower&&(e.code==='KeyF'||(e.code==='KeyV'&&pack.aegis))&&Math.abs(off(foe.x,hero.x))<120&&elapsed-(foe.struck??-9)>.4){
    const n=e.code==='KeyV'?15:pack.dawn?25:10;foe.hp-=n;foe.struck=elapsed;showToast(`Black Knight -${n}%`,1);
    if(foe.hp<=0){foe=blast=null;showToast('The Black Knight falls! Open the cage',4);}}
},true);

const castleUpdate=update;
update=function(dt){
  castleUpdate(dt);
  if(!window.lumenStarted)return;
  const zooming=talking&&!onTower;
  if(zooming){const t=talking,s=.55+t.d*.5,px=(W/2+off(t.x,hero.x))*zoom,py=groundY(t.d)*zoom,top=py-80*s*zoom;
    cv.style.transformOrigin=`${px}px ${py}px`;cv.style.transform='scale(1.25)';
    const bx=Math.max(160,Math.min(SW-160,px));Object.assign(story.style,{left:bx+'px',top:'auto',bottom:Math.min(SH-150,SH-(py-(py-top)*1.25))+14+'px'});}
  else if(cv.style.transform.startsWith('scale'))cv.style.transform='';
  if(hero.hp<=0){foe=blast=null;onTower=false;return;}
  if(princess==='following'){
    const goal=hero.x-hero.face*55;pPos.x+=off(goal,pPos.x)*Math.min(1,dt*5);pPos.d=lerp(pPos.d,hero.depth,dt*5);
    if(!onTower&&Math.abs(off(hero.x,homeX))<130){princess='home';stash();pack.meat+=4;hero.hp=100;notifyInventory();showToast('The villagers welcome the princess home! +4 meat, full health',6);}
  }
  if(foe&&onTower){
    const g=off(hero.x,foe.x);foe.face=g>0?1:-1;foe.t-=dt;
    if(foe.mode==='guard'){if(Math.abs(g)>60)foe.x+=foe.face*70*dt;
      else if(foe.t<1&&hero.z<30){foe.slash=elapsed;foe.t=2;hurt(10,foe.face,'Green blade');}
      if(foe.t<0){foe.mode='charge';foe.t=1;}}
    else if(foe.t<0){foe.mode='guard';foe.t=3;blast={x:foe.x,dir:foe.face,hit:false};}
    foe&&(foe.x=keepX+Math.max(-180,Math.min(130,off(foe.x,keepX))));
  }
  if(blast){blast.x+=blast.dir*380*dt;if(!blast.hit&&Math.abs(off(blast.x,hero.x))<30){blast.hit=true;
      if(hero.z<40&&!(elapsed-shieldAt<.6))hurt(18,blast.dir,'Red heat blast');else showToast('Blast avoided!',1);}
    if(Math.abs(off(blast.x,keepX))>400)blast=null;}
};

function lady(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);oval(0,0,14,4,'#0004');poly('#d9568c',-15,0,-6,-38,6,-38,15,0);circle(0,-49,10,'#f0c3a0');
  poly('#5a3420',-11,-48,-9,-61,8,-61,13,-36,5,-50);poly('#ffd54a',-8,-59,-8,-69,-3,-63,0,-71,3,-63,8,-69,8,-59);circle(4,-49,1.4,'#222');c.restore();}
function bubble(text,x,y){c.save();c.font='600 17px system-ui,sans-serif';c.textAlign='center';
  const words=text.split(' '),lines=[''],max=Math.min(360,W-40);
  for(const w of words){const t=lines.at(-1);if(c.measureText(t+' '+w).width>max)lines.push(w);else lines[lines.length-1]=(t+' '+w).trim();}
  const h=lines.length*22+18,bw=max+28,bx=Math.max(bw/2+6,Math.min(W-bw/2-6,x));
  c.fillStyle='#fffdf5';c.beginPath();c.roundRect(bx-bw/2,y-h,bw,h,16);c.fill();poly('#fffdf5',x-10,y-2,x+10,y-2,x,y+16);
  c.fillStyle='#17202b';lines.forEach((l,i)=>c.fillText(l,bx,y-h+27+i*22));c.restore();}

function treeView(){
  const day=(1-Math.cos(clock*Math.PI*2))/2,warm=Math.max(0,1-Math.abs(day-.5)*2.4),hz=H*.52;
  const g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,rgb(mix([14,20,52],[86,160,226],day)));g.addColorStop(1,rgb(mix(mix([40,44,90],[205,235,248],day),[255,140,70],warm)));box(0,0,W,H,g);
  const sx=clock<.5?W*.78:W*.22,sy=hz-(day-.35)*H*.5;circle(sx,sy,70,'#ffd27a30');circle(sx,sy,34,day<.2?'#e8efff':'#ffe19a');
  [[[120,134,180],.2],[[88,128,140],.12],[[78,138,96],.06]].forEach(([col,a],l)=>{for(let i=-1;i<9;i++){const x=i*W/7+l*60;poly(rgb(mix([16,22,44],col,.35+day*.65)),x-W*.16,hz+l*24,x,hz+l*24-H*a*(1+(i&1)*.5),x+W*.16,hz+l*24);}});
  box(0,hz+48,W,H,rgb(mix([14,34,34],[112,164,82],.3+day*.7)));
  for(let i=-8;i<=8;i++)poly('#5b3f7899',W/2+i*14,hz+52,W/2+i*W*.11,H,W/2+i*W*.11+26,H);
  oval(W*.7,hz+72,W*.13,9,'#8fd3ee');box(W*.18,hz+40,34,26,'#8b8f96');box(W*.18-8,hz+24,12,42,'#8b8f96');box(W*.18+30,hz+24,12,42,'#8b8f96');
  for(let i=0;i<4;i++){box(W*.38+i*28,hz+62,20,15,'#e7cba0');poly('#a24f45',W*.38+i*28-3,hz+62,W*.38+i*28+10,hz+50,W*.38+i*28+23,hz+62);}
  const f=groundY(.6);box(0,f,W,H-f,'#8a5c38');for(let x=0;x<W;x+=46)box(x,f,3,H-f,'#5e3d25');for(let x=10;x<W;x+=90)box(x,f-36,6,36,'#6a4a30');box(0,f-38,W,6,'#a9774a');
  box(W/2-330,f-6,50,40,'#2a2024');
  const wx=wizardX();wizard(wx,f);drawHero(W/2+off(hero.x,towerX),f,1.15,0);
  if(chat!==null)bubble(WIZARD[chat],wx,f-130);
  c.fillStyle='#fff';c.font='600 13px system-ui';c.textAlign='center';c.fillText(`${useKey()} by the wizard: his tale · T / Time: sunrise or sunset · Stairs on the left: climb down`,W/2,24,W-20);
}
const castleHUD=drawNavigationHUD;
drawNavigationHUD=function(){
  castleHUD();
  if(onTower&&fort.tree)return treeView();
  if(onTower){
    const f=groundY(.6),sx=x=>W/2+off(x,0);
    if(!fort.item){const cx=W/2+170;
      if(princess==='caged'){lady(cx,f);for(let i=-3;i<=3;i++)box(cx+i*11-1,f-82,3,82,'#2b2f38');box(cx-36,f-86,72,6,'#2b2f38');}
      if(foe){const x=W/2+off(foe.x,keepX),red=foe.mode==='charge';
        c.save();c.translate(x,f);c.scale(foe.face,1);box(-12,-28,8,28,'#14141a');box(5,-28,8,28,'#14141a');poly('#23232e',-18,-26,-14,-64,14,-64,18,-26);circle(0,-77,14,'#1b1b24');box(1,-80,13,4,'#ff4b3a');poly('#7a1620',-6,-90,-24,-104,2,-92);
        c.translate(16,-46);c.rotate(elapsed-foe.slash<.25?1.9:red?-.4:.6);c.shadowColor=red?'#ff3b1f':'#4dff77';c.shadowBlur=red?26:12;box(-3,-52,7,50,red?'#ff5a36':'#3ddc6a');box(-9,-4,19,4,'#444');c.restore();
        if(red)for(let i=0;i<8;i++)circle(x+Math.cos(i+elapsed*8)*32,f-55+Math.sin(i*2+elapsed*8)*32,4,'#ff7a30');
        box(x-35,f-118,70,8,'#000a');box(x-34,f-117,68*foe.hp/100,6,'#ff4d4d');}
      if(blast){const x=W/2+off(blast.x,keepX);for(let i=0;i<5;i++)oval(x-blast.dir*i*16,f-30,18-i*2,26-i*3,`rgba(255,${60+i*30},30,${.8-i*.14})`);}
    }
    return;
  }
  if(inCave)return;
  if(princess==='following'&&!hero.mount)lady(W/2+off(pPos.x,hero.x),groundY(pPos.d),.6+pPos.d*.5);
  const hx=W/2+off(homeX,hero.x);
  if(hx>-150&&hx<W+150){const y=groundY(.75);for(let i=0;i<4;i++)person(hx+i*38-50,y,.95,i+10,1,{cheer:princess==='home'});
    if(princess==='home')lady(hx+80,y);}
};
const castlePrompt=drawMountPrompt;
drawMountPrompt=function(t){
  if(onTower||inCave)return;
  const f=nearX(vineX,160,1)?'tree house':FORTS.find(f=>nearX(f.x,170,1))?.name;
  if(f&&!hero.mount)return sign([hero.depth<.5?`${useKey()} to climb (${f})`:`Walk up ▲, then ${useKey()} to climb (${f})`],Math.max(110,horizon-80));
  castlePrompt(t);
};

// Clear speech bubble for the storytellers
Object.assign(story.style,{background:'#fffdf5',color:'#17202b',border:'0',font:'600 17px/1.45 system-ui,sans-serif',borderRadius:'18px',maxWidth:'min(380px,86vw)',boxShadow:'0 6px 24px #0007'});
cv.style.transition='transform .35s';

// Controls chart
const rows=[['Arrows / WASD','◀▲▼▶','Move'],['Shift','Run','Run'],['Space','Jump','Jump, glide, dragon flight'],['E','Use','Ride animals, climb forts and tree house, open chests and cage, talk, pick flowers'],['F','Fish/Hit','Sword strike, fish'],['Z','Roll','Dodge'],['Q','Bow','Shoot arrow'],['V','Shield','Shield bash, blocks red blast'],['X','Sling','Catapult'],['C','Flame','Flame attack / bonfire'],['G','Wood','Use wood'],['R','Eat','Eat food'],['B','Backpack','Open backpack'],['M','🗺️','World map'],['T','Time','Change time of day'],['At sea','←/→ · ↑/↓','Steer · throttle; E steps between helm/cockpit and deck. Slow at a rocky shore and press E to moor; press E ashore to reboard']];
document.body.insertAdjacentHTML('beforeend',`<style>#helpBtn{position:fixed;right:14px;top:262px;z-index:6;width:40px;height:40px;border-radius:10px;border:1px solid #fff6;background:#0a141dd9;color:#fff;font:700 20px system-ui}
#helpBox{position:fixed;inset:0;z-index:40;background:#07101af2;color:#fff;overflow:auto;padding:16px;font:13px system-ui,sans-serif}#helpBox[hidden]{display:none}#helpBox table{margin:auto;border-collapse:collapse;max-width:640px}#helpBox td,#helpBox th{border:1px solid #fff3;padding:5px 10px;text-align:left}
@media (max-width:699px),(max-height:499px){#helpBtn{top:62px;right:66px}}</style>
<button id="helpBtn" aria-label="Controls">?</button><div id="helpBox" hidden><table><tr><th>PC</th><th>Android</th><th>What it does</th></tr>${rows.map(r=>`<tr><td>${r.join('</td><td>')}</td></tr>`).join('')}<tr><td colspan="3">Tap or click anywhere to close</td></tr></table></div>`);
const helpBox=document.getElementById('helpBox');
document.getElementById('helpBtn').onclick=e=>{helpBox.hidden=false;e.currentTarget.blur();};helpBox.onclick=()=>helpBox.hidden=true;

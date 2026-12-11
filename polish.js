// Backpack gear instructions and Android layout. Load last.
(()=>{
  const help=document.createElement('div');help.style.cssText='font:13px/1.5 system-ui,sans-serif;margin-top:8px;color:#ffe9a8';
  document.getElementById('packView').prepend(help);
  const gear=[['dawn','⚔️ Dawnblade','Face a target and press F (Hit on phone). It adds 15% damage to your strike.'],
    ['sling','🪨 Catapult','Face a target and press X (Sling on phone). The boulder deals 15% damage, then reloads for 4 seconds.'],
    ['aegis','🛡️ Aegis shield','Stand close and press V (Shield on phone) to bash for 15% damage.']];
  const owns={KeyQ:'bow',KeyC:'flamethrower',KeyV:'aegis',KeyX:'sling'};
  let last='';
  setInterval(()=>{
    const html=gear.filter(g=>pack[g[0]]).map(g=>`<p style="position:static;width:auto;text-align:left;margin:4px 0"><b>${g[1]}</b>: ${g[2]}</p>`).join('');
    if(html!==last){help.innerHTML=last=html;}
    for(const [key,item] of Object.entries(owns)){const b=document.querySelector(`[data-key="${key}"]`);if(b)b.style.visibility=pack[item]?'visible':'hidden';}
  },300);

  document.head.insertAdjacentHTML('beforeend',`<style>
  @media (pointer:coarse){
    .pad{--b:clamp(40px,12vmin,60px);gap:6px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important}
    .pad button{width:var(--b)!important;padding:0;font-size:12px!important}
    #move{left:calc(10px + env(safe-area-inset-left))!important}
    #actions{right:calc(10px + env(safe-area-inset-right))!important;grid-template-columns:repeat(4,var(--b))!important}
    #actions button{grid-column:auto!important}
    [data-key=KeyB]{display:none}
    [data-key=KeyZ]{order:0}[data-key=KeyT]{order:1;grid-column:2!important}[data-key=KeyG]{order:2}[data-key=KeyR]{order:3}
    [data-key=KeyQ]{order:4}[data-key=KeyV]{order:5}[data-key=KeyX]{order:6}[data-key=KeyC]{order:7}
    [data-key=ShiftLeft]{order:8}[data-key=KeyF]{order:9}[data-key=KeyE]{order:10}[data-key=Space]{order:11}
    #packBtn{top:78px!important;left:calc(10px + env(safe-area-inset-left))!important}
    #mapBtn{top:62px!important;right:calc(10px + env(safe-area-inset-right))!important}
  }</style>`);

  // Fill the whole screen on phones so the browser bars don't squeeze the game.
  if(matchMedia('(pointer:coarse)').matches)for(const id of ['startJourney','continueJourney','restartJourney'])
    document.getElementById(id)?.addEventListener('click',()=>{document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});});
})();

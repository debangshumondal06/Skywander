// The Lumen Lands chart: one parchment sheet, equal-sized tiles, and a few old-chart engravings.
(() => {
  const ink="stroke='#4a2c14' stroke-width='1.6' fill='none' stroke-linecap='round' stroke-linejoin='round'";
  const svg=(box,body)=>`<svg viewBox='${box}' ${ink} aria-hidden='true'>${body}</svg>`;
  const compass=svg('-50 -50 100 100',"<circle r='36'/><circle r='31' stroke-dasharray='1 4'/><path d='M0-47L7-7 47 0 7 7 0 47-7 7-47 0-7-7Z' fill='#e8cf94'/><path d='M0-47L0 0 7-7ZM47 0L0 0 7 7ZM0 47L0 0-7 7ZM-47 0L0 0-7-7Z' fill='#4a2c14'/><path d='M20-20L5 0 20 20 0 5-20 20-5 0-20-20 0-5Z'/><circle r='4' fill='#a3342a'/><text y='-37' font-size='11' text-anchor='middle' fill='#a3342a' stroke='none'>N</text>");
  const caravel=svg('0 0 120 80',"<path d='M14 52H104Q98 68 82 69H34Q18 66 14 52Z' fill='#c9a066'/><path d='M22 58H96M28 64H88M40 52V10M70 52V4M93 52V26'/><path d='M27 16Q40 24 53 16L51 36Q40 42 29 36ZM55 10Q70 19 86 10L83 38Q70 46 58 38Z' fill='#f6e7bd'/><path d='M93 26L108 48H93M70 4L84 7 70 11' fill='#a3342a'/><path d='M4 74q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0'/>");
  const serpent=svg('0 0 120 80',"<path d='M8 62Q14 30 28 44T46 62M52 62Q62 24 76 46T90 62M94 62Q92 36 101 24Q108 14 115 22L106 25 115 30Q108 34 103 30' stroke-width='4'/><circle cx='105' cy='20' r='1.5' fill='#4a2c14'/><path d='M98 24l-7-6M96 32l-8-2M22 39l-2-8M66 34l-1-9'/><path d='M2 66q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0M14 74q8-5 16 0t16 0 16 0'/>");
  document.head.insertAdjacentHTML('beforeend',`<style>
  #guide{display:block!important;overflow:auto!important;padding:12px max(12px,env(safe-area-inset-right)) 12px max(12px,env(safe-area-inset-left))!important;background:#160f0aee!important;box-shadow:none!important}
  #guide[hidden]{display:none!important}#guide::before,#guide::after,#guide>i{display:none!important}
  #guide .chart{display:block;height:auto;position:relative;isolation:isolate;max-width:940px;margin:0 auto;padding:22px 26px 26px;color:#3a2410;font-family:Georgia,'Times New Roman',serif;filter:none!important}
  #guide .chart::before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 100% 100%,#3a1c0a 0 3%,#8a552499 8%,transparent 18%),radial-gradient(ellipse at 8% 12%,#8a5a2a55,transparent 24%),radial-gradient(ellipse at 76% 30%,#a5763a33,transparent 30%),linear-gradient(150deg,#f3e2ae,#e2c682 60%,#cba763);box-shadow:inset 0 0 50px #6b421c99;
    clip-path:polygon(0 1%,9% 0,21% .8%,36% 0,52% .9%,68% 0,83% 1%,100% 0,99% 17%,100% 36%,98.8% 57%,100% 79%,98.6% 91%,95% 93%,96% 97%,91% 100%,76% 99%,58% 100%,40% 99%,22% 100%,7% 99%,0 100%,1% 80%,0 61%,1.1% 43%,0 22%)}
  #guide .head{display:grid;grid-template-columns:72px 1fr 72px;align-items:center;gap:8px;margin-bottom:12px}#guide .head svg{width:100%;height:72px}
  #guide .chart h2{grid-column:auto;margin:0;text-align:center;font:italic 700 clamp(17px,3.2vw,30px)/1.2 Georgia,serif}#guide .chart h2 small{display:block;font-size:.45em;letter-spacing:.22em;color:#7a4a22}
  #guide .tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:1fr;gap:9px}
  #guide .tile{box-sizing:border-box;min-width:0;min-height:102px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 5px;text-align:center;border:2px solid #7a5128;border-radius:5px;background:#f6e8bccc;box-shadow:inset 0 0 0 3px #f6e8bc,inset 0 0 0 4px #7a512877,2px 3px 0 #5a3a1a44;font-size:14px;line-height:1.25;overflow:hidden;overflow-wrap:anywhere}
  #guide .tile b{font-size:25px;line-height:1.1}#guide .tile em{font-size:11px;color:#8a2a1a}
  #guide .tile.here{border-color:#a3342a;background:#fff2c4;box-shadow:inset 0 0 0 3px #fff2c4,inset 0 0 0 5px #a3342a88,0 0 12px #a3342a66}
  #guide .tile.art{border-style:dashed;background:#f6e8bc55;box-shadow:none}#guide .tile.art svg{width:92%;height:58px}
  #guide .chart p{position:static;width:auto;transform:none;color:inherit;text-shadow:none;margin:12px 0 0;text-align:center;font-style:italic;font-size:13px}
  @media (max-width:699px),(max-height:499px){#guide .chart{padding:10px 14px 14px}#guide .head{grid-template-columns:46px 1fr 46px;margin-bottom:7px}#guide .head svg{height:44px}#guide .tiles{gap:5px}#guide .tile{min-height:66px;padding:4px 3px;font-size:11px;gap:1px}#guide .tile b{font-size:18px}#guide .tile em{font-size:9px}#guide .tile.art svg{height:36px}#guide .chart p{margin-top:7px;font-size:11px}}
  @media (max-width:520px){#guide .tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
  </style>`);
  const previous=toggleMap;
  toggleMap=function(){previous();if(guide.hidden)return;const here=regionAt(hero.x);
    const tiles=regions.map((r,i)=>{const seen=Q.visited.includes(i),note=i===here?'📍 You are here':i===2&&hasMap?'⚓ Sea Cliff':i===7&&!seen?'A cloak is rumoured':'';
      return `<div class="tile${i===here?' here':''}"><b>${seen?icons[i]:'❔'}</b><span>${i+1}. ${seen?r.name:'Uncharted'}</span>${note?`<em>${note}</em>`:''}</div>`;});
    tiles.push(`<div class="tile art">${serpent}<em>Here be serpents</em></div>`,`<div class="tile art">${caravel}<em>The western sea</em></div>`);
    guide.innerHTML=`<section class="chart"><div class="head">${compass}<h2><small>ANNO 1542</small>Map of the Lumen Lands</h2>${caravel}</div><div class="tiles">${tiles.join('')}</div><p>Tap anywhere to close the map</p></section>`;};
})();

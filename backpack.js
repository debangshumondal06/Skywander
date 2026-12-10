// Lumen Trail pack and field guide. Load after survival.js and expansion.js.
(() => {
  const game = window.lumenGame;
  if (!game) throw new Error('Load survival.js before backpack.js.');

  document.head.insertAdjacentHTML('beforeend', `<style>
    #packBtn, #bag {
      position: fixed;
      left: 14px;
      top: 156px;
      z-index: 12;
      font: 14px Georgia, serif;
      color: #fff4d5;
      background: #0a141dd9;
      border: 1px solid #fff5;
      border-radius: 10px;
      padding: 8px 12px;
    }

    #packBtn {
      cursor: pointer;
    }

    #bag {
      box-sizing: border-box;
      top: 200px;
      width: min(360px, calc(100vw - 28px));
      max-height: calc(100dvh - 220px);
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: contain;
      line-height: 1.5;
      box-shadow: 0 10px 30px #0008;
      backdrop-filter: blur(8px);
    }

    #bag * {
      box-sizing: border-box;
      min-width: 0;
    }

    #bag button {
      display: block;
      width: 100%;
      margin-top: 7px;
      padding: 8px;
      border: 0;
      border-radius: 7px;
      background: #ffd04f;
      color: #10183a;
      font: 600 13px Georgia, serif;
      cursor: pointer;
    }

    #bag button:disabled {
      opacity: 0.45;
      cursor: default;
    }

    #bag[hidden],
    #packView[hidden],
    #guideView[hidden] {
      display: none;
    }

    #stock {
      color: #f6f0df;
      font: 13px/1.8 system-ui, sans-serif;
    }

    #bagTitle {
      margin-bottom: 6px;
      color: #f4d88d;
      font-weight: bold;
    }

    #bagTabs {
      display: flex;
      gap: 7px;
    }

    #bagTabs button {
      width: 50%;
      background: #455363;
      color: #fff4d5;
    }

    #bagTabs button.active {
      background: #d8ae52;
      color: #201a10;
    }

    #guideView {
      display: block;
      width: 100%;
      overflow-wrap: anywhere;
      color: #f6f0df;
      font: 13px/1.45 system-ui, sans-serif;
    }

    #guideView h3 {
      position: static;
      margin: 0 0 5px;
      color: #f4d88d;
      font: 700 11px/1.4 system-ui, sans-serif;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    #guideView p {
      position: static;
      inset: auto;
      display: block;
      width: auto;
      max-width: 100%;
      margin: 4px 0;
      padding: 0;
      color: #f6f0df;
      font: 13px/1.45 system-ui, sans-serif;
      text-align: left;
      text-shadow: none;
      white-space: normal;
      overflow-wrap: anywhere;
      pointer-events: auto;
    }

    #guideView .guideSection {
      margin-top: 10px;
      padding: 8px 10px;
      border: 1px solid #ffffff20;
      border-radius: 9px;
      background: #ffffff0a;
    }

    #soundControls {
      margin-top: 12px;
      padding-top: 9px;
      border-top: 1px solid #fff3;
      color: #f6f0df;
      font: 12px system-ui, sans-serif;
    }

    #soundControls label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin: 6px 0;
    }

    #musicVolume {
      width: 115px;
      accent-color: #ffd04f;
    }

    @media (max-width: 699px), (max-height: 499px) {
      #packBtn {
        top: 80px;
      }

      #bag {
        top: 122px;
        width: min(360px, calc(100vw - 28px));
        max-height: calc(100dvh - 135px);
        line-height: 1.4;
      }
    }
  </style>`);

  document.body.insertAdjacentHTML('beforeend', `
    <button id="packBtn" type="button">Backpack (B)</button>
    <div id="bag" hidden>
      <div id="bagTitle">TRAVELER’S PACK</div>

      <div id="bagTabs">
        <button id="packTab" class="active" type="button">Pack</button>
        <button id="guideTab" type="button">Field guide</button>
      </div>

      <section id="packView">
        <div id="stock"></div>
        <button id="fireBtn" type="button">Light bonfire · 3 wood</button>
        <button id="eatBtn" type="button">Eat meat or fish</button>

        <h3>Craft &amp; improve</h3>
        <button id="satchelBtn" type="button">Reinforce satchel · 5 wood</button>
        <button id="shelterBtn" type="button">Improve shelter · 4 wood</button>

        <div id="soundControls">
          <label>
            Music volume
            <input id="musicVolume" type="range" min="0" max="100"
              value="45" aria-label="Music volume">
          </label>
          <button id="musicToggle" type="button">Mute music</button>
          <button id="sfxToggle" type="button">Sound effects: on</button>
        </div>
      </section>

      <section id="guideView" hidden></section>
    </div>
  `);

  const byId = id => document.getElementById(id);
  const bag = byId('bag');
  const button = byId('packBtn');
  const stock = byId('stock');
  const packView = byId('packView');
  const guideView = byId('guideView');

  const music = byId('backgroundMusic');
  const musicVolume = byId('musicVolume');
  const musicToggle = byId('musicToggle');
  const sfxToggle = byId('sfxToggle');

  function showTab(which) {
    const isGuide = which === 'guide';
    packView.hidden = isGuide;
    guideView.hidden = !isGuide;

    byId('packTab').classList.toggle('active', !isGuide);
    byId('guideTab').classList.toggle('active', isGuide);

    if (isGuide) refreshGuide();
  }

  button.addEventListener('click', () => {
    bag.hidden = !bag.hidden;
    updateSoundButtons();
    button.blur();
  });

  byId('packTab').addEventListener('click', () => showTab('pack'));
  byId('guideTab').addEventListener('click', () => showTab('guide'));

  byId('fireBtn').addEventListener('click', () => {
    game.lightFire();
    refresh();
  });

  byId('eatBtn').addEventListener('click', () => {
    game.eat();
    refresh();
  });

  byId('satchelBtn').addEventListener('click', () => {
    game.upgradeSatchel();
    refresh();
  });

  byId('shelterBtn').addEventListener('click', () => {
    game.improveShelter();
    refresh();
  });

  window.addEventListener('keydown', e => {
    if (e.code === 'KeyB' && !e.repeat) {
      bag.hidden = !bag.hidden;
    }
  });

  musicVolume.addEventListener('input', () => {
    if (!music) return;

    music.volume = Number(musicVolume.value) / 100;
    if (music.volume > 0) music.muted = false;
    updateSoundButtons();
  });

  musicToggle.addEventListener('click', () => {
    if (!music) return;

    music.muted = !music.muted;

    if (!music.muted && music.volume === 0) {
      music.volume = 0.45;
      musicVolume.value = '45';
    }

    updateSoundButtons();
  });

  sfxToggle.addEventListener('click', () => {
    window.lumenSfxOn = !window.lumenSfxOn;
    game.setSfx(window.lumenSfxOn);
    updateSoundButtons();

    if (window.lumenSfxOn) game.playSfx('good');
  });

  window.addEventListener('lumen:inventory', refresh);
  window.addEventListener('lumen:book', refreshGuide);
  window.setInterval(refresh, 500);

  function updateSoundButtons() {
    musicToggle.textContent = music?.muted ? 'Unmute music' : 'Mute music';
    sfxToggle.textContent =
      `Sound effects: ${window.lumenSfxOn ? 'on' : 'off'}`;
  }

  function refresh() {
    const p = game.pack;

    stock.innerHTML = `
      Health <b>${game.health}%</b><br>
      Wood ${p.wood} · Meat ${p.meat} · Fish ${p.fish}<br>
      Bow ${p.bow ? 'found' : '—'} · Arrows ${p.arrows}<br>
      Fishing rod ${p.fishingRod ? 'found' : '—'}<br>
      Flame projector ${p.flamethrower ? 'found' : '—'} · Fuel ${p.flameCharges}<br>
      Satchel ${p.wood + p.meat + p.fish}/${p.capacity} ·
      Shelter ${p.shelterLevel ? 'improved' : 'basic'}
    `;

    byId('fireBtn').disabled = p.wood < 3;
    byId('eatBtn').disabled = !(p.meat || p.fish) && game.health >= 100;
    byId('satchelBtn').disabled = p.satchelUpgraded || p.wood < 5;
    byId('shelterBtn').disabled = !!p.shelterLevel || p.wood < 4;
  }

  const esc = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);

  function refreshGuide() {
    const d = game.getBookData();

    const contacts = {
      trailGuide: 'Mira the Trail Guide',
      angler: 'Old Finn the Angler',
      lorekeeper: 'Iven the Archivist'
    };

    const section = (title, content) =>
      `<section class="guideSection"><h3>${title}</h3>${content}</section>`;

    const quests = d.quests.map(q => {
      const contact = contacts[q.npc] || 'a trail guide';
      let status = `Speak with ${contact} to begin`;

      if (q.claimed) {
        status = 'Complete';
      } else if (q.accepted) {
        status = `${q.progress}/${q.goal} · ${esc(q.task)}`;
      }

      return `<p><b>${esc(q.title)}</b><br>${status}</p>`;
    }).join('');

    const animals = d.animals.length
      ? d.animals.map(esc).join(' · ')
      : 'None recorded yet';

    const biomes = d.biomes.length
      ? d.biomes.map(esc).join(' · ')
      : 'No regions charted yet';

    const pages = d.pages.length
      ? d.pages.map(page => esc(page.replaceAll('-', ' '))).join(' · ')
      : 'No journal pages found';

    const shelters = d.shelters.length
      ? d.shelters.map(esc).join(' · ')
      : 'No shelter caches searched';

    const challenges = Object.entries(d.trials)
      .map(([name, done]) =>
        `${esc(name)}: ${done ? 'Complete' : 'Not complete'}`
      )
      .join('<br>');

    guideView.innerHTML =
      section('Short quests', quests) +
      section(
        'Collection',
        `<p>Wildflowers: ${d.flowers}</p>
         <p>Fish caught: ${d.fish}</p>
         <p>Animals: ${animals}</p>`
      ) +
      section('Trail map notes', `<p>${biomes}</p>`) +
      section('Lost lore', `<p>${pages}</p>`) +
      section('Shelters searched', `<p>${shelters}</p>`) +
      section('Biome challenges', `<p>${challenges}</p>`);
  }

  updateSoundButtons();
  refresh();
  refreshGuide();
})();
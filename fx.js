/* Apres by ApriCode: shared sounds, vibration and confetti for every game. */
window.AP = (function () {
  var ac = null, muted = false;
  try { muted = localStorage.getItem('ap_mute') === '1'; } catch (e) {}

  function ctx() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) {}
    return ac;
  }
  function tone(f, t, type, v, d, f2) {
    if (muted) return;
    var c = ctx(); if (!c) return;
    var s = c.currentTime + (d || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, s);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + t);
    g.gain.setValueAtTime(v || 0.1, s);
    g.gain.exponentialRampToValueAtTime(0.001, s + t);
    o.connect(g); g.connect(c.destination);
    o.start(s); o.stop(s + t + 0.02);
  }
  var sfx = {
    tap: function () { tone(520, 0.06, 'triangle', 0.08, 0, 700); },
    move: function () { tone(300, 0.07, 'triangle', 0.1, 0, 420); },
    pop: function () { tone(300, 0.08, 'sine', 0.12, 0, 620); },
    good: function () { tone(660, 0.1, 'square', 0.06); tone(990, 0.16, 'square', 0.06, 0.09); },
    bad: function () { tone(220, 0.22, 'sawtooth', 0.08, 0, 110); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, 'square', 0.07, i * 0.11); }); },
    lose: function () { tone(330, 0.2, 'triangle', 0.1, 0, 220); tone(220, 0.35, 'triangle', 0.1, 0.2, 150); }
  };
  function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  var FXE = { fx_hearts: ['❤️', '💖', '💕'], fx_stars: ['⭐', '🌟', '✨'], fx_coins: ['🪙'], fx_flowers: ['🌸', '🌼', '🌷'], fx_snow: ['❄️', '❅', '❆'], fx_pizza: ['🍕', '🧀', '🍄'], fx_fruit: ['🍓', '🍑', '🍉', '🍋'] };
  function emojiRain(n, list, snow) {
    var c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    var x = c.getContext('2d'), P = [], dur = snow ? 2.6 : 2;
    for (var i = 0; i < Math.min(n, 70); i++) P.push(snow ? { x: Math.random() * c.width, y: -Math.random() * c.height * .6, vx: (Math.random() - .5) * 1.2, vy: 1.6 + Math.random() * 2.2, r: 0, vr: (Math.random() - .5) * .05, s: 14 + Math.random() * 16, e: list[i % list.length] }
      : { x: c.width / 2 + (Math.random() - .5) * 40, y: c.height * .45, vx: (Math.random() - .5) * 13, vy: -Math.random() * 14 - 5, r: 0, vr: (Math.random() - .5) * .3, s: 16 + Math.random() * 14, e: list[i % list.length] });
    var t0 = performance.now();
    (function f(t) {
      var e = (t - t0) / 1000; x.clearRect(0, 0, c.width, c.height);
      P.forEach(function (p) { if (!snow) p.vy += .4; p.x += p.vx + (snow ? Math.sin(e * 2 + p.s) * .6 : 0); p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(0, 1 - Math.max(0, e - dur + .6) / .6); x.font = p.s + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.e, 0, 0); x.restore(); });
      if (e < dur) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  function fireworks() {
    var c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    var x = c.getContext('2d'), P = [], cols = ['#F79A6B', '#FFD587', '#A8C08A', '#FFB39A', '#7FB3C9', '#E86A92', '#F5B83D'], t0 = performance.now(), shots = 0;
    function burst() { var cx = c.width * (.2 + Math.random() * .6), cy = c.height * (.18 + Math.random() * .3), col = cols[Math.floor(Math.random() * cols.length)];
      for (var i = 0; i < 42; i++) { var a = i / 42 * Math.PI * 2, sp = 2.5 + Math.random() * 3; P.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1, c: col }); }
      try { tone(180 + Math.random() * 120, .12, 'triangle', .05, 0, 60); } catch (e) {} shots++; }
    (function f(t) {
      var e = (t - t0) / 1000; if (shots < 5 && e > shots * .32) burst();
      x.clearRect(0, 0, c.width, c.height);
      P.forEach(function (p) { p.vy += .05; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.l -= .012; x.globalAlpha = Math.max(0, p.l); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.6, 0, 7); x.fill(); });
      P = P.filter(function (p) { return p.l > 0; });
      if (e < 3) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  // the win effect the player picked in the shop (or the one asked for, for previews)
  function confetti(n, kind) {
    if (!kind) { try { kind = (window.AP && AP.prog && AP.prog.P && AP.prog.P.fx) || ''; } catch (e) { kind = ''; } }
    if (kind === 'fx_fireworks') { fireworks(); return; }
    if (FXE[kind]) { emojiRain(n || 90, FXE[kind], kind === 'fx_snow'); return; }
    n = n || 90;
    var c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    var x = c.getContext('2d'), cols = ['#E07A48', '#F5B83D', '#27c0ff', '#6F8B55', '#4cd97b', '#F79A6B'], P = [];
    for (var i = 0; i < n; i++) P.push({ x: c.width / 2, y: c.height * 0.42, vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 15 - 4, r: Math.random() * 6, s: 6 + Math.random() * 8, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function f(t) {
      var e = (t - t0) / 1000;
      x.clearRect(0, 0, c.width, c.height);
      P.forEach(function (p) {
        p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += 0.2;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        x.globalAlpha = Math.max(0, 1 - e / 1.8);
        x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.6); x.restore();
      });
      if (e < 1.8) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  function setMuted(m) { muted = m; try { localStorage.setItem('ap_mute', m ? '1' : '0'); } catch (e) {} }
  // Little "tap" sound on every button and link.
  function autoTap() {
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('button,a')) sfx.tap();
    }, true);
  }
  return { sfx: sfx, vib: vib, confetti: confetti, tone: tone, muted: function () { return muted; }, setMuted: setMuted, autoTap: autoTap };
})();

/* Landscape phones: games are made for portrait, so ask the player to rotate. */
(function () {
  if (/\/$|index\.html$/.test(location.pathname)) return;     // the home page scrolls, no need
  function add() {
    if (document.getElementById('rotate')) return;
    var st = document.createElement('style');
    st.textContent = '#rotate{display:none;position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483600;align-items:center;justify-content:center;flex-direction:column;gap:12px;text-align:center;padding:24px;background:linear-gradient(160deg,#FEF9D6,#F6EDC8);color:#46422A;font-family:Poppins,system-ui,sans-serif;-webkit-user-select:none;user-select:none}' +
      '#rotate b{font-size:20px;font-weight:800}#rotate span{font-size:15px;font-weight:500;color:#7A7860}' +
      '#rotate i{font-style:normal;font-size:54px;animation:aprot 2.4s ease-in-out infinite}' +
      '@keyframes aprot{0%,30%{transform:rotate(90deg)}70%,100%{transform:rotate(0)}}' +
      '@media (orientation:landscape) and (max-height:520px){#rotate{display:flex}}';
    document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'rotate';
    d.innerHTML = '<i>📱</i><b>Please rotate your phone</b><span>This game is best played upright.</span>';
    document.body.appendChild(d);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();

/* Remember the last games played (shown as "Continue playing" on the home page). */
(function () {
  try {
    window.AP && (AP.version = 31);
    var p = location.pathname.split('/').pop();
    if (!p || p === 'index.html' || !/\.html$/.test(p)) return;
    var r = JSON.parse(localStorage.getItem('ap_recent') || '[]').filter(function (x) { return x !== p; });
    r.unshift(p); localStorage.setItem('ap_recent', JSON.stringify(r.slice(0, 6)));
  } catch (e) {}
})();

/* ==================================================================
   Apres progression: coins, XP and levels, daily reward and streak,
   daily challenges, badges, shop items and themes.
   Everything is stored on the player's own device (localStorage).
   ================================================================== */
(function () {
  if (!window.AP) return;
  var KEY = 'ap_profile';
  var GAMES = {
    'flappy.html': 'Flappy Fly', 'connect4.html': 'Four in a Row', 'spot.html': 'Spot Match', 'checkers.html': 'Checkers',
    'mergefruits.html': 'Merge Fruits', 'balldrop.html': 'Ball Drop', 'tictactoe.html': 'X and O', 'crackcode.html': 'Crack the Code',
    'tetris.html': 'Tetris', 'tower.html': 'Tower Delivery', 'snake.html': 'Snake', 'memory.html': 'Memory Match', 'mines.html': 'Minesweeper',
    'blocks.html': 'Block Blast', 'slice.html': 'Fruit Slicer', 'breakout.html': 'Breakout', 'watersort.html': 'Water Sort', 'chess.html': 'Chess',
    'stars.html': 'Catch the Stars', 'fishing.html': 'Deep Catch', 'knifehit.html': 'Knife Hit', 'whackamole.html': 'Whack-a-Mole',
    'simon.html': 'Simon Says', 'airhockey.html': 'Air Hockey', 'jamfactory.html': 'Jam Factory', 'beegarden.html': 'Bee Garden',
    'minigolf.html': 'Mini Golf', 'duel.html': 'Reaction Duel', 'sumo.html': 'Sumo Push', 'mosquito.html': 'Sleepy Night',
    'penalty.html': 'Penalty Kicks', 'basket.html': 'Basketball Shots', 'frog.html': 'Frog Crossing', 'rps.html': 'Rock Paper Scissors', 'pizza.html': 'Pizza Chef'
  };
  // score targets for "Score X in ..." challenges (only games that show a clear score)
  var TARGET = { 'snake.html': 15, 'fishing.html': 250, 'knifehit.html': 15, 'blocks.html': 120, 'slice.html': 25, 'stars.html': 50,
    'whackamole.html': 35, 'jamfactory.html': 25, 'beegarden.html': 40, 'breakout.html': 150, 'simon.html': 7, 'mergefruits.html': 150,
    'flappy.html': 8, 'tower.html': 300, 'mosquito.html': 30, 'basket.html': 20, 'frog.html': 25, 'pizza.html': 100 };
  var WINNABLE = ['connect4.html', 'checkers.html', 'tictactoe.html', 'chess.html', 'airhockey.html', 'crackcode.html', 'mines.html', 'memory.html', 'watersort.html', 'sumo.html', 'minigolf.html', 'penalty.html', 'rps.html'];
  var DAILY = [10, 15, 20, 25, 30, 40, 100];
  var BADGES = [
    ['first', '🎮', 'First game', 'Finish your first game'],
    ['g10', '🔟', 'Warming up', 'Finish 10 games'],
    ['g50', '🏅', 'Regular', 'Finish 50 games'],
    ['g200', '🏆', 'Game master', 'Finish 200 games'],
    ['v10', '🧭', 'Explorer', 'Play 10 different games'],
    ['vall', '🌍', 'Seen it all', 'Play every game in Apres'],
    ['s3', '🔥', 'On fire', 'Come back 3 days in a row'],
    ['s7', '📅', 'Full week', 'Come back 7 days in a row'],
    ['s30', '👑', 'Loyal player', 'Come back 30 days in a row'],
    ['l5', '⭐', 'Level 5', 'Reach level 5'],
    ['l10', '🌟', 'Level 10', 'Reach level 10'],
    ['l25', '💫', 'Level 25', 'Reach level 25'],
    ['w10', '🥇', 'Winner', 'Win 10 games'],
    ['c10', '✅', 'Go-getter', 'Complete 10 daily challenges'],
    ['rich', '🪙', 'Coin collector', 'Earn 1,000 coins in total'],
    ['shop', '🛍️', 'Shopper', 'Buy something in the shop'],
    ['fish', '🦈', 'Deep diver', 'Score 500 in Deep Catch'],
    ['chess', '♞', 'Checkmate', 'Beat the chess robot'],
    ['hatch', '🐣', 'Hatched', 'Hatch a mystery egg'],
    ['goal', '⚽', 'Shootout hero', 'Win a penalty shootout']
  ];
  var SHOP = [
    // boosts and boxes (used up when bought)
    { id: 'bx_lucky', kind: 'boost', name: 'Lucky box', price: 250, e: '🎁', desc: 'A random avatar, frame or title' },
    { id: 'bo_x2', kind: 'boost', name: 'Double coins', price: 400, e: '⚡', desc: '2x coins from games for 30 min' },
    { id: 'bo_reroll', kind: 'boost', name: 'New challenges', price: 200, e: '🎲', desc: "Swap today's challenges for new ones", nw: 1 },
    { id: 'bo_xp2', kind: 'boost', name: 'Double XP', price: 500, e: '🚀', desc: '2x XP from games for 30 min', nw: 1 },
    { id: 'bo_shield', kind: 'boost', name: 'Streak shield', price: 600, e: '🛡️', desc: 'Saves your streak if you miss a day' },
    { id: 'bx_egg', kind: 'boost', name: 'Mystery egg', price: 700, e: '🥚', desc: 'Hatches into a pet after 3 games', nw: 1 },
    { id: 'bx_mega', kind: 'boost', name: 'Mega box', price: 1500, e: '💎', desc: 'A random rare item, never a repeat' },
    // themes
    { id: 'th_harvest', kind: 'theme', name: 'Harvest', price: 0, sw: ['#FEF9D6', '#F79A6B', '#545032'] },
    { id: 'th_ocean', kind: 'theme', name: 'Ocean', price: 500, sw: ['#EAF5F6', '#3E9AA8', '#1F4A55'] },
    { id: 'th_mint', kind: 'theme', name: 'Mint', price: 500, sw: ['#EEF7EC', '#5FAE73', '#24452D'] },
    { id: 'th_berry', kind: 'theme', name: 'Berry', price: 800, sw: ['#FCEFF3', '#D9577E', '#5A2338'] },
    { id: 'th_sky', kind: 'theme', name: 'Sky', price: 800, sw: ['#EEF4FC', '#4F86D9', '#1F3558'] },
    { id: 'th_lavender', kind: 'theme', name: 'Lavender', price: 1200, sw: ['#F2EFFA', '#8B72C9', '#352A55'] },
    { id: 'th_sunset', kind: 'theme', name: 'Sunset', price: 1500, sw: ['#FFF1EA', '#F06B5B', '#5A2B26'] },
    { id: 'th_cherry', kind: 'theme', name: 'Cherry blossom', price: 2500, sw: ['#FFF0F4', '#E86A92', '#6B2F46'] },
    { id: 'th_royal', kind: 'theme', name: 'Royal gold', price: 5000, sw: ['#FBF6E6', '#C99A2E', '#2E2A55'] },
    // avatars
    { id: 'av_smile', kind: 'avatar', name: 'Smiley', price: 0, e: '🙂' },
    { id: 'av_fox', kind: 'avatar', name: 'Fox', price: 100, e: '🦊', box: 1 },
    { id: 'av_monkey', kind: 'avatar', name: 'Monkey', price: 200, e: '🐵', box: 1, nw: 1 },
    { id: 'av_penguin', kind: 'avatar', name: 'Penguin', price: 250, e: '🐧', box: 1, nw: 1 },
    { id: 'av_koala', kind: 'avatar', name: 'Koala', price: 300, e: '🐨', box: 1, nw: 1 },
    { id: 'av_panda', kind: 'avatar', name: 'Panda', price: 100, e: '🐼', box: 1 },
    { id: 'av_frog', kind: 'avatar', name: 'Frog', price: 150, e: '🐸', box: 1 },
    { id: 'av_cat', kind: 'avatar', name: 'Cat', price: 150, e: '🐱', box: 1 },
    { id: 'av_dog', kind: 'avatar', name: 'Puppy', price: 150, e: '🐶', box: 1 },
    { id: 'av_bee', kind: 'avatar', name: 'Bee', price: 250, e: '🐝', box: 1 },
    { id: 'av_octo', kind: 'avatar', name: 'Octopus', price: 250, e: '🐙', box: 1 },
    { id: 'av_tiger', kind: 'avatar', name: 'Tiger', price: 400, e: '🐯', box: 1 },
    { id: 'av_owl', kind: 'avatar', name: 'Owl', price: 400, e: '🦉', box: 1 },
    { id: 'av_lion', kind: 'avatar', name: 'Lion', price: 500, e: '🦁', box: 1, nw: 1 },
    { id: 'av_ghost', kind: 'avatar', name: 'Ghost', price: 700, e: '👻', box: 1, nw: 1 },
    { id: 'av_robot', kind: 'avatar', name: 'Robot', price: 600, e: '🤖', box: 1 },
    { id: 'av_alien', kind: 'avatar', name: 'Alien', price: 800, e: '👽', box: 1 },
    { id: 'av_ninja', kind: 'avatar', name: 'Ninja', price: 1000, e: '🥷', box: 1, rare: 1 },
    { id: 'av_unicorn', kind: 'avatar', name: 'Unicorn', price: 1500, e: '🦄', box: 1, rare: 1 },
    { id: 'av_trex', kind: 'avatar', name: 'T-Rex', price: 1800, e: '🦖', box: 1, rare: 1, nw: 1 },
    { id: 'av_vampire', kind: 'avatar', name: 'Vampire', price: 2000, e: '🧛', rare: 1, nw: 1 },
    { id: 'av_wizard', kind: 'avatar', name: 'Wizard', price: 2500, e: '🧙', rare: 1 },
    { id: 'av_astro', kind: 'avatar', name: 'Astronaut', price: 3000, e: '🧑‍🚀', rare: 1, nw: 1 },
    { id: 'av_mermaid', kind: 'avatar', name: 'Mermaid', price: 3500, e: '🧜‍♀️', rare: 1, nw: 1 },
    { id: 'av_hero', kind: 'avatar', name: 'Superhero', price: 3500, e: '🦸', rare: 1, nw: 1 },
    { id: 'av_dragon', kind: 'avatar', name: 'Dragon', price: 4000, e: '🐉', rare: 1 },
    { id: 'av_crown', kind: 'avatar', name: 'King', price: 6000, e: '🤴', rare: 1 },
    { id: 'av_queen', kind: 'avatar', name: 'Queen', price: 6000, e: '👸', rare: 1 },
    // pets sit next to your avatar
    { id: 'pt_none', kind: 'pet', name: 'No pet', price: 0 },
    { id: 'pt_chick', kind: 'pet', name: 'Chick', price: 300, e: '🐣', box: 1, nw: 1 },
    { id: 'pt_turtle', kind: 'pet', name: 'Turtle', price: 400, e: '🐢', box: 1, nw: 1 },
    { id: 'pt_hamster', kind: 'pet', name: 'Hamster', price: 500, e: '🐹', box: 1, nw: 1 },
    { id: 'pt_bunny', kind: 'pet', name: 'Bunny', price: 600, e: '🐰', box: 1, nw: 1 },
    { id: 'pt_butterfly', kind: 'pet', name: 'Butterfly', price: 800, e: '🦋', box: 1, nw: 1 },
    { id: 'pt_parrot', kind: 'pet', name: 'Parrot', price: 1200, e: '🦜', box: 1, nw: 1 },
    { id: 'pt_kitten', kind: 'pet', name: 'Kitten', price: 0, e: '🐈', egg: 1, nw: 1 },
    { id: 'pt_seal', kind: 'pet', name: 'Seal', price: 0, e: '🦭', egg: 1, nw: 1 },
    { id: 'pt_dino', kind: 'pet', name: 'Little dino', price: 0, e: '🦕', egg: 1, rare: 1, nw: 1 },
    { id: 'pt_peacock', kind: 'pet', name: 'Peacock', price: 0, e: '🦚', egg: 1, rare: 1, nw: 1 },
    { id: 'pt_dragon', kind: 'pet', name: 'Baby dragon', price: 5000, e: '🐲', rare: 1, nw: 1 },
    // avatar frames
    { id: 'fr_none', kind: 'frame', name: 'Classic', price: 0 },
    { id: 'fr_sage', kind: 'frame', name: 'Leafy', price: 400, box: 1 },
    { id: 'fr_berry', kind: 'frame', name: 'Berry', price: 600, box: 1 },
    { id: 'fr_gold', kind: 'frame', name: 'Gold', price: 1500, box: 1, rare: 1 },
    { id: 'fr_rainbow', kind: 'frame', name: 'Rainbow', price: 3000, rare: 1 },
    { id: 'fr_fire', kind: 'frame', name: 'Fire', price: 4000, rare: 1 },
    { id: 'fr_diamond', kind: 'frame', name: 'Diamond', price: 7500, rare: 1 },
    // win effects: what rains down when you win in any game
    { id: 'fx_confetti', kind: 'fx', name: 'Confetti', price: 0, e: '🎊' },
    { id: 'fx_hearts', kind: 'fx', name: 'Hearts', price: 600, e: '💖', box: 1, nw: 1 },
    { id: 'fx_snow', kind: 'fx', name: 'Snowfall', price: 700, e: '❄️', box: 1, nw: 1 },
    { id: 'fx_stars', kind: 'fx', name: 'Shooting stars', price: 900, e: '🌟', box: 1, nw: 1 },
    { id: 'fx_flowers', kind: 'fx', name: 'Flower shower', price: 1000, e: '🌸', box: 1, nw: 1 },
    { id: 'fx_fruit', kind: 'fx', name: 'Fruit party', price: 1200, e: '🍓', box: 1, nw: 1 },
    { id: 'fx_pizza', kind: 'fx', name: 'Pizza party', price: 1500, e: '🍕', box: 1, nw: 1 },
    { id: 'fx_coins', kind: 'fx', name: 'Coin rain', price: 2500, e: '🪙', rare: 1, nw: 1 },
    { id: 'fx_fireworks', kind: 'fx', name: 'Fireworks', price: 4000, e: '🎆', rare: 1, nw: 1 },
    // profile banners
    { id: 'bn_none', kind: 'banner', name: 'Plain', price: 0 },
    { id: 'bn_sunrise', kind: 'banner', name: 'Sunrise', price: 500, box: 1, nw: 1 },
    { id: 'bn_meadow', kind: 'banner', name: 'Meadow', price: 500, box: 1, nw: 1 },
    { id: 'bn_ocean', kind: 'banner', name: 'Ocean waves', price: 800, box: 1, nw: 1 },
    { id: 'bn_candy', kind: 'banner', name: 'Candy', price: 800, box: 1, nw: 1 },
    { id: 'bn_night', kind: 'banner', name: 'Starry night', price: 2000, rare: 1, nw: 1 },
    { id: 'bn_gold', kind: 'banner', name: 'Gold', price: 3000, rare: 1, nw: 1 },
    { id: 'bn_galaxy', kind: 'banner', name: 'Galaxy', price: 5000, rare: 1, nw: 1 },
    // name colours
    { id: 'nc_olive', kind: 'ncolor', name: 'Classic', price: 0 },
    { id: 'nc_apricot', kind: 'ncolor', name: 'Apricot', price: 300, box: 1 },
    { id: 'nc_sage', kind: 'ncolor', name: 'Sage', price: 300, box: 1 },
    { id: 'nc_ocean', kind: 'ncolor', name: 'Ocean', price: 500, box: 1 },
    { id: 'nc_berry', kind: 'ncolor', name: 'Berry', price: 500, box: 1 },
    { id: 'nc_gold', kind: 'ncolor', name: 'Golden', price: 2000, rare: 1 },
    { id: 'nc_rainbow', kind: 'ncolor', name: 'Rainbow', price: 3500, rare: 1 },
    // titles
    { id: 'ti_none', kind: 'title', name: 'No title', price: 0, t: '' },
    { id: 'ti_rookie', kind: 'title', name: 'Rookie', price: 150, t: 'Rookie', box: 1 },
    { id: 'ti_puzzle', kind: 'title', name: 'Puzzle Pro', price: 400, t: 'Puzzle Pro', box: 1 },
    { id: 'ti_arcade', kind: 'title', name: 'Arcade Ace', price: 400, t: 'Arcade Ace', box: 1 },
    { id: 'ti_bee', kind: 'title', name: 'Bee Keeper', price: 500, t: 'Bee Keeper', box: 1 },
    { id: 'ti_night', kind: 'title', name: 'Night Guard', price: 500, t: 'Night Guard', box: 1 },
    { id: 'ti_golf', kind: 'title', name: 'Golf Star', price: 700, t: 'Golf Star', box: 1 },
    { id: 'ti_diver', kind: 'title', name: 'Deep Diver', price: 800, t: 'Deep Diver', box: 1 },
    { id: 'ti_frog', kind: 'title', name: 'Frog Hopper', price: 500, t: 'Frog Hopper', box: 1, nw: 1 },
    { id: 'ti_goal', kind: 'title', name: 'Goal Machine', price: 600, t: 'Goal Machine', box: 1, nw: 1 },
    { id: 'ti_hoops', kind: 'title', name: 'Hoop Star', price: 600, t: 'Hoop Star', box: 1, nw: 1 },
    { id: 'ti_pizza', kind: 'title', name: 'Pizza Boss', price: 700, t: 'Pizza Boss', box: 1, nw: 1 },
    { id: 'ti_mind', kind: 'title', name: 'Mind Reader', price: 1200, t: 'Mind Reader', rare: 1, nw: 1 },
    { id: 'ti_speed', kind: 'title', name: 'Speed Demon', price: 1000, t: 'Speed Demon', box: 1, rare: 1 },
    { id: 'ti_chess', kind: 'title', name: 'Chess Master', price: 2000, t: 'Chess Master', rare: 1 },
    { id: 'ti_champ', kind: 'title', name: 'Champion', price: 5000, t: 'Champion', rare: 1 },
    { id: 'ti_legend', kind: 'title', name: 'Legend', price: 15000, t: 'Legend', rare: 1 }
  ];

  function today() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dayNum(k) { var y = Math.floor(k / 10000), m = Math.floor(k / 100) % 100, d = k % 100; return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
  function load() {
    var p = null; try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    p = p || {};
    var def = { coins: 0, earned: 0, xp: 0, lvl: 1, streak: 0, best: 0, last: 0, claimed: 0, dayIdx: 0, played: 0, wins: 0,
      name: '', tried: {}, badges: {}, owned: { th_harvest: 1, av_smile: 1, fr_none: 1, nc_olive: 1, ti_none: 1, pt_none: 1, fx_confetti: 1, bn_none: 1 }, theme: 'th_harvest', avatar: 'av_smile', frame: 'fr_none', ncolor: 'nc_olive', title: 'ti_none', pet: 'pt_none', fx: 'fx_confetti', banner: 'bn_none', eggs: [], shield: 0, boostUntil: 0, xpUntil: 0, rerolls: 0, chDay: 0, ch: [], chDone: 0, pending: [] };
    for (var k in def) if (p[k] === undefined) p[k] = def[k];
    ['fr_none', 'nc_olive', 'ti_none', 'pt_none', 'fx_confetti', 'bn_none'].forEach(function (k) { p.owned[k] = 1; });
    if (!Array.isArray(p.eggs)) p.eggs = [];
    return p;
  }
  var P = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function need(l) { return 100 + (l - 1) * 60; }
  function addXP(n, out) {
    P.xp += n;
    while (P.xp >= need(P.lvl)) { P.xp -= need(P.lvl); P.lvl++; out.push({ t: 'lvl', v: P.lvl }); P.coins += 25; P.earned += 25; }
  }
  function addCoins(n) { P.coins += n; P.earned += n; }
  function badge(id, out) { if (P.badges[id]) return; P.badges[id] = today(); var b = BADGES.filter(function (x) { return x[0] === id; })[0]; if (b) out.push({ t: 'badge', v: b }); }
  function checkBadges(out) {
    var n = Object.keys(P.tried).length;
    if (P.played >= 1) badge('first', out); if (P.played >= 10) badge('g10', out); if (P.played >= 50) badge('g50', out); if (P.played >= 200) badge('g200', out);
    if (n >= 10) badge('v10', out); if (n >= Object.keys(GAMES).length) badge('vall', out);
    if (P.best >= 3) badge('s3', out); if (P.best >= 7) badge('s7', out); if (P.best >= 30) badge('s30', out);
    if (P.lvl >= 5) badge('l5', out); if (P.lvl >= 10) badge('l10', out); if (P.lvl >= 25) badge('l25', out);
    if (P.wins >= 10) badge('w10', out); if (P.chDone >= 10) badge('c10', out); if (P.earned >= 1000) badge('rich', out);
  }

  /* ---------- daily challenges ---------- */
  function rng(seed) { return function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; }
  function makeChallenges(seed) {
    var r = rng(seed || today()), list = [], used = {}, keys = Object.keys(GAMES), tk = Object.keys(TARGET);
    function pick(a) { var x; var k = 0; do { x = a[Math.floor(r() * a.length)]; k++; } while (used[x] && k < 30); used[x] = 1; return x; }
    var g1 = pick(tk); list.push({ id: 'sc', g: g1, n: TARGET[g1], p: 0, txt: 'Score ' + TARGET[g1] + ' in ' + GAMES[g1], c: 40, x: 40 });
    var g2 = pick(keys); var n2 = 2 + Math.floor(r() * 2); list.push({ id: 'pl', g: g2, n: n2, p: 0, txt: 'Play ' + n2 + ' rounds of ' + GAMES[g2], c: 25, x: 30 });
    if (r() < .5) { var g3 = pick(WINNABLE); list.push({ id: 'win', g: g3, n: 1, p: 0, txt: (['connect4.html', 'checkers.html', 'tictactoe.html', 'chess.html', 'airhockey.html', 'sumo.html', 'penalty.html', 'rps.html'].indexOf(g3) >= 0 ? 'Win a game of ' : 'Complete a round of ') + GAMES[g3], c: 35, x: 40 }); }
    else { var n3 = 3 + Math.floor(r() * 2); list.push({ id: 'var', g: '', n: n3, p: 0, seen: {}, txt: 'Play ' + n3 + ' different games', c: 30, x: 35 }); }
    return list;
  }
  function ensureDay() {
    var t = today();
    if (P.chDay !== t) { P.chDay = t; P.ch = makeChallenges(); save(); }
  }
  ensureDay();

  /* ---------- daily reward + streak ---------- */
  function rewardState() {
    var t = today(), dn = dayNum(t), ln = P.last ? dayNum(P.last) : -99;
    if (P.claimed === t) return { ready: false, day: P.dayIdx, streak: P.streak };
    var gap = dn - ln, missed = gap - 1, cont = gap === 1, use = 0;
    if (!cont && P.last && missed >= 1 && missed <= 3 && P.shield >= missed && P.streak > 0) { cont = true; use = missed; }
    return { ready: true, day: cont ? (P.dayIdx % 7) : 0, streak: cont ? P.streak + 1 : 1, shieldUsed: use };
  }
  function claimDaily() {
    var s = rewardState(); if (!s.ready) return null;
    var out = [], amt = DAILY[s.day];
    if (s.shieldUsed) P.shield -= s.shieldUsed;
    P.streak = s.streak; P.best = Math.max(P.best, P.streak); P.last = today(); P.claimed = today(); P.dayIdx = s.day + 1;
    addCoins(amt); addXP(15, out); checkBadges(out); save();
    return { coins: amt, day: s.day, streak: P.streak, shieldUsed: s.shieldUsed || 0, events: out };
  }

  /* ---------- finishing a game ---------- */
  var lastFin = 0;
  function finish(page, score, win) {
    var now = Date.now(); if (now - lastFin < 4000) return null; lastFin = now;
    ensureDay();
    var out = [], sc = Math.max(0, +score || 0);
    P.played++; P.tried[page] = (P.tried[page] || 0) + 1; if (win) P.wins++;
    var coins = 3 + Math.min(17, Math.floor(Math.log(1 + sc) / Math.log(2) * 1.6)) + (win ? 10 : 0);
    var xp = 12 + Math.min(40, Math.floor(Math.log(1 + sc) / Math.log(2) * 3.5)) + (win ? 20 : 0);
    if (Date.now() < (P.boostUntil || 0)) coins *= 2;
    if (Date.now() < (P.xpUntil || 0)) xp *= 2;
    addCoins(coins); addXP(xp, out);
    // mystery eggs hatch after 3 finished games
    if (P.eggs.length) { P.eggs = P.eggs.map(function (n) { return n + 1; }); while (P.eggs.length && P.eggs[0] >= 3) { P.eggs.shift(); var pet = hatch(); out.push({ t: 'hatch', v: pet }); badge('hatch', out); } }
    P.ch.forEach(function (c) {
      if (c.done) return;
      if (c.id === 'sc' && c.g === page) c.p = Math.max(c.p, Math.min(c.n, sc));
      if (c.id === 'pl' && c.g === page) c.p++;
      if (c.id === 'win' && c.g === page && win) c.p = 1;
      if (c.id === 'var') { c.seen = c.seen || {}; c.seen[page] = 1; c.p = Object.keys(c.seen).length; }
      if (c.p >= c.n) { c.p = c.n; c.done = 1; out.push({ t: 'ch', v: c }); }
    });
    if (page === 'fishing.html' && sc >= 500) badge('fish', out);
    if (page === 'chess.html' && win) badge('chess', out);
    if (page === 'penalty.html' && win) badge('goal', out);
    checkBadges(out); save();
    return { coins: coins, xp: xp, events: out };
  }
  function claimChallenge(i) {
    var c = P.ch[i]; if (!c || !c.done || c.claimed) return null;
    c.claimed = 1; P.chDone++; var out = []; addCoins(c.c); addXP(c.x, out); checkBadges(out); save();
    return { coins: c.c, xp: c.x, events: out };
  }
  function hatch() {
    var pool = SHOP.filter(function (x) { return x.kind === 'pet' && x.id !== 'pt_none' && !P.owned[x.id] && x.id !== 'pt_dragon'; });
    if (!pool.length) { addCoins(300); return null; }
    // egg-only pets come up more often; rare ones less often
    var w = pool.map(function (x) { return (x.egg ? 3 : 1) * (x.rare ? .5 : 1); }), sum = w.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * sum, k = 0;
    while (k < pool.length - 1 && (r -= w[k]) > 0) k++;
    P.owned[pool[k].id] = 1; return pool[k];
  }
  function reroll() {
    var nw = makeChallenges(today() * 7 + (++P.rerolls) * 7919);
    P.ch = P.ch.map(function (c, i) { return (c.done && !c.claimed) || c.claimed ? c : (nw[i] || c); });
  }
  function item(id) { return SHOP.filter(function (x) { return x.id === id; })[0]; }
  function buy(id) {
    var it = item(id); if (!it) return { r: 'none' };
    if (it.kind !== 'boost' && P.owned[id]) return { r: 'owned' };
    if (P.coins < it.price) return { r: 'poor' };
    if (id === 'bo_shield' && P.shield >= 3) return { r: 'max' };
    if (id === 'bx_egg' && P.eggs.length >= 3) return { r: 'max' };
    if (it.egg) return { r: 'egg' };
    var out = [], got = null;
    if (id === 'bx_lucky' || id === 'bx_mega') {
      var pool = SHOP.filter(function (x) { return !P.owned[x.id] && x.kind !== 'boost' && x.kind !== 'theme' && !x.egg && (id === 'bx_mega' ? x.rare : x.box); });
      if (!pool.length) return { r: 'empty' };
      // cheaper items come up more often in the lucky box
      var wts = pool.map(function (x) { return id === 'bx_mega' ? 1 : 1 / Math.sqrt(x.price || 100); }), sum = wts.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * sum, k = 0;
      while (k < pool.length - 1 && (r -= wts[k]) > 0) k++;
      got = pool[k]; P.owned[got.id] = 1;
    } else if (id === 'bo_x2') { P.boostUntil = Math.max(Date.now(), P.boostUntil || 0) + 30 * 60 * 1000; }
    else if (id === 'bo_xp2') { P.xpUntil = Math.max(Date.now(), P.xpUntil || 0) + 30 * 60 * 1000; }
    else if (id === 'bx_egg') { P.eggs.push(0); }
    else if (id === 'bo_reroll') { ensureDay(); reroll(); }
    else if (id === 'bo_shield') { P.shield = (P.shield || 0) + 1; }
    else P.owned[id] = 1;
    P.coins -= it.price; badge('shop', out); save();
    return { r: 'ok', got: got, events: out };
  }
  function setName(n) {
    n = String(n || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
    P.name = n; save(); return n;
  }
  function use(id) {
    var it = item(id); if (!it || !P.owned[id]) return;
    if (it.kind === 'theme') { P.theme = id; applyTheme(); }
    else if (it.kind === 'avatar') P.avatar = id;
    else if (it.kind === 'frame') P.frame = id;
    else if (it.kind === 'ncolor') P.ncolor = id;
    else if (it.kind === 'title') P.title = id;
    else if (it.kind === 'pet') P.pet = id;
    else if (it.kind === 'fx') P.fx = id;
    else if (it.kind === 'banner') P.banner = id;
    save();
  }
  function applyTheme() {
    var t = (P.theme || 'th_harvest').replace('th_', '');
    if (t === 'harvest') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  }
  applyTheme();

  /* ---------- reward toasts shown inside games ---------- */
  function toastBox() {
    var b = document.getElementById('apToasts'); if (b) return b;
    var st = document.createElement('style');
    st.textContent = '#apToasts{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483600;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;width:max-content;max-width:92vw}' +
      '#apToasts div{background:#545032;color:#FEF9D6;font:700 14px Poppins,system-ui,sans-serif;padding:9px 16px;border-radius:999px;box-shadow:0 8px 22px rgba(40,38,20,.3);animation:apT 3.2s ease forwards;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:92vw}' +
      '#apToasts div.g{background:#F2874F;color:#fff}' +
      '@keyframes apT{0%{opacity:0;transform:translateY(-12px) scale(.9)}8%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}';
    document.head.appendChild(st);
    b = document.createElement('div'); b.id = 'apToasts'; b.setAttribute('aria-live', 'polite'); document.body.appendChild(b); return b;
  }
  function toast(txt, gold, delay) {
    setTimeout(function () { var b = toastBox(), d = document.createElement('div'); if (gold) d.className = 'g'; d.textContent = txt; b.appendChild(d); setTimeout(function () { d.remove(); }, 3300); }, delay || 0);
  }
  function announce(res) {
    if (!res) return;
    toast('+' + res.coins + ' 🪙   +' + res.xp + ' XP', false, 0);
    var d = 500;
    res.events.forEach(function (e) {
      if (e.t === 'lvl') { toast('⬆️ Level ' + e.v + '!  +25 🪙', true, d); try { AP.sfx.win(); } catch (x) {} }
      if (e.t === 'ch') toast('✅ Challenge done: claim it on Home', true, d);
      if (e.t === 'badge') toast(e.v[1] + ' Badge: ' + e.v[2], true, d);
      if (e.t === 'hatch') { toast(e.v ? '🐣 Your egg hatched: ' + e.v.e + ' ' + e.v.name + '!' : '🐣 Your egg hatched: +300 🪙', true, d); try { AP.sfx.win(); } catch (x) {} }
      d += 600;
    });
  }

  /* ---------- watch each game's end screen ---------- */
  var page = (location.pathname.split('/').pop() || 'index.html');
  function num(t) { var m = String(t || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; }
  function readScore(ov) {
    var ids = ['fin', 'oScore', 'sc'];
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && /\d/.test(e.textContent)) return num(e.textContent); }
    var m = (ov.textContent || '').replace(/,/g, '').match(/Score\s+(\d+)/i); return m ? +m[1] : 0;
  }
  function readWin(ov) {
    if (page === 'memory.html' || page === 'watersort.html') return true;
    var t = ((document.getElementById('eT') || document.getElementById('oT') || document.getElementById('oTitle') || ov).textContent || '').toLowerCase();
    if (/robot wins|you lose|lost|game over|boom|wrong|out of|time'?s up|over\b|clang|closed|night fell|stings|not this time|draw|resign/.test(t)) return false;
    return /you win|you won|win!|wins!|cleared|complete|cracked|you got it|solved|hole in one|victory|🎉/.test(t);
  }
  function hook() {
    if (!GAMES[page]) return;
    ['end', 'over'].forEach(function (id) {
      var ov = document.getElementById(id); if (!ov) return;
      var was = false;
      function vis() { return ov.classList.contains('show') || (ov.style.display && ov.style.display !== 'none'); }
      new MutationObserver(function () {
        var v = vis();
        if (v && !was) {
          var t = (document.getElementById('eT') || document.getElementById('oT') || {}).textContent || '';
          if (/your stats|stats/i.test(t)) { was = v; return; }
          setTimeout(function () { announce(finish(page, readScore(ov), readWin(ov))); }, 250);
        }
        was = v;
      }).observe(ov, { attributes: true, attributeFilter: ['class', 'style'] });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();

  AP.prog = { get P() { return P; }, GAMES: GAMES, BADGES: BADGES, SHOP: SHOP, DAILY: DAILY, need: need, save: save, reload: function () { P = load(); applyTheme(); },
    rewardState: rewardState, claimDaily: claimDaily, claimChallenge: claimChallenge, finish: finish, buy: buy, use: use, setName: setName, item: item, ensureDay: ensureDay, toast: toast, announce: announce, applyTheme: applyTheme };
})();

'use strict';
/* SKYHOOK QA harness — drives the REAL game.js in Node with a stub DOM.
   Usage: node tools/qa.js [playtest|soak|all]
   Playtest: bot strategies x seeds. Soak: long attract, repeated runs,
   idle/ESC reset, corrupted leaderboard, save flow. No deps. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

function loadGame(seed, storage, query) {
  let clock = 1000000;
  const els = {};
  const ctxStub = new Proxy({}, { get: (t, k) => {
    if (k === 'createLinearGradient' || k === 'createRadialGradient')
      return () => ({ addColorStop() {} });
    if (typeof k === 'string') return t[k] !== undefined ? t[k] : () => {};
    return undefined;
  }, set: (t, k, v) => { t[k] = v; return true; } });
  function el(id) {
    if (!els[id]) els[id] = { id, textContent: '', innerHTML: '', value: '', style: {},
      classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
        contains(c) { return this._s.has(c); } },
      addEventListener() {}, getContext: () => ctxStub, blur() {}, focus() {} };
    return els[id];
  }
  const store = storage || {};
  const sandbox = {
    console, URLSearchParams, Math, JSON, performance: { now: () => clock },
    location: { search: query || (seed ? '?seed=' + seed : '') },
    navigator: { wakeLock: { request: () => { sandbox.__wake = (sandbox.__wake || 0) + 1;
      return Promise.resolve({}); } } },
    document: { getElementById: el, addEventListener() {}, hidden: false,
      body: el('__body'),
      documentElement: { requestFullscreen: () => { sandbox.__fs = (sandbox.__fs || 0) + 1;
        return Promise.resolve(); } } },
    matchMedia: () => ({ matches: false }),
    localStorage: { getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; } },
    addEventListener() {}, requestAnimationFrame() {},
    setTimeout: () => 0,
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(SRC + '\n;globalThis.__={S,step,draw,press,release,reset,toMenu,finish,hud,' +
    'world:()=>world,loadBoard,renderBoards,loadPB,runCode,shareText,clearBoothData,boardCSV,PRACTICE,KIOSK,EVENT};', sandbox);
  return { g: sandbox.__, els, store, sandbox, advance: ms => { clock += ms; } };
}

/* deterministic bot RNG */
const botRnd = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };

function runBot(seed, strategy) {
  const { g } = loadGame(seed);
  const S = g.S, rnd = botRnd(seed * 7919 + strategy.length);
  g.reset();
  const dt = 1 / 60;
  let phase = 0, decideT = 0, maxVx = 0, nan = false;
  const skill = { novice: { react: .3, skip: .25, pressVy: 140, relVy: -120, maxHold: 1.3 },
                  mid:    { react: .18, skip: .12, pressVy: 60,  relVy: -170, maxHold: 1.0 },
                  expert: { react: .05, skip: 0,   pressVy: 20,  relVy: -260, maxHold: .95 },
                  'expert-late': { react: .14, skip: .05, pressVy: 40, relVy: -200, maxHold: 1.05 } }[strategy];
  for (let i = 0; i < 76 * 60 && S.mode === 'play'; i++) {
    const t = i * dt;
    if (strategy === 'none') { /* never touch */ }
    else if (strategy === 'hold') { if (i === 0) g.press(); }
    else if (strategy.startsWith('tapspam')) { // exploit probe: rapid grapple/release
      const cyc = parseFloat(strategy.slice(7)) || .12;
      phase += dt; if (phase >= cyc) { phase = 0; S.holding ? g.release() : g.press(); } }
    else if (strategy.startsWith('rhythm')) { // rhythm<hold>/<gap>
      const [h, gap] = strategy.slice(6).split('/').map(Number);
      phase += dt;
      if (!S.holding && phase >= gap) { phase = 0; g.press(); }
      else if (S.holding && phase >= h) { phase = 0; g.release(); } }
    else if (strategy === 'random') { // seeded coin-flip input: chaos probe
      decideT -= dt;
      if (decideT <= 0) { decideT = .15; if (rnd() < .5) S.holding ? g.release() : g.press(); } }
    else if (skill) {
      decideT -= dt;
      if (decideT <= 0) { decideT = skill.react;
        if (rnd() >= skill.skip) {
          if (S.hook && (S.vy < skill.relVy || S.hookT > skill.maxHold ||
              S.x > S.hook.x + 90)) g.release();
          else if (!S.hook && !S.holding && S.vy > skill.pressVy) g.press();
        } }
      if (S.holding && !S.hook) g.release(); // whiffed grapple: let go, retry
    }
    g.step(dt);
    if (S.vx > maxVx) maxVx = S.vx;
    if (!isFinite(S.x + S.y + S.score + S.vx + S.vy)) { nan = true; break; }
  }
  return { score: Math.floor(S.score), rings: S.rings, stars: S.stars,
    storms: S.stormsHit, combo: S.bestCombo, dist: Math.round(S.x),
    maxVx: Math.round(maxVx), mode: S.mode, nan };
}

function playtest() {
  const seeds = [20261227, 1, 42, 777, 12345, 999, 31337, 2027];
  const strats = ['none', 'hold', 'tapspam0.08', 'tapspam0.12', 'tapspam0.2', 'rhythm0.9/0.5', 'rhythm0.7/0.35',
    'rhythm1.2/0.7', 'novice', 'mid', 'expert', 'expert-late', 'random'];
  console.log('strategy        n  score min/med/max      rings med  dist med  maxVx  storms med');
  let fail = 0;
  for (const st of strats) {
    const rs = seeds.map(s => runBot(s, st));
    const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    const sc = rs.map(r => r.score);
    console.log(st.padEnd(15), String(rs.length).padStart(2),
      `${Math.min(...sc)}/${med(sc)}/${Math.max(...sc)}`.padEnd(22),
      String(med(rs.map(r => r.rings))).padStart(5),
      String(med(rs.map(r => r.dist))).padStart(10),
      String(Math.max(...rs.map(r => r.maxVx))).padStart(6),
      String(med(rs.map(r => r.storms))).padStart(8));
    for (const r of rs) if (r.nan || r.mode !== 'end' || r.combo > 8 || r.score < 0 ||
      r.maxVx > 860 || r.dist >= 80000) { fail++; console.log('  !! bad run', st, r); }
  }
  console.log(fail ? `PLAYTEST FAIL (${fail})` : 'PLAYTEST OK — all runs finish clean');
  return fail;
}

function soak() {
  let fail = 0;
  const ok = (name, cond, extra = '') => { console.log((cond ? '  ok  ' : '  FAIL') + ' ' + name + extra);
    if (!cond) fail++; };

  // 1) attract screen soak: 2 simulated hours + periodic draw
  { const { g } = loadGame(0); const t0 = Date.now();
    for (let i = 0; i < 2 * 3600 * 30; i++) { g.step(1 / 30); if (i % 1800 === 0) g.draw(); }
    ok('menu attract 2h', g.S.mode === 'menu' && isFinite(g.S.x + g.S.y),
      ` (${((Date.now() - t0) / 1000).toFixed(1)}s wall)`); }

  // 2) repeated full runs back-to-back (booth queue), state clean each time
  { const { g } = loadGame(0); const t0 = Date.now(); let clean = true, bounded = true; const mx={p:0,f:0,t:0};
    for (let run = 0; run < 60; run++) {
      g.reset();
      if (g.S.score !== 0 || g.S.rings !== 0 || g.S.timeLeft !== 75 || g.S.hook) clean = false;
      let phase = 0;
      for (let i = 0; i < 76 * 60 && g.S.mode === 'play'; i++) {
        phase += 1 / 60;
        if (!g.S.holding && phase >= .4) { phase = 0; g.press(); }
        else if (g.S.holding && phase >= .85) { phase = 0; g.release(); }
        g.step(1 / 60);
        mx.p=Math.max(mx.p,g.S.parts.length);mx.f=Math.max(mx.f,g.S.floats.length);mx.t=Math.max(mx.t,g.S.trail.length);
        if (g.S.parts.length > 400 || g.S.floats.length > 60 || g.S.trail.length > 26) bounded = false;
      }
      if (g.S.mode !== 'end' || !isFinite(g.S.score)) clean = false;
      g.toMenu();
      if (g.S.trail.length || g.S.parts.length || g.S.floats.length) bounded = false;
    }
    ok('60 back-to-back runs, clean reset', clean, ` (${((Date.now() - t0) / 1000).toFixed(1)}s wall)`);
    ok('particles/floats/trail bounded + cleared on menu', bounded, ` max parts=${mx.p} floats=${mx.f} trail=${mx.t}`); }

  // 3) idle reset: end screen -> menu after 60s without input
  { const { g, advance } = loadGame(0); g.reset(); g.finish();
    advance(59000); g.step(1 / 60); const still = g.S.mode === 'end';
    advance(2000); g.step(1 / 60);
    ok('end idle 60s -> menu', still && g.S.mode === 'menu'); }

  // 4) corrupted / hostile leaderboard data must not crash rendering
  { const store = { 'skyhook-board-v1': '[{"name":"<img src=x>","score":"x"},42,null,{"score":5}]' };
    const { g } = loadGame(0, store);
    let threw = false; try { g.renderBoards(); } catch (e) { threw = true; }
    ok('corrupted leaderboard renders safely', !threw); }

  // 5) save flow: initials sanitized, double-save ignored, board sorted
  { const { g, els } = loadGame(0); g.reset(); g.S.score = 5000; g.finish();
    els.initials.value = 'a<b!'; els.saveForm.onsubmit({ preventDefault() {} });
    els.initials.value = 'ZZZ'; els.saveForm.onsubmit({ preventDefault() {} });
    const b = g.loadBoard();
    ok('save once, sanitized initials', b.length === 1 && b[0].name === 'AB' && b[0].score === 5000,
      ' ' + JSON.stringify(b)); }

  // 6) attract demo really grapples + threads rings; end screen hooks set
  { const { g, els } = loadGame(0); let hooked = 0, ringHits = 0;
    for (let i = 0; i < 90 * 60; i++) { g.step(1 / 60);
      if (g.S.hook) hooked++;
      ringHits = g.world().rings.filter(r => r.hit).length; }
    ok('attract demo grapples + threads rings', hooked > 600 && ringHits >= 1,
      ` hookedFrames=${hooked} ringsHit=${ringHits}`);
    g.reset(); g.S.score = 4100; g.S.rings = 5; g.S.stormsHit = 3; g.finish();
    ok('end screen next-rank + tip', /pts to STORM RIDER/.test(els.nextRank.textContent) &&
      els.tip.textContent.length > 10, ' ' + els.nextRank.textContent); }

  // 6b) personal best + share text + run code; corrupted PB must not crash
  { const { g, els, store } = loadGame(0);
    g.reset(); g.S.score = 4100; g.S.rings = 5; g.finish();
    const code1 = g.runCode(), pb1 = g.loadPB();
    const share = g.shareText();
    g.reset(); g.S.score = 2000; g.finish();
    ok('PB persists, lower run does not overwrite, share+code well-formed',
      pb1 === 4100 && g.loadPB() === 4100 && /^SKY-[0-9A-Z]{6}$/.test(code1) &&
      g.runCode() !== code1 && /4,100 pts/.test(share) && share.includes(code1) &&
      /Personal best/.test(els.pb.textContent), ' ' + share);
    store['skyhook-pb-v1'] = '{"score":"<script>"}';
    let threw = false; try { g.reset(); g.S.score = 10; g.finish(); } catch (e) { threw = true; }
    ok('corrupted PB renders safely', !threw && g.loadPB() === 10); }

  // 6c) combo decay bar tracks comboT (display only)
  { const { g, els } = loadGame(0); g.reset();
    g.S.combo = 4; g.S.comboT = 3; g.hud(true);
    const half = els.comboBar.style.width;
    g.S.combo = 1; g.hud(true);
    ok('combo bar half at 3s, empty at x1', half === '50%' && els.comboBar.style.width === '0%'); }

  // 6d) seed sweep: 40 courses, rhythm bot always finishes inside the world
  { let bad = 0;
    for (let s = 1; s <= 40; s++) { const r = runBot(s * 1013, 'rhythm0.7/0.35');
      if (r.nan || r.mode !== 'end' || r.maxVx > 860 || r.dist >= 80000) bad++; }
    ok('40-seed sweep clean', bad === 0, ` bad=${bad}`); }

  // 6e) press-through start: holding from the menu grapples at once
  { const { g } = loadGame(0);
    g.press();
    ok('menu press starts run AND first grapple', g.S.mode === 'play' && g.S.holding && !!g.S.hook,
      ` mode=${g.S.mode} holding=${g.S.holding} hook=${!!g.S.hook}`);
    g.release(); }

  // 6f) practice integrity: alternate-seed run cannot save to board or PB
  { const { g, els } = loadGame(42);
    g.reset(); g.S.score = 9999; g.finish();
    els.initials.value = 'HAX'; els.saveForm.onsubmit({ preventDefault() {} });
    ok('practice seed cannot pollute board/PB', g.PRACTICE && g.loadBoard().length === 0 &&
      g.loadPB() === 0 && /Practice/.test(els.nextRank.textContent),
      ' ' + els.nextRank.textContent); }

  // 6g) daily display board + staff clear
  { const now = Date.now(), yday = now - 86400000;
    const store = { 'skyhook-board-v1': JSON.stringify([
        { name: 'OLD', score: 9000, at: yday }, { name: 'NEW', score: 8000, at: now },
        { name: 'LEG', score: 7000 }]),
      'skyhook-pb-v1': '{"score":8000}' };
    const { g, els } = loadGame(0, store);
    g.renderBoards();
    const dailyOk = els.bigBoard.innerHTML.includes('NEW') &&
      els.bigBoard.innerHTML.includes('LEG') && !els.bigBoard.innerHTML.includes('OLD') &&
      els.menuBoard.innerHTML.includes('OLD'); // menu keeps all-time board
    g.clearBoothData();
    ok('daily board filters yesterday, staff clear wipes board+PB', dailyOk &&
      g.loadBoard().length === 0 && g.loadPB() === 0 && g.S.mode === 'menu'); }

  // 6h) kiosk mode + per-event board namespace isolation
  { const store = { 'skyhook-board-v1': JSON.stringify([{ name: 'ALL', score: 9000, at: Date.now() }]) };
    const { g, els, sandbox } = loadGame(0, store, '?kiosk=1&event=GDC Day1!');
    g.press(); g.release(); // first press arms fullscreen + wake lock
    const armed = sandbox.__fs === 1 && sandbox.__wake === 1 &&
      els.__body.classList.contains('kiosk');
    const isolated = g.KIOSK && g.EVENT === 'gdcday1' && g.loadBoard().length === 0;
    g.reset(); g.S.score = 5000; g.finish();
    els.initials.value = 'EVT'; els.saveForm.onsubmit({ preventDefault() {} });
    const wroteOwn = !!store['skyhook-board-v1:gdcday1'] &&
      JSON.parse(store['skyhook-board-v1'])[0].name === 'ALL'; // all-time board untouched
    ok('kiosk arms fullscreen+wake-lock, event board isolated', armed && isolated && wroteOwn,
      ` fs=${sandbox.__fs} wake=${sandbox.__wake} event=${g.EVENT}`); }

  // 6i) staff CSV export: header, rank order, ISO dates, legacy blank,
  //     hostile stored names cannot break fields or inject formulas
  { const now = Date.now();
    const store = { 'skyhook-board-v1': JSON.stringify([
        { name: '=cmd,"x', score: 9000, at: now }, { name: 'LEG', score: 7000 }]) };
    const { g } = loadGame(0, store);
    const lines = g.boardCSV().trimEnd().split('\n');
    const csvOk = lines[0] === 'rank,initials,score,saved_at' &&
      lines[1] === `1,CMD,9000,${new Date(now).toISOString()}` &&
      lines[2] === '2,LEG,7000,' && lines.length === 3;
    ok('staff CSV export sanitized + ranked', csvOk, ` ${lines[1]}`); }

  // 7) frame cost: step+draw at 60fps must stay well under 16.7ms
  { const { g } = loadGame(0); g.reset(); g.S.x = 20000;
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < 3600; i++) { g.step(1 / 60); g.draw(); }
    const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 3600;
    ok('step+draw frame cost (stub ctx)', ms < 8, ` ${ms.toFixed(3)}ms/frame`); }

  console.log(fail ? `SOAK FAIL (${fail})` : 'SOAK OK');
  return fail;
}

const mode = process.argv[2] || 'all';
if (mode === 'detail') { for (const st of ['mid','expert','rhythm0.7/0.35'])
  for (const seed of [20261227,1,42,777,12345,999,31337,2027])
    console.log(st, seed, JSON.stringify(runBot(seed, st))); process.exit(0); }
let fails = 0;
if (mode !== 'soak') fails += playtest();
if (mode !== 'playtest') fails += soak();
process.exit(fails ? 1 : 0);

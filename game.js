'use strict';
/* SKYHOOK — 75s one-button grapple booth game. Zero deps, zero assets, offline. */
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 1280, H = 720, TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEFAULT_SEED = 20261227;
const COURSE_SEED = +(params.get('seed') || DEFAULT_SEED);
const SHOT = params.get('shot'); // screenshot hooks must not write real PBs
/* board integrity: screenshot hooks and alternate-seed practice courses
   must never write to the booth leaderboard or the personal best —
   only the default course everyone in the queue plays counts */
const PRACTICE = !!SHOT || COURSE_SEED !== DEFAULT_SEED;
/* booth kiosk mode (?kiosk=1): fullscreen on first input, screen wake
   lock, no cursor — the machine runs unattended all event day.
   ?event=<name> namespaces board + PB per event (staff run the same
   URL + &display=1 on the second monitor so both read one board);
   the name is sanitized so it can never escape its storage key. */
const KIOSK = params.get('kiosk') === '1';
const EVENT = (params.get('event') || '').toLowerCase()
    .replace(/[^a-z0-9-]/g, '').slice(0, 24);
const KEY_SUFFIX = EVENT ? ':' + EVENT : '';
let seed = COURSE_SEED;
const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
/* accessibility: honour reduced-motion (no shake / speed lines) */
const REDUCED = typeof matchMedia !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- audio (synthesized) ---------- */
let AC = null, muted = false;
try {
    muted = localStorage.getItem('skyhook-muted') === '1'
} catch (e) {
}
const audio = () => {
    if (!AC) try {
        AC = new (window.AudioContext || window.webkitAudioContext)
    } catch (e) {
    }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC
};

function tone(f, d = .12, type = 'sine', g = .12, slide = 0) {
    if (muted) return;
    const a = audio();
    if (!a) return;
    const o = a.createOscillator(), v = a.createGain();
    o.type = type;
    o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), a.currentTime + d);
    v.gain.setValueAtTime(g, a.currentTime);
    v.gain.exponentialRampToValueAtTime(.001, a.currentTime + d);
    o.connect(v).connect(a.destination);
    o.start();
    o.stop(a.currentTime + d)
}

/* ---------- world generation (deterministic) ---------- */
const WORLD = 80000; // > max bot distance (~61k tap-spam probe) with margin
function genWorld() {
    seed = COURSE_SEED;
    const anchors = [], rings = [], stars = [], storms = [], islands = [];
    for (let x = 420; x < WORLD; x += 330 + rnd() * 260) anchors.push({x, y: 90 + rnd() * 150});
    for (let x = 900; x < WORLD; x += 950 + rnd() * 700) rings.push({
        x,
        y: 230 + rnd() * 300,
        r: 64,
        hit: false,
        passed: false
    });
    for (let i = 0; i < 800; i++) stars.push({
        x: 500 + rnd() * (WORLD - 1000),
        y: 150 + rnd() * 430,
        got: false,
        ph: rnd() * TAU
    });
    for (let x = 1800; x < WORLD; x += 1400 + rnd() * 900) storms.push({
        x,
        y: 200 + rnd() * 330,
        r: 52 + rnd() * 26,
        ph: rnd() * TAU,
        hit: false
    });
    for (let i = 0; i < 180; i++) islands.push({
        x: rnd() * WORLD,
        y: 430 + rnd() * 220,
        s: .6 + rnd() * 1.3,
        ph: rnd() * TAU
    });
    stars.sort((a, b) => a.x - b.x);
    islands.sort((a, b) => a.x - b.x); // all lists x-sorted for window scans
    return {anchors, rings, stars, storms, islands}
}

/* first index with x>=v (lists are x-sorted) — keeps step/draw O(visible) */
function firstAfter(arr, v) {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (arr[m].x < v) lo = m + 1; else hi = m
    }
    return lo
}

let world = genWorld();

/* ---------- state ---------- */
const S = {
    mode: 'menu', t: 0, timeLeft: 75, score: 0, combo: 1, bestCombo: 1, rings: 0, stars: 0, stormsHit: 0,
    x: 180, y: 360, vx: 340, vy: 0, hook: null, hookT: 0, cool: 0, comboT: 0, holding: false, hookedOnce: false,
    trail: [], parts: [], floats: [], shake: 0, lastInput: performance.now(), saved: false, lastTick: 99
};

function reset() {
    world = genWorld();
    Object.assign(S, {
        mode: 'play',
        t: 0,
        timeLeft: 75,
        score: 0,
        combo: 1,
        bestCombo: 1,
        rings: 0,
        stars: 0,
        stormsHit: 0,
        x: 180,
        y: 360,
        vx: 340,
        vy: 0,
        hook: null,
        hookT: 0,
        cool: 0,
        comboT: 0,
        holding: false,
        hookedOnce: false,
        trail: [],
        parts: [],
        floats: [],
        shake: 0,
        lastInput: performance.now(),
        saved: false,
        lastTick: 99
    });
    $('menu').classList.add('hidden');
    $('end').classList.add('hidden');
    $('hud').classList.remove('hidden');
    hud(true)
}

function toMenu() {
    S.mode = 'menu';
    S.x = 180;
    S.y = 360;
    S.vx = 340;
    S.vy = 0;
    S.hook = null;
    S.holding = false;
    S.trail = [];
    S.parts = [];
    S.floats = [];
    S.shake = 0;
    world = genWorld();
    $('end').classList.add('hidden');
    $('hud').classList.add('hidden');
    $('menu').classList.remove('hidden');
    renderBoards()
}

let hudCache = {};

function hud(force) {
    const sc = Math.floor(S.score), tm = Math.ceil(S.timeLeft);
    if (force || hudCache.sc !== sc) {
        $('score').textContent = sc.toLocaleString();
        hudCache.sc = sc
    }
    if (force || hudCache.tm !== tm) {
        $('time').textContent = tm;
        hudCache.tm = tm;
        $('timePill').classList[tm <= 10 ? 'add' : 'remove']('low')
    }
    if (force || hudCache.cb !== S.combo) {
        const c = $('combo');
        c.textContent = '×' + S.combo;
        if (!force && S.combo > hudCache.cb) {
            c.style.transform = 'scale(1.45)';
            setTimeout(() => c.style.transform = '', 130)
        }
        hudCache.cb = S.combo
    }
    /* combo decay bar (display only — bots and balance never read it) */
    const bw = S.combo > 1 ? Math.round(clamp(S.comboT / 6, 0, 1) * 100) : 0;
    if (force || hudCache.bw !== bw) {
        $('comboBar').style.width = bw + '%';
        hudCache.bw = bw
    }
}

function float(x, y, txt, col) {
    S.floats.push({x, y, txt, col, life: 1})
}

function burst(x, y, col, n = 16) {
    for (let i = 0; i < n; i++) {
        const a = rnd() * TAU, s = 60 + rnd() * 260;
        S.parts.push({
            x,
            y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s - 60,
            life: .7 + rnd() * .5,
            col,
            r: 2 + rnd() * 4
        })
    }
    if (S.parts.length > 320) S.parts.splice(0, S.parts.length - 320)
} // hard cap: booth hardware stays smooth

/* ---------- input: one button ---------- */

/* nearest grappleable anchor: ahead, not far below — same rule the
   highlight in draw() uses, so what glows is what you grab */
function findAnchor() {
    let best = null, bd = 1e9;
    for (let i = firstAfter(world.anchors, S.x - 60); i < world.anchors.length; i++) {
        const a = world.anchors[i];
        const dx = a.x - S.x;
        if (dx >= 560) break;
        const dy = a.y - S.y;
        if (dy < 40) {
            const d = dx * dx + dy * dy;
            if (d < bd) {
                bd = d;
                best = a
            }
        }
    }
    return best
}

/* kiosk: keep the booth screen awake and fullscreen. Fullscreen needs
   a user gesture, so it arms on the first press; every call is
   best-effort — a browser without wake lock/fullscreen still plays. */
let kioskArmed = false;
function armKiosk() {
    if (!KIOSK || kioskArmed) return;
    kioskArmed = true;
    try {
        if (document.documentElement && document.documentElement.requestFullscreen &&
            !document.fullscreenElement) {
            const p = document.documentElement.requestFullscreen();
            if (p && p.catch) p.catch(() => {
            })
        }
    } catch (e) {
    }
    keepAwake()
}

function keepAwake() {
    if (!KIOSK) return;
    try {
        if (typeof navigator !== 'undefined' && navigator.wakeLock)
            navigator.wakeLock.request('screen').catch(() => {
            })
    } catch (e) {
    }
}

function press() {
    S.lastInput = performance.now();
    armKiosk();
    audio();
    if (S.mode === 'menu') reset(); // fall through: the starting press
    // is also the first grapple — holding from the menu must swing at
    // once, not demand a release + second press in the first seconds
    if (S.mode !== 'play' || S.holding) return;
    S.holding = true;
    if (S.cool > 0) return; // re-grapple cooldown: tap-spam must not farm boosts
    const best = findAnchor();
    if (best) {
        S.hook = {x: best.x, y: best.y, len: Math.hypot(best.x - S.x, best.y - S.y)};
        S.hookT = 0;
        S.hookedOnce = true;
        tone(880, .08, 'square', .06, 500)
    }
}

function release() {
    S.lastInput = performance.now();
    S.holding = false;
    if (S.mode === 'play' && S.hook) {
        S.hook = null;
        S.cool = .25;
        /* boost scales with real swing time — instant tap-release earns ~nothing */
        const k = clamp((S.hookT - .18) / .5, 0, 1);
        S.vx = Math.min(820, S.vx * (1 + .12 * k));
        S.vy -= 60 * k;
        tone(520, .14, 'sine', .1, 700)
    }
}

/* one button, many devices: Space / ArrowUp / W / mouse / touch / gamepad.
   Typing initials must never trigger the game (W is a valid initial). */
const HOLD_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const typing = e => e.target && e.target.tagName === 'INPUT';
addEventListener('keydown', e => {
    if (typing(e)) return;
    if (HOLD_KEYS.includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) press()
    }
    if (e.code === 'Enter' && S.mode === 'menu') reset();
    if (e.code === 'Enter' && S.mode === 'end') toMenu(); // next player, no mouse hunt
    if (e.code === 'Escape') toMenu();
    /* booth staff: wipe board + PB between event days (deliberate chord,
       a player mashing one button can never trigger it) */
    if (e.code === 'Backspace' && e.ctrlKey && e.shiftKey) {
        e.preventDefault();
        clearBoothData()
    }
    /* booth staff: export the board as CSV before wiping it — prize
       announcement + backup if the booth browser profile is cleared */
    if (e.code === 'KeyE' && e.ctrlKey && e.shiftKey) {
        e.preventDefault();
        exportBoard()
    }
    if (e.code === 'KeyM') {
        muted = !muted;
        try {
            localStorage.setItem('skyhook-muted', muted ? '1' : '0')
        } catch (err) {
        }
        if (!muted) tone(880, .1, 'triangle', .12)
    }
}); // booth staff mute, persisted
addEventListener('keyup', e => {
    if (!typing(e) && HOLD_KEYS.includes(e.code)) release()
});
/* gamepad: any face button is the one button (booth controllers) */
let padHeld = false;
function pollPad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let held = false;
    for (const p of navigator.getGamepads())
        if (p && p.buttons.slice(0, 4).some(b => b.pressed)) held = true;
    if (held && !padHeld) {
        if (S.mode === 'end') toMenu(); else press()
    }
    if (!held && padHeld) release();
    padHeld = held
}
cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    press()
});
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
addEventListener('blur', release);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) release(); else keepAwake() // wake locks drop when hidden
});
$('start').onclick = e => {
    e.currentTarget.blur();
    audio();
    reset()
};
$('again').onclick = e => {
    e.currentTarget.blur();
    toMenu()
};

/* ---------- leaderboard (local, offline) ---------- */
const KEY = 'skyhook-board-v1' + KEY_SUFFIX;
/* sanitize on load: corrupted/foreign storage must never crash boot or
   inject markup into the board (QA soak caught a boot-killing crash) */
const loadBoard = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY));
        if (!Array.isArray(raw)) return [];
        return raw.filter(r => r && isFinite(r.score)).map(r => ({
            name: String(r.name || 'YOU').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'YOU',
            score: Math.max(0, Math.floor(r.score)),
            at: isFinite(r.at) && r.at > 0 ? r.at : 0 // 0 = legacy undated entry
        })).sort((a, b) => b.score - a.score).slice(0, 25);
    } catch (e) {
        return []
    }
};

function boardHTML(rows, title) {
    if (!rows.length) return `<div class="board"><h3>${title}</h3><p>No runs yet — be the first name on the board.</p></div>`;
    return `<div class="board"><h3>${title}</h3><table>${rows.slice(0, 10).map((r, i) =>
        `<tr><td>${i + 1}.</td><td>${r.name}</td><td>${r.score.toLocaleString()}</td></tr>`).join('')}</table></div>`
}

function renderBoards() {
    const b = loadBoard();
    $('menuBoard').innerHTML = boardHTML(b.slice(0, 5), '🏆 BOOTH LEADERBOARD — TOP 5');
    $('endBoard').innerHTML = boardHTML(b, '🏆 BOOTH LEADERBOARD');
    /* second-monitor board is the daily board its title claims: only
       runs saved today (local date) — a fresh race every event day,
       while menu/end keep the all-time board. Legacy undated entries
       (saved before timestamps were kept) still show. */
    const today = new Date().toDateString();
    const daily = b.filter(r => !r.at || new Date(r.at).toDateString() === today);
    $('bigBoard').innerHTML = boardHTML(daily, 'TODAY AT THE BOOTH')
}

$('saveForm').onsubmit = e => {
    e.preventDefault();
    if (S.saved) return;
    S.saved = true;
    if (PRACTICE) { // screenshot hook / alternate seed: never pollute the board
        $('nextRank').textContent = 'Practice run (alternate course) — not saved to the booth board.';
        $('again').focus();
        return
    }
    const name = ($('initials').value || 'YOU').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'YOU';
    const b = loadBoard();
    b.push({name, score: Math.floor(S.score), at: Date.now()});
    b.sort((a, c) => c.score - a.score);
    try {
        localStorage.setItem(KEY, JSON.stringify(b.slice(0, 25)))
    } catch (e) {/* private mode: board is session-only */
    }
    renderBoards();
    const pos = b.filter(r => r.score > Math.floor(S.score)).length + 1;
    $('nextRank').textContent = pos <= 10
        ? `🏆 Saved — #${pos} on the booth board. Next player, beat that!`
        : 'Saved. The board still needs a bigger run!';
    tone(660, .15, 'triangle', .14);
    setTimeout(() => tone(990, .2, 'triangle', .14), 120);
    $('again').focus()
};
addEventListener('storage', renderBoards);

/* ---------- personal best + shareable result (display/storage only) ---------- */
const PB_KEY = 'skyhook-pb-v1' + KEY_SUFFIX;
const loadPB = () => {
    try {
        const v = JSON.parse(localStorage.getItem(PB_KEY));
        return v && isFinite(v.score) ? Math.max(0, Math.floor(v.score)) : 0
    } catch (e) {
        return 0
    }
};
/* staff CSV export of the current (per-event) board: rank, initials,
   score, saved-at. Names/scores come from loadBoard(), already sanitized
   to [A-Z0-9]/integers, so no field can break the CSV or inject a
   spreadsheet formula. Legacy undated entries export an empty date. */
function boardCSV() {
    const rows = loadBoard().map((r, i) =>
        `${i + 1},${r.name},${r.score},${r.at ? new Date(r.at).toISOString() : ''}`);
    return ['rank,initials,score,saved_at', ...rows].join('\n') + '\n'
}

function exportBoard() {
    try {
        const day = new Date().toISOString().slice(0, 10);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([boardCSV()], {type: 'text/csv'}));
        a.download = `skyhook-board${EVENT ? '-' + EVENT : ''}-${day}.csv`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    } catch (e) {/* no download support: board stays on screen, nothing lost */
    }
}

/* booth staff reset between event days: board + PB wiped, mute kept */
function clearBoothData() {
    try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(PB_KEY)
    } catch (e) {/* private mode: nothing persisted to clear */
    }
    renderBoards();
    toMenu()
}

/* deterministic checksum of the run + course seed: booth staff can tell a
   photographed result card from an edited one (offline, no server claim) */
function runCode() {
    const s = [COURSE_SEED, Math.floor(S.score), S.rings, S.stars, S.bestCombo, S.stormsHit].join('|');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return 'SKY-' + (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(-6)
}

function shareText() {
    const rank = $('rank').textContent.replace(/^[^A-Z]+/, '');
    return `SKYHOOK — ${Math.floor(S.score).toLocaleString()} pts · ${rank} · ${S.rings} rings · ` +
        `best combo ×${S.bestCombo} · run code ${runCode()}. Beat that: https://jamesmad07.github.io/skyhook/`
}

$('share').onclick = e => {
    const btn = e.currentTarget;
    btn.blur();
    const done = ok => {
        btn.textContent = ok ? '✓ COPIED!' : 'COPY FAILED';
        setTimeout(() => btn.textContent = '⧉  COPY RESULT', 1600)
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(shareText()).then(() => done(true), () => done(false));
    else done(false)
};

/* ---------- simulation ---------- */
function updateFx(dt) {
    for (const p of S.parts) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 500 * dt;
        p.life -= dt
    }
    S.parts = S.parts.filter(p => p.life > 0);
    for (const f of S.floats) {
        f.y -= 46 * dt;
        f.life -= dt * .8
    }
    S.floats = S.floats.filter(f => f.life > 0);
    S.shake = Math.max(0, S.shake - 40 * dt)
}

function step(dt) {
    S.t += dt;
    if (S.mode === 'menu') {
        /* attract demo: the game plays itself behind the title with the
           same grapple physics, so the queue learns hold/release by
           watching. No score, no timer; world resets on start. */
        S.cool = Math.max(0, S.cool - dt);
        S.vy += 980 * dt;
        S.vx = lerp(S.vx, 430, dt * .25);
        if (!S.hook && S.cool <= 0 && S.vy > 60) {
            const a = findAnchor();
            if (a) {
                S.hook = {x: a.x, y: a.y, len: Math.hypot(a.x - S.x, a.y - S.y)};
                S.hookT = 0
            }
        }
        if (S.hook) {
            S.hookT += dt;
            if (S.vy < -180 || S.hookT > 1.05 || S.x > S.hook.x + 90) {
                S.hook = null;
                S.cool = .3;
                S.vx = Math.min(820, S.vx * 1.1);
                S.vy -= 55
            }
        }
        if (S.hook) {
            const dx = S.x - S.hook.x, dy = S.y - S.hook.y, d = Math.hypot(dx, dy) || 1;
            if (d > S.hook.len) {
                S.x = S.hook.x + dx / d * S.hook.len;
                S.y = S.hook.y + dy / d * S.hook.len;
                const vr = (S.vx * dx + S.vy * dy) / d;
                if (vr > 0) {
                    S.vx -= vr * dx / d;
                    S.vy -= vr * dy / d
                }
            }
            S.vx += 420 * Math.min(1, S.hookT * 2.5) * dt
        }
        S.vx = Math.min(860, S.vx);
        S.x += S.vx * dt;
        S.y += S.vy * dt;
        if (S.y > H - 96) {
            S.y = H - 96;
            S.vy = -Math.abs(S.vy) * .45
        }
        if (S.y < 56) {
            S.y = 56;
            S.vy = Math.abs(S.vy) * .4
        }
        for (let i = firstAfter(world.rings, S.x - 90); i < world.rings.length; i++) {
            const r = world.rings[i];
            if (r.x > S.x + 90) break;
            if (!r.hit && Math.abs(r.x - S.x) < 26 + Math.abs(S.vx * dt) &&
                Math.abs(r.y - S.y) < r.r) {
                r.hit = true;
                burst(r.x, r.y, '#ffd23f', 26)
            }
        }
        S.trail.push({x: S.x, y: S.y});
        if (S.trail.length > 26) S.trail.shift();
        updateFx(dt);
        if (S.x > 9000) {
            S.x = 180;
            S.y = 360;
            S.vx = 430;
            S.vy = 0;
            S.hook = null;
            S.trail = [];
            world = genWorld()
        }
        return
    }
    if (S.mode === 'end') {
        updateFx(dt);
        if (S.trail.length) S.trail.shift();
        if (performance.now() - S.lastInput > 60000) toMenu();
        return
    }
    if (S.mode !== 'play') return;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) {
        S.timeLeft = 0;
        finish();
        return
    }
    S.cool = Math.max(0, S.cool - dt);
    S.vy += 980 * dt;
    S.vx = lerp(S.vx, 360, dt * .25);
    if (S.hook) {
        S.hookT += dt;
        if (S.hookT > 1.6) {
            S.hook = null;
            S.vx = Math.min(820, S.vx * 1.08);
            S.vy -= 40;
            float(S.x, S.y - 54, 'RELEASE!', '#8fdcff');
            tone(520, .14, 'sine', .1, 700)
        }
    }
    if (S.hook) {
        const dx = S.x - S.hook.x, dy = S.y - S.hook.y, d = Math.hypot(dx, dy) || 1;
        if (d > S.hook.len) {
            S.x = S.hook.x + dx / d * S.hook.len;
            S.y = S.hook.y + dy / d * S.hook.len;
            const vr = (S.vx * dx + S.vy * dy) / d;
            if (vr > 0) {
                S.vx -= vr * dx / d;
                S.vy -= vr * dy / d
            }
        }
        S.vx += 420 * Math.min(1, S.hookT * 2.5) * dt
    } // pump ramps up: real swings, not taps
    S.vx = Math.min(860, S.vx);
    const prevX = S.x;
    S.x += S.vx * dt;
    S.y += S.vy * dt;
    if (S.y > H - 96) {
        S.y = H - 96;
        S.vy = -Math.abs(S.vy) * .45;
        S.combo = 1;
        burst(S.x, S.y, '#8fdcff', 10);
        tone(160, .15, 'sawtooth', .07, -60)
    }
    if (S.y < 56) {
        S.y = 56;
        S.vy = Math.abs(S.vy) * .4
    }
    S.score += S.vx * dt * .05; // distance pays for speed only; combo pays via rings/stars
    if (S.combo > 1) {
        S.comboT -= dt;
        if (S.comboT <= 0) {
            S.combo--;
            S.comboT = 6;
            float(S.x, S.y - 64, 'COMBO ×' + S.combo, '#8fdcff')
        }
    } // combo must be fed with rings
    /* window scans only: entities are x-sorted, check what is near the player */
    for (let i = firstAfter(world.rings, S.x - 90); i < world.rings.length; i++) {
        const r = world.rings[i];
        if (r.x > S.x + 90) break;
        if (r.hit) continue;
        if (Math.abs(r.x - S.x) < 26 + Math.abs(S.vx * dt) && Math.abs(r.y - S.y) < r.r) {
            r.hit = true;
            S.rings++;
            S.combo = Math.min(8, S.combo + 1);
            S.comboT = 6;
            S.bestCombo = Math.max(S.bestCombo, S.combo);
            const pts = 300 + 75 * (S.combo - 1);
            S.score += pts; // combo feeds score, never snowballs it
            float(r.x, r.y - r.r - 14, 'RING +' + pts, '#ffd23f');
            if (S.combo === 4) float(r.x, r.y + r.r + 34, 'COMBO ×4 — ON FIRE!', '#ffb703');
            if (S.combo === 8) float(r.x, r.y + r.r + 34, 'MAX COMBO ×8!', '#ffb703');
            burst(r.x, r.y, '#ffd23f', 26);
            tone(880 + S.combo * 90, .18, 'triangle', .16, 500) // pitch ladder sells the combo
        } else if (!r.passed && prevX < r.x && S.x >= r.x) {
            r.passed = true;
            if (Math.abs(r.y - S.y) < r.r + 52) float(r.x, r.y - r.r - 14, 'SO CLOSE!', '#cfefff')
        }
    }
    for (let i = firstAfter(world.stars, S.x - 60); i < world.stars.length; i++) {
        const s = world.stars[i];
        if (s.x > S.x + 60) break;
        if (!s.got && Math.hypot(s.x - S.x, s.y - S.y) < 44) {
            s.got = true;
            S.stars++;
            const pts = 10 + 5 * S.combo;
            S.score += pts;
            float(s.x, s.y - 24, '+' + pts, '#fff3b0');
            burst(s.x, s.y, '#ffe45e', 10);
            tone(1318, .1, 'sine', .09, 300)
        }
    }
    for (let i = firstAfter(world.storms, S.x - 110); i < world.storms.length; i++) {
        const st = world.storms[i];
        if (st.x > S.x + 110) break;
        if (!st.hit && Math.hypot(st.x - S.x, st.y - S.y) < st.r * .82) {
            st.hit = true;
            S.stormsHit++;
            S.combo = 1;
            S.score = Math.max(0, S.score - 300);
            S.vx *= .55;
            S.vy = 260;
            S.shake = 14;
            float(st.x, st.y - 70, 'STORM −300', '#ff8fa3');
            burst(st.x, st.y, '#b8c6ff', 22);
            tone(110, .3, 'sawtooth', .14, -50)
        }
    }
    S.trail.push({x: S.x, y: S.y});
    if (S.trail.length > 26) S.trail.shift();
    /* final-seconds drama: audible ticks, no scoring change */
    const tick = Math.ceil(S.timeLeft);
    if (tick <= 5 && tick < S.lastTick) tone(1180, .09, 'square', .07);
    S.lastTick = tick;
    updateFx(dt);
    hud();
    if (performance.now() - S.lastInput > 90000) toMenu()
} // booth idle reset
function finish() {
    S.mode = 'end';
    S.lastInput = performance.now();
    S.holding = false;
    S.hook = null;
    $('hud').classList.add('hidden');
    $('end').classList.remove('hidden');
    const sc = Math.floor(S.score);
    const RANKS = [[8000, '☁ SKY LEGEND'], [5200, '⚡ STORM RIDER'], [3200, '🪝 SKY RUNNER'],
        [1800, '🌤 CLOUD HOPPER'], [0, '🎈 FIRST FLIGHT']];
    const ri = RANKS.findIndex(r => sc >= r[0]);
    $('rank').textContent = RANKS[ri][1];
    $('finalScore').textContent = sc.toLocaleString();
    $('stats').innerHTML = `${S.rings} rings · ${S.stars} stars · best combo ×${S.bestCombo} · ${S.stormsHit} storm${S.stormsHit === 1 ? '' : 's'} clipped`;
    /* replay hooks a spectator can read: next-rank gap + board position */
    const board = loadBoard();
    const pos = board.filter(r => r.score > sc).length + 1;
    const gap = ri > 0 ? `${(RANKS[ri - 1][0] - sc).toLocaleString()} pts to ${RANKS[ri - 1][1].replace(/^[^A-Z]+/, '')}`
        : 'Top rank — defend the board!';
    const place = PRACTICE ? 'Practice course — board scores count on the default sky.'
        : pos <= 10 ? `That is #${pos} on the booth board — save it!`
            : `${(board[9].score - sc + 1).toLocaleString()} pts short of the board.`;
    $('nextRank').textContent = `${gap} · ${place}`;
    /* one coaching tip from this run's own stats */
    $('tip').textContent = '💡 ' + (S.stormsHit >= 3
        ? 'Storm clouds cost 300 and your combo — release earlier to arc over them.'
        : S.rings <= 2 ? 'Aim your release to fly through gold rings — combo is where the points are.'
            : S.bestCombo <= 2 ? 'Thread rings back-to-back: a ×8 combo pays 825 a ring.'
                : S.stars < 10 ? 'Stars pay 10 + 5×combo — grab them while your combo is high.'
                    : 'Legend pace: keep the combo fed — it decays after 6 s without a ring.');
    /* personal best on this machine + run code; practice runs never persist */
    const pb = loadPB(), isPB = sc > pb && !PRACTICE;
    if (isPB) try {
        localStorage.setItem(PB_KEY, JSON.stringify({score: sc, at: Date.now()}))
    } catch (e) {/* private mode: PB is session-only */
    }
    $('pb').textContent = (isPB ? '★ NEW PERSONAL BEST! ' :
        pb ? `Personal best on this machine: ${pb.toLocaleString()} · ` : '') + 'Run code ' + runCode();
    $('initials').value = '';
    renderBoards();
    tone(784, .2, 'triangle', .15);
    setTimeout(() => tone(1175, .3, 'triangle', .15), 160);
    if (matchMedia('(pointer:fine)').matches) $('initials').focus()
} // keyboard booth: type initials at once; touch: no keyboard pop-up

/* ---------- drawing ---------- */
function cloud(x, y, s, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(x, y, 64 * s, 26 * s, 0, 0, TAU);
    ctx.ellipse(x - 42 * s, y + 8 * s, 42 * s, 20 * s, 0, 0, TAU);
    ctx.ellipse(x + 46 * s, y + 8 * s, 46 * s, 21 * s, 0, 0, TAU);
    ctx.ellipse(x + 2 * s, y - 16 * s, 42 * s, 24 * s, 0, 0, TAU);
    ctx.fill()
}

function island(x, y, s) {
    ctx.fillStyle = '#123f7b';
    ctx.beginPath();
    ctx.moveTo(x - 90 * s, y);
    ctx.lineTo(x + 90 * s, y);
    ctx.lineTo(x + 26 * s, y + 64 * s);
    ctx.lineTo(x - 30 * s, y + 64 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1fae7a';
    ctx.beginPath();
    ctx.ellipse(x, y, 92 * s, 17 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0b6e4f';
    for (let i = -2; i < 3; i++) {
        const tx = x + i * 34 * s;
        ctx.beginPath();
        ctx.moveTo(tx, y - 6 * s);
        ctx.lineTo(tx + 11 * s, y - 44 * s);
        ctx.lineTo(tx + 22 * s, y - 6 * s);
        ctx.fill()
    }
}

function draw() {
    const cam = S.x - 360 + (S.shake && !REDUCED ? (rnd() - .5) * S.shake : 0),
        camY = clamp((S.y - 360) * .22, -50, 60);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#071b4d');
    g.addColorStop(.45, '#0b4fa8');
    g.addColorStop(.78, '#2e9be6');
    g.addColorStop(1, '#9be3ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // sun + rays
    const sg = ctx.createRadialGradient(1090, 120, 10, 1090, 120, 240);
    sg.addColorStop(0, '#fff7c2ee');
    sg.addColorStop(.25, '#ffd23f88');
    sg.addColorStop(1, '#ffd23f00');
    ctx.fillStyle = sg;
    ctx.fillRect(800, -140, 620, 560);
    ctx.fillStyle = '#ffe45e';
    ctx.beginPath();
    ctx.arc(1090, 120, 52, 0, TAU);
    ctx.fill();
    // parallax clouds + islands
    for (let i = 0; i < 16; i++) {
        const x = ((i * 347 - cam * .18) % 1500 + 1500) % 1500 - 110, y = 60 + (i * 83) % 330;
        cloud(x, y, .7 + (i % 4) * .22, '#ffffff2e')
    }
    for (let i = firstAfter(world.islands, (cam - 260) / .55); i < world.islands.length; i++) {
        const isl = world.islands[i];
        const x = isl.x - cam * .55;
        if (x > W + 260) break;
        island(x, isl.y - camY * .5 + Math.sin(S.t + isl.ph) * 5, isl.s)
    }
    for (let i = 0; i < 10; i++) {
        const x = ((i * 521 - cam * .42) % 1500 + 1500) % 1500 - 110;
        cloud(x, 470 + (i * 61) % 170, 1 + (i % 3) * .35, '#ffffff55')
    }
    // anchors (the one a press would grab pulses — teaches the game silently)
    const target = (S.mode === 'play' && !S.hook && S.cool <= 0) ? findAnchor() : null;
    for (let i = firstAfter(world.anchors, cam - 80); i < world.anchors.length; i++) {
        const a = world.anchors[i];
        const x = a.x - cam, y = a.y - camY;
        if (x > W + 80) break;
        cloud(x, y - 16, .55, '#ffffff');
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, y + 16, 13, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y + 16, 4, 0, TAU);
        ctx.fill();
        if (a === target) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#ffd23f';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(x, y + 16, 20 + Math.sin(S.t * 7) * 4, 0, TAU);
            ctx.stroke();
            ctx.shadowBlur = 0
        }
    }
    // rings
    for (let i = firstAfter(world.rings, cam - 120); i < world.rings.length; i++) {
        const r = world.rings[i];
        const x = r.x - cam, y = r.y - camY;
        if (x > W + 120) break;
        ctx.strokeStyle = r.hit ? '#ffffff44' : '#ffd23f';
        ctx.lineWidth = r.hit ? 5 : 11;
        ctx.shadowColor = '#ffb703';
        ctx.shadowBlur = r.hit ? 0 : 24;
        ctx.beginPath();
        ctx.arc(x, y, r.r + Math.sin(S.t * 3 + r.x) * 3, 0, TAU);
        ctx.stroke();
        ctx.shadowBlur = 0;
        if (!r.hit) {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px Verdana';
            ctx.textAlign = 'center';
            ctx.fillText('★', x, y - r.r - 14)
        }
    }
    // stars
    ctx.textAlign = 'center';
    for (let i = firstAfter(world.stars, cam - 40); i < world.stars.length; i++) {
        const s = world.stars[i];
        const x = s.x - cam;
        if (x > W + 40) break;
        if (s.got) continue;
        const y = s.y - camY + Math.sin(S.t * 2.4 + s.ph) * 6;
        ctx.fillStyle = '#ffe45e';
        ctx.shadowColor = '#ffd23f';
        ctx.shadowBlur = 14;
        ctx.font = '30px Verdana';
        ctx.fillText('★', x, y);
        ctx.shadowBlur = 0
    }
    // storms
    for (let i = firstAfter(world.storms, cam - 160); i < world.storms.length; i++) {
        const st = world.storms[i];
        const x = st.x - cam, y = st.y - camY + Math.sin(S.t * 1.8 + st.ph) * 8;
        if (x > W + 160) break;
        cloud(x, y, st.r / 52, st.hit ? '#5b6b8c99' : '#33415e');
        ctx.strokeStyle = '#ffe45e';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 18);
        ctx.lineTo(x - 10, y + 52);
        ctx.lineTo(x + 8, y + 52);
        ctx.lineTo(x - 8, y + 88);
        ctx.stroke();
        ctx.fillStyle = '#ff5964';
        ctx.beginPath();
        ctx.arc(x - 18, y - 4, 5, 0, TAU);
        ctx.arc(x + 18, y - 4, 5, 0, TAU);
        ctx.fill()
    }
    // sea of clouds floor
    for (let i = 0; i < 14; i++) {
        const x = ((i * 173 - cam * .85) % 1400 + 1400) % 1400 - 90;
        cloud(x, H - 38, 1.25, '#ffffff')
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, H - 26, W, 26);
    // trail + rope + player
    const px = S.x - cam, py = S.y - camY;
    ctx.strokeStyle = '#ffffff88';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    S.trail.forEach((p, i) => {
        const x = p.x - cam, y = p.y - camY;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    });
    ctx.stroke();
    if (S.hook) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(px, py - 18);
        ctx.lineTo(S.hook.x - cam, S.hook.y - camY + 16);
        ctx.stroke();
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath();
        ctx.arc(S.hook.x - cam, S.hook.y - camY + 16, 8, 0, TAU);
        ctx.fill()
    }
    const ang = clamp(S.vy * .0007, -.6, .8);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = '#ff5964';
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(-58, -22, -74, 8);
    ctx.quadraticCurveTo(-44, 4, -16, 10);
    ctx.fill(); // cape
    ctx.fillStyle = '#0b3d91';
    ctx.beginPath();
    ctx.ellipse(0, 4, 17, 23, 0, 0, TAU);
    ctx.fill(); // body suit
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-17, -4, 34, 8); // belt stripe
    ctx.strokeStyle = '#0b3d91';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(6, -12);
    ctx.lineTo(26, -34);
    ctx.stroke(); // arm up
    ctx.beginPath();
    ctx.moveTo(-4, 22);
    ctx.lineTo(-20, 44);
    ctx.moveTo(8, 22);
    ctx.lineTo(24, 40);
    ctx.stroke(); // legs
    ctx.fillStyle = '#ffcf9e';
    ctx.beginPath();
    ctx.arc(4, -26, 15, 0, TAU);
    ctx.fill(); // head
    ctx.fillStyle = '#39c2ff';
    ctx.beginPath();
    ctx.arc(4, -31, 15, Math.PI, TAU);
    ctx.fill(); // cap
    ctx.fillRect(10, -34, 22, 6);
    ctx.fillStyle = '#14213d';
    ctx.beginPath();
    ctx.arc(12, -25, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
    for (const p of S.parts) {
        ctx.globalAlpha = clamp(p.life, 0, 1);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x - cam, p.y - camY, p.r, 0, TAU);
        ctx.fill()
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 26px Verdana';
    for (const f of S.floats) {
        ctx.globalAlpha = clamp(f.life, 0, 1);
        ctx.fillStyle = f.col;
        ctx.strokeStyle = '#02102a';
        ctx.lineWidth = 5;
        ctx.strokeText(f.txt, f.x - cam, f.y - camY);
        ctx.fillText(f.txt, f.x - cam, f.y - camY)
    }
    ctx.globalAlpha = 1;
    // speed lines sell velocity in stills and video
    if (S.mode === 'play' && S.vx > 640 && !REDUCED) {
        ctx.strokeStyle = '#ffffff55';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 9; i++) {
            const y = 90 + ((i * 97 + S.t * 900) % 540), x = W - ((S.t * 1400 + i * 211) % (W + 300));
            ctx.moveTo(x, y);
            ctx.lineTo(x + 90, y)
        }
        ctx.stroke()
    }
    // first-seconds teaching hint, gone once the player has hooked and flown
    if (S.mode === 'play' && S.t < 6 && S.rings === 0) {
        ctx.font = 'bold 34px Verdana';
        ctx.textAlign = 'center';
        const msg = !S.hookedOnce ? 'HOLD to grapple the glowing anchor!' :
            S.hook ? 'RELEASE to fly!' : 'Thread the gold rings!';
        ctx.globalAlpha = clamp(6 - S.t, 0, 1);
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#02102a';
        ctx.lineWidth = 7;
        ctx.strokeText(msg, W / 2, 150);
        ctx.fillText(msg, W / 2, 150);
        ctx.globalAlpha = 1
    }
    if (S.mode === 'play' && S.timeLeft <= 10) {
        ctx.fillStyle = '#ff5964';
        ctx.font = 'bold 44px Verdana';
        ctx.textAlign = 'center';
        ctx.fillText(String(Math.ceil(S.timeLeft)), W / 2, 86);
        if (S.timeLeft > 9) {
            ctx.font = 'bold 30px Verdana';
            ctx.strokeStyle = '#02102a';
            ctx.lineWidth = 6;
            ctx.strokeText('FINAL 10 SECONDS!', W / 2, 128);
            ctx.fillText('FINAL 10 SECONDS!', W / 2, 128)
        }
    }
}

/* ---------- boot / screenshot hooks ---------- */
if (KIOSK && document.body) document.body.classList.add('kiosk');
if (params.get('display') === '1') {
    $('menu').classList.add('hidden');
    $('boardOnly').classList.remove('hidden')
}
renderBoards();
if (SHOT === 'play') {
    reset();
    S.x = 2600;
    S.y = 330;
    S.vx = 520;
    S.vy = -120;
    S.score = 2860;
    S.combo = 4;
    S.comboT = 6;
    S.rings = 3;
    S.hookedOnce = true;
    S.t = 30;
    S.timeLeft = 48;
    const a = findAnchor();
    if (a) S.hook = {x: a.x, y: a.y, len: Math.hypot(a.x - S.x, a.y - S.y)};
    hud(true);
    for (let i = 0; i < 40; i++) step(1 / 60)
}
if (SHOT === 'end') {
    reset();
    S.score = 8640;
    S.rings = 9;
    S.stars = 41;
    S.bestCombo = 7;
    S.stormsHit = 1;
    finish()
}
let last = performance.now();
(function loop(now) {
    const dt = Math.min(.033, (now - last) / 1000);
    last = now;
    pollPad();
    step(dt);
    draw();
    requestAnimationFrame(loop)
})(last);

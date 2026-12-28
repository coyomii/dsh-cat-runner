import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the packaged single-file factory without exposing a debug API in DSH.
const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
function load(seed = 42, browser = {}, globals = {}, transform = (code) => code) {
  const math = Object.create(Math);
  math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const mod = {};
  const window = {
    ...browser,
    __ModuleLoader__: {
      load(plugin) {
        Object.assign(
          mod,
          plugin.factory(() => ({})),
        );
      },
    },
  };
  runInNewContext(
    transform(source).replace(
      /return \{\s+inject: \['slots'\]/,
      "return { buildTrack, pointOnTrack, createBehavior, canStart, tiers, scenes, CSS, chatActivity, interactionKind, turnReaction, SKINS, SKIN_KEY, catArt, validSkin, currentSkin, selectSkin, subscribeSkin, mousePlay, characters, chooseScene, options, readOptions, settingStores, restoreDefaults, GALLERY, drivers, stageBehavior, stageStep, STAGE, mount, inject: ['slots']",
    ),
    { window, Math: math, ...globals },
  );
  return mod;
}
const { buildTrack, pointOnTrack, createBehavior, canStart, tiers, scenes } = load();
const track = buildTrack(600, 118, 24);
const advance = (b, seconds) => {
  let p;
  for (let i = 0; i < Math.round(seconds * 20); i++) p = b.tick(0.05, track);
  return p;
};
const ready = { ready: true, running: false, failed: false, sending: false };
const running = { ...ready, running: true, turn: 7, open: true };

test('registers its own settings page, nav icon and the original overlay', () => {
  const entries = new Map();
  load().apply({
    slots: {
      inject(name, fn) {
        assert(['settings.section', 'settings.section.icon', 'conversation.input.overlay'].includes(name));
        fn();
      },
      register(config, component) {
        entries.set(config.name, config);
        assert.equal(typeof component, 'function');
      },
    },
  });
  const page = entries.get('settings.section');
  assert.equal(page.id, 'composer-cat');
  assert.equal(typeof page.label, 'function');
  assert.equal(entries.get('settings.section.icon').id, 'composer-cat');
  const registration = entries.get('conversation.input.overlay');
  assert.equal(registration.id, 'composer-cat');
  assert.equal(registration.order, 30);
});

test('every coat has its own artwork and the shared animation rig', () => {
  const { SKINS, catArt, validSkin } = load();
  const ids = Object.keys(SKINS);
  assert.equal(ids.length, 12);
  for (const name of ['狸花猫', '奶牛猫', '纯白猫', '纯黑猫', '金渐层', '银渐层', '缅因猫']) {
    assert(Object.values(SKINS).some((skin) => skin.zh === name));
  }
  const art = new Set();
  for (const id of ids) {
    const svg = catArt(id);
    assert.doesNotMatch(svg, /undefined|NaN|<script|<image/);
    assert.match(svg, /viewBox="0 0 76 60"/);
    for (const part of [
      'head',
      'ears',
      'body',
      'tail',
      'wrap',
      'haunch',
      'front',
      'legs',
      'eyes',
      'wash',
      'cap',
      'hat',
      'mouth',
      'smile',
    ]) {
      assert(svg.includes('data-part="' + part + '"'), id + ' needs ' + part);
    }
    art.add(svg);
  }
  assert.equal(art.size, ids.length);
  const gradient = (id) => catArt(id).match(/linearGradient id="([^"]+)"/)[1];
  assert.notEqual(gradient('golden'), gradient('silver'));
  assert.notEqual(gradient('golden'), gradient('golden'));
  for (const id of ['constructor', '__proto__', '<script>', null, 42]) assert.equal(validSkin(id), 'orange');
});

test('skin selection persists, syncs between windows and detaches the storage handler', () => {
  const data = new Map();
  const events = new Map();
  const browser = {
    localStorage: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
    addEventListener: (k, fn) => events.set(k, fn),
    removeEventListener: (k, fn) => {
      if (events.get(k) === fn) events.delete(k);
    },
  };
  const mod = load(1, browser);
  const seen = [];
  const remove = mod.subscribeSkin((id) => seen.push(id));
  assert.equal(mod.currentSkin(), 'orange');
  assert.equal(mod.selectSkin('maine'), true);
  assert.equal(load(2, browser).currentSkin(), 'maine');
  data.set(mod.SKIN_KEY, 'silver');
  events.get('storage')({ key: 'other' });
  events.get('storage')({ key: mod.SKIN_KEY });
  data.clear();
  events.get('storage')({ key: null });
  assert.deepEqual(seen, ['maine', 'silver', 'orange']);
  remove();
  assert.equal(events.size, 0);
});

test('a blocked storage area still allows changing coats for the current window', () => {
  const mod = load();
  assert.equal(mod.currentSkin(), 'orange');
  assert.equal(mod.selectSkin('tabby'), false);
  assert.equal(mod.currentSkin(), 'tabby');
});

test('track closes and follows the tangent even at tiny card sizes', () => {
  for (const path of [track, buildTrack(5, 5, 40), buildTrack(260, 60, 1000), buildTrack(1, 80, 0)]) {
    assert(path.total > 0);
    assert.deepEqual(pointOnTrack(path, 0), pointOnTrack(path, path.total));
    for (let i = -1000; i < 1000; i++) {
      const d = (path.total * i) / 1000;
      const a = pointOnTrack(path, d),
        b = pointOnTrack(path, d + 0.01);
      assert(Math.hypot(a.x - b.x, a.y - b.y) <= 0.010001);
      assert(Number.isFinite(a.angle));
    }
  }
  assert.equal(pointOnTrack(track, track.total / 2 + 3).angle, Math.PI);
});
test('the nose follows the track and the paws point inward on every edge', () => {
  for (let i = 0; i < 1200; i++) {
    const d = (track.total * i) / 1200;
    const a = pointOnTrack(track, d);
    const b = pointOnTrack(track, d + 0.01);
    const forward = Math.cos(a.angle) * (b.x - a.x) + Math.sin(a.angle) * (b.y - a.y);
    assert(forward > 0);
    const inward = -(300 - a.x) * Math.sin(a.angle) + (59 - a.y) * Math.cos(a.angle);
    assert(inward > 0);
  }
});

test('original running pace and leg timing stop when petted', () => {
  const { CSS } = load();
  const b = createBehavior();
  const start = b.tick(0, track);
  const moving = advance(b, 1);
  assert.equal(start.point.y, -10);
  assert(Math.abs(moving.distance - start.distance - 108) < 1e-6);
  assert.equal(moving.moving, true);
  assert.match(CSS, /--step:\s*360ms/);
  assert.match(CSS, /--step:\s*180ms/);
  b.touch(true);
  const stopped = advance(b, 1);
  assert.equal(stopped.moving, false);
  assert.equal(stopped.distance, moving.distance);
});

test('the mounted cat keeps its overhang from adding horizontal scroll to the conversation', () => {
  const { CSS } = load();
  assert.match(CSS, /\[data-conversation-scroll\]:has\(\.dsh-cat-runner\)\s*\{\s*overflow-x:\s*clip;/);
});

const { GALLERY, drivers, stageBehavior, stageStep, STAGE } = load();
const moves = GALLERY.flatMap((group) => group.items);

test('the gallery covers every timed scene and every reaction with bilingual notes', () => {
  const ids = moves.map((entry) => entry.kind);
  assert.equal(new Set(ids).size, ids.length);
  for (const row of tiers) for (const id of row.kinds) assert(ids.includes(id), 'missing ' + id);
  for (const id of [
    'pet',
    'belly',
    'cursor',
    'feather',
    'rescue',
    'idle',
    'wake',
    'typing',
    'send',
    'wait',
    'doze',
    'think',
    'write',
    'tool',
    'approval',
    'question',
    'review',
    'end',
    'stop',
    'error',
  ])
    assert(ids.includes(id), 'missing ' + id);
  for (const entry of moves) {
    for (const text of [entry.zh, entry.en, entry.zhNote, entry.enNote])
      assert(typeof text === 'string' && text.length > 0, entry.kind);
    assert(drivers[entry.drive], entry.kind + ' has no driver');
    assert(entry.kinds.length > 0);
  }
});

test('every gallery preview replays its own move on the stage track', () => {
  const stage = buildTrack(STAGE.width, STAGE.height, STAGE.radius);
  assert(stage.segments[0].length > 74);
  for (const entry of moves) {
    const ctx = stageBehavior(entry);
    const seen = new Set();
    for (let i = 0; i < 600; i++) {
      const pose = stageStep(ctx, entry, 1 / 30);
      if (entry.kinds.includes(pose.kind)) seen.add(pose.kind);
      if (i % 15 === 0)
        for (const value of Object.values(pose))
          if (typeof value === 'number') assert(Number.isFinite(value), entry.kind);
    }
    for (const kind of entry.kinds) assert(seen.has(kind), entry.kind + ' never shows ' + kind);
  }
});

test('long preview sessions keep returning each move to the top centre', () => {
  const top = buildTrack(STAGE.width, STAGE.height, STAGE.radius).segments[0];
  const centre = top.x1 + top.length / 2;
  for (const entry of moves.filter((row) => ['scene', 'pet', 'belly'].includes(row.drive))) {
    const ctx = stageBehavior(entry);
    let before;
    let starts = 0;
    for (let i = 0; i < 900; i++) {
      const pose = stageStep(ctx, entry, 1 / 30);
      if (pose.kind === entry.kind && before !== entry.kind) {
        starts++;
        assert.equal(pose.point.angle, 0, entry.kind + ' should start on the top edge');
        assert(
          Math.abs(pose.point.x - centre) <= 6,
          entry.kind + ' should start near the top centre, got ' + pose.point.x,
        );
      }
      before = pose.kind;
    }
    assert(starts >= 2, entry.kind + ' should loop in the preview: ' + starts);
  }
});

test('the idle previews really curl up, and a long still scan reaches the wake-up', () => {
  for (const kind of ['idle', 'wake']) {
    const entry = moves.find((row) => row.kind === kind);
    const ctx = stageBehavior(entry);
    const counts = {};
    let last;
    for (let i = 0; i < 1800; i++) {
      const pose = stageStep(ctx, entry, 1 / 30);
      counts[pose.kind] = (counts[pose.kind] || 0) + 1;
      if (i < 480 && entry.kinds.includes(pose.kind)) last = pose.kind;
    }
    assert(counts.idle >= 1800 * 0.4, kind + ' should mostly show idle: ' + JSON.stringify(counts));
    assert(counts.wake > 0, kind + ' should wake up: ' + JSON.stringify(counts));
    assert.equal(last, 'wake', kind + ' should reach its wake-up frame in a 16 second still scan');
  }
});

test('restoring defaults resets the coat, the play switch and every option', () => {
  const data = new Map();
  const browser = {
    localStorage: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  const m = load(3, browser);
  const stores = m.settingStores();
  m.selectSkin('ragdoll');
  stores.mousePlay.write(false);
  const changed = {
    personality: 'imp',
    pace: 'patrol',
    events: 'often',
    size: 'large',
    speed: 'fast',
    petting: 'off',
    work: 'off',
    night: 'on',
  };
  for (const [key, value] of Object.entries(changed)) m.options[key].write(value);
  assert.deepEqual({ ...m.readOptions() }, changed);
  m.restoreDefaults(stores);
  assert.equal(m.currentSkin(), 'orange');
  assert.equal(stores.mousePlay.read(), true);
  assert.deepEqual({ ...m.readOptions() }, {
    personality: 'mellow',
    pace: 'stroll',
    events: 'normal',
    size: 'normal',
    speed: 'normal',
    petting: 'on',
    work: 'on',
    night: 'off',
  });
});

test('only start poses in suitable places', () => {
  assert(canStart('wash', track, 40));
  assert(!canStart('nap', track, track.total / 2 + 30));
  assert(!canStart('butterfly', track, 500));
  assert(canStart('zoom', track, 530));
  assert(!canStart('brake', track, 80));
});
test('pet, jump, repeated strokes, sleep and wake', () => {
  const b = createBehavior();
  b.touch(true, true);
  assert(advance(b, 0.25).height > 7);
  assert.equal(advance(b, 0.75).kind, 'pet');
  for (let i = 0; i < 4; i++) {
    b.touch(false);
    b.touch(true);
    advance(b, 0.4);
  }
  assert.equal(advance(b, 0.1).kind, 'belly');
  b.touch(false);
  assert.equal(advance(b, 220).kind, 'idle');
  b.activity();
  assert.equal(advance(b, 0.1).kind, 'wake');
});
test('typing tucks in the paws in place, refreshes on input and yields to petting', () => {
  const b = createBehavior();
  const start = advance(b, 0.5);
  b.activity(true);
  const typing = advance(b, 3);
  assert.equal(typing.kind, 'typing');
  assert.equal(typing.moving, false);
  assert.equal(typing.loaf, 1);
  assert.equal(typing.distance, start.distance);
  b.activity(true);
  const continued = advance(b, 1.5);
  assert.equal(continued.kind, 'typing');
  assert.equal(continued.distance, start.distance);
  assert.equal(continued.loaf, 1);
  b.touch(true);
  assert.equal(advance(b, 0.5).kind, 'pet');
  b.touch(false);
  assert.equal(advance(b, 0.2).kind, 'typing');
  assert.notEqual(advance(b, 4).kind, 'typing');
});
const wiggle = (b, y = -46) => {
  for (const x of [450, 510, 450, 510]) b.tease({ x, y }, track);
};
test('mouse play defaults on, persists false separately from the coat and resets on clear', () => {
  const data = new Map();
  let storage;
  const browser = {
    localStorage: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
    addEventListener: (_, fn) => {
      storage = fn;
    },
    removeEventListener: (_, fn) => {
      if (storage === fn) storage = null;
    },
  };
  const m = load(42, browser);
  assert.equal(m.mousePlay.read(), true);
  const seen = [];
  const off = m.mousePlay.subscribe((value) => seen.push(value));
  m.selectSkin('black');
  assert(m.mousePlay.write(false));
  const next = load(5, browser);
  assert.equal(next.mousePlay.read(), false);
  assert.equal(next.currentSkin(), 'black');
  const b = next.createBehavior();
  wiggle(b);
  assert.equal(advance(b, 0.05).kind, 'run');
  data.clear();
  storage({ key: null });
  assert.deepEqual(seen, [false, true]);
  off();
  assert.equal(storage, null);
  const blocked = load().mousePlay;
  assert.equal(blocked.write(false), false);
  assert.equal(blocked.read(), false);
});
test('turning off mouse play cancels a live pounce, distant feather and stationary target, but allows petting', () => {
  for (const action of ['cursor', 'feather', 'waiting']) {
    const b = createBehavior();
    const { point } = b.tick(0, track);
    if (action === 'feather') wiggle(b);
    else b.tease({ x: point.x + (action === 'cursor' ? 49 : 176), y: -34 }, track);
    const before = advance(b, 0.55);
    assert.equal(before.kind, action === 'cursor' ? 'spring' : action === 'feather' ? 'hunt' : 'run');
    b.setMousePlay(false);
    assert.equal(advance(b, 0.8).kind, 'run');
    wiggle(b);
    const current = b.tick(0, track).point;
    b.tease({ x: current.x + 45, y: -38 }, track);
    assert.equal(advance(b, 0.1).kind, 'run');
    b.touch(true);
    assert.equal(advance(b, 0.1).kind, 'pet');
    b.touch(false);
    b.setMousePlay(true);
    wiggle(b);
    assert.equal(advance(b, 0.1).kind, 'hunt');
  }
});
test('a random pom-pom round has two taps, a leap, two bursts of alternating kicks and a cuddle', () => {
  assert(tiers.some((tier) => tier.kinds.includes('pom')));
  assert(!canStart('pom', track, track.segments[0].length - 90));
  const b = load(13).createBehavior();
  b.setMousePlay(false);
  let first;
  for (let i = 0; i < 60000; i++) {
    if (i % 400 === 0) b.activity();
    const p = b.tick(0.05, track);
    if (p.pom) {
      first = p;
      break;
    }
  }
  assert(first);
  const poses = [];
  for (let i = 0; i < 175; i++) poses.push(b.tick(0.05, track));
  assert(poses.every((p) => p.point.angle === 0 && p.pom && Object.values(p.pom).every(Number.isFinite)));
  assert.equal(poses.filter((p, i) => p.pom.tap > 0.85 && !(poses[i - 1]?.pom.tap > 0.85)).length, 2);
  assert(poses.some((p) => p.height > 13 && p.e > 3));
  for (const [start, end] of [
    [4.7, 5.94],
    [6.22, 7.58],
  ]) {
    const kicks = poses.filter((p) => p.e > start && p.e < end && p.pom.hug === 1);
    assert(kicks.some((p) => p.pom.kick > 0.85));
    assert(kicks.some((p) => p.pom.kick < -0.85));
    assert(kicks.every((p) => !p.moving && Math.abs(p.distance - first.distance - 66) < 0.001));
  }
  assert(poses.some((p) => p.pom.heart > 0.9 && p.pom.hug === 1 && p.pom.kick === 0));
  assert.equal(advance(b, 0.25).pom, null);
});
test('one mouse move starts stalking, either direction, then locks the leap in two dimensions', () => {
  for (const direction of [1, -1])
    for (const dodge of ['none', 'x', 'y']) {
      const b = createBehavior();
      const start = b.tick(0, track);
      const mouse = { x: start.point.x + direction * 78, y: start.point.y - 29 };
      b.tease(mouse, track);
      const stalk = advance(b, 0.15);
      assert.equal(stalk.kind, 'hunt');
      assert.equal(stalk.facing, direction);
      assert(stalk.crouch > 0.9);
      assert(!stalk.moving);
      const sprint = advance(b, 0.25);
      assert(sprint.moving);
      assert.equal(Math.sign(sprint.distance - start.distance), direction);
      let p = sprint;
      while (p.kind === 'hunt' && p.t < 2) p = b.tick(0.05, track);
      assert.equal(p.kind, 'spring');
      advance(b, 0.55);
      if (dodge !== 'none') b.tease({ ...mouse, [dodge]: mouse[dodge] - 38 }, track);
      const result = advance(b, 0.3);
      assert(result.height > 28);
      assert.equal(result.cursor.caught, dodge === 'none');
      assert.equal(advance(b, 1.85).kind, 'run');
      b.tease(mouse, track);
      assert.equal(advance(b, 0.1).kind, 'run');
    }
});
test('the cursor is reachable around corners and on all four edges, with paws inward', () => {
  for (const phase of [0, 0.35, 0.38, 0.48, 0.59, 0.87, 0.96, 0.99]) {
    const b = createBehavior();
    b.sync({ ...running, mode: 'tool' });
    const start = b.tick((((phase + 0.93) % 1) * track.total) / 63, track);
    b.sync(ready);
    const aim = pointOnTrack(track, start.distance + 43);
    b.tease({ x: aim.x + 20 * Math.sin(aim.angle), y: aim.y - 20 * Math.cos(aim.angle) }, track);
    let p = advance(b, 0.1);
    assert.equal(p.kind, 'hunt');
    for (let i = 0; i < 30 && p.kind === 'hunt'; i++) p = b.tick(0.05, track);
    assert.equal(p.kind, 'spring');
    assert(Math.abs(((p.distance - start.distance + track.total) % track.total) - 31) < 2.1);
    assert.equal(advance(b, 0.9).cursor.caught, true);
  }
});
test('direct pursuit follows a turn and cancels on leaving, typing, dragging or host activity', () => {
  for (const action of ['typing', 'leave', 'away', 'tool', 'resize']) {
    const b = createBehavior();
    const { point } = b.tick(0, track);
    b.tease(point, track);
    assert.equal(b.tick(0, track).kind, 'run');
    b.tease({ x: point.x + 72, y: -40 }, track);
    assert.equal(advance(b, 0.32).facing, 1);
    b.tease({ x: point.x - 48, y: -40 }, track);
    assert.equal(advance(b, 0.05).facing, -1);
    if (action === 'typing') b.activity(true);
    if (action === 'away') b.tease({ x: 400, y: 65 }, track);
    if (action === 'leave') b.tease(null);
    if (action === 'tool') b.sync({ ...running, mode: 'tool' });
    const p = b.tick(0.05, action === 'resize' ? buildTrack(300, 90, 23) : track);
    assert.equal(p.kind, ['tool', 'typing'].includes(action) ? action : 'run');
    assert.equal(p.cursor, null);
  }
});
test('a stationary target triggers once when the patrol reaches it', () => {
  const b = createBehavior();
  const start = b.tick(0, track);
  b.tease({ x: start.point.x + 185, y: -39 }, track);
  assert.equal(advance(b, 0.5).kind, 'run');
  assert.equal(advance(b, 0.35).kind, 'hunt');
  assert.equal(advance(b, 1.6).cursor.caught, true);
  for (let i = 0; i < 400; i++) assert.equal(b.tick(0.05, track).cursor?.caught === null, false);
});
test('a deliberate wave starts a chase and the player can dodge the leap', () => {
  for (const dodge of [true, false]) {
    const b = createBehavior();
    wiggle(b, 8);
    assert.equal(advance(b, 0.1).kind, 'run');
    b.tease({ x: 440, y: -40 }, track);
    b.tease({ x: 500, y: -40 }, track);
    assert.equal(advance(b, 1.4).kind, 'run');
    wiggle(b);
    let p = advance(b, 0.05);
    assert.equal(p.kind, 'hunt');
    for (let i = 0; i < 100 && p.kind === 'hunt'; i++) p = advance(b, 0.05);
    assert.equal(p.kind, 'spring');
    assert.equal(p.point.angle, 0);
    assert(advance(b, 0.25).crouch > 0.9);
    if (dodge) b.tease({ x: 290, y: -40 }, track);
    assert(advance(b, 0.55).height > 13);
    assert.equal(advance(b, 0.1).feather.caught, !dodge);
    b.tease({ x: dodge ? 370 : 290, y: -40 }, track);
    assert.equal(advance(b, 0.2).feather.caught, !dodge);
    assert.equal(advance(b, 1.8).feather, null);
  }
});
test('the feather stays glued to its own position on every frame while the cat runs', () => {
  // The toy lives inside the actor, which moves every frame. Its local
  // coordinates must therefore be recomputed every frame as well; repainting
  // them only with the 30fps body draw made the feather (and the lure marks)
  // lag behind the pointer and snap back on the next paint.
  const listeners = new Map();
  const data = new Map();
  const browser = {
    __paints: [],
    __bodyDraws: [],
    localStorage: {
      getItem: (key) => (data.has(key) ? data.get(key) : null),
      setItem: (key, value) => data.set(key, String(value)),
    },
    addEventListener(name, fn) {
      if (!listeners.has(name)) listeners.set(name, []);
      listeners.get(name).push(fn);
    },
    removeEventListener() {},
  };
  let raf = null;
  let rafId = 0;
  const globals = {
    document: {
      hidden: false,
      documentElement: { addEventListener() {}, removeEventListener() {} },
      addEventListener() {},
      removeEventListener() {},
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame(fn) {
      raf = fn;
      return ++rafId;
    },
    cancelAnimationFrame() {
      raf = null;
    },
    getComputedStyle: () => ({ borderTopLeftRadius: '24px' }),
  };
  const el = () => ({
    style: {},
    dataset: {},
    addEventListener() {},
    removeEventListener() {},
    toggleAttribute() {},
    removeAttribute() {},
    querySelectorAll: () => [],
  });
  const actor = el();
  const art = el();
  const toy = el();
  const card = {
    clientWidth: 700,
    clientHeight: 118,
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
    addEventListener() {},
    removeEventListener() {},
  };
  const root = {
    ...el(),
    closest: (selector) => (selector === '[data-composer-card]' ? card : null),
    querySelector: (selector) =>
      selector === '[data-actor]' ? actor : selector === '[data-art]' ? art : selector === '[data-toy]' ? toy : null,
  };
  // Keep the real timing code but stub the SVG and prop painters; this test is
  // about when the prop pose reaches the toy, not about SVG rendering.
  const patched = source
    .replaceAll('let draw = kitten(art);', 'let draw = (p) => window.__bodyDraws.push(p.t);')
    .replaceAll('draw = kitten(art, id);', 'draw = () => {};')
    .replace(
      'function paintProp(node, p) {',
      'function paintProp(node, p) { window.__paints.push({ t: p.t, kind: p.kind, point: p.point.x, feather: p.feather }); return;',
    );
  const mod = load(7, browser, globals, () => patched);
  const dispose = mod.mount(root, { current: { ready: false } });
  assert.equal(typeof raf, 'function', 'mount should start its animation loop');
  let staleFrames = 0;
  let checked = 0;
  let paintedWithoutBodyDraw = 0;
  let now = 0;
  for (let i = 0; i < 150; i++) {
    const time = i / 60;
    const x = time < 0.4 ? 500 + 45 * Math.sin(2 * Math.PI * 6 * time) : 500;
    for (const fn of listeners.get('pointermove') || [])
      fn({ type: 'pointermove', pointerType: 'mouse', buttons: 0, isPrimary: true, clientX: x, clientY: -70 });
    now += 1000 / 60;
    const frame = raf;
    raf = null;
    const bodyDraws = browser.__bodyDraws.length;
    frame(now);
    const moved = /translate3d\((-?[\d.]+)px/.exec(actor.style.transform);
    assert(moved);
    const pivot = Number(moved[1]) + 19;
    const paint = browser.__paints.at(-1);
    if (paint?.feather) {
      checked++;
      if (Math.abs(paint.point - pivot) > 0.02) staleFrames++;
      if (browser.__bodyDraws.length === bodyDraws) paintedWithoutBodyDraw++;
    }
  }
  dispose();
  assert(checked >= 30, 'the feather should be on screen while the cat runs, checked ' + checked);
  assert(paintedWithoutBodyDraw >= 10, 'props should paint on frames without a body draw: ' + paintedWithoutBodyDraw);
  assert.equal(staleFrames, 0, 'the prop pivot must match the actor pivot on every frame');
});
test('the chase yields to typing, host requests and a shrunken card', () => {
  for (const event of ['typing', 'approval', 'resize']) {
    const b = createBehavior();
    wiggle(b);
    assert.equal(advance(b, 0.1).kind, 'hunt');
    if (event === 'typing') b.activity(true);
    if (event === 'approval') b.sync({ ...running, request: 'approval' });
    const p = b.tick(0.05, event === 'resize' ? buildTrack(130, 60, 20) : track);
    assert.equal(p.kind, event === 'resize' ? 'run' : event);
    assert.equal(p.feather, null);
  }
});
test('brushing the saucer during the beam changes the outcome without a click', () => {
  for (const hit of [false, true]) {
    const b = load(30).createBehavior();
    let p;
    for (let i = 0; i < 1500; i++) {
      p = b.tick(0.05, track);
      if (p.kind === 'ufo') break;
    }
    assert.equal(p.kind, 'ufo');
    const ship = { x: p.point.x + 32, y: p.point.y - 27 };
    b.tease(ship, track);
    assert.equal(advance(b, 1.6).kind, 'ufo');
    b.tease(hit ? ship : { ...ship, x: ship.x + 35 }, track);
    assert.equal(advance(b, 0.25).kind, hit ? 'rescue' : 'ufo');
    if (hit) assert.equal(advance(b, 1).pet, 1);
  }
});
test('the gem cart stays behind the cat around the whole track', () => {
  const b = createBehavior();
  b.sync({ ...running, mode: 'tool' });
  for (let i = 0; i < 520; i++) {
    const p = b.tick(0.05, track);
    assert.deepEqual(p.cart, pointOnTrack(track, p.distance - 36));
  }
  b.sync({ ...running, mode: 'write' });
  assert.equal(advance(b, 0.05).cart, null);
});
test('session signals, tool activity, long wait, end and failure', () => {
  const b = createBehavior();
  b.sync(ready);
  b.sync({ ...ready, sending: true });
  assert.equal(advance(b, 0.1).kind, 'send');
  b.sync(running);
  assert.equal(advance(b, 2).kind, 'wait');
  b.sync({ ...running, mode: 'tool' });
  assert.equal(advance(b, 0.1).kind, 'tool');
  b.sync(running);
  assert.equal(advance(b, 51).kind, 'doze');
  b.sync({ ...ready, turn: 7, reason: 'completed' });
  assert.equal(advance(b, 0.1).kind, 'end');
  b.sync({ ...ready, failed: true });
  assert.equal(advance(b, 0.1).kind, 'error');
  const old = createBehavior();
  old.sync({ ...ready, failed: true });
  assert.equal(advance(old, 0.1).kind, 'run');
});
test('streaming selectors only use metadata from the current turn', () => {
  const { chatActivity } = load();
  const block = {
    kind: 'reasoning',
    get text() {
      throw new Error('must not read content');
    },
  };
  const state = {
    timeline: { turnOrder: [6, 7], turns: new Map([[7, { turn: 7 }]]) },
    legacy: { partial: { turn: 7, blocks: [block] }, runningCalls: [] },
  };
  assert.equal(chatActivity(state), 'think');
  state.legacy.partial.blocks.push({ kind: 'text' });
  assert.equal(chatActivity(state), 'write');
  state.legacy.partial.turn = 6;
  assert.equal(chatActivity(state), null);
  state.legacy.runningCalls.push({});
  assert.equal(chatActivity(state), 'tool');
  assert.equal(chatActivity(undefined), null);
});
test('only a pending request from the current session overrides tool activity', () => {
  const { interactionKind } = load();
  const b = createBehavior();
  const active = { ...running, mode: 'tool' };
  for (const [kind, expected] of [
    ['approval', 'approval'],
    ['question', 'question'],
    ['plan-review', 'review'],
  ]) {
    const table = new Map([['here', { pendingInteraction: { kind } }]]);
    assert.equal(interactionKind(table, 'elsewhere'), null);
    b.sync({ ...active, request: interactionKind(table, 'here') });
    assert.equal(advance(b, 0.1).kind, expected);
    b.sync(active);
    assert.equal(advance(b, 0.1).kind, 'tool');
  }
});
test('reasoning and writing stay awake; the timeout measures uninterrupted waiting', () => {
  const b = createBehavior();
  for (const mode of ['think', 'write', 'tool']) {
    b.sync({ ...running, mode });
    assert.equal(advance(b, 55).kind, mode);
  }
  b.sync(running);
  assert.equal(advance(b, 1).kind, 'wait');
  assert.equal(advance(b, 50).kind, 'doze');
});
test('running and end events can arrive in either order without celebrating cancellation', () => {
  for (const [reason, expected] of [
    ['completed', 'end'],
    ['aborted', 'stop'],
    ['blocked', 'stop'],
    ['interrupted', 'stop'],
    ['max-tokens', 'stop'],
    ['error', 'error'],
    ['forked', 'run'],
    ['unknown', 'run'],
  ]) {
    for (const runningFirst of [false, true]) {
      const b = createBehavior();
      const closed = { ...ready, turn: 7, reason };
      b.sync(running);
      b.sync(runningFirst ? { ...ready, turn: 7 } : { ...closed, running: true });
      assert.notEqual(advance(b, 0.1).kind, 'end');
      b.sync(closed);
      assert.equal(advance(b, 0.1).kind, expected);
      b.sync({ ...closed });
      assert(['run', 'rest'].includes(advance(b, 2.6).kind));
    }
  }
});
test('mounting, switching sessions and unavailable timelines never replay completion', () => {
  const historical = { ...ready, turn: 7, reason: 'completed' };
  for (const sequence of [
    [historical],
    [running, { ...historical, turn: 6 }],
    [running, { ready: false }, historical],
    [{ ...ready, running: true }, ready],
    [running, ready],
  ]) {
    const b = createBehavior();
    for (const state of sequence) {
      b.sync(state);
      assert.notEqual(advance(b, 0.1).kind, 'end');
    }
  }
});
test('default companions rest most of the time and obey a live pace change', () => {
  const b = createBehavior();
  let moving = 0;
  for (let i = 0; i < 12000; i++) {
    if (i % 500 === 0) b.activity();
    const p = b.tick(0.05, track);
    if (p.moving) moving++;
    if (i === 60) assert.equal(p.kind, 'rest');
  }
  assert(moving > 0 && moving < 3000);
  b.configure({ pace: 'quiet', events: 'off' });
  const pos = b.tick(0.05, track);
  assert.equal(pos.kind, 'rest');
  assert.equal(advance(b, 20).distance, pos.distance);
  b.configure({ pace: 'patrol' });
  const walking = advance(b, 5);
  assert.equal(walking.kind, 'run');
  assert(walking.moving);
  b.configure({ pace: 'quiet' });
  assert.equal(advance(b, 0.05).moving, false);
});
test('quiet mode avoids automatic travel, even with frequent events, sending and long tools', () => {
  const b = load(25).createBehavior();
  b.configure({ pace: 'quiet', events: 'often' });
  const first = b.tick(0, track);
  const seen = new Set();
  for (let i = 0; i < 9000; i++) {
    if (i % 500 === 0) b.activity();
    const p = b.tick(0.05, track);
    seen.add(p.kind);
    assert.equal(first.distance, p.distance);
  }
  assert(seen.size > 3);
  b.sync(ready);
  b.sync({ ...ready, sending: true });
  assert.equal(advance(b, 0.55).distance, first.distance);
  b.sync({ ...running, mode: 'tool' });
  assert.equal(advance(b, 32).distance, first.distance);
  b.configure({ work: 'off' });
  assert.equal(advance(b, 0.2).kind, 'rest');
  b.sync({ ...running, request: 'approval' });
  assert.equal(advance(b, 0.1).kind, 'approval');
});
test('an overdue scene waits while the user reads a long reply', () => {
  const b = createBehavior();
  b.sync({ ...running, mode: 'write' });
  advance(b, 85);
  b.sync({ ...ready, turn: 7, reason: 'completed' });
  assert.equal(advance(b, 0.1).kind, 'end');
  const parked = advance(b, 2.5);
  assert.equal(parked.kind, 'rest');
  const later = advance(b, 11);
  assert.equal(later.kind, 'rest');
  assert.equal(later.distance, parked.distance);
});
test('sleep progresses without resetting each frame, then wakes on activity', () => {
  const b = createBehavior();
  const sleeping = advance(b, 210);
  assert.equal(sleeping.kind, 'idle');
  assert(sleeping.e > 15);
  assert.equal(sleeping.nap, 1);
  assert.equal(sleeping.curl, 1);
  const later = advance(b, 5);
  assert(later.e > sleeping.e + 4);
  assert.equal(sleeping.distance, later.distance);
  b.activity();
  const waking = advance(b, 0.1);
  assert.equal(waking.kind, 'wake');
  assert(waking.curl > 0.9 && waking.stretch === 0);
  const stretched = advance(b, 1.1);
  assert.equal(stretched.curl, 0);
  assert(stretched.stretch > 0.9);
});
test('curl up in place, stay asleep on idle handoff and immediately yield to typing or DSH', () => {
  assert(tiers[0].kinds.includes('nap') && tiers[0].kinds.includes('curl'));
  const b = createBehavior();
  b.configure({ pace: 'quiet', personality: 'lazy', events: 'off' });
  const start = advance(b, 0.3);
  assert(start.nap > 0 && start.curl === 0);
  const mid = advance(b, 0.6);
  assert(mid.curl > 0 && mid.curl < 1);
  assert.equal(advance(b, 1).curl, 1);
  const idle = advance(b, 178.3);
  assert.equal(idle.kind, 'idle');
  assert.equal(idle.curl, 1);
  assert.equal(idle.distance, start.distance);
  b.activity(true);
  const typing = advance(b, 0.4);
  assert.equal(typing.kind, 'typing');
  assert.equal(typing.curl, 0);
  assert.equal(advance(b, 6).curl, 1);
  b.sync({ ...running, request: 'approval' });
  const p = b.tick(0, track);
  assert.equal(p.kind, 'approval');
  assert.equal(p.curl, 0);
});
test('waking early never snaps a half-asleep cat into a full curl', () => {
  const b = createBehavior();
  b.configure({ pace: 'quiet', events: 'off' });
  const early = advance(b, 180.15);
  assert.equal(early.kind, 'idle');
  assert.equal(early.curl, 0);
  b.activity();
  assert.equal(advance(b, 0.1).curl, 0);
});
test('the current turn takes priority over hovering or rolling over', () => {
  for (const request of ['approval', 'question', 'review'])
    for (const reason of ['completed', 'error', 'aborted']) {
      const b = createBehavior();
      for (let i = 0; i < 5; i++) {
        b.touch(false);
        b.touch(true);
        advance(b, 0.25);
      }
      assert.equal(b.tick(0, track).kind, 'belly');
      b.sync({ ...running, request });
      assert.equal(advance(b, 0.05).kind, request);
      b.touch(true, true);
      b.sync({ ...ready, turn: 7, reason, request });
      assert.equal(advance(b, 0.2).kind, request);
      b.sync({ ...ready, turn: 7, reason });
      const expected = reason === 'completed' ? 'end' : reason === 'error' ? 'error' : 'stop';
      assert.equal(advance(b, 0.1).kind, expected);
      b.touch(true, true);
      assert.equal(advance(b, 0.8).kind, expected);
    }
  const b = createBehavior();
  b.sync(running);
  b.touch(true);
  b.sync({ ...ready, failed: true });
  assert.equal(advance(b, 0.15).kind, 'error');
});
test('queued results expire or yield to the next turn instead of replaying a stale outcome', () => {
  for (const fresh of [true, false]) {
    const b = createBehavior();
    b.sync(running);
    b.sync({ ...ready, turn: 7, reason: 'completed', request: 'review' });
    assert.equal(advance(b, fresh ? 0.3 : 5).kind, 'review');
    b.sync(fresh ? { ...running, turn: 8, mode: 'think' } : { ...ready, turn: 7, reason: 'completed' });
    assert.notEqual(advance(b, 0.15).kind, 'end');
  }
});
test('personality changes weighted favorites, rest lengths and responses independently of the coat', () => {
  const { characters, chooseScene } = load(52);
  assert.equal(Object.keys(characters).length, 8);
  const pool = ['pom', 'wash', 'nap', 'chase'];
  for (const [key, favorite] of [
    ['lively', 'pom'],
    ['aloof', 'wash'],
    ['lazy', 'nap'],
  ]) {
    const choices = Array.from({ length: 250 }, () => chooseScene(pool, characters[key]));
    assert(choices.filter((x) => x === favorite).length > 125);
  }
  for (const personality of ['lazy', 'lively', 'sweet', 'aloof']) {
    const b = createBehavior();
    b.configure({ personality, events: 'off' });
    let walks = 0;
    for (let i = 0; i < 2400; i++) if (b.tick(0.05, track).moving) walks++;
    if (personality === 'lazy') assert(walks < 100);
    if (personality === 'lively') assert(walks > 110);
    for (let i = 0; i < 3; i++) {
      b.touch(false);
      b.touch(true);
      advance(b, 0.3);
    }
    assert.equal(b.tick(0, track).kind, personality === 'sweet' ? 'belly' : 'pet');
  }
});
test('early encounters vary between sessions and every new scene fits a wide top edge', () => {
  const first = new Set();
  for (let seed = 1; seed <= 15; seed++) {
    const b = load(seed).createBehavior();
    for (let i = 0; i < 3000; i++) {
      const p = b.tick(0.05, track);
      if (tiers[1].kinds.includes(p.kind)) {
        first.add(p.kind);
        break;
      }
    }
  }
  assert(first.size >= 4);
  for (const id of ['bug', 'nose', 'mirror', 'nightmare', 'tangle', 'pickle', 'portal']) {
    assert(canStart(id, track, 85));
    assert(!canStart(id, track, 550));
    assert(tiers[1].kinds.includes(id));
  }
});
test('long simulated sessions reach all tiers, avoid the last three scenes, and keep finite poses', () => {
  const seen = new Set();
  for (const seed of [1, 7, 37]) {
    const b = load(seed).createBehavior();
    const recent = [];
    let prev;
    for (let i = 0; i < 180000; i++) {
      if (i % 400 === 0) b.activity();
      const p = b.tick(0.05, track);
      if (p.kind !== prev && scenes[p.kind]) {
        assert(!recent.includes(p.kind), p.kind);
        recent.unshift(p.kind);
        recent.length = Math.min(3, recent.length);
        seen.add(p.kind);
      }
      prev = p.kind;
      if (i % 100 === 0)
        for (const val of Object.values(p)) if (typeof val === 'number') assert(Number.isFinite(val));
    }
  }
  for (const tier of tiers) assert(tier.kinds.some((id) => seen.has(id)));
  for (const id of [...tiers[0].kinds, ...tiers[1].kinds]) assert(seen.has(id), id);
});

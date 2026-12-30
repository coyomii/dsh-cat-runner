window.__ModuleLoader__.load({
  id: 'dsh-cat-runner',
  factory(require) {
    const React = require('react');
    const { useEffect, useRef } = React;
    const h = React.createElement;

    const TRACK_GAP = 10;
    const SPEED = 108;
    const ZOOM_FACTOR = 3;

    // All SVG fragments are local constants. Only a validated coat id is persisted.
    const SKINS = {
      orange: {
        zh: '奶油橘',
        en: 'Cream tabby',
        ink: '#60361f',
        fur: '#f99f3d',
        head: '#ffb552',
        belly: '#fff2d6',
        ear: '#ffac4b',
        tail: '#f79c3c',
        stripe: '#c46221',
        tip: '#fff1cd',
        leg: '#ffa73f',
        far: '#d87b31',
        sock: '#fff6df',
        farSock: '#ebc49a',
      },
      tabby: {
        zh: '狸花猫',
        en: 'Dragon Li',
        ink: '#3a2a26',
        fur: '#9e8061',
        head: '#b39976',
        belly: '#e3c598',
        stripe: '#43332e',
        tip: '#3a2a26',
        iris: '#b4d56b',
        far: '#755b49',
      },
      cow: {
        zh: '奶牛猫',
        en: 'Black & white',
        ink: '#292735',
        fur: '#fffcf6',
        belly: '#ffffff',
        ear: '#302e37',
        tail: '#302e37',
        far: '#d1cbd0',
        iris: '#dbb15a',
      },
      white: {
        zh: '纯白猫',
        en: 'Snow white',
        ink: '#69647b',
        fur: '#fff',
        belly: '#fff',
        iris: '#76c9fa',
        far: '#e2e3ef',
        inner: '#ffa7b3',
      },
      black: {
        zh: '纯黑猫',
        en: 'Midnight',
        ink: '#100f19',
        fur: '#23222d',
        head: '#272631',
        belly: '#23222d',
        iris: '#ffcb47',
        far: '#15151d',
        inner: '#725168',
        detail: '#f3dac9',
        blush: '#9e6b76',
      },
      golden: {
        zh: '金渐层',
        en: 'Golden shaded',
        ink: '#694124',
        fur: '#ffcf7b',
        shade: '#97532a',
        belly: '#fff6dd',
        ear: '#c17a3d',
        tail: '#d78d40',
        tip: '#583729',
        iris: '#69c59b',
        far: '#ce934c',
        sock: '#fff6dd',
      },
      silver: {
        zh: '银渐层',
        en: 'Silver shaded',
        ink: '#444b5e',
        fur: '#e4eaf1',
        shade: '#6e7992',
        belly: '#fff',
        ear: '#aab3c1',
        tail: '#a9b3c7',
        tip: '#434858',
        iris: '#68c9c3',
        far: '#acb6c5',
        sock: '#fff',
      },
      maine: {
        zh: '缅因猫',
        en: 'Maine Coon',
        ink: '#402c27',
        fur: '#96644b',
        head: '#b27c54',
        belly: '#ffe2ba',
        stripe: '#4e322b',
        ear: '#78503d',
        inner: '#e49988',
        iris: '#f1c052',
        far: '#694438',
        sock: '#f8d6af',
      },
      calico: {
        zh: '三花猫',
        en: 'Calico',
        ink: '#543931',
        fur: '#fff7e7',
        belly: '#fffefa',
        ear: '#e98a38',
        tail: '#39323a',
        stripe: '#d88836',
        tip: '#fff1da',
        iris: '#a5c173',
        far: '#e1bda3',
      },
      siamese: {
        zh: '暹罗猫',
        en: 'Siamese',
        ink: '#3a2b30',
        fur: '#e5c1a0',
        head: '#eaccae',
        belly: '#fae5cc',
        ear: '#594047',
        inner: '#986769',
        tail: '#543d3c',
        leg: '#674845',
        iris: '#7bd4ff',
        far: '#432e32',
        detail: '#f4cdc4',
        blush: '#cd8583',
      },
      blue: {
        zh: '英短蓝猫',
        en: 'British blue',
        ink: '#303948',
        fur: '#8595ab',
        head: '#94a3ba',
        belly: '#a6b6ca',
        ear: '#7f8fa5',
        inner: '#d898a2',
        iris: '#ffb54c',
        far: '#64768e',
        blush: '#dd9b9f',
      },
      ragdoll: {
        zh: '布偶猫',
        en: 'Ragdoll',
        ink: '#594d52',
        fur: '#eee0d6',
        belly: '#fffcf6',
        ear: '#705961',
        tail: '#927978',
        iris: '#64baff',
        far: '#c1aeab',
        sock: '#fffaf2',
      },
    };

    const STORAGE_PREFIX = 'dsh-cat-runner/';
    const LEGACY_STORAGE_PREFIX = '@local/dsh-cat-runner/';
    const PREFERENCE_SUFFIXES = [
      'skin-v1',
      'mouse-play-v1',
      'personality-v1',
      'pace-v1',
      'events-v1',
      'size-v1',
      'speed-v1',
      'petting-v1',
      'work-v1',
      'night-v1',
    ];
    // Local builds used the @local scope in every storage key. Copy those
    // values once so renaming the public package keeps the user's cat as-is.
    function migrateLegacyPreferences() {
      try {
        for (const suffix of PREFERENCE_SUFFIXES) {
          const value = window.localStorage.getItem(LEGACY_STORAGE_PREFIX + suffix);
          if (value !== null && window.localStorage.getItem(STORAGE_PREFIX + suffix) === null) {
            window.localStorage.setItem(STORAGE_PREFIX + suffix, value);
          }
        }
      } catch {
        // Unavailable storage leaves every store on its in-memory fallback.
      }
    }
    migrateLegacyPreferences();
    const SKIN_KEY = STORAGE_PREFIX + 'skin-v1';
    function validSkin(id) {
      return typeof id === 'string' && Object.hasOwn(SKINS, id) ? id : 'orange';
    }

    function preference(key, parse) {
      let temporary;
      const listeners = new Set();
      function read() {
        if (temporary !== undefined) return temporary;
        try {
          return parse(window.localStorage.getItem(key));
        } catch {
          return parse(null);
        }
      }
      function write(value) {
        const next = parse(value);
        try {
          window.localStorage.setItem(key, String(next));
          temporary = undefined;
        } catch {
          temporary = next;
        }
        const saved = temporary === undefined;
        for (const notify of listeners) notify(next, saved);
        return saved;
      }
      function onStorage(event) {
        if (event.key !== key && event.key !== null) return;
        temporary = undefined;
        const next = read();
        for (const notify of listeners) notify(next, true);
      }
      function subscribe(notify) {
        if (!listeners.size) window.addEventListener('storage', onStorage);
        listeners.add(notify);
        return () => {
          listeners.delete(notify);
          if (!listeners.size) window.removeEventListener('storage', onStorage);
        };
      }
      return { read, write, subscribe, saved: () => temporary === undefined };
    }
    const coat = preference(SKIN_KEY, validSkin);
    const { read: currentSkin, write: selectSkin, subscribe: subscribeSkin } = coat;
    const mousePlay = preference(STORAGE_PREFIX + 'mouse-play-v1', (value) => value !== false && value !== 'false');

    const characters = {
      mellow: {
        zh: '随和',
        en: 'Easygoing',
        tip: '喜欢晒太阳，走一小段就揣手休息。',
        note: 'Takes short strolls and rests with paws tucked.',
        rest: [32, 65],
        walk: 2.0,
        likes: ['loaf', 'stretch', 'nose'],
      },
      lively: {
        zh: '活泼',
        en: 'Lively',
        tip: '爱扑毛球、追蝴蝶，休息间隔较短。',
        note: 'Loves pom-poms and butterflies. Takes shorter breaks.',
        rest: [18, 34],
        walk: 2.7,
        likes: ['pom', 'butterfly', 'zoom', 'bug'],
        radius: 125,
      },
      lazy: {
        zh: '慵懒',
        en: 'Sleepy',
        tip: '最爱打盹和伸懒腰，常常一趴就是一分钟。',
        note: 'Loves long naps and stretches.',
        rest: [58, 95],
        walk: 1.3,
        likes: ['nap', 'curl', 'yawn', 'stretch', 'dream', 'nightmare'],
        radius: 78,
      },
      sweet: {
        zh: '黏人',
        en: 'Affectionate',
        tip: '爱蹭手、呼噜，摸三次就翻肚皮。',
        note: 'Purrs often and rolls over after three pets.',
        rest: [32, 52],
        walk: 1.7,
        likes: ['knead', 'purr', 'flower', 'nose'],
        strokes: 3,
      },
      aloof: {
        zh: '高冷',
        en: 'Aloof',
        tip: '爱独自洗脸和发呆，鼠标靠得很近才肯追。',
        note: 'Grooms often and only chases a close pointer.',
        rest: [45, 80],
        walk: 1.6,
        likes: ['wash', 'ponder', 'loaf', 'mirror'],
        radius: 56,
        strokes: 7,
      },
      shy: {
        zh: '胆小',
        en: 'Shy',
        tip: '常常竖耳观察，容易被虫子和黄瓜吓一跳。',
        note: 'Keeps watch and gets startled by small visitors.',
        rest: [42, 72],
        walk: 1.4,
        likes: ['ponder', 'brake', 'bug', 'pickle', 'fluff'],
        radius: 72,
      },
      imp: {
        zh: '调皮',
        en: 'Mischievous',
        tip: '喜欢追尾巴、钻纸箱，还会把自己缠进毛线里。',
        note: 'Chases its tail, dives into boxes and gets tangled in yarn.',
        rest: [23, 46],
        walk: 2.2,
        likes: ['chase', 'pom', 'tangle', 'portal', 'mirror'],
        radius: 118,
      },
      foodie: {
        zh: '贪吃',
        en: 'Foodie',
        tip: '常找小鱼干，连做梦都在惦记鱼。',
        note: 'Hunts for snacks and dreams of fish.',
        rest: [36, 64],
        walk: 1.9,
        likes: ['knead', 'yawn', 'fish', 'dream', 'ufo', 'nightmare'],
      },
    };
    function choice(key, options, initial) {
      return preference(STORAGE_PREFIX + key + '-v1', (value) =>
        options.includes(value) ? value : initial,
      );
    }
    const options = {
      personality: choice('personality', Object.keys(characters), 'mellow'),
      pace: choice('pace', ['quiet', 'stroll', 'patrol'], 'stroll'),
      events: choice('events', ['off', 'low', 'normal', 'often'], 'normal'),
      size: choice('size', ['small', 'normal', 'large'], 'normal'),
      speed: choice('speed', ['slow', 'normal', 'fast'], 'normal'),
      petting: choice('petting', ['on', 'off'], 'on'),
      work: choice('work', ['on', 'off'], 'on'),
      night: choice('night', ['on', 'off'], 'off'),
    };
    function readOptions() {
      return Object.fromEntries(Object.entries(options).map(([key, store]) => [key, store.read()]));
    }
    function chooseScene(pool, character) {
      if (!pool.length) return null;
      const favorites = pool.filter((id) => character.likes.includes(id));
      return choose(favorites.length && Math.random() < 0.56 ? favorites : pool);
    }
    const mobileScenes = new Set([
      'prints',
      'mouse',
      'zoom',
      'brake',
      'butterfly',
      'yarn',
      'pom',
      'portal',
      'pickle',
    ]);
    const isNight = (hour) => hour >= 21 || hour < 6;

    function eyes(iris) {
      if (!iris)
        return '<ellipse cx="44.7" cy="25" rx="2.75" ry="3.65"/><ellipse cx="62.4" cy="25" rx="2.75" ry="3.65"/>';
      return [44.7, 62.4]
        .map(
          (x) =>
            `<ellipse cx="${x}" cy="25" rx="3.65" ry="4.15" stroke="#27202a" stroke-width="1.2" fill="${iris}"/><ellipse cx="${x}" cy="25" rx="1.58" ry="3.12" fill="#211d29"/>`,
        )
        .join('');
    }

    function tailArt(id, c) {
      if (id === 'maine' || id === 'ragdoll') {
        return `<path fill="${c.tail || c.fur}" d="M18 43Q4 43 1 30L4 31Q-2 21 4 11L5 15Q7 7 15 7L13 11L18 10Q12 19 16 27L13 26Q15 31 22 33Z"/>
    <path stroke="${c.stripe || '#705961'}" stroke-width="3.5" d="M4 21Q8 22 12 19M5 28Q8 30 11 27"/>
    <path d="M7 15L11 11" stroke="${c.belly}" stroke-width="2.8"/>`;
      }
      return `<path d="M17 37C5 36 3 20 9 13" stroke-width="12.2"/>
  <path d="M17 37C5 36 3 20 9 13" stroke="${c.tail || c.fur}" stroke-width="8.1"/>
  ${c.stripe ? `<path d="M6.2 26L9.5 25M4.8 20L8 20" stroke="${c.stripe}" stroke-width="2.7"/>` : ''}
  ${c.tip ? `<path d="M7.6 15Q8 14 9 13" stroke="${c.tip}" stroke-width="8.1"/>` : ''}`;
    }

    function curledTail(id, c, longHair) {
      const outline = longHair
        ? 'M10 29Q10 39 21 41L19 38Q28 44 39 42L36 40C47 42 55 36 59 41L56 42L62 44Q61 51 51 53L53 55Q38 58 25 54L27 56Q6 53 7 34Z'
        : 'M10 29C12 42 30 47 48 41C58 37 62 47 54 51C40 58 17 55 10 45Q5 38 10 29Z';
      return `<g data-part="wrap" style="display:none">
<path d="${outline}" fill="${c.tail || c.fur}"/>
${c.stripe ? `<path fill="${c.stripe}" stroke="none" d="M16 40Q21 43 22 43Q19 46 20 51L16 49Q14 46 16 40ZM27 44L32 44Q29 49 31 54L26 53Q24 49 27 44ZM37 44L41 44Q40 49 43 53L38 54Q35 50 37 44Z"/>` : ''}
${c.tip ? `<path fill="${c.tip}" stroke="none" d="M46 43C56 38 61 47 52 51L48 52Q45 49 46 43"/>` : ''}
<path d="M13 43Q24 58 51 51" stroke="${c.ink}" opacity=".16" stroke-width="2.5"/>
</g>`;
    }

    function markings(id, c) {
      switch (id) {
        case 'orange':
          return '<path stroke="#c46221" stroke-width="3.7" d="M18 21.8Q21 23 21 28M26 19.5Q29 21 29 26"/><path d="M12.5 30L14 27.5" stroke="#ffd484" stroke-width="2.6"/>';
        case 'tabby':
        case 'maine':
          return `<path fill="${c.stripe}" stroke="none" d="M12 26Q18 27 19 36L15 31L10 30ZM17 22L22 20Q28 24 25 34L22 27ZM26 19L32 18Q37 24 31 32L31 26Z"/><path stroke="${c.stripe}" d="M12 35L16 37M27 38L29 36"/>`;
        case 'cow':
          return '<path fill="#302e37" stroke="none" d="M9 34Q10 20 27 19Q30 27 24 29C19 30 23 38 15 38Q11 38 9 34ZM34 30Q39 26 43 35Q41 44 33 42C26 42 27 33 34 30Z"/>';
        case 'calico':
          return '<path fill="#ec9036" stroke="none" d="M9 32Q13 19 27 19Q31 32 25 35Q17 41 9 32Z"/><path fill="#393239" stroke="none" d="M27 19L38 19L36 31Q28 34 27 27ZM13 36Q19 33 22 41L21 45Q13 44 13 36Z"/>';
        case 'ragdoll':
          return '<path d="M13 26Q23 15 39 20L34 27Q29 24 24 30Q18 33 13 26Z" fill="#b69e93" stroke="none"/>';
        default:
          return '';
      }
    }

    function faceArt(id, c) {
      switch (id) {
        case 'orange':
          return '<path stroke="#ce6923" stroke-width="3.1" d="M47.5 14.1L49 17M53.5 13.4L53.5 18.7M59.6 14L58.5 17"/>';
        case 'tabby':
        case 'maine':
          return `<path fill="${c.stripe}" stroke="none" d="M42 20L45 13L48 13L53.5 17L59 13L62 13L65 20L60 16L53.5 21L47 16ZM35 23L41 26L35 26ZM72 23L66 26L72 26Z"/><path d="M42 20L46 20M61 20L65 20" stroke="#ffebc4"/>`;
        case 'cow':
          return '<path fill="#302e37" stroke="none" d="M37 14Q43 12 53 13C50 17 56 23 49 28C42 34 34 29 35 23ZM61 14L69 13L71 21Q67 20 61 14Z"/><ellipse cx="62" cy="35" rx="2.8" ry="2" fill="#302e37" stroke="none"/>';
        case 'calico':
          return '<path stroke="none" fill="#ed9039" d="M37 14L53 13Q49 27 36 29L35 23Z"/><path stroke="none" fill="#393239" d="M55 13L68 13L71 24Q56 25 55 13Z"/>';
        case 'siamese':
          return '<path fill="#5d4342" stroke="none" d="M37 21L47 20Q53 15 60 20L69 21Q72 29 64 32Q62 40 54 40Q44 40 43 32Q35 30 37 21Z"/>';
        case 'ragdoll':
          return '<path fill="#867177" stroke="none" d="M36 16Q53 10 70 16L72 29Q64 33 60 30L53 18L46 30Q39 33 35 28Z"/><path fill="#fffdf8" stroke="none" d="M53 18Q47 32 39 34Q51 48 68 34Q60 31 53 18Z"/>';
        case 'golden':
        case 'silver':
          return `<path stroke="${c.shade}" stroke-width="2" d="M40 22Q44 19 48 21M59 21Q63 19 67 22"/>`;
        default:
          return '';
      }
    }

    let coatSerial = 0;
    function catArt(id) {
      const c = SKINS[id];
      const gradient = 'dsh-cr-coat-' + ++coatSerial;
      const shaded = c.shade ? `url(#${gradient})` : null;
      const maine = id === 'maine';
      const longHair = maine || id === 'ragdoll';
      const detail = c.detail || c.ink;
      const ears = maine
        ? 'M35 23L34 6L38 9L36 1L49 13M58 13L71 1L69 9L73 6L70 24'
        : 'M36 24Q33 14 36 6Q38 2 49 13M58 13Q69 2 70 7Q72 14 69 24';
      const cheeks = maine
        ? 'M70 18L75 27L72 27L76 34L70 33L71 39L65 37Q53 49 41 37L35 39L36 33L30 34L34 27L31 27L36 18'
        : 'M70 18C78 31 71 43 54 43C36 44 28 35 36 18';
      return `<svg focusable="false" viewBox="0 0 76 60" fill="none" stroke="${c.ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.25" aria-hidden="true">
${c.shade ? `<defs><linearGradient id="${gradient}" x2="0" y2="1"><stop stop-color="${c.shade}"/><stop offset=".48" stop-color="${c.fur}"/><stop offset=".92" stop-color="${c.belly}"/></linearGradient></defs>` : ''}
<g data-part="tail">${tailArt(id, c)}</g>
<g data-part="legs"></g>
<g data-part="body">
<path fill="${shaded || c.fur}" d="M8 35C8 21 21 15 39 18C53 19 61 28 59 39C58 47 47 49 32 48C15 48 8 45 8 35Z"/>
<path fill="${c.belly}" stroke="none" d="M10 39C19 44 29 41 36 37Q47 30 57 36C59 44 48 47 32 47Q14 47 10 39"/>
${markings(id, c)}
${longHair ? `<path d="M31 29L27 40L33 39L31 47L39 44L44 51L48 45L54 48L53 38L59 41L56 30Z" fill="${c.belly}" stroke-width="1.7"/>` : ''}
<path data-part="haunch" d="M14 32Q24 26 29 37L29 41" stroke-width="1.65" style="display:none"/>
</g>
<g data-part="front"></g>
<g data-part="head">
<g data-part="ears">
<path fill="${c.ear || c.fur}" d="${ears}"/>
<path stroke="none" fill="${c.inner || '#f18873'}" d="M38 18L38 9L45 15M62 15L68 9L68 19"/>
</g>
<path fill="${shaded || c.head || c.fur}" stroke="none" d="${cheeks}L44 13Q52 10 62 13Z"/>
<path d="M44 13Q52 10 62 13${cheeks}"/>
<path fill="${id === 'orange' ? '#fff5de' : c.belly}" stroke="none" d="M34.7 30C40 34 44 32 48 29C52 25 57 26 61 30Q65 33 71.8 30C71 45 36 47 34.7 30"/>
${faceArt(id, c)}
<path d="M39 31H42M65 31H68" stroke="${c.blush || '#f38c76'}" stroke-width="3"/>
<g data-part="eyes" fill="#3f2a21" stroke="none">${eyes(c.iris)}<g fill="white"><circle cx="45.3" cy="23.5" r=".97"/><circle cx="63" cy="23.5" r=".97"/></g></g>
<path data-part="smile" stroke="${id === 'cow' ? '#b08e4f' : detail}" d="M41.7 26Q44.7 22 47.7 26M59.4 26Q62.4 22 65.4 26" stroke-width="2.2"/>
<path d="M52 28.9H55.3L53.7 30.5Z" fill="${c.detail ? '#edaaa4' : '#9d493a'}" stroke="${c.detail ? '#edaaa4' : '#9d493a'}" stroke-width="1.35"/>
<path d="M53.7 31Q52 34.6 49.5 32M53.7 31Q55.4 34.6 57.8 32" stroke="${detail}" stroke-width="1.6"/>
<path d="M36 28L31 27M36 32L30.5 33M70 28L74.5 27M70 32L75 33" stroke="${id === 'black' ? detail : c.ink}" stroke-width="1.4"/>
<ellipse data-part="mouth" cx="54" cy="34" rx="3.7" ry="3.8" fill="#eb8276" stroke-width="1.5"/>
<g data-part="hat" fill="#ffda45"><path d="M37 16Q38 -1 53 0Q69 0 70 16Z"/><path d="M34 15H73V19H34ZM50 0H56V12H50Z"/></g>
<g data-part="cap" fill="#80bce4"><path d="M35 15Q47 -9 66 0L78 9Q65 4 70 16Z"/><path d="M34 13Q51 8 72 13L71 18Q53 14 34 19Z" fill="#fff"/><circle cx="78" cy="9" r="4" fill="#fff"/></g>
</g>
<g data-part="wash"><path d="M46 43Q46 38 45 29" stroke-width="11"/><path d="M46 43Q46 38 45 29" stroke="${c.leg || c.fur}" stroke-width="7"/><circle cx="45" cy="29" r="5.8" fill="${c.sock || c.leg || c.fur}" stroke-width="2"/></g>
${curledTail(id, c, longHair)}
</svg>`;
    }

    const PAW =
      '<svg viewBox="0 0 12 12" fill="#bd7939"><circle cx="2" cy="5" r="1.4"/><circle cx="5" cy="2.3" r="1.4"/><circle cx="8" cy="2.3" r="1.4"/><circle cx="10.5" cy="5" r="1.4"/><ellipse cx="6" cy="8.5" rx="3.8" ry="3"/></svg>';

    /**
     * Build the rounded-rectangle centre line on which the cat travels. It sits
     * just outside the composer's original border, so the cat can pass in front
     * of the text without changing the card or the text layout.
     */
    function buildTrack(width, height, cornerRadius) {
      const left = -TRACK_GAP;
      const top = -TRACK_GAP;
      const right = width + TRACK_GAP;
      const bottom = height + TRACK_GAP;
      const maxRadius = Math.max(0, Math.min((right - left) / 2, (bottom - top) / 2));
      const radius = Math.min(Math.max(0, cornerRadius) + TRACK_GAP, maxRadius);
      const segments = [];

      const addLine = (x1, y1, x2, y2) => {
        const length = Math.hypot(x2 - x1, y2 - y1);
        if (length > 0.001) {
          segments.push({
            kind: 'line',
            x1,
            y1,
            x2,
            y2,
            length,
            angle: Math.atan2(y2 - y1, x2 - x1),
          });
        }
      };
      const addArc = (cx, cy, r, a0, a1) => {
        const length = Math.abs(a1 - a0) * r;
        if (length > 0.001) segments.push({ kind: 'arc', cx, cy, r, a0, a1, length });
      };

      // Clockwise, starting at the top after its left corner.
      addLine(left + radius, top, right - radius, top);
      addArc(right - radius, top + radius, radius, -Math.PI / 2, 0);
      addLine(right, top + radius, right, bottom - radius);
      addArc(right - radius, bottom - radius, radius, 0, Math.PI / 2);
      addLine(right - radius, bottom, left + radius, bottom);
      addArc(left + radius, bottom - radius, radius, Math.PI / 2, Math.PI);
      addLine(left, bottom - radius, left, top + radius);
      addArc(left + radius, top + radius, radius, Math.PI, Math.PI * 1.5);

      return {
        segments,
        total: segments.reduce((sum, segment) => sum + segment.length, 0),
      };
    }

    function pointOnTrack(track, distance) {
      let remaining = distance % track.total;
      if (remaining < 0) remaining += track.total;
      for (const segment of track.segments) {
        if (remaining <= segment.length) {
          const fraction = remaining / segment.length;
          if (segment.kind === 'line') {
            return {
              x: segment.x1 + (segment.x2 - segment.x1) * fraction,
              y: segment.y1 + (segment.y2 - segment.y1) * fraction,
              angle: segment.angle,
            };
          }
          const angle = segment.a0 + (segment.a1 - segment.a0) * fraction;
          return {
            x: segment.cx + Math.cos(angle) * segment.r,
            y: segment.cy + Math.sin(angle) * segment.r,
            angle: angle + Math.PI / 2,
          };
        }
        remaining -= segment.length;
      }
      return { x: -TRACK_GAP, y: -TRACK_GAP, angle: 0 };
    }

    // Durations in seconds. A scene is picked before reaching its launch zone.
    const scenes = {
      knead: 3.6,
      wash: 3.25,
      nap: 6,
      curl: 10,
      stretch: 2.6,
      yawn: 2.8,
      ponder: 2.3,
      purr: 2.5,
      loaf: 4,
      zoom: 2.85,
      chase: 3,
      butterfly: 3.85,
      yarn: 4.3,
      pom: 8.85,
      bug: 5.4,
      portal: 5.3,
      mirror: 5.9,
      pickle: 4.65,
      tangle: 6.25,
      nose: 5.4,
      nightmare: 7.3,
      fish: 4.2,
      brake: 3.2,
      bubble: 3.5,
      leaf: 4.1,
      dream: 7,
      ufo: 6.4,
      rescue: 3.6,
      spring: 2.65,
      mouse: 6,
      fluff: 2.8,
      flower: 5.2,
      box: 6,
      prints: 6,
      nightcap: 8,
      belly: 3.2,
      wake: 2.4,
      send: 1.2,
      end: 2.25,
      stop: 1.6,
      error: 2.5,
    };
    const tiers = [
      {
        min: 38,
        max: 78,
        kinds: [
          'knead',
          'wash',
          'nap',
          'curl',
          'stretch',
          'yawn',
          'ponder',
          'purr',
          'loaf',
          'zoom',
          'chase',
          'pom',
        ],
      },
      {
        min: 120,
        max: 300,
        kinds: [
          'butterfly',
          'yarn',
          'fish',
          'brake',
          'bubble',
          'leaf',
          'dream',
          'ufo',
          'bug',
          'portal',
          'mirror',
          'pickle',
          'tangle',
          'nose',
          'nightmare',
        ],
      },
      { min: 1200, max: 3600, kinds: ['mouse', 'fluff', 'flower', 'box', 'prints', 'nightcap'] },
    ];
    const between = (min, max) => min + Math.random() * (max - min);
    const choose = (items) => items[Math.floor(Math.random() * items.length)];
    function canStart(kind, track, distance) {
      const top = track.segments[0];
      if (top.kind !== 'line' || top.angle !== 0) return false;
      const length = top.length;
      if (kind === 'zoom' || kind === 'brake') {
        const remaining = length - (distance % (track.total / 2));
        return remaining > 16 && remaining < Math.min(length, kind === 'brake' ? 116 : 56);
      }
      if (['mouse', 'prints', 'purr', 'ponder', 'fluff'].includes(kind)) return true;
      if (kind === 'portal') return distance >= 24 && distance <= length - 102;
      if (kind === 'pickle') return distance >= 42 && distance <= length - 90;
      if (['mirror', 'bug', 'nose', 'tangle', 'nightmare'].includes(kind))
        return distance >= 22 && distance <= length - 62;
      const space = kind === 'ufo' ? 70 : ['butterfly', 'yarn', 'pom'].includes(kind) ? 108 : 26;
      return distance >= 18 && distance <= length - space;
    }

    // Read only status metadata. Never subscribe to message text, tool arguments or drafts.
    function latestTurn(chat) {
      const timeline = chat?.timeline;
      const id = timeline?.turnOrder?.at(-1);
      return id == null ? undefined : timeline.turns?.get(id);
    }

    function chatActivity(chat) {
      const legacy = chat?.legacy;
      if (legacy?.runningCalls?.length) return 'tool';
      const partial = legacy?.partial;
      const turn = latestTurn(chat);
      if (turn && (turn.end || partial?.turn !== turn.turn)) return null;
      switch (partial?.blocks?.at(-1)?.kind) {
        case 'reasoning':
          return 'think';
        case 'text':
          return 'write';
        case 'tool-call':
          return 'tool';
        default:
          return null;
      }
    }

    function interactionKind(snapshot, sessionId) {
      const kind = snapshot?.get(sessionId)?.pendingInteraction?.kind;
      if (kind === 'plan-review') return 'review';
      return kind === 'approval' || kind === 'question' ? kind : null;
    }

    function turnReaction(reason) {
      switch (reason) {
        case 'completed':
          return 'end';
        case 'error':
          return 'error';
        case 'aborted':
        case 'blocked':
        case 'max-tokens':
        case 'interrupted':
          return 'stop';
        default:
          return null;
      }
    }

    // Project onto the actual rounded path, including the seam at the top-left corner.
    function cursorTarget(track, pointer) {
      let start = 0,
        best = Infinity,
        distance = 0;
      for (const s of track.segments) {
        let u, x, y;
        if (s.kind === 'line') {
          const dx = s.x2 - s.x1,
            dy = s.y2 - s.y1;
          u = clamp(((pointer.x - s.x1) * dx + (pointer.y - s.y1) * dy) / (s.length * s.length));
          x = s.x1 + dx * u;
          y = s.y1 + dy * u;
        } else {
          const a = Math.atan2(pointer.y - s.cy, pointer.x - s.cx);
          const relative = a - s.a0;
          u = clamp(Math.atan2(sin(relative), cos(relative)) / (s.a1 - s.a0));
          x = s.cx + s.r * cos(s.a0 + u * (s.a1 - s.a0));
          y = s.cy + s.r * sin(s.a0 + u * (s.a1 - s.a0));
        }
        const gap = Math.hypot(pointer.x - x, pointer.y - y);
        if (gap < best) {
          best = gap;
          distance = start + u * s.length;
        }
        start += s.length;
      }
      const [, inside] = localOffset(pointOnTrack(track, distance), pointer.x, pointer.y);
      return { distance, inside };
    }
    function shortestTurn(distance, total) {
      return distance - total * Math.round(distance / total);
    }

    const HUNT_RADIUS = 108;
    // A deliberate zigzag can also summon the feather from farther away.
    function featherGesture() {
      let start = -Infinity,
        edge,
        direction,
        passes;
      return (x, time) => {
        if (x == null || time - start > 1.25) {
          start = x == null ? -Infinity : time;
          edge = x;
          passes = direction = 0;
          return false;
        }
        const dx = x - edge;
        if (direction * dx > 0) edge = x;
        else if (Math.abs(dx) >= 28) {
          edge = x;
          direction = Math.sign(dx);
          if (++passes === 3) {
            start = -Infinity;
            return true;
          }
        }
        return false;
      };
    }

    function createBehavior() {
      let time = 0,
        since = 0,
        kind = 'run',
        phase = 0.07,
        lastInput = -Infinity,
        lastActivity = 0;
      let pet = false,
        hop = -1,
        strokes = [],
        recent = [];
      let host = {},
        waitingSince = 0,
        observedTurn = null,
        signal = null;
      let settings = readOptions(),
        character = characters[settings.personality];
      let walkLeft = character.walk,
        restUntil = 0,
        curlSince = null,
        workStarted = 0,
        scenesAfter = 0,
        restStyle = 'loaf',
        signalUntil = 0;
      let hour = new Date().getHours(),
        checkClock = 20;
      const quiet = () => settings.pace === 'quiet' || (settings.night === 'on' && isNight(hour));
      const factor = () => (settings.events === 'low' ? 2 : settings.events === 'often' ? 0.55 : 1);
      const deadlines = tiers.map((row) => between(row.min, row.max) * factor());
      function scheduleFirst() {
        deadlines[0] = time + between(15, 32) * factor();
        deadlines[1] = time + between(55, 100) * factor();
      }
      scheduleFirst();
      function configure(next) {
        const before = settings;
        settings = { ...settings, ...next };
        character = characters[settings.personality];
        if (settings.events !== before.events) {
          scheduleFirst();
          deadlines[2] = time + between(tiers[2].min, tiers[2].max) * factor();
        }
        if (settings.personality !== before.personality || settings.pace !== before.pace) {
          walkLeft = character.walk;
          restUntil = 0;
        }
        if (settings.petting === 'off') {
          pet = false;
          strokes = [];
          hop = -1;
        }
        if (
          (settings.events === 'off' && tiers.some((row) => row.kinds.includes(kind))) ||
          (quiet() && mobileScenes.has(kind))
        )
          set('rest');
      }
      const wave = featherGesture();
      let playful = mousePlay.read();
      let lure = null,
        caught = null;
      let manual = false;
      let nextHunt = 0;
      let waitingPointer = null;
      let rescueAt = 0,
        cartTravel = 0;
      let blinkAt = between(2, 5),
        earAt = between(2, 6);
      function set(next) {
        if (next === kind) return;
        waitingPointer = null;
        if (next !== 'hunt' && next !== 'spring') {
          if (lure?.cursor) nextHunt = time + 1.1;
          lure = null;
        }
        kind = next;
        since = time;
      }
      function setMousePlay(enabled) {
        playful = enabled;
        waitingPointer = null;
        wave(null, time);
        if (!enabled && lure) set('run');
      }
      // Lets the settings gallery return the cat to a chosen point on the lap
      // without touching timers or the selected move.
      function place(fraction) {
        phase = ((fraction % 1) + 1) % 1;
      }
      // Manual demo mode: a button can make the live cat perform one move on
      // demand. Normal decisions pause, but a cursor or feather chase still
      // resolves. The mount's controller ends the show.
      function beginDemo() {
        manual = true;
        waitingPointer = null;
        wave(null, time);
        lure = null;
        caught = null;
        nextHunt = 0;
        pet = false;
        hop = -1;
      }
      function endDemo() {
        manual = false;
      }
      function tease(pointer, track) {
        waitingPointer = null;
        const elapsed = time - since;
        if (!pointer) {
          wave(null, time);
          if (lure?.cursor && caught === null) set('run');
          return;
        }
        if (kind === 'ufo' && elapsed >= 1.1 && elapsed <= 3.33) {
          const cat = pointOnTrack(track, phase * track.total);
          if (Math.hypot(pointer.x - cat.x - 32, pointer.y - cat.y + 27) <= 16) {
            rescueAt = elapsed;
            wave(null, time);
            set('rescue');
            return;
          }
        }
        if (
          !manual &&
          (!playful ||
            pet ||
            host.running ||
            host.sending ||
            host.request ||
            time - lastInput < 4 ||
            ['send', 'end', 'error', 'stop', 'belly', 'rescue', 'ufo'].includes(kind))
        ) {
          wave(null, time);
          return;
        }
        // Keep a committed jump fixed. Only the live pointer determines whether it lands.
        if (lure?.cursor && kind === 'spring') {
          if (caught !== null) return;
          lure.pointer = pointer;
          if (elapsed >= 0.48 || Math.hypot(pointer.x - lure.aim.x, pointer.y - lure.aim.y) <= 20) return;
        }
        const distance = phase * track.total;
        const cat = pointOnTrack(track, distance);
        const [along, inward] = localOffset(cat, pointer.x, pointer.y);
        const range = Math.hypot(along, inward);
        const onCat = Math.hypot(Math.max(0, Math.abs(along) - 19), Math.max(0, Math.abs(inward) - 15)) <= 4;
        const radius = character.radius || HUNT_RADIUS;
        if (kind === 'run' && range > radius && time >= nextHunt) waitingPointer = pointer;
        if (lure?.cursor || (!lure && time >= nextHunt && range <= radius && !onCat)) {
          const target = cursorTarget(track, pointer);
          if (range <= 190 && target.inside <= 15 && target.inside >= -67) {
            const delta = shortestTurn(target.distance - distance, track.total);
            const facing = Math.abs(delta) < 6 ? lure?.facing || 1 : Math.sign(delta);
            wave(null, time);
            set('hunt');
            caught = null;
            lure = { cursor: true, track, pointer, facing, target: target.distance };
            return;
          }
          if (lure?.cursor) return set('run');
        }
        const top = track.segments[0];
        const valid =
          top.angle === 0 &&
          top.length > 74 &&
          pointer.x >= top.x1 &&
          pointer.x <= top.x2 &&
          pointer.y >= -92 &&
          pointer.y <= -32;
        if (!valid) {
          wave(null, time);
          return;
        }
        if (!lure) {
          if (!wave(pointer.x, time)) return;
          set('hunt');
          caught = null;
        }
        if (caught === null) {
          const target = Math.max(12, Math.min(top.length - 25, pointer.x - top.x1 - 13));
          lure = { target, y: pointer.y };
        }
      }
      function activity(typing = false) {
        lastActivity = time;
        if (typing) {
          lastInput = time;
          scenesAfter = Math.max(scenesAfter, time + 12);
        }
      }
      function touch(value, click = false) {
        if (
          settings.petting === 'off' ||
          host.request ||
          signal ||
          ['error', 'stop', 'end', 'send'].includes(kind)
        ) {
          pet = false;
          return;
        }
        if ((value && !pet) || click) {
          activity();
          strokes = strokes.filter((at) => time - at < 6);
          if (!strokes.length || time - strokes.at(-1) > 0.2) strokes.push(time);
          if (strokes.length >= (character.strokes || 5)) {
            strokes = [];
            set('belly');
          }
        }
        if (click) hop = time;
        pet = value;
      }
      function sync(next) {
        if (host === next) return;
        const previousSignal = signal;
        if (next.running && !host.running) workStarted = time;
        if (host.running && !next.running) {
          // Let the user read a finished reply before starting another scene.
          scenesAfter = Math.max(scenesAfter, time + 15);
          if (settings.pace === 'stroll' && time - workStarted >= 8) {
            restUntil = Math.max(restUntil, time + 15);
            restStyle = 'loaf';
          }
        }
        if (host.running !== next.running || host.mode !== next.mode || host.request !== next.request) {
          waitingSince = time;
        }
        // The running flag and turn/end can arrive in either order. Only react
        // to a turn we actually saw running, never to a historical snapshot.
        if (!next.ready || (next.running && !host.running)) {
          observedTurn = null;
          signal = null;
        }
        if (next.ready && next.running && next.open && next.turn != null) observedTurn = next.turn;
        if (host.ready && next.ready) {
          if (!next.running && next.reason && observedTurn != null && next.turn === observedTurn) {
            signal = turnReaction(next.reason);
            observedTurn = null;
          }
          if (next.failed && !host.failed) {
            signal = 'error';
            observedTurn = null;
          } else if (next.sending && !host.sending) {
            signal = 'send';
          }
          if (signal || host.running !== next.running || host.request !== next.request) {
            activity();
            if (signal === 'send') lastInput = -Infinity;
          }
        }
        if (signal && signal !== previousSignal) signalUntil = time + 4;
        host = next;
      }
      function randomScene(track, distance) {
        if (settings.events === 'off' || time < scenesAfter) return false;
        for (let tier = tiers.length - 1; tier >= 0; tier--) {
          if (time < deadlines[tier]) continue;
          const row = tiers[tier];
          const pool = row.kinds.filter(
            (id) =>
              !recent.includes(id) &&
              (id !== 'nightcap' || isNight(hour)) &&
              (!quiet() || !mobileScenes.has(id)) &&
              canStart(id, track, distance),
          );
          const id = chooseScene(pool, character);
          if (!id) continue;
          recent = [id, ...recent.slice(0, 2)];
          deadlines[tier] = time + between(row.min, row.max) * factor();
          deadlines[0] = Math.max(deadlines[0], time + scenes[id] + 12);
          set(id);
          return true;
        }
        return false;
      }
      function decide(track, distance) {
        const done = time - since >= (scenes[kind] ?? 0);
        if (time >= checkClock) {
          hour = new Date().getHours();
          checkClock = time + 20;
        }
        if (!manual) {
          if (signal && time > signalUntil) signal = null;
          if (host.ready && host.request) {
            pet = false;
            hop = -1;
            return set(host.request);
          }
          if (signal) {
            const cue = signal;
            signal = null;
            signalUntil = 0;
            if (cue !== 'send' || settings.work === 'on') {
              pet = false;
              hop = -1;
              return set(cue);
            }
          }
          if (
            ['error', 'end', 'stop'].includes(kind) &&
            !done &&
            (!host.running || (kind === 'error' && host.failed))
          )
            return;
          if (kind === 'send' && !done && !host.mode && settings.work === 'on') return;
          if (kind === 'belly' && !done) return;
          if (pet) return set('pet');
          if (time - lastInput < 4) return set('typing');
          if ((host.sending || host.running) && settings.work === 'off') return set('rest');
          if (host.sending) return set('wait');
          if (host.running) return set(host.mode || (time - waitingSince > 50 ? 'doze' : 'wait'));
        }
        if (lure?.cursor) {
          if (track !== lure.track) return set('run');
          if (kind === 'hunt') {
            if (time - since > 7) return set('run');
            const gap = shortestTurn(lure.target - distance, track.total);
            if (time - since >= 0.28 && Math.abs(gap) <= 14) {
              const { x, y } = lure.pointer;
              const [, dy] = localOffset(pointOnTrack(track, distance), x, y);
              lure.aim = { x, y };
              lure.reach = Math.min(58, Math.max(3, -dy + 3));
              set('spring');
            }
            return;
          }
          if (caught === null && time - since >= 0.8) {
            caught = Math.hypot(lure.pointer.x - lure.aim.x, lure.pointer.y - lure.aim.y) <= 16;
          }
        } else if (kind === 'hunt' || kind === 'spring') {
          const top = track.segments[0];
          if (!lure || top.angle !== 0 || lure.target > top.length - 25) return set('run');
          if (kind === 'hunt') {
            if (time - since > 7) return set('run');
            if (Math.abs(distance - lure.target) < 8) set('spring');
            return;
          }
          // The jump is committed. Moving the feather before the apex changes the ending.
          if (caught === null && time - since >= 0.8) caught = Math.abs(distance - lure.target) <= 19;
        }
        if (manual) return;
        if (kind === 'idle') {
          if (time - lastActivity < 180) return set('wake');
          return;
        }
        if (scenes[kind] && !done) return;
        if (time - lastActivity >= 180) return set('idle');
        if (randomScene(track, distance)) return;
        if (quiet()) return set('rest');
        if (settings.pace === 'stroll') {
          if (time < restUntil) return set('rest');
          if (restUntil) {
            restUntil = 0;
            walkLeft = character.walk * between(0.75, 1.3);
          }
          const top = track.segments[0];
          if (walkLeft <= 0 && (canStart('nap', track, distance) || top.length < 52 || top.angle !== 0)) {
            restUntil = time + between(...character.rest);
            restStyle = settings.personality === 'lazy' || Math.random() < 0.25 ? 'nap' : 'loaf';
            return set('rest');
          }
        }
        set('run');
      }
      function tick(dt, track) {
        time += dt;
        decide(track, phase * track.total);
        // Consume a stationary target once when patrol brings it into range.
        if (waitingPointer && kind === 'run') {
          const cat = pointOnTrack(track, phase * track.total);
          if (
            Math.hypot(cat.x - waitingPointer.x, cat.y - waitingPointer.y) <=
            (character.radius || HUNT_RADIUS)
          ) {
            tease(waitingPointer, track);
          }
        }
        const e = time - since;
        const is = (id) => id === kind;
        const pom = is('pom') ? pomPose(e) : null;
        const amount = (id, d = 0.35) => (is(id) ? ease(e / d) * ease((scenes[id] - e) / d) : 0);
        const pounce = is('butterfly') ? lift((e - 1.22) / 0.68) : is('bubble') ? lift((e - 1.45) / 0.52) : 0;
        const jump = lift((time - hop) / 0.5);
        const personality = settings.personality;
        const leap = pom
          ? pom.leap
          : is('spring')
            ? lift((e - 0.48) / 0.64)
            : is('ufo')
              ? lift((e - 2.1) / 0.58)
              : 0;
        let speed = 0;
        switch (kind) {
          case 'hunt': {
            if (lure.cursor) {
              const gap = shortestTurn(lure.target - phase * track.total, track.total);
              if (e >= 0.28)
                speed = Math.sign(gap) * Math.min(282, Math.max(0, Math.abs(gap) - 12) / (dt || 1));
              break;
            }
            const ahead = (lure.target - phase * track.total + track.total) % track.total;
            speed = Math.min(Math.max(310, track.total / 3.2), ahead / (dt || 1));
            break;
          }
          case 'run':
            speed = SPEED * (settings.speed === 'slow' ? 0.72 : settings.speed === 'fast' ? 1.3 : 1);
            walkLeft -= dt;
            break;
          case 'zoom':
            speed =
              SPEED * (ZOOM_FACTOR * ease((e - 0.46) / 0.24) - (ZOOM_FACTOR - 1) * ease((e - 2.32) / 0.53));
            break;
          case 'brake':
            speed = 155 * (1 - ease((e - 0.34) / 0.46));
            break;
          case 'mouse':
            speed = track.total / scenes.mouse;
            break;
          case 'prints':
            speed = 77;
            break;
          case 'tool':
            speed = quiet() ? 0 : settings.pace === 'patrol' ? 63 : 63 * (1 - ease((e - 2.1) / 0.55));
            break;
          case 'send':
            speed = quiet() ? 0 : 166 * amount('send', 0.18);
            break;
          case 'yarn':
            speed = 32 * amount('yarn') * (0.6 + 0.4 * sin(e * 5));
            break;
          case 'butterfly':
            speed = pounce * 139;
            break;
        }
        if (is('pickle')) speed = (64 * (ease((e - 2.6) / 1.1) - ease((e - dt - 2.6) / 1.1))) / (dt || 1);
        const stride = is('portal')
          ? portalShift(e) - portalShift(e - dt)
          : pom
            ? pom.run - pomTravel(e - dt)
            : speed * dt;
        cartTravel = is('tool') ? cartTravel + stride : 0;
        phase = (phase + stride / track.total) % 1;
        if (phase < 0) phase += 1;
        if (time > blinkAt + 0.15) blinkAt = time + between(2, 5);
        if (time > earAt + 0.32) earAt = time + between(2, 6);
        const stretch =
          amount('stretch', 0.85) +
          (is('wake') ? ease((e - 0.48) / 0.68) * ease((scenes.wake - e) / 0.8) : 0);
        const rest = is('rest')
          ? ease(e / 0.65) * (quiet() || !restUntil ? 1 : ease((restUntil - time) / 0.6))
          : 0;
        const cozy = personality === 'lazy' || (settings.night === 'on' && isNight(hour));
        const sleepy = cozy || restStyle === 'nap';
        // Tuck the feet first. Unwind before the wake-up stretch, but yield to DSH immediately.
        const curling = is('idle') || is('curl') || (is('rest') && cozy);
        if (curling) curlSince ??= time;
        else if (!is('wake')) curlSince = null;
        const asleepFor = (is('wake') ? since : time) - (curlSince ?? -Infinity);
        const remaining = is('curl')
          ? scenes.curl - e
          : is('rest') && !quiet() && restUntil
            ? restUntil - time
            : Infinity;
        const curl =
          curling || is('wake')
            ? ease((asleepFor - 0.36) / 1.12) *
              (is('wake') ? 1 - ease(e / 0.52) : ease((remaining - 0.34) / 0.94))
            : 0;
        const nap =
          (is('nightmare')
            ? ease(e / 0.65) * ease((4.23 - e) / 0.26) + ease((e - 5.9) / 0.6) * ease((7.3 - e) / 0.48)
            : 0) +
          (sleepy ? rest : 0) +
          amount('curl', 0.67) +
          (is('wake') ? ease(asleepFor / 0.85) * (1 - ease((e - 0.29) / 0.48)) : 0) +
          amount('nap', 0.63) +
          amount('dream', 0.75) +
          amount('nightcap', 0.75) +
          (is('idle') ? ease(asleepFor / 0.85) : is('doze') ? ease(e / 0.85) : 0);
        const loaf =
          (!sleepy ? rest : 0) +
          amount('loaf') +
          amount('box') +
          amount('stop', 0.45) +
          (is('typing') ? ease(e / 0.38) : 0);
        const look =
          amount('bug') * 0.8 +
          amount('nose') * (1 - ease((e - 1) / 1.2)) +
          amount('mirror') * (0.5 + 0.45 * sin(e * 3)) +
          amount('butterfly') * (0.72 + 0.27 * sin(e * 5)) +
          amount('ponder') +
          amount('leaf') +
          amount('bubble') +
          amount('ufo') * (ease((e - 0.8) / 0.7) - ease((e - 4.5) / 0.6)) +
          (is('rescue') ? 1 - ease((e - 0.7) / 0.45) : 0) +
          (is('spring') ? 1 - ease((e - 0.8) / 0.52) : is('hunt') && lure.cursor ? 0.72 : 0) +
          (is('think') ? 0.7 + 0.45 * sin(e * 2) : 0) +
          (is('question') || is('approval') ? 0.85 + 0.2 * sin(e * 3) : 0) +
          (is('wait') ? 0.5 + 0.3 * sin(e * 2) : 0);
        const crouch = is('zoom')
          ? lift(e / 0.56)
          : is('butterfly')
            ? lift((e - 0.54) / 0.7)
            : is('brake')
              ? lift((e - 0.35) / 0.86)
              : 0;
        const surprise = is('bug')
          ? lift((e - 1.02) / 0.62)
          : is('mirror')
            ? lift((e - 3.32) / 0.6)
            : is('nose')
              ? lift((e - 3.57) / 0.38) * 0.55
              : is('nightmare')
                ? lift((e - 4.12) / 0.67)
                : is('pickle')
                  ? 1.7 * lift((e - 1.99) / 0.66)
                  : 0;
        const bounce = is('end') ? lift((e - 0.44) / 0.64) : is('fluff') ? lift(e / 0.4) : surprise;
        const roll = amount('belly', 0.62);
        const turn = amount('chase', 0.6) + (is('pickle') ? lift((e - 1.13) / 1.47) : 0);
        const point = pointOnTrack(track, phase * track.total);
        const cart = is('tool') ? pointOnTrack(track, phase * track.total - 36) : null;
        return {
          kind,
          personality,
          scale: settings.size === 'small' ? 0.84 : settings.size === 'large' ? 1.2 : 1,
          cart,
          cartTravel,
          pom,
          rescueAt,
          facing: lure?.facing || 1,
          cursor: lure?.cursor ? { ...lure.pointer, caught } : null,
          feather:
            lure && !lure.cursor ? { x: track.segments[0].x1 + lure.target + 13, y: lure.y, caught } : null,
          e,
          point,
          distance: phase * track.total,
          t: time,
          moving: pom
            ? (e > 1.4 && e < 1.85) || (e > 2.85 && e < 3.48)
            : speed !== 0 && !is('butterfly') && !is('yarn'),
          pet:
            is('pet') || is('purr') || roll > 0 || (is('spring') && caught) || (is('rescue') && e > 0.95)
              ? 1
              : 0,
          nap,
          curl,
          loaf,
          stretch,
          look,
          crouch:
            crouch +
            (pom?.crouch || 0) +
            (is('hunt') && lure.cursor
              ? lift(e / 0.28)
              : is('spring')
                ? lift(e / 0.48)
                : is('ufo')
                  ? lift((e - 1.62) / 0.48)
                  : 0),
          roll,
          turn,
          washAmt: amount('wash'),
          knead:
            amount('knead') + (is('write') ? 0.28 : 0) + (is('pet') && personality === 'sweet' ? 0.68 : 0),
          yawn: amount('yawn', 1),
          fluff:
            amount('fluff') +
            (is('pickle') ? lift((e - 1.8) / 1.6) : 0) +
            (personality === 'shy' && is('hunt') ? lift(e / 0.5) : 0) +
            (is('ufo') ? lift((e - 4.32) / 1.4) : is('spring') && caught === false ? lift((e - 1) / 1.1) : 0),
          blink:
            time > blinkAt ||
            (is('nose') && e > 3.42 && e < 3.97) ||
            (personality === 'aloof' && is('rest') && e % 9 > 8.25),
          ear: lift((time - earAt) / 0.32),
          jump: jump + pounce + bounce + leap,
          height: jump * 8 + pounce * 14 + bounce * 9 + leap * (lure?.reach || 14),
          opacity: is('rescue') ? ease((scenes.rescue - e) / 0.25) : scenes[kind] ? amount(kind, 0.22) : 1,
        };
      }
      // `force`, `place` and the demo hooks let the settings gallery and its
      // Trigger now buttons replay a move on a dedicated or live instance.
      return {
        tick,
        touch,
        sync,
        activity,
        tease,
        setMousePlay,
        configure,
        force: set,
        place,
        beginDemo,
        endDemo,
      };
    }

    const { sin, cos, PI } = Math;
    const clamp = (n) => Math.max(0, Math.min(1, n));
    const ease = (n) => 0.5 - 0.5 * cos(PI * clamp(n));
    const lift = (n) => sin(PI * clamp(n));
    const around = (x, y, a, sx = 1, sy = 1) =>
      `translate(${x} ${y}) rotate(${a}) scale(${sx} ${sy}) translate(${-x} ${-y})`;
    const move = (node, value) => node.setAttribute('transform', value);
    const show = (node, on) => {
      const value = on ? '' : 'none';
      if (node.style.display !== value) node.style.display = value;
    };
    // The ball and the cat share a distance origin. Subtract the cat's travel so the ball
    // stays on the border even when the cat accelerates and leaps above it.
    function pomTravel(e) {
      return 9 * ease((e - 1.4) / 0.45) + 30 * ease((e - 2.85) / 0.63) + 27 * ease((e - 3.48) / 0.62);
    }
    function pomPose(e) {
      const pulse = (start, duration) => lift((e - start) / duration);
      const burst = (start, end) => ease((e - start) / 0.16) * ease((end - e) / 0.18);
      const bounce = (start, duration) => {
        const t = clamp((e - start) / duration);
        return 4 * t * (1 - t);
      };
      const hug = ease((e - 4.02) / 0.63) * ease((scenes.pom - e) / 0.58);
      const power = burst(4.7, 5.94) + burst(6.22, 7.58);
      const kick = power * sin((e - 4.7) * PI * 7);
      const hit = kick * kick;
      const run = pomTravel(e);
      const push = clamp((e - 2.24) / 1.64);
      const ball = 23 + 16 * (1 - ease(e / 0.77)) + 9 * ease((e - 1.04) / 0.48) + 46 * push * (2 - push);
      const air =
        16 * (1 - clamp(e / 0.48) ** 2) +
        5 * bounce(0.48, 0.32) +
        3 * bounce(1.04, 0.39) +
        14 * bounce(2.24, 0.69) +
        6 * bounce(2.93, 0.48) +
        2 * bounce(3.41, 0.32);
      return {
        run,
        hug,
        kick,
        hit,
        tap: pulse(0.8, 0.48) + pulse(1.94, 0.6),
        crouch: pulse(2.42, 0.45) + pulse(4.04, 0.46),
        leap: pulse(3.48, 0.62),
        x: 38 + 2 * (ball - run) * (1 - hug) + (-5 + 3 * hit) * hug,
        y: 36 - 2 * air - 2 * hit,
        spin: (ball - 23) * 7.65 - 95 * hug + 14 * kick,
        squash: 0.14 * (pulse(0.42, 0.12) + pulse(2.87, 0.12) + pulse(3.35, 0.12)) - 0.12 * hit,
        heart: pulse(7.45, 1.15),
      };
    }

    // Draw a separate pair of bent hind legs and two grasping paws over the pom-pom.
    // The usual four walking legs stay intact for a clean return to the running gait.
    function pomArt(svg, c) {
      const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('data-part', 'pom');
      const limb = (id, far = false) => `<g data-limb="${id}">
        <path stroke-width="12"/><path stroke="${far ? c.far : c.leg || c.fur}" stroke-width="8"/>
        <g><ellipse rx="5.7" ry="5.1" fill="${far ? c.farSock || c.far : c.sock || c.leg || c.fur}" stroke-width="2"/>
        <path d="M-1.6 -2.7V-4M1.6 -2.7V-4" stroke-width="1.2"/></g></g>`;
      layer.innerHTML = `<g data-ball="">
        <path d="M-14 -5Q-16 -11 -9 -11Q-7 -17 -2 -14Q2 -18 6 -13Q12 -15 12 -8Q18 -6 14 0Q18 5 12 8Q12 14 6 13Q2 18 -2 14Q-9 17 -10 11Q-17 11 -14 5Q-19 0 -14 -5Z" fill="#ff879d" stroke="#963957"/>
        <path d="M-11 -4Q-11 -10 -5 -8Q-3 -14 1 -10Q7 -13 8 -7Q12 -6 9 -2Q4 -5 1 0Q-5 -2 -7 3Q-14 3 -11 -4" fill="#ffbec4" stroke="none"/>
        <path d="M-8 -4L-6 -6M-1 -7L2 -8" stroke="#fff6df" stroke-width="3"/>
        <path d="M-8 8Q-4 5 -2 9Q1 5 5 7M6 1L9 -1" stroke="#c64c76" stroke-width="2"/></g>
        ${limb('back-far', true)}${limb('back-near')}${limb('hold')}${limb('hug')}
        <path stroke="#e49836" stroke-width="2.4" d="M0 -4L-5 -10M-4 0L-12 -2M-3 4L-8 7"/>
        <path fill="#ff8095" stroke="#a63d61" stroke-width="1.6" d="M0 6C-14 -2 -5 -10 0 -5C5 -10 14 -2 0 6Z"/>`;
      svg.append(layer);
      const [ball, far, near, upper, lower, sparks, heart] = layer.children;
      function bend(node, fromX, fromY, kneeX, kneeY, x, y, angle, scale) {
        const [border, fur, paw] = node.children;
        const path = `M${fromX} ${fromY}Q${kneeX} ${kneeY} ${x} ${y}`;
        border.setAttribute('d', path);
        fur.setAttribute('d', path);
        move(paw, `translate(${x} ${y}) rotate(${angle})`);
        move(node, around(fromX, fromY, 0, scale, scale));
      }
      return (p) => {
        show(layer, !!p.pom);
        if (!p.pom) return;
        const { x, y, spin, hug, kick, hit, tap, squash, heart: love } = p.pom;
        const cy = y + 2 * p.height;
        const size = ease(p.e / 0.22) * ease((scenes.pom - p.e) / 0.55);
        move(
          ball,
          `translate(${x} ${cy + 14 * squash}) scale(${size * (1 + squash)} ${size * (1 - squash)}) rotate(${spin})`,
        );
        for (const [leg, sign] of [
          [far, -1],
          [near, 1],
        ]) {
          const extension = sign * kick;
          bend(
            leg,
            6,
            37 + sign * 5,
            -3 + 10 * extension,
            37 + sign * 15,
            13 + 9 * extension,
            36 + sign * 6,
            85 - sign * 26 * extension,
            hug,
          );
        }
        const grab = (1 - hug) * tap;
        bend(upper, 53, 35, 51, 20, 39, 25 - hit, -63, hug);
        bend(
          lower,
          51,
          40,
          52 + 10 * grab,
          54 - 7 * grab,
          41 + 28 * grab,
          45 - 4 * grab - hit,
          -84 + 172 * grab,
          Math.max(hug, Math.min(1, tap * 2)),
        );
        move(
          sparks,
          `translate(${tap > 0.6 ? 86 : 17} 17) scale(${Math.max(hit, Math.max(0, tap - 0.7) * 3)})`,
        );
        move(heart, `translate(66 ${6 - 6 * love}) scale(${love})`);
      };
    }

    function kitten(where, id = currentSkin()) {
      const c = SKINS[id];
      where.dataset.skin = id;
      where.innerHTML = catArt(id);
      if (id === 'black') where.firstElementChild.style.filter = 'drop-shadow(0 0 1px #fff9)';
      const part = (name) => where.querySelector('[data-part="' + name + '"]');
      const feet = [17, 49, 21, 45].map((x, i) => {
        const foot = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const far = i < 2;
        // Swing the inner group so CSS never replaces the outer pose transform.
        const pair = i === 1 || i === 2 ? 'a' : 'b';
        foot.innerHTML = `<g data-leg="${pair}"><path d="M-4 0L-4.4 9C-4.4 14 5.9 14 5 9Q5 7 3.7 6L4 0" fill="${far ? c.far : c.leg || c.fur}"/><path d="M-3.1 7Q-3.9 11.7 0 11.6Q5.5 11.5 3 7" stroke="none" fill="${far ? c.farSock || c.far : c.sock || c.leg || c.fur}"/></g>`;
        part(far ? 'legs' : 'front').append(foot);
        return { x, foot };
      });
      const [head, ears, tail, body, eyes, smile, wash, mouth, hat, cap] = [
        'head',
        'ears',
        'tail',
        'body',
        'eyes',
        'smile',
        'wash',
        'mouth',
        'hat',
        'cap',
      ].map(part);
      const wrap = part('wrap'),
        haunch = part('haunch');
      let drawPom;
      return (p) => {
        const {
          t,
          e,
          kind,
          moving,
          nap,
          curl = 0,
          loaf,
          stretch,
          washAmt,
          knead,
          crouch,
          look,
          pet,
          jump,
          fluff,
          turn,
          roll,
        } = p;
        if (p.pom && !drawPom) drawPom = pomArt(where.firstElementChild, c);
        if (drawPom) drawPom(p);
        const { hug = 0, hit = 0, kick = 0, tap = 0 } = p.pom || {};
        const tuck = loaf + nap;
        const gait = moving ? (kind === 'zoom' || kind === 'hunt' ? 'zoom' : 'run') : '';
        if (where.dataset.gait !== gait) where.dataset.gait = gait;
        const settled = kind === 'rest' || kind === 'idle' || kind === 'doze';
        const breath = sin(t * 1.62);
        const bob = moving
          ? 0
          : sin(t * (pet ? 8 : settled ? 1.85 : 3.2)) * 0.58 * (1 - curl) - 0.32 * curl * breath;
        const sweep = ease((curl - 0.12) / 0.88);
        show(wrap, sweep > 0);
        show(haunch, curl > 0.1);
        if (curl > 0) {
          haunch.setAttribute('opacity', String(curl * 0.75));
          move(wrap, around(10, 32, 1.5 + (1 - sweep) * 23, sweep, 0.45 + 0.55 * sweep));
        }
        const low = tuck * 6 + crouch * 4 + knead * 2.2;
        const stalking = p.cursor?.caught === null;
        if (stalking) {
          const [dx, dy] = localOffset(p.point, p.cursor.x, p.cursor.y);
          const gaze = Math.atan2(dy + p.height, dx * p.facing);
          move(eyes, `translate(${1.65 * cos(gaze)} ${1.65 * sin(gaze)}) ` + around(53, 25, 0, 1.07, 1.2));
        } else if (kind === 'nose')
          move(eyes, around(53, 25, 0, 1 - 0.36 * ease((e - 1.65) / 0.65) * ease((4.1 - e) / 0.55), 1));
        else if (eyes.hasAttribute('transform')) eyes.removeAttribute('transform');
        const peek = kind === 'box' ? loaf * 9 : 0;
        const scrub = sin(e * 11);
        const wiggle = turn * sin(e * 10);
        const shake =
          kind === 'tangle'
            ? 12 * sin(e * 19) * lift((e - 2.48) / 2.8)
            : kind === 'bug'
              ? 13 * sin(e * 24) * lift((e - 2.94) / 1.44)
              : kind === 'nose'
                ? 17 * lift((e - 3.31) / 0.5)
                : kind === 'leaf' && e > 2.2 && e < 3.3
                  ? 10 * sin(e * 22)
                  : 0;
        const tilt =
          kind === 'error'
            ? 10
            : kind === 'review'
              ? 5 + 5 * sin(e * 2)
              : kind === 'write'
                ? 3 + 2 * sin(e * 6)
                : 0;
        move(
          body,
          `translate(${-5 * hug - hit + 1.5 * curl} ${bob + low + 3 * hug - 1.6 * curl}) ` +
            around(
              29,
              44,
              look * 2 + stretch * 13 + wiggle * 7 + hug * 5 + kick * 3,
              1 + 0.05 * tuck + 0.12 * stretch + 0.12 * hug,
              1 - tuck * 0.18 - 0.1 * crouch + 0.13 * fluff - 0.06 * hug + curl * (0.52 + 0.034 * breath),
            ),
        );
        move(
          tail,
          around(
            17,
            37,
            (settled ? 4 : 9) * sin(t * (stalking ? 17 : pet ? 8 : settled ? 1.2 : 4.3)) -
              33 * tuck +
              12 * crouch +
              turn * 35 -
              10 * stretch -
              30 * hug +
              kick * 9,
            (1 + fluff * 0.3) * (1 - ease(curl * 1.7)),
            (1 + fluff * 0.4) * (1 - ease(curl * 1.7)),
          ),
        );
        move(
          head,
          (curl ? around(50, 35, 19 * curl, 1 - 0.085 * curl, 1 - 0.085 * curl) + ' ' : '') +
            `translate(${-tuck * 3 + stretch * 4 - 17 * turn + 10 * hug + hit - 5 * curl} ${bob + low + nap * 4 - 0.9 * curl - 3 * look + pet * 1.6 + washAmt * 1.5 * scrub + 4 * stretch - 7 * turn - 4 * p.yawn - peek + 3 * hug + 2 * tap}) ` +
            around(
              53,
              36,
              -10 * look +
                8 * pet +
                washAmt * (-8 + scrub * 4) +
                nap * 8 +
                knead * 3 * sin(e * 10) +
                shake +
                tilt -
                20 * turn +
                wiggle * 9 +
                32 * hug +
                4 * kick +
                7 * tap,
            ),
        );
        move(
          ears,
          around(53, 18, 3 * look, 1, 1 - 0.19 * nap - 0.24 * p.ear - (kind === 'error' ? 0.52 : 0)),
        );
        const closed =
          nap > 0.42 ||
          pet > 0.1 ||
          washAmt > 0.3 ||
          knead > 0.3 ||
          (p.blink && !stalking) ||
          p.yawn > 0.4 ||
          (hug > 0.75 && e > 7.43) ||
          kind === 'end';
        show(eyes, !closed);
        show(smile, closed);
        if (closed)
          smile.setAttribute(
            'd',
            nap > 0.4 ? 'M42 25Q45 28 48 25M59 25Q62 28 65 25' : 'M42 26Q45 22 48 26M59 26Q62 22 65 26',
          );
        show(
          mouth,
          p.yawn > 0.1 ||
            (kind === 'fish' && e > 1.55 && e < 3.1 && sin(e * 17) > 0) ||
            (kind === 'end' && e > 0.48 && e < 1.65 && (e < 0.94 || sin(e * 18) > 0)) ||
            (kind === 'ufo' && e > 4.5 && e < 5.7),
        );
        move(mouth, around(54, 32, 0, 1, (kind === 'end' || kind === 'ufo' ? 1 : 0.4) + p.yawn));
        show(hat, kind === 'tool');
        show(cap, kind === 'nightcap');
        show(wash, washAmt > 0.01);
        if (washAmt) move(wash, `translate(${3 * scrub} ${(1 - washAmt) * 17 + 4 * scrub})`);
        feet.forEach(({ x, foot }, i) => {
          const front = i % 2;
          const push = front ? knead * (i === 1 ? 1 : -1) * sin(e * 10) : 0;
          const twitch = kind === 'dream' || roll > 0 ? sin(e * 13 + i * 3) : 0;
          const asking = ['approval', 'question', 'think', 'write', 'rescue'].includes(kind);
          const swat =
            front && kind === 'mirror'
              ? lift((e - 1.45) / 1.14)
              : front && kind === 'bug'
                ? lift((e - 0.88) / 0.72)
                : front && stalking && kind === 'spring'
                  ? 0.66 * jump
                  : front && kind === 'yarn'
                    ? Math.max(0, sin(e * 5))
                    : asking && i === 3
                      ? 0.65 + 0.15 * sin(e * 4)
                      : 0;
          const tilt =
            (front ? -1 : 1) * jump * 39 + push * 11 + twitch * 22 - (front ? stretch * 50 + swat * 70 : 0);
          const up = front ? knead * 2.2 - push * 2.2 : 0;
          move(
            foot,
            `translate(${x + tuck * (front ? -4 : 3) + (front ? stretch * 3 : 0)} ${41 + bob * 0.4 - up + tuck * 6 + stretch * (front ? 4 : -3)}) rotate(${tilt}) scale(1 ${1 - tuck * 0.55})`,
          );
          show(foot, curl < 0.45 && hug < 0.45 && (i !== 3 || (washAmt <= 0.12 && tap < 0.3)));
        });
      };
    }
    const props = {
      typing: '⌨️',
      send: '<svg viewBox="0 0 22 22" fill="#99d6ed" stroke="#315a79" stroke-width="1.6" stroke-linejoin="round"><path d="M1 9 21 2 14 21 10 13Z"/><path d="M10 13 21 2 7 12 6 18Z" fill="#e5f7ff"/></svg>',
      approval:
        '<svg viewBox="0 0 20 20" stroke="#674527" stroke-width="1.8"><path d="M5 10V6a5 5 0 0 1 10 0v4" fill="none"/><rect x="2" y="8" width="16" height="11" rx="3" fill="#ffca54"/><path d="M10 11v5" stroke-width="2.5"/></svg>',
      question:
        '<svg viewBox="0 0 22 22" stroke="#36576b" stroke-width="1.7" stroke-linejoin="round"><path d="M6 1H16Q21 1 21 6V12Q21 17 16 17H10L5 21V17Q1 16 1 12V6Q1 1 6 1Z" fill="#cef1ff"/><path d="M8 7C8 3 15 3 14 7Q14 8 11 10V11M11 13V15" stroke-width="2.4" fill="none"/></svg>',
      review:
        '<svg viewBox="0 0 20 22" stroke="#365c50" stroke-width="1.6" stroke-linejoin="round"><rect x="2" y="3" width="16" height="18" rx="2" fill="#ecfff5"/><rect x="6" y="1" width="8" height="5" rx="1" fill="#8bd4b7"/><path d="M5 10h10M5 14h10M5 18h6"/></svg>',
      stop: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f0eadd" stroke="#76614e" stroke-width="1.6"/><path stroke="#76614e" stroke-width="3" d="M7 6v8M13 6v8"/></svg>',
      butterfly:
        '<svg viewBox="0 0 22 20" stroke="#30544f" stroke-width="1.5"><path fill="#78cfc0" d="M11 10C-3-10-1 11 6 11C-2 18 11 20 11 10C12 20 24 18 16 11C23 11 25-10 11 10Z"/><path d="M11 7v7"/></svg>',
      pet: '<svg viewBox="0 0 20 20"><path fill="#ec6575" stroke="#a63a4d" d="M10 18C-10 5 5-3 10 5C15-3 30 5 10 18Z"/></svg>',
      nap: 'z Z',
      ponder: '?',
      zoom: '!',
      brake: '!!',
      wait: '···',
      fluff: '!',
      error:
        '<svg viewBox="0 0 20 20"><path d="M10 2Q-1 17 10 17Q21 17 10 2Z" fill="#93d8ed" stroke="#316f84" stroke-width="1.6"/></svg>',
      yarn: '<svg viewBox="0 0 20 20" fill="none" stroke="#8d424b" stroke-width="1.5"><circle cx="10" cy="10" r="9" fill="#ffadac"/><path d="M1 9Q7 10 9 19M2 5Q9 7 13 18M7 7L12 2M10 10L17 4M13 14L19 9"/></svg>',
      fish: '<svg viewBox="0 0 22 16"><path d="M2 8Q8 -2 16 6L21 3V13L16 10Q8 18 2 8Z" fill="#8bc4d9" stroke="#325765" stroke-width="1.6"/><circle cx="7" cy="7" r="1.25" fill="#254550"/></svg>',
      leaf: '<svg viewBox="0 0 20 20" stroke="#517236" stroke-width="1.6"><path d="M4 15Q1 3 18 2Q18 18 4 15Z" fill="#afd878"/><path d="M1 18L13 7"/></svg>',
      flower:
        '<svg viewBox="0 0 20 20"><path d="M10 8Q14 13 9 20" stroke="#52794b" fill="none" stroke-width="2"/><path d="M10 3C16 -2 20 5 16 8C21 14 14 17 10 13C5 17 -1 13 4 8C-1 3 6 -2 10 3Z" fill="#ffb0bc" stroke="#993c51" stroke-width="1.4"/><circle cx="10" cy="8" r="3" fill="#ffe187"/></svg>',
      mouse:
        '<svg viewBox="0 0 20 20" fill="#c9bcc4" stroke="#61495a" stroke-width="1.6"><circle cx="4" cy="6" r="4"/><circle cx="16" cy="6" r="4"/><path d="M3 11Q10 -2 17 11L10 18Z"/><path d="M7 10V12M13 10V12M8 16H12"/></svg>',
      bubble:
        '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#b9e8f9" fill-opacity=".68" stroke="#539bb6" stroke-width="1.5"/><path d="M4 9Q5 4 10 4" fill="none" stroke="white" stroke-width="2"/></svg>',
      box: '<svg viewBox="0 0 42 20"><path fill="#cf9358" stroke="#74462a" stroke-width="1.5" d="M4 2H38V19H4Z"/><path d="M4 2H38L41 9H1Z" fill="#ffda98" stroke="#74462a" stroke-width="1.5"/><path d="M18 2H24V9H18Z" fill="#fff3ca"/></svg>',
    };
    Object.assign(props, {
      curl: props.nap,
      doze: props.nap,
      idle: props.nap,
      nightcap: props.nap,
      purr: props.pet,
      belly: props.pet,
      dream: props.fish,
    });
    // Local coordinates are in CSS pixels, with (0, 0) at the centre of the cat.
    // Build the layers once per scene and move the individual parts on subsequent frames.
    const star =
      '<path d="M0 -5 1.5 -1.6 5 0 1.5 1.4 0 5 -1.5 1.4 -5 0 -1.5 -1.6Z" fill="#ffde68" stroke="#b46329" stroke-width=".9"/>';
    const goldfish = `<g stroke="#91472e" fill="#ffb638" stroke-width="1.15">
      <path d="M-9 0Q-6 -7 0 -5L4 -7 3 -4 6 -2Q12 -7 10 -3L9 0Q13 7 6 2Q-3 9 -9 0Z"/>
      <path d="M-2 -4Q2 0 -2 4" fill="#fff5d0" stroke="#fff5d0" stroke-width="2.5"/>
      <circle cx="-5" cy="-1" r=".9" fill="#513341" stroke="none"/></g>`;
    const constellation = [
      [17, -8],
      [23, -15],
      [32, -14],
      [41, -5],
      [41, -17],
      [32, -8],
      [23, -6],
      [17, -8],
    ];
    const gems = ['#7ce1ca', '#ffacbc', '#ffda61'].map(
      (fill) =>
        `<path stroke="#624773" fill="${fill}" d="M-5 -1 -2 -5 3 -5 5 -1 0 5Z M-5 -1H5 M-2 -5 0 -1 3 -5" stroke-width=".9"/>`,
    );
    const feather = `<g stroke-width="1.1"><path d="M0 -4Q-12 -6 -8 9Q0 8 0 -4" fill="#47c7b7" stroke="#265971"/>
      <path d="M0 -5Q11 -5 6 8Q-2 7 0 -5" fill="#ff8ba8" stroke="#94385f"/>
      <path d="M0 -4 -6 5M1 -4 5 4" fill="none" stroke="#fffbde"/>
      <circle cy="-5" r="3.2" fill="#ffe16d" stroke="#904d34"/><path d="M-1 -4H1" stroke="#904d34"/></g>`;
    const saucer = `<path d="M-10 0C-10 -19 10 -19 10 0Z" fill="#b9eeff" stroke="#435178" stroke-width="1.4"/>
      <path d="M-6 0Q-7 -13 0 -10Q7 -13 6 0Z" fill="#a0df71" stroke="#336754"/>
      <path d="M-3 -8 -2 -6M3 -8 2 -6" stroke="#23413e" stroke-width="1.9"/>
      <ellipse rx="16" ry="4.8" fill="#a18bdf" stroke="#533d7d" stroke-width="1.4"/>
      <path d="M-10 0h.3M0 1h.3M10 0h.3" stroke="#fff799" stroke-width="3"/>`;
    const boxDoor = `<path fill="#cf854a" stroke="#75472e" stroke-width="1.3" d="M-16 -5H16V8H-16Z"/>
      <path fill="#ffcd85" stroke="#75472e" stroke-width="1.3" d="M-16 -5H16L20 1H-20Z"/>
      <path d="M-2 -4H2V7H-2Z" fill="#ffedbd"/><path stroke="#854824" stroke-width="2" d="M-13 4h4"/>`;
    const surprise =
      '<path d="M-2 -6L0 0M1 4v.3M4 -7L4 -1M4 3v.3" fill="none" stroke="#dc6246" stroke-width="2.4"/>';
    const thread =
      '<path stroke="#933657" stroke-width="1.8" fill="none" d="M-8 -1Q-7 -8 1 -7Q8 -5 8 1Q6 8 -2 7Q-9 6 -8 -1" fill-opacity=".9"/>';
    const wings =
      '<path d="M0 0C-12 -16 -14 -1 -5 0C-13 6 -2 10 0 0C3 11 13 6 5 0C15 -1 11 -16 0 0Z" stroke="#493d7c" fill="#af99fc" stroke-width="1.4"/><path d="M-5 -4l.3 .2M5 -4l.3 .2" stroke="#fff8b2" stroke-width="3"/><path stroke="#413c68" stroke-width="1.7" d="M0 -4V2"/>';
    const portalShift = (e) => 76 * ease((e - 1.95) / 1.23);
    function poseTransform(p) {
      const vanish = p.kind === 'portal' ? ease((p.e - 1) / 0.8) * ease((4.22 - p.e) / 0.88) : 0;
      const s = p.scale * (1 - vanish);
      return `translateY(${(1 - s) * 11}px) rotate(${p.roll * 180}deg) scale(${s * p.facing},${s})`;
    }
    const layers = {
      portal: [boxDoor, boxDoor, star, star, star],
      nose: [wings, star, star, star],
      bug: [
        `<g stroke="#47352f" stroke-width="1.1"><path d="M-4 -2L-7 -4M-4 1L-7 2M4 -2L7 -4M4 1L7 2"/><circle cy="-3.4" r="2.7" fill="#4e3842"/><ellipse rx="4.7" ry="4.3" fill="#f06556"/><path d="M0 -4V4M-2 -1v.3M2 1v.3" stroke-width="1.6"/></g>`,
        surprise,
      ],
      pickle: [
        `<path d="M-10 1Q0 4 9 -4C13 -7 16 -1 12 2Q1 9 -11 7C-16 6 -15 -1 -10 1Z" stroke="#33634a" fill="#82c462" stroke-width="1.3"/><path d="M-9 4h1M0 4h1M8 0h1" stroke="#dfff9c" stroke-width="1.4"/>`,
        goldfish,
        surprise,
      ],
      mirror: [
        '<path d="M-14 9Q-16 -17 0 -17Q16 -17 14 9Z" fill="#d7edf9" fill-opacity=".74" stroke="#8770ab" stroke-width="2"/><path d="M-17 10H17" stroke="#77558d" stroke-width="3"/>',
        `<g fill="#756cb2" stroke="#4a427f" stroke-width="1.2"><path d="M-8 8Q-9 2 -5 0Q-12 -2 -9 -12L-4 -8Q0 -10 4 -8L9 -12Q12 -2 5 0Q9 4 8 8Z"/><path stroke="#ffea8b" stroke-width="2.6" d="M-4 -5v1M4 -5v1"/><path d="M-1 -1Q0 0 1 -1" stroke="white"/></g>`,
        '<ellipse rx="4.3" ry="4.6" fill="#9286d4" stroke="#44397c" stroke-width="1.1"/><path d="M-2 -1v.1M0 -2v.1M2 -1v.1M0 1v.3" stroke="#ffe5ee" stroke-width="1.8"/>',
        star,
        surprise,
      ],
      tangle: [
        thread,
        thread,
        thread,
        thread,
        thread,
        thread,
        '<circle r="7" fill="#ff97b1" stroke="#993758" stroke-width="1.3"/><path stroke="#b24267" fill="none" d="M-6 -3Q3 -1 4 6M-6 0Q0 2 1 6M-1 -2L3 -6M3 1L6 -3"/>',
        surprise,
      ],
      nightmare: [
        '<path d="M-13 6C-20 3 -18 -8 -10 -8C-8 -15 6 -14 9 -8C20 -10 20 6 12 6Z" fill="#f4efff" stroke="#8168a2" stroke-width="1.3"/><circle cx="-8" cy="10" r="1.8" fill="#b39bcc"/>',
        goldfish,
        `<path d="M-12 -2Q-10 -6 -3 -5L0 -9 2 -5 9 -1 13 -5V4L9 2Q0 9 -10 4L-5 1 -11 1Z" fill="#689aca" stroke="#2e496c" stroke-width="1.2"/>
         <path fill="white" d="M-11 0H-4L-6 2 -7 1 -9 3Z"/><circle cx="-7" cy="-3" r="1" fill="#28244c"/>`,
        surprise,
      ],
      think: [
        '<path fill="none" stroke="#7d69b4" stroke-width="1.15"/>',
        '<path fill="none" stroke="#925438" stroke-width="2"/>',
        star,
        star,
        star,
        goldfish,
      ],
      write: [
        `<polyline points="${constellation.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#8060c2" stroke-width="1.45"/>`,
        ...constellation.slice(0, -1).map(() => star),
        '<path d="M0 0 1 -5 9 -13 13 -9 5 -1Z" fill="#ffda5c" stroke="#873d31" stroke-width="1.25"/><path d="M7 -11 11 -7" stroke="#ef8379" stroke-width="3"/>',
        goldfish,
      ],
      end: [goldfish, ...Array(9).fill(star)],
      tool: [
        '<path stroke="#985e3a" stroke-width="1.7" fill="none"/>',
        ...gems,
        '<path d="M-11 -4H11L8 5H-8Z" fill="#8897b4" stroke="#413757" stroke-width="1.4"/><path d="M-12 -4H12" stroke="#524663" stroke-width="2.5"/><path d="M-7 -1H7" stroke="#d8f1ff" stroke-width="1.5"/>',
        ...Array(2).fill(
          '<circle r="3.2" fill="#534362" stroke="#382a40"/><path d="M-2 0H2M0 -2V2" stroke="#ffce72" stroke-width="1.2"/>',
        ),
        star,
        star,
      ],
      ufo: [
        '<path d="M-6 0H6L15 30Q0 35 -15 30Z" stroke="#27bea7" stroke-width=".7" fill="#6afbd4" fill-opacity=".38"/>',
        goldfish,
        '<path d="M-9 0H9L12 -4V4L9 0M-3 -3V3M1 -3V3M5 -2V2" fill="#ffede0" stroke="#834b39" stroke-width="1.5"/><circle cx="-7" r="3.6" fill="#fff1d8" stroke="#834b39"/><circle cx="-8" cy="-1" r=".9" fill="#834b39"/>',
        saucer,
        '<path d="M-3 -6 -2 0M-1 4v.2M4 -6 3 0M3 4v.2" stroke="#e55439" stroke-width="2.6"/>',
        star,
        star,
      ],
      rescue: [
        saucer,
        goldfish,
        `<path d="M-10 -13 0 1 10 -13M0 -13V0" fill="none" stroke="#674172" stroke-width="1"/>
        <path d="M-11 -13C-10 -27 10 -27 11 -13Q7 -16 4 -13Q0 -16 -4 -13Q-7 -16 -11 -13Z" fill="#ff86a7" stroke="#83365e" stroke-width="1.2"/>
        <path d="M-4 -14Q0 -30 4 -14Z" fill="#ffedb4"/>
        <path d="M-6 0Q-5 -6 0 -4Q5 -6 6 0Q6 6 0 5Q-6 6 -6 0Z" fill="#a0df71" stroke="#336754" stroke-width="1.1"/>
        <path d="M-3 -1 -2 1M3 -1 2 1" stroke="#23413e" stroke-width="1.7"/>`,
        '<path d="M0 6C-13 -3 -4 -9 0 -4C4 -9 13 -3 0 6Z" fill="#fa7795" stroke="#9c3853" stroke-width="1.2"/>',
        star,
        star,
        star,
      ],
      cursor: [
        '<path d="M-10 -4Q-9 -9 -4 -10M4 10Q9 9 10 4M4 -10Q9 -9 10 -4M-4 10Q-9 9 -10 4" stroke="#e79538" stroke-width="1.6" fill="none"/>',
        '<path d="M-5 -7L7 1 2 2 5 7 1 9 -2 3 -6 6Z" fill="#fff9ea" stroke="#56382e" stroke-width="1.4"/><path d="M-3 -3L2 0 -3 1Z" fill="#ffac54"/>',
      ],
      hunt: ['<path fill="none" stroke="#995193" stroke-width="1.25"/>', feather],
      spring: [
        '<path fill="none" stroke="#995193" stroke-width="1.25"/>',
        feather,
        '<path d="M-7 3 -9 -5 -4 -2 0 -8 4 -2 9 -5 7 3Z" stroke="#92502a" stroke-width="1.2" fill="#ffd355"/><circle cy="-1" r="1.8" fill="#eb5477"/>',
        '<path d="M-4 -4C-3 -10 6 -8 4 -3Q4 -1 0 0V1M0 5V5.2" stroke="#855da8" stroke-width="2.5" fill="none"/>',
        ...Array(6).fill(star),
      ],
    };
    layers.cursorSpring = [...layers.cursor, ...layers.spring.slice(2)];
    function localOffset(point, x, y) {
      const dx = x - point.x,
        dy = y - point.y;
      return [dx * cos(point.angle) + dy * sin(point.angle), dy * cos(point.angle) - dx * sin(point.angle)];
    }
    function animateScene(svg, p) {
      const { kind, e, point, height } = p;
      const parts = svg.children;
      function place(i, x, y, size = 1, angle = 0) {
        move(parts[i], `translate(${x} ${y}) rotate(${angle}) scale(${size})`);
      }
      function line(i, d) {
        parts[i].firstElementChild.setAttribute('d', d);
      }
      function burst(start, count, progress, x, y) {
        for (let i = 0; i < count; i++) {
          const a = PI * (1.04 + (i * 0.92) / (count - 1));
          const r = (i % 2 ? 41 : 30) * (1 - (1 - clamp(progress)) ** 3);
          place(
            start + i,
            x + r * cos(a),
            y + r * sin(a) + 9 * clamp(progress) ** 2,
            lift(progress) * (i % 2 ? 0.7 : 1),
            90 * progress,
          );
        }
      }
      switch (kind) {
        case 'portal': {
          const offset = portalShift(e);
          const rattle = lift((e - 2.5) / 1.1) * sin(e * 26);
          place(0, -offset, 3, ease(e / 0.6) * ease((4 - e) / 0.6), 5 * sin(17 * e) * lift((e - 1) / 1.5));
          place(1, 76 - offset, 3, ease((e - 0.38) / 0.65) * ease((5.24 - e) / 0.65), 7 * rattle);
          for (let i = 0; i < 3; i++) {
            const a = (e - 1.7 - i * 0.18) / 1.5;
            place(2 + i, 76 * ease(a) - offset, -4 - (10 + i * 3) * lift(a), lift(a) * 0.8, 160 * a);
          }
          break;
        }
        case 'nose': {
          const land = ease(e / 2.22),
            off = ease((e - 3.58) / 1.52);
          const x = 40 - 32 * land + 36 * off,
            y = -16 + 16 * land - 24 * off + 5 * sin(e * 6) * (1 - land + off);
          move(parts[0], `translate(${x} ${y}) scale(${0.51 + 0.26 * sin(e * 22)} .64)`);
          burst(1, 3, (e - 3.55) / 0.82, 10, -2);
          break;
        }
        case 'bug': {
          const dive = ease((e - 1.3) / 1.1),
            fly = ease((e - 3.6) / 1.1);
          place(
            0,
            38 - 30 * dive + 39 * fly + sin(e * 12) * (1 - dive),
            5 - 16 * dive - 13 * fly - 11 * lift(dive) + height * (1 - dive),
            0.77,
            27 * sin(e * 6),
          );
          place(1, -8, -19, lift((e - 2.65) / 1.5), -12);
          break;
        }
        case 'pickle': {
          const retreat = ease((e - 2.6) / 1.1);
          place(0, -29 - 64 * retreat, 3 + height, ease((e - 0.74) / 0.66) * ease((4.14 - e) / 0.9), -10);
          place(1, 25 - 12 * ease(e / 1.4), 3 + height, 1 - ease((e - 0.52) / 1.2));
          place(2, -7, -17, lift((e - 1.91) / 1.14), -12);
          break;
        }
        case 'mirror': {
          const appear = ease(e / 0.72) * ease((5.8 - e) / 0.65);
          const paw = lift((e - 1.45) / 1.14) + lift((e - 3.05) / 0.75);
          place(0, 35, 0, appear);
          place(1, 35, 0, appear, 12 * sin(e * 3));
          place(2, 29 - 10 * paw, 6 - 11 * paw, appear, -40 * paw);
          place(3, 19, -6, lift((e - 1.87) / 0.74));
          place(4, 6, -21, lift((e - 3.22) / 1.25), -8);
          break;
        }
        case 'tangle': {
          const wind = ease((e - 0.46) / 2.4);
          for (let i = 0; i < 6; i++) {
            const wrap = ease((e - 0.7 - i * 0.34) / 0.6) * ease((5.72 - i * 0.15 - e) / 0.49);
            move(
              parts[i],
              `translate(${-6 + i * 0.52} ${2 + sin(i * 2) * 2}) rotate(${i * 32 - 81 + sin(e * 17) * 4}) scale(${1.45 * wrap} ${(0.46 + i * 0.05) * wrap})`,
            );
          }
          place(
            6,
            26 - 32 * wind + 14 * sin(wind * 4 * PI) - 26 * ease((e - 4.7) / 1.2),
            3 - 11 * lift(wind),
            0.98,
            wind * 800 + e * 95,
          );
          place(7, 21, -14, lift((e - 2.5) / 1.72));
          break;
        }
        case 'nightmare': {
          const dream = ease((e - 0.62) / 0.8) * ease((4.41 - e) / 0.39);
          const shark = ease((e - 2.72) / 0.55);
          const x = 16 + 3 * sin(e * 3),
            y = -21 + sin(e * 4);
          place(0, x, y, dream);
          place(1, x, y - 2, dream * (1 - shark));
          place(2, x + 2 * sin(e * 12), y - 2, dream * shark, 8 * sin(e * 11));
          place(3, 17, -17, lift((e - 4.26) / 1.2));
          break;
        }
        case 'think': {
          const t = e % 4.6;
          const tug = lift((t - 2) / 1.5);
          const x = 34 + 4 * sin(3 * e),
            y = 0.5 + 2 * sin(5 * e) - 12 * tug;
          const tip = -21 - 7 * tug + 1.4 * sin(e * 3);
          line(0, `M32 ${tip}Q${x + 3} -12 ${x} ${y}`);
          line(1, `M11 6C23 -3 19 ${tip - 2} 32 ${tip}`);
          place(2, x, y, 1.1, 20 * sin(e * 4));
          place(3, 22, -22, 0.5 + 0.28 * sin(e * 5));
          place(4, 42, -15, 0.45 + 0.25 * sin(e * 6));
          place(5, x + 17 - 11 * tug, y + 3, 0.83 * lift((t - 1.14) / 3.2), -12 * sin(e * 8));
          break;
        }
        case 'write': {
          const t = e % 4.8;
          const progress = clamp(t / 3.1) * (constellation.length - 1);
          const i = Math.min(Math.floor(progress), constellation.length - 2);
          const [x, y] = constellation[i].map((v, j) => v + (constellation[i + 1][j] - v) * (progress - i));
          parts[0].firstElementChild.setAttribute(
            'points',
            [...constellation.slice(0, i + 1), [x, y]].map((pair) => pair.join(',')).join(' '),
          );
          const fade = ease((t - 3.62) / 0.43);
          parts[0].style.opacity = 1 - fade;
          for (let j = 0; j < 7; j++) {
            const [cx, cy] = constellation[j];
            place(j + 1, cx, cy, 0.64 * ease((progress - j + 0.3) * 3) * (1 - fade));
          }
          place(8, x, y, 0.82 * ease((3.12 - t) / 0.23), sin(e * 9) * 9);
          place(
            9,
            29 - 8 * fade,
            -10 + 2 * sin(e * 6),
            1.15 * fade * ease((4.8 - t) / 0.35),
            12 * sin(e * 8),
          );
          break;
        }
        case 'end': {
          const bite = ease((e - 0.12) / 0.74);
          place(
            0,
            32 - 24 * bite,
            -8 - 10 * lift(bite) + 10 * bite,
            1.1 * (1 - ease((e - 0.64) / 0.25)),
            -55 * bite,
          );
          burst(1, 9, (e - 0.78) / 1.3, 8, -4);
          break;
        }
        case 'tool': {
          // The hitch and the wheels follow the local tangent, even around corners.
          const [x, y] = localOffset(point, p.cart.x, p.cart.y);
          const a = p.cart.angle - point.angle;
          const wagon = (i, dx, dy, size, turn = 0) =>
            place(
              i,
              x + dx * cos(a) - dy * sin(a),
              y + dx * sin(a) + dy * cos(a),
              size,
              (a * 180) / PI + turn,
            );
          line(0, `M-10 4L${x} ${y}`);
          for (let i = 0; i < 3; i++) {
            const drop = ease((e - i * 1.6) / 0.5);
            wagon(
              1 + i,
              (i - 1) * 6,
              -5 - (i === 1 ? 4 : 0) - 11 * (1 - drop) + sin(e * 9 + i),
              drop,
              12 * i,
            );
          }
          wagon(4, 0, 0, 1);
          wagon(5, -6, 7, 1, (p.cartTravel * 180) / (PI * 3.2));
          wagon(6, 6, 7, 1, (p.cartTravel * 180) / (PI * 3.2));
          wagon(7, 10, -11, 0.55 + 0.34 * sin(e * 5));
          wagon(8, -8, -15, 0.4 + 0.27 * cos(e * 6));
          break;
        }
        case 'ufo': {
          const x = 32 + 40 * (1 - ease(e / 1.1)) - 60 * ease((e - 4.55) / 1.42);
          const y = -24 + 1.6 * sin(e * 6) - 10 * ease((e - 4.55) / 1.4);
          const beam = ease((e - 1) / 0.5) * ease((4.45 - e) / 0.4);
          const steal = ease((e - 1.55) / 1.74);
          const bones = ease((e - 3.6) / 0.84);
          place(0, x, y + height, beam);
          place(
            1,
            32 + 2 * sin(e * 10) * steal - 8 * lift((e - 1.9) / 1),
            5 + (y - 5) * steal + height,
            1 - ease((e - 2.88) / 0.4),
            -steal * 60,
          );
          place(2, 32, y + (5 - y) * bones + height, ease((e - 3.55) / 0.24), 360 * bones);
          place(
            3,
            x,
            y + height,
            ease(e / 0.4) * ease((6 - e) / 0.8),
            7 * sin(e * 5) - 30 * ease((e - 4.6) / 0.6),
          );
          place(4, 10, -19, lift((e - 4.25) / 1.65), 10);
          place(5, x - 20, y + height + 3, 0.7 * beam);
          place(6, x + 17, y + height - 6, 0.5 * beam);
          break;
        }
        case 'rescue': {
          const spin = ease(e / 0.91),
            grab = ease((e - 0.08) / 1.02);
          const drop = ease((e - 0.25) / 2.17);
          const start = 5 - 29 * ease((p.rescueAt - 1.55) / 1.74);
          place(0, 32 + 29 * spin, -24 - 9 * spin, 1 - spin, spin * 480);
          place(
            1,
            32 - 15 * grab,
            start * (1 - grab) + 5 * grab - 11 * lift(grab),
            1 - 0.23 * grab,
            grab * 375,
          );
          place(2, 33 + 5 * sin(e * 4), -24 + 29 * drop, ease((e - 0.19) / 0.34) * 0.9, 9 * sin(e * 5));
          place(3, 10, -18 - 4 * ease((e - 1.25) / 1.7), lift((e - 1.22) / 2.2));
          burst(4, 3, e / 0.85, 31, -16);
          break;
        }
        case 'hunt':
        case 'spring': {
          const { x, y, caught } = p.cursor || p.feather;
          if (kind === 'spring') {
            place(2, 7 * p.facing, -14, caught ? ease((e - 1.04) / 0.35) : 0, 10 * p.facing);
            place(3, 19 * p.facing, -16, caught === false ? lift((e - 1) / 1.45) : 0, -10 * p.facing);
            burst(4, 6, caught ? (e - 0.8) / 1.1 : 0, 9 * p.facing, -9);
          }
          if (p.cursor) {
            const [dx, dy] = localOffset(point, x, y);
            const mark = caught === null ? 0.95 + 0.12 * sin(12 * p.t) : 0;
            place(0, dx, dy + height, mark, 10 * sin(6 * p.t) - (point.angle * 180) / PI);
            move(
              parts[1],
              `scale(${p.facing} 1) translate(18 7) rotate(${-10 + 7 * sin(10 * e)}) scale(${caught ? 0.88 * ease((e - 0.8) / 0.22) : 0})`,
            );
            break;
          }
          const [fx, fy] = localOffset(point, x, -26);
          const [px, py] = localOffset(point, x, y);
          const bite = caught ? ease((e - 0.8) / 0.27) : 0;
          const escape = caught === false ? ease((e - 0.83) / 0.62) : 0;
          const featherY = fy + height + 1.5 * sin(p.t * 10);
          line(0, `M${px} ${py + height}Q${px + 3} ${(py + fy) / 2 + height} ${fx} ${featherY}`);
          parts[0].style.opacity = caught === null ? 1 : 0;
          place(
            1,
            fx + (14 - fx) * bite,
            featherY * (1 - bite) + 5 * bite - escape * 20,
            1 - escape - 0.16 * bite,
            13 * sin(p.t * 9) - bite * 64 - (point.angle * 180) / PI,
          );
          break;
        }
      }
    }
    function paintProp(node, p) {
      const { kind, e, point, opacity, height } = p;
      const scene = p.cursor ? (kind === 'spring' ? layers.cursorSpring : layers.cursor) : layers[kind];
      if (node.dataset.kind !== kind || node.hasAttribute('data-cursor') !== !!p.cursor) {
        node.dataset.kind = kind;
        node.toggleAttribute('data-cursor', !!p.cursor);
        node.innerHTML = scene
          ? `<svg viewBox="-9 -9 18 18" stroke-linejoin="round" stroke-linecap="round">${scene.map((part) => '<g>' + part + '</g>').join('')}</svg>`
          : props[kind] || '';
        show(node, !!scene || !!props[kind]);
      }
      if (scene) {
        node.style.opacity = String(kind === 'spring' ? ease((scenes.spring - e) / 0.24) : opacity);
        node.style.transform = 'none';
        animateScene(node.firstElementChild, p);
        return;
      }
      if (!props[kind]) return;
      let x = 20,
        y = -19 + sin(e * 3) * 2,
        scale = 0.83,
        flip = 1,
        rotate = -point.angle,
        alpha = opacity;
      switch (kind) {
        case 'typing':
          x = 31;
          y = -14;
          scale = 0.72 + 0.28 * ease(e / 0.16);
          node.style.setProperty('--cat-angle', `${point.angle}rad`);
          break;
        case 'send':
          x = 18 + 17 * ease(e / 1.2);
          y = -12 - 10 * ease(e / 1.2);
          break;
        case 'approval':
        case 'question':
        case 'review':
          scale = 1;
          y = -17 - 3 * lift((e % 3) / 0.6);
          break;
        case 'butterfly':
          x = 51 - 37 * ease((e - 1.22) / 0.65) + 29 * ease((e - 1.94) / 1.7) + 4 * sin(e * 5);
          y = -14 + 7 * sin(e * 4) - 20 * ease((e - 1.7) / 0.7);
          flip = 0.76 + 0.32 * sin(e * 30);
          break;
        case 'yarn':
          x = 22 + 9 * (1 + sin(e * 5));
          y = 5 - Math.abs(4 * sin(e * 5));
          rotate = e * 5;
          break;
        case 'fish':
          x = 35 - 20 * ease(e / 1.6);
          y = 6 - 3 * ease(e / 1.6);
          scale = 0.79 * (1 - ease((e - 1.65) / 1.4));
          break;
        case 'mouse':
          x = 16;
          y = 3;
          scale = 0.64;
          rotate = 0;
          break;
        case 'leaf':
          x = 9 + 11 * cos(e * 4);
          y = -30 + 16 * ease(e / 2) - 12 * ease((e - 2.35) / 0.63);
          alpha *= 1 - ease((e - 2.55) / 0.9);
          rotate = e * 4;
          scale = 0.65;
          break;
        case 'bubble':
          x = 24;
          y = -18 * ease(e / 1.9);
          scale = e > 1.67 ? 1.2 : 0.9;
          alpha *= 1 - ease((e - 1.66) / 0.16);
          break;
        case 'flower':
          x = 16 + 7 * ease(e / 1.8);
          y = 2 + 4 * ease(e / 1.8);
          rotate = 0.4 * ease(e / 1.8);
          break;
        case 'box':
          x = 0;
          y = 9;
          scale = 2.2;
          break;
        case 'dream':
          x = 10;
          y = -15;
          break;
      }
      node.style.opacity = String(alpha);
      node.style.transform = `translate(${x}px,${y + height}px) rotate(${rotate}rad) scale(${scale * flip},${scale})`;
    }

    const CSS = `
/* The cat crosses the card border by TRACK_GAP plus half its width. While the
   composer fills the column that peeks past the host's side clearance, which
   is scrollable overflow for the enclosing conversation scrollport: with only
   overflow-y:auto set, the computed overflow-x becomes auto too, its 5px
   horizontal scrollbar steals height, and the sticky composer jumps every lap.
   Clip that axis only while this style is mounted. Chat's own transcript
   scroller already uses the same guard for transient overlays. */
[data-conversation-scroll]:has(.dsh-cat-runner) { overflow-x: clip; }
.dsh-cat-runner,.dsh-cat-runner *{pointer-events:none!important;user-select:none}
.dsh-cat-runner{position:absolute;left:0;top:0;width:0;height:0;overflow:visible;z-index:1}
.dsh-cat-runner [data-actor]{position:absolute;left:0;top:0;width:38px;height:30px;will-change:transform}
.dsh-cat-runner [data-art]{width:100%;height:100%;filter:drop-shadow(0 1px 1px #361f1030)}
.dsh-cat-runner svg{display:block;width:100%;height:100%;overflow:visible}
.dsh-cat-runner [data-toy],.dsh-cat-runner [data-print]{position:absolute;left:10px;top:6px;width:18px;height:18px;text-align:center;font:bold 15px/18px "Segoe UI",sans-serif;color:#ab5626;text-shadow:0 1px 1px #fffae0,0 -1px 1px #fffae0;white-space:nowrap}
.dsh-cat-runner [data-print]{left:-5px;top:-5px;width:10px;height:10px}
.dsh-cat-runner [data-toy][data-kind="typing"]{
  left:6px;top:5px;width:26px;height:20px;box-sizing:border-box;
  border:1px solid #be9266;border-radius:9px;background:#fff9ed;
  color:#49362d;font:14px/18px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif;
  text-shadow:none;box-shadow:0 1px 2px #351d1026;
}
.dsh-cat-runner [data-toy][data-kind="typing"]::before{
  content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;
  background:#fff9ed;border:1px solid #be9266;border-radius:50%;
  transform:translate(-50%,-50%) rotate(var(--cat-angle)) translate(-9px,9px);
}
.dsh-cat-runner [data-gait="run"] { --step:360ms; --bob:360ms; --wag:720ms }
.dsh-cat-runner [data-gait="zoom"] { --step:180ms; --bob:220ms; --wag:300ms }
.dsh-cat-runner [data-gait] [data-leg] { transform-box:fill-box; transform-origin:50% 8% }
.dsh-cat-runner [data-gait]:not([data-gait=""]) > svg { animation:dsh-cat-runner-bob var(--bob) ease-in-out infinite }
.dsh-cat-runner [data-gait]:not([data-gait=""]) [data-leg="a"] { animation:dsh-cat-runner-leg-a var(--step) linear infinite }
.dsh-cat-runner [data-gait]:not([data-gait=""]) [data-leg="b"] { animation:dsh-cat-runner-leg-b var(--step) linear infinite }
.dsh-cat-runner [data-gait]:not([data-gait=""]) [data-part="tail"] {
  transform-box:view-box; transform-origin:17px 37px;
  animation:dsh-cat-runner-tail var(--wag) ease-in-out infinite alternate;
}
.dsh-cat-runner[data-paused] * { animation-play-state:paused !important }
@keyframes dsh-cat-runner-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-1.4px); }
}
@keyframes dsh-cat-runner-leg-a {
  0%, 100% { transform: rotate(-21deg); }
  50% { transform: rotate(22deg); }
}
@keyframes dsh-cat-runner-leg-b {
  0%, 100% { transform: rotate(22deg); }
  50% { transform: rotate(-21deg); }
}
@keyframes dsh-cat-runner-tail {
  from { transform: rotate(-7deg); }
  to { transform: rotate(7deg); }
}
`;
    // The live trigger channel. A settings button offers one move to the
    // mounted composer cat; the cat accepts only when it can actually show it.
    const liveCats = new Set();
    // These moves normally mirror a real DSH turn. They are demoed only while
    // the session is idle, and yield immediately if the real state changes.
    const NEEDS_IDLE = new Set(['wait', 'doze', 'think', 'write', 'tool', 'approval', 'question', 'review']);
    // Moves without their own timed scene play for a short demo window.
    const DEMO_HOLD = {
      pet: 2.6,
      idle: 4.2,
      typing: 3.2,
      wait: 4,
      doze: 5,
      think: 4,
      write: 4.5,
      tool: 5,
      approval: 4,
      question: 4,
      review: 4,
    };
    function triggerMove(entry) {
      let result = 'no-cat';
      for (const cat of [...liveCats]) {
        const answer = cat.offer(entry);
        if (answer === 'ok') result = 'ok';
        else if (result !== 'ok' && answer !== 'no-cat') result = answer;
      }
      return result;
    }
    function demoRunning() {
      for (const cat of liveCats) if (cat.busy()) return true;
      return false;
    }
    function mount(root, host) {
      const card = root.closest('[data-composer-card]');
      if (!card) return;
      const actor = root.querySelector('[data-actor]');
      const art = root.querySelector('[data-art]');
      const toy = root.querySelector('[data-toy]');
      let draw = kitten(art);
      const prints = Array.from(root.querySelectorAll('[data-print]'));
      const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      const behavior = createBehavior();
      let track,
        pose,
        pointer,
        near = false,
        frame = 0,
        previous = 0,
        lastDraw = -Infinity,
        visible = true,
        demo = null;
      let width, height, radius;
      function measure() {
        const w = card.clientWidth,
          h = card.clientHeight;
        const r = Number.parseFloat(getComputedStyle(card).borderTopLeftRadius);
        if (w === width && h === height && r === radius) return;
        width = w;
        height = h;
        radius = r;
        track = w > 0 && h > 0 ? buildTrack(w, h, Number.isFinite(r) ? r : 24) : null;
        actor.style.visibility = track ? 'visible' : 'hidden';
        refresh();
      }
      function clearPointer() {
        pointer = null;
        near = false;
        if (demo) return;
        behavior.tease(null);
        behavior.touch(false);
      }
      function locate(click = false) {
        if (demo || !pointer || !pose || !track) return;
        if ((pose.feather || (pose.cursor && (pose.kind === 'spring' || pose.e >= 0.28))) && !click) {
          near = false;
          behavior.touch(false);
          return;
        }
        // Inverse rotation keeps petting aligned on vertical edges and in corners.
        const { x, y, angle } = pose.point;
        const dx = pointer.x - x,
          dy = pointer.y - y;
        const u = Math.abs(dx * cos(angle) + dy * sin(angle));
        const v = Math.abs(dy * cos(angle) - dx * sin(angle) + pose.height);
        const gap = Math.hypot(Math.max(0, u - 19 * pose.scale), Math.max(0, v - 15 * pose.scale));
        near = gap <= (near ? 10 : click ? 6 : 4);
        behavior.touch(near, click && gap <= 6);
      }
      function readPointer(event) {
        if (demo || !active() || !pose || event.isPrimary === false) return;
        if (event.type === 'pointerdown' && event.button !== 0) return;
        behavior.activity();
        const bounds = card.getBoundingClientRect();
        pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
        if (event.pointerType === 'mouse') {
          behavior.tease(event.type === 'pointermove' && !event.buttons ? pointer : null, track);
        }
        locate(event.type === 'pointerdown');
      }
      function release(event) {
        if (event.pointerType !== 'mouse') clearPointer();
      }
      function active() {
        return track && visible && !motion?.matches && !document.hidden;
      }
      function stopDemo() {
        if (!demo) return;
        demo = null;
        behavior.endDemo();
        pointer = null;
        near = false;
      }
      function startDemo(entry) {
        const top = track.segments[0];
        behavior.beginDemo();
        behavior.place(top.length / 2 / track.total);
        pointer = null;
        near = false;
        demo = {
          entry,
          drive: entry.drive,
          elapsed: 0,
          time: 0,
          hold: entry.kind === 'idle' ? DEMO_HOLD.idle : (scenes[entry.kind] ?? DEMO_HOLD[entry.kind] ?? 3),
        };
        if (entry.drive === 'rescue') behavior.force('ufo');
        else if (entry.drive !== 'cursor' && entry.drive !== 'feather') {
          behavior.force(entry.kind);
          if (entry.kind === 'typing') behavior.activity(true);
        }
        // Cursor and feather demos let their chase driver feed the real wave or
        // pointer; the ordinary hunt/spring rules then resolve the move.
        return 'ok';
      }
      function offerDemo(entry) {
        if (!track || !pose || !active()) return 'inactive';
        if (demo) return 'busy';
        const state = host.current || {};
        if (!state.ready) return 'inactive';
        if (state.request) return 'busy';
        if (NEEDS_IDLE.has(entry.kind) && (state.running || state.sending)) return 'busy';
        const top = track.segments[0];
        if (entry.drive === 'feather' && (top.angle !== 0 || top.length <= 74)) return 'narrow';
        return startDemo(entry);
      }
      const liveCat = { offer: offerDemo, busy: () => !!demo };
      function render(dt, still = false) {
        behavior.sync(host.current);
        if (demo) {
          const state = host.current || {};
          const idleOkay =
            !NEEDS_IDLE.has(demo.entry.kind) || (state.ready && !state.running && !state.sending);
          if (!state.ready || state.request || !idleOkay) stopDemo();
        }
        const old = pose?.kind;
        pose = behavior.tick(dt, track);
        if (demo) {
          demo.elapsed += dt;
          demo.time += dt;
          const drive = demo.drive;
          if (drive === 'cursor' || drive === 'feather' || drive === 'rescue') {
            drivers[drive].run(demo.entry, behavior, track, pose, demo.time);
          }
          let finished;
          if (drive === 'cursor' || drive === 'feather') {
            finished = pose.kind === 'spring' && pose.e >= scenes.spring;
          } else if (drive === 'rescue') {
            finished = pose.kind === 'rescue' && pose.e >= scenes.rescue;
          } else {
            finished = demo.elapsed >= demo.hold;
          }
          if (finished || demo.elapsed > 14) stopDemo();
        }
        const { point, height, kind, t, e, distance } = pose;
        if (!still) locate();
        if (
          (kind === 'rest' || kind === 'idle' || kind === 'doze') &&
          old === kind &&
          dt > 0 &&
          t - lastDraw < 0.095
        )
          return;
        actor.style.transform = `translate3d(${(point.x - 19).toFixed(2)}px,${(point.y - 15).toFixed(2)}px,0) rotate(${point.angle.toFixed(4)}rad) translateY(${-height}px)`;
        // The toy lives inside the moving actor, so its local coordinates are
        // relative to the cat's pivot. Re-anchor it every frame; repainting it
        // only with the 30fps body drawing made the feather (and the lure
        // marks) lag by one frame and snap back while the cat ran.
        paintProp(toy, pose);
        if (old !== kind || t - lastDraw >= 0.032 || dt === 0) {
          draw(pose);
          art.style.transform = poseTransform(pose);
          lastDraw = t;
        }
        if (kind === 'prints' || old === 'prints') {
          prints.forEach((node, i) => {
            const behind = (i + 1) * 19 + ((e * 77) % 19);
            const foot = pointOnTrack(track, distance - behind);
            node.style.transform = `translate(${foot.x}px,${foot.y}px) rotate(${foot.angle + PI / 2}rad) translateX(${i % 2 ? 2 : -2}px)`;
            node.style.opacity =
              kind === 'prints' && behind <= e * 77
                ? String((1 - i / prints.length) * pose.opacity * 0.8)
                : '0';
          });
        }
      }
      function loop(now) {
        if (!active()) return;
        const dt = previous ? Math.min(0.064, Math.max(0, (now - previous) / 1000)) : 0;
        previous = now;
        render(dt);
        frame = requestAnimationFrame(loop);
      }
      function refresh() {
        cancelAnimationFrame(frame);
        previous = 0;
        clearPointer();
        root.toggleAttribute('data-paused', !active());
        if (!track || !visible || document.hidden) return;
        if (motion?.matches) {
          pose = createBehavior().tick(0, track);
          const { x, y } = pose.point;
          actor.style.transform = `translate3d(${x - 19}px,${y - 15}px,0)`;
          art.style.transform = poseTransform(pose);
          draw({ ...pose, moving: false, loaf: 1, blink: true });
          toy.style.display = 'none';
          toy.removeAttribute('data-cursor');
          delete toy.dataset.kind;
          prints.forEach((node) => (node.style.opacity = '0'));
          return;
        }
        render(0);
        frame = requestAnimationFrame(loop);
      }
      const off = [
        ...Object.entries(options).map(([key, store]) =>
          store.subscribe((value) => {
            behavior.configure({ [key]: value });
            if (motion?.matches) refresh();
          }),
        ),
        mousePlay.subscribe(behavior.setMousePlay),
        subscribeSkin((id) => {
          if (id === art.dataset.skin) return;
          draw = kitten(art, id);
          if (pose) draw(motion?.matches ? { ...pose, moving: false, loaf: 1, blink: true } : pose);
        }),
      ];
      function listen(target, name, fn, capture = false) {
        target.addEventListener(name, fn, { passive: true, capture });
        off.push(() => target.removeEventListener(name, fn, capture));
      }
      listen(window, 'pointermove', readPointer);
      listen(window, 'pointerdown', readPointer);
      listen(window, 'pointerup', release);
      listen(window, 'pointercancel', clearPointer);
      listen(document.documentElement, 'pointerleave', clearPointer);
      listen(window, 'blur', clearPointer);
      listen(window, 'scroll', clearPointer, true);
      listen(window, 'resize', measure);
      listen(document, 'visibilitychange', refresh);
      listen(
        card,
        'input',
        () => {
          if (active()) behavior.activity(true);
        },
        true,
      );
      listen(
        card,
        'compositionstart',
        () => {
          if (active()) behavior.activity(true);
        },
        true,
      );
      listen(window, 'keydown', () => {
        if (active()) behavior.activity();
      });
      if (motion) listen(motion, 'change', refresh);
      const resize = new ResizeObserver(measure);
      resize.observe(card);
      const observer =
        typeof IntersectionObserver === 'function'
          ? new IntersectionObserver((entries) => {
              const next = entries.at(-1).isIntersecting;
              if (visible !== next) {
                visible = next;
                refresh();
              }
            })
          : null;
      observer?.observe(card);
      liveCats.add(liveCat);
      measure();
      return () => {
        if (demo) stopDemo();
        liveCats.delete(liveCat);
        cancelAnimationFrame(frame);
        resize.disconnect();
        observer?.disconnect();
        off.forEach((remove) => remove());
      };
    }

    // A gallery entry replays one move on its own behaviour instance, so the
    // preview shows the real state machine instead of a separate animation.
    const STAGE = { width: 120, height: 44, radius: 16 };
    const galleryMove = (kind, zh, en, zhNote, enNote, drive = 'scene', extra = {}) => ({
      kind,
      zh,
      en,
      zhNote,
      enNote,
      drive,
      kinds: [kind],
      ...extra,
    });
    const GALLERY = [
      {
        zh: '日常',
        en: 'Everyday',
        items: [
          galleryMove('knead', '踩奶', 'Kneading', '两只前爪轮流按压。', 'Presses the front paws in turn.'),
          galleryMove('wash', '洗脸', 'Washing', '抬起前爪擦脸。', 'Wipes its face with a paw.'),
          galleryMove('nap', '趴睡', 'Nap', '趴下打盹。', 'Dozes on its belly.'),
          galleryMove('curl', '蜷睡', 'Curled nap', '蜷成一团，把脸靠在尾巴上。', 'Curls up with its face on its tail.'),
          galleryMove('stretch', '伸懒腰', 'Stretch', '身体拉长再收回。', 'Stretches out long.'),
          galleryMove('yawn', '哈欠', 'Yawn', '张大嘴打个哈欠。', 'Opens wide for a yawn.'),
          galleryMove('ponder', '发呆', 'Daydream', '歪头冒出一个问号。', 'Tilts its head with a question mark.'),
          galleryMove('purr', '呼噜', 'Purr', '眯眼呼噜，冒爱心。', 'Purrs with happy eyes.'),
          galleryMove('loaf', '揣手', 'Loaf', '收起前爪趴好。', 'Tucks its front paws away.'),
          galleryMove('zoom', '冲刺', 'Zoomies', '突然加速绕框狂奔。', 'Suddenly sprints around the box.'),
          galleryMove('chase', '追尾巴', 'Tail chase', '回头追自己的尾巴。', 'Turns back to chase its own tail.'),
          galleryMove('pom', '抱球兔子蹬', 'Pom-pom kick', '拍飞毛球、扑住，后腿轮流蹬。', 'Bats a pom-pom, pounces, then kicks it.'),
        ],
      },
      {
        zh: '小剧场',
        en: 'Little plays',
        items: [
          galleryMove('butterfly', '扑蝴蝶', 'Butterfly', '盯住蝴蝶，压低身体扑上去。', 'Stalks and pounces on a butterfly.'),
          galleryMove('yarn', '拍毛线球', 'Yarn ball', '拨弄滚动的毛线球。', 'Nudges a rolling yarn ball.'),
          galleryMove('fish', '吃鱼', 'Fish snack', '叼起小鱼吃掉。', 'Grabs and eats a little fish.'),
          galleryMove('brake', '急刹车', 'Sudden brake', '跑太快，急刹停住。', 'Brakes hard from a sprint.'),
          galleryMove('bubble', '戳泡泡', 'Bubble', '伸爪戳破泡泡。', 'Pops a floating bubble.'),
          galleryMove('leaf', '甩落叶', 'Falling leaf', '被落叶碰到，抖抖身子。', 'Shakes off a falling leaf.'),
          galleryMove('dream', '做梦', 'Dream', '睡着梦见小鱼。', 'Dreams of fish while asleep.'),
          galleryMove('ufo', '飞碟偷鱼', 'UFO', '飞碟用光束把鱼吸走。', 'A saucer beams the fish away.'),
          galleryMove('bug', '头顶小虫', 'Bug', '小虫落在头顶，吓一跳。', 'A bug lands on its head.'),
          galleryMove('portal', '纸箱传送', 'Box portal', '钻进一个纸箱，从另一个钻出。', 'Dives into one box, pops out of another.'),
          galleryMove('mirror', '镜中猫', 'Mirror cat', '对着镜子伸爪试探。', 'Paws at a cat in the mirror.'),
          galleryMove('pickle', '黄瓜惊魂', 'Cucumber scare', '被身后的黄瓜吓得跳起。', 'Jumps at a cucumber behind it.'),
          galleryMove('tangle', '毛线缠身', 'Tangled', '把自己缠进毛线里。', 'Gets tangled in yarn.'),
          galleryMove('nose', '鼻尖蝴蝶', 'Nose butterfly', '蝴蝶停在鼻尖，斗鸡眼。', 'Goes cross-eyed at a butterfly on its nose.'),
          galleryMove('nightmare', '鲨鱼噩梦', 'Shark nightmare', '梦里的小鱼变成了鲨鱼。', 'A fish in its dream turns into a shark.'),
        ],
      },
      {
        zh: '彩蛋',
        en: 'Rare surprises',
        items: [
          galleryMove('mouse', '叼老鼠', 'Mouse', '叼着老鼠绕框一圈。', 'Carries a mouse around the box.'),
          galleryMove('fluff', '炸毛', 'Puffed up', '全身炸毛跳一下。', 'Puffs up and hops.'),
          galleryMove('flower', '送花', 'Flower', '叼来一朵小花。', 'Brings a little flower.'),
          galleryMove('box', '钻纸箱', 'Cardboard box', '钻进纸箱只露出头。', 'Peeks out of a cardboard box.'),
          galleryMove('prints', '梅花脚印', 'Paw prints', '走过的地方留下梅花脚印。', 'Leaves paw prints behind.'),
          galleryMove('nightcap', '夜间睡帽', 'Nightcap', '夜里戴着睡帽入睡。', 'Wears a nightcap to sleep (21:00–06:00).'),
        ],
      },
      {
        zh: '鼠标互动',
        en: 'Mouse play',
        items: [
          galleryMove('pet', '摸头', 'Petting', '鼠标停在猫身上：眯眼冒爱心。', 'Hover the cat: happy eyes and a heart.', 'pet'),
          galleryMove('belly', '翻肚皮', 'Belly up', '6 秒内摸够次数就翻肚皮。', 'Enough strokes in six seconds and it rolls over.', 'belly'),
          galleryMove('cursor', '抓鼠标', 'Cursor hunt', '盯上指针，压低身体扑过去。', 'Stalks the pointer and pounces.', 'cursor', {
            kinds: ['hunt', 'spring'],
          }),
          galleryMove('feather', '叼羽毛', 'Feather', '在上沿上方晃鼠标，羽毛出现。', 'Wave above the top edge to dangle a feather.', 'feather', {
            kinds: ['hunt', 'spring'],
            personality: 'aloof',
          }),
          galleryMove('rescue', '抢救小鱼干', 'Fish rescue', '飞碟放光束时把鼠标移到飞碟上。', 'Hover the saucer during its beam.', 'rescue', {
            kinds: ['ufo', 'rescue'],
          }),
        ],
      },
      {
        zh: '空闲',
        en: 'Idle',
        items: [
          galleryMove('idle', '蜷睡', 'Idle curl', '3 分钟无操作就蜷起来睡。', 'Curls up after three idle minutes.', 'idle', {
            kinds: ['idle', 'wake'],
          }),
          galleryMove('wake', '伸懒腰醒来', 'Wake up', '动动鼠标，它伸个懒腰。', 'Move the mouse and it stretches awake.', 'idle', {
            kinds: ['idle', 'wake'],
          }),
        ],
      },
      {
        zh: 'DSH 联动',
        en: 'DSH reactions',
        items: [
          galleryMove('typing', '打字', 'Typing', '你打字时趴下，冒出键盘气泡。', 'Lies down with a keyboard bubble while you type.', 'typing'),
          galleryMove('send', '发送', 'Sending', '跟着纸飞机短跑。', 'Sprints after the paper plane.'),
          galleryMove('wait', '等待响应', 'Waiting', '先张望。', 'Looks around while waiting.', 'wait'),
          galleryMove('doze', '打瞌睡', 'Dozing', '连续等待超过 50 秒。', 'Nods off after 50 seconds of waiting.', 'doze'),
          galleryMove('think', '思考', 'Thinking', '用星星当饵钓鱼。', 'Fishes with a star as bait.', 'host'),
          galleryMove('write', '写回复', 'Writing', '铅笔把星星连成鱼。', 'A pencil joins stars into a fish.', 'host'),
          galleryMove('tool', '工具调用', 'Tool call', '戴安全帽，矿车装宝石。', 'Wears a hard hat and hauls gems.', 'host'),
          galleryMove('approval', '等待授权', 'Approval', '停下等你授权。', 'Waits for your approval.', 'request'),
          galleryMove('question', '等待回答', 'Question', '冒出问号等你回答。', 'Waits with a question bubble.', 'request'),
          galleryMove('review', '计划审阅', 'Plan review', '拿着清单等你审阅。', 'Holds a checklist for your review.', 'request'),
          galleryMove('end', '完成', 'Done', '跳起吞掉金鱼，炸开星星。', 'Leaps, gulps the goldfish, bursts stars.'),
          galleryMove('stop', '停止', 'Stop', '收起爪子，显示暂停。', 'Tucks its paws and shows a pause sign.'),
          galleryMove('error', '出错', 'Error', '耷拉耳朵，冒出汗滴。', 'Droops its ears with a sweat drop.'),
        ],
      },
    ];

    // Each driver keeps one behaviour instance showing one move. A driver
    // starts from a known state and then only feeds the inputs that move
    // needs (a hand, a pointer, a host signal), exactly like the live cat.
    const hostState = (extra) => ({
      ready: true,
      running: true,
      failed: false,
      sending: false,
      turn: 1,
      open: true,
      ...extra,
    });
    // Put the preview cat back on the middle of the top edge before a move, so
    // a long session of previews never creeps around to an upside-down edge.
    function topAnchor(b, track) {
      const top = track.segments[0];
      if (top.kind === 'line' && top.angle === 0) b.place(top.length / 2 / track.total);
    }
    // Middle of the top edge in card coordinates. The stage and the live
    // composer share the same geometry; only the track size differs.
    function topCenter(track) {
      const top = track.segments[0];
      return top.x1 + top.length / 2;
    }
    const drivers = {
      scene: {
        run(entry, b, track, pose) {
          b.activity();
          if (pose.kind !== entry.kind) {
            topAnchor(b, track);
            b.force(entry.kind);
          }
        },
      },
      pet: {
        run(entry, b, track, pose) {
          if (pose.kind === 'run') topAnchor(b, track);
          b.touch(!(pose.kind === 'pet' && pose.e > 2.2));
        },
      },
      belly: {
        run(entry, b, track, pose, time) {
          if (pose.kind === 'belly') {
            if (pose.e > scenes.belly - 0.15) b.touch(false);
            return;
          }
          if (pose.kind === 'run') topAnchor(b, track);
          b.touch(time % 0.3 < 0.15);
        },
      },
      cursor: {
        run(entry, b, track) {
          b.activity();
          b.tease({ x: topCenter(track), y: -50 }, track);
        },
      },
      feather: {
        run(entry, b, track, pose, time) {
          b.activity();
          // Hold still once the leap is committed so the preview lands it.
          if (pose.kind === 'spring') return;
          b.tease({ x: topCenter(track) + 28 * Math.sin(time * 12), y: -92 }, track);
        },
      },
      rescue: {
        run(entry, b, track, pose) {
          b.activity();
          if (pose.kind === 'ufo') {
            if (pose.e >= 1.3 && pose.e <= 3.2) b.tease({ x: pose.point.x + 32, y: pose.point.y - 27 }, track);
          } else if (pose.kind !== 'rescue') b.force('ufo');
        },
      },
      idle: {
        start(b, track) {
          b.tick(181, track);
        },
        run(entry, b, track, pose) {
          if (pose.kind === 'idle') {
            if (pose.e > 3.5) b.activity();
          } else if (pose.kind === 'run') {
            // Let the clock cross the idle threshold again, so the preview
            // returns to a real curled nap instead of replaying only wake.
            b.tick(181, track);
          } else if (pose.kind !== 'wake') b.force('idle');
        },
      },
      typing: {
        run(entry, b) {
          b.activity(true);
        },
      },
      wait: {
        run(entry, b, track, pose) {
          // Re-arm the wait so the preview stays on the looking-around stage.
          if (pose.kind === 'wait' && pose.e > 20) b.sync(hostState({ running: false }));
          else b.sync(hostState());
        },
      },
      doze: {
        start(b, track) {
          b.sync(hostState());
          b.tick(51, track);
        },
        run(entry, b) {
          b.sync(hostState());
        },
      },
      host: {
        run(entry, b) {
          b.sync(hostState({ mode: entry.kind }));
        },
      },
      request: {
        run(entry, b) {
          b.sync({ ready: true, running: false, failed: false, sending: false, request: entry.kind });
        },
      },
    };
    function stageBehavior(entry) {
      const behavior = createBehavior();
      behavior.configure({
        personality: entry.personality || 'mellow',
        pace: 'patrol',
        events: 'off',
        size: 'normal',
        speed: 'normal',
        petting: 'on',
        work: 'on',
        night: 'off',
      });
      behavior.setMousePlay(true);
      const track = buildTrack(STAGE.width, STAGE.height, STAGE.radius);
      const driver = drivers[entry.drive];
      if (driver.start) driver.start(behavior, track);
      return { behavior, track, driver, time: 0 };
    }
    function stageStep(ctx, entry, dt) {
      const pose = ctx.behavior.tick(dt, ctx.track);
      ctx.time += dt;
      ctx.driver.run(entry, ctx.behavior, ctx.track, pose, ctx.time);
      return pose;
    }
    // One preview card. It animates only while on screen and shows a single
    // representative frame when the system prefers reduced motion.
    function stage(root, entry) {
      if (!root) return undefined;
      const actor = root.querySelector('[data-actor]');
      const art = root.querySelector('[data-art]');
      const toy = root.querySelector('[data-toy]');
      const prints = Array.from(root.querySelectorAll('[data-print]'));
      const ctx = stageBehavior(entry);
      const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      let draw = kitten(art);
      let pose = null;
      let frame = 0;
      let previous = 0;
      let lastDraw = -Infinity;
      let visible = false;
      let still = false;
      function paint(before, dt) {
        const { kind, point, height, t, e, distance } = pose;
        actor.style.visibility = 'visible';
        actor.style.transform = `translate3d(${(point.x - 19).toFixed(2)}px,${(point.y - 15).toFixed(2)}px,0) rotate(${point.angle.toFixed(4)}rad) translateY(${-height}px)`;
        // Reduced-motion stills must not leave the gait animation running.
        const shown = { ...pose, scale: 1, moving: still ? false : pose.moving };
        // Keep the prop anchored to its own world position on every frame,
        // not only when the body is redrawn.
        paintProp(toy, shown);
        if (before !== kind || t - lastDraw >= 0.032 || dt === 0) {
          draw(shown);
          art.style.transform = poseTransform(shown);
          lastDraw = t;
        }
        if (kind === 'prints' || before === 'prints') {
          prints.forEach((node, i) => {
            const behind = (i + 1) * 19 + ((e * 77) % 19);
            const foot = pointOnTrack(ctx.track, distance - behind);
            node.style.transform = `translate(${foot.x}px,${foot.y}px) rotate(${foot.angle + PI / 2}rad) translateX(${i % 2 ? 2 : -2}px)`;
            node.style.opacity =
              kind === 'prints' && behind <= e * 77
                ? String((1 - i / prints.length) * pose.opacity * 0.8)
                : '0';
          });
        }
      }
      function render(dt) {
        const before = pose?.kind;
        pose = stageStep(ctx, entry, dt);
        paint(before, dt);
      }
      function loop(now) {
        const dt = previous ? Math.min(0.064, Math.max(0, (now - previous) / 1000)) : 0;
        previous = now;
        render(dt);
        frame = requestAnimationFrame(loop);
      }
      function start() {
        cancelAnimationFrame(frame);
        previous = 0;
        still = !!motion?.matches;
        if (still) {
          let sample = null;
          // Long enough to reach the move itself, including the idle stretch
          // that precedes its wake-up.
          for (let i = 0; i < 480; i++) {
            pose = stageStep(ctx, entry, 1 / 30);
            if (entry.kinds.includes(pose.kind)) sample = pose;
          }
          if (sample) {
            pose = sample;
            paint(pose.kind, 0);
          }
          return;
        }
        render(0);
        frame = requestAnimationFrame(loop);
      }
      const off = subscribeSkin((id) => {
        draw = kitten(art, id);
        if (pose) draw({ ...pose, scale: 1, moving: still ? false : pose.moving });
      });
      function onMotionChange() {
        if (visible) start();
      }
      const observer =
        typeof IntersectionObserver === 'function'
          ? new IntersectionObserver((entries) => {
              const next = entries.at(-1).isIntersecting;
              if (visible === next) return;
              visible = next;
              if (visible) start();
              else cancelAnimationFrame(frame);
            })
          : null;
      if (observer) observer.observe(root);
      else {
        visible = true;
        start();
      }
      if (motion) {
        if (typeof motion.addEventListener === 'function') motion.addEventListener('change', onMotionChange);
        else if (typeof motion.addListener === 'function') motion.addListener(onMotionChange);
      }
      return () => {
        cancelAnimationFrame(frame);
        if (observer) observer.disconnect();
        if (motion) {
          if (typeof motion.removeEventListener === 'function') motion.removeEventListener('change', onMotionChange);
          else if (typeof motion.removeListener === 'function') motion.removeListener(onMotionChange);
        }
        off();
      };
    }

    const PICKER_CSS = `
.dsh-cat-page{display:flex;flex-direction:column;gap:28px;width:100%;min-width:0;padding:8px 0;color:var(--dsw-alias-label-primary,inherit)}
.dsh-cat-page h2{margin:0 0 -4px;font-size:18px;line-height:28px;font-weight:500}
.dsh-cat-page h3{margin:0;font-size:13px;line-height:22px;font-weight:500}
.dsh-cat-page h4{margin:14px 0 8px;font-size:12px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-secondary,inherit)}
.dsh-cat-page h4:first-child{margin-top:0}
.dsh-cat-head{display:flex;align-items:center;gap:12px;margin-top:-12px}
.dsh-cat-head p{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,inherit)}
.dsh-cat-group{display:flex;flex-direction:column;gap:10px;min-width:0}
.dsh-cat-card{min-width:0;padding:0 16px;border:0.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l2,#8884));border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-settings-card-fill,transparent)}
.dsh-cat-card>:last-child{border-bottom:none}
.dsh-cat-block{padding:14px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2,#8884)}
.dsh-cat-block>small,.dsh-cat-play small{display:block;margin-top:3px;font-size:12px;font-weight:400;line-height:18px;color:var(--dsw-alias-label-secondary,inherit);opacity:.82}
.dsh-cat-play{display:flex;align-items:center;gap:14px;padding:12px 0;justify-content:space-between;cursor:pointer;font-weight:500;border-bottom:0.5px solid var(--dsw-alias-border-l2,#8884)}
.dsh-cat-play input[role=switch]{appearance:none;cursor:pointer;flex:none;width:38px;height:22px;border:1px solid transparent;border-radius:14px;background:#8c919b;margin:0;position:relative}
.dsh-cat-play input[role=switch]:checked{background:#3478db}
.dsh-cat-play input[role=switch]::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;background:white;border-radius:50%;box-shadow:0 1px 3px #0003}
.dsh-cat-play input[role=switch]:checked::after{left:18px}
.dsh-cat-play input:focus-visible{outline:2px solid currentColor;outline-offset:3px}
@media(forced-colors:active){.dsh-cat-play input[role=switch]{appearance:auto}.dsh-cat-play input[role=switch]::after{display:none}}
.dsh-cat-page .cat-choices{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 7px}
.dsh-cat-page .cat-choices:has(>:last-child:nth-child(3)){grid-template-columns:repeat(3,minmax(0,1fr))}
.dsh-cat-page button{font:inherit;color:inherit;cursor:pointer}
.dsh-cat-page .cat-choices button,.dsh-cat-page .cat-bottom button{font-size:13px;background:transparent;border:1px solid var(--dsw-alias-border-l2,#8884);border-radius:var(--dsw-radius-md,9px);padding:7px 4px;overflow-wrap:anywhere}
.dsh-cat-page .cat-choices button:hover,.dsh-cat-page .cat-bottom button:hover{background:#ed942516}
.dsh-cat-page .cat-choices button[aria-pressed=true]{font-weight:600;background:#eda04121;border-color:#da8d38;box-shadow:inset 0 0 0 1px #da8d38}
.dsh-cat-page .cat-field{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:500;padding:12px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2,#8884)}
.dsh-cat-page select{background:transparent;color:inherit;border:1px solid var(--dsw-alias-border-l2,#8884);border-radius:var(--dsw-radius-md,7px);padding:5px 8px;font:inherit;font-size:13px;cursor:pointer;min-width:88px}
.dsh-cat-page select option{background:Canvas;color:CanvasText}
.dsh-cat-page .cat-pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.dsh-cat-page .cat-pair .cat-field{border-bottom:none}
.dsh-cat-page .cat-bottom{text-align:right;margin-top:10px}
.dsh-cat-page .cat-bottom button{padding:6px 12px}
.dsh-cat-page :focus-visible{outline:2px solid currentColor;outline-offset:2px}
.dsh-cat-page [role=status]{margin:8px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,inherit)}
@media (max-width:560px){.dsh-cat-page .cat-pair{grid-template-columns:1fr;gap:0}.dsh-cat-page .cat-choices{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dsh-coats .coat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,94px),1fr));gap:8px}
.dsh-coats button{font:inherit;color:inherit;font-size:12px;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent;border:1px solid var(--dsw-alias-border-l2,#8885);border-radius:12px;padding:8px 2px;cursor:pointer;min-width:0}
.dsh-coats button:hover{background:#ed942516}
.dsh-coats button[aria-pressed=true]{border-color:#d8883b;background:#ed94251c;box-shadow:inset 0 0 0 1px #d8883b}
.dsh-coats button[aria-pressed=true]::after{content:"✓";position:absolute;top:4px;right:4px;border-radius:50%;color:white;background:#9c501b;font:bold 11px/16px sans-serif;width:16px}
.dsh-coats :focus-visible{outline:2px solid currentColor;outline-offset:2px}
.dsh-coat-art{display:block;width:62px;max-width:95%;aspect-ratio:76/60}
.dsh-cat-head .dsh-coat-art{width:44px;flex:none}
.dsh-coat-art svg{display:block;width:100%;height:100%;overflow:visible}
.dsh-cat-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:10px}
.dsh-cat-move{margin:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0 10px;border:0.5px solid var(--dsw-alias-border-l2,#8884);border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-bg-layer-1,transparent)}
.dsh-cat-move figcaption{text-align:center;padding:0 8px}
.dsh-cat-move b{display:block;font-size:13px;font-weight:500;line-height:20px}
.dsh-cat-move small{display:block;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,inherit)}
.dsh-cat-move .cat-trigger{margin:0;padding:4px 12px;font-size:12px;line-height:18px;border:1px solid var(--dsw-alias-border-l2,#8884);border-radius:var(--dsw-radius-md,9px);background:transparent;color:inherit;cursor:pointer}
.dsh-cat-move .cat-trigger:hover{background:#ed942516}
.dsh-cat-move .cat-trigger-note{display:block;max-width:100%;box-sizing:border-box;padding:2px 6px 0;text-align:center;white-space:normal}
.dsh-cat-stage{position:relative;width:236px;max-width:100%;height:176px;overflow:hidden;pointer-events:none}
.dsh-cat-stage .dsh-cat-runner{left:55px;top:96px}
.dsh-cat-stage-box{position:absolute;left:45px;top:86px;width:140px;height:64px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2,#8884);border-radius:16px;background:var(--dsw-alias-bg-layer-1,transparent)}
.dsh-cat-stage-box::before{content:"";position:absolute;left:12px;right:12px;top:13px;height:5px;border-radius:3px;background:var(--dsw-alias-border-l1,#8883)}
.dsh-cat-stage-box::after{content:"";position:absolute;left:12px;width:22px;bottom:10px;height:7px;border-radius:4px;background:var(--dsw-alias-border-l1,#8883)}
`;

    function thumbnail(node, id) {
      const draw = kitten(node, id);
      const pose = createBehavior().tick(0, buildTrack(300, 100, 24));
      draw({ ...pose, moving: false });
    }
    function CoatPreview({ id }) {
      const ref = useRef(null);
      useEffect(() => {
        thumbnail(ref.current, id);
      }, [id]);
      return h('span', { ref, className: 'dsh-coat-art', 'aria-hidden': true });
    }
    function Stage({ entry }) {
      const ref = useRef(null);
      useEffect(() => stage(ref.current, entry), [entry]);
      return h(
        'div',
        { className: 'dsh-cat-stage', ref, 'aria-hidden': true },
        h('div', { className: 'dsh-cat-stage-box' }),
        h(
          'div',
          { className: 'dsh-cat-runner' },
          ...Array.from({ length: 5 }, (_, i) =>
            h('div', {
              'data-print': '',
              key: i,
              style: { opacity: 0 },
              dangerouslySetInnerHTML: { __html: PAW },
            }),
          ),
          h(
            'div',
            { 'data-actor': '', style: { visibility: 'hidden' } },
            h('div', { 'data-art': '' }),
            h('div', { 'data-toy': '' }),
          ),
        ),
      );
    }

    const paceNames = {
      quiet: ['原地陪伴', 'Stay put'],
      stroll: ['偶尔散步', 'Short strolls'],
      patrol: ['持续巡逻', 'Keep walking'],
    };
    const paceTips = {
      quiet: [
        '不主动走动。原地休息，保留小动作和主动互动。',
        'Rests in place. Small gestures and play remain available.',
      ],
      stroll: [
        '走一小段，在上沿歇一阵。休息时长随性格变化。',
        'Takes short walks with breaks based on personality.',
      ],
      patrol: ['沿输入框顺时针走，保留原来的步态。', 'Walks clockwise with the original gait.'],
    };
    function uiLanguage() {
      const lang =
        (typeof document !== 'undefined' && document.documentElement ? document.documentElement.lang : '') ||
        (typeof navigator !== 'undefined' ? navigator.language : '');
      return /^en\b/i.test(lang) ? 'en' : 'zh';
    }
    function settingStores() {
      return { coat, mousePlay, ...options };
    }
    function restoreDefaults(stores) {
      for (const [key, store] of Object.entries(stores))
        store.write(key === 'mousePlay' ? true : key === 'coat' ? 'orange' : null);
    }
    function CatNavIcon({ size = 16 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', {
          d: 'M3 6.4 3.5 2.8 6 4.7Q8 4.1 10 4.7L12.5 2.8 13 6.4Q13.9 7.8 13.6 9.6Q13 13 8 13Q3 13 2.4 9.6Q2.1 7.8 3 6.4Z',
        }),
        h('path', { d: 'M6.2 8.7v.3M9.8 8.7v.3M7.2 10.7Q8 11.3 8.8 10.7' }),
      );
    }
    // The plugin's own Settings page: preferences, the move gallery and a
    // guarded reset. Every control writes the shared stores, so the cat in
    // the composer follows each change immediately.
    function CatSettings({ close, manager = false } = {}) {
      const zh = uiLanguage() === 'zh';
      const tr = (cn, en) => (zh ? cn : en);
      const stores = settingStores();
      // The Plugins page has no visible composer cat, so live trigger buttons
      // are only offered by the Settings dialog (where the host passes close).
      const live = !manager && typeof close === 'function';
      const [, refresh] = React.useReducer((n) => n + 1, 0);
      const [armed, setArmed] = React.useState(false);
      const [notice, setNotice] = React.useState('');
      const [liveTip, setLiveTip] = React.useState(null);
      useEffect(() => {
        const cleanup = Object.values(stores).map((store) => store.subscribe(() => refresh()));
        refresh();
        return () => cleanup.forEach((off) => off());
      }, []);
      // The host points <html lang> at the active locale when it changes; the
      // page copy follows without needing the optional locale service.
      useEffect(() => {
        if (typeof MutationObserver !== 'function') return undefined;
        const observer = new MutationObserver(() => refresh());
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        return () => observer.disconnect();
      }, []);
      useEffect(() => {
        if (!armed) return undefined;
        const timer = setTimeout(() => setArmed(false), 4000);
        return () => clearTimeout(timer);
      }, [armed]);
      const id = currentSkin();
      const prefs = readOptions();
      const person = characters[prefs.personality];
      const coatName = (key) => (zh ? SKINS[key].zh : SKINS[key].en);
      const group = (key, title, names) =>
        h(
          'div',
          { className: 'cat-choices', role: 'group', 'aria-label': title },
          ...Object.entries(names).map(([value, pair]) =>
            h(
              'button',
              {
                type: 'button',
                key: value,
                'aria-pressed': prefs[key] === value,
                onClick: () => options[key].write(value),
              },
              tr(...pair),
            ),
          ),
        );
      const toggle = (key, title, description) => {
        const store = stores[key];
        const bool = key === 'mousePlay';
        return h(
          'label',
          { className: 'dsh-cat-play', key },
          h('span', null, title, description && h('small', null, description)),
          h('input', {
            type: 'checkbox',
            role: 'switch',
            checked: bool ? store.read() : prefs[key] === 'on',
            onChange: (e) =>
              store.write(bool ? e.currentTarget.checked : e.currentTarget.checked ? 'on' : 'off'),
          }),
        );
      };
      const select = (key, title, names) =>
        h(
          'label',
          { className: 'cat-field' },
          title,
          h(
            'select',
            { value: prefs[key], onChange: (e) => options[key].write(e.currentTarget.value) },
            ...Object.entries(names).map(([value, pair]) => h('option', { key: value, value }, tr(...pair))),
          ),
        );
      const section = (title, ...children) =>
        h(
          'section',
          { className: 'dsh-cat-group' },
          h('h3', null, title),
          h('div', { className: 'dsh-cat-card' }, ...children),
        );
      const paceTitle = tr('活动节奏', 'Activity');
      const personalityTitle = tr('猫猫性格', 'Personality');
      const coatTitle = tr('猫猫皮肤', 'Cat coat');
      const restore = () => {
        if (!armed) {
          setArmed(true);
          setNotice('');
          return;
        }
        restoreDefaults(stores);
        setArmed(false);
        setNotice(tr('已恢复默认设置。', 'Default settings restored.'));
      };
      const runMove = (entry, event) => {
        // The same page is also embedded in the plugin detail view, where
        // closing only returns to the plugin list and the composer cat stays
        // hidden. Only the Settings dialog can reveal the live cat.
        if (!event?.currentTarget?.closest?.('[data-shortcut-modal="settings"]')) {
          setLiveTip({
            kind: entry.kind,
            text: tr(
              '请从「设置 → 猫猫」打开此页后再使用「立即触发」。',
              'Open this page from Settings → Cat to use Trigger now.',
            ),
          });
          return;
        }
        setLiveTip(null);
        const result = triggerMove(entry);
        if (result === 'ok') {
          if (typeof close === 'function') close();
          return;
        }
        setLiveTip({
          kind: entry.kind,
          text:
            result === 'narrow'
              ? tr('输入框上沿太窄了，「叼羽毛」需要更宽的输入框。', 'The composer is too narrow for the feather move.')
              : result === 'inactive' || result === 'no-cat'
                ? tr(
                    '现在看不到输入框上的猫：可能没有打开的会话，或系统开启了「减少动态效果」。',
                    'The composer cat is not visible right now: open a session, or turn off reduced motion.',
                  )
                : NEEDS_IDLE.has(entry.kind)
                  ? tr(
                      '这个动作只在会话空闲时演示；当前会话正在运行或等待处理。',
                      'This move is only demoed while the session is idle; the session is busy right now.',
                    )
                  : tr(
                      '猫猫现在正忙（会话运行中或等待你处理），等空闲后再试。',
                      'The cat is busy right now (the session is running or waiting for you). Try again when idle.',
                    ),
        });
      };
      return h(
        'div',
        { className: 'dsh-cat-page' },
        h('style', null, CSS + PICKER_CSS),
        h('h2', null, tr('猫猫设置', 'Cat settings')),
        h(
          'div',
          { className: 'dsh-cat-head' },
          h(CoatPreview, { id }),
          h(
            'p',
            null,
            [coatName(id), tr(person.zh, person.en), tr(...paceNames[prefs.pace])].join(' · '),
          ),
        ),
        section(
          paceTitle,
          h(
            'div',
            { className: 'dsh-cat-block' },
            group('pace', paceTitle, paceNames),
            h('small', null, tr(...paceTips[prefs.pace])),
          ),
        ),
        section(
          personalityTitle,
          h(
            'div',
            { className: 'dsh-cat-block' },
            group(
              'personality',
              personalityTitle,
              Object.fromEntries(Object.entries(characters).map(([key, c]) => [key, [c.zh, c.en]])),
            ),
            h('small', null, tr(person.tip, person.note)),
          ),
        ),
        section(
          coatTitle,
          h(
            'div',
            { className: 'dsh-cat-block dsh-coats' },
            h(
              'div',
              { className: 'coat-grid', role: 'group', 'aria-label': coatTitle },
              ...Object.keys(SKINS).map((key) =>
                h(
                  'button',
                  { type: 'button', key, 'aria-pressed': id === key, onClick: () => selectSkin(key) },
                  h(CoatPreview, { id: key }),
                  coatName(key),
                ),
              ),
            ),
          ),
        ),
        section(
          tr('互动与动画', 'Play & animation'),
          select('events', tr('随机事件', 'Random events'), {
            off: ['关闭', 'Off'],
            low: ['偶尔', 'Rare'],
            normal: ['适中', 'Regular'],
            often: ['频繁', 'Frequent'],
          }),
          toggle(
            'mousePlay',
            tr('鼠标逗猫', 'Mouse play'),
            tr('靠近追指针，远处晃动召唤羽毛。', 'Chase the pointer or summon a feather.'),
          ),
          toggle(
            'petting',
            tr('摸摸猫猫', 'Petting'),
            tr('移入时摸头，轻点时跳跃。', 'Hover to pet, click to hop.'),
          ),
          toggle(
            'work',
            tr('DSH 工作动画', 'DSH animations'),
            tr('关闭后保留打字、待处理事项和结果提示。', 'Typing, requests and outcomes stay visible.'),
          ),
          toggle(
            'night',
            tr('夜间安静', 'Quiet nights'),
            tr('21:00 至次日 06:00 自动切换为原地陪伴。', 'Stay in place from 21:00 to 06:00.'),
          ),
          h(
            'div',
            { className: 'dsh-cat-block cat-pair' },
            select('size', tr('猫猫大小', 'Size'), {
              small: ['小', 'Small'],
              normal: ['标准', 'Normal'],
              large: ['大', 'Large'],
            }),
            select('speed', tr('散步速度', 'Walk speed'), {
              slow: ['悠闲', 'Slow'],
              normal: ['标准', 'Normal'],
              fast: ['轻快', 'Fast'],
            }),
          ),
        ),
        section(
          tr('动作图鉴', 'Move gallery'),
          h(
            'div',
            { className: 'dsh-cat-block' },
            h(
              'small',
              null,
              tr(
                live
                  ? '猫猫的全部动作预览，使用默认性格和当前皮肤（「叼羽毛」用高冷型，避免追指针抢先）。系统开启「减少动态效果」时显示静帧。点「立即触发」会关闭设置，让输入框上的猫立刻做一次这个动作；会话运行中或等待处理时，部分动作要等空闲后再试。'
                  : '猫猫的全部动作预览，使用默认性格和当前皮肤（「叼羽毛」用高冷型，避免追指针抢先）。系统开启「减少动态效果」时显示静帧。想让它现场演示，到「设置 → 猫猫」点「立即触发」。',
                live
                  ? 'Every move the cat can make, previewed with the default personality and your current coat (the feather card uses the aloof type so pointer play does not take over). Reduced motion shows a still frame. Trigger now closes Settings and makes the cat on your composer perform that move once; some moves wait until the session is idle.'
                  : 'Every move the cat can make, previewed with the default personality and your current coat (the feather card uses the aloof type so pointer play does not take over). Reduced motion shows a still frame. To see a move on the composer cat, use Trigger now under Settings → Cat.',
              ),
            ),
            ...GALLERY.map((gallery) =>
              h(
                'div',
                { key: gallery.zh },
                h('h4', null, tr(gallery.zh, gallery.en)),
                h(
                  'div',
                  { className: 'dsh-cat-gallery' },
                  ...gallery.items.map((entry) =>
                    h(
                      'figure',
                      { className: 'dsh-cat-move', key: entry.kind },
                      h(Stage, { entry }),
                      h(
                        'figcaption',
                        null,
                        h('b', null, tr(entry.zh, entry.en)),
                        h('small', null, tr(entry.zhNote, entry.enNote)),
                      ),
                      live &&
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'cat-trigger',
                            'aria-label': tr('立即触发：' + entry.zh, 'Trigger now: ' + entry.en),
                            onClick: (event) => runMove(entry, event),
                          },
                          tr('立即触发', 'Trigger now'),
                        ),
                      live &&
                        liveTip?.kind === entry.kind &&
                        h('small', { role: 'status', className: 'cat-trigger-note' }, liveTip.text),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        section(
          tr('恢复默认设置', 'Restore defaults'),
          h(
            'div',
            { className: 'dsh-cat-block' },
            h(
              'small',
              null,
              tr(
                '把皮肤、性格、节奏和所有开关恢复为默认值。',
                'Resets the coat, personality, pace and every switch to its default.',
              ),
            ),
            h(
              'div',
              { className: 'cat-bottom' },
              h(
                'button',
                { type: 'button', onClick: restore },
                armed ? tr('再点一次确认恢复', 'Click again to confirm') : tr('恢复默认设置', 'Restore defaults'),
              ),
            ),
            notice && h('p', { role: 'status' }, notice),
          ),
        ),
        Object.values(stores).some((store) => !store.saved()) &&
          h(
            'p',
            { role: 'status' },
            tr(
              '本地存储不可用，部分设置仅在当前窗口生效。',
              'Some choices apply only to this window because storage is unavailable.',
            ),
          ),
      );
    }
    // The Plugins page shows this as the bundle's and its row's own settings
    // page. There is no composer cat in that view, so the live trigger buttons
    // stay in the Settings page only.
    function CatManagerSettings({ view } = {}) {
      if (view === 'summary') {
        return uiLanguage() === 'zh'
          ? '节奏、性格、皮肤、互动与动作图鉴'
          : 'Pace, personality, coats, play and the move gallery';
      }
      return h(CatSettings, { manager: true });
    }

    // DSH rc.5 session selectors. Subscribe to flags only, never draft or reply text.
    // Separate components let optional hook providers come and go without changing hook order.
    function ChatStatus({ useChat, ...rest }) {
      const mode = useChat(chatActivity);
      const turn = useChat((s) => latestTurn(s)?.turn);
      const open = useChat((s) => latestTurn(s)?.status === 'open');
      const reason = useChat((s) => latestTurn(s)?.end?.data?.reason?.kind);
      return h(Runner, { ...rest, mode, turn, open, reason });
    }
    function InteractionStatus({ useSessionStatus, sessionId, useChat, ...rest }) {
      const request = useSessionStatus((s) => interactionKind(s, sessionId));
      return typeof useChat === 'function'
        ? h(ChatStatus, { ...rest, useChat, request })
        : h(Runner, { ...rest, request });
    }
    function SessionStatus({ useSession, useInput, useChat, useSessionStatus, sessionId }) {
      const ready = useSession((s) => s?.openState === 'open' && !s.removed);
      const running = useSession((s) => Boolean(s?.running));
      const failed = useSession((s) => Boolean(s?.promptError || s?.lastAgentError));
      const sending = useInput((s) => s?.phase === 'sending');
      const status = { ready, running, failed, sending };
      if (typeof useSessionStatus === 'function') {
        return h(InteractionStatus, { ...status, sessionId, useSessionStatus, useChat });
      }
      return typeof useChat === 'function' ? h(ChatStatus, { ...status, useChat }) : h(Runner, status);
    }
    function Runner({ ready = false, running, failed, sending, mode, turn, open, reason, request }) {
      const root = useRef(null);
      const host = useRef({});
      useEffect(() => {
        host.current = ready
          ? { ready, running, failed, sending, mode, turn, open, reason, request }
          : { ready: false };
      }, [ready, running, failed, sending, mode, turn, open, reason, request]);
      useEffect(() => mount(root.current, host), []);
      return h(
        'div',
        { className: 'dsh-cat-runner', ref: root, 'aria-hidden': 'true' },
        h('style', null, CSS),
        ...Array.from({ length: 5 }, (_, i) =>
          h('div', {
            'data-print': '',
            key: i,
            style: { opacity: 0 },
            dangerouslySetInnerHTML: { __html: PAW },
          }),
        ),
        h(
          'div',
          { 'data-actor': '', style: { visibility: 'hidden' } },
          h('div', { 'data-art': '' }),
          h('div', { 'data-toy': '' }),
        ),
      );
    }
    function CatRunner({ sessionId, useSession, useInput, useChat, useSessionStatus }) {
      return typeof useSession === 'function' && typeof useInput === 'function'
        ? h(SessionStatus, { key: sessionId, sessionId, useSession, useInput, useChat, useSessionStatus })
        : h(Runner, { key: sessionId });
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        // The plugin owns a Settings page, like other feature plugins, instead
        // of adding a row to General Settings.
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            {
              name: 'settings.section',
              id: 'composer-cat',
              order: 40,
              label: () => (uiLanguage() === 'zh' ? '猫猫' : 'Cat'),
            },
            CatSettings,
          ),
        );
        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register(
            {
              name: 'settings.section.icon',
              id: 'composer-cat',
            },
            CatNavIcon,
          ),
        );
        // DSH's Plugins page hosts a bundle's own settings page through these
        // keyed slots. Keep the Settings section too; both renders share the
        // same CatSettings component and localStorage preferences.
        ctx.slots.inject('plugins.bundle.config', () =>
          ctx.slots.register(
            {
              name: 'plugins.bundle.config',
              key: 'dsh-cat-runner',
            },
            CatManagerSettings,
          ),
        );
        ctx.slots.inject('plugins.row.config', () =>
          ctx.slots.register(
            {
              name: 'plugins.row.config',
              key: 'dsh-cat-runner#cat-runner',
            },
            CatManagerSettings,
          ),
        );
        ctx.slots.inject('conversation.input.overlay', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.overlay',
              id: 'composer-cat',
              order: 30,
            },
            CatRunner,
          ),
        );
      },
    };
  },
});

/* ============================================================
   SUPER MARIO RUN — game logic
   Everything is drawn by hand on a canvas; no external assets.
   ============================================================ */

(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const DESIGN_W = 960;
  const DESIGN_H = 540;
  const GROUND_Y = 430;

  const PLAYER_W = 36;
  const PLAYER_H = 76;
  const PLAYER_SCREEN_X = 248;

  const GRAVITY = 2420;
  const HOLD_GRAVITY = 1640;
  const MAX_FALL = 1180;
  const JUMP_V = -765;
  const DOUBLE_JUMP_V = -690;

  const FX_CAPACITY = 200;
  const FX_TRAIL_LIMIT = 8;
  const FX_SPEED_LINE_LIMIT = 10;
  const FX_POPUP_LIMIT = 16;
  const STOMP_HIT_STOP_MS = 50;
  const JUMP_ANTICIPATION = 0.03;
  const INK = '#19243b';
  const CREAM = '#fff9e9';

  const STORAGE = {
    best: 'mario-run-best-v1',
    bests: 'mario-run-best-v2',
    bestsV3: 'mario-run-best-v3',
    mode: 'mario-run-mode-v1',
    avatar: 'mario-run-avatar-v1',
    custom: 'mario-run-custom-v1',
    muted: 'mario-run-muted-v1',
    musicVolume: 'mario-run-music-volume-v1',
    sfxVolume: 'mario-run-sfx-volume-v1',
    version: 'mario-run-version-v1',
    difficulty: 'mario-run-difficulty-v1',
    board: 'mario-run-board-v1',
    achievements: 'mario-run-achievements-v1',
    achievementsV2: 'mario-run-achievements-v2',
    nickname: 'mario-run-nickname-v1',
    nicknameChanges: 'mario-run-nickname-changes-v1',
    boardReset: 'mario-run-board-reset-v1',
    avatarImports: 'mario-run-avatar-imports-v1',
    playerId: 'mario-run-player-id-v1',
    pendingScores: 'mario-run-pending-scores-v1',
    stats: 'mario-run-stats-v1',
    theme: 'mario-run-theme-v1',
    dayNight: 'mario-run-day-night-v1',
    backgroundPreset: 'mario-run-background-preset-v1',
    reduceMotion: 'mario-run-reduce-motion-v1',
    wechatSession: 'mario-run-wechat-session-v1',
    wechatLinked: 'mario-run-wechat-linked-v1',
    wechatDirty: 'mario-run-wechat-dirty-v1',
    achievementReset: 'mario-run-achievement-reset-v4',
    playerData: 'mario-run-player-data-v1',
  };

  const DEFAULT_EQUIPPED = Object.freeze({
    skin: 'skin_default',
    trail: 'trail_none',
    stompFx: 'fx_default',
    coinFx: 'coin_default',
    weather: 'weather_none',
    companion: 'companion_none',
    avatarFrame: 'frame_none',
    title: 'title_none',
    rankEffect: 'rank_none',
    deathScreen: 'death_default',
    recordFx: 'record_default',
    profileBg: 'bg_default',
  });

  const SHOP_CATEGORY_META = Object.freeze({
    skin: { label: '角色外观', tab: 'effects' },
    trail: { label: '拖尾残影', tab: 'effects' },
    stompFx: { label: '踩怪特效', tab: 'effects' },
    coinFx: { label: '收集特效', tab: 'effects' },
    weather: { label: '环境气象', tab: 'effects' },
    companion: { label: '环绕精灵', tab: 'effects' },
    title: { label: '专属称号', tab: 'honors' },
    rankEffect: { label: '排行榜特效', tab: 'honors' },
    deathScreen: { label: '结算画面', tab: 'theme' },
    recordFx: { label: '破纪录特效', tab: 'theme' },
    profileBg: { label: '个人主页', tab: 'theme' },
    avatarFrame: { label: '头像边框', tab: 'frame' },
  });

  const SHOP_TABS = Object.freeze([
    { id: 'effects', label: '外观特效', categories: ['trail', 'stompFx', 'coinFx', 'weather', 'companion'] },
    { id: 'honors', label: '称号荣誉', categories: ['title', 'rankEffect'] },
    { id: 'theme', label: '结算展示', categories: ['deathScreen', 'recordFx', 'profileBg'] },
    { id: 'frame', label: '头像边框', categories: ['avatarFrame'] },
  ]);

  const DEFAULT_SHOP_ITEMS = Object.freeze([
    { id: 'skin_default', category: 'skin', name: '默认跑者', desc: '最初的样子。', price: 0, icon: '🙂', default: true },
    { id: 'trail_none', category: 'trail', name: '无拖尾', desc: '不留下残影。', price: 0, icon: '·', default: true },
    { id: 'fx_default', category: 'stompFx', name: '默认碎屑', desc: '经典踩怪火花。', price: 0, icon: '✦', default: true },
    { id: 'coin_default', category: 'coinFx', name: '经典金币', desc: '蘑菇王国的金币。', price: 0, icon: '●', default: true },
    { id: 'weather_none', category: 'weather', name: '晴朗无风', desc: '没有额外天气。', price: 0, icon: '☀', default: true },
    { id: 'companion_none', category: 'companion', name: '独自奔跑', desc: '没有随行精灵。', price: 0, icon: '·', default: true },
    { id: 'title_none', category: 'title', name: '无称号', desc: '保持低调。', price: 0, icon: '—', default: true },
    { id: 'rank_none', category: 'rankEffect', name: '普通上榜', desc: '默认排行榜样式。', price: 0, icon: '·', default: true },
    { id: 'frame_none', category: 'avatarFrame', name: '无边框', desc: '默认头像边框。', price: 0, icon: '○', default: true },
    { id: 'death_default', category: 'deathScreen', name: '经典结算', desc: '默认结算画面。', price: 0, icon: '★', default: true },
    { id: 'record_default', category: 'recordFx', name: '经典新纪录', desc: '默认破纪录提示。', price: 0, icon: '★', default: true },
    { id: 'bg_default', category: 'profileBg', name: '默认主页', desc: '默认个人主页。', price: 0, icon: '🏠', default: true },
  ]);

  const SHOP_ITEMS = Object.freeze([
    ...DEFAULT_SHOP_ITEMS,
    { id: 'trail_neon', category: 'trail', name: '霓虹光轨', desc: '赛博朋克青色与品红发光线条。', price: 4000, icon: '🟦' },
    { id: 'trail_fire', category: 'trail', name: '烈焰风火轮', desc: '橙红残影，跳跃留下火圈。', price: 5000, icon: '🔥' },
    { id: 'trail_star', category: 'trail', name: '星空轨迹', desc: '闪烁的星星与星云。', price: 6000, icon: '✨' },
    { id: 'trail_leaf', category: 'trail', name: '落叶缤纷', desc: '飘落的秋叶拖尾。', price: 4000, icon: '🍂' },
    { id: 'trail_aurora', category: 'trail', name: '极光绸影', desc: '青绿与紫罗兰渐层的极光残影。', price: 9600, icon: '🌌' },
    { id: 'trail_glacier', category: 'trail', name: '冰晶魅影', desc: '冰蓝透亮的寒霜残影，步步生光。', price: 8800, icon: '🧊' },
    { id: 'fx_sakura', category: 'stompFx', name: '樱花散落', desc: '踩死怪物时炸出粉色花瓣。', price: 6000, icon: '🌸' },
    { id: 'fx_jelly', category: 'stompFx', name: '果冻爆裂', desc: '怪物碎成彩色果冻方块。', price: 4000, icon: '🍬' },
    { id: 'fx_pixel', category: 'stompFx', name: '像素碎块', desc: '怪物碎成 8-bit 方块。', price: 5000, icon: '🟪' },
    { id: 'fx_bubble', category: 'stompFx', name: '虹彩泡泡', desc: '踩中怪物时，升起一串折射虹光的泡泡。', price: 7600, icon: '🫧' },
    { id: 'fx_starfall', category: 'stompFx', name: '流星许愿', desc: '踩踏瞬间，星屑与流星四散飞舞。', price: 8800, icon: '🌠' },
    { id: 'fx_confetti', category: 'stompFx', name: '彩纸礼花', desc: '每一下踩踏，都像拉开一只缤纷礼花筒。', price: 8200, icon: '🎊' },
    { id: 'coin_diamond', category: 'coinFx', name: '钻石金币', desc: '蓝色菱形金币，收集时爆出十字光。', price: 10000, icon: '💎' },
    { id: 'coin_donut', category: 'coinFx', name: '甜甜圈金币', desc: '粉色糖霜甜甜圈。', price: 7500, icon: '🍩' },
    { id: 'coin_star', category: 'coinFx', name: '星愿金币', desc: '旋转的金色五角星，收集时洒下星屑。', price: 12800, icon: '⭐' },
    { id: 'coin_heart', category: 'coinFx', name: '恋心金币', desc: '粉红爱心金币，每枚都像一颗小糖果。', price: 15000, icon: '💗' },
    { id: 'weather_snow', category: 'weather', name: '专属气象 · 雪', desc: '屏幕飘落雪花，不参与判定。', price: 10000, icon: '❄' },
    { id: 'weather_rain', category: 'weather', name: '专属气象 · 雨', desc: '屏幕划过雨滴线条。', price: 10000, icon: '🌧' },
    { id: 'weather_petals', category: 'weather', name: '樱吹雪', desc: '粉色花瓣随风旋转飘落，不参与判定。', price: 12000, icon: '🌸' },
    { id: 'weather_fireflies', category: 'weather', name: '萤火夏夜', desc: '点点流萤在林间明灭盘旋，不参与判定。', price: 14000, icon: '✨' },
    { id: 'weather_autumn', category: 'weather', name: '枫叶信笺', desc: '红枫与银杏随风来信，不参与判定。', price: 12000, icon: '🍁' },
    { id: 'comp_lumi', category: 'companion', name: '星灵露露', desc: '一只绕着你公转的小星星精灵，只负责陪跑。', price: 18000, icon: '🌟' },
    { id: 'comp_mochi', category: 'companion', name: '云朵兔麻薯', desc: '软乎乎的云朵兔，蹦蹦跳跳跟在身后。', price: 16000, icon: '🐰' },
    { id: 'title_speed', category: 'title', name: '极速传说', desc: '在排行榜显示「极速传说」。', price: 15000, icon: '⚡' },
    { id: 'title_runner', category: 'title', name: '万米肝帝', desc: '在排行榜显示「万米肝帝」。', price: 7500, icon: '🏃' },
    { id: 'title_slip', category: 'title', name: '手残党', desc: '在排行榜显示「手残党」。', price: 2500, icon: '🩹' },
    { id: 'rank_glow', category: 'rankEffect', name: '霸屏高亮', desc: '排行榜自己的整行淡金发光。', price: 15000, icon: '💛' },
    { id: 'rank_rainbow', category: 'rankEffect', name: '彩虹排行', desc: '排行榜整行显示彩虹渐变。', price: 10000, icon: '🌈' },
    { id: 'frame_crown', category: 'avatarFrame', name: '王冠流光', desc: '金冠头像边框，带流光动画。', price: 15000, icon: '👑' },
    { id: 'frame_prism', category: 'avatarFrame', name: '棱彩虹环', desc: '虹彩流转的棱镜头像框，随光变色。', price: 22000, icon: '💠' },
    { id: 'death_tomb', category: 'deathScreen', name: '专属败北图', desc: '结算画面变成墓碑与摔碎手柄。', price: 6000, icon: '🪦' },
    { id: 'record_firework', category: 'recordFx', name: '破纪录烟花', desc: '破纪录时全屏撒花并放烟花。', price: 7500, icon: '🎆' },
    { id: 'profile_badge', category: 'profileBg', name: '成就勋章墙', desc: '主页展示 3 个最稀有成就。', price: 15000, icon: '🎖' },
  ]);

  const SHOP_ITEM_MAP = new Map(SHOP_ITEMS.map((item) => [item.id, item]));
  const DEFAULT_OWNED_ITEMS = DEFAULT_SHOP_ITEMS.map((item) => item.id);

  const ONLINE = Object.freeze({
    url: 'https://jwhfpixplrltncxeoydb.supabase.co',
    key: 'sb_publishable_cGTEJNDDMo5rN9wha6EJ2w_Iao0DV1y',
    table: 'scores',
    achievementTable: 'achievement_boards',
    timeout: 15000,
    limit: 200,
    fetchLimit: 800,
    epoch: '2026-11-07T02:45:30Z',
    wechatAuth: 'https://jwhfpixplrltncxeoydb.supabase.co/functions/v1/wechat-auth',
    wechatProfile: 'https://jwhfpixplrltncxeoydb.supabase.co/functions/v1/wechat-profile',
  });

  const BOARD_LIMIT = 300;
  const BOARD_DISPLAY_LIMIT = 200;
  const MIN_LEADERBOARD_DISTANCE = 100;
  const STOMP_MIN_VY = 180;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const mod = (n, m) => ((n % m) + m) % m;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const padScore = (n) => String(Math.max(0, Math.floor(n))).padStart(6, '0');
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

  function readStore(key, fallback = null) {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function seedRandom(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
      const random = Math.floor(Math.random() * 16);
      const value = character === 'x' ? random : (random & 0x3) | 0x8;
      return value.toString(16);
    });
  }

  function isUuid(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''));
  }

  function getOnlinePlayerId() {
    let id = readStore(STORAGE.playerId, '');
    if (!isUuid(id)) {
      id = makeUuid();
      writeStore(STORAGE.playerId, id);
    }
    return id;
  }

  async function fetchWithTimeout(url, options = {}, timeout = ONLINE.timeout) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeout);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h, focusY = 0.5) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) * focusY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /* ==========================================================
     Characters
     ========================================================== */

  const PALETTES = {
    mario: {
      skin: '#ffcb94', shade: '#e7a263', hair: '#5c301b',
      cap: '#ec4245', capShade: '#b31f2e', shirt: '#ec4245',
      overalls: '#2c60c5', overallShade: '#1c4594', shoes: '#60341f',
      shoeSole: '#352116', glove: '#fffaf0', accent: '#ffd23f',
    },
    luigi: {
      skin: '#ffd19d', shade: '#e4a96c', hair: '#57301b',
      cap: '#32b653', capShade: '#187d35', shirt: '#32b653',
      overalls: '#2c60c5', overallShade: '#1c4594', shoes: '#57301d',
      shoeSole: '#332015', glove: '#fffaf0', accent: '#ffd23f',
    },
    peach: {
      skin: '#ffdcc7', shade: '#eeb79e', hair: '#ffd45d',
      hairShade: '#e3ad28', cap: '#f47ca8', capShade: '#cf4e7d',
      shirt: '#f47ca8', overalls: '#f8b4cc', overallShade: '#d9678c',
      shoes: '#f06292', shoeSole: '#b53d67', glove: '#fff9f2',
      accent: '#5cc8ff',
    },
    toad: {
      skin: '#ffe3bd', shade: '#e8c18d', hair: '#eec48d',
      cap: '#f7f0df', capShade: '#d9c9aa', shirt: '#5788df',
      overalls: '#f4ead2', overallShade: '#c9baa2', shoes: '#6f4c39',
      shoeSole: '#3e2c22', glove: '#fffaf0', accent: '#ef4a4d',
    },
    custom: {
      skin: '#ffce9c', shade: '#e8a163', hair: '#5c301b',
      cap: '#7659ff', capShade: '#4e38be', shirt: '#7659ff',
      overalls: '#222f63', overallShade: '#161f46', shoes: '#2d2635',
      shoeSole: '#17141d', glove: '#fffaf0', accent: '#ffd23f',
    },
  };

  const DEFAULT_AVATAR = {
    id: 'default', name: '默认头像', head: 'image',
    file: 'default.svg', src: 'avatars/default.svg',
    portrait: ['#e8f6df', '#8fd6a6'], accent: '#2f9e50', image: null,
  };

  const CUSTOM_AVATAR = {
    id: 'custom', name: '上传照片', head: 'custom', letter: '＋',
    portrait: ['#eee7ff', '#b398f4'], accent: '#e14347',
  };

  let AVATARS = [DEFAULT_AVATAR, CUSTOM_AVATAR];

  const avatarById = (id) => AVATARS.find((a) => a.id === id) || AVATARS[0] || DEFAULT_AVATAR;
  const paletteFor = (id) => PALETTES[id] || PALETTES.custom;
  const paletteForAvatar = (avatar) => {
    if (avatar && avatar.head === 'image') {
      return {
        ...PALETTES.custom,
        cap: avatar.accent || PALETTES.custom.cap,
        shirt: avatar.accent || PALETTES.custom.shirt,
      };
    }
    return paletteFor(avatar && avatar.id);
  };

  function makeImageAvatar(item) {
    const file = String(item.file || '');
    const src = file.startsWith('data:') ? file : `avatars/${file}`;
    return {
      id: String(item.id || file || 'avatar'),
      name: String(item.name || '头像'),
      head: 'image',
      file,
      src,
      portrait: ['#e8f6df', item.accent || '#8fd6a6'],
      accent: item.accent || '#2f9e50',
      image: null,
    };
  }

  function readImportedAvatars() {
    try {
      const parsed = JSON.parse(readStore(STORAGE.avatarImports, '[]') || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => item && item.data).slice(-24);
    } catch (error) {
      return [];
    }
  }

  function buildAvatarList() {
    const list = [];
    const seen = new Set();
    const manifest = Array.isArray(window.AVATAR_MANIFEST) ? window.AVATAR_MANIFEST : [];
    for (const item of manifest) {
      if (!item || !item.file) continue;
      const avatar = makeImageAvatar(item);
      if (seen.has(avatar.id)) continue;
      seen.add(avatar.id);
      list.push(avatar);
    }
    for (const item of readImportedAvatars()) {
      const avatar = makeImageAvatar({ id: item.id, name: item.name, file: item.data, accent: '#4b87e5' });
      if (seen.has(avatar.id)) continue;
      seen.add(avatar.id);
      list.push(avatar);
    }
    if (!list.length) {
      list.push(makeImageAvatar({ id: 'default', name: '默认头像', file: 'default.svg' }));
    }
    list.push(CUSTOM_AVATAR);
    return list;
  }

  function loadAvatarImage(avatar) {
    if (!avatar || avatar.head !== 'image' || !avatar.src || avatar.image) return;
    const image = new Image();
    image.onload = () => {
      avatar.image = image;
      if (selectedAvatar().id === avatar.id) {
        refreshAvatarUI();
        drawHudAvatar(avatar);
      }
    };
    image.onerror = () => {
      avatar.image = null;
    };
    image.src = avatar.src;
  }

  function loadAllAvatarImages(list = AVATARS) {
    for (const avatar of list) loadAvatarImage(avatar);
  }

  function loadCustomImageData(data) {
    state.customData = data;
    state.customImage = null;
    if (!data) {
      refreshAvatarUI();
      return;
    }
    const image = new Image();
    image.onload = () => {
      state.customImage = image;
      refreshAvatarUI();
      drawHudAvatar(selectedAvatar());
    };
    image.onerror = () => {
      state.customImage = null;
      if (state.selected === 'custom') {
        state.selected = (AVATARS[0] && AVATARS[0].id) || 'default';
        writeStore(STORAGE.avatar, state.selected);
      }
      refreshAvatarUI();
    };
    image.src = data;
  }

  function applyAvatarFromStorage() {
    const stored = readStore(STORAGE.avatar, null);
    const custom = readStore(STORAGE.custom, null);
    AVATARS = buildAvatarList();
    loadAllAvatarImages();
    state.selected = AVATARS.some((avatar) => avatar.id === stored) ? stored : ((AVATARS[0] && AVATARS[0].id) || 'default');
    if (state.selected === 'custom' && !custom) state.selected = (AVATARS[0] && AVATARS[0].id) || 'default';
    if (custom !== state.customData || (custom && !state.customImage)) loadCustomImageData(custom);
    refreshAvatarUI();
  }

  /* ==========================================================
     Game rules: easy / normal / hard / extreme
     ========================================================== */

  const BLOCK_PRIZE = Object.freeze({ heartChance: .25, score: [500, 1500] });

  const MODE_RULES = Object.freeze({
    easy: Object.freeze({
      key: 'easy',
      label: '简单',
      tagline: '570 极速 · 20 币回心 · 跳跃 100%',
      stompBase: 1000,
      comboMultiply: true,
      blockPrize: BLOCK_PRIZE,
      coinsPerHeart: 20,
      maxSpeed: 570,
      jumpHeightScale: 1,
      hurtInvincible: 1.75,
      pitInvincible: 2.1,
      pitRescue: true,
      maxHearts: 3,
      heal: true,
      heartPrize: true,
      enemies: false,
      flyers: false,
      spikes: false,
      groundSpeed: 1.5,
    }),
    normal: Object.freeze({
      key: 'normal',
      label: '普通',
      tagline: '700 极速 · 30 币回心 · 跳跃 95%',
      stompBase: 1000,
      comboMultiply: true,
      blockPrize: BLOCK_PRIZE,
      coinsPerHeart: 30,
      maxSpeed: 700,
      jumpHeightScale: .95,
      hurtInvincible: 1.225,
      pitInvincible: 1.47,
      pitRescue: true,
      maxHearts: 3,
      heal: true,
      heartPrize: true,
      flyers: false,
      groundSpeed: 2,
    }),
    hard: Object.freeze({
      key: 'hard',
      label: '困难',
      tagline: '805 极速 · 60 币回心 · 跳跃 92.15%',
      stompBase: 1000,
      comboMultiply: true,
      blockPrize: BLOCK_PRIZE,
      coinsPerHeart: 60,
      maxSpeed: 805,
      jumpHeightScale: .9215,
      hurtInvincible: .8,
      pitInvincible: .8,
      pitRescue: true,
      maxHearts: 3,
      heal: true,
      heartPrize: true,
      groundSpeed: 2.5,
    }),
    extreme: Object.freeze({
      key: 'extreme',
      label: '极限',
      tagline: '一颗心 · 无法回血 · 805 极速 · 跳跃 92.15%',
      stompBase: 1000,
      comboMultiply: true,
      blockPrize: BLOCK_PRIZE,
      coinsPerHeart: 60,
      maxSpeed: 805,
      jumpHeightScale: .9215,
      hurtInvincible: .8,
      pitInvincible: .8,
      pitRescue: true,
      maxHearts: 1,
      heal: false,
      heartPrize: true,
      groundSpeed: 2.5,
    }),
  });

  const LEGACY_RULES = Object.freeze({ key: 'legacy', label: '旧版' });
  const RULES_BY_KEY = {
    easy: MODE_RULES.easy,
    normal: MODE_RULES.normal,
    hard: MODE_RULES.hard,
    extreme: MODE_RULES.extreme,
    legacy: LEGACY_RULES,
  };

  const rulesFor = (difficulty) => MODE_RULES[difficulty] || MODE_RULES.normal;
  const modeKeyFor = (difficulty) => (MODE_RULES[difficulty] ? difficulty : 'normal');
  const isModeKey = (value) => Object.prototype.hasOwnProperty.call(MODE_RULES, value);

  const formatNumber = (value) => String(Math.max(0, Math.floor(value))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  function formatDuration(seconds) {
    const total = Math.max(0, Math.round(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
    return `${minutes}:${String(rest).padStart(2, '0')}`;
  }

  function formatBoardDate(timestamp) {
    const date = new Date(timestamp);
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  const MILESTONES = Object.freeze([
    { id: 's50k', type: 'score', score: 50000, title: '小试牛刀', label: '50,000 分' },
    { id: 's100k', type: 'score', score: 100000, title: '千里之行,始于足下', label: '100,000 分' },
    { id: 's500k', type: 'score', score: 500000, title: '一骑绝尘', label: '500,000 分' },
    { id: 's1m', type: 'score', score: 1000000, title: '登峰造极', label: '1,000,000 分' },
    { id: 'c3', type: 'combo', combo: 1, title: '见鬼去吧', label: '踩中 1 只小怪' },
    { id: 'c5', type: 'combo', combo: 5, title: '五连绝世', label: '连续踩中 5 只小怪' },
    { id: 'doubleStomp', type: 'doubleStomp', title: '一箭双雕', label: '同一帧同时踩中 2 只小怪' },
    { id: 'c10', type: 'stompScore', stompScore: 50000, title: '天赐良机', label: '单次踩怪获得 50,000+ 分' },
    { id: 'b4900', type: 'blockScoreRatio', title: '幸运暴击', label: '问号砖本次得分达到最高可能分数的 95%' },
    { id: 'heartPrize', type: 'heartPrize', title: '物超所值', label: '在问号砖里获得回一颗心的奖励' },
    { id: 'dmg3', type: 'tripleDamage', title: '天煞孤星', label: '4 秒内连续受到 3 次伤害' },
    { id: 'secondDown', type: 'secondHeartDown', title: '超越生死', label: '1 心回到 2 心后 1 秒内又掉一颗心' },
    { id: 'offscreen', type: 'offscreen', title: '这上面的风景不错', label: '身体完全超出屏幕外' },
    { id: 'offscreenPit', type: 'offscreenPit', title: '上天入地', label: '离屏后掉入深坑死亡' },
    { id: 'm21k', type: 'distance', meters: 21000, title: '半马选手', label: '半程马拉松 · 21 公里' },
    { id: 'm42k', type: 'distance', meters: 42000, title: '新的全马世界纪录!', label: '全程马拉松 · 42 公里' },
    { id: 'm100k', type: 'distance', meters: 100000, title: '热门景点', label: '100 公里' },
    { id: 'airDancer', type: 'doubleJumpsRun', value: 30, title: '空中舞者', label: '单局完成 30 次二段跳' },
    { id: 'airTime', type: 'airTime', seconds: 120, title: '天马行空', label: '单局累计滞空 120 秒' },
    { id: 'jump200', type: 'jumpsRun', value: 200, title: '跃跃欲试', label: '单局跳跃 200 次' },
    { id: 'airFirstFlyer', type: 'flyingStompsRun', value: 1, title: '空中楼阁', label: '首次踩中飞行小怪' },
    { id: 'airChain3', type: 'airStompChain', value: 3, title: '轻功怪上飘', label: '连续踩中 3 个敌人且不落地' },
    { id: 'airDouble50', type: 'doubleJumpsRun', value: 50, title: '扶摇直上', label: '单局完成 50 次二段跳' },
    { id: 'airDouble5NoGround', type: 'airDoubleJumpChain', value: 5, title: '凌波微步', label: '连续完成 5 次二段跳且不踩地面' },
    { id: 'groundStomp20', type: 'groundStompsRun', value: 20, title: '降妖伏魔', label: '单局踩中 20 个地面小怪' },
    { id: 'flyerStomp5', type: 'flyingStompsRun', value: 5, title: '一网打尽', label: '单局踩中 5 个飞行小怪' },
    { id: 'bothStomps10', type: 'bothStompsRun', value: 10, title: '我全都要', label: '单局地面、飞行小怪各踩中 10 个' },
    { id: 'noStomp1000m', type: 'noStompDistance', meters: 1000, title: '独善其身', label: '单局跑出 1,000 米且不踩任何敌人' },
    { id: 'flyerOnly5', type: 'flyerOnlyStomps', value: 5, title: '高瞻远瞩', label: '单局踩中 5 个飞行小怪且不踩地面小怪' },
    { id: 'coins500', type: 'coinsRun', value: 500, title: '积少成多', label: '单局收集 500 枚金币' },
    { id: 'coinHeal1', type: 'coinHealsRun', value: 1, title: '回心转意', label: '第一次触发金币回心' },
    { id: 'coinHealAlmost', type: 'nearHealDeath', title: '功亏一篑', label: '距离回心只差 1 枚金币时被击败' },
    { id: 'coinHeal10', type: 'coinHealsRun', value: 10, title: '三回九转', label: '单局触发金币回心 10 次' },
    { id: 'coinAvoid', type: 'lowCoinsRun', meters: 500, maxCoins: 3, title: '金币绝缘体', label: '单局 500 米且金币不超过 3 枚' },
    { id: 'noDamage10k', type: 'noDamageDistance', meters: 10000, title: '毫发无伤', label: '非极限难度，单局 10,000 米无受伤' },
    { id: 'allModes10', type: 'modesRuns', value: 10, title: '难度收藏家', label: '四个难度各完成 10 局' },
    { id: 'localTop10', type: 'globalTop10', title: '名列前茅', label: '首次进入任一难度全球排行榜前 10' },
    { id: 'runs100', type: 'completedRuns', value: 100, title: '百炼成钢', label: '累计完成 100 局' },
    { id: 'coins10000', type: 'totalCoins', value: 10000, title: '积羽沉舟', label: '累计收集 10,000 枚金币' },
    { id: 'stomps500', type: 'totalStomps', value: 500, title: '百步穿杨', label: '累计踩中 500 个敌人' },
    { id: 'doubleJumps1000', type: 'totalDoubleJumps', value: 1000, title: '千锤百炼', label: '累计完成 1,000 次二段跳' },
    { id: 'speedCap30', type: 'speedHold', seconds: 30, title: '追风逐电', label: '困难/极限达到速度上限并保持 30 秒' },
    { id: 'modes1000m', type: 'modesDistance', meters: 1000, title: '四通八达', label: '四个难度均达到 1,000 米' },
    { id: 'globalFirst', type: 'globalFirst', title: '天下无双', label: '登上任一难度全球排行榜第 1' },
    { id: 'allModesTop10', type: 'modesGlobalTop10', title: '四角俱全', label: '四个难度均进入全球排行榜前 10' },
    { id: 'runs1000', type: 'completedRuns', value: 1000, title: '千载难逢', label: '累计完成 1,000 局' },
    { id: 'total100k', type: 'totalDistance', value: 100000, title: '十万八千里', label: '所有对局累计跑出 100,000 米' },
    { id: 'nickname2', type: 'nicknameChanges', value: 2, title: '朝令夕改', label: '用完 30 天内 2 次昵称修改机会' },
    { id: 'retry5s', type: 'quickRetry', title: '卷土重来', label: '失败后 5 秒内重新开始' },
    { id: 'pause5', type: 'pauseCount', value: 5, title: '三思而行', label: '单局暂停 5 次' },
    { id: 'nightRun', type: 'finishHour', startHour: 0, endHour: 5, title: '披星戴月', label: '0:00—5:00 之间完成一局' },
    { id: 'morningRun', type: 'finishHour', startHour: 5, endHour: 7, title: '闻鸡起舞', label: '5:00—7:00 之间完成一局' },
    { id: 'wipeData', type: 'wipedData', title: '一扫而空', label: '使用一次本机数据清理功能' },
    { id: 'completionist', type: 'completionist', title: '功德圆满', label: '解锁其他全部 53 个成就' },
  ]);

  const ACHIEVEMENT_GROUPS = Object.freeze([
    { id: 'journey', label: '征程', color: '#c98a2e', branchIds: ['score', 'distance', 'journey'] },
    { id: 'adventure', label: '冒险', color: '#c4553f', branchIds: ['combat', 'air', 'survival'] },
    { id: 'fortune', label: '机缘', color: '#7f5bb5', branchIds: ['coins', 'odd', 'hall'] },
  ]);

  const ACHIEVEMENT_BRANCHES = Object.freeze([
    { id: 'score', label: '分数', color: '#d79b26', ids: ['s50k', 's100k', 's500k', 's1m'] },
    { id: 'distance', label: '距离', color: '#2f9e72', ids: ['m21k', 'm42k', 'm100k'] },
    {
      id: 'journey',
      label: '旅程',
      color: '#8a63c8',
      ids: [
        'allModes10', 'localTop10', 'runs100', 'coins10000', 'stomps500', 'doubleJumps1000',
        'speedCap30', 'modes1000m', 'globalFirst', 'allModesTop10', 'runs1000', 'total100k',
      ],
    },
    {
      id: 'combat',
      label: '战斗',
      color: '#4b87e5',
      ids: ['c3', 'c5', 'doubleStomp', 'c10', 'groundStomp20', 'flyerStomp5', 'bothStomps10', 'noStomp1000m', 'flyerOnly5'],
    },
    {
      id: 'air',
      label: '空中',
      color: '#16a6b6',
      ids: ['airDancer', 'airTime', 'jump200', 'airFirstFlyer', 'airChain3', 'airDouble50', 'airDouble5NoGround'],
    },
    {
      id: 'survival',
      label: '生存',
      color: '#d95745',
      ids: ['dmg3', 'secondDown', 'offscreen', 'offscreenPit', 'noDamage10k'],
    },
    {
      id: 'coins',
      label: '金币',
      color: '#b9891f',
      ids: ['b4900', 'heartPrize', 'coins500', 'coinHeal1', 'coinHealAlmost', 'coinHeal10', 'coinAvoid'],
    },
    {
      id: 'odd',
      label: '奇趣',
      color: '#d67b35',
      ids: ['nickname2', 'retry5s', 'pause5', 'nightRun', 'morningRun', 'wipeData'],
    },
    { id: 'hall', label: '殿堂', color: '#b58a35', ids: ['completionist'] },
  ]);

  const HIDDEN_ACHIEVEMENTS = new Set([
    'c10',
    'noStomp1000m',
    'flyerOnly5',
    'dmg3',
    'secondDown',
    'offscreen',
    'offscreenPit',
    'coinHealAlmost',
    'coinAvoid',
    'nickname2',
    'retry5s',
    'pause5',
    'nightRun',
    'morningRun',
  ]);

  const ACHIEVEMENT_ICONS = Object.freeze({
    star: '<path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.6Z"/>',
    coins: '<circle cx="9" cy="9" r="4.2"/><circle cx="15" cy="15" r="4.2" opacity=".72"/><path d="M9 6.8v4.4M7.7 8.2h2.6M14.6 12.8v4.4M13.4 14.2h2.4" fill="none" stroke="#3b2a15" stroke-width="1.1" stroke-linecap="round"/>',
    crown: '<path d="M3 18.2 4.6 7.8l4.2 3.2L12 5.1l3.2 5.9 4.2-3.2L21 18.2H3Z"/>',
    trophy: '<path d="M7 4h10v4.2a5 5 0 0 1-10 0V4Zm-2.3 1.2h2.5v3.1H4.7V5.2Zm12.1 0h2.5v3.1h-2.5V5.2ZM10.4 13.3h3.2v3.1h-3.2v-3.1ZM7.6 19.5h8.8V21H7.6v-1.5Z"/>',
    boot: '<path d="M6 3.8h5.2v8.1c1.8.7 3.2 2.2 3.2 4.4V19H5.5v-5.6H6V3.8Zm9.6 11.6c1.8.9 2.9 2.1 2.9 3.6H15v-3.6h.6Z"/>',
    flame: '<path d="M12.2 2.6c1 3.3-.6 4.8-2.2 6.7-1.4 1.7-2.7 3.2-2.7 5.3a4.7 4.7 0 0 0 9.4 0c0-2.6-1.5-4.4-3.1-6.5-.6 1.2-1.2 1.8-2 2.3.4-2.7.9-5.2.6-7.8Z"/>',
    comet: '<circle cx="8.2" cy="15.8" r="4.2"/><path d="M13.2 10.8 21 3M15 13l4.4-1M11 6l1-4.4M17 15l-1 4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    dice: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="9" cy="15" r="1.2"/><circle cx="15" cy="15" r="1.2"/>',
    heart: '<path d="M12 21S3.4 15.4 3.4 9.2A4.9 4.9 0 0 1 12 5.5a4.9 4.9 0 0 1 8.6 3.7C20.6 15.4 12 21 12 21Z"/>',
    skull: '<path d="M12 3a7.3 7.3 0 0 0-7.3 7.3c0 2.5 1.2 4.5 3.3 5.7V19h8v-3c2.1-1.2 3.3-3.2 3.3-5.7A7.3 7.3 0 0 0 12 3Zm-3 8.3a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6Zm6 0a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6ZM10.7 20.5v1.8h2.6v-1.8h-2.6Z"/>',
    brokenHeart: '<path d="M12 21S3.4 15.4 3.4 9.2A4.9 4.9 0 0 1 12 5.5a4.9 4.9 0 0 1 8.6 3.7C20.6 15.4 12 21 12 21Z"/><path d="m12 6.3-1.7 4.1 2.8 2.1-2 5.5" fill="none" stroke="#fff9e9" stroke-width="1.6" stroke-linejoin="round"/>',
    rocket: '<path d="M14.7 3.2c2.5.3 4.4 2.2 5 4.7-2.5.3-4.5-.4-6.2-1.2L9 11.4l3.6 3.6 4.7-4.5c.8 1.7 1.5 3.7 1.2 6.2-2.5-.6-4.4-2.5-4.7-5L8.9 16l-1 4.8-2.8-2.8L9.9 17l4.8-5.9c-.6-2.5.3-5.1-1.7-7.1l1.7-.8Z"/><circle cx="15.5" cy="7.1" r="1.5" fill="#fff9e9"/>',
    cloud: '<path d="M6.1 18.4h11.7a3.5 3.5 0 0 0 .4-7 5.9 5.9 0 0 0-11.2-1.3 4.3 4.3 0 0 0-.9 8.3Z"/>',
    doubleBoot: '<path d="M3.9 3.6h4.3v7.2c1.5.6 2.6 1.9 2.6 3.7V19H3.2v-4.5h.7V3.6Zm7.9 0h4.3v7.2c1.5.6 2.6 1.9 2.6 3.7V19h-7.6v-4.5h.7V3.6Z"/>',
    flag: '<path d="M5.5 21V3.2h2v17.8h-2Zm3 0V4.2h10.8l-2.4 4.1 2.4 4.1H8.5v8.6Z"/>',
    medal: '<path d="m8.1 3 2.1 6.1-2.8 2.2L4.5 3h3.6Zm7.8 0h3.6l-2.9 8.3-2.8-2.2L16 3Z"/><circle cx="12" cy="15.2" r="5.2"/><path d="m12 12.2.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8Z" fill="#fff9e9"/>',
    mountain: '<path d="M2.8 20 9 8.2 12.3 15l1.9-3.1L21.2 20H2.8Z"/><circle cx="17.5" cy="6.2" r="2.4"/>',
    parachute: '<path d="M12 3a7.6 7.6 0 0 0-7.6 7.6h15.2A7.6 7.6 0 0 0 12 3Z"/><path d="M4.4 10.6c2.5.8 5 1.2 7.6 1.2s5.1-.4 7.6-1.2M7.7 10.6 10 21h4l2.3-10.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    wing: '<path d="M12 12c-4.4-5.3-8.1-5.7-9.2-2.4-1 3.2 3.2 5.6 9.2 6.4 6-.8 10.2-3.2 9.2-6.4C20.1 6.3 16.4 6.7 12 12Z"/><path d="M4 8.6c3.6 1.1 6.2 3 8 5.2 1.8-2.2 4.4-4.1 8-5.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
    hourglass: '<path d="M6.4 3h11.2v3.1c0 2.7-3.6 4.5-5.6 5.9 2 1.4 5.6 3.2 5.6 5.9V21H6.4v-3.1c0-2.7 3.6-4.5 5.6-5.9-2-1.4-5.6-3.2-5.6-5.9V3Z"/><path d="M7.4 6.2h9.2M7.4 17.8h9.2" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>',
    up: '<path d="M12 3 19 15h-4.2v6H9.2v-6H5l7-12Z"/><path d="M2.6 5.8 5 4.1M21.4 5.8 19 4.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    flyer: '<path d="M12 6.4c-4.3-2.6-8.7-1.7-9.3 2-.4 2.5 3.2 4.6 8 5.1-.4 2.8.3 5.1 2 6.5 1.4-2.1 2.2-4.4 2.2-6.6 4.9-.5 8.5-2.6 8.1-5.1-.6-3.7-5-4.6-9.3-2Z"/><path d="M12 7v12M8.2 10.4 12 13l3.8-2.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
    chain: '<path d="M4.2 8.2h7.1a3.6 3.6 0 0 1 0 7.2H8.6"/><path d="M19.8 15.8h-7.1a3.6 3.6 0 0 1 0-7.2h2.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="6" cy="19" r="1.5"/><circle cx="18" cy="5" r="1.5"/>',
    doubleJump: '<path d="M6 20V9l5-5v6.5M18 4v11l-5 5v-6.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 6.5 11 8.5M15 17.5l-2-2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    ground: '<path d="M3 17.5c2.5-2.4 5.7-3.6 9-3.6s6.5 1.2 9 3.6"/><path d="M5 20.2h14M12 13V4M9.4 6.6 12 4l2.6 2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="13" r="2.2"/>',
    flyerBoot: '<path d="M4.4 3h4.4v7.2c1.6.6 2.7 2 2.7 3.9V19H3.7v-4.9h.7V3Z"/><path d="M15 4.2c3.2 1.4 5 4.3 5 7.8-2.3.1-4.1-.7-5.4-2.1V4.2Z"/><path d="M14.4 9.2 12.8 7M19 6.2 17.4 4.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
    pair: '<path d="M3.4 4h4v6.8c1.4.6 2.4 1.8 2.4 3.5V19H2.7v-4.7h.7V4Zm7.2 0h4v6.8c1.4.6 2.4 1.8 2.4 3.5V19h-7.1v-4.7h.7V4Z"/><path d="m15.2 4.2 2.2-1.4 2.2 1.4-2.2 1.4-2.2-1.4Z"/>',
    ghost: '<path d="M5 20V9a7 7 0 0 1 14 0v11l-2.4-2-2.3 2-2.3-2-2.3 2L7.4 18 5 20Z"/><circle cx="9.6" cy="9.5" r="1.2"/><circle cx="14.4" cy="9.5" r="1.2"/>',
    scope: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    coinsLow: '<circle cx="9" cy="10" r="4.3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 10h4M9 8v4" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="m5 20 4-4M9 20l-4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    modes: '<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="1.4"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="1.4"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="1.4"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="1.4"/>',
    ribbon: '<path d="M7.2 3h9.6v6.8c0 2.8-2.1 5-4.8 5s-4.8-2.2-4.8-5V3Z"/><path d="m12 14.8-3.6 3.2L10 21l2-1.8 2 1.8 1.6-3-3.6-3.2Z"/><path d="M9.4 6h5.2M9.4 8.6h5.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
    speed: '<path d="M4 17.5a8 8 0 1 1 16 0"/><path d="m12 13 4.8-4.8M6 17.5h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="13" r="1.8"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.4 9.5h17.2M3.4 14.5h17.2M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3Z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    road: '<path d="M5 21 8 3h8l3 18H5Z"/><path d="M12 4v3M12 10v3M12 16v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    tag: '<path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-8 8-10-10Z"/><circle cx="7.4" cy="7.4" r="1.7"/>',
    restart: '<path d="M5 8.5A8 8 0 1 1 4 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 3.5v5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    moon: '<path d="M20.5 14.8A8.6 8.6 0 0 1 9.2 3.5a8.6 8.6 0 1 0 11.3 11.3Z"/><path d="m17 4 .6 1.5L19 6l-1.4.6L17 8l-.6-1.4L15 6l1.4-.5L17 4Z"/>',
    sunrise: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 4v4M4.6 8.6l2.8 2.8M19.4 8.6l-2.8 2.8M1.8 21h20.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    broom: '<path d="m5 20 9-9 2 2-9 9-2-2Z"/><path d="M15 9.5c1.8-2.7 4.3-4 7-3.6-.3 2.8-1.7 5.1-4.2 6.6L15 9.5Z"/><path d="m13.8 12.8 2.4 2.4" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    infinity: '<path d="M7.2 8.2c-3.1 0-4.7 1.7-4.7 3.8s1.6 3.8 4.7 3.8c3.8 0 5.8-7.6 9.6-7.6 3.1 0 4.7 1.7 4.7 3.8s-1.6 3.8-4.7 3.8c-3.8 0-5.8-7.6-9.6-7.6Z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  });

  const ACHIEVEMENT_META = Object.freeze({
    s50k: { icon: 'star', description: '单局得分达到 50,000 分。' },
    s100k: { icon: 'coins', description: '单局得分达到 100,000 分。' },
    s500k: { icon: 'crown', description: '单局得分达到 500,000 分。' },
    s1m: { icon: 'trophy', description: '单局得分达到 1,000,000 分，登峰造极。' },
    c3: { icon: 'boot', description: '踩中 1 只小怪。' },
    c5: { icon: 'flame', description: '连续踩中 5 只小怪。' },
    doubleStomp: { icon: 'doubleBoot', description: '同一帧同时踩中两只小怪。' },
    c10: { icon: 'comet', description: '单次踩中一只小怪获得 50,000 分及以上。' },
    b4900: { icon: 'dice', description: '问号砖本次得分达到最高可能分数的 95%。' },
    heartPrize: { icon: 'heart', description: '在问号砖的奖励中获得回一颗心。' },
    dmg3: { icon: 'skull', description: '4 秒内连续受到 3 次伤害，第三次致命也算。' },
    secondDown: { icon: 'brokenHeart', description: '1 颗心时回到 2 颗心，随后 1 秒内又掉一颗心。' },
    offscreen: { icon: 'cloud', description: '角色身体完全超出屏幕顶部，看看上面的风景。' },
    offscreenPit: { icon: 'parachute', description: '先完全离屏，再直接掉入深坑死亡。' },
    m21k: { icon: 'flag', description: '单局距离达到 21 公里。' },
    m42k: { icon: 'medal', description: '单局距离达到 42 公里，新的全马世界纪录!。' },
    m100k: { icon: 'mountain', description: '单局距离达到 100 公里，抵达隐藏的热门景点。' },
    airDancer: { icon: 'wing', description: '单局完成 30 次二段跳。' },
    airTime: { icon: 'hourglass', description: '单局累计滞空 120 秒。' },
    jump200: { icon: 'up', description: '单局跳跃 200 次。' },
    airFirstFlyer: { icon: 'flyer', description: '第一次踩中飞行小怪。' },
    airChain3: { icon: 'chain', description: '连续踩中 3 个敌人且中途不落地。' },
    airDouble50: { icon: 'doubleJump', description: '单局完成 50 次二段跳，扶摇直上。' },
    airDouble5NoGround: { icon: 'doubleJump', description: '连续完成 5 次二段跳且不踩地面。' },
    groundStomp20: { icon: 'ground', description: '单局踩中 20 个地面小怪。' },
    flyerStomp5: { icon: 'flyerBoot', description: '单局踩中 5 个飞行小怪。' },
    bothStomps10: { icon: 'pair', description: '单局踩中 10 个地面小怪和 10 个飞行小怪。' },
    noStomp1000m: { icon: 'ghost', description: '单局跑出 1,000 米且不踩任何敌人。' },
    flyerOnly5: { icon: 'scope', description: '单局踩中 5 个飞行小怪，且不踩地面小怪。' },
    coins500: { icon: 'coinsLow', description: '单局收集 500 枚金币。' },
    coinHeal1: { icon: 'heart', description: '第一次触发金币回心。' },
    coinHealAlmost: { icon: 'brokenHeart', description: '距离下一次金币回心只差 1 枚时被击败。' },
    coinHeal10: { icon: 'modes', description: '单局触发金币回心 10 次。' },
    coinAvoid: { icon: 'ghost', description: '单局跑出 500 米，收集金币不超过 3 枚。' },
    noDamage10k: { icon: 'ribbon', description: '非极限难度下单局跑出 10,000 米且一次未受伤。' },
    allModes10: { icon: 'modes', description: '四个难度各完成 10 局。' },
    localTop10: { icon: 'medal', description: '首次进入任一难度全球排行榜前 10。' },
    runs100: { icon: 'star', description: '累计完成 100 局。' },
    coins10000: { icon: 'coins', description: '累计收集 10,000 枚金币。' },
    stomps500: { icon: 'boot', description: '累计踩中 500 个敌人。' },
    doubleJumps1000: { icon: 'doubleJump', description: '累计完成 1,000 次二段跳。' },
    speedCap30: { icon: 'speed', description: '在困难或极限难度达到当前上限速度，并保持 30 秒。' },
    modes1000m: { icon: 'road', description: '四个难度均达到 1,000 米。' },
    globalFirst: { icon: 'globe', description: '登上任一难度全球排行榜第 1 名。' },
    allModesTop10: { icon: 'tag', description: '四个难度均进入全球排行榜前 10 名。' },
    runs1000: { icon: 'trophy', description: '累计完成 1,000 局。' },
    total100k: { icon: 'infinity', description: '所有对局累计跑出 100,000 米。' },
    nickname2: { icon: 'tag', description: '用完 30 天内的 2 次昵称修改机会。' },
    retry5s: { icon: 'restart', description: '单局失败后 5 秒内重新开始。' },
    pause5: { icon: 'pause', description: '单局中暂停 5 次。' },
    nightRun: { icon: 'moon', description: '在 0:00—5:00 之间完成一局。' },
    morningRun: { icon: 'sunrise', description: '在 5:00—7:00 之间完成一局。' },
    wipeData: { icon: 'broom', description: '使用一次本机数据清理功能。' },
    completionist: { icon: 'infinity', description: '解锁其他全部 53 个成就。' },
  });

  const CHALLENGE_ACHIEVEMENTS = new Set([
    's1m', 'c10', 'm42k', 'm100k', 'secondDown', 'offscreenPit',
    'airDouble5NoGround', 'noStomp1000m', 'flyerOnly5', 'coinHeal10', 'coinAvoid',
    'noDamage10k', 'runs1000', 'total100k', 'speedCap30', 'modes1000m',
    'globalFirst', 'allModesTop10', 'completionist',
    's500k', 'coins10000', 'coins500', 'airTime', 'airDouble50', 'bothStomps10',
  ]);

  function achievementBranch(id) {
    return ACHIEVEMENT_BRANCHES.find((branch) => branch.ids.includes(id)) || ACHIEVEMENT_BRANCHES[0];
  }

  function achievementColor(id) {
    return achievementBranch(id).color;
  }

  function achievementIconMarkup(id) {
    const emblem = window.ACHIEVEMENT_EMBLEMS_V044 && window.ACHIEVEMENT_EMBLEMS_V044[id];
    if (emblem) return `<svg class="ach-emblem ach-emblem--${id}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${emblem}</svg>`;
    const meta = ACHIEVEMENT_META[id] || ACHIEVEMENT_META.s50k;
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ACHIEVEMENT_ICONS[meta.icon] || ACHIEVEMENT_ICONS.star}</svg>`;
  }

  function achievementDescription(id) {
    return (ACHIEVEMENT_META[id] && ACHIEVEMENT_META[id].description) || '';
  }

  function isChallengeAchievement(id) {
    return CHALLENGE_ACHIEVEMENTS.has(id);
  }

  const ACHIEVEMENT_MAP = (() => {
    const rowStartY = 24;
    const rowStepY = 88;
    const groupW = 104;
    const groupH = 56;
    const branchX = 170;
    const branchW = 104;
    const branchH = 38;
    const nodeW = 64;
    const nodeH = 64;
    const nodeX = 302;
    const nodeStepX = 86;
    const maxNodes = Math.max(...ACHIEVEMENT_BRANCHES.map((branch) => branch.ids.length));
    const width = Math.max(700, nodeX + (maxNodes - 1) * nodeStepX + nodeW + 40);
    const height = rowStartY + (ACHIEVEMENT_BRANCHES.length - 1) * rowStepY + nodeH + 40;
    return Object.freeze({
      width,
      height,
      groupX: 24,
      groupW,
      groupH,
      groupBusX: 148,
      branchX,
      branchW,
      branchH,
      nodeX,
      nodeW,
      nodeH,
      nodeStepX,
      rowStartY,
      rowStepY,
    });
  })();

  function formatAchievementDate(timestamp) {
    const date = new Date(timestamp);
    const pad = (value) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function drawBlinkEye(ctx, x, y, rx, ry, blink, irisColor = '#7a4a28') {
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(x - rx * 0.66, y + 1);
      ctx.quadraticCurveTo(x, y + ry * 0.36, x + rx * 0.66, y + 1);
      ctx.strokeStyle = '#3b2a28';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.stroke();
      return;
    }
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = '#fffdf7';
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(43,33,35,.52)';
    ctx.stroke();
    // iris
    ctx.beginPath();
    ctx.ellipse(x + rx * 0.08, y + ry * 0.13, rx * 0.57, ry * 0.66, 0, 0, TAU);
    ctx.fillStyle = irisColor;
    ctx.fill();
    // pupil
    ctx.beginPath();
    ctx.ellipse(x + rx * 0.08, y + ry * 0.14, rx * 0.29, ry * 0.39, 0, 0, TAU);
    ctx.fillStyle = '#252032';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + rx * 0.3, y - ry * 0.18, Math.max(0.65, rx * 0.2), 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  function drawMarioHead(ctx, avatar, opts) {
    const p = paletteFor(avatar.id);
    const isLuigi = avatar.head === 'luigi';
    const blink = opts.blink;
    const hurt = opts.expression === 'hurt';

    // neck
    ctx.fillStyle = p.shade;
    roundedRectPath(ctx, -7, 17, 14, 10, 4);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // ears and sideburn backing
    ctx.beginPath();
    ctx.ellipse(-19, 4, 6.5, 8.5, -0.16, 0, TAU);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(19, 4, 6.5, 8.5, 0.16, 0, TAU);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.stroke();

    // hair behind face
    ctx.beginPath();
    ctx.moveTo(-20, -12);
    ctx.bezierCurveTo(-30, -9, -29, 15, -19, 20);
    ctx.bezierCurveTo(-24, 11, -22, -2, -16, -5);
    ctx.closePath();
    ctx.fillStyle = p.hair;
    ctx.fill();

    // face
    ctx.beginPath();
    ctx.ellipse(0, 3, 21, 19.5, 0, 0, TAU);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // sideburns
    ctx.beginPath();
    ctx.moveTo(-19, 1);
    ctx.quadraticCurveTo(-16, 12, -21, 15);
    ctx.quadraticCurveTo(-24, 5, -20, -2);
    ctx.closePath();
    ctx.fillStyle = p.hair;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(19, 1);
    ctx.quadraticCurveTo(17, 11, 21, 15);
    ctx.quadraticCurveTo(23, 5, 20, -2);
    ctx.closePath();
    ctx.fill();

    // eyes
    if (hurt) {
      ctx.strokeStyle = '#3b2a28';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, -1);
      ctx.lineTo(-4, 4);
      ctx.moveTo(-4, -1);
      ctx.lineTo(-10, 4);
      ctx.moveTo(4, -1);
      ctx.lineTo(10, 4);
      ctx.moveTo(10, -1);
      ctx.lineTo(4, 4);
      ctx.stroke();
    } else {
      drawBlinkEye(ctx, -7.2, 1.6, 4.4, 5.1, blink);
      drawBlinkEye(ctx, 7.2, 1.6, 4.4, 5.1, blink);
    }

    // cheeks
    ctx.fillStyle = 'rgba(239,107,86,.18)';
    ctx.beginPath();
    ctx.ellipse(-14, 11, 4.8, 2.7, 0, 0, TAU);
    ctx.ellipse(14, 11, 4.8, 2.7, 0, 0, TAU);
    ctx.fill();

    // nose
    ctx.beginPath();
    ctx.ellipse(0, 8, 7.8, 6.2, 0, 0, TAU);
    ctx.fillStyle = p.shade;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2.2, 6, 1.4, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.38)';
    ctx.fill();

    // mustache
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.moveTo(-1, 10.4);
    ctx.bezierCurveTo(-8, 9.2, -15, 10.5, -15.5, 13.3);
    ctx.bezierCurveTo(-13.5, 16.3, -5, 16, -1, 13.1);
    ctx.bezierCurveTo(3, 16, 13.5, 16.3, 15.5, 13.3);
    ctx.bezierCurveTo(15, 10.5, 8, 9.2, 1, 10.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2116';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // mouth
    if (hurt) {
      ctx.beginPath();
      ctx.ellipse(0, 19.4, 4.3, 2.8, 0, 0, TAU);
      ctx.fillStyle = '#7b3b38';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-4.2, 18.3);
      ctx.quadraticCurveTo(0, 21.2, 4.2, 18.3);
      ctx.strokeStyle = '#6e3a31';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // cap brim
    ctx.beginPath();
    ctx.moveTo(-23, -13.2);
    ctx.quadraticCurveTo(-2, -9.4, 23, -13.2);
    ctx.quadraticCurveTo(27, -10.3, 20.5, -7.4);
    ctx.quadraticCurveTo(2, -3.7, -20.5, -7.8);
    ctx.quadraticCurveTo(-27, -9.7, -23, -13.2);
    ctx.closePath();
    ctx.fillStyle = p.capShade;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // cap dome
    ctx.beginPath();
    ctx.moveTo(-23, -12.5);
    ctx.bezierCurveTo(-26, -26, -14, -31, 0, -31);
    ctx.bezierCurveTo(14, -31, 26, -26, 23, -12.5);
    ctx.quadraticCurveTo(9, -8.2, 0, -8.4);
    ctx.quadraticCurveTo(-10, -8.2, -23, -12.5);
    ctx.closePath();
    ctx.fillStyle = p.cap;
    ctx.fill();
    ctx.lineWidth = 2.3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // cap highlight
    ctx.beginPath();
    ctx.moveTo(-15, -21);
    ctx.quadraticCurveTo(-9, -27, 2, -27.8);
    ctx.strokeStyle = 'rgba(255,255,255,.38)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    // emblem
    ctx.beginPath();
    ctx.arc(-2, -19, 6.7, 0, TAU);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = isLuigi ? '#2b9c47' : '#e43d40';
    ctx.font = '900 9px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(avatar.letter, -2, -18.6);

    // subtle cap shine
    ctx.beginPath();
    ctx.ellipse(8.5, -23.5, 5.2, 2.1, -0.45, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.fill();
  }

  function drawPeachHead(ctx, avatar, opts) {
    const p = paletteFor('peach');
    const blink = opts.blink;
    const hurt = opts.expression === 'hurt';

    // back hair
    ctx.beginPath();
    ctx.moveTo(-26, -7);
    ctx.bezierCurveTo(-36, 2, -31, 24, -24, 27);
    ctx.bezierCurveTo(-18, 22, -20, 13, -16, 7);
    ctx.bezierCurveTo(16, 7, 20, 13, 24, 27);
    ctx.bezierCurveTo(32, 24, 36, 2, 26, -7);
    ctx.bezierCurveTo(21, -27, -20, -27, -26, -7);
    ctx.closePath();
    ctx.fillStyle = p.hair;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // neck
    ctx.fillStyle = p.shade;
    roundedRectPath(ctx, -6.5, 17, 13, 10, 4);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // earrings
    ctx.strokeStyle = '#d8a318';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-21, 11, 3.1, 0, TAU);
    ctx.moveTo(24, 8);
    ctx.arc(21, 11, 3.1, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-21, 14.3, 1.5, 0, TAU);
    ctx.arc(21, 14.3, 1.5, 0, TAU);
    ctx.fillStyle = '#6dd4ff';
    ctx.fill();

    // face
    ctx.beginPath();
    ctx.ellipse(0, 3.5, 19, 19, 0, 0, TAU);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // cheek blush
    ctx.fillStyle = 'rgba(250,127,159,.28)';
    ctx.beginPath();
    ctx.ellipse(-13, 9, 4.6, 2.7, 0, 0, TAU);
    ctx.ellipse(13, 9, 4.6, 2.7, 0, 0, TAU);
    ctx.fill();

    // bangs
    ctx.beginPath();
    ctx.moveTo(-25, -6);
    ctx.bezierCurveTo(-21, -20, 4, -27, 24, -10);
    ctx.bezierCurveTo(15, -11, 10, -6, 6, -1);
    ctx.bezierCurveTo(2, -8, -8, -7, -12, 0);
    ctx.bezierCurveTo(-15, -8, -21, -8, -25, -6);
    ctx.closePath();
    ctx.fillStyle = p.hair;
    ctx.fill();
    ctx.strokeStyle = 'rgba(112,74,13,.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // eyebrows
    ctx.strokeStyle = '#9b6b1b';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11.5, -5.5);
    ctx.quadraticCurveTo(-7.5, -7.4, -3.2, -5.7);
    ctx.moveTo(3.2, -5.7);
    ctx.quadraticCurveTo(7.5, -7.4, 11.5, -5.5);
    ctx.stroke();

    // eyes
    if (hurt) {
      ctx.strokeStyle = '#4b3751';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-10, -1);
      ctx.lineTo(-4, 3);
      ctx.moveTo(-4, -1);
      ctx.lineTo(-10, 3);
      ctx.moveTo(4, -1);
      ctx.lineTo(10, 3);
      ctx.moveTo(10, -1);
      ctx.lineTo(4, 3);
      ctx.stroke();
    } else {
      drawBlinkEye(ctx, -7, 1.5, 3.8, 4.6, blink, '#2b7aa8');
      drawBlinkEye(ctx, 7, 1.5, 3.8, 4.6, blink, '#2b7aa8');
      // lashes
      ctx.strokeStyle = '#7b4b4b';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-10.3, -1.5);
      ctx.lineTo(-12.2, -3.2);
      ctx.moveTo(10.3, -1.5);
      ctx.lineTo(12.2, -3.2);
      ctx.stroke();
    }

    // nose
    ctx.beginPath();
    ctx.moveTo(0, 7.5);
    ctx.quadraticCurveTo(2.2, 9.4, 0.4, 10.2);
    ctx.strokeStyle = 'rgba(160,96,80,.65)';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.stroke();

    // lips
    ctx.beginPath();
    if (hurt) {
      ctx.ellipse(0, 15, 3.5, 3, 0, 0, TAU);
      ctx.fillStyle = '#a94b62';
      ctx.fill();
    } else {
      ctx.moveTo(-4, 14);
      ctx.quadraticCurveTo(0, 17, 4, 14);
      ctx.quadraticCurveTo(0, 12.5, -4, 14);
      ctx.fillStyle = '#ef6d8e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(114,41,57,.5)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // crown
    ctx.beginPath();
    ctx.moveTo(-13, -22);
    ctx.lineTo(-16, -32);
    ctx.lineTo(-6, -27);
    ctx.lineTo(0, -35);
    ctx.lineTo(6, -27);
    ctx.lineTo(16, -32);
    ctx.lineTo(13, -21);
    ctx.quadraticCurveTo(0, -17, -13, -22);
    ctx.closePath();
    ctx.fillStyle = '#ffd64e';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -27, 2.1, 0, TAU);
    ctx.fillStyle = '#63c8ff';
    ctx.fill();
    ctx.strokeStyle = '#a97100';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // little hair shine
    ctx.beginPath();
    ctx.moveTo(-20, -11);
    ctx.quadraticCurveTo(-17, -19, -7, -22);
    ctx.strokeStyle = 'rgba(255,255,255,.38)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawToadHead(ctx, avatar, opts) {
    const p = paletteFor('toad');
    const blink = opts.blink;
    const hurt = opts.expression === 'hurt';

    // neck / body top
    ctx.fillStyle = '#f4e7d0';
    roundedRectPath(ctx, -9, 17, 18, 12, 6);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // mushroom cap
    ctx.beginPath();
    ctx.moveTo(-28, -6);
    ctx.bezierCurveTo(-29, -24, -14, -33, 0, -33);
    ctx.bezierCurveTo(14, -33, 29, -24, 28, -6);
    ctx.bezierCurveTo(24, -1, 19, 1, 17, -2);
    ctx.bezierCurveTo(12, 1, 7, 1, 3, -2);
    ctx.bezierCurveTo(-2, 1, -8, 1, -13, -2);
    ctx.bezierCurveTo(-18, 1, -24, 0, -28, -6);
    ctx.closePath();
    ctx.fillStyle = p.cap;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // red spots, clipped to cap
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-28, -6);
    ctx.bezierCurveTo(-29, -24, -14, -33, 0, -33);
    ctx.bezierCurveTo(14, -33, 29, -24, 28, -6);
    ctx.bezierCurveTo(20, 1, -20, 1, -28, -6);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.ellipse(-17, -17, 10, 8.5, -0.5, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(12, -22, 8, 7, 0.3, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, -9, 5.6, 4.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // face
    ctx.beginPath();
    ctx.ellipse(0, 7, 17, 15.5, 0, 0, TAU);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // eyes
    if (hurt) {
      ctx.strokeStyle = '#4c392d';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, 3);
      ctx.lineTo(-4, 7);
      ctx.moveTo(-4, 3);
      ctx.lineTo(-9, 7);
      ctx.moveTo(4, 3);
      ctx.lineTo(9, 7);
      ctx.moveTo(9, 3);
      ctx.lineTo(4, 7);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2a2432';
      ctx.beginPath();
      ctx.ellipse(-6, 4, 3.4, 4.7, 0, 0, TAU);
      ctx.ellipse(6, 4, 3.4, 4.7, 0, 0, TAU);
      ctx.fill();
      if (!blink) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-7.1, 2.5, 1.1, 0, TAU);
        ctx.arc(4.9, 2.5, 1.1, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = p.skin;
        ctx.beginPath();
        ctx.ellipse(-6, 4, 3.7, 2.6, 0, 0, TAU);
        ctx.ellipse(6, 4, 3.7, 2.6, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#4c392d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-9, 4.6);
        ctx.quadraticCurveTo(-6, 5.8, -3, 4.6);
        ctx.moveTo(3, 4.6);
        ctx.quadraticCurveTo(6, 5.8, 9, 4.6);
        ctx.stroke();
      }
    }

    // cheeks
    ctx.fillStyle = 'rgba(240,119,105,.2)';
    ctx.beginPath();
    ctx.ellipse(-11, 11.5, 3.5, 2, 0, 0, TAU);
    ctx.ellipse(11, 11.5, 3.5, 2, 0, 0, TAU);
    ctx.fill();

    // mouth
    ctx.beginPath();
    if (hurt) {
      ctx.ellipse(0, 16, 3.7, 3, 0, 0, TAU);
      ctx.fillStyle = '#833b38';
      ctx.fill();
    } else {
      ctx.arc(0, 13, 4.1, 0.2, Math.PI - 0.2);
      ctx.strokeStyle = '#6b4437';
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function drawCustomHead(ctx, opts) {
    const image = state.customImage;
    const blink = opts.blink;
    const hurt = opts.expression === 'hurt';

    // small drop shadow
    ctx.beginPath();
    ctx.arc(0, 1, 24.5, 0, TAU);
    ctx.fillStyle = 'rgba(25,36,59,.22)';
    ctx.fill();

    // image clipped into a badge
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 23.2, 0, TAU);
    ctx.clip();
    if (image) {
      ctx.fillStyle = '#f4dfb7';
      ctx.fillRect(-24, -24, 48, 48);
      drawImageCover(ctx, image, -23.2, -23.2, 46.4, 46.4, 0.46);
      const vignette = ctx.createLinearGradient(0, 9, 0, 23);
      vignette.addColorStop(0, 'rgba(12,22,36,0)');
      vignette.addColorStop(1, 'rgba(12,22,36,.20)');
      ctx.fillStyle = vignette;
      ctx.fillRect(-24, 9, 48, 15);
    } else {
      ctx.fillStyle = '#fff1ca';
      ctx.fillRect(-24, -24, 48, 48);
      ctx.fillStyle = '#e35345';
      ctx.font = '900 25px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', 0, 1);
    }
    ctx.restore();

    // badge rings
    ctx.beginPath();
    ctx.arc(0, 0, 23.2, 0, TAU);
    ctx.strokeStyle = '#fff9e9';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 25.2, 0, TAU);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // little sparkle badge
    ctx.beginPath();
    ctx.arc(16.5, 16.5, 6.2, 0, TAU);
    ctx.fillStyle = '#ffd23f';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#e43d40';
    ctx.font = '900 9px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 16.5, 16.8);

    if (hurt) {
      ctx.strokeStyle = 'rgba(255,255,255,.88)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, -8);
      ctx.lineTo(11, -3);
      ctx.moveTo(11, -8);
      ctx.lineTo(6, -3);
      ctx.stroke();
    } else if (blink) {
      // photo-appropriate blink: a tiny camera flash sparkle
      ctx.fillStyle = 'rgba(255,255,255,.78)';
      ctx.beginPath();
      ctx.arc(15, -13, 1.5, 0, TAU);
      ctx.fill();
    }
  }

  function drawImageHead(ctx, avatar) {
    const image = avatar.image;
    ctx.beginPath();
    ctx.arc(0, 1, 24.5, 0, TAU);
    ctx.fillStyle = 'rgba(25,36,59,.22)';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 23.2, 0, TAU);
    ctx.clip();
    ctx.fillStyle = avatar.accent || '#8fd6a6';
    ctx.fillRect(-24, -24, 48, 48);
    if (image) {
      drawImageCover(ctx, image, -23.2, -23.2, 46.4, 46.4, 0.44);
    } else {
      ctx.fillStyle = '#fff9e9';
      ctx.font = '900 20px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((avatar.name || '?').slice(0, 1), 0, 1);
    }
    const vignette = ctx.createLinearGradient(0, 9, 0, 23);
    vignette.addColorStop(0, 'rgba(12,22,36,0)');
    vignette.addColorStop(1, 'rgba(12,22,36,.18)');
    ctx.fillStyle = vignette;
    ctx.fillRect(-24, 9, 48, 15);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, 23.2, 0, TAU);
    ctx.strokeStyle = '#fff9e9';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 25.2, 0, TAU);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  function drawAvatarHead(ctx, avatar, cx, cy, size, opts = {}) {
    const k = size / 56;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    if (avatar.head === 'image') {
      drawImageHead(ctx, avatar);
    } else if (avatar.head === 'custom') {
      drawCustomHead(ctx, opts);
    } else if (avatar.head === 'peach') {
      drawPeachHead(ctx, avatar, opts);
    } else if (avatar.head === 'toad') {
      drawToadHead(ctx, avatar, opts);
    } else {
      drawMarioHead(ctx, avatar, opts);
    }
    ctx.restore();
  }

  /* ==========================================================
     Runner body
     ========================================================== */

  function drawShoe(ctx, x, y, angle, p, scaleX = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scaleX, 1);
    ctx.beginPath();
    ctx.ellipse(2.5, 0, 10, 5.2, 0, 0, TAU);
    ctx.fillStyle = p.shoes;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(3, 3.3, 8.4, 2.1, 0, 0, TAU);
    ctx.fillStyle = p.shoeSole;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, -2.4);
    ctx.quadraticCurveTo(2, -3.5, 7, -1.7);
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawLeg(ctx, p, hipX, angle, back = false) {
    ctx.save();
    ctx.translate(hipX, -28);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = back ? p.overallShade : p.overalls;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 17);
    ctx.stroke();
    ctx.strokeStyle = back ? p.overallShade : p.overalls;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 17);
    ctx.lineTo(1, 24);
    ctx.stroke();
    drawShoe(ctx, 1, 25, 0.04 + angle * .16, p, back ? .9 : 1);
    ctx.restore();
  }

  function drawArm(ctx, p, shoulderX, angle, back = false) {
    ctx.save();
    ctx.translate(shoulderX, -45);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.strokeStyle = back ? p.capShade : p.shirt;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0, 11, 0, 18);
    ctx.stroke();
    // glove
    ctx.beginPath();
    ctx.arc(0, 20, 5.2, 0, TAU);
    ctx.fillStyle = p.glove;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8.2, 20.2, 3.2, -1.2, 1.2);
    ctx.strokeStyle = p.glove;
    ctx.lineWidth = 3.1;
    ctx.stroke();
    ctx.restore();
  }

  function drawTorso(ctx, p, avatar, hurt) {
    if (avatar.head === 'peach') {
      // dress
      ctx.beginPath();
      ctx.moveTo(-11, -49);
      ctx.quadraticCurveTo(0, -55, 11, -49);
      ctx.lineTo(13, -34);
      ctx.quadraticCurveTo(22, -27, 24, -17);
      ctx.quadraticCurveTo(0, -12, -24, -17);
      ctx.quadraticCurveTo(-22, -27, -13, -34);
      ctx.closePath();
      ctx.fillStyle = p.shirt;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.stroke();
      // dress highlights and hem
      ctx.beginPath();
      ctx.moveTo(-15, -22);
      ctx.quadraticCurveTo(0, -17, 15, -22);
      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-8, -36, 1.8, 0, TAU);
      ctx.arc(8, -36, 1.8, 0, TAU);
      ctx.fillStyle = p.accent;
      ctx.fill();
      // midsection sash
      ctx.beginPath();
      ctx.moveTo(-11, -35);
      ctx.quadraticCurveTo(0, -31, 11, -35);
      ctx.strokeStyle = p.overallShade;
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (avatar.head === 'toad') {
      // small round body / vest
      ctx.beginPath();
      ctx.ellipse(0, -37, 18, 15, 0, 0, TAU);
      ctx.fillStyle = p.overallShade;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-15, -43);
      ctx.quadraticCurveTo(0, -36, 15, -43);
      ctx.lineTo(12, -28);
      ctx.quadraticCurveTo(0, -23, -12, -28);
      ctx.closePath();
      ctx.fillStyle = p.shirt;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -36, 2.4, 0, TAU);
      ctx.fillStyle = p.accent;
      ctx.fill();
    } else {
      // shirt
      ctx.beginPath();
      ctx.moveTo(-14, -48);
      ctx.quadraticCurveTo(0, -55, 14, -48);
      ctx.lineTo(17, -30);
      ctx.quadraticCurveTo(0, -24, -17, -30);
      ctx.closePath();
      ctx.fillStyle = p.shirt;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.stroke();

      // overalls
      ctx.beginPath();
      ctx.moveTo(-14, -34);
      ctx.quadraticCurveTo(0, -28.5, 14, -34);
      ctx.lineTo(15, -26);
      ctx.quadraticCurveTo(0, -20.5, -15, -26);
      ctx.closePath();
      ctx.fillStyle = p.overalls;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      // bib
      ctx.beginPath();
      ctx.moveTo(-8, -46);
      ctx.lineTo(-7, -34);
      ctx.quadraticCurveTo(0, -30.5, 7, -34);
      ctx.lineTo(8, -46);
      ctx.quadraticCurveTo(0, -43, -8, -46);
      ctx.closePath();
      ctx.fillStyle = p.overalls;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // straps
      ctx.strokeStyle = p.overalls;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, -47);
      ctx.lineTo(-8.5, -43);
      ctx.moveTo(13, -47);
      ctx.lineTo(8.5, -43);
      ctx.stroke();

      // buttons
      ctx.beginPath();
      ctx.arc(-8, -36.5, 2, 0, TAU);
      ctx.arc(8, -36.5, 2, 0, TAU);
      ctx.fillStyle = p.accent;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();

      // shirt highlight
      ctx.beginPath();
      ctx.moveTo(-10, -46);
      ctx.quadraticCurveTo(0, -50, 10, -46);
      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }

    if (avatar.id === 'custom') {
      // custom hero chest badge
      ctx.beginPath();
      ctx.arc(0, -41, 4, 0, TAU);
      ctx.fillStyle = p.accent;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '900 6px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, -40.6);
    }

    if (hurt) {
      // little dizzy stars around the body
      ctx.fillStyle = '#ffd23f';
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(-20 + i * 20, -70 + Math.sin(i * 2) * 4);
        ctx.rotate(i * 1.2);
        ctx.beginPath();
        ctx.moveTo(0, -3.3);
        ctx.lineTo(1, -1);
        ctx.lineTo(3.4, -.7);
        ctx.lineTo(1.6, 1);
        ctx.lineTo(2.1, 3.5);
        ctx.lineTo(0, 2.1);
        ctx.lineTo(-2.1, 3.5);
        ctx.lineTo(-1.6, 1);
        ctx.lineTo(-3.4, -.7);
        ctx.lineTo(-1, -1);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawRunner(ctx, avatar, x, feetY, options = {}) {
    const p = paletteForAvatar(avatar);
    const runPhase = options.runPhase || 0;
    const grounded = !!options.grounded;
    const vy = options.vy || 0;
    const mode = options.mode || 'run';
    const hurt = options.hurt;
    const blink = options.blink;
    const airTime = options.airTime || 0;

    let bob = 0;
    let legFront = 0;
    let legBack = 0;
    let armFront = 0;
    let armBack = 0;
    let bodyTilt = 0;

    if (grounded) {
      bob = Math.abs(Math.sin(runPhase * 2)) * -2.1;
      legFront = Math.sin(runPhase) * .72;
      legBack = -legFront;
      armFront = -legFront * .8;
      armBack = -armFront;
      bodyTilt = -.035;
    } else if (mode === 'jump' || vy < -40) {
      bob = -2;
      legFront = -.58 - clamp(airTime * .5, 0, .25);
      legBack = .42;
      armFront = -1.75;
      armBack = 1.3;
      bodyTilt = -.08;
    } else {
      bob = 1.5;
      legFront = .3;
      legBack = -.35;
      armFront = -.9;
      armBack = .95;
      bodyTilt = .03;
    }

    ctx.save();
    if (options.alpha != null) {
      ctx.globalAlpha *= options.alpha;
    }
    ctx.translate(x, feetY);
    if (options.squashX || options.squashY) {
      ctx.scale(options.squashX || 1, options.squashY || 1);
    }
    if (options.artScale && options.artScale !== 1) {
      ctx.scale(options.artScale, options.artScale);
    }
    if (mode === 'dying') {
      ctx.rotate(options.spin || 0);
    }
    ctx.translate(0, bob);
    ctx.rotate(bodyTilt);

    const headCenterY = avatar.head === 'toad' ? -58 : -63;
    const headSize = avatar.head === 'toad' ? 55 : (avatar.head === 'custom' || avatar.head === 'image') ? 47 : 49;

    // back arm
    drawArm(ctx, p, -12, armBack, true);

    // legs
    drawLeg(ctx, p, 6, legBack, true);
    drawLeg(ctx, p, -5, legFront, false);

    // torso
    drawTorso(ctx, p, avatar, hurt);

    // neck shadow
    ctx.beginPath();
    ctx.ellipse(0, -50, 7, 4.5, 0, 0, TAU);
    ctx.fillStyle = 'rgba(128,75,42,.18)';
    ctx.fill();

    // head
    ctx.save();
    ctx.translate(0, headCenterY);
    ctx.rotate(grounded ? Math.sin(runPhase) * .035 : -.035);
    drawAvatarHead(ctx, avatar, 0, 0, headSize, {
      expression: hurt ? 'hurt' : 'normal',
      blink,
    });
    ctx.restore();

    // front arm
    drawArm(ctx, p, 12, armFront, false);

    // speed swoosh / sparkle on jump
    if (!grounded && options.doubleJumped) {
      ctx.strokeStyle = 'rgba(255,246,203,.75)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = .45 + i * .28;
        ctx.beginPath();
        ctx.arc(0, -18, 27 + i * 4, Math.PI * (1.02 + a * .05), Math.PI * (1.38 + a * .05));
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawPortrait(canvas, avatar) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, w * .485, 0, TAU);
    ctx.clip();

    if (avatar.head === 'image' && avatar.image) {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, avatar.portrait[0]);
      bg.addColorStop(1, avatar.portrait[1]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      drawImageCover(ctx, avatar.image, 0, 0, w, h, 0.44);
      const shade = ctx.createLinearGradient(0, h * .55, 0, h);
      shade.addColorStop(0, 'rgba(13,25,40,0)');
      shade.addColorStop(1, 'rgba(13,25,40,.24)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,249,233,.8)';
      ctx.lineWidth = w * .012;
      ctx.setLineDash([w * .035, w * .025]);
      ctx.beginPath();
      ctx.arc(cx, cy, w * .43, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (avatar.head === 'custom' && state.customImage) {
      ctx.fillStyle = '#f4dfb7';
      ctx.fillRect(0, 0, w, h);
      drawImageCover(ctx, state.customImage, 0, 0, w, h, 0.46);
      const shade = ctx.createLinearGradient(0, h * .55, 0, h);
      shade.addColorStop(0, 'rgba(13,25,40,0)');
      shade.addColorStop(1, 'rgba(13,25,40,.24)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, w, h);
      // little photo edges / stickers
      ctx.strokeStyle = 'rgba(255,249,233,.75)';
      ctx.lineWidth = w * .012;
      ctx.setLineDash([w * .035, w * .025]);
      ctx.beginPath();
      ctx.arc(cx, cy, w * .43, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const bg = ctx.createLinearGradient(w * .1, 0, w * .9, h);
      bg.addColorStop(0, avatar.portrait[0]);
      bg.addColorStop(1, avatar.portrait[1]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // halftone dots
      ctx.fillStyle = 'rgba(255,255,255,.2)';
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const px = 12 + x * 24 + (y % 2) * 10;
          const py = 12 + y * 24;
          if (Math.hypot(px - cx, py - cy) < w * .47) {
            ctx.beginPath();
            ctx.arc(px, py, 1.6, 0, TAU);
            ctx.fill();
          }
        }
      }

      // accent sunburst
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = .16;
      ctx.fillStyle = '#fffdf2';
      for (let i = 0; i < 12; i++) {
        ctx.rotate(TAU / 12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w * .55, -w * .12);
        ctx.lineTo(w * .55, w * .12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // shoulders
      const p = paletteForAvatar(avatar);
      ctx.fillStyle = p.shirt;
      ctx.beginPath();
      ctx.ellipse(cx, h + 7, w * .39, h * .28, 0, Math.PI, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = w * .013;
      ctx.stroke();
      ctx.fillStyle = avatar.head === 'peach' ? p.overalls : p.overalls;
      ctx.beginPath();
      ctx.ellipse(cx, h + h * .06, w * .18, h * .1, 0, Math.PI, TAU);
      ctx.fill();
      if (avatar.head !== 'peach') {
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.arc(cx - w * .095, h * .89, w * .012, 0, TAU);
        ctx.arc(cx + w * .095, h * .89, w * .012, 0, TAU);
        ctx.fill();
      }

      drawAvatarHead(ctx, avatar, cx, h * .53, w * .64, {
        expression: 'normal',
        blink: false,
      });
    }

    // inner vignette
    const vignette = ctx.createRadialGradient(cx, cy, w * .2, cx, cy, w * .53);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(15,28,37,.16)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();

    // rim
    ctx.beginPath();
    ctx.arc(cx, cy, w * .485, 0, TAU);
    ctx.strokeStyle = 'rgba(25,36,59,.18)';
    ctx.lineWidth = w * .018;
    ctx.stroke();
  }

  /* ==========================================================
     Audio
     ========================================================== */

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicBus = null;
      this.sfxBus = null;
      this.route = 'sfx';
      this.muted = false;
      this.musicVolume = clamp(Number(readStore(STORAGE.musicVolume, '1')) || 0, 0, 1);
      this.sfxVolume = clamp(Number(readStore(STORAGE.sfxVolume, '1')) || 0, 0, 1);
      this.musicTimer = null;
      this.musicWanted = false;
      this.stepAt = 0;
      this.noteIndex = 0;
      this.noiseBuffer = null;
      this.compressor = null;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = .56;
        this.musicBus = this.ctx.createGain();
        this.sfxBus = this.ctx.createGain();
        this.musicBus.gain.value = this.musicVolume;
        this.sfxBus.gain.value = this.sfxVolume;
        this.musicBus.connect(this.master);
        this.sfxBus.connect(this.master);
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -18;
        this.compressor.knee.value = 16;
        this.compressor.ratio.value = 5;
        this.compressor.attack.value = .004;
        this.compressor.release.value = .18;
        this.master.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      } catch (error) {
        this.ctx = null;
      }
    }

    async unlock() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        try { await this.ctx.resume(); } catch (error) { /* no-op */ }
      }
    }

    setMusicVolume(value) {
      this.musicVolume = clamp(Number(value) || 0, 0, 1);
      writeStore(STORAGE.musicVolume, String(this.musicVolume));
      if (this.musicBus && this.ctx) {
        const now = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setTargetAtTime(this.musicVolume, now, .025);
      }
    }

    setSfxVolume(value) {
      this.sfxVolume = clamp(Number(value) || 0, 0, 1);
      writeStore(STORAGE.sfxVolume, String(this.sfxVolume));
      if (this.sfxBus && this.ctx) {
        const now = this.ctx.currentTime;
        this.sfxBus.gain.cancelScheduledValues(now);
        this.sfxBus.gain.setTargetAtTime(this.sfxVolume, now, .025);
      }
    }

    tone(freq, duration, type = 'square', volume = .08, slideTo = null, when = null) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const start = when === null ? ctx.currentTime : when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
      }
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(gain);
      gain.connect(this.route === 'music' && this.musicBus ? this.musicBus : (this.sfxBus || this.master));
      osc.start(start);
      osc.stop(start + duration + .03);
    }

    noise(duration = .08, volume = .035, highpass = 900, when = null) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const start = when === null ? ctx.currentTime : when;
      if (!this.noiseBuffer) {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buffer;
      }
      const source = ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = highpass;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.route === 'music' && this.musicBus ? this.musicBus : (this.sfxBus || this.master));
      source.start(start);
      source.stop(start + duration + .01);
    }

    sfx(name) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      switch (name) {
        case 'jump':
          this.tone(290, .16, 'square', .06, 540, t);
          this.tone(580, .08, 'triangle', .025, 760, t + .02);
          break;
        case 'double':
          this.tone(520, .2, 'triangle', .07, 1040, t);
          this.tone(780, .12, 'square', .028, 1250, t + .03);
          break;
        case 'coin':
          this.tone(1046, .08, 'square', .04, null, t);
          this.tone(1568, .18, 'square', .045, null, t + .07);
          break;
        case 'stomp':
          this.tone(155, .13, 'square', .09, 74, t);
          this.noise(.09, .04, 450, t);
          this.tone(420, .12, 'triangle', .04, 620, t + .045);
          break;
        case 'block':
          this.tone(210, .09, 'square', .055, 150, t);
          this.tone(640, .18, 'triangle', .035, 840, t + .045);
          break;
        case 'hurt':
          this.tone(300, .3, 'sawtooth', .07, 92, t);
          this.noise(.2, .04, 260, t);
          break;
        case 'gameover':
          [523, 440, 349, 262].forEach((freq, i) => {
            this.tone(freq, .3, 'square', .055, null, t + i * .16);
          });
          break;
        case 'achievement':
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
            this.tone(freq, .2, 'triangle', .05, null, t + i * .085);
          });
          this.tone(1567.98, .34, 'sine', .028, null, t + .34);
          this.noise(.08, .015, 4200, t + .32);
          break;
        case 'achievementChallenge':
          // 低音鼓点 + 号角和弦 + 上行辉煌旋律
          this.tone(65.41, .55, 'sine', .12, 43.65, t);
          this.noise(.22, .055, 150, t);
          [261.63, 329.63, 392, 523.25].forEach((freq) => {
            this.tone(freq, .95, 'sawtooth', .035, null, t + .08);
            this.tone(freq, .95, 'triangle', .045, null, t + .08);
          });
          this.tone(130.81, 1.15, 'triangle', .085, null, t + .08);
          [523.25, 659.25, 783.99, 1046.5, 1308.13, 1567.98].forEach((freq, i) => {
            this.tone(freq, .34, 'triangle', .06, null, t + .38 + i * .13);
            this.tone(freq / 2, .36, 'sawtooth', .022, null, t + .38 + i * .13);
          });
          this.tone(1046.5, 1.25, 'triangle', .05, null, t + 1.3);
          this.noise(.34, .045, 180, t + 1.25);
          break;
        case 'record':
          [523, 659, 784, 1046, 1318].forEach((freq, i) => {
            this.tone(freq, .35, 'triangle', .045, null, t + .3 + i * .11);
          });
          break;
        case 'click':
          this.tone(660, .045, 'triangle', .035, 820, t);
          break;
        case 'pause':
          this.tone(440, .08, 'triangle', .035, 330, t);
          break;
        case 'resume':
          this.tone(330, .08, 'triangle', .035, 520, t);
          break;
        case 'heart':
          this.tone(523, .1, 'triangle', .05, null, t);
          this.tone(784, .16, 'triangle', .045, null, t + .1);
          break;
        default:
          break;
      }
    }

    // A small original bouncy loop. Short, bright, and deliberately low volume.
    startMusic() {
      this.musicWanted = true;
      if (!this.ctx || this.muted) return;
      if (this.musicTimer) return;
      this.noteIndex = 0;
      this.bassIndex = 0;
      this.stepAt = this.ctx.currentTime + .08;
      this.musicTimer = window.setInterval(() => this.scheduleMusic(), 80);
    }

    stopMusic() {
      this.musicWanted = false;
      if (this.musicTimer) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    scheduleMusic() {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const eighth = 60 / 136 / 2;
      const melody = [
        [76, 1], [79, 1], [84, 1], [0, 1], [79, 1], [84, 1], [88, 1], [0, 1],
        [81, 1], [84, 1], [88, 1], [0, 1], [84, 1], [81, 1], [79, 1], [0, 1],
        [77, 1], [81, 1], [84, 1], [0, 1], [86, 1], [84, 1], [81, 1], [77, 1],
        [79, 1], [83, 1], [86, 1], [0, 1], [88, 2], [0, 2],
      ];
      const bass = [48, 45, 41, 43, 48, 45, 41, 43];
      const now = this.ctx.currentTime;
      const lookAhead = .22;
      const previousRoute = this.route;
      this.route = 'music';
      try {
        while (this.stepAt < now + lookAhead) {
          const [midi, duration] = melody[this.noteIndex % melody.length];
          if (midi) {
            const freq = 440 * Math.pow(2, (midi - 69) / 12);
            this.tone(freq, eighth * .78, 'square', .019, null, this.stepAt);
            this.tone(freq * 2, eighth * .3, 'triangle', .006, null, this.stepAt);
          }
          if (this.noteIndex % 2 === 0) {
            this.noise(.018, .007, 5000, this.stepAt);
          }
          if (this.noteIndex % 4 === 0) {
            const b = bass[this.bassIndex % bass.length];
            const bf = 440 * Math.pow(2, (b - 69) / 12);
            this.tone(bf, eighth * 3.4, 'triangle', .036, null, this.stepAt);
            this.bassIndex++;
            if (this.noteIndex % 8 === 0) this.noise(.055, .012, 110, this.stepAt);
          }
          this.stepAt += eighth * duration;
          this.noteIndex++;
        }
      } finally {
        this.route = previousRoute;
      }
    }
  }

  const audio = new AudioEngine();

  /* ==========================================================
     DOM references
     ========================================================== */

  const dom = {
    shell: document.getElementById('gameShell'),
    canvas: document.getElementById('gameCanvas'),
    hud: document.getElementById('hud'),
    hudAvatar: document.getElementById('hudAvatar'),
    hudAvatarCanvas: document.getElementById('hudAvatarCanvas'),
    score: document.getElementById('scoreValue'),
    coins: document.getElementById('coinValue'),
    distance: document.getElementById('distanceValue'),
    hearts: document.getElementById('hearts'),
    combo: document.getElementById('comboBadge'),
    comboValue: document.getElementById('comboValue'),
    startScreen: document.getElementById('startScreen'),
    shopButton: document.getElementById('shopButton'),
    shopEntryBalance: document.getElementById('shopEntryBalance'),
    shopScreen: document.getElementById('shopScreen'),
    shopCloseButton: document.getElementById('shopCloseButton'),
    shopTabs: document.getElementById('shopTabs'),
    shopBody: document.getElementById('shopBody'),
    shopBalance: document.getElementById('shopBalance'),
    shopStatus: document.getElementById('shopStatus'),
    shopDoneButton: document.getElementById('shopDoneButton'),
    profileBadgeWall: document.getElementById('profileBadgeWall'),
    deathArt: document.getElementById('deathArt'),
    recordFireworkLayer: document.getElementById('recordFireworkLayer'),
    helpScreen: document.getElementById('helpScreen'),
    helpButton: document.getElementById('helpButton'),
    helpCloseButton: document.getElementById('helpCloseButton'),
    helpDoneButton: document.getElementById('helpDoneButton'),
    settingsScreen: document.getElementById('settingsScreen'),
    settingsButton: document.getElementById('settingsButton'),
    hudSettingsButton: document.getElementById('hudSettingsButton'),
    pauseSettingsButton: document.getElementById('pauseSettingsButton'),
    settingsCloseButton: document.getElementById('settingsCloseButton'),
    settingsDoneButton: document.getElementById('settingsDoneButton'),
    musicVolume: document.getElementById('musicVolume'),
    musicVolumeValue: document.getElementById('musicVolumeValue'),
    sfxVolume: document.getElementById('sfxVolume'),
    sfxVolumeValue: document.getElementById('sfxVolumeValue'),
    themeSelect: document.getElementById('themeSelect'),
    dayNightToggle: document.getElementById('dayNightToggle'),
    dayNightToggleLabel: document.getElementById('dayNightToggleLabel'),
    reduceMotionToggle: document.getElementById('reduceMotionToggle'),
    clearLocalBoardButton: document.getElementById('clearLocalBoardButton'),
    clearAchievementsButton: document.getElementById('clearAchievementsButton'),
    clearBestsButton: document.getElementById('clearBestsButton'),
    accountStatusTitle: document.getElementById('accountStatusTitle'),
    accountStatusText: document.getElementById('accountStatusText'),
    wechatLoginButton: document.getElementById('wechatLoginButton'),
    wechatLogoutButton: document.getElementById('wechatLogoutButton'),
    accountChoiceScreen: document.getElementById('accountChoiceScreen'),
    accountChoiceTitle: document.getElementById('accountChoiceTitle'),
    accountChoiceText: document.getElementById('accountChoiceText'),
    accountChoicePrimary: document.getElementById('accountChoicePrimary'),
    accountChoiceSecondary: document.getElementById('accountChoiceSecondary'),
    accountChoiceCancel: document.getElementById('accountChoiceCancel'),
    nicknameScreen: document.getElementById('nicknameScreen'),
    nicknameButton: document.getElementById('nicknameButton'),
    nicknameText: document.getElementById('nicknameText'),
    nicknameInput: document.getElementById('nicknameInput'),
    nicknameWarning: document.getElementById('nicknameWarning'),
    nicknameConfirmButton: document.getElementById('nicknameConfirmButton'),
    nicknameCancelButton: document.getElementById('nicknameCancelButton'),
    nicknameTitle: document.getElementById('nicknameTitle'),
    pauseScreen: document.getElementById('pauseScreen'),
    gameOverScreen: document.getElementById('gameOverScreen'),
    boardScreen: document.getElementById('boardScreen'),
    boardButton: document.getElementById('boardButton'),
    boardCloseButton: document.getElementById('boardCloseButton'),
    boardFilters: document.getElementById('boardFilters'),
    boardSources: document.getElementById('boardSources'),
    boardGlobalViews: document.getElementById('boardGlobalViews'),
    boardStatus: document.getElementById('boardStatus'),
    boardRefreshButton: document.getElementById('boardRefreshButton'),
    boardTable: document.getElementById('boardTable'),
    boardBody: document.getElementById('boardBody'),
    boardEmpty: document.getElementById('boardEmpty'),
    boardEmptyText: document.getElementById('boardEmptyText'),
    boardCount: document.getElementById('boardCount'),
    boardCurrent: document.getElementById('boardCurrent'),
    boardCurrentNote: document.getElementById('boardCurrentNote'),
    boardCurrentRow: document.getElementById('boardCurrentRow'),
    boardClearButton: document.getElementById('boardClearButton'),
    achievementScreen: document.getElementById('achievementScreen'),
    achievementButton: document.getElementById('achievementButton'),
    achievementCount: document.getElementById('achievementCount'),
    achievementMeter: document.getElementById('achievementMeter'),
    achievementCloseButton: document.getElementById('achievementCloseButton'),
    achievementList: document.getElementById('achievementList'),
    achievementProgress: document.getElementById('achievementProgress'),
    achievementLeaderboardButton: document.getElementById('achievementLeaderboardButton'),
    achievementBoardScreen: document.getElementById('achievementBoardScreen'),
    achievementBoardCloseButton: document.getElementById('achievementBoardCloseButton'),
    achievementBoardStatus: document.getElementById('achievementBoardStatus'),
    achievementBoardBody: document.getElementById('achievementBoardBody'),
    achievementBoardEmpty: document.getElementById('achievementBoardEmpty'),
    achievementBoardEmptyText: document.getElementById('achievementBoardEmptyText'),
    achievementBoardCount: document.getElementById('achievementBoardCount'),
    achievementBoardRefreshButton: document.getElementById('achievementBoardRefreshButton'),
    achievementToast: document.getElementById('achievementToast'),
    achievementToastIcon: document.getElementById('achievementToastIcon'),
    achievementToastTitle: document.getElementById('achievementToastTitle'),
    achievementTooltip: document.getElementById('achievementTooltip'),
    achievementTooltipIcon: document.getElementById('achievementTooltipIcon'),
    achievementTooltipTitle: document.getElementById('achievementTooltipTitle'),
    achievementTooltipText: document.getElementById('achievementTooltipText'),
    achievementTooltipMeta: document.getElementById('achievementTooltipMeta'),
    difficultySwitch: document.getElementById('difficultySwitch'),
    pauseMode: document.getElementById('pauseMode'),
    overKicker: document.getElementById('overKicker'),
    finalRank: document.getElementById('finalRank'),
    overBoardButton: document.getElementById('overBoardButton'),
    startButton: document.getElementById('startButton'),
    pauseButton: document.getElementById('pauseButton'),
    resumeButton: document.getElementById('resumeButton'),
    restartButton: document.getElementById('restartButton'),
    homeButton: document.getElementById('homeButton'),
    retryButton: document.getElementById('retryButton'),
    changeAvatarButton: document.getElementById('changeAvatarButton'),
    overHomeButton: document.getElementById('overHomeButton'),
    startAvatarGrid: document.getElementById('startAvatarGrid'),
    pauseAvatarGrid: document.getElementById('pauseAvatarGrid'),
    menuAvatarCanvas: document.getElementById('menuAvatarCanvas'),
    menuAvatarName: document.getElementById('menuAvatarName'),
    openAvatarButton: document.getElementById('openAvatarButton'),
    pauseAvatarButton: document.getElementById('pauseAvatarButton'),
    menuBestLabel: document.getElementById('menuBestLabel'),
    menuBest: document.getElementById('menuBest'),
    pauseScore: document.getElementById('pauseScore'),
    pauseDistance: document.getElementById('pauseDistance'),
    pauseCoins: document.getElementById('pauseCoins'),
    finalScore: document.getElementById('finalScore'),
    finalCoins: document.getElementById('finalCoins'),
    finalDistance: document.getElementById('finalDistance'),
    finalBest: document.getElementById('finalBest'),
    finalMeters: document.getElementById('finalMeters'),
    overTitle: document.getElementById('overTitle'),
    overSubtitle: document.getElementById('overSubtitle'),
    recordBadge: document.getElementById('recordBadge'),
    resultAvatarCanvas: document.getElementById('resultAvatarCanvas'),
    jumpButton: document.getElementById('jumpButton'),
    uploadInput: document.getElementById('avatarUpload'),
    toast: document.getElementById('toast'),
    flash: document.getElementById('screenFlash'),
  };

  function loadBests() {
    const bests = { easy: 0, normal: 0, hard: 0, extreme: 0 };
    const raw = readStore(STORAGE.bestsV3, null);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        for (const key of Object.keys(bests)) {
          const value = Number(parsed && parsed[key]);
          if (Number.isFinite(value) && value > bests[key]) bests[key] = Math.floor(value);
        }
      } catch (error) {
        // corrupted bests: keep defaults
      }
    }
    // 旧版：原来的“困难”就是现在的“普通”，原来的“简单”就是现在的“简单”
    const oldRaw = readStore(STORAGE.bests, null);
    if (oldRaw) {
      try {
        const old = JSON.parse(oldRaw);
        bests.normal = Math.max(bests.normal, Math.floor(Number(old.hard) || 0));
        bests.easy = Math.max(bests.easy, Math.floor(Number(old.easy) || 0));
      } catch (error) {
        // ignore
      }
    }
    return bests;
  }

  function saveBests() {
    writeStore(STORAGE.bestsV3, JSON.stringify(state.bests));
  }

  function cosmeticId(category, id) {
    const item = SHOP_ITEM_MAP.get(id);
    return item?.category === category && !item.default ? item.id : null;
  }

  function equippedCosmetic(category) {
    return cosmeticId(category, state.playerData.equipped[category]);
  }

  function normalizeBoardEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const score = Number(entry.score);
    if (!Number.isFinite(score)) return null;
    const isV2 = Number(entry.v) === 2;
    let mode = entry.mode;
    if (!isV2) {
      // 旧数据：原困难 = 普通；原简单 = 简单；原怀旧版归入“旧版”
      mode = mode === 'hard' ? 'normal' : mode === 'easy' ? 'easy' : 'legacy';
    } else if (!MODE_RULES[mode] && mode !== 'legacy') {
      mode = 'normal';
    }
    return {
      v: 2,
      id: String(entry.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
      nickname: String(entry.nickname || entry.name || '').slice(0, 12),
      cosmeticTitle: cosmeticId('title', entry.cosmeticTitle) || SHOP_ITEMS.find((item) => item.category === 'title' && !item.default && item.name === entry.title)?.id || null,
      cosmeticRankEffect: cosmeticId('rankEffect', entry.cosmeticRankEffect),
      score: Math.max(0, Math.floor(score)),
      coins: Math.max(0, Math.floor(Number(entry.coins) || 0)),
      distance: Math.max(0, Math.floor(Number(entry.distance) || 0)),
      seconds: Math.max(0, Math.round(Number(entry.seconds) || 0)),
      mode,
      date: Number(entry.date) || Date.now(),
    };
  }

  function loadBoard() {
    try {
      const parsed = JSON.parse(readStore(STORAGE.board, '[]') || '[]');
      if (!Array.isArray(parsed)) return [];
      let migrated = false;
      const list = parsed.map((entry) => {
        if (Number(entry && entry.v) !== 2) migrated = true;
        return normalizeBoardEntry(entry);
      }).filter(Boolean).slice(-BOARD_LIMIT);
      if (migrated) writeStore(STORAGE.board, JSON.stringify(list));
      return list;
    } catch (error) {
      return [];
    }
  }

  function readAchievementBucket(parsed) {
    const result = {};
    for (const milestone of MILESTONES) {
      const value = Number(parsed && parsed[milestone.id]);
      if (Number.isFinite(value) && value > 0) result[milestone.id] = value;
    }
    return result;
  }

  function loadAchievements() {
    const result = {};
    try {
      const rawV2 = readStore(STORAGE.achievementsV2, null);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const hasModeBuckets = Object.keys(MODE_RULES).some((mode) => parsed && typeof parsed[mode] === 'object');
        if (hasModeBuckets) {
          // 旧版四套独立成就：合并成一套通用成就，保留最早解锁时间。
          for (const mode of Object.keys(MODE_RULES)) {
            const bucket = readAchievementBucket(parsed && parsed[mode]);
            for (const [id, timestamp] of Object.entries(bucket)) {
              result[id] = result[id] ? Math.min(result[id], timestamp) : timestamp;
            }
          }
        } else {
          Object.assign(result, readAchievementBucket(parsed));
        }
        return result;
      }
      // 更早的全局成就：直接作为通用成就。
      const oldRaw = readStore(STORAGE.achievements, null);
      if (oldRaw) Object.assign(result, readAchievementBucket(JSON.parse(oldRaw)));
    } catch (error) {
      // keep empty achievements
    }
    return result;
  }

  function saveAchievements() {
    writeStore(STORAGE.achievementsV2, JSON.stringify(state.achievements));
  }

  const RETIRED_ACHIEVEMENT_IDS = [];
  const RESET_ONCE_ACHIEVEMENT_IDS = ['localTop10', 'b4900'];

  function stripAchievementIds(ids) {
    let changed = false;
    for (const id of ids) {
      if (state.achievements[id]) {
        delete state.achievements[id];
        changed = true;
      }
    }
    if (changed) saveAchievements();
    return changed;
  }

  function stripRetiredAchievements() {
    return stripAchievementIds(RETIRED_ACHIEVEMENT_IDS);
  }

  function normalizeRetiredAchievements() {
    const firstReset = readStore(STORAGE.achievementReset, '') !== '1';
    let changed = stripRetiredAchievements();
    if (firstReset) {
      changed = stripAchievementIds(RESET_ONCE_ACHIEVEMENT_IDS) || changed;
      writeStore(STORAGE.achievementReset, '1');
    }
    if (changed) {
      updateAchievementBadge();
      if (state.achievementOpen) renderAchievements();
      void publishAchievementBoard();
    }
    return changed;
  }

  function emptyStats() {
    const modes = {};
    for (const key of Object.keys(MODE_RULES)) {
      modes[key] = { runs: 0, bestDistance: 0, top10: false, globalTop10: false };
    }
    return {
      completedRuns: 0,
      totalCoins: 0,
      totalStomps: 0,
      totalDoubleJumps: 0,
      totalDistance: 0,
      modes,
    };
  }

  function loadStats() {
    const stats = emptyStats();
    try {
      const parsed = JSON.parse(readStore(STORAGE.stats, '{}') || '{}');
      for (const field of ['completedRuns', 'totalCoins', 'totalStomps', 'totalDoubleJumps', 'totalDistance']) {
        const value = Math.floor(Number(parsed && parsed[field]));
        if (Number.isFinite(value) && value >= 0) stats[field] = value;
      }
      for (const key of Object.keys(MODE_RULES)) {
        const source = parsed && parsed.modes && parsed.modes[key];
        if (!source) continue;
        const runs = Math.floor(Number(source.runs));
        const bestDistance = Math.floor(Number(source.bestDistance));
        if (Number.isFinite(runs) && runs >= 0) stats.modes[key].runs = runs;
        if (Number.isFinite(bestDistance) && bestDistance >= 0) stats.modes[key].bestDistance = bestDistance;
        stats.modes[key].top10 = Boolean(source.top10);
        stats.modes[key].globalTop10 = Boolean(source.globalTop10);
      }
    } catch (error) {
      // corrupted stats: use defaults
    }
    return stats;
  }

  function saveStats() {
    writeStore(STORAGE.stats, JSON.stringify(state.stats));
  }

  function emptyPlayerData() {
    return {
      totalCoins: 0,
      ownedItems: [...DEFAULT_OWNED_ITEMS],
      equipped: { ...DEFAULT_EQUIPPED },
      stored: false,
    };
  }

  const RETIRED_SHOP_PRICES = new Map(Object.entries({
    skin_shadow: 10000, skin_gold: 15000, skin_ghost: 12000, skin_pixel: 10000,
    comp_firefly: 15000, comp_ghost: 15000, frame_lightning: 20000,
    ui_black: 10000, ui_retro: 15000, ui_cyber: 20000,
  }));

  function loadPlayerData() {
    const data = emptyPlayerData();
    const raw = readStore(STORAGE.playerData, null);
    if (!raw) return data;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(Number(parsed.totalCoins))) {
        data.totalCoins = Math.max(0, Math.floor(Number(parsed.totalCoins)));
      }
      if (parsed && Array.isArray(parsed.ownedItems)) {
        const owned = new Set(DEFAULT_OWNED_ITEMS);
        for (const id of new Set(parsed.ownedItems)) {
          const refund = RETIRED_SHOP_PRICES.get(id);
          if (refund) {
            data.totalCoins += refund;
            data.needsMigration = true;
          }
          if (SHOP_ITEM_MAP.has(id)) owned.add(id);
        }
        data.ownedItems = [...owned];
      }
      if (parsed && parsed.equipped && typeof parsed.equipped === 'object') {
        for (const category of Object.keys(DEFAULT_EQUIPPED)) {
          const id = parsed.equipped[category];
          const item = SHOP_ITEM_MAP.get(id);
          if (item && item.category === category && data.ownedItems.includes(id)) {
            data.equipped[category] = id;
          }
        }
      }
      data.stored = true;
    } catch (error) {
      // keep defaults
    }
    return data;
  }

  function initializePlayerData() {
    if (!state.playerData) state.playerData = emptyPlayerData();
    if (!state.playerData.stored) {
      state.playerData.totalCoins = Math.max(0, Math.floor(Number(state.stats.totalCoins) || 0));
      state.playerData.stored = true;
      state.playerDataDirty = true;
    }
    state.playerData.ownedItems = [...new Set([...DEFAULT_OWNED_ITEMS, ...state.playerData.ownedItems])]
      .filter((id) => SHOP_ITEM_MAP.has(id));
    for (const category of Object.keys(DEFAULT_EQUIPPED)) {
      const id = state.playerData.equipped[category];
      const item = SHOP_ITEM_MAP.get(id);
      if (!item || item.category !== category || !state.playerData.ownedItems.includes(id)) {
        state.playerData.equipped[category] = DEFAULT_EQUIPPED[category];
      }
    }
    if (state.playerData.needsMigration) state.playerDataDirty = true;
    flushPlayerData();
    applyPlayerCosmetics();
  }

  function savePlayerData() {
    if (!state.playerData) return;
    writeStore(STORAGE.playerData, JSON.stringify({
      totalCoins: Math.max(0, Math.floor(Number(state.playerData.totalCoins) || 0)),
      ownedItems: state.playerData.ownedItems,
      equipped: state.playerData.equipped,
    }));
    state.playerDataDirty = false;
  }

  function flushPlayerData() {
    if (state.playerDataDirty) savePlayerData();
  }

  function grantPlayerCoins(amount) {
    const value = Math.max(0, Math.floor(Number(amount) || 0));
    if (!state.playerData || value <= 0) return;
    state.playerData.totalCoins += value;
    state.playerDataDirty = true;
    const balanceText = formatNumber(state.playerData.totalCoins);
    if (dom.shopEntryBalance) dom.shopEntryBalance.textContent = balanceText;
    if (dom.shopBalance) dom.shopBalance.textContent = balanceText;
    if (value >= 5 || (state.playerData.totalCoins % 25 === 0)) flushPlayerData();
  }

  function itemOwned(id) {
    return Boolean(state.playerData && state.playerData.ownedItems.includes(id));
  }

  function itemEquipped(category, id) {
    return Boolean(state.playerData && state.playerData.equipped[category] === id);
  }

  function equippedItem(category) {
    const id = state.playerData && state.playerData.equipped[category];
    return SHOP_ITEM_MAP.get(id) || SHOP_ITEM_MAP.get(DEFAULT_EQUIPPED[category]);
  }

  function buyItem(id, price) {
    const item = SHOP_ITEM_MAP.get(id);
    if (!item || item.default || itemOwned(id)) return false;
    const cost = Math.max(0, Math.floor(Number(price != null ? price : item.price) || 0));
    if (state.playerData.totalCoins < cost) {
      showToast('金币不够，再去跑几局吧');
      return false;
    }
    state.playerData.totalCoins -= cost;
    state.playerData.ownedItems.push(id);
    savePlayerData();
    audio.sfx('click');
    showToast(`已购买 <strong>${escapeHtml(item.name)}</strong>`);
    renderShop();
    applyPlayerCosmetics();
    return true;
  }

  function equipItem(category, id) {
    const item = SHOP_ITEM_MAP.get(id);
    if (!item || item.category !== category || !itemOwned(id)) return false;
    state.playerData.equipped[category] = id;
    savePlayerData();
    audio.sfx('click');
    applyPlayerCosmetics();
    renderShop();
    if (state.boardOpen) renderBoard();
    return true;
  }

  function playerTitleLabel() {
    const title = equippedItem('title');
    return title && title.id !== 'title_none' ? `[${title.name}]` : '';
  }


  const NICKNAME_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
  const NICKNAME_CHANGE_LIMIT = 2;

  function loadNicknameChanges() {
    try {
      const parsed = JSON.parse(readStore(STORAGE.nicknameChanges, '[]') || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.map(Number).filter((value) => Number.isFinite(value) && value > 0).sort((a, b) => a - b).slice(-20);
    } catch (error) {
      return [];
    }
  }

  function nicknameChangeInfo() {
    const now = Date.now();
    const recent = state.nicknameChanges.filter((timestamp) => now - timestamp < NICKNAME_WINDOW_MS);
    state.nicknameChanges = recent;
    writeStore(STORAGE.nicknameChanges, JSON.stringify(recent));
    return {
      used: recent.length,
      remaining: Math.max(0, NICKNAME_CHANGE_LIMIT - recent.length),
      nextAvailable: recent.length >= NICKNAME_CHANGE_LIMIT ? recent[0] + NICKNAME_WINDOW_MS : 0,
    };
  }

  const initialDayNightEnabled = readStore(STORAGE.dayNight, '1') !== '0';
  const initialBackgroundPreset = (() => {
    const stored = readStore(STORAGE.backgroundPreset, initialDayNightEnabled ? 'auto' : 'day');
    if (['auto', 'day', 'dusk', 'night'].includes(stored)) return stored;
    return initialDayNightEnabled ? 'auto' : 'day';
  })();

  const state = {
    mode: 'menu',
    selected: 'mario',
    customImage: null,
    customData: null,
    pendingCustomSelection: false,
    difficulty: isModeKey(readStore(STORAGE.mode, '')) ? readStore(STORAGE.mode, 'normal') : 'normal',
    themePreference: ['auto', 'day', 'dusk', 'night'].includes(readStore(STORAGE.theme, 'auto')) ? readStore(STORAGE.theme, 'auto') : 'auto',
    backgroundTheme: 'day',
    backgroundPreset: initialBackgroundPreset,
    dayNightEnabled: initialBackgroundPreset === 'auto',
    reduceMotion: readStore(STORAGE.reduceMotion, null) === '1',
    nickname: (readStore(STORAGE.nickname, '') || '').trim().slice(0, 12),
    nicknameChanges: loadNicknameChanges(),
    nicknamePromptOpen: false,
    bests: loadBests(),
    achievements: loadAchievements(),
    stats: loadStats(),
    playerData: loadPlayerData(),
    playerDataDirty: false,
    shopOpen: false,
    shopTab: 'effects',
    shopReturn: 'start',
    wechatToken: readStore(STORAGE.wechatSession, ''),
    wechatAccount: null,
    wechatLinked: readStore(STORAGE.wechatLinked, ''),
    wechatDirty: readStore(STORAGE.wechatDirty, '') === '1',
    wechatAvailable: null,
    wechatStatus: 'signed_out',
    wechatProfileVersion: 0,
    wechatSyncTimer: 0,
    wechatSaving: false,
    wechatSyncQueued: false,
    wechatApplying: false,
    accountChoiceOpen: false,
    achievementQueue: [],
    achievementTimer: 0,
    achievementOpen: false,
    achievementReturn: 'start',
    achievementBoardOpen: false,
    achievementBoardRows: [],
    achievementBoardLoading: false,
    achievementBoardError: '',
    achievementBoardFetchedAt: 0,
    settingsOpen: false,
    settingsReturn: 'start',
    settingsClearArmed: '',
    settingsClearTimer: 0,
    helpOpen: false,
    board: loadBoard(),
    boardFilter: 'normal',
    boardSource: 'global',
    boardGlobalView: 'best',
    onlineBoard: [],
    onlineLoading: false,
    onlineError: '',
    onlineFetchedAt: 0,
    onlineRunRank: null,
    onlineRankLoading: false,
    pendingSyncing: false,
    boardReturn: 'start',
    boardOpen: false,
    lastRunId: '',
    lastGameOverAt: 0,
    clearArmedAt: 0,
    avatarCards: [],
    menuTime: 0,
    menuCamera: 0,
    toastTimer: 0,
    lastTime: 0,
    accumulator: 0,
    run: null,
    heartNodes: [],
    lastHud: { score: '', coins: '', distance: '', hearts: -1, combo: '', comboVisible: false },
  };

  const ctx = dom.canvas.getContext('2d');
  const MAX_CANVAS_WIDTH = 1920;
  const MAX_CANVAS_HEIGHT = 1080;
  let dpr = 1;
  let scaleX = 1;
  let scaleY = 1;

  function resizeCanvas() {
    const rect = dom.canvas.getBoundingClientRect();
    const requestedDpr = Math.min(window.devicePixelRatio || 1, 2.5);
    // Keep the visible layout and drawing coordinates unchanged, but cap the
    // backing store so large high-DPI displays don't fill millions of extra pixels.
    dpr = Math.max(0.5, Math.min(
      requestedDpr,
      MAX_CANVAS_WIDTH / Math.max(1, rect.width),
      MAX_CANVAS_HEIGHT / Math.max(1, rect.height)
    ));
    dom.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    dom.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scaleX = dom.canvas.width / DESIGN_W;
    scaleY = dom.canvas.height / DESIGN_H;
  }

  function clearCanvas() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, dom.canvas.width, dom.canvas.height);
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  }

  /* ==========================================================
     Avatar UI
     ========================================================== */

  function selectedAvatar() {
    const found = AVATARS.find((avatar) => avatar.id === state.selected);
    if (state.selected === 'custom') {
      return state.customImage ? (found || avatarById('custom')) : (AVATARS[0] || DEFAULT_AVATAR);
    }
    return found || AVATARS[0] || DEFAULT_AVATAR;
  }

  function buildAvatarGrid(container) {
    container.innerHTML = '';
    for (const avatar of AVATARS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'avatar-card';
      card.dataset.avatar = avatar.id;
      card.setAttribute('aria-label', avatar.id === 'custom' ? '上传或选择我的头像' : `选择${avatar.name}`);
      card.title = avatar.id === 'custom'
        ? '上传一张照片作为主角头像'
        : `换成${avatar.name}`;

      const disc = document.createElement('span');
      disc.className = 'avatar-disc';

      const canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 160;
      disc.appendChild(canvas);

      const check = document.createElement('span');
      check.className = 'avatar-check';
      check.textContent = '✓';
      disc.appendChild(check);

      if (avatar.id === 'custom') {
        const edit = document.createElement('span');
        edit.className = 'custom-edit';
        edit.innerHTML = '<svg class="icon"><use href="#i-camera"></use></svg>';
        disc.appendChild(edit);
      }

      const name = document.createElement('span');
      name.className = 'avatar-card__name';
      name.textContent = avatar.name;

      card.appendChild(disc);
      card.appendChild(name);
      card.addEventListener('click', () => onAvatarCardClick(avatar.id));
      container.appendChild(card);

      state.avatarCards.push({ id: avatar.id, card, canvas, disc });
      paintPortrait(canvas, avatar);
    }
  }

  function paintPortrait(canvas, avatar) {
    if (avatar.id === 'custom' && !state.customImage) {
      const c = canvas.getContext('2d');
      c.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    drawPortrait(canvas, avatar);
  }

  function refreshAvatarUI() {
    const chosen = selectedAvatar();
    if (dom.menuAvatarCanvas) drawPortrait(dom.menuAvatarCanvas, chosen);
    if (dom.menuAvatarName) {
      dom.menuAvatarName.textContent = chosen.id === 'custom'
        ? (state.customImage ? '我的照片' : '上传照片')
        : chosen.name;
    }
    drawHudAvatar(chosen);
    if (state.mode === 'gameover') drawResultAvatar();
    updateMenuBest();
  }

  function drawHudAvatar(avatar) {
    const c = dom.hudAvatarCanvas.getContext('2d');
    c.clearRect(0, 0, 96, 96);
    c.save();
    c.beginPath();
    c.arc(48, 48, 46, 0, TAU);
    c.clip();
    if (avatar.head === 'image' && avatar.image) {
      drawImageCover(c, avatar.image, 0, 0, 96, 96, .44);
    } else if (avatar.id === 'custom' && state.customImage) {
      drawImageCover(c, state.customImage, 0, 0, 96, 96, .46);
    } else {
      const grad = c.createLinearGradient(0, 0, 96, 96);
      grad.addColorStop(0, avatar.portrait[0]);
      grad.addColorStop(1, avatar.portrait[1]);
      c.fillStyle = grad;
      c.fillRect(0, 0, 96, 96);
      drawAvatarHead(c, avatar, 48, 53, 70, { blink: false });
    }
    c.restore();
  }

  function drawResultAvatar() {
    drawPortrait(dom.resultAvatarCanvas, selectedAvatar());
  }

  function selectAvatar(id, options = {}) {
    if (id === 'custom' && !state.customImage) {
      openUploadDialog();
      return;
    }
    if (state.selected === id && !options.force) {
      refreshAvatarUI();
      return;
    }
    state.selected = id;
    writeStore(STORAGE.avatar, id);
    refreshAvatarUI();
    if (!options.silent) {
      const av = selectedAvatar();
      showToast(`已切换为 <strong>${av.name}</strong>${state.mode === 'paused' ? ' · 继续游戏即可看到' : ''}`);
    }
    scheduleCloudSync();
  }

  function onAvatarCardClick(id) {
    audio.unlock();
    audio.sfx('click');
    if (id === 'custom') {
      if (!state.customImage) {
        openUploadDialog();
        return;
      }
      if (state.selected === 'custom') {
        openUploadDialog();
        return;
      }
      selectAvatar('custom');
      showToast('已换上你的头像 · 再次点击可更换照片');
      return;
    }
    selectAvatar(id);
  }

  function openUploadDialog() {
    try {
      dom.uploadInput.value = '';
      dom.uploadInput.click();
    } catch (error) {
      showToast('浏览器没有允许打开文件选择器');
    }
  }

  function markCustomUploading(isUploading) {
    for (const ref of state.avatarCards) {
      if (ref.id === 'custom') ref.card.classList.toggle('is-uploading', isUploading);
    }
  }

  function handleAvatarFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('请选择一张图片（PNG / JPG / WebP）');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      showToast('图片有点大，请选择 12MB 以内的照片');
      return;
    }

    markCustomUploading(true);
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 320;
        const offscreen = document.createElement('canvas');
        offscreen.width = size;
        offscreen.height = size;
        const octx = offscreen.getContext('2d');
        octx.fillStyle = '#f4dfb7';
        octx.fillRect(0, 0, size, size);
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const cover = Math.max(size / iw, size / ih);
        const dw = iw * cover;
        const dh = ih * cover;
        octx.drawImage(img, (size - dw) / 2, (size - dh) * .46, dw, dh);
        const dataUrl = offscreen.toDataURL('image/jpeg', .86);

        const finalImage = new Image();
        finalImage.onload = () => {
          state.customImage = finalImage;
          state.customData = dataUrl;
          state.selected = 'custom';
          const saved = writeStore(STORAGE.custom, dataUrl);
          writeStore(STORAGE.avatar, 'custom');
          markCustomUploading(false);
          URL.revokeObjectURL(objectUrl);
          refreshAvatarUI();
          if (!saved) showToast('头像已应用，但浏览器没有足够空间保存它');
          else showToast('照片已贴到主角脸上 <strong>★</strong>');
          scheduleCloudSync();
          audio.sfx('coin');
        };
        finalImage.onerror = () => {
          markCustomUploading(false);
          URL.revokeObjectURL(objectUrl);
          showToast('照片应用失败，请换一张试试');
        };
        finalImage.src = dataUrl;
      } catch (error) {
        markCustomUploading(false);
        URL.revokeObjectURL(objectUrl);
        showToast('照片处理失败，请换一张试试');
      }
    };
    img.onerror = () => {
      markCustomUploading(false);
      URL.revokeObjectURL(objectUrl);
      showToast('无法读取这张图片，请换一张试试');
    };
    img.src = objectUrl;
  }

  function showToast(html, duration = 2200) {
    dom.toast.innerHTML = html;
    dom.toast.classList.add('is-visible');
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      dom.toast.classList.remove('is-visible');
    }, duration);
  }

  function flashScreen(color = '#fff8e6', damage = false) {
    dom.flash.style.background = color;
    dom.flash.classList.toggle('is-damage', damage);
    dom.flash.classList.remove('is-active');
    // restart animation
    void dom.flash.offsetWidth;
    dom.flash.classList.add('is-active');
  }

  /* ==========================================================
     Game state helpers
     ========================================================== */

  function createFxSlot() {
    return {
      active: false,
      kind: '',
      x: 0, y: 0, vx: 0, vy: 0,
      gravity: 0, drag: 1, size: 0, color: '', w: 0, h: 0,
      life: 0, maxLife: 1, shape: 'circle',
      rotation: 0, vrot: 0, text: '', scale: 1,
      mode: 'run', runPhase: 0, grounded: false,
      alpha: 1, length: 0, wobble: 0,
      squashX: 1, squashY: 1,
    };
  }

  function createFxPool() {
    return Array.from({ length: FX_CAPACITY }, createFxSlot);
  }

  function resetFxSlot(slot) {
    slot.active = false;
    slot.kind = '';
    slot.x = 0; slot.y = 0; slot.vx = 0; slot.vy = 0;
    slot.gravity = 0; slot.drag = 1; slot.size = 0; slot.color = ''; slot.w = 0; slot.h = 0;
    slot.life = 0; slot.maxLife = 1; slot.shape = 'circle';
    slot.rotation = 0; slot.vrot = 0; slot.text = ''; slot.scale = 1;
    slot.mode = 'run'; slot.runPhase = 0; slot.grounded = false;
    slot.alpha = 1; slot.length = 0; slot.wobble = 0;
    slot.squashX = 1; slot.squashY = 1;
  }

  function acquireFx(run) {
    if (!run.fx) run.fx = createFxPool();
    let slot = null;
    for (let i = 0; i < FX_CAPACITY; i++) {
      const index = (run.fxCursor + i) % FX_CAPACITY;
      if (!run.fx[index].active) {
        slot = run.fx[index];
        run.fxCursor = (index + 1) % FX_CAPACITY;
        break;
      }
    }
    if (!slot) {
      slot = run.fx[run.fxCursor];
      run.fxCursor = (run.fxCursor + 1) % FX_CAPACITY;
    }
    resetFxSlot(slot);
    slot.active = true;
    return slot;
  }

  function countActiveFx(run, kind) {
    let count = 0;
    for (const slot of run.fx) {
      if (slot.active && (!kind || slot.kind === kind)) count++;
    }
    return count;
  }

  const emptyRun = () => ({
    player: {
      x: 0, y: 0, w: PLAYER_W, h: PLAYER_H,
      vy: 0, prevX: 0, prevY: 0, onGround: true,
      jumps: 0, coyote: 0, jumpBuffer: 0, jumpHeld: false,
      airTime: 0, doubleJumped: false,
      jumpAnticipation: 0, jumpPending: false,
      landTimer: 0, landStrength: 0,
    },
    startX: 0,
    cameraX: 0,
    speed: 330,
    playTime: 0,
    rules: MODE_RULES.normal,
    hearts: 3,
    maxHearts: 3,
    coins: 0,
    scoreFloat: 0,
    runDistance: 0,
    distance: 0,
    combo: 0,
    maxCombo: 0,
    maxStompScore: 0,
    maxStompCombo: 0,
    maxBlockScore: 0,
    maxBlockCombo: 0,
    airTime: 0,
    doubleJumps: 0,
    jumpCount: 0,
    airDoubleJumps: 0,
    airStompChain: 0,
    groundStomps: 0,
    flyingStomps: 0,
    coinHeals: 0,
    damageTaken: 0,
    pauseCount: 0,
    speedHoldTime: 0,
    nearHealDeath: false,
    finishedAt: 0,
    statsRecorded: false,
    quickRetry: false,
    gotHeartPrize: false,
    gotDoubleStomp: false,
    gotStompScore50000: false,
    damageTimes: [],
    gotTripleDamage: false,
    secondHeartAt: 0,
    gotSecondHeartDown: false,
    wentOffscreen: false,
    gotOffscreenPit: false,
    healCoins: 0,
    comboTimer: 0,
    invincible: 0,
    shake: 0,
    time: 0,
    goTimer: .9,
    deathTimer: 0,
    deathStarted: false,
    dead: false,
    grounds: [],
    pipes: [],
    blocks: [],
    spikes: [],
    coinsArr: [],
    enemies: [],
    fx: createFxPool(),
    fxCursor: 0,
    trailTimer: 0,
    speedLineTimer: 0,
    hitStopUntil: 0,
    nextSpawnX: 1400,
    patternIndex: 0,
    rng: Math.random,
    runPhase: 0,
    dustTimer: 0,

  });

  function resetRun() {
    const run = emptyRun();
    run.rules = currentRules();
    run.maxHearts = run.rules.maxHearts || 3;
    run.hearts = run.maxHearts;
    const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    run.rng = seedRandom(seed);
    run.player.x = PLAYER_SCREEN_X;
    run.player.y = GROUND_Y - PLAYER_H;
    run.player.prevX = run.player.x;
    run.player.prevY = run.player.y;
    run.startX = run.player.x;
    run.cameraX = 0;
    addGround(run, 0, 1450);
    run.nextSpawnX = 1450;
    run.patternIndex = 0;

    // a soft opening: a trail of coins, then the first friend
    addCoinLine(run, 520, 342, 5, 38);
    addCoinArc(run, 760, 5, 36, 76);
    addGoomba(run, 1080);
    addPipe(run, 1220, 63);
    addCoinLine(run, 1205, 315, 4, 32);

    generateWorldAhead(run, run.player.x + 2200);

    state.run = run;
    state.lastHud = { score: '', coins: '', distance: '', hearts: -1 };
    return run;
  }

  function addGround(run, x, w) {
    if (w <= 0) return;
    const last = run.grounds[run.grounds.length - 1];
    if (last && Math.abs(last.x + last.w - x) < 1.5) {
      last.w += w;
      return last;
    }
    const ground = { x, w, top: GROUND_Y };
    run.grounds.push(ground);
    return ground;
  }

  function addCoin(run, x, y) {
    run.coinsArr.push({
      x, y,
      r: 12,
      phase: run.rng() * TAU,
      collected: false,
    });
  }

  function addCoinLine(run, x, y, count, spacing) {
    for (let i = 0; i < count; i++) addCoin(run, x + i * spacing, y);
  }

  function addCoinArc(run, centerX, count, spacing, height) {
    const start = centerX - (count - 1) * spacing / 2;
    for (let i = 0; i < count; i++) {
      const t = count <= 1 ? 0 : i / (count - 1);
      addCoin(run, start + i * spacing, GROUND_Y - 75 - Math.sin(t * Math.PI) * height);
    }
  }

  function addPipe(run, x, height) {
    run.pipes.push({ x, y: GROUND_Y - height, w: 58, h: height, capW: 72 });
  }

  function addBlock(run, x, y, type = 'brick') {
    run.blocks.push({
      x, y, w: 34, h: 34, type,
      used: false, bump: 0, hits: 0,
    });
  }

  function addBlockRow(run, x, y, types) {
    for (let i = 0; i < types.length; i++) {
      addBlock(run, x + i * 34, y, types[i]);
    }
  }

  function addGoomba(run, x) {
    const rules = run.rules || MODE_RULES.normal;
    if (rules.enemies === false) return;
    const speedScale = rules.groundSpeed || 1;
    const direction = run.rng() < .5 ? -1 : 1;
    const speed = (18 + run.rng() * 12) * speedScale;
    run.enemies.push({
      x, y: GROUND_Y - 38, w: 41, h: 38,
      vx: direction * speed,
      dead: false,
      squash: 0,
      walkPhase: run.rng() * TAU,
    });
  }

  function addFlyer(run, x) {
    const rules = run.rules || MODE_RULES.normal;
    if (rules.flyers === false) return;
    // 只保留一半的飞行小怪生成量
    if (run.rng() < .5) return;
    const baseY = GROUND_Y - 115 - run.rng() * 35;
    run.enemies.push({
      x, y: baseY, baseY, w: 38, h: 30,
      vx: -28 - run.rng() * 10,
      dead: false,
      squash: 0,
      walkPhase: run.rng() * TAU,
      flying: true,
      phase: run.rng() * TAU,
      amp: 12 + run.rng() * 16,
    });
  }

  function addSpikes(run, x, count = 2) {
    const rules = run.rules || MODE_RULES.normal;
    if (rules.spikes === false) return;
    for (let i = 0; i < count; i++) {
      run.spikes.push({
        x: x + i * 25,
        y: GROUND_Y - 19,
        w: 22,
        h: 19,
      });
    }
  }

  function groundAt(run, x) {
    for (const g of run.grounds) {
      if (x >= g.x && x <= g.x + g.w) return g;
    }
    return null;
  }

  function enemyHitsObstacle(run, enemy, nextX) {
    const left = nextX - enemy.w / 2;
    const right = nextX + enemy.w / 2;
    const top = enemy.y + 2;
    const bottom = enemy.y + enemy.h - 2;
    for (const pipe of run.pipes) {
      const capW = pipe.capW || pipe.w;
      const pipeLeft = pipe.x - (capW - pipe.w) / 2;
      if (right > pipeLeft && left < pipeLeft + capW && bottom > pipe.y + 2 && top < pipe.y + pipe.h) {
        return true;
      }
    }
    for (const spike of run.spikes) {
      if (right > spike.x + 2 && left < spike.x + spike.w - 2 && bottom > spike.y + 2 && top < spike.y + spike.h) {
        return true;
      }
    }
    return false;
  }

  function generateWorldAhead(run, untilX) {
    let guard = 0;
    while (run.nextSpawnX < untilX && guard < 24) {
      createPattern(run, run.nextSpawnX);
      run.patternIndex++;
      guard++;
    }
  }

  function createPattern(run, x) {
    const progress = clamp((x - 1450) / 15000, 0, 1);
    let type;
    if (run.patternIndex === 0) type = 'coins';
    else if (run.patternIndex === 1) type = 'gap';
    else if (run.patternIndex === 2) type = 'blocks';
    else {
      const r = run.rng();
      if (progress < .18) {
        type = r < .24 ? 'gap' : r < .48 ? 'pipe' : r < .7 ? 'goomba' : r < .88 ? 'blocks' : 'spikes';
      } else if (progress < .42) {
        type = r < .18 ? 'gap' : r < .34 ? 'doublegap' : r < .52 ? 'pipe' : r < .65 ? 'blocks' : r < .78 ? 'goomba' : r < .9 ? 'spikes' : 'coins';
      } else {
        type = r < .16 ? 'gap' : r < .3 ? 'doublegap' : r < .45 ? 'pipe' : r < .57 ? 'pipePair' : r < .69 ? 'blocks' : r < .81 ? 'goomba' : r < .92 ? 'spikes' : 'coins';
      }
    }
    buildPattern(run, type, x, progress);
  }

  function buildPattern(run, type, x, progress) {
    const rng = run.rng;
    switch (type) {
      case 'coins': {
        const w = 480 + rng() * 90;
        addGround(run, x, w);
        const baseY = 330 - rng() * 28;
        if (rng() < .5) addCoinLine(run, x + 150, baseY, 6, 34);
        else addCoinArc(run, x + w / 2, 7, 36, 58);
        if (progress > .28 && rng() < .45) addGoomba(run, x + w - 105);
        run.nextSpawnX = x + w;
        break;
      }
      case 'goomba': {
        const w = 540 + rng() * 80;
        addGround(run, x, w);
        const y = 320;
        addCoinLine(run, x + 180, y, 5, 36);
        addGoomba(run, x + 220 + rng() * 60);
        if (progress > .16) addGoomba(run, x + 390 + rng() * 80);
        if (progress > .22 && rng() < .42) addFlyer(run, x + w - 145);
        run.nextSpawnX = x + w;
        break;
      }
      case 'spikes': {
        const w = 500 + rng() * 70;
        addGround(run, x, w);
        const count = 2 + Math.floor(rng() * 2);
        addSpikes(run, x + 250, count);
        addCoinArc(run, x + 250 + count * 12, 4, 34, 70);
        if (progress > .28 && rng() < .5) addFlyer(run, x + w - 120);
        run.nextSpawnX = x + w;
        break;
      }
      case 'pipe': {
        const w = 500 + rng() * 80;
        addGround(run, x, w);
        const height = 58 + progress * 22 + rng() * 12;
        const pipeX = x + 230;
        addPipe(run, pipeX, height);
        addCoinArc(run, pipeX + 29, 4, 36, height + 58);
        if (rng() < .55) addGoomba(run, x + w - 90);
        if (progress > .32 && rng() < .38) addFlyer(run, x + 120);
        run.nextSpawnX = x + w;
        break;
      }
      case 'pipePair': {
        const w = 590 + rng() * 60;
        addGround(run, x, w);
        const h1 = 52 + progress * 12;
        const h2 = 78 + progress * 18;
        addPipe(run, x + 210, h1);
        addPipe(run, x + 355, h2);
        addCoinArc(run, x + 345, 4, 34, h2 + 62);
        run.nextSpawnX = x + w;
        break;
      }
      case 'blocks': {
        const w = 560 + rng() * 60;
        addGround(run, x, w);
        const rowY = 300 - rng() * 22;
        const types = rng() < .5 ? ['brick', 'question', 'brick', 'question'] : ['question', 'brick', 'brick', 'question'];
        addBlockRow(run, x + 235, rowY, types);
        addCoinLine(run, x + 244, rowY - 54, 4, 34);
        if (progress > .3 && rng() < .58) addGoomba(run, x + 440);
        run.nextSpawnX = x + w;
        break;
      }
      case 'gap': {
        const w1 = 250 + rng() * 45;
        const gap = 105 + progress * 48 + rng() * 22;
        const w2 = 350 + rng() * 40;
        addGround(run, x, w1);
        addCoinArc(run, x + w1 + gap / 2, 5, 38, 80);
        addGround(run, x + w1 + gap, w2);
        if (progress > .12) addGoomba(run, x + w1 + gap + w2 - 110);
        run.nextSpawnX = x + w1 + gap + w2;
        break;
      }
      case 'doublegap': {
        const w1 = 220;
        const gap1 = 92 + progress * 25;
        const mid = 165;
        const gap2 = 105 + progress * 35;
        const w2 = 300;
        addGround(run, x, w1);
        addCoinArc(run, x + w1 + gap1 / 2, 3, 31, 56);
        addGround(run, x + w1 + gap1, mid);
        addCoinArc(run, x + w1 + gap1 + mid + gap2 / 2, 3, 31, 56);
        addGround(run, x + w1 + gap1 + mid + gap2, w2);
        if (progress > .5 && rng() < .55) addGoomba(run, x + w1 + gap1 + mid + gap2 + 210);
        run.nextSpawnX = x + w1 + gap1 + mid + gap2 + w2;
        break;
      }
      default:
        run.nextSpawnX = x + 500;
    }
  }

  /* ==========================================================
     Run lifecycle / screens
     ========================================================== */

  function setHudVisible(visible) {
    dom.hud.classList.toggle('is-hidden', !visible);
    dom.hud.setAttribute('aria-hidden', visible ? 'false' : 'true');
    dom.hud.inert = !visible;
  }

  function showScreen(name) {
    const mapping = {
      start: dom.startScreen,
      pause: dom.pauseScreen,
      over: dom.gameOverScreen,
      board: dom.boardScreen,
      shop: dom.shopScreen,
      achievements: dom.achievementScreen,
      achievementBoard: dom.achievementBoardScreen,
      nickname: dom.nicknameScreen,
      settings: dom.settingsScreen,
      help: dom.helpScreen,
      account: dom.accountChoiceScreen,
    };
    for (const [key, node] of Object.entries(mapping)) {
      const active = key === name;
      node.classList.toggle('is-visible', active);
      node.setAttribute('aria-hidden', active ? 'false' : 'true');
      node.inert = !active;
    }
    if (dom.shell) dom.shell.dataset.screen = name || 'game';

  }

  const SETTINGS_CLEAR_LABELS = {
    board: '清空本机排行榜',
    achievements: '清空成就',
    bests: '清空最高分',
  };

  function settingsVolumePercent(value) {
    return `${Math.round(clamp(Number(value) || 0, 0, 1) * 100)}%`;
  }

  function updateDayNightUI() {
    if (!dom.dayNightToggle) return;
    dom.dayNightToggle.classList.toggle('is-on', state.dayNightEnabled);
    dom.dayNightToggle.setAttribute('aria-pressed', state.dayNightEnabled ? 'true' : 'false');
    if (dom.dayNightToggleLabel) {
      dom.dayNightToggleLabel.textContent = state.dayNightEnabled ? '开启' : '关闭';
    }
  }

  function updateBackgroundPresetUI() {
    document.querySelectorAll('[data-background-preset]').forEach((button) => {
      const active = button.dataset.backgroundPreset === state.backgroundPreset;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setBackgroundPreset(preset) {
    if (!['auto', 'day', 'dusk', 'night'].includes(preset)) return;
    state.backgroundPreset = preset;
    state.dayNightEnabled = preset === 'auto';
    writeStore(STORAGE.backgroundPreset, preset);
    writeStore(STORAGE.dayNight, state.dayNightEnabled ? '1' : '0');
    updateDayNightUI();
    updateBackgroundPresetUI();
  }

  function toggleDayNight() {
    setBackgroundPreset(state.dayNightEnabled ? 'day' : 'auto');
  }

  function syncSettingsUI() {
    const music = Math.round(audio.musicVolume * 100);
    const sfx = Math.round(audio.sfxVolume * 100);
    dom.musicVolume.value = String(music);
    dom.sfxVolume.value = String(sfx);
    dom.musicVolumeValue.textContent = `${music}%`;
    dom.sfxVolumeValue.textContent = `${sfx}%`;
    if (dom.themeSelect) dom.themeSelect.value = state.themePreference;
    if (dom.reduceMotionToggle) dom.reduceMotionToggle.checked = state.reduceMotion;
    updateDayNightUI();
    updateBackgroundPresetUI();
  }

  function resetSettingsClearButtons() {
    if (state.settingsClearTimer) {
      window.clearTimeout(state.settingsClearTimer);
      state.settingsClearTimer = 0;
    }
    state.settingsClearArmed = '';
    dom.settingsScreen.querySelectorAll('[data-clear]').forEach((button) => {
      button.classList.remove('is-armed');
      button.textContent = SETTINGS_CLEAR_LABELS[button.dataset.clear] || '清空';
    });
  }

  function markWipeData() {
    unlockAchievement('wipeData');
    maybeUnlockCompletionist();
    scheduleCloudSync();
  }

  function clearLocalScores() {
    state.board = [];
    state.lastRunId = '';
    state.onlineRunRank = null;
    saveBoard();
    updateMenuBest();
    markWipeData();
    showToast('本机排行榜已清空');
  }

  function clearAchievementsData() {
    state.achievements = {};
    state.achievementQueue = [];
    if (state.achievementTimer) {
      window.clearTimeout(state.achievementTimer);
      state.achievementTimer = 0;
    }
    dom.achievementToast.classList.remove('is-visible');
    saveAchievements();
    updateAchievementBadge();
    if (state.achievementOpen) renderAchievements();
    void publishAchievementBoard();
    markWipeData();
    showToast('成就已清空');
  }

  function clearBestScores() {
    state.bests = { easy: 0, normal: 0, hard: 0, extreme: 0 };
    saveBests();
    updateMenuBest();
    markWipeData();
    showToast('最高分已清空');
  }

  function handleSettingsClear(action, button) {
    if (state.settingsClearArmed !== action) {
      resetSettingsClearButtons();
      state.settingsClearArmed = action;
      button.classList.add('is-armed');
      button.textContent = '再次点击确认';
      state.settingsClearTimer = window.setTimeout(resetSettingsClearButtons, 3200);
      return;
    }
    resetSettingsClearButtons();
    if (action === 'board') clearLocalScores();
    else if (action === 'achievements') clearAchievementsData();
    else if (action === 'bests') clearBestScores();
  }

  function openSettings() {
    if (state.mode === 'playing') pauseRun();
    state.settingsReturn = state.mode === 'paused' ? 'pause' : state.mode === 'gameover' ? 'over' : 'start';
    state.settingsOpen = true;
    audio.unlock();
    audio.sfx('click');
    syncSettingsUI();
    resetSettingsClearButtons();
    updateAccountUI();
    void checkWechatAvailability();
    if (state.wechatToken && state.wechatStatus === 'offline') {
      void loadWechatSession();
    }
    showScreen('settings');
    window.setTimeout(() => {
      dom.settingsCloseButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeSettings() {
    if (!state.settingsOpen) return;
    state.settingsOpen = false;
    resetSettingsClearButtons();
    audio.sfx('click');
    showScreen(state.settingsReturn === 'pause' ? 'pause' : state.settingsReturn === 'over' ? 'over' : 'start');
    if (document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }

  /* ==========================================================
     Cosmetic shop
     ========================================================== */

  function shopTabItems(tab) {
    const categories = SHOP_TABS.find((entry) => entry.id === tab)?.categories || [];
    return categories.map((category) => ({
      category,
      label: SHOP_CATEGORY_META[category].label,
      items: SHOP_ITEMS.filter((item) => item.category === category && !item.default),
    })).filter((group) => group.items.length);
  }

  function shopButtonMarkup(item) {
    const owned = itemOwned(item.id);
    const equipped = itemEquipped(item.category, item.id);
    const affordable = state.playerData.totalCoins >= item.price;
    if (equipped) {
      return `<button class="shop-item__button is-equipped" type="button" data-shop-unequip="${item.id}" aria-label="已装备，取消装备 ${escapeHtml(item.name)}">已装备 · 取消</button>`;
    }
    if (owned) {
      return `<button class="shop-item__button is-owned" type="button" data-shop-equip="${item.id}">装备</button>`;
    }
    return `<button class="shop-item__button${affordable ? '' : ' is-poor'}" type="button" data-shop-buy="${item.id}" ${affordable ? '' : 'disabled'}>${affordable ? `购买 · ${formatNumber(item.price)}` : '金币不足'}</button>`;
  }

  function renderShop() {
    if (!dom.shopBody) return;
    const tab = SHOP_TABS.some((entry) => entry.id === state.shopTab) ? state.shopTab : 'effects';
    state.shopTab = tab;
    dom.shopTabs.querySelectorAll('[data-shop-tab]').forEach((button) => {
      const active = button.dataset.shopTab === tab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const balance = Math.max(0, Math.floor(state.playerData.totalCoins || 0));
    dom.shopBalance.textContent = formatNumber(balance);
    if (dom.shopEntryBalance) dom.shopEntryBalance.textContent = formatNumber(balance);
    dom.shopStatus.textContent = `纯外观 · 不改变数值 · 当前 ${formatNumber(balance)} 金币`;
    const fragment = document.createDocumentFragment();
    for (const group of shopTabItems(tab)) {
      const section = document.createElement('section');
      section.className = 'shop-group';
      const heading = document.createElement('h3');
      heading.className = 'shop-group__title';
      heading.textContent = group.label;
      section.appendChild(heading);
      const track = document.createElement('div');
      track.className = 'shop-track';
      for (const item of group.items) {
        const card = document.createElement('article');
        card.className = 'shop-item';
        card.dataset.categoryId = item.category;
        if (itemEquipped(item.category, item.id)) card.classList.add('is-equipped');
        card.innerHTML = `
          <span class="shop-item__icon" aria-hidden="true">${item.icon}</span>
          <div class="shop-item__body">
            <strong>${escapeHtml(item.name)}</strong>
            <p>${escapeHtml(item.desc)}</p>
          </div>
          <div class="shop-item__footer">
            <span class="shop-item__price">${formatNumber(item.price)} <small>金币</small></span>
            ${shopButtonMarkup(item)}
          </div>`;
        if (item.category === 'coinFx') {
          const image = document.createElement('canvas');
          image.width = image.height = 80;
          image.getContext('2d').drawImage(coinFrame(item.id, 4), 0, 0);
          card.querySelector('.shop-item__icon').replaceChildren(image);
        }
        track.appendChild(card);
      }
      section.appendChild(track);
      fragment.appendChild(section);
    }
    dom.shopBody.replaceChildren(fragment);
  }

  function openShop() {
    if (state.mode === 'playing') pauseRun();
    state.shopReturn = state.mode === 'paused' ? 'pause' : state.mode === 'gameover' ? 'over' : 'start';
    state.shopOpen = true;
    flushPlayerData();
    audio.unlock();
    audio.sfx('click');
    renderShop();
    dom.shopBody.scrollTop = 0;
    showScreen('shop');
    window.setTimeout(() => dom.shopCloseButton.focus({ preventScroll: true }), 80);
  }

  function closeShop() {
    if (!state.shopOpen) return;
    state.shopOpen = false;
    audio.sfx('click');
    flushPlayerData();
    showScreen(state.shopReturn === 'pause' ? 'pause' : state.shopReturn === 'over' ? 'over' : 'start');
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }

  function applyAvatarFrameClasses() {
    const frame = state.playerData.equipped.avatarFrame;
    const classes = ['shop-frame-crown', 'shop-frame-lightning', 'shop-frame-prism'];
    document.querySelectorAll('.avatar-preview, .hud-avatar, .result-avatar').forEach((node) => {
      classes.forEach((name) => node.classList.remove(name));
      if (frame === 'frame_crown') node.classList.add('shop-frame-crown');
      if (frame === 'frame_prism') node.classList.add('shop-frame-prism');
    });
  }

  function applyPlayerCosmetics() {
    if (!state.playerData) return;
    const equipped = state.playerData.equipped;
    applyAvatarFrameClasses();
    if (dom.shopEntryBalance) dom.shopEntryBalance.textContent = formatNumber(Math.max(0, Math.floor(state.playerData.totalCoins || 0)));
    if (dom.shopBalance) dom.shopBalance.textContent = formatNumber(Math.max(0, Math.floor(state.playerData.totalCoins || 0)));
    if (dom.deathArt) {
      const tomb = equipped.deathScreen === 'death_tomb';
      dom.deathArt.className = `death-art${tomb ? ' is-tomb' : ''}`;
      dom.deathArt.innerHTML = tomb
        ? '<svg viewBox="0 0 120 96" aria-hidden="true"><path d="M26 92V44c0-20 15-34 34-34s34 14 34 34v48H26Z" fill="#53616b" stroke="#202c35" stroke-width="4"/><path d="M48 35h24M60 24v27" stroke="#e7edf1" stroke-width="6" stroke-linecap="round"/><path d="M18 92h84" stroke="#202c35" stroke-width="5" stroke-linecap="round"/><path d="m84 47 18-15m0 0 4 9m-4-9-9 3" stroke="#f2bf49" stroke-width="3" stroke-linecap="round"/></svg>'
        : '';
    }
    renderProfileBadge();
    updateNicknameUI();
    if (dom.shopOpen || state.shopOpen) renderShop();
  }

  function renderProfileBadge() {
    if (!dom.profileBadgeWall) return;
    const equipped = state.playerData.equipped.profileBg === 'profile_badge';
    dom.profileBadgeWall.hidden = !equipped;
    if (!equipped) {
      dom.profileBadgeWall.replaceChildren();
      return;
    }
    const rare = ['completionist', 'b4900', 'localTop10', 's100k', 'm100k', 'c10', 'noStomp1000m', 'flyerOnly5', 'bothStomps10', 'airChain3'];
    const unlocked = rare.filter((id) => state.achievements[id]);
    if (unlocked.length < 3) {
      for (const milestone of MILESTONES.slice().reverse()) {
        if (state.achievements[milestone.id] && !unlocked.includes(milestone.id)) unlocked.push(milestone.id);
        if (unlocked.length >= 3) break;
      }
    }
    const fragment = document.createDocumentFragment();
    for (const id of unlocked.slice(0, 3)) {
      const milestone = MILESTONES.find((item) => item.id === id);
      if (!milestone) continue;
      const node = document.createElement('span');
      node.className = 'profile-badge-item';
      node.title = milestone.title;
      node.innerHTML = `<span aria-hidden="true">✦</span><b>${escapeHtml(milestone.title)}</b>`;
      fragment.appendChild(node);
    }
    dom.profileBadgeWall.replaceChildren(fragment);
  }

  function triggerRecordFireworks() {
    if (!dom.recordFireworkLayer) return;
    if (state.reduceMotion) return;
    const colors = ['#ffd23f', '#ef4245', '#7fe3ff', '#ff8fb8', '#fff9e9'];
    dom.recordFireworkLayer.replaceChildren();
    for (let i = 0; i < 18; i++) {
      const spark = document.createElement('i');
      spark.className = 'record-firework-spark';
      spark.style.setProperty('--x', `${8 + Math.random() * 84}%`);
      spark.style.setProperty('--y', `${14 + Math.random() * 56}%`);
      spark.style.setProperty('--d', `${.7 + Math.random() * .7}s`);
      spark.style.setProperty('--delay', `${Math.random() * .45}s`);
      spark.style.setProperty('--c', colors[i % colors.length]);
      dom.recordFireworkLayer.appendChild(spark);
    }
    dom.recordFireworkLayer.classList.add('is-active');
    window.setTimeout(() => {
      dom.recordFireworkLayer.classList.remove('is-active');
      dom.recordFireworkLayer.replaceChildren();
    }, 1800);
  }

  /* ==========================================================
     WeChat login and cloud profile sync
     ========================================================== */

  function setWechatToken(token) {
    state.wechatToken = token || '';
    writeStore(STORAGE.wechatSession, state.wechatToken);
  }

  function setWechatLinked(accountId) {
    state.wechatLinked = accountId || '';
    writeStore(STORAGE.wechatLinked, state.wechatLinked);
  }

  function markCloudDirty() {
    if (state.wechatApplying) return;
    state.wechatDirty = true;
    writeStore(STORAGE.wechatDirty, '1');
  }

  function clearCloudDirty() {
    state.wechatDirty = false;
    writeStore(STORAGE.wechatDirty, '');
  }

  function clearWechatSession(status = 'signed_out') {
    setWechatToken('');
    setWechatLinked('');
    state.wechatAccount = null;
    state.wechatProfileVersion = 0;
    state.wechatStatus = status;
    updateAccountUI();
  }

  function updateAccountUI() {
    if (!dom.accountStatusTitle || !dom.accountStatusText) return;
    const signedIn = state.wechatStatus === 'signed_in' && Boolean(state.wechatAccount);
    const loading = state.wechatStatus === 'loading';
    const unavailable = state.wechatAvailable === false;
    dom.wechatLoginButton.hidden = signedIn || loading;
    dom.wechatLoginButton.disabled = state.wechatAvailable !== true;
    dom.wechatLoginButton.textContent = unavailable ? '微信登录未配置' : '微信登录';
    dom.wechatLogoutButton.hidden = !signedIn;
    if (loading) {
      dom.accountStatusTitle.textContent = '正在连接微信…';
      dom.accountStatusText.textContent = '正在读取云端资料，请稍候。';
      return;
    }
    if (signedIn) {
      const name = state.wechatAccount.wechatNickname || '微信用户';
      dom.accountStatusTitle.textContent = `已登录 · ${name}`;
      dom.accountStatusText.textContent = state.wechatProfileVersion
        ? `云端资料 v${state.wechatProfileVersion} · 昵称、头像、成就和统计会自动同步。`
        : '已连接微信 · 本机资料会在第一次同步时上传。';
      return;
    }
    if (state.wechatStatus === 'offline') {
      dom.accountStatusTitle.textContent = '微信连接暂时不可用';
      dom.accountStatusText.textContent = '已保留登录状态，网络恢复后会自动重试同步。';
      return;
    }
    if (state.wechatStatus === 'expired') {
      dom.accountStatusTitle.textContent = '微信登录已失效';
      dom.accountStatusText.textContent = '请重新登录；本机资料不会被删除。';
      return;
    }
    if (unavailable) {
      dom.accountStatusTitle.textContent = '微信登录未配置';
      dom.accountStatusText.textContent = '需要微信开放平台网站应用和 Supabase Edge Functions。本机模式不受影响。';
      return;
    }
    dom.accountStatusTitle.textContent = '未登录';
    dom.accountStatusText.textContent = '登录后可跨设备同步昵称、头像、成就和统计。';
  }

  async function checkWechatAvailability() {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(`${ONLINE.wechatAuth}?action=health`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      const payload = response.ok ? await response.json() : null;
      state.wechatAvailable = Boolean(payload && payload.configured);
    } catch (error) {
      state.wechatAvailable = false;
    } finally {
      window.clearTimeout(timer);
      updateAccountUI();
    }
  }

  async function wechatProfileRequest(method = 'GET', body = null) {
    if (!state.wechatToken) throw Object.assign(new Error('no session'), { status: 401 });
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(ONLINE.wechatProfile, {
        method,
        headers: {
          Authorization: `Bearer ${state.wechatToken}`,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
        signal: controller.signal,
      });
      let payload = null;
      try {
        payload = await response.json();
      } catch (error) {
        payload = null;
      }
      if (!response.ok) {
        throw Object.assign(new Error(payload && payload.error ? payload.error : `HTTP ${response.status}`), {
          status: response.status,
          payload,
        });
      }
      return payload;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function hasLocalCloudProfile() {
    return Boolean(
      state.nickname
      || Object.keys(state.achievements || {}).length
      || (state.stats && state.stats.completedRuns)
      || state.customData
    );
  }

  function buildCloudProfile() {
    return {
      schemaVersion: 1,
      nickname: state.nickname || '',
      nicknameChanges: Array.isArray(state.nicknameChanges) ? state.nicknameChanges.slice(-20) : [],
      avatar: {
        id: state.selected || 'default',
        customData: state.customData || null,
      },
      achievements: state.achievements || {},
      stats: state.stats || emptyStats(),
    };
  }

  function applyCloudProfile(profile) {
    if (!profile || typeof profile !== 'object') return;
    state.wechatApplying = true;
    try {
      if (typeof profile.nickname === 'string') {
        state.nickname = profile.nickname.trim().slice(0, 12);
        writeStore(STORAGE.nickname, state.nickname);
      }
      if (Array.isArray(profile.nicknameChanges)) {
        state.nicknameChanges = profile.nicknameChanges
          .map((value) => Number(value))
          .filter((value) => Number.isFinite(value) && value > 0);
        writeStore(STORAGE.nicknameChanges, JSON.stringify(state.nicknameChanges));
      }
      if (profile.avatar && typeof profile.avatar === 'object') {
        const avatarId = typeof profile.avatar.id === 'string' ? profile.avatar.id : 'default';
        const customData = typeof profile.avatar.customData === 'string' ? profile.avatar.customData : '';
        writeStore(STORAGE.avatar, avatarId);
        writeStore(STORAGE.custom, customData);
        applyAvatarFromStorage();
      }
      if (profile.achievements && typeof profile.achievements === 'object') {
        writeStore(STORAGE.achievementsV2, JSON.stringify(profile.achievements));
        state.achievements = loadAchievements();
        state.achievementQueue = [];
        updateAchievementBadge();
        if (state.achievementOpen) renderAchievements();
      }
      if (profile.stats && typeof profile.stats === 'object') {
        writeStore(STORAGE.stats, JSON.stringify(profile.stats));
        state.stats = loadStats();
      }
      normalizeRetiredAchievements();
      void publishAchievementBoard();
      updateNicknameUI();
      updateMenuBest();
      refreshAvatarUI();
      applyAvatarFromStorage();
      if (state.wechatAccount && state.wechatAccount.id) setWechatLinked(state.wechatAccount.id);
      clearCloudDirty();
    } finally {
      state.wechatApplying = false;
    }
  }

  function showAccountChoice(config) {
    state.accountChoiceReturn = state.settingsOpen ? 'settings' : 'start';
    state.accountChoiceOpen = true;
    dom.accountChoiceTitle.textContent = config.title || '微信账号';
    dom.accountChoiceText.textContent = config.text || '';
    dom.accountChoicePrimary.textContent = config.primaryLabel || '继续';
    dom.accountChoicePrimary.hidden = !config.primaryLabel;
    dom.accountChoiceSecondary.textContent = config.secondaryLabel || '';
    dom.accountChoiceSecondary.hidden = !config.secondaryLabel;
    dom.accountChoiceCancel.hidden = Boolean(config.hideCancel);

    const close = () => {
      state.accountChoiceOpen = false;
      dom.accountChoicePrimary.onclick = null;
      dom.accountChoiceSecondary.onclick = null;
      dom.accountChoiceCancel.onclick = null;
      showScreen(state.accountChoiceReturn === 'settings' ? 'settings' : 'start');
    };

    dom.accountChoiceCancel.onclick = () => {
      audio.sfx('click');
      close();
    };
    dom.accountChoicePrimary.onclick = () => {
      audio.sfx('click');
      close();
      if (config.onPrimary) void config.onPrimary();
    };
    dom.accountChoiceSecondary.onclick = () => {
      audio.sfx('click');
      close();
      if (config.onSecondary) void config.onSecondary();
    };

    showScreen('account');
    window.setTimeout(() => dom.accountChoicePrimary.focus({ preventScroll: true }), 60);
  }

  function handleWechatExpired() {
    clearWechatSession('expired');
    showToast('微信登录已失效，请重新登录');
  }

  async function loadWechatSession() {
    if (!state.wechatToken) {
      state.wechatStatus = 'signed_out';
      updateAccountUI();
      return;
    }
    state.wechatStatus = 'loading';
    updateAccountUI();
    try {
      const payload = await wechatProfileRequest();
      state.wechatAccount = payload.account || null;
      state.wechatProfileVersion = Number(payload.version) || 0;
      state.wechatStatus = 'signed_in';
      updateAccountUI();
      const cloudProfile = payload.profile;
      const linked = Boolean(state.wechatAccount && state.wechatAccount.id && state.wechatLinked === state.wechatAccount.id);
      if (!cloudProfile) {
        if (hasLocalCloudProfile()) {
          const saved = await saveCloudProfile({ baseVersion: 0, silent: true });
          if (saved) showToast('已把本机资料上传到微信账号');
        }
        return;
      }
      if (!hasLocalCloudProfile()) {
        applyCloudProfile(cloudProfile);
        if (state.wechatAccount) setWechatLinked(state.wechatAccount.id);
        clearCloudDirty();
        showToast('已恢复微信账号资料');
        return;
      }
      if (linked && !state.wechatDirty) {
        applyCloudProfile(cloudProfile);
        showToast('已更新云端资料');
        return;
      }
      showAccountChoice({
        title: '发现云端资料',
        text: '本机和云端都有昵称、头像、成就或统计。请选择要保留的一份；不会自动覆盖。',
        primaryLabel: '延续本机资料',
        secondaryLabel: '使用云端资料',
        onPrimary: () => saveCloudProfile({ baseVersion: state.wechatProfileVersion }),
        onSecondary: () => {
          applyCloudProfile(cloudProfile);
          showToast('已使用云端资料');
        },
      });
    } catch (error) {
      if (error.status === 401) {
        handleWechatExpired();
        return;
      }
      state.wechatStatus = 'offline';
      updateAccountUI();
      showToast('微信资料读取失败，稍后会重试');
    }
  }

  function handleCloudConflict(payload) {
    const cloudProfile = payload && payload.profile;
    const cloudVersion = Number(payload && payload.version) || 0;
    if (!cloudProfile) {
      void saveCloudProfile({ baseVersion: cloudVersion, silent: true });
      return;
    }
    showAccountChoice({
      title: '云端已有更新',
      text: '另一个设备刚刚更新了云端资料。请选择保留云端版本，或用本机资料覆盖云端；不会自动合并。',
      primaryLabel: '使用云端最新',
      secondaryLabel: '用本机资料覆盖',
      onPrimary: () => {
        state.wechatProfileVersion = cloudVersion;
        applyCloudProfile(cloudProfile);
        updateAccountUI();
        showToast('已使用云端最新资料');
      },
      onSecondary: () => {
        void saveCloudProfile({ baseVersion: cloudVersion });
      },
    });
  }

  async function saveCloudProfile(options = {}) {
    if (!state.wechatToken || state.wechatStatus !== 'signed_in' || state.wechatApplying) return false;
    if (state.wechatSaving) {
      state.wechatSyncQueued = true;
      return false;
    }
    state.wechatSaving = true;
    try {
      const profile = buildCloudProfile();
      const payload = await wechatProfileRequest('POST', {
        action: 'save',
        baseVersion: options.baseVersion ?? state.wechatProfileVersion,
        profile,
      });
      state.wechatProfileVersion = Number(payload.version) || state.wechatProfileVersion;
      if (state.wechatAccount && state.wechatAccount.id) setWechatLinked(state.wechatAccount.id);
      clearCloudDirty();
      updateAccountUI();
      if (!options.silent) showToast('云端资料已同步');
      return true;
    } catch (error) {
      if (error.status === 401) {
        handleWechatExpired();
      } else if (error.status === 409) {
        handleCloudConflict(error.payload);
      } else if (error.status === 413) {
        showToast('云端资料太大，请换一个更小的头像');
      } else {
        state.wechatStatus = 'offline';
        updateAccountUI();
        if (!options.silent) showToast('云端同步失败，保留本机资料');
      }
      return false;
    } finally {
      state.wechatSaving = false;
      if (state.wechatSyncQueued) {
        state.wechatSyncQueued = false;
        scheduleCloudSync(600);
      }
    }
  }

  function scheduleCloudSync(delay = 1400) {
    markCloudDirty();
    if (!state.wechatToken || state.wechatStatus !== 'signed_in' || state.wechatApplying) return;
    if (state.wechatSyncTimer) window.clearTimeout(state.wechatSyncTimer);
    state.wechatSyncTimer = window.setTimeout(() => {
      state.wechatSyncTimer = 0;
      void saveCloudProfile({ silent: true });
    }, delay);
  }

  function startWechatLogin() {
    if (state.wechatStatus === 'loading') return;
    if (state.wechatAvailable !== true) {
      showToast('微信登录尚未配置，请先按接入步骤部署');
      if (state.wechatAvailable === null) void checkWechatAvailability();
      return;
    }
    const redirect = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    window.location.href = `${ONLINE.wechatAuth}?action=start&redirect=${encodeURIComponent(redirect)}`;
  }

  async function logoutWechat() {
    if (!state.wechatToken) return;
    try {
      await wechatProfileRequest('POST', { action: 'logout' });
    } catch (error) {
      // Local logout must still work when the network is unavailable.
    }
    clearWechatSession('signed_out');
    showToast('已退出微信登录；本机资料仍然保留');
  }

  function consumeWechatCallback() {
    if (!window.location.hash) return false;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const token = hash.get('wechat_login');
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) return false;
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', cleanUrl);
    setWechatToken(token);
    setWechatLinked('');
    return true;
  }

  function initWechatAccount() {
    const fromCallback = consumeWechatCallback();
    updateAccountUI();
    void checkWechatAvailability();
    if (state.wechatToken) {
      void loadWechatSession();
      if (fromCallback) showToast('微信登录成功，正在读取账号资料');
    }
  }

  function openHelp() {
    state.helpOpen = true;
    audio.unlock();
    audio.sfx('click');
    showScreen('help');
    window.setTimeout(() => {
      dom.helpCloseButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeHelp() {
    if (!state.helpOpen) return;
    state.helpOpen = false;
    audio.sfx('click');
    showScreen('start');
    if (document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }

  function updateNicknameUI() {
    const label = (state.nickname || '');
    dom.nicknameText.textContent = label || '未设置';
    dom.nicknameButton.classList.toggle('is-set', Boolean(state.nickname));
    dom.nicknameButton.setAttribute('aria-label', state.nickname ? `修改昵称：${label}` : '设置昵称');
  }

  function updateNicknameWarning() {
    const editing = Boolean(state.nickname);
    const info = nicknameChangeInfo();
    const blocked = editing && info.remaining <= 0;
    if (!editing) {
      dom.nicknameWarning.textContent = '⚠️ 首次设置不占用修改次数；之后 30 天内最多修改 2 次。';
    } else if (blocked) {
      dom.nicknameWarning.textContent = `⛔ 本周期 2 次修改已用完，${formatAchievementDate(info.nextAvailable)} 后可再修改。`;
    } else {
      dom.nicknameWarning.textContent = `⚠️ 昵称 30 天内最多修改 2 次，本周期还可修改 ${info.remaining} 次。`;
    }
    dom.nicknameWarning.classList.toggle('is-error', blocked);
    dom.nicknameInput.disabled = blocked;
    dom.nicknameConfirmButton.disabled = blocked;
    return blocked;
  }

  function openNicknamePrompt() {
    state.nicknamePromptOpen = true;
    const editing = Boolean(state.nickname);
    dom.nicknameTitle.textContent = editing ? '修改昵称' : '先起一个昵称';
    dom.nicknameCancelButton.hidden = !editing;
    dom.nicknameConfirmButton.textContent = editing ? '保存昵称' : '进入游戏';
    dom.nicknameInput.value = state.nickname || '';
    dom.nicknameInput.classList.remove('is-invalid');
    updateNicknameWarning();
    showScreen('nickname');
    window.setTimeout(() => {
      if (!dom.nicknameInput.disabled) {
        dom.nicknameInput.focus({ preventScroll: true });
        dom.nicknameInput.select();
      }
    }, 80);
  }

  function saveNickname() {
    const value = dom.nicknameInput.value.trim().slice(0, 12);
    if (!value) {
      dom.nicknameInput.classList.add('is-invalid');
      dom.nicknameInput.focus({ preventScroll: true });
      return;
    }
    const previous = state.nickname;
    if (previous && value === previous) {
      state.nicknamePromptOpen = false;
      showScreen('start');
      return;
    }
    let remaining = NICKNAME_CHANGE_LIMIT;
    if (previous) {
      const info = nicknameChangeInfo();
      if (info.remaining <= 0) {
        updateNicknameWarning();
        return;
      }
      state.nicknameChanges.push(Date.now());
      writeStore(STORAGE.nicknameChanges, JSON.stringify(state.nicknameChanges));
      remaining = info.remaining - 1;
    }
    state.nickname = value;
    writeStore(STORAGE.nickname, value);
    const recentNicknameChanges = state.nicknameChanges.filter((timestamp) => Date.now() - timestamp < NICKNAME_WINDOW_MS);
    if (recentNicknameChanges.length >= NICKNAME_CHANGE_LIMIT) {
      unlockAchievement('nickname2');
      maybeUnlockCompletionist();
    }
    state.nicknamePromptOpen = false;
    dom.nicknameInput.classList.remove('is-invalid');
    updateNicknameUI();
    showScreen('start');
    if (previous) {
      showToast(`昵称已修改，30 天内还可修改 ${remaining} 次`);
    } else {
      showToast(`昵称已设为 <strong>${escapeHtml(value)}</strong>，30 天内还可修改 2 次`);
    }
    scheduleCloudSync();
    void publishAchievementBoard();
  }

  function cancelNickname() {
    state.nicknamePromptOpen = false;
    showScreen('start');
  }

  function updateHearts(animate = false) {
    const run = state.run;
    if (!run) return;
    const count = Math.max(1, run.maxHearts || 3);
    if (state.heartNodes.length !== count) {
      dom.hearts.innerHTML = '';
      state.heartNodes = [];
      for (let i = 0; i < count; i++) {
        const heart = document.createElement('span');
        heart.className = 'heart';
        heart.innerHTML = '<svg class="icon"><use href="#i-heart"></use></svg>';
        dom.hearts.appendChild(heart);
        state.heartNodes.push(heart);
      }
    }
    state.heartNodes.forEach((node, index) => {
      const empty = index >= run.hearts;
      const wasEmpty = node.classList.contains('is-empty');
      node.classList.toggle('is-empty', empty);
      if (animate && empty && !wasEmpty) {
        node.classList.remove('is-popping');
        void node.offsetWidth;
        node.classList.add('is-popping');
      }
    });
    dom.hearts.setAttribute('aria-label', `剩余生命 ${run.hearts}`);
    state.lastHud.hearts = run.hearts;
  }

  function updateHud(force = false) {
    const run = state.run;
    if (!run) return;
    const score = padScore(run.scoreFloat);
    if (force || score !== state.lastHud.score) {
      dom.score.textContent = score;
      state.lastHud.score = score;
    }
    const coinsText = String(run.coins);
    if (force || coinsText !== state.lastHud.coins) {
      dom.coins.textContent = coinsText;
      state.lastHud.coins = coinsText;
    }
    const distanceText = String(run.distance);
    if (force || distanceText !== state.lastHud.distance) {
      dom.distance.textContent = distanceText;
      state.lastHud.distance = distanceText;
    }
    if (force || state.lastHud.hearts !== run.hearts) updateHearts(false);
  }

  function updateComboBadge() {
    const run = state.run;
    const visible = Boolean(run && run.combo >= 2 && run.comboTimer > 0);
    if (state.lastHud.comboVisible !== visible) {
      dom.combo.hidden = !visible;
      state.lastHud.comboVisible = visible;
    }
    if (!visible) return;
    const text = `×${run.combo}`;
    if (text !== state.lastHud.combo) {
      dom.comboValue.textContent = text;
      state.lastHud.combo = text;
    }
  }

  function updateMenuBest() {
    dom.menuBest.textContent = padScore(bestForMode());
    if (dom.menuBestLabel) dom.menuBestLabel.textContent = `最高分 · ${modeLabelFor(currentModeKey())}`;
  }

  function currentRules() {
    return rulesFor(state.difficulty);
  }

  function currentModeKey() {
    return modeKeyFor(state.difficulty);
  }

  function bestForMode() {
    return state.bests[currentModeKey()] || 0;
  }

  function modeLabelFor(key) {
    return (RULES_BY_KEY[key] || MODE_RULES.normal).label;
  }

  const THEME_BY_MODE = Object.freeze({
    easy: 'day',
    normal: 'day',
    hard: 'dusk',
    extreme: 'night',
  });

  function themeContextMode() {
    if (state.run && ['playing', 'paused', 'gameover', 'dying'].includes(state.mode)) {
      return state.run.rules && state.run.rules.key ? state.run.rules.key : state.difficulty;
    }
    return state.difficulty;
  }

  function applyBackgroundTheme() {
    const contextMode = themeContextMode();
    const preference = state.themePreference;
    const theme = preference === 'auto'
      ? (THEME_BY_MODE[contextMode] || 'day')
      : preference;
    state.backgroundTheme = 'day';
  }

  function refreshModeUI() {
    const rules = currentRules();
    dom.difficultySwitch.querySelectorAll('[data-mode]').forEach((button) => {
      const active = button.dataset.mode === state.difficulty;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    dom.pauseMode.textContent = `当前模式 · ${rules.label}`;
    dom.startButton.dataset.mode = state.difficulty;
    updateAchievementBadge();
    updateMenuBest();
    applyBackgroundTheme();
  }

  function setMode(mode) {
    const next = isModeKey(mode) ? mode : 'normal';
    if (state.difficulty === next) return;
    state.difficulty = next;
    writeStore(STORAGE.mode, next);
    audio.sfx('click');
    refreshModeUI();
  }

  function startRun() {
    audio.unlock();
    audio.sfx('click');
    audio.stopMusic();
    const quickRetry = state.lastGameOverAt > 0 && Date.now() - state.lastGameOverAt <= 5000;
    state.lastGameOverAt = 0;
    const run = resetRun();
    run.quickRetry = quickRetry;
    state.mode = 'playing';
    state.accumulator = 0;
    state.lastTime = performance.now();
    dom.pauseMode.textContent = `当前模式 · ${run.rules.label}`;
    showScreen(null);
    setHudVisible(true);
    updateHud(true);
    updateComboBadge();
    dom.shell.classList.add('is-playing');
    dom.shell.classList.remove('is-paused');
    dom.startButton.blur();
    try { dom.jumpButton.blur(); } catch (error) { /* no-op */ }
    applyBackgroundTheme();
    audio.startMusic();
    run.goTimer = .85;
    // ensure a crisp first frame
    renderScene(performance.now() / 1000);
  }

  function openMenu(options = {}) {
    audio.stopMusic();
    state.mode = 'menu';
    state.accumulator = 0;
    setHudVisible(false);
    dom.shell.classList.remove('is-playing');
    dom.shell.classList.remove('is-paused');
    showScreen('start');
    applyBackgroundTheme();
    updateMenuBest();
    if (state.run) updateHearts(false);
    if (options.highlightAvatar) {
      const target = state.avatarCards.find((ref) => ref.card.parentElement === dom.startAvatarGrid);
      if (target) {
        window.setTimeout(() => {
          target.card.focus({ preventScroll: true });
          const panel = dom.startAvatarGrid.closest('.selector-panel');
          if (panel) {
            panel.animate(
              [
                { transform: 'rotate(.55deg) scale(1)' },
                { transform: 'rotate(-1deg) scale(1.025)' },
                { transform: 'rotate(.55deg) scale(1)' },
              ],
              { duration: 520, easing: 'ease-out' }
            );
          }
        }, 80);
      }
      showToast('挑一个喜欢的新头像吧');
    }
  }

  function pauseRun() {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    state.accumulator = 0;
    if (state.run) {
      state.run.pauseCount = (state.run.pauseCount || 0) + 1;
      checkAchievements(state.run);
    }
    audio.stopMusic();
    audio.sfx('pause');
    setHudVisible(false);
    dom.shell.classList.remove('is-playing');
    dom.shell.classList.add('is-paused');
    dom.pauseScore.textContent = String(Math.floor(state.run.scoreFloat));
    dom.pauseDistance.textContent = String(state.run.distance);
    dom.pauseCoins.textContent = String(state.run.coins);
    showScreen('pause');
    window.setTimeout(() => {
      dom.resumeButton.focus({ preventScroll: true });
    }, 80);
  }

  function resumeRun() {
    if (state.mode !== 'paused') return;
    state.mode = 'playing';
    state.accumulator = 0;
    state.lastTime = performance.now();
    audio.unlock();
    audio.sfx('resume');
    audio.startMusic();
    showScreen(null);
    setHudVisible(true);
    dom.shell.classList.add('is-playing');
    dom.shell.classList.remove('is-paused');
    dom.resumeButton.blur();
  }

  function goHomeFromPause() {
    if (state.mode === 'paused') {
      openMenu();
    }
  }

  function finishGameOver() {
    const run = state.run;
    if (!run) return;
    const rules = run.rules || MODE_RULES.normal;
    state.boardFilter = isModeKey(rules.key) ? rules.key : 'normal';
    state.mode = 'gameover';
    state.accumulator = 0;
    audio.stopMusic();
    dom.shell.classList.remove('is-playing');
    setHudVisible(false);
    updateComboBadge();
    const score = Math.floor(run.scoreFloat);
    const qualified = run.distance >= MIN_LEADERBOARD_DISTANCE;
    run.finishedAt = Date.now();
    recordStats(run);
    flushPlayerData();
    const isRecord = qualified && score > (state.bests[rules.key] || 0);
    if (isRecord) {
      state.bests[rules.key] = score;
      saveBests();
    }
    const entry = qualified ? recordRun(run, score, rules.key) : null;
    if (entry) markLocalTop10(run, entry);
    checkAchievements(run);
    state.lastGameOverAt = Date.now();
    if (!qualified) {
      state.lastRunId = '';
      state.onlineRunRank = null;
    }
    const rank = rankOfEntry(entry ? entry.id : '');
    updateMenuBest();
    dom.overKicker.textContent = `RUN COMPLETE · ${rules.label}`;
    dom.finalScore.textContent = formatNumber(score);
    dom.finalCoins.textContent = formatNumber(run.coins);
    dom.finalDistance.textContent = String(run.distance);
    dom.finalMeters.textContent = `跑了 ${run.distance} 米 · 用时 ${formatDuration(run.playTime)}`;
    dom.finalBest.textContent = formatNumber(state.bests[rules.key] || 0);
    dom.recordBadge.hidden = !isRecord || score === 0;
    dom.gameOverScreen.dataset.result = isRecord ? 'success' : 'fail';
    applyBackgroundTheme();
    if (!qualified) {
      dom.finalRank.textContent = `不足 ${MIN_LEADERBOARD_DISTANCE} 米 · 本局未计入排行榜`;
      dom.finalRank.hidden = false;
    } else if (rank > 0) {
      dom.finalRank.innerHTML = `本局排名 <b>#${rank}</b> · 共 ${sortedBoardEntries('all').length} 条记录`;
      dom.finalRank.hidden = false;
    } else {
      dom.finalRank.hidden = true;
    }
    if (!qualified) {
      dom.overTitle.textContent = '本局未计入排行榜';
      dom.overSubtitle.textContent = `只跑了 ${run.distance} 米；达到 ${MIN_LEADERBOARD_DISTANCE} 米后才会记录成绩。`;
    } else if (isRecord) {
      dom.overTitle.textContent = '新的最高纪录！';
      dom.overSubtitle.textContent = '这一趟跑得漂亮，下次再刷新它。';
    } else {
      dom.overTitle.textContent = '哎呀，被追上了！';
      dom.overSubtitle.textContent = '金币会记得你，蘑菇王国也会。';
    }
    drawResultAvatar();
    showScreen('over');
    audio.sfx('gameover');
    if (qualified && isRecord && score > 0) {
      audio.sfx('record');
      spawnConfetti();
      if (itemEquipped('recordFx', 'record_firework')) triggerRecordFireworks();
    }
    window.setTimeout(() => {
      dom.retryButton.focus({ preventScroll: true });
    }, 120);
  }

  /* ==========================================================
     Leaderboard
     ========================================================== */

  function saveBoard() {
    writeStore(STORAGE.board, JSON.stringify(state.board));
  }

  function clearLeaderboardOnce() {
    if (readStore(STORAGE.boardReset, '')) return;
    state.board = [];
    state.lastRunId = '';
    state.onlineBoard = [];
    state.onlineFetchedAt = 0;
    state.onlineRunRank = null;
    state.onlineRankLoading = false;
    state.bests = { easy: 0, normal: 0, hard: 0, extreme: 0 };
    saveBoard();
    saveBests();
    writeStore(STORAGE.pendingScores, '[]');
    writeStore(STORAGE.boardReset, '1');
  }

  function recordRun(run, score, modeKey) {
    if (Math.floor(run.distance) < MIN_LEADERBOARD_DISTANCE) return null;
    const entry = {
      v: 2,
      id: makeUuid(),
      nickname: state.nickname || '匿名',
      cosmeticTitle: equippedCosmetic('title'),
      cosmeticRankEffect: equippedCosmetic('rankEffect'),
      score: Math.max(0, Math.floor(score)),
      coins: Math.max(0, Math.floor(run.coins)),
      distance: Math.max(0, Math.floor(run.distance)),
      seconds: Math.max(0, Math.round(run.playTime)),
      mode: isModeKey(modeKey) ? modeKey : 'normal',
      date: Date.now(),
    };
    state.board.push(entry);
    if (state.board.length > BOARD_LIMIT) state.board = state.board.slice(-BOARD_LIMIT);
    saveBoard();
    state.lastRunId = entry.id;
    state.onlineRunRank = null;
    state.onlineFetchedAt = 0;
    queueScoreUpload(entry);
    return entry;
  }

  function recordStats(run) {
    if (!run || run.statsRecorded) return;
    run.statsRecorded = true;
    const modeKey = run.rules && run.rules.key;
    if (!isModeKey(modeKey)) return;
    const stats = state.stats || (state.stats = emptyStats());
    const modeStats = stats.modes[modeKey];
    stats.completedRuns += 1;
    stats.totalCoins += Math.max(0, Math.floor(run.coins || 0));
    stats.totalStomps += (run.groundStomps || 0) + (run.flyingStomps || 0);
    stats.totalDoubleJumps += run.doubleJumps || 0;
    stats.totalDistance += Math.max(0, Math.floor(run.distance || 0));
    modeStats.runs += 1;
    modeStats.bestDistance = Math.max(modeStats.bestDistance, Math.floor(run.distance || 0));
    saveStats();
    scheduleCloudSync();
  }

  function markLocalTop10(run, entry) {
    if (!entry || !run || !run.rules || !isModeKey(run.rules.key)) return;
    const list = sortedBoardEntries(run.rules.key);
    const rank = list.findIndex((item) => item.id === entry.id) + 1;
    if (rank <= 0 || rank > 10) return;
    run.localTop10 = true;
    const modeStats = state.stats.modes[run.rules.key];
    if (!modeStats.top10) {
      modeStats.top10 = true;
      saveStats();
    }
  }

  function sortedBoardEntries(filter = 'all') {
    const list = (filter === 'all'
      ? state.board.slice()
      : state.board.filter((entry) => entry.mode === filter))
      .filter((entry) => entry.distance >= MIN_LEADERBOARD_DISTANCE);
    return list.sort((a, b) => b.score - a.score || a.seconds - b.seconds || b.date - a.date);
  }

  function rankOfEntry(id) {
    if (!id) return 0;
    return sortedBoardEntries('all').findIndex((entry) => entry.id === id) + 1;
  }

  function buildBoardRow(entry, rank) {
    const row = document.createElement('div');
    row.className = 'board-row';
    row.setAttribute('role', 'listitem');
    const selfRow = !entry.remote || Boolean(entry.playerId && entry.playerId === getOnlinePlayerId());
    const title = selfRow ? playerTitleLabel() : SHOP_ITEM_MAP.get(entry.cosmeticTitle)?.name;
    const effect = selfRow ? equippedCosmetic('rankEffect') : entry.cosmeticRankEffect;
    if (effect === 'rank_glow') row.classList.add('board-row--glow');
    if (effect === 'rank_rainbow') {
      row.classList.add('board-row--rainbow');
      if (state.reduceMotion) row.style.animation = 'none';
    }
    if (entry.id === state.lastRunId) row.classList.add('is-current');
    if (selfRow) row.classList.add('is-self');

    const rankCell = document.createElement('span');
    rankCell.className = 'board-rank';
    if (rank <= 3) rankCell.classList.add(`board-rank--${rank}`);
    rankCell.textContent = String(rank);

    const playerCell = document.createElement('span');
    playerCell.className = 'board-player-cell';
    const playerNickname = document.createElement('strong');
    playerNickname.textContent = String(entry.nickname || '匿名').trim() || '匿名';
    playerCell.appendChild(playerNickname);
    if (title) {
      const playerTitle = document.createElement('em');
      playerTitle.className = 'board-title';
      playerTitle.textContent = title;
      playerCell.appendChild(playerTitle);
    }

    const modeCell = document.createElement('span');
    modeCell.className = 'board-mode-cell';
    const chip = document.createElement('span');
    chip.className = `board-mode-chip mode--${entry.mode}`;
    chip.textContent = RULES_BY_KEY[entry.mode] ? RULES_BY_KEY[entry.mode].label : '旧版';
    modeCell.appendChild(chip);

    const scoreCell = document.createElement('span');
    scoreCell.className = 'board-score';
    scoreCell.textContent = formatNumber(entry.score);

    const timeCell = document.createElement('span');
    timeCell.className = 'board-time';
    timeCell.textContent = formatDuration(entry.seconds);

    const distanceCell = document.createElement('span');
    distanceCell.className = 'board-time board-cell--distance';
    distanceCell.textContent = `${entry.distance} m`;

    const dateCell = document.createElement('span');
    dateCell.className = 'board-date board-cell--date';
    dateCell.textContent = formatBoardDate(entry.date);

    row.append(rankCell, playerCell, modeCell, scoreCell, timeCell, distanceCell, dateCell);
    return row;
  }

  function currentBoardRunInfo(online) {
    const entry = currentRunEntry();
    if (!entry || state.boardFilter !== entry.mode) return null;
    if (online) {
      const ranked = state.onlineRunRank && state.onlineRunRank.id === entry.id ? state.onlineRunRank : null;
      return {
        entry,
        mode: entry.mode,
        rank: ranked ? ranked.rank : 0,
        loading: !ranked && (state.onlineRankLoading || state.onlineLoading),
      };
    }
    const index = sortedBoardEntries(entry.mode).findIndex((item) => item.id === entry.id);
    return { entry, mode: entry.mode, rank: index >= 0 ? index + 1 : 0, loading: false };
  }

  function currentRunNote(info, view = 'all') {
    const modeLabel = RULES_BY_KEY[info.mode] ? RULES_BY_KEY[info.mode].label : '本模式';
    const scope = view === 'best' ? '全部记录' : '';
    if (!info.rank) return info.loading ? `正在同步本局${modeLabel}榜排名…` : `本局${modeLabel}榜排名暂不可用`;
    if (info.rank > BOARD_DISPLAY_LIMIT) {
      return `仅显示前 ${BOARD_DISPLAY_LIMIT} 名 · 本局${modeLabel}${scope}榜第 ${info.rank} 名`;
    }
    return `本局${modeLabel}${scope}榜排名`;
  }

  function renderBoard() {
    const online = state.boardSource === 'global';
    const globalView = online && state.boardGlobalView === 'all' ? 'all' : 'best';
    const entries = (online
      ? sortedOnlineEntries(state.boardFilter, globalView)
      : sortedBoardEntries(state.boardFilter)).slice(0, BOARD_DISPLAY_LIMIT);
    const currentInfo = currentBoardRunInfo(online);
    dom.boardBody.innerHTML = '';
    const fragment = document.createDocumentFragment();
    entries.forEach((entry, index) => fragment.appendChild(buildBoardRow(entry, index + 1)));
    dom.boardBody.appendChild(fragment);
    const hasRows = entries.length > 0;
    dom.boardTable.hidden = !hasRows;
    dom.boardEmpty.hidden = hasRows || Boolean(currentInfo);

    if (currentInfo) {
      dom.boardCurrentNote.textContent = currentRunNote(currentInfo, globalView);
      dom.boardCurrentRow.innerHTML = '';
      const currentRow = buildBoardRow(currentInfo.entry, currentInfo.rank || '—');
      currentRow.classList.add('is-current');
      dom.boardCurrentRow.appendChild(currentRow);
      dom.boardCurrent.hidden = false;
    } else {
      dom.boardCurrent.hidden = true;
      dom.boardCurrentRow.innerHTML = '';
    }

    if (online) {
      if (state.onlineLoading) {
        dom.boardEmptyText.textContent = '正在加载全球排行榜…';
        dom.boardStatus.textContent = '正在连接全球排行榜…';
        dom.boardStatus.className = 'board-status is-loading';
      } else if (state.onlineError) {
        dom.boardEmptyText.textContent = '暂时连不上全球排行榜，可以切换「本机」查看本地成绩。';
        dom.boardStatus.textContent = `全球排行榜${state.onlineError}，点击刷新重试`;
        dom.boardStatus.className = 'board-status is-error';
      } else if (!state.onlineBoard.length) {
        dom.boardEmptyText.textContent = '全球排行榜还没有记录，跑一局来抢第一。';
        dom.boardStatus.textContent = '全球排行榜已连接 · 暂无记录';
        dom.boardStatus.className = 'board-status is-ok';
      } else {
        dom.boardEmptyText.textContent = '这个筛选下还没有记录。';
        dom.boardStatus.textContent = globalView === 'best'
          ? `全球排行榜 · 每人最佳 · 每档前 ${BOARD_DISPLAY_LIMIT} 名`
          : `全球排行榜 · 全部记录 · 每档前 ${BOARD_DISPLAY_LIMIT} 名`;
        dom.boardStatus.className = 'board-status is-ok';
      }
    } else {
      dom.boardEmptyText.textContent = state.board.length === 0
        ? '本机还没有记录，跑一局就会出现在这里。'
        : '这个筛选下还没有记录。';
      dom.boardStatus.textContent = `本机排行榜 · 每档显示前 ${BOARD_DISPLAY_LIMIT} 名`;
      dom.boardStatus.className = 'board-status';
    }

    dom.boardCount.textContent = entries.length
      ? `${RULES_BY_KEY[state.boardFilter]?.label || ''}难度前 ${BOARD_DISPLAY_LIMIT} 名 · ${online ? (globalView === 'best' ? '每人最佳' : '全部记录') + ' · ' : ''}最高 ${formatNumber(entries[0].score)}`
      : '暂无记录';
    if (dom.boardGlobalViews) {
      dom.boardGlobalViews.hidden = !online;
      dom.boardGlobalViews.querySelectorAll('[data-global-view]').forEach((button) => {
        const active = button.dataset.globalView === globalView;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    dom.boardFilters.querySelectorAll('[data-filter]').forEach((button) => {
      const active = button.dataset.filter === state.boardFilter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    dom.boardSources.querySelectorAll('[data-source]').forEach((button) => {
      const active = button.dataset.source === state.boardSource;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    dom.boardRefreshButton.hidden = !online;
    dom.boardRefreshButton.disabled = online && state.onlineLoading;
    dom.boardClearButton.hidden = online || state.board.length === 0;
    dom.boardClearButton.textContent = '清空本机记录';
  }

  function openBoard() {
    state.boardReturn = state.mode === 'gameover' ? 'over' : 'start';
    state.boardOpen = true;
    audio.unlock();
    audio.sfx('click');
    renderBoard();
    showScreen('board');
    if (state.boardSource === 'global') {
      flushPendingScores();
      fetchOnlineScores({ force: !state.onlineFetchedAt });
    }
    window.setTimeout(() => {
      dom.boardCloseButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeBoard() {
    if (!state.boardOpen) return;
    state.boardOpen = false;
    audio.sfx('click');
    showScreen(state.boardReturn === 'over' ? 'over' : 'start');
    if (state.boardReturn === 'start') updateMenuBest();
    if (document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }

  function setBoardFilter(filter) {
    const valid = Object.keys(MODE_RULES);
    state.boardFilter = valid.includes(filter) ? filter : (isModeKey(state.difficulty) ? state.difficulty : 'normal');
    state.clearArmedAt = 0;
    renderBoard();
  }

  function setBoardSource(source) {
    state.boardSource = source === 'local' ? 'local' : 'global';
    state.clearArmedAt = 0;
    renderBoard();
    if (state.boardSource === 'global') {
      flushPendingScores();
      fetchOnlineScores();
    }
  }

  function setBoardGlobalView(view) {
    state.boardGlobalView = view === 'all' ? 'all' : 'best';
    renderBoard();
  }

  function achievementBoardIds() {
    return MILESTONES
      .map((milestone) => milestone.id)
      .filter((id) => state.achievements[id] && !RETIRED_ACHIEVEMENT_IDS.includes(id));
  }

  function achievementBoardPayload() {
    const ids = achievementBoardIds();
    return {
      player_id: getOnlinePlayerId(),
      nickname: String(state.nickname || '匿名').trim().slice(0, 12) || '匿名',
      achievement_ids: ids,
      achievement_count: Math.min(54, ids.length),
      updated_at: new Date().toISOString(),
    };
  }

  async function publishAchievementBoard() {
    if (!state.nickname && !achievementBoardIds().length) return false;
    try {
      const response = await fetchWithTimeout(
        `${ONLINE.url}/rest/v1/${ONLINE.achievementTable}?on_conflict=player_id`,
        {
          method: 'POST',
          headers: onlineHeaders({
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          }),
          body: JSON.stringify(achievementBoardPayload()),
        },
      );
      return response.ok || response.status === 409;
    } catch (error) {
      return false;
    }
  }

  function achievementBoardDate(value) {
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp)) return '—';
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function renderAchievementBoard() {
    const rows = state.achievementBoardRows;
    const loading = state.achievementBoardLoading;
    dom.achievementBoardBody.replaceChildren();
    dom.achievementBoardBody.classList.toggle('is-loading', loading && rows.length === 0);
    dom.achievementBoardRefreshButton.disabled = loading;
    dom.achievementBoardCount.textContent = `共 ${rows.length} 人`;

    if (state.achievementBoardError) {
      dom.achievementBoardStatus.textContent = state.achievementBoardError;
      dom.achievementBoardStatus.classList.add('is-error');
    } else if (loading && rows.length === 0) {
      dom.achievementBoardStatus.textContent = '正在连接成就排行榜…';
      dom.achievementBoardStatus.classList.remove('is-error');
    } else {
      dom.achievementBoardStatus.textContent = '按已解锁成就数量排序，最多显示前 200 名。';
      dom.achievementBoardStatus.classList.remove('is-error');
    }

    rows.slice(0, BOARD_DISPLAY_LIMIT).forEach((row, index) => {
      const item = document.createElement('div');
      item.className = 'board-row achievement-board-row';
      item.setAttribute('role', 'listitem');
      if (row.playerId === getOnlinePlayerId()) item.classList.add('is-current');

      const rank = document.createElement('span');
      rank.className = 'board-rank';
      if (index < 3) rank.classList.add(`board-rank--${index + 1}`);
      rank.textContent = String(index + 1);

      const player = document.createElement('span');
      player.className = 'board-player-cell';
      const name = document.createElement('strong');
      name.textContent = row.nickname || '匿名';
      player.appendChild(name);

      const count = document.createElement('span');
      count.className = 'achievement-board-count';
      count.textContent = `${row.count} / 54`;

      const date = document.createElement('span');
      date.className = 'achievement-board-date';
      date.textContent = achievementBoardDate(row.updatedAt);

      item.append(rank, player, count, date);
      dom.achievementBoardBody.appendChild(item);
    });

    const empty = rows.length === 0 && !loading;
    dom.achievementBoardEmpty.hidden = !empty;
    dom.achievementBoardEmptyText.textContent = state.achievementBoardError
      ? '成就排行榜暂不可用，先解锁本机成就也可以继续游戏。'
      : '还没有人上榜，解锁成就后就会出现在这里。';
  }

  async function fetchAchievementBoard(options = {}) {
    if (state.achievementBoardLoading) return;
    if (!options.force && state.achievementBoardFetchedAt && Date.now() - state.achievementBoardFetchedAt < 20000) return;
    state.achievementBoardLoading = true;
    state.achievementBoardError = '';
    renderAchievementBoard();
    try {
      const params = new URLSearchParams({
        select: 'player_id,nickname,achievement_ids,achievement_count,updated_at',
        order: 'achievement_count.desc,updated_at.asc',
        limit: String(BOARD_DISPLAY_LIMIT),
      });
      const response = await fetchWithTimeout(
        `${ONLINE.url}/rest/v1/${ONLINE.achievementTable}?${params.toString()}`,
        { headers: onlineHeaders({ Accept: 'application/json' }) },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const rows = (Array.isArray(payload) ? payload : [])
        .map((row) => {
          const ids = Array.isArray(row.achievement_ids) ? row.achievement_ids : [];
          const cleaned = ids.filter((id) => MILESTONES.some((milestone) => milestone.id === id));
          return {
            playerId: String(row.player_id || ''),
            nickname: String(row.nickname || '匿名').trim().slice(0, 12) || '匿名',
            count: Math.min(54, Math.max(0, Number(row.achievement_count) || cleaned.length)),
            updatedAt: row.updated_at,
          };
        })
        .filter((row) => row.playerId)
        .sort((a, b) => b.count - a.count || Date.parse(a.updatedAt) - Date.parse(b.updatedAt))
        .slice(0, BOARD_DISPLAY_LIMIT);
      state.achievementBoardRows = rows;
      state.achievementBoardFetchedAt = Date.now();
    } catch (error) {
      state.achievementBoardError = '成就排行榜暂不可用，请确认数据库已执行最新迁移。';
    } finally {
      state.achievementBoardLoading = false;
      renderAchievementBoard();
    }
  }

  function openAchievementBoard() {
    state.achievementBoardOpen = true;
    audio.unlock();
    audio.sfx('click');
    renderAchievementBoard();
    showScreen('achievementBoard');
    void publishAchievementBoard();
    void fetchAchievementBoard({ force: !state.achievementBoardFetchedAt });
    window.setTimeout(() => {
      dom.achievementBoardCloseButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeAchievementBoard() {
    if (!state.achievementBoardOpen) return;
    state.achievementBoardOpen = false;
    audio.sfx('click');
    showScreen('achievements');
    dom.achievementCloseButton.focus({ preventScroll: true });
  }

  function clearBoard() {
    const now = performance.now();
    if (now - state.clearArmedAt > 3200) {
      state.clearArmedAt = now;
      dom.boardClearButton.textContent = '再点一次清空';
      return;
    }
    state.clearArmedAt = 0;
    state.board = [];
    state.lastRunId = '';
    state.onlineRunRank = null;
    saveBoard();
    renderBoard();
    showToast('本机排行榜已清空');
  }

  /* ==========================================================
     Online leaderboard (Supabase)
     ========================================================== */

  function onlineHeaders(extra = {}) {
    const headers = { apikey: ONLINE.key };
    // Legacy JWT anon keys also need the Authorization header. The new
    // sb_publishable_ keys are not JWTs and use the apikey header only.
    if (/^eyJ/.test(ONLINE.key)) headers.Authorization = `Bearer ${ONLINE.key}`;
    return {
      ...headers,
      ...extra,
    };
  }

  function mapRemoteScore(row) {
    const score = Number(row && row.score);
    if (!Number.isFinite(score)) return null;
    const mode = isModeKey(row.mode) ? row.mode : 'normal';
    const date = Date.parse(row.created_at);
    return {
      v: 2,
      id: String(row.id || ''),
      remote: true,
      playerId: String(row.player_id || '').trim(),
      cosmeticTitle: cosmeticId('title', row.cosmetic_title),
      cosmeticRankEffect: cosmeticId('rankEffect', row.cosmetic_rank_effect),
      nickname: String(row.player_name || row.nickname || '匿名').trim().slice(0, 12) || '匿名',
      score: Math.max(0, Math.floor(score)),
      coins: Math.max(0, Math.floor(Number(row.coins) || 0)),
      distance: Math.max(0, Math.floor(Number(row.distance) || 0)),
      seconds: Math.max(0, Math.round(Number(row.seconds) || 0)),
      mode,
      date: Number.isFinite(date) ? date : Date.now(),
    };
  }

  function sortedOnlineEntries(filter = 'all', view = 'all') {
    let list = (filter === 'all'
      ? state.onlineBoard.slice()
      : state.onlineBoard.filter((entry) => entry.mode === filter))
      .filter((entry) => entry.distance >= MIN_LEADERBOARD_DISTANCE);
    if (view === 'best') {
      const bestByPlayer = new Map();
      list.forEach((entry) => {
        const key = entry.playerId || `name:${entry.nickname}`;
        const previous = bestByPlayer.get(key);
        if (!previous
          || entry.score > previous.score
          || (entry.score === previous.score && entry.seconds < previous.seconds)
          || (entry.score === previous.score && entry.seconds === previous.seconds && entry.date > previous.date)) {
          bestByPlayer.set(key, entry);
        }
      });
      list = Array.from(bestByPlayer.values());
    }
    return list.sort((a, b) => b.score - a.score || a.seconds - b.seconds || b.date - a.date).slice(0, BOARD_DISPLAY_LIMIT);
  }

  function currentRunEntry() {
    if (!state.lastRunId) return null;
    return state.board.find((entry) => entry.id === state.lastRunId && entry.distance >= MIN_LEADERBOARD_DISTANCE) || null;
  }

  function onlineCountParams(filters, extraCreatedAt = '') {
    const params = new URLSearchParams();
    params.set('select', 'id');
    params.set('limit', '1');
    if (extraCreatedAt) {
      params.append('and', `(created_at.gte.${ONLINE.epoch},created_at.${extraCreatedAt})`);
    } else {
      params.append('created_at', `gte.${ONLINE.epoch}`);
    }
    params.append('distance', `gte.${MIN_LEADERBOARD_DISTANCE}`);
    Object.entries(filters).forEach(([key, value]) => {
      if (key === 'created_at') params.append('created_at', value);
      else params.set(key, value);
    });
    return params;
  }

  async function countOnlineRows(filters, extraCreatedAt = '') {
    const params = onlineCountParams(filters, extraCreatedAt);
    const response = await fetchWithTimeout(`${ONLINE.url}/rest/v1/${ONLINE.table}?${params.toString()}`, {
      headers: onlineHeaders({
        Accept: 'application/json',
        Prefer: 'count=exact',
      }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentRange = response.headers.get('content-range') || '';
    const total = Number(contentRange.split('/')[1]);
    if (!Number.isFinite(total)) throw new Error('Missing count');
    return total;
  }

  async function computeOnlineRunRank(entry) {
    const createdAt = new Date(Number(entry.date) || Date.now()).toISOString();
    const base = { mode: `eq.${entry.mode}` };
    const [betterScore, betterTime, sameTimeLater] = await Promise.all([
      countOnlineRows({ ...base, score: `gt.${entry.score}` }),
      countOnlineRows({ ...base, score: `eq.${entry.score}`, seconds: `lt.${entry.seconds}` }),
      countOnlineRows(
        { ...base, score: `eq.${entry.score}`, seconds: `eq.${entry.seconds}` },
        `gt.${createdAt}`,
      ),
    ]);
    return 1 + betterScore + betterTime + sameTimeLater;
  }

  async function refreshOnlineRunRank() {
    state.onlineRunRank = null;
    const entry = currentRunEntry();
    if (!entry) return;
    state.onlineRankLoading = true;
    try {
      const modeEntries = sortedOnlineEntries(entry.mode);
      const index = modeEntries.findIndex((item) => item.id === entry.id);
      const rank = index >= 0 ? index + 1 : await computeOnlineRunRank(entry);
      state.onlineRunRank = {
        id: entry.id,
        entry,
        rank,
        mode: entry.mode,
      };
      void checkGlobalAchievements(entry, rank);
    } catch (error) {
      state.onlineRunRank = null;
    } finally {
      state.onlineRankLoading = false;
      if (state.boardOpen && state.boardSource === 'global') renderBoard();
    }
  }

  function markGlobalTop10(entry, rank) {
    if (!entry || !isModeKey(entry.mode) || !Number.isFinite(rank) || rank < 1 || rank > 10) return false;
    const stats = state.stats || (state.stats = emptyStats());
    const modeStats = stats.modes[entry.mode];
    if (!modeStats || modeStats.globalTop10) return false;
    modeStats.globalTop10 = true;
    saveStats();
    return true;
  }

  async function checkGlobalAchievements(entry, knownRank) {
    if (!entry || !isUuid(entry.id)) return false;
    let rank = Number(knownRank);
    if (!Number.isFinite(rank)) {
      try {
        rank = await computeOnlineRunRank(entry);
      } catch (error) {
        // ranking unavailable: keep the global achievements locked
        return false;
      }
    }
    let unlocked = false;
    if (rank <= 10) {
      markGlobalTop10(entry, rank);
      if (unlockAchievement('localTop10')) unlocked = true;
    }
    if (rank === 1 && unlockAchievement('globalFirst')) unlocked = true;
    const stats = state.stats || (state.stats = emptyStats());
    if (Object.keys(MODE_RULES).every((key) => stats.modes[key].globalTop10)
      && unlockAchievement('allModesTop10')) {
      unlocked = true;
    }
    if (maybeUnlockCompletionist()) unlocked = true;
    return unlocked;
  }

  let legacyScoreSchema = false;

  async function missingScoreCosmetics(response) {
    if (response.status !== 400) return false;
    const error = await response.clone().json().catch(() => null);
    return Boolean(error && ['42703', 'PGRST204'].includes(error.code)
      && /cosmetic_title|cosmetic_rank_effect/.test(error.message || ''));
  }

  async function fetchOnlineScores(options = {}) {
    if (state.onlineLoading) return;
    if (!options.force && state.onlineFetchedAt && Date.now() - state.onlineFetchedAt < 20000) return;
    state.onlineLoading = true;
    state.onlineError = '';
    state.onlineRunRank = null;
    if (state.boardOpen && state.boardSource === 'global') renderBoard();
    try {
      const select = 'id,player_id,player_name,mode,score,coins,distance,seconds,created_at';
      const modes = Object.keys(MODE_RULES);
      const requestModes = (withCosmetics) => Promise.all(modes.map((mode) => {
        const params = new URLSearchParams({
          select: withCosmetics ? select + ',cosmetic_title,cosmetic_rank_effect' : select,
          order: 'score.desc,seconds.asc,created_at.asc',
          limit: String(ONLINE.fetchLimit),
          created_at: `gte.${ONLINE.epoch}`,
          distance: `gte.${MIN_LEADERBOARD_DISTANCE}`,
          mode: `eq.${mode}`,
        });
        return fetchWithTimeout(`${ONLINE.url}/rest/v1/${ONLINE.table}?${params.toString()}`, {
          headers: onlineHeaders({ Accept: 'application/json' }),
        });
      }));
      let responses = await requestModes(!legacyScoreSchema);
      if (!legacyScoreSchema && (await Promise.all(responses.map(missingScoreCosmetics))).some(Boolean)) {
        legacyScoreSchema = true;
        responses = await requestModes(false);
      }
      const rows = [];
      for (const response of responses) {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const part = await response.json();
        if (Array.isArray(part)) rows.push(...part);
      }
      const unique = new Map();
      rows.map(mapRemoteScore).filter(Boolean).forEach((entry) => unique.set(entry.id, entry));
      state.onlineBoard = Array.from(unique.values());
      state.onlineFetchedAt = Date.now();
      state.onlineError = '';
      await refreshOnlineRunRank();
    } catch (error) {
      state.onlineError = error && error.name === 'AbortError' ? '连接超时' : '连接失败';
    } finally {
      state.onlineLoading = false;
      if (state.boardOpen && state.boardSource === 'global') renderBoard();
    }
  }

  function readPendingScores() {
    try {
      const parsed = JSON.parse(readStore(STORAGE.pendingScores, '[]') || '[]');
      if (!Array.isArray(parsed)) return [];
      const seen = new Set();
      return parsed.filter((entry) => {
        if (!entry || !isUuid(entry.id) || seen.has(entry.id)) return false;
        seen.add(entry.id);
        return true;
      }).slice(-50);
    } catch (error) {
      return [];
    }
  }

  function writePendingScores(list) {
    writeStore(STORAGE.pendingScores, JSON.stringify(list.slice(-50)));
  }

  function addPendingScore(entry) {
    if (!isUuid(entry.id)) return;
    const pending = readPendingScores();
    if (pending.some((item) => item.id === entry.id)) return;
    pending.push({
      id: entry.id,
      nickname: String(entry.nickname || state.nickname || '匿名').slice(0, 12),
      cosmeticTitle: cosmeticId('title', entry.cosmeticTitle),
      cosmeticRankEffect: cosmeticId('rankEffect', entry.cosmeticRankEffect),
      score: entry.score,
      coins: entry.coins,
      distance: entry.distance,
      seconds: entry.seconds,
      mode: entry.mode,
    });
    writePendingScores(pending);
  }

  async function uploadRemoteScore(entry) {
    if (!isUuid(entry.id)) return false;
    const nickname = String(entry.nickname || state.nickname || '匿名').trim().slice(0, 12) || '匿名';
    const payload = {
      id: entry.id,
      player_id: getOnlinePlayerId(),
      player_name: nickname,
      mode: isModeKey(entry.mode) ? entry.mode : 'normal',
      score: Math.max(0, Math.floor(Number(entry.score) || 0)),
      coins: Math.max(0, Math.floor(Number(entry.coins) || 0)),
      distance: Math.max(0, Math.floor(Number(entry.distance) || 0)),
      seconds: Math.max(0, Math.round(Number(entry.seconds) || 0)),
    };
    const submit = (body) => fetchWithTimeout(`${ONLINE.url}/rest/v1/${ONLINE.table}`, {
      method: 'POST',
      headers: onlineHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
      body: JSON.stringify(body),
    });
    let response = await submit(legacyScoreSchema ? payload : {
      ...payload,
      cosmetic_title: cosmeticId('title', entry.cosmeticTitle),
      cosmetic_rank_effect: cosmeticId('rankEffect', entry.cosmeticRankEffect),
    });
    if (!legacyScoreSchema && await missingScoreCosmetics(response)) {
      legacyScoreSchema = true;
      response = await submit(payload);
    }
    // 409 means this exact run was already uploaded.
    if (response.ok || response.status === 409) return true;
    throw new Error(`HTTP ${response.status}`);
  }

  function queueScoreUpload(entry) {
    if (!isUuid(entry.id)) return;
    uploadRemoteScore(entry).then(() => {
      state.onlineFetchedAt = 0;
      state.onlineRunRank = null;
      void checkGlobalAchievements(entry);
      if (state.boardOpen && state.boardSource === 'global') fetchOnlineScores({ force: true });
    }).catch(() => {
      addPendingScore(entry);
    });
  }

  async function flushPendingScores() {
    if (state.pendingSyncing) return;
    const pending = readPendingScores();
    if (!pending.length) return;
    state.pendingSyncing = true;
    const left = [];
    try {
      for (const entry of pending) {
        try {
          await uploadRemoteScore(entry);
          void checkGlobalAchievements(entry);
        } catch (error) {
          left.push(entry);
        }
      }
      writePendingScores(left);
      if (left.length < pending.length) {
        state.onlineFetchedAt = 0;
        if (state.boardOpen && state.boardSource === 'global') fetchOnlineScores({ force: true });
      }
    } finally {
      state.pendingSyncing = false;
    }
  }

  function achievementBucket() {
    return state.achievements || {};
  }

  function updateAchievementBadge() {
    const count = Object.keys(achievementBucket()).length;
    dom.achievementCount.textContent = `${count}/${MILESTONES.length}`;
    if (dom.achievementMeter) {
      dom.achievementMeter.style.width = `${Math.min(100, count / MILESTONES.length * 100)}%`;
    }
  }

  function hideAchievementTooltip() {
    if (!dom.achievementTooltip) return;
    dom.achievementTooltip.hidden = true;
    delete dom.achievementTooltip.dataset.node;
  }

  function showAchievementTooltip(node, milestone, unlockedAt) {
    const shellRect = dom.shell.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const hiddenLocked = HIDDEN_ACHIEVEMENTS.has(milestone.id) && !unlockedAt;
    dom.achievementTooltipIcon.classList.toggle('is-secret', hiddenLocked);
    if (hiddenLocked) {
      dom.achievementTooltipIcon.innerHTML = '<span class="achievement-node__secret">?</span>';
    } else {
      dom.achievementTooltipIcon.innerHTML = achievementIconMarkup(milestone.id);
    }
    dom.achievementTooltipTitle.textContent = unlockedAt ? milestone.title : '？？？';
    dom.achievementTooltipTitle.hidden = false;
    dom.achievementTooltipText.textContent = hiddenLocked
      ? '？？？'
      : achievementDescription(milestone.id);
    dom.achievementTooltipMeta.textContent = unlockedAt
      ? `已解锁 · ${formatAchievementDate(unlockedAt)}`
      : '未解锁';
    dom.achievementTooltip.style.setProperty(
      '--achievement-color',
      hiddenLocked ? '#6b7280' : achievementColor(milestone.id),
    );
    dom.achievementTooltip.hidden = false;
    dom.achievementTooltip.dataset.node = milestone.id;
    const tooltipWidth = dom.achievementTooltip.offsetWidth;
    const tooltipHeight = dom.achievementTooltip.offsetHeight;
    const left = clamp(
      nodeRect.left - shellRect.left + nodeRect.width / 2 - tooltipWidth / 2,
      8,
      shellRect.width - tooltipWidth - 8,
    );
    let top = nodeRect.top - shellRect.top - tooltipHeight - 8;
    if (top < 8) top = nodeRect.bottom - shellRect.top + 8;
    top = clamp(top, 8, Math.max(8, shellRect.height - tooltipHeight - 8));
    dom.achievementTooltip.style.left = `${left}px`;
    dom.achievementTooltip.style.top = `${top}px`;
  }

  function renderAchievements() {
    hideAchievementTooltip();
    const bucket = achievementBucket();
    const total = MILESTONES.length;
    const count = MILESTONES.reduce((sum, milestone) => sum + (bucket[milestone.id] ? 1 : 0), 0);
    const percent = Math.round((count / Math.max(1, total)) * 100);
    const remaining = Math.max(0, total - count);
    const headline = count === total
      ? '荣誉满堂，传奇加冕！'
      : count >= total / 2
        ? '行程过半，继续闪耀。'
        : count > 0
          ? '每一枚奖章，都有一段故事。'
          : '第一枚奖章，正等着你。';

    dom.achievementList.innerHTML = '';
    dom.achievementList.setAttribute('aria-label', `成就陈列室，已解锁 ${count} / ${total}`);
    dom.achievementList.scrollTop = 0;

    const cabinet = document.createElement('div');
    cabinet.className = 'trophy-cabinet';

    const summary = document.createElement('div');
    summary.className = 'trophy-summary';
    summary.innerHTML = `
      <span class="trophy-summary__seal" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ACHIEVEMENT_ICONS.trophy}</svg></span>
      <div class="trophy-summary__copy">
        <span class="trophy-summary__eyebrow">COLLECTION PROGRESS <i aria-hidden="true">✦</i></span>
        <strong>${headline}</strong>
        <small>已点亮 <b>${count}</b> 枚 · 还有 <b>${remaining}</b> 枚等待收录</small>
      </div>
      <div class="trophy-summary__score">
        <span class="trophy-ring" style="--progress: ${percent * 3.6}deg" aria-hidden="true"><span><b>${percent}</b><small>%</small></span></span>
        <em>完成度</em>
      </div>
    `;
    cabinet.appendChild(summary);

    const groups = document.createElement('div');
    groups.className = 'trophy-groups';

    ACHIEVEMENT_GROUPS.forEach((group) => {
      const branches = group.branchIds
        .map((branchId) => ACHIEVEMENT_BRANCHES.find((branch) => branch.id === branchId))
        .filter(Boolean);
      const groupIds = branches.flatMap((branch) => branch.ids);
      const groupCount = groupIds.reduce((sum, id) => sum + (bucket[id] ? 1 : 0), 0);

      const section = document.createElement('section');
      section.className = `trophy-group trophy-group--${group.id}`;
      section.style.setProperty('--group-color', group.color);
      section.setAttribute('aria-label', `${group.label}，已解锁 ${groupCount} / ${groupIds.length}`);

      const header = document.createElement('header');
      header.className = 'trophy-group__head';
      const seal = document.createElement('span');
      seal.className = 'trophy-group__seal';
      seal.setAttribute('aria-hidden', 'true');
      seal.textContent = group.label.charAt(0);
      const title = document.createElement('span');
      title.className = 'trophy-group__title';
      const name = document.createElement('strong');
      name.textContent = group.label;
      const caption = document.createElement('small');
      caption.textContent = `${group.id.toUpperCase()} · ${groupIds.length} 枚奖章`;
      title.append(name, caption);
      const tally = document.createElement('span');
      tally.className = 'trophy-group__tally';
      tally.innerHTML = `<b>${groupCount}</b><span>/${groupIds.length}</span>`;
      header.append(seal, title, tally);
      section.appendChild(header);

      const branchList = document.createElement('div');
      branchList.className = 'trophy-branches';
      branches.forEach((branch) => {
        const branchCount = branch.ids.reduce((sum, id) => sum + (bucket[id] ? 1 : 0), 0);
        const branchEl = document.createElement('div');
        branchEl.className = 'trophy-branch';
        branchEl.style.setProperty('--branch-color', branch.color);

        const branchHead = document.createElement('div');
        branchHead.className = 'trophy-branch__head';
        branchHead.innerHTML = `<span class="trophy-branch__dot" aria-hidden="true"></span><strong>${branch.label}</strong><span class="trophy-branch__count">${branchCount}/${branch.ids.length}</span>`;
        branchEl.appendChild(branchHead);

        const medals = document.createElement('div');
        medals.className = 'trophy-medals';
        branch.ids.forEach((id) => {
          const milestone = MILESTONES.find((item) => item.id === id);
          if (!milestone) return;
          const unlockedAt = bucket[id];
          const hiddenLocked = HIDDEN_ACHIEVEMENTS.has(id) && !unlockedAt;
          const challenge = isChallengeAchievement(id);
          const medal = document.createElement('button');
          medal.type = 'button';
          medal.className = `trophy-medal ${unlockedAt ? 'is-unlocked' : 'is-locked'}${hiddenLocked ? ' is-secret' : ''}${challenge ? ' is-challenge' : ''}`;
          medal.dataset.achievementId = id;
          medal.style.setProperty('--achievement-color', hiddenLocked ? '#8c93a1' : achievementColor(id));
          medal.setAttribute(
            'aria-label',
            unlockedAt
              ? `${milestone.title}，已解锁。${achievementDescription(id)}`
              : hiddenLocked
                ? '未解锁隐藏成就：？？？'
                : `未解锁成就：？？？。${achievementDescription(id)}`,
          );

          const icon = document.createElement('span');
          icon.className = 'trophy-medal__icon';
          icon.setAttribute('aria-hidden', 'true');
          if (hiddenLocked) icon.innerHTML = '<span class="trophy-medal__secret">?</span>';
          else icon.innerHTML = achievementIconMarkup(id);
          medal.appendChild(icon);
          if (challenge) {
            const star = document.createElement('span');
            star.className = 'trophy-medal__star';
            star.setAttribute('aria-hidden', 'true');
            star.textContent = '★';
            medal.appendChild(star);
          }

          const showTooltip = () => showAchievementTooltip(medal, milestone, unlockedAt);
          medal.addEventListener('mouseenter', showTooltip);
          medal.addEventListener('focus', showTooltip);
          medal.addEventListener('click', showTooltip);
          medal.addEventListener('mouseleave', hideAchievementTooltip);
          medal.addEventListener('blur', hideAchievementTooltip);
          medals.appendChild(medal);
        });
        branchEl.appendChild(medals);
        branchList.appendChild(branchEl);
      });
      section.appendChild(branchList);
      groups.appendChild(section);
    });

    cabinet.appendChild(groups);
    dom.achievementList.appendChild(cabinet);
    dom.achievementProgress.textContent = `已解锁 ${count} / ${total}`;
    updateAchievementBadge();
  }

  function openAchievements() {
    state.achievementReturn = state.mode === 'gameover' ? 'over' : state.mode === 'paused' ? 'pause' : 'start';
    state.achievementOpen = true;
    audio.unlock();
    audio.sfx('click');
    renderAchievements();
    showScreen('achievements');
    window.setTimeout(() => {
      dom.achievementCloseButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeAchievements() {
    if (!state.achievementOpen) return;
    state.achievementOpen = false;
    hideAchievementTooltip();
    audio.sfx('click');
    showScreen(state.achievementReturn === 'over' ? 'over' : state.achievementReturn === 'pause' ? 'pause' : 'start');
    updateAchievementBadge();
    if (document.activeElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }

  function showNextAchievement() {
    if (state.achievementTimer || !state.achievementQueue.length) return;
    const milestone = state.achievementQueue.shift();
    const challenge = isChallengeAchievement(milestone.id);
    const color = achievementColor(milestone.id);
    dom.achievementToast.style.setProperty('--achievement-color', color);
    dom.achievementToast.classList.toggle('is-challenge', challenge);
    dom.achievementToastIcon.innerHTML = achievementIconMarkup(milestone.id);
    dom.achievementToastTitle.textContent = milestone.title;
    dom.achievementToast.classList.add('is-visible');
    audio.sfx(challenge ? 'achievementChallenge' : 'achievement');
    state.achievementTimer = window.setTimeout(() => {
      dom.achievementToast.classList.remove('is-visible');
      state.achievementTimer = window.setTimeout(() => {
        state.achievementTimer = 0;
        showNextAchievement();
      }, 280);
    }, challenge ? 3200 : 2600);
  }

  function achievementReached(milestone, run) {
    const stats = state.stats || emptyStats();
    const mode = run.rules && run.rules.key;
    const ground = run.groundStomps || 0;
    const flying = run.flyingStomps || 0;
    if (milestone.type === 'score') return run.scoreFloat >= milestone.score;
    if (milestone.type === 'distance') return run.distance >= milestone.meters;
    if (milestone.type === 'combo') return (run.maxStompCombo || 0) >= milestone.combo;
    if (milestone.type === 'blockScore') return (run.maxBlockScore || 0) >= milestone.blockScore;
    if (milestone.type === 'blockScoreRatio') {
      const combo = Math.max(1, run.maxBlockCombo || 1);
      return (run.maxBlockScore || 0) >= 1425 * combo;
    }
    if (milestone.type === 'heartPrize') return Boolean(run.gotHeartPrize);
    if (milestone.type === 'doubleStomp') return Boolean(run.gotDoubleStomp);
    if (milestone.type === 'stompScore') return (run.maxStompScore || 0) >= milestone.stompScore;
    if (milestone.type === 'tripleDamage') return Boolean(run.gotTripleDamage);
    if (milestone.type === 'secondHeartDown') return Boolean(run.gotSecondHeartDown);
    if (milestone.type === 'offscreen') return Boolean(run.wentOffscreen);
    if (milestone.type === 'offscreenPit') return Boolean(run.gotOffscreenPit);
    if (milestone.type === 'doubleJumpsRun') return (run.doubleJumps || 0) >= milestone.value;
    if (milestone.type === 'jumpsRun') return (run.jumpCount || 0) >= milestone.value;
    if (milestone.type === 'airTime') return (run.airTime || 0) >= milestone.seconds;
    if (milestone.type === 'airStompChain') return (run.airStompChain || 0) >= milestone.value;
    if (milestone.type === 'airDoubleJumpChain') return (run.airDoubleJumps || 0) >= milestone.value;
    if (milestone.type === 'groundStompsRun') return ground >= milestone.value;
    if (milestone.type === 'flyingStompsRun') return flying >= milestone.value;
    if (milestone.type === 'bothStompsRun') return ground >= milestone.value && flying >= milestone.value;
    if (milestone.type === 'noStompDistance') {
      return mode !== 'easy' && run.distance >= milestone.meters && ground + flying === 0;
    }
    if (milestone.type === 'flyerOnlyStomps') return flying >= milestone.value && ground === 0;
    if (milestone.type === 'coinsRun') return run.coins >= milestone.value;
    if (milestone.type === 'coinHealsRun') return (run.coinHeals || 0) >= milestone.value;
    if (milestone.type === 'nearHealDeath') return Boolean(run.nearHealDeath);
    if (milestone.type === 'lowCoinsRun') return run.distance >= milestone.meters && run.coins <= milestone.maxCoins;
    if (milestone.type === 'noDamageDistance') {
      return mode !== 'extreme' && run.distance >= milestone.meters && (run.damageTaken || 0) === 0;
    }
    if (milestone.type === 'modesRuns') {
      return Object.keys(MODE_RULES).every((key) => stats.modes[key].runs >= milestone.value);
    }
    if (milestone.type === 'modesDistance') {
      return Object.keys(MODE_RULES).every((key) => stats.modes[key].bestDistance >= milestone.meters);
    }
    if (milestone.type === 'modesTop10') {
      return Object.keys(MODE_RULES).every((key) => stats.modes[key].top10);
    }
    if (milestone.type === 'modesGlobalTop10') {
      return Object.keys(MODE_RULES).every((key) => stats.modes[key].globalTop10);
    }
    if (milestone.type === 'globalTop10') {
      return Object.keys(MODE_RULES).some((key) => stats.modes[key].globalTop10);
    }
    if (milestone.type === 'completedRuns') return stats.completedRuns >= milestone.value;
    if (milestone.type === 'totalCoins') return stats.totalCoins >= milestone.value;
    if (milestone.type === 'totalStomps') return stats.totalStomps >= milestone.value;
    if (milestone.type === 'totalDoubleJumps') return stats.totalDoubleJumps >= milestone.value;
    if (milestone.type === 'totalDistance') return stats.totalDistance >= milestone.value;
    if (milestone.type === 'speedHold') return (run.speedHoldTime || 0) >= milestone.seconds;
    if (milestone.type === 'nicknameChanges') {
      const now = Date.now();
      return state.nicknameChanges.filter((timestamp) => now - timestamp < NICKNAME_WINDOW_MS).length >= milestone.value;
    }
    if (milestone.type === 'quickRetry') return Boolean(run.quickRetry);
    if (milestone.type === 'pauseCount') return (run.pauseCount || 0) >= milestone.value;
    if (milestone.type === 'finishHour') {
      if (!run.finishedAt) return false;
      const hour = new Date(run.finishedAt).getHours();
      return hour >= milestone.startHour && hour < milestone.endHour;
    }
    return false;
  }

  function unlockAchievement(id) {
    if (!id || state.achievements[id]) return false;
    const milestone = MILESTONES.find((item) => item.id === id);
    if (!milestone) return false;
    state.achievements[id] = Date.now();
    state.achievementQueue.push(milestone);
    saveAchievements();
    updateAchievementBadge();
    renderProfileBadge();
    if (state.achievementOpen) renderAchievements();
    showNextAchievement();
    scheduleCloudSync();
    void publishAchievementBoard();
    return true;
  }

  function maybeUnlockCompletionist() {
    if (state.achievements.completionist) return false;
    const remaining = MILESTONES.filter((milestone) => milestone.id !== 'completionist');
    if (!remaining.every((milestone) => state.achievements[milestone.id])) return false;
    return unlockAchievement('completionist');
  }

  function checkAchievements(run) {
    if (!run) return;
    let unlocked = false;
    for (const milestone of MILESTONES) {
      if (milestone.type === 'completionist' || state.achievements[milestone.id]) continue;
      if (!achievementReached(milestone, run)) continue;
      if (unlockAchievement(milestone.id)) unlocked = true;
    }
    if (maybeUnlockCompletionist()) unlocked = true;
    return unlocked;
  }

  function spawnConfetti() {
    const colors = ['#ffd23f', '#ef4245', '#2c60c5', '#32b653', '#ff8fb8', '#fff9e9'];
    const amount = state.reduceMotion ? 36 : 70;
    for (let i = 0; i < amount; i++) {
      const slot = acquireFx(state.run);
      slot.kind = 'confetti';
      slot.x = 50 + Math.random() * 860;
      slot.y = -20 - Math.random() * 300;
      slot.vx = (Math.random() - .5) * 90;
      slot.vy = 90 + Math.random() * 170;
      slot.w = 5 + Math.random() * 7;
      slot.h = 8 + Math.random() * 9;
      slot.rotation = Math.random() * TAU;
      slot.vrot = (Math.random() - .5) * 8;
      slot.color = colors[Math.floor(Math.random() * colors.length)];
      slot.wobble = Math.random() * TAU;
      slot.life = 8;
      slot.maxLife = 8;
    }
  }

  function triggerDeath(reason = 'hit') {
    const run = state.run;
    if (!run || run.deathStarted) return;
    run.deathStarted = true;
    run.dead = true;
    run.deathReason = reason === 'pit' ? 'pit' : 'hit';
    state.mode = 'dying';
    run.deathTimer = 0;
    run.player.vy = run.deathReason === 'pit' ? 220 : -620;
    run.player.onGround = false;
    audio.stopMusic();
    audio.sfx('hurt');
    dom.shell.classList.remove('is-playing');
    setHudVisible(false);
  }

  /* ==========================================================
     World update
     ========================================================== */

  function rescueFromPit(run) {
    generateWorldAhead(run, run.player.x + 2600);
    const oldX = run.player.x;
    let target = run.grounds.find((g) => g.x > oldX + 30);
    if (!target) {
      addGround(run, oldX + 600, 460);
      target = run.grounds[run.grounds.length - 1];
    }
    run.player.x = target.x + 78;
    run.player.y = GROUND_Y - PLAYER_H;
    run.player.prevX = run.player.x;
    run.player.prevY = run.player.y;
    run.player.vy = 0;
    run.player.onGround = true;
    run.player.jumps = 0;
    run.cameraX = run.player.x - PLAYER_SCREEN_X;
  }

  function registerCombo(run, count = 1) {
    if (!run) return;
    run.combo = run.comboTimer > 0 ? run.combo + count : count;
    run.maxCombo = Math.max(run.maxCombo || 0, run.combo);
    run.comboTimer = 4.05;
    updateComboBadge();
    if (run.combo >= 2 && run.player) {
      const p = run.player;
      popup(
        run,
        p.x + p.w / 2,
        p.y - 26,
        `x${run.combo} COMBO`,
        '#ffe36e',
        1 + Math.min(.55, (run.combo - 2) * .06)
      );
    }
  }

  function restoreHeart(run) {
    const before = run.hearts;
    if (before >= run.maxHearts) return false;
    run.hearts = Math.min(run.maxHearts, before + 1);
    if (before === 1 && run.hearts === 2) {
      run.secondHeartAt = run.playTime;
    } else if (before === 2) {
      run.secondHeartAt = 0;
    }
    registerCombo(run);
    return true;
  }

  function loseHeart(run, reason = 'hit') {
    if (run.dead) return;
    const rules = run.rules || MODE_RULES.normal;

    if (run.invincible > 0) {
      // 重制版：无敌期掉坑直接回地面，不扣血、不刷新无敌时间；怀旧版保留原 bug
      if (reason === 'pit' && rules.pitRescue) {
        rescueFromPit(run);
        showToast('掉进深坑！<strong>回到安全地面</strong>');
      }
      return;
    }

    const previousHearts = run.hearts;
    run.hearts = Math.max(0, run.hearts - 1);
    run.damageTaken = (run.damageTaken || 0) + 1;
    const perHeart = (rules.coinsPerHeart) || 30;
    if (previousHearts === 1 && rules.heal !== false && (run.healCoins || 0) === perHeart - 1) {
      run.nearHealDeath = true;
    }
    run.healCoins = 0;
    const damageTimes = (run.damageTimes || []).filter((time) => run.playTime - time <= 4);
    damageTimes.push(run.playTime);
    run.damageTimes = damageTimes;
    if (damageTimes.length >= 3) run.gotTripleDamage = true;
    if (previousHearts === 2) {
      if (run.secondHeartAt > 0 && run.playTime - run.secondHeartAt <= 1) {
        run.gotSecondHeartDown = true;
      }
      run.secondHeartAt = 0;
    }
    run.invincible = rules.hurtInvincible || 1.75;
    run.shake = 15;
    run.combo = 0;
    run.comboTimer = 0;
    updateComboBadge();
    updateHearts(true);
    flashScreen('rgba(255,64,64,.32)', true);
    audio.sfx('hurt');
    spawnBurst(run, run.player.x + PLAYER_W / 2, run.player.y + 26, '#ffd23f', 14, 210);
    if (run.hearts <= 0) {
      if (reason === 'pit' && run.wentOffscreen) run.gotOffscreenPit = true;
      checkAchievements(run);
      triggerDeath(reason);
      return true;
    }

    if (reason === 'pit') {
      rescueFromPit(run);
      run.invincible = rules.pitInvincible || 2.1;
      showToast('掉进深坑！<strong>消耗一颗心</strong>，回到安全地面');
      audio.sfx('heart');
    } else {
      showToast('小心！<strong>消耗一颗心</strong>');
    }
    checkAchievements(run);
    return false;
  }

  function hurtByEnemy(run, enemy) {
    if (run.dead || run.invincible > 0) return;
    enemy.dead = true;
    enemy.squash = -.2;
    spawnBurst(run, enemy.x, enemy.y + 20, '#b6784d', 10, 160);
    loseHeart(run, 'enemy');
  }

  function bumpBlock(run, block) {
    if (block.bump > 0) return;
    block.bump = .24;
    block.hits++;
    const rules = run.rules || MODE_RULES.normal;
    if (block.type === 'question' && !block.used) {
      block.used = true;
      registerCombo(run);
      const cx = block.x + block.w / 2;
      const prize = rules.blockPrize;

      if (prize && rules.heartPrize !== false && Math.random() < prize.heartChance && run.hearts < run.maxHearts) {
        // 一等奖：回一颗心
        run.gotHeartPrize = true;
        restoreHeart(run);
        updateHearts(false);
        audio.sfx('heart');
        popup(run, cx, block.y - 20, '+1 ♥', '#ff8fb8');
        spawnBurst(run, cx, block.y - 6, '#ff8fb8', 12, 170);
      } else {
        // 二等奖：500~1500 随机分，再乘以当前 combo 数
        const multiplier = Math.max(1, run.combo || 1);
        let gained;
        if (prize) {
          gained = Math.floor(rand(prize.score[0], prize.score[1] + 1)) * multiplier;
        } else {
          gained = 120 * multiplier;
          run.coins++;
          grantPlayerCoins(1);
        }
        run.scoreFloat += gained;
        if (gained >= (run.maxBlockScore || 0)) {
          run.maxBlockScore = gained;
          run.maxBlockCombo = multiplier;
        }
        const blockCoin = acquireFx(run);
        blockCoin.kind = 'blockCoin';
        blockCoin.x = cx;
        blockCoin.y = block.y - 10;
        blockCoin.vy = -390;
        blockCoin.life = 1.1;
        blockCoin.maxLife = 1.1;
        blockCoin.rotation = 0;
        soundBlockCoin();
        popup(run, cx, block.y - 20, `+${formatNumber(gained)}`, '#ffe476');
        spawnBurst(run, cx, block.y - 6, '#ffd23f', 9, 150);
      }
    } else {
      audio.sfx('block');
      run.shake = Math.max(run.shake, 2);
      spawnBurst(run, block.x + block.w / 2, block.y + 2, '#e2c58b', 5, 80);
    }
  }

  let lastBlockCoinAt = 0;
  function soundBlockCoin() {
    const now = performance.now();
    if (now - lastBlockCoinAt < 35) return;
    lastBlockCoinAt = now;
    audio.sfx('block');
  }

  function popup(run, x, y, text, color = '#fff9e9', scale = 1) {
    const slot = acquireFx(run);
    slot.kind = 'popup';
    slot.x = x;
    slot.y = y;
    slot.text = text;
    slot.color = color;
    slot.scale = scale;
    slot.life = .85;
    slot.maxLife = .85;
  }

  function spawnBurst(run, x, y, color, count = 8, speed = 150) {
    const actualCount = state.reduceMotion ? Math.ceil(count * .55) : count;
    for (let i = 0; i < actualCount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.4;
      const velocity = speed * (.45 + Math.random() * .75);
      const slot = acquireFx(run);
      slot.kind = 'particle';
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(angle) * velocity;
      slot.vy = Math.sin(angle) * velocity;
      slot.gravity = 720;
      slot.drag = .985;
      slot.size = 2 + Math.random() * 4;
      slot.color = color;
      slot.life = .45 + Math.random() * .4;
      slot.maxLife = .85;
      slot.shape = Math.random() < .25 ? 'star' : 'circle';
      slot.rotation = Math.random() * TAU;
      slot.vrot = (Math.random() - .5) * 8;
    }
  }

  function spawnDust(run) {
    const p = run.player;
    const count = state.reduceMotion ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const slot = acquireFx(run);
      slot.kind = 'dust';
      slot.x = p.x + 12 + Math.random() * 12;
      slot.y = p.y + PLAYER_H - 3;
      slot.vx = -55 - Math.random() * 55;
      slot.vy = -30 - Math.random() * 40;
      slot.gravity = -10;
      slot.drag = .96;
      slot.size = 3 + Math.random() * 4;
      slot.color = 'rgba(232,207,154,.72)';
      slot.life = .25 + Math.random() * .2;
      slot.maxLife = .45;
      slot.rotation = 0;
      slot.vrot = 0;
    }
  }

  function spawnSparkle(run, x, y, color = '#ffe24e') {
    const count = state.reduceMotion ? 3 : 6;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + Math.random() * .35;
      const velocity = 55 + Math.random() * 80;
      const slot = acquireFx(run);
      slot.kind = 'sparkle';
      slot.x = x;
      slot.y = y;
      slot.vx = Math.cos(angle) * velocity;
      slot.vy = Math.sin(angle) * velocity;
      slot.gravity = 30;
      slot.drag = .94;
      slot.size = 3.5 + Math.random() * 3;
      slot.color = color;
      slot.life = .3 + Math.random() * .12;
      slot.maxLife = .42;
      slot.shape = 'sparkle';
      slot.rotation = Math.random() * TAU;
      slot.vrot = (Math.random() - .5) * 4;
    }
  }

  function spawnBubbles(run, x, y) {
    const colors = ['#8fdcff', '#ffaad8', '#ffe792', '#9af0d0', '#c4b5ff'];
    const count = state.reduceMotion ? 5 : 10;
    for (let i = 0; i < count; i++) {
      const slot = acquireFx(run);
      slot.kind = 'bubble';
      slot.x = x + (Math.random() - .5) * 28;
      slot.y = y + (Math.random() - .5) * 12;
      slot.vx = (Math.random() - .5) * 135;
      slot.vy = -(58 + Math.random() * 115);
      slot.gravity = -16;
      slot.drag = .984;
      slot.size = 3.2 + Math.random() * 6.4;
      slot.color = colors[i % colors.length];
      slot.life = .52 + Math.random() * .42;
      slot.maxLife = .94;
      slot.shape = 'bubble';
      slot.rotation = Math.random() * TAU;
      slot.vrot = (Math.random() - .5) * 1.4;
      slot.wobble = Math.random() * TAU;
    }
  }

  function spawnStarfall(run, x, y) {
    const palette = ['#ffe27a', '#fff6cb', '#cfb8ff', '#8be8ff'];
    const count = state.reduceMotion ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (.12 + Math.random() * .76);
      const velocity = 210 + Math.random() * 210;
      const slot = acquireFx(run);
      slot.kind = 'comet';
      slot.x = x + (Math.random() - .5) * 12;
      slot.y = y + (Math.random() - .5) * 8;
      slot.vx = Math.cos(angle) * velocity;
      slot.vy = Math.sin(angle) * velocity;
      slot.gravity = 300;
      slot.drag = .986;
      slot.size = 2.1 + Math.random() * 2;
      slot.color = palette[i % palette.length];
      slot.life = .48 + Math.random() * .32;
      slot.maxLife = .8;
      slot.shape = 'comet';
      slot.rotation = Math.atan2(slot.vy, slot.vx);
    }
    spawnBurst(run, x, y, '#ffe58a', state.reduceMotion ? 6 : 12, 205);
    spawnSparkle(run, x, y, '#d5c4ff');
  }

  function spawnConfettiBurst(run, x, y) {
    const colors = ['#ff6b7d', '#ffb83f', '#ffd84d', '#57d6a0', '#55c5f0', '#a98bff', '#ff8ecb'];
    const count = state.reduceMotion ? 12 : 26;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.55;
      const velocity = 150 + Math.random() * 260;
      const slot = acquireFx(run);
      slot.kind = 'particle';
      slot.shape = 'confetti';
      slot.x = x + (Math.random() - .5) * 8;
      slot.y = y + (Math.random() - .5) * 6;
      slot.vx = Math.cos(angle) * velocity;
      slot.vy = Math.sin(angle) * velocity;
      slot.gravity = 610;
      slot.drag = .972;
      slot.w = 3.4 + Math.random() * 4.6;
      slot.h = 2 + Math.random() * 2.4;
      slot.size = slot.w;
      slot.color = colors[i % colors.length];
      slot.life = .52 + Math.random() * .4;
      slot.maxLife = .92;
      slot.rotation = Math.random() * TAU;
      slot.vrot = (Math.random() - .5) * 22;
    }
  }

  function drawCompanions(run) {
    if (!run || run.dead) return;
    const kind = state.playerData.equipped.companion;
    if (kind === 'companion_none' || !kind) return;
    const p = run.player;
    const sx = p.x - run.cameraX + p.w / 2;
    const t = run.time;
    const calm = state.reduceMotion ? .3 : 1;
    ctx.save();
    if (kind === 'comp_lumi') {
      for (let k = 2; k >= 1; k--) {
        const a = t * 2.35 - k * .24;
        const px = sx + Math.cos(a) * 35;
        const py = p.y + p.h * .44 + Math.sin(a) * 17 - 6;
        ctx.globalAlpha = .18 / k;
        ctx.fillStyle = '#ffe374';
        ctx.beginPath();
        ctx.arc(px, py, 4.5 - k * .8, 0, TAU);
        ctx.fill();
      }
      const angle = t * 2.35;
      const x = sx + Math.cos(angle) * 35;
      const y = p.y + p.h * .44 + Math.sin(angle) * 17 - 6;
      const pulse = .78 + Math.sin(t * 5.2) * .22 * calm;
      ctx.globalAlpha = 1;
      ctx.translate(x, y);
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 21);
      glow.addColorStop(0, `rgba(255,246,164,${.72 * pulse})`);
      glow.addColorStop(.42, `rgba(255,221,93,${.32 * pulse})`);
      glow.addColorStop(1, 'rgba(255,221,93,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, TAU);
      ctx.fill();
      ctx.rotate(Math.sin(t * 2.8) * .23 * calm + .08);
      const body = ctx.createLinearGradient(-7, -9, 6, 9);
      body.addColorStop(0, '#fffbd0');
      body.addColorStop(.45, '#ffe461');
      body.addColorStop(1, '#ffad32');
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? 11 : 5.1;
        const theta = -Math.PI / 2 + i * Math.PI / 5;
        const px = Math.cos(theta) * radius;
        const py = Math.sin(theta) * radius;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = body;
      ctx.fill();
      ctx.strokeStyle = '#8d5716';
      ctx.lineWidth = 1.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.fillStyle = '#23304b';
      ctx.beginPath();
      ctx.arc(-2.8, -.7, 1.05, 0, TAU);
      ctx.arc(2.8, -.7, 1.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,126,121,.58)';
      ctx.beginPath();
      ctx.arc(-4.6, 1.5, 1.15, 0, TAU);
      ctx.arc(4.6, 1.5, 1.15, 0, TAU);
      ctx.fill();
    } else if (kind === 'comp_mochi') {
      const hop = Math.abs(Math.sin(t * 4.25)) * 9 * calm;
      const x = sx - 43 + Math.sin(t * 1.65) * 5 * calm;
      const y = p.y + p.h + 3 - hop;
      ctx.globalAlpha = .2;
      ctx.fillStyle = '#183f57';
      ctx.beginPath();
      ctx.ellipse(x, y - 1, 16 - hop * .35, 3.3, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.translate(x, y);
      const fluff = ctx.createLinearGradient(0, -36, 0, 1);
      fluff.addColorStop(0, '#fffef8');
      fluff.addColorStop(.55, '#f9f5ff');
      fluff.addColorStop(1, '#dcecff');
      ctx.fillStyle = fluff;
      ctx.strokeStyle = '#526b8d';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      const earSway = Math.sin(t * 3.1) * .1 * calm;
      for (const [side, rot, len] of [[-1, -.38 + earSway, 12], [1, .2 + earSway * .6, 12.5]]) {
        ctx.save();
        ctx.translate(4 + side * 5.2, -22);
        ctx.rotate(rot + side * .16);
        ctx.beginPath();
        ctx.ellipse(0, -len * .52, 3.7, len, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffb7d1';
        ctx.beginPath();
        ctx.ellipse(0, -len * .55, 1.6, len * .64, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = fluff;
        ctx.restore();
      }
      for (const [fx, fy, fr] of [[-15, -9, 6.3], [-12, -15, 6], [-17, -4, 5]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(0, -11, 14.2, 12, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(5.5, -21, 11.4, 10.4, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffef9';
      ctx.beginPath();
      ctx.ellipse(0, -10, 12.5, 9.2, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,151,182,.55)';
      ctx.beginPath();
      ctx.ellipse(-3.1, -16.5, 2.5, 1.5, 0, 0, TAU);
      ctx.ellipse(14.5, -17.5, 2.4, 1.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#31415c';
      ctx.beginPath();
      ctx.arc(.4, -21.3, 1.25, 0, TAU);
      ctx.arc(10.4, -21.7, 1.25, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff9dbb';
      ctx.beginPath();
      ctx.ellipse(5.5, -18.1, 1.45, 1.05, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function spawnTrail(run) {
    if (state.reduceMotion) return;
    if (countActiveFx(run, 'trail') >= FX_TRAIL_LIMIT) return;
    const p = run.player;
    const slot = acquireFx(run);
    slot.kind = 'trail';
    slot.x = p.x + p.w / 2;
    slot.y = p.y + p.h + 2;
    slot.mode = run.dead ? 'dying' : p.onGround ? 'run' : (p.vy < 0 ? 'jump' : 'fall');
    slot.runPhase = run.runPhase;
    slot.grounded = p.onGround;
    slot.vy = p.vy;
    slot.life = .16;
    slot.maxLife = .16;
    slot.alpha = .13;
    slot.squashX = p.squashX || 1;
    slot.squashY = p.squashY || 1;
  }

  function spawnSpeedLine(run) {
    if (state.reduceMotion) return;
    if (countActiveFx(run, 'speedLine') >= FX_SPEED_LINE_LIMIT) return;
    const slot = acquireFx(run);
    slot.kind = 'speedLine';
    slot.x = DESIGN_W + 20 + Math.random() * 80;
    slot.y = Math.random() < .5
      ? 40 + Math.random() * 100
      : DESIGN_H - 140 + Math.random() * 80;
    slot.vx = -(run.speed * 1.8 + 520);
    slot.length = 26 + Math.random() * 48;
    slot.life = .22;
    slot.maxLife = .22;
    slot.alpha = .34 + Math.random() * .16;
  }

  function collectCoin(run, coin) {
    coin.collected = true;
    run.coins++;
    grantPlayerCoins(1);
    run.scoreFloat += 100;
    audio.sfx('coin');
    const coinFx = state.playerData.equipped.coinFx;
    if (coinFx === 'coin_star') {
      spawnSparkle(run, coin.x, coin.y, '#ffe58a');
      spawnBurst(run, coin.x, coin.y, '#ffe58a', 6, 145);
      spawnBurst(run, coin.x, coin.y, '#d6c6ff', 4, 105);
    } else if (coinFx === 'coin_heart') {
      spawnSparkle(run, coin.x, coin.y, '#ffc0dc');
      spawnBurst(run, coin.x, coin.y, '#ff9bc4', 6, 125);
      spawnBurst(run, coin.x, coin.y, '#fff0f6', 3, 90);
    } else if (coinFx === 'coin_diamond') {
      spawnSparkle(run, coin.x, coin.y, '#c5f4ff');
      spawnBurst(run, coin.x, coin.y, '#7fdcff', 7, 150);
    } else if (coinFx === 'coin_donut') {
      spawnSparkle(run, coin.x, coin.y, '#ffe0ee');
      spawnBurst(run, coin.x, coin.y, '#ff97c6', 6, 125);
    } else {
      spawnSparkle(run, coin.x, coin.y);
      spawnBurst(run, coin.x, coin.y, '#ffe24e', 4, 110);
    }
    const perHeart = (run.rules && run.rules.coinsPerHeart) || 30;
    const canHeal = !run.rules || run.rules.heal !== false;
    if (canHeal && !run.dead && run.hearts < run.maxHearts) {
      run.healCoins = (run.healCoins || 0) + 1;
      if (run.healCoins >= perHeart) {
        run.healCoins = 0;
        run.coinHeals = (run.coinHeals || 0) + 1;
        restoreHeart(run);
        updateHearts(false);
        showToast(`收集 ${perHeart} 枚金币，<strong>恢复一颗心！</strong>`);
        audio.sfx('heart');
        checkAchievements(run);
      }
    }
  }

  function processJumpInput(run) {
    if (state.shopOpen) return;
    const p = run.player;
    const jumpScale = Math.sqrt((run.rules && run.rules.jumpHeightScale) || 1);

    if (p.jumpPending) {
      if (p.jumpAnticipation > 0) return;
      p.jumpPending = false;
      if (!(p.onGround || p.coyote > 0)) return;
      p.vy = JUMP_V * jumpScale;
      p.onGround = false;
      p.coyote = 0;
      p.jumps = 1;
      p.airTime = 0;
      p.doubleJumped = false;
      p.jumpBuffer = 0;
      p.jumpHeld = true;
      run.jumpCount = (run.jumpCount || 0) + 1;
      run.airDoubleJumps = 0;
      audio.sfx('jump');
      spawnBurst(run, p.x + PLAYER_W / 2, p.y + PLAYER_H, 'rgba(245,226,177,.8)', 6, 90);
      checkAchievements(run);
      return;
    }

    if (p.jumpBuffer <= 0) return;
    const canGroundJump = p.onGround || p.coyote > 0;
    if (canGroundJump) {
      p.jumpPending = true;
      p.jumpAnticipation = JUMP_ANTICIPATION;
      p.jumpBuffer = 0;
      p.jumpHeld = true;
      return;
    }
    if (p.jumps < 2) {
      p.vy = DOUBLE_JUMP_V * jumpScale;
      p.jumps = 2;
      p.doubleJumped = true;
      p.airTime = 0;
      p.jumpBuffer = 0;
      p.jumpHeld = true;
      audio.sfx('double');
      spawnBurst(run, p.x + PLAYER_W / 2, p.y + PLAYER_H + 4, '#fff0b8', 10, 120);
      p.doubleJumpedAt = run.time;
      run.doubleJumps = (run.doubleJumps || 0) + 1;
      run.airDoubleJumps = (run.airDoubleJumps || 0) + 1;
      checkAchievements(run);
    }
  }

  function updatePlaying(dt) {
    const run = state.run;
    if (!run) return;
    const p = run.player;

    run.time += dt;
    run.playTime += dt;
    run.goTimer = Math.max(0, run.goTimer - dt);
    run.invincible = Math.max(0, run.invincible - dt);
    run.shake = Math.max(0, run.shake - dt * 70);
    run.comboTimer = Math.max(0, run.comboTimer - dt);
    if (run.comboTimer <= 0 && run.combo > 0) {
      run.combo = 0;
      updateComboBadge();
    }

    run.speed = Math.min(run.rules.maxSpeed, 330 + (p.x - run.startX) * .012 + run.time * 1.2);
    const speedRatio = run.speed / run.rules.maxSpeed;
    const trailThreshold = (run.rules.key === 'hard' || run.rules.key === 'extreme') ? .72 : .8;
    run.trailTimer = Math.max(0, (run.trailTimer || 0) - dt);
    run.speedLineTimer = Math.max(0, (run.speedLineTimer || 0) - dt);
    if (!run.dead && speedRatio >= trailThreshold && run.trailTimer <= 0) {
      spawnTrail(run);
      run.trailTimer = .04;
    }
    if (!run.dead && speedRatio >= .86 && run.speedLineTimer <= 0) {
      spawnSpeedLine(run);
      run.speedLineTimer = .08;
    }
    const atSpeedCap = (run.rules.key === 'hard' || run.rules.key === 'extreme')
      && run.speed >= run.rules.maxSpeed - .5;
    run.speedHoldTime = atSpeedCap ? (run.speedHoldTime || 0) + dt : 0;
    run.runDistance += run.speed * dt;
    run.distance = Math.floor(run.runDistance / 20);
    checkAchievements(run);
    run.scoreFloat += run.speed * dt;
    run.runPhase += dt * (7.8 + run.speed / 90);

    p.prevX = p.x;
    p.prevY = p.y;
    p.x += run.speed * dt;

    p.airTime += dt;
    p.coyote = Math.max(0, p.coyote - dt);
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    p.jumpAnticipation = Math.max(0, p.jumpAnticipation - dt);
    p.landTimer = Math.max(0, p.landTimer - dt);

    const gravity = p.jumpHeld && p.vy < 0 ? HOLD_GRAVITY : GRAVITY;
    const wasGrounded = p.onGround;
    p.vy = Math.min(MAX_FALL, p.vy + gravity * dt);
    p.y += p.vy * dt;
    p.onGround = false;

    // landing surfaces: ground, pipes, blocks
    let landingTop = null;
    const prevBottom = p.prevY + p.h;
    const nextBottom = p.y + p.h;
    const overlappingX = (x, w) => p.x + p.w > x + 2 && p.x < x + w - 2;

    if (p.vy >= 0) {
      for (const ground of run.grounds) {
        if (!overlappingX(ground.x, ground.w)) continue;
        if (prevBottom <= ground.top + 1 && nextBottom >= ground.top) {
          if (landingTop === null || ground.top < landingTop) landingTop = ground.top;
        }
      }
      for (const pipe of run.pipes) {
        if (!overlappingX(pipe.x, pipe.w)) continue;
        if (prevBottom <= pipe.y + 1 && nextBottom >= pipe.y) {
          if (landingTop === null || pipe.y < landingTop) landingTop = pipe.y;
        }
      }
      for (const block of run.blocks) {
        if (!overlappingX(block.x, block.w)) continue;
        if (prevBottom <= block.y + 1 && nextBottom >= block.y) {
          if (landingTop === null || block.y < landingTop) landingTop = block.y;
        }
      }
      if (landingTop !== null) {
        const landingSpeed = p.vy;
        const holdJump = p.jumpPending;
        if (landingSpeed > 900) {
          spawnBurst(run, p.x + p.w / 2, landingTop, 'rgba(244,226,178,.8)', 6, 80);
          run.shake = Math.max(run.shake, 5);
        }
        p.y = landingTop - p.h;
        p.vy = 0;
        p.onGround = true;
        p.jumps = 0;
        p.coyote = .09;
        p.doubleJumped = false;
        if (!holdJump) {
          p.jumpPending = false;
          p.jumpAnticipation = 0;
          // A new landing starts the squash; standing still on a surface must not re-trigger it every frame.
          if (!wasGrounded) {
            p.landTimer = .1;
            p.landStrength = clamp(landingSpeed / 900, .35, 1);
          }
        }
      }
    }

    // head bonks on floating blocks
    if (p.vy < 0) {
      for (const block of run.blocks) {
        if (!overlappingX(block.x, block.w)) continue;
        const prevTop = p.prevY;
        const nextTop = p.y;
        if (prevTop >= block.y + block.h - 2 && nextTop <= block.y + block.h) {
          p.y = block.y + block.h;
          p.vy = 0;
          bumpBlock(run, block);
          run.shake = Math.max(run.shake, 2);
          break;
        }
      }
    }

    // 空中砖块侧面碰撞：重心在砖块上半部分 → 上方，否则 → 下方
    for (const block of run.blocks) {
      const overlapX = p.x + p.w > block.x + 1 && p.x < block.x + block.w - 1;
      const overlapY = p.y + p.h > block.y + 1 && p.y < block.y + block.h - 1;
      if (!overlapX || !overlapY) continue;

      const playerCenterY = p.y + p.h / 2;
      const blockCenterY = block.y + block.h / 2;
      if (playerCenterY < blockCenterY) {
        p.y = block.y - p.h;
        p.vy = 0;
        p.onGround = true;
        p.jumps = 0;
        p.doubleJumped = false;
        p.coyote = .09;
      } else {
        p.y = block.y + block.h;
        if (p.vy < 0) {
          p.vy = 0;
          bumpBlock(run, block);
          run.shake = Math.max(run.shake, 2);
        }
      }
      break;
    }

    // side collisions with pipes
    if (!run.invincible) {
      for (const pipe of run.pipes) {
        const overlap = p.x + p.w > pipe.x && p.x < pipe.x + pipe.w &&
          p.y + p.h > pipe.y + 5 && p.y < pipe.y + pipe.h;
        if (!overlap) continue;
        // land on top if feet are at or above pipe top; otherwise take the hit
        p.y = pipe.y - p.h;
        p.vy = -420;
        p.onGround = true;
        p.jumps = 0;
        loseHeart(run, 'pipe');
        spawnBurst(run, p.x + p.w, pipe.y + 14, '#8ce48a', 10, 130);
        break;
      }
    }

    // coyote and jump input
    if (p.onGround) {
      p.coyote = .09;
      p.jumps = 0;
      p.airTime = 0;
      run.airDoubleJumps = 0;
      run.airStompChain = 0;
    }
    processJumpInput(run);
    if (!p.onGround) run.airTime = (run.airTime || 0) + dt;

    // variable jump height
    if (!p.jumpHeld && p.vy < -290) {
      p.vy = Math.max(p.vy, -290);
    }

    // body fully above the visible screen
    if (!run.dead && p.y + p.h < 0) {
      if (!run.wentOffscreen) {
        run.wentOffscreen = true;
        checkAchievements(run);
      }
    }

    // gap / rescue
    if (p.y > DESIGN_H + 90) {
      if (!run.dead) {
        const gameOver = loseHeart(run, 'pit');
        if (gameOver) return;
      }
    }

    // progress generation and cleanup
    generateWorldAhead(run, p.x + 1800);
    run.cameraX = p.x - PLAYER_SCREEN_X;
    cleanupWorld(run);

    // enemies
    const canStompByVelocity = p.vy >= STOMP_MIN_VY;
    let stompedThisFrame = false;
    let stompCount = 0;
    for (const enemy of run.enemies) {
      if (enemy.dead) {
        enemy.squash += dt;
        continue;
      }
      if (enemy.flying) {
        enemy.x += enemy.vx * dt;
        enemy.phase += dt * 2.4;
        enemy.y = enemy.baseY + Math.sin(enemy.phase) * enemy.amp;
      } else {
        const dir = Math.sign(enemy.vx) || 1;
        const nextX = enemy.x + enemy.vx * dt;
        const probeX = nextX + dir * (enemy.w / 2 + 8);
        if (!groundAt(run, probeX) || enemyHitsObstacle(run, enemy, nextX)) {
          enemy.vx *= -1;
        } else {
          enemy.x = nextX;
        }
      }
      enemy.walkPhase += dt * 7;
      const overlap = p.x + p.w > enemy.x - enemy.w / 2 &&
        p.x < enemy.x + enemy.w / 2 &&
        p.y + p.h > enemy.y + 5 &&
        p.y < enemy.y + enemy.h;
      if (!overlap) continue;
      const stomped = canStompByVelocity && (stompedThisFrame || p.prevY + p.h <= enemy.y + 17);
      if (stomped) {
        stompedThisFrame = true;
        stompCount += 1;
        enemy.dead = true;
        enemy.squash = 0;
        p.vy = -520;
        p.onGround = false;
        p.jumps = 1;
        p.doubleJumped = false;
        registerCombo(run);
        run.maxStompCombo = Math.max(run.maxStompCombo || 0, run.combo);
        const rules = run.rules || MODE_RULES.normal;
        const stompBase = enemy.flying ? 5000 : (rules.stompBase || 1000);
        const points = rules.comboMultiply
          ? stompBase * Math.max(1, run.combo)
          : 160 + 90 * Math.max(1, run.combo);
        run.scoreFloat += points;
        run.maxStompScore = Math.max(run.maxStompScore || 0, points);
        if (enemy.flying) run.flyingStomps = (run.flyingStomps || 0) + 1;
        else run.groundStomps = (run.groundStomps || 0) + 1;
        run.airStompChain = (run.airStompChain || 0) + 1;
        updateComboBadge();
        audio.sfx('stomp');
        const stompFx = state.playerData.equipped.stompFx;
        if (stompFx === 'fx_bubble') {
          spawnBubbles(run, enemy.x, enemy.y + 8);
          spawnSparkle(run, enemy.x, enemy.y + 16, '#d9f5ff');
        } else if (stompFx === 'fx_starfall') {
          spawnStarfall(run, enemy.x, enemy.y + 12);
        } else if (stompFx === 'fx_confetti') {
          spawnConfettiBurst(run, enemy.x, enemy.y + 14);
          spawnSparkle(run, enemy.x, enemy.y + 16, '#fff0a6');
        } else {
          const fxColor = stompFx === 'fx_sakura'
            ? '#ff9ec7'
            : stompFx === 'fx_jelly'
              ? '#8ef0bb'
              : stompFx === 'fx_pixel'
                ? '#b59cff'
                : (enemy.flying ? '#9fd8ff' : '#c77a45');
          spawnBurst(run, enemy.x, enemy.y + 17, fxColor, stompFx === 'fx_sakura' || stompFx === 'fx_jelly' ? 18 : 14, 210);
          if (stompFx === 'fx_sakura') spawnBurst(run, enemy.x, enemy.y + 15, '#ffe1ee', 6, 130);
          if (stompFx === 'fx_jelly') spawnBurst(run, enemy.x, enemy.y + 17, '#d6ffe9', 6, 150);
          if (stompFx === 'fx_pixel') spawnBurst(run, enemy.x, enemy.y + 14, '#7de7ff', 5, 120);
          spawnSparkle(run, enemy.x, enemy.y + 16, stompFx === 'fx_sakura' ? '#ffd8ea' : '#ffe9a8');
        }
        popup(run, enemy.x, enemy.y - 10, `+${formatNumber(points)}`, '#fff3a8');
        run.shake = Math.max(run.shake, 5);
        run.hitStopUntil = performance.now() + STOMP_HIT_STOP_MS;
      } else if (run.invincible <= 0) {
        hurtByEnemy(run, enemy);
        p.vy = -380;
        p.onGround = false;
        p.y = Math.min(p.y, enemy.y - p.h + 4);
      }
    }

    if (stompCount >= 2) {
      run.gotDoubleStomp = true;
    }
    if (stompCount > 0) {
      checkAchievements(run);
    }

    // spikes
    if (!run.invincible) {
      for (const spike of run.spikes) {
        const overlap = p.x + p.w > spike.x + 3 &&
          p.x < spike.x + spike.w - 3 &&
          p.y + p.h > spike.y + 4 &&
          p.y < spike.y + spike.h;
        if (!overlap) continue;
        p.vy = -380;
        p.onGround = false;
        loseHeart(run, 'spike');
        spawnBurst(run, spike.x + spike.w / 2, spike.y + 4, '#d9e6ef', 10, 150);
        break;
      }
    }

    // coins
    for (const coin of run.coinsArr) {
      if (coin.collected) continue;
      const dx = (p.x + p.w / 2) - coin.x;
      const dy = (p.y + p.h * .55) - coin.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 50 || coin.magnet) {
        coin.magnet = true;
        if (dist > .5) {
          const pull = Math.min(dist, 420 * dt);
          coin.x += (dx / dist) * pull;
          coin.y += (dy / dist) * pull;
        }
      }
      if (Math.abs(coin.x - (p.x + p.w / 2)) > 82) continue;
      const closestX = clamp(coin.x, p.x, p.x + p.w);
      const closestY = clamp(coin.y, p.y, p.y + p.h);
      if (Math.hypot(coin.x - closestX, coin.y - closestY) < coin.r + 4) {
        collectCoin(run, coin);
      }
    }

    for (const block of run.blocks) block.bump = Math.max(0, block.bump - dt);

    // dust trail
    run.dustTimer -= dt;
    if (run.dustTimer <= 0 && p.onGround) {
      run.dustTimer = .13;
      spawnDust(run);
    }

    updateParticles(run, dt);
    updateHud(false);
    if (run.deathStarted) return;
    cleanupEnemies(run);
    cleanupCoins(run);
  }

  function cleanupWorld(run) {
    const minX = run.cameraX - 700;
    run.pipes = run.pipes.filter((pipe) => pipe.x + pipe.w > minX);
    run.blocks = run.blocks.filter((block) => block.x + block.w > minX);
    run.spikes = run.spikes.filter((spike) => spike.x + spike.w > minX);
    run.enemies = run.enemies.filter((enemy) => enemy.x > minX - 200);
    run.coinsArr = run.coinsArr.filter((coin) => !coin.collected && coin.x > minX - 100);
    // Keep grounds used for rescue until they are well behind.
    run.grounds = run.grounds.filter((ground) => ground.x + ground.w > minX);
    while (run.grounds.length > 28) run.grounds.shift();
  }

  function cleanupEnemies(run) {
    for (const enemy of run.enemies) {
      if (enemy.dead && enemy.squash > .45) enemy.remove = true;
      if (enemy.x < run.cameraX - 400) enemy.remove = true;
    }
    run.enemies = run.enemies.filter((enemy) => !enemy.remove);
  }

  function cleanupCoins(run) {
    if (run.coinsArr.length > 240) {
      run.coinsArr = run.coinsArr.filter((coin) => !coin.collected);
    }
  }

  function updateEffects(run, dt) {
    for (const slot of run.fx) {
      if (!slot.active) continue;
      if (['particle', 'dust', 'sparkle', 'bubble', 'comet'].includes(slot.kind)) {
        slot.vy += slot.gravity * dt;
        slot.vx *= Math.pow(slot.drag, dt * 60);
        slot.x += slot.vx * dt;
        slot.y += slot.vy * dt;
        slot.rotation += slot.vrot * dt;
      } else if (slot.kind === 'popup') {
        slot.y -= 38 * dt;
      } else if (slot.kind === 'speedLine') {
        slot.x += slot.vx * dt;
      } else if (slot.kind === 'blockCoin') {
        slot.y += slot.vy * dt;
        slot.vy += 1250 * dt;
        slot.rotation += dt * 9;
      } else if (slot.kind === 'confetti') {
        slot.vy += 45 * dt;
        slot.wobble += dt * 2;
        slot.x += slot.vx * dt + Math.sin(slot.wobble) * 18 * dt;
        slot.y += slot.vy * dt;
        slot.rotation += slot.vrot * dt;
      }
      slot.life -= dt;
      if (slot.life <= 0) slot.active = false;
    }
  }

  function updateParticles(run, dt) {
    updateEffects(run, dt);
  }

  function updateDying(dt) {
    const run = state.run;
    if (!run) return;
    run.time += dt;
    run.deathTimer += dt;
    run.shake = Math.max(0, run.shake - dt * 70);
    if (run.deathReason !== 'pit') run.player.x += 24 * dt;
    run.player.vy = Math.min(MAX_FALL, run.player.vy + 1860 * dt);
    run.player.y += run.player.vy * dt;
    run.player.spin = (run.player.spin || 0) + dt * 3.6;
    updateParticles(run, dt);
    if (run.deathTimer > 1.25 && !run.overShown) {
      run.overShown = true;
      finishGameOver();
    }
  }

  function updateAmbient(dt) {
    if (state.mode === 'menu') {
      state.menuTime += dt;
      state.menuCamera += dt * 22;
    } else if (state.mode === 'gameover' && state.run) {
      state.run.time += dt;
      updateParticles(state.run, dt);
    }
  }

  /* ==========================================================
     Rendering — world
     ========================================================== */

  function drawGrounds(run) {
    for (const ground of run.grounds) {
      const sx = ground.x - run.cameraX;
      if (sx > DESIGN_W + 30 || sx + ground.w < -30) continue;
      const top = ground.top;
      const visibleLeft = Math.max(sx, -10);
      const visibleRight = Math.min(sx + ground.w, DESIGN_W + 10);
      const width = visibleRight - visibleLeft;
      if (width <= 0) continue;

      // dirt body
      ctx.save();
      ctx.beginPath();
      ctx.rect(visibleLeft, top + 10, width, DESIGN_H - top);
      ctx.clip();
      const dirt = ctx.createLinearGradient(0, top, 0, DESIGN_H);
      dirt.addColorStop(0, '#dca264');
      dirt.addColorStop(.48, '#c8864d');
      dirt.addColorStop(1, '#a8693d');
      ctx.fillStyle = dirt;
      ctx.fillRect(visibleLeft, top + 10, width, DESIGN_H - top);

      // soil bands
      ctx.strokeStyle = 'rgba(124,74,38,.18)';
      ctx.lineWidth = 1;
      for (let yy = top + 38; yy < DESIGN_H; yy += 30) {
        ctx.beginPath();
        const shift = mod(Math.floor(ground.x / 37) * 11, 30);
        for (let xx = visibleLeft - 20; xx < visibleRight + 30; xx += 46) {
          ctx.moveTo(xx + shift, yy + 6);
          ctx.lineTo(xx + 18 + shift, yy + 2);
        }
        ctx.stroke();
      }
      // pebbles
      const first = Math.floor(Math.max(ground.x, run.cameraX - 30) / 34) * 34;
      for (let wx = first; wx < ground.x + ground.w; wx += 34) {
        if (wx < run.cameraX - 40) continue;
        const n = Math.abs(Math.sin(wx * 12.9898) * 43758.5453);
        const px = wx - run.cameraX + 9;
        const py = top + 51 + (n % 1) * 66;
        if (py < DESIGN_H - 9 && n % 3 > .38) {
          ctx.fillStyle = n % 2 > 1 ? 'rgba(245,213,149,.24)' : 'rgba(103,60,32,.16)';
          ctx.beginPath();
          ctx.ellipse(px, py, 2.4 + (n % 1) * 2, 1.5 + (n % 1), .2, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();

      // grass base
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(visibleLeft, top - 1, width, 17);
      ctx.fillStyle = '#78d95b';
      ctx.fillRect(visibleLeft, top - 1, width, 8);
      ctx.fillStyle = '#a1ea73';
      ctx.fillRect(visibleLeft, top - 1, width, 3);
      ctx.strokeStyle = '#2c6d34';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(visibleLeft, top + 15);
      ctx.lineTo(visibleRight, top + 15);
      ctx.stroke();

      // grass fringe
      ctx.fillStyle = '#4cab42';
      ctx.beginPath();
      for (let xx = visibleLeft - 6; xx < visibleRight + 10; xx += 24) {
        const phase = mod(Math.floor(xx / 24) * 7, 4);
        ctx.ellipse(xx + 7, top + 18, 12, 5 + phase, 0, 0, Math.PI);
      }
      ctx.fill();

      // edge shading for pits
      if (sx > -8) {
        ctx.fillStyle = 'rgba(92,50,28,.32)';
        ctx.fillRect(sx, top + 16, 5, DESIGN_H - top);
        ctx.fillStyle = '#6fcf59';
        ctx.beginPath();
        ctx.ellipse(sx + 2, top + 1, 10, 4, 0, 0, Math.PI);
        ctx.fill();
      }
      if (sx + ground.w < DESIGN_W + 8) {
        ctx.fillStyle = 'rgba(92,50,28,.32)';
        ctx.fillRect(sx + ground.w - 5, top + 16, 5, DESIGN_H - top);
        ctx.fillStyle = '#6fcf59';
        ctx.beginPath();
        ctx.ellipse(sx + ground.w - 2, top + 1, 10, 4, 0, 0, Math.PI);
        ctx.fill();
      }

      // small grass tufts and flowers
      const firstTuft = Math.ceil((run.cameraX - ground.x) / 75) * 75;
      for (let local = firstTuft; local < ground.w; local += 75) {
        const wx = ground.x + local;
        if (wx < run.cameraX - 20 || wx > run.cameraX + DESIGN_W + 20) continue;
        const n = Math.abs(Math.sin(wx * 3.17) * 12543.7) % 1;
        if (n < .66) {
          const px = wx - run.cameraX;
          ctx.strokeStyle = '#2f8241';
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, top - 1);
          ctx.quadraticCurveTo(px - 3, top - 9, px - 5, top - 10);
          ctx.moveTo(px + 4, top - 1);
          ctx.quadraticCurveTo(px + 6, top - 8, px + 9, top - 8);
          ctx.stroke();
          if (n > .46) {
            ctx.fillStyle = '#ffd95a';
            ctx.beginPath();
            ctx.arc(px + 9, top - 9, 2.1, 0, TAU);
            ctx.fill();
          }
        }
      }
    }
  }

  function drawPipes(run) {
    for (const pipe of run.pipes) {
      const sx = pipe.x - run.cameraX;
      if (sx > DESIGN_W + 100 || sx + pipe.w < -100) continue;
      const top = pipe.y;
      const bodyX = sx + 3;
      const bodyW = pipe.w - 6;

      // shadow
      ctx.fillStyle = 'rgba(33,88,46,.18)';
      ctx.beginPath();
      ctx.ellipse(sx + pipe.w / 2 + 8, GROUND_Y + 8, pipe.w * .72, 9, 0, 0, TAU);
      ctx.fill();

      // stem/body
      const bodyGrad = ctx.createLinearGradient(sx, 0, sx + pipe.w, 0);
      bodyGrad.addColorStop(0, '#2a9d3d');
      bodyGrad.addColorStop(.22, '#67d85b');
      bodyGrad.addColorStop(.48, '#32b64a');
      bodyGrad.addColorStop(1, '#14732f');
      ctx.fillStyle = bodyGrad;
      roundedRectPath(ctx, bodyX, top + 15, bodyW, pipe.h - 15, 3);
      ctx.fill();
      ctx.strokeStyle = '#155c2b';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // cap
      const capX = sx - 7;
      const capW = pipe.w + 14;
      ctx.beginPath();
      ctx.moveTo(capX + 9, top);
      ctx.lineTo(capX + capW - 9, top);
      ctx.quadraticCurveTo(capX + capW, top, capX + capW - 4, top + 8);
      ctx.lineTo(capX + capW - 6, top + 22);
      ctx.quadraticCurveTo(capX + capW - 10, top + 27, capX + capW - 17, top + 27);
      ctx.lineTo(capX + 17, top + 27);
      ctx.quadraticCurveTo(capX + 7, top + 27, capX + 5, top + 21);
      ctx.lineTo(capX + 2, top + 8);
      ctx.quadraticCurveTo(capX, top, capX + 9, top);
      ctx.closePath();
      const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
      capGrad.addColorStop(0, '#3fb84b');
      capGrad.addColorStop(.2, '#8aea6b');
      capGrad.addColorStop(.55, '#39bd4e');
      capGrad.addColorStop(.9, '#1f8736');
      capGrad.addColorStop(1, '#0d6327');
      ctx.fillStyle = capGrad;
      ctx.fill();
      ctx.strokeStyle = '#155c2b';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // highlight
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 18, top + 10, 6, 4, -.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.fillRect(sx + 13, top + 36, 5, Math.max(0, pipe.h - 52));
      ctx.fillStyle = 'rgba(10,88,33,.16)';
      ctx.fillRect(sx + pipe.w - 18, top + 32, 8, Math.max(0, pipe.h - 43));
    }
  }

  function drawBlock(block, run) {
    const sx = block.x - run.cameraX;
    if (sx > DESIGN_W + 60 || sx + block.w < -60) return;
    const bumpOffset = block.bump > 0 ? -Math.sin((block.bump / .24) * Math.PI) * 6 : 0;
    const x = sx;
    const y = block.y + bumpOffset;
    const w = block.w;
    const h = block.h;

    ctx.save();
    if (block.type === 'question' && !block.used) {
      const gold = ctx.createLinearGradient(x, y, x, y + h);
      gold.addColorStop(0, '#ffe67a');
      gold.addColorStop(.5, '#ffc73f');
      gold.addColorStop(1, '#ea9a1f');
      roundedRectPath(ctx, x, y, w, h, 5);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#6f441a';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      roundedRectPath(ctx, x + 4, y + 4, w - 8, 5, 2);
      ctx.fill();
      // rivets
      ctx.fillStyle = '#9b651c';
      for (const [dx, dy] of [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 1.3, 0, TAU);
        ctx.fill();
      }
      // question mark
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2 + 1);
      ctx.scale(Math.sin(run.time * 1.9 + block.x) * .04 + 1, 1);
      ctx.fillStyle = '#69421b';
      ctx.font = '900 24px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.font = '900 23px "Arial Black", sans-serif';
      ctx.fillText('?', -.7, -.7);
      ctx.restore();
    } else if (block.type === 'question' && block.used) {
      roundedRectPath(ctx, x, y, w, h, 5);
      ctx.fillStyle = '#b8925e';
      ctx.fill();
      ctx.strokeStyle = '#5e4327';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      roundedRectPath(ctx, x + 4, y + 4, w - 8, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#725637';
      ctx.font = '900 22px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('·', x + w / 2, y + h / 2);
    } else {
      const brick = ctx.createLinearGradient(x, y, x, y + h);
      brick.addColorStop(0, '#d78951');
      brick.addColorStop(1, '#a85833');
      roundedRectPath(ctx, x, y, w, h, 4);
      ctx.fillStyle = brick;
      ctx.fill();
      ctx.strokeStyle = '#5e3522';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(87,44,25,.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 15);
      ctx.lineTo(x + w - 3, y + 15);
      ctx.moveTo(x + 15, y + 3);
      ctx.lineTo(x + 15, y + 15);
      ctx.moveTo(x + 8, y + 15);
      ctx.lineTo(x + 8, y + h - 3);
      ctx.moveTo(x + 24, y + 15);
      ctx.lineTo(x + 24, y + h - 3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,231,188,.22)';
      ctx.fillRect(x + 4, y + 4, w - 8, 3);
      ctx.fillStyle = 'rgba(87,44,25,.22)';
      ctx.fillRect(x + 3, y + h - 6, w - 6, 3);
    }
    ctx.restore();
  }

  function drawBlocks(run) {
    for (const block of run.blocks) drawBlock(block, run);
  }

  function drawCoins(run) {
    for (const coin of run.coinsArr) {
      if (coin.collected) continue;
      const sx = coin.x - run.cameraX;
      if (sx < -30 || sx > DESIGN_W + 30) continue;
      drawCoin(sx, coin.y, run.time, coin.phase, 1);
    }
  }


  function drawSpikes(run) {
    for (const spike of run.spikes) {
      const sx = spike.x - run.cameraX;
      if (sx > DESIGN_W + 60 || sx + spike.w < -60) continue;
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      // base
      ctx.fillStyle = 'rgba(33,50,66,.28)';
      ctx.beginPath();
      ctx.ellipse(spike.w / 2, 3, spike.w * .55, 4, 0, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 2; i++) {
        const x0 = i * 11;
        ctx.beginPath();
        ctx.moveTo(x0 + 1, 0);
        ctx.lineTo(x0 + 5.5, -spike.h);
        ctx.lineTo(x0 + 10, 0);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, -spike.h, 0, 0);
        grad.addColorStop(0, '#f2f7fb');
        grad.addColorStop(.45, '#b9c9d8');
        grad.addColorStop(1, '#6f8293');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#3d4c59';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = '#4b5c6b';
      ctx.fillRect(0, -2, spike.w, 4);
      ctx.restore();
    }
  }

  function drawFlyer(x, enemy, time) {
    const dead = enemy.dead;
    const flap = Math.sin(time * 11 + enemy.phase) * .55;
    ctx.save();
    ctx.translate(x, enemy.y + enemy.h / 2);
    if (dead) {
      ctx.globalAlpha = clamp(1 - enemy.squash * 1.4, 0, 1);
      ctx.rotate(enemy.squash * 3.2);
      ctx.scale(1 + enemy.squash, 1 - enemy.squash * .5);
    }
    // wings
    ctx.fillStyle = '#7b5bd6';
    ctx.strokeStyle = '#31234f';
    ctx.lineWidth = 1.8;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(flap * .7);
      ctx.beginPath();
      ctx.moveTo(7, -2);
      ctx.quadraticCurveTo(24, -16, 30, -3);
      ctx.quadraticCurveTo(22, 3, 8, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // body
    const bodyGrad = ctx.createLinearGradient(0, -14, 0, 12);
    bodyGrad.addColorStop(0, '#9a7bf0');
    bodyGrad.addColorStop(1, '#5b3eb5');
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 13, 0, 0, TAU);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = '#31234f';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // ears
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-13, -20);
    ctx.lineTo(-3, -12);
    ctx.moveTo(10, -10);
    ctx.lineTo(13, -20);
    ctx.lineTo(3, -12);
    ctx.fillStyle = '#6d4ecb';
    ctx.fill();
    // eyes
    ctx.fillStyle = dead ? '#2a2338' : '#fff9e9';
    ctx.beginPath();
    ctx.ellipse(-5, -2, 3.4, 4.1, 0, 0, TAU);
    ctx.ellipse(5, -2, 3.4, 4.1, 0, 0, TAU);
    ctx.fill();
    if (!dead) {
      ctx.fillStyle = '#2a2338';
      ctx.beginPath();
      ctx.arc(-5, -1, 1.7, 0, TAU);
      ctx.arc(5, -1, 1.7, 0, TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#ffe14e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7.5, -4.5); ctx.lineTo(-2.5, .5);
      ctx.moveTo(-2.5, -4.5); ctx.lineTo(-7.5, .5);
      ctx.moveTo(2.5, -4.5); ctx.lineTo(7.5, .5);
      ctx.moveTo(7.5, -4.5); ctx.lineTo(2.5, .5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEnemies(run) {
    for (const enemy of run.enemies) {
      const sx = enemy.x - run.cameraX;
      if (sx < -70 || sx > DESIGN_W + 70) continue;
      if (enemy.flying) drawFlyer(sx, enemy, run.time);
      else drawGoomba(sx, enemy, run.time);
    }
  }

  function drawGoomba(x, enemy, time) {
    const ground = GROUND_Y;
    const squash = enemy.dead ? clamp(enemy.squash / .18, 0, 1) : 0;
    ctx.save();
    ctx.translate(x, ground + 2);
    // shadow
    ctx.globalAlpha = .22;
    ctx.fillStyle = '#31512d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (enemy.dead) {
      ctx.globalAlpha = clamp(1 - enemy.squash * .7, 0, 1);
      ctx.scale(1 + squash * .25, .32 + squash * .15);
      ctx.translate(0, -10);
    } else {
      const bob = Math.abs(Math.sin(enemy.walkPhase)) * 2;
      ctx.translate(0, -bob);
      // feet
      const step = Math.sin(enemy.walkPhase) * 3.2;
      ctx.fillStyle = '#e9c289';
      ctx.strokeStyle = '#4e3020';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-11 + step, -3, 9, 4.3, -.08, 0, TAU);
      ctx.ellipse(11 - step, -3, 9, 4.3, .08, 0, TAU);
      ctx.fill();
      ctx.stroke();
      // body
      const bodyGrad = ctx.createLinearGradient(0, -46, 0, -4);
      bodyGrad.addColorStop(0, '#d58d4a');
      bodyGrad.addColorStop(.55, '#b56b36');
      bodyGrad.addColorStop(1, '#8e4e2b');
      ctx.beginPath();
      ctx.moveTo(-24, -7);
      ctx.bezierCurveTo(-27, -33, -16, -44, 0, -44);
      ctx.bezierCurveTo(16, -44, 27, -33, 24, -7);
      ctx.bezierCurveTo(15, -1, 8, -3, 0, -2);
      ctx.bezierCurveTo(-8, -3, -16, -1, -24, -7);
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = '#4e3020';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      // face patch
      ctx.beginPath();
      ctx.ellipse(0, -19, 16, 12, 0, 0, TAU);
      ctx.fillStyle = '#f2d8a4';
      ctx.fill();
      // eyebrows
      ctx.strokeStyle = '#56331e';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, -23);
      ctx.lineTo(-4, -18);
      ctx.moveTo(13, -23);
      ctx.lineTo(4, -18);
      ctx.stroke();
      // eyes
      ctx.fillStyle = '#2a1e1a';
      ctx.beginPath();
      ctx.ellipse(-6, -15, 2.8, 3.7, -.08, 0, TAU);
      ctx.ellipse(6, -15, 2.8, 3.7, .08, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-6.8, -16.5, .9, 0, TAU);
      ctx.arc(5.2, -16.5, .9, 0, TAU);
      ctx.fill();
      // mouth / fangs
      ctx.strokeStyle = '#5c3723';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5, -8);
      ctx.quadraticCurveTo(0, -5, 5, -8);
      ctx.stroke();
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(-3, -4);
      ctx.lineTo(-1, -8);
      ctx.moveTo(6, -8);
      ctx.lineTo(3, -4);
      ctx.lineTo(1, -8);
      ctx.fill();
      // little horns/brows? no
      // body highlight
      ctx.strokeStyle = 'rgba(255,226,171,.26)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-7, -35, 11, Math.PI * 1.12, Math.PI * 1.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  function findSurfaceBelow(run, x) {
    let top = null;
    for (const ground of run.grounds) {
      if (x >= ground.x && x <= ground.x + ground.w) top = ground.top;
    }
    return top;
  }

  function drawPlayer(run) {
    const p = run.player;
    const sx = p.x - run.cameraX + p.w / 2;
    const feet = p.y + p.h + 2;
    const surface = findSurfaceBelow(run, p.x + p.w / 2);
    const distance = surface === null ? 999 : surface - (p.y + p.h);

    // shadow
    if (surface !== null && distance < 180) {
      const alpha = clamp(.25 - distance / 900, .035, .22);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#31582e';
      ctx.beginPath();
      ctx.ellipse(sx, surface + 4, 22 - clamp(distance / 24, 0, 8), 6, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (run.invincible > 0 && !run.dead && Math.floor(run.time * 16) % 2 === 0) {
      ctx.globalAlpha = .43;
    }

    // invincibility bubble
    if (run.invincible > 0 && !run.dead) {
      ctx.save();
      ctx.globalAlpha = .2 + Math.sin(run.time * 9) * .08;
      ctx.strokeStyle = '#fff4b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, p.y + p.h / 2, 34, 49, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    const blink = (run.time % 3.7) > 3.58;
    let squashX = 1;
    let squashY = 1;
    if (p.jumpPending && p.jumpAnticipation > 0) {
      squashX = 1.11;
      squashY = .88;
    } else if (p.landTimer > 0) {
      const k = clamp(p.landTimer / .1, 0, 1) * clamp(p.landStrength || 1, .35, 1);
      squashX = 1 + .14 * k;
      squashY = 1 - .14 * k;
    } else if (!p.onGround && !run.dead) {
      squashY = p.vy < 0
        ? 1 + clamp(-p.vy / 1600, 0, .08)
        : 1 + clamp(p.vy / 2400, 0, .06);
      squashX = 1 / squashY;
    }
    p.squashX = squashX;
    p.squashY = squashY;
    drawRunner(ctx, selectedAvatar(), sx, feet, {
      grounded: p.onGround,
      vy: p.vy,
      runPhase: run.runPhase,
      blink,
      hurt: run.dead || run.invincible > 1.1,
      mode: run.dead ? 'dying' : p.onGround ? 'run' : (p.vy < 0 ? 'jump' : 'fall'),
      airTime: p.airTime,
      spin: p.spin || 0,
      doubleJumped: p.doubleJumped && !p.onGround,
      squashX,
      squashY,
      artScale: 1.1,
    });
    ctx.globalAlpha = 1;

    const nickname = (state.nickname || '').trim();
    if (nickname && !run.dead) {
      ctx.save();
      ctx.font = '800 14px "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(13,27,43,.72)';
      ctx.strokeText(nickname, sx, p.y - 15);
      ctx.fillStyle = '#fff9e9';
      ctx.fillText(nickname, sx, p.y - 15);
      ctx.restore();
    }
  }

  function drawBlockCoins(run) {
    for (const slot of run.fx) {
      if (!slot.active || slot.kind !== 'blockCoin') continue;
      const alpha = clamp(slot.life / slot.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      drawCoin(slot.x - run.cameraX, slot.y, run.time, 0, .9);
      ctx.globalAlpha = 1;
    }
  }

  function drawTrails(run) {
    const trail = state.playerData.equipped.trail;
    const trailFilter = trail === 'trail_neon'
      ? 'hue-rotate(165deg) saturate(2.2) brightness(1.25)'
      : trail === 'trail_fire'
        ? 'sepia(1) saturate(2.4) brightness(1.12)'
        : trail === 'trail_star'
          ? 'brightness(1.25) saturate(1.35)'
          : trail === 'trail_leaf'
            ? 'hue-rotate(55deg) saturate(1.5) brightness(.95)'
            : '';
    for (const slot of run.fx) {
      if (!slot.active || slot.kind !== 'trail') continue;
      const alpha = clamp(slot.life / slot.maxLife, 0, 1) * (slot.alpha || .3);
      ctx.save();
      if (trailFilter) ctx.filter = trailFilter;
      drawRunner(ctx, selectedAvatar(), slot.x - run.cameraX, slot.y, {
        grounded: slot.grounded,
        vy: slot.vy,
        runPhase: slot.runPhase,
        mode: slot.mode,
        alpha,
        squashX: slot.squashX,
        squashY: slot.squashY,
        artScale: 1.1,
      });
      ctx.restore();
    }
  }

  function drawParticles(run, layer = 'all') {
    if (layer !== 'popups') {
      for (const slot of run.fx) {
        if (!slot.active || !['particle', 'dust', 'sparkle'].includes(slot.kind)) continue;
        const alpha = clamp(slot.life / slot.maxLife, 0, 1);
        const sx = slot.x - run.cameraX;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sx, slot.y);
        ctx.rotate(slot.rotation);
        if (slot.shape === 'sparkle') {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.moveTo(0, -slot.size * 2.3);
            ctx.quadraticCurveTo(slot.size * .25, -slot.size * .25, slot.size * 2.1, 0);
            ctx.quadraticCurveTo(slot.size * .25, slot.size * .25, 0, slot.size * 2.3);
            ctx.quadraticCurveTo(-slot.size * .25, slot.size * .25, -slot.size * 2.1, 0);
            ctx.quadraticCurveTo(-slot.size * .25, -slot.size * .25, 0, -slot.size * 2.3);
          }
          ctx.fill();
        } else if (slot.shape === 'star') {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.moveTo(0, -slot.size * 1.8);
            ctx.quadraticCurveTo(slot.size * .2, -slot.size * .2, slot.size * 1.6, 0);
            ctx.quadraticCurveTo(slot.size * .2, slot.size * .2, 0, slot.size * 1.8);
            ctx.quadraticCurveTo(-slot.size * .2, slot.size * .2, -slot.size * 1.6, 0);
            ctx.quadraticCurveTo(-slot.size * .2, -slot.size * .2, 0, -slot.size * 1.8);
          }
          ctx.fill();
        } else {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          ctx.arc(0, 0, slot.size, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (layer !== 'particles') {
      for (const slot of run.fx) {
        if (!slot.active) continue;
        if (slot.kind === 'speedLine') {
          const alpha = clamp(slot.life / slot.maxLife, 0, 1) * slot.alpha;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = '#fffbe8';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.shadowColor = 'rgba(255, 250, 220, .7)';
          ctx.shadowBlur = 7;
          ctx.beginPath();
          ctx.moveTo(slot.x, slot.y);
          ctx.lineTo(slot.x + slot.length, slot.y);
          ctx.stroke();
          ctx.restore();
          continue;
        }
        if (slot.kind !== 'popup') continue;
        const progress = 1 - slot.life / slot.maxLife;
        const alpha = clamp(slot.life / slot.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(slot.x - run.cameraX, slot.y);
        const popScale = 1 + easeOutCubic(progress) * .14;
        ctx.scale(popScale * slot.scale, popScale * slot.scale);
        ctx.font = '900 16px "Arial Black", "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(41,34,23,.42)';
        ctx.strokeText(slot.text, 0, 0);
        ctx.fillStyle = slot.color;
        ctx.fillText(slot.text, 0, 0);
        ctx.restore();
      }
    }
  }

  function drawConfetti(run) {
    for (const slot of run.fx) {
      if (!slot.active || slot.kind !== 'confetti') continue;
      if (slot.x < -30 || slot.x > DESIGN_W + 30 || slot.y > DESIGN_H + 20) continue;
      ctx.save();
      ctx.globalAlpha = .82;
      ctx.translate(slot.x, slot.y);
      ctx.rotate(slot.rotation);
      ctx.fillStyle = slot.color;
      ctx.fillRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h * (0.4 + Math.abs(Math.sin(slot.wobble)) * .6));
      ctx.restore();
    }
  }

  function drawInGameHints(run) {
    if (!run) return;
    if (run.goTimer > 0 && !run.dead) {
      const t = 1 - run.goTimer / .85;
      const alpha = run.goTimer > .2 ? 1 : run.goTimer / .2;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(DESIGN_W / 2, 187);
      ctx.rotate(-.035);
      const scale = .82 + easeOutCubic(Math.min(1, t * 3)) * .28;
      ctx.scale(scale, scale);
      ctx.font = '900 55px "Arial Black", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#19243b';
      ctx.strokeText('GO!', 0, 0);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#fff9e9';
      ctx.strokeText('GO!', 0, 0);
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('GO!', 0, 0);
      const jumpTip = dom.shell.classList.contains('has-touch')
        ? '点击跳跃键 · 再按一次二段跳'
        : 'SPACE 跳跃 · 再按一次二段跳';
      ctx.font = '800 15px "Microsoft YaHei UI", sans-serif';
      ctx.fillStyle = 'rgba(255,250,235,.86)';
      ctx.strokeStyle = 'rgba(25,36,59,.5)';
      ctx.lineWidth = 4;
      ctx.strokeText(jumpTip, 0, 56);
      ctx.fillText(jumpTip, 0, 56);
      ctx.restore();
    }
  }

  /* ==========================================================
     Rendering — scenes
     ========================================================== */

  const DAY_NIGHT_CYCLE_SECONDS = 180;
  const BACKGROUND_PRESET_PHASES = Object.freeze({ day: .24, dusk: .47, night: .70 });
  const DAY_NIGHT_PALETTES = [
    { at: 0, top: [58, 79, 120], upper: [209, 132, 124], lower: [255, 173, 119], bottom: [255, 225, 160], tint: [255, 145, 92], tintAlpha: .30, night: .15 },
    { at: .08, top: [110, 205, 238], upper: [196, 242, 246], lower: [236, 250, 238], bottom: [252, 248, 214], tint: [255, 165, 100], tintAlpha: .16, night: 0 },
    { at: .24, top: [100, 215, 247], upper: [176, 240, 248], lower: [228, 250, 240], bottom: [248, 246, 208], tint: [255, 255, 255], tintAlpha: 0, night: 0 },
    { at: .40, top: [112, 196, 226], upper: [191, 232, 224], lower: [255, 225, 164], bottom: [255, 213, 151], tint: [255, 186, 112], tintAlpha: .10, night: 0 },
    { at: .47, top: [92, 74, 130], upper: [216, 119, 118], lower: [255, 167, 92], bottom: [255, 210, 120], tint: [255, 128, 60], tintAlpha: .40, night: .15 },
    { at: .55, top: [36, 38, 78], upper: [107, 67, 88], lower: [197, 102, 91], bottom: [230, 150, 105], tint: [90, 50, 70], tintAlpha: .42, night: .55 },
    { at: .65, top: [5, 20, 40], upper: [10, 33, 58], lower: [18, 51, 76], bottom: [29, 67, 91], tint: [3, 14, 32], tintAlpha: .56, night: .95 },
    { at: .84, top: [9, 27, 55], upper: [17, 45, 75], lower: [27, 66, 95], bottom: [46, 94, 118], tint: [4, 16, 38], tintAlpha: .56, night: .9 },
    { at: .96, top: [9, 27, 55], upper: [17, 45, 75], lower: [27, 66, 95], bottom: [46, 94, 118], tint: [4, 16, 38], tintAlpha: .56, night: .9 },
    { at: .985, top: [38, 57, 91], upper: [105, 86, 112], lower: [213, 132, 107], bottom: [255, 196, 130], tint: [255, 150, 95], tintAlpha: .25, night: .35 },
    { at: 1, top: [58, 79, 120], upper: [209, 132, 124], lower: [255, 173, 119], bottom: [255, 225, 160], tint: [255, 145, 92], tintAlpha: .30, night: .15 },
  ];
  const DAY_NIGHT_STARS = Array.from({ length: 44 }, (_, index) => {
    const seed = (n) => mod(Math.sin((index + 1) * n) * 43758.5453, 1);
    return {
      x: seed(12.9898) * DESIGN_W,
      y: 18 + seed(78.233) * DESIGN_H * .43,
      radius: .7 + seed(37.719) * 1.5,
      phase: seed(91.7) * TAU,
    };
  });

  function mixRgb(a, b, t) {
    return [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], t)));
  }

  function rgbCss(color, alpha = 1) {
    return alpha >= 1
      ? `rgb(${color[0]}, ${color[1]}, ${color[2]})`
      : `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
  }

  function sampleDayNight(phase) {
    for (let i = 0; i < DAY_NIGHT_PALETTES.length - 1; i++) {
      const a = DAY_NIGHT_PALETTES[i];
      const b = DAY_NIGHT_PALETTES[i + 1];
      if (phase < a.at || phase > b.at) continue;
      const t = (phase - a.at) / (b.at - a.at || 1);
      return {
        top: mixRgb(a.top, b.top, t),
        upper: mixRgb(a.upper, b.upper, t),
        lower: mixRgb(a.lower, b.lower, t),
        bottom: mixRgb(a.bottom, b.bottom, t),
        tint: mixRgb(a.tint, b.tint, t),
        tintAlpha: lerp(a.tintAlpha, b.tintAlpha, t),
        night: lerp(a.night, b.night, t),
      };
    }
    return DAY_NIGHT_PALETTES[0];
  }

  function dayNightPhase() {
    const presetPhase = BACKGROUND_PRESET_PHASES[state.backgroundPreset];
    if (presetPhase !== undefined) return presetPhase;
    if (!state.dayNightEnabled) return .24;
    return mod(performance.now() / 1000 / DAY_NIGHT_CYCLE_SECONDS + .18, 1);
  }

  function nightGlowAmount() {
    const palette = sampleDayNight(dayNightPhase());
    return clamp((palette.night - .3) / .6, 0, 1);
  }

  function drawSky(phase) {
    const palette = sampleDayNight(phase);
    const sky = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
    sky.addColorStop(0, rgbCss(palette.top));
    sky.addColorStop(.42, rgbCss(palette.upper));
    sky.addColorStop(.74, rgbCss(palette.lower));
    sky.addColorStop(1, rgbCss(palette.bottom));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  }

  function drawStars(phase, palette) {
    if (palette.night < .04) return;
    ctx.save();
    for (const star of DAY_NIGHT_STARS) {
      const twinkle = .55 + Math.sin(phase * 80 + star.phase) * .22;
      ctx.globalAlpha = palette.night * twinkle;
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTimeTint(phase, palette) {
    if (palette.tintAlpha < .005) return;
    const tint = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
    tint.addColorStop(0, rgbCss(palette.tint, palette.tintAlpha));
    tint.addColorStop(.64, rgbCss(palette.tint, palette.tintAlpha * .64));
    tint.addColorStop(1, rgbCss(palette.tint, palette.tintAlpha * .3));
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  }

  function drawLandTint(phase, palette) {
    if (palette.tintAlpha < .005) return;
    const startY = DESIGN_H * .30;
    const tint = ctx.createLinearGradient(0, startY, 0, DESIGN_H);
    tint.addColorStop(0, rgbCss(palette.tint, 0));
    tint.addColorStop(.32, rgbCss(palette.tint, Math.min(.58, palette.tintAlpha * .94)));
    tint.addColorStop(1, rgbCss(palette.tint, palette.tintAlpha * .46));
    ctx.fillStyle = tint;
    ctx.fillRect(0, startY, DESIGN_W, DESIGN_H - startY);
  }

  function drawCelestial(phase) {
    const isDay = phase < .5;
    const progress = isDay ? phase / .5 : (phase - .5) / .5;
    const x = lerp(660, 270, progress);
    const y = DESIGN_H * .52 - Math.sin(progress * Math.PI) * DESIGN_H * .34;
    const edgeFade = clamp(Math.min(progress / .06, (1 - progress) / .06, 1), 0, 1);
    if (edgeFade <= 0) return;

    ctx.save();
    ctx.globalAlpha = edgeFade;
    const glowRadius = isDay ? 154 : 126;
    const glow = ctx.createRadialGradient(x, y, 12, x, y, glowRadius);
    if (isDay) {
      glow.addColorStop(0, 'rgba(255, 250, 197, .95)');
      glow.addColorStop(.34, 'rgba(255, 225, 136, .34)');
      glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    } else {
      glow.addColorStop(0, 'rgba(225, 241, 255, .72)');
      glow.addColorStop(.38, 'rgba(176, 218, 255, .2)');
      glow.addColorStop(1, 'rgba(176, 218, 255, 0)');
    }
    ctx.fillStyle = glow;
    ctx.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);

    ctx.beginPath();
    ctx.arc(x, y, isDay ? 38 : 30, 0, TAU);
    ctx.fillStyle = isDay ? '#fff3a6' : '#f3f0dc';
    ctx.fill();
    ctx.strokeStyle = isDay ? 'rgba(236, 183, 57, .22)' : 'rgba(228, 242, 255, .5)';
    ctx.lineWidth = isDay ? 3 : 2;
    ctx.stroke();

    if (isDay) {
      ctx.strokeStyle = 'rgba(255, 248, 192, .2)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 57, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([5, 10]);
      ctx.beginPath();
      ctx.arc(x, y, 70, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = 'rgba(178, 192, 184, .34)';
      for (const [dx, dy, r] of [[-9, -6, 5], [6, 7, 4], [8, -9, 3], [-4, 10, 3]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawCloud(x, y, scale, opacity = .92, variant = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#fffdf1';
    ctx.beginPath();
    ctx.ellipse(-26, 4, 30, 16, -.08, 0, TAU);
    ctx.ellipse(3, -4, 28, 20, .04, 0, TAU);
    ctx.ellipse(34, 5, 32, 15, .05, 0, TAU);
    ctx.ellipse(6, 10, 52, 13, 0, 0, TAU);
    if (variant % 2 === 0) ctx.ellipse(54, -1, 18, 11, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = opacity * .36;
    ctx.fillStyle = '#a7e6f1';
    ctx.beginPath();
    ctx.ellipse(-3, 17, 44, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawClouds(camera, time) {
    const tile = 390;
    const offset = mod(camera * .085, tile);
    for (let i = -1; i < 5; i++) {
      const x = i * tile - offset + 90;
      const y = 110 + (i % 3) * 52 + Math.sin(time * .12 + i * 1.5) * 5;
      drawCloud(x, y, .72 + (i % 3) * .13, .8 - (i % 2) * .08, i);
      if (i < 3) {
        const x2 = i * tile - offset + 290;
        const y2 = 200 + (i % 2) * 25 + Math.sin(time * .1 + i) * 4;
        drawCloud(x2, y2, .4 + (i % 2) * .08, .46, i + 1);
      }
    }
  }

  function drawBirds(camera, time) {
    const offset = mod(camera * .12 + 500, 1300);
    for (let i = 0; i < 3; i++) {
      const x = 150 + i * 235 - offset * .35;
      const y = 145 + i * 42 + Math.sin(time * .6 + i) * 4;
      if (x < -30 || x > DESIGN_W + 30) continue;
      const flap = Math.sin(time * 4 + i * 1.9) * .3;
      ctx.strokeStyle = 'rgba(48,119,132,.48)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 9, y + flap * 4);
      ctx.quadraticCurveTo(x - 4, y - 4, x, y);
      ctx.quadraticCurveTo(x + 4, y - 4, x + 9, y + flap * 4);
      ctx.stroke();
    }
  }

  function drawMountainRange(camera, palette) {
    const drawRidge = (parallax, baseY, tile, fill, baseFill, stroke, snow, snowAlpha) => {
      const offset = mod(camera * parallax, tile);
      ctx.save();
      for (let i = -1; i < 4; i++) {
        const x = i * tile - offset + 100;
        ctx.beginPath();
        ctx.moveTo(x - 480, baseY);
        ctx.lineTo(x - 350, baseY - 150);
        ctx.lineTo(x - 260, baseY - 70);
        ctx.lineTo(x - 110, baseY - 235);
        ctx.lineTo(x + 30, baseY - 92);
        ctx.lineTo(x + 170, baseY - 175);
        ctx.lineTo(x + 340, baseY - 55);
        ctx.lineTo(x + 480, baseY);
        ctx.closePath();
        ctx.fillStyle = baseFill;
        ctx.fill();
        ctx.fillStyle = fill;
        ctx.fill();
        if (palette.tintAlpha > .01) {
          ctx.fillStyle = rgbCss(palette.tint, Math.min(.5, palette.tintAlpha * .85));
          ctx.fill();
        }
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // soft snow caps on the three peaks
        ctx.fillStyle = snow;
        ctx.globalAlpha = snowAlpha;
        for (const [peakX, peakY, width, height] of [
          [x - 350, baseY - 150, 38, 48],
          [x - 110, baseY - 235, 52, 68],
          [x + 170, baseY - 175, 42, 54],
        ]) {
          ctx.beginPath();
          ctx.moveTo(peakX, peakY);
          ctx.lineTo(peakX - width, peakY + height);
          ctx.lineTo(peakX - width * .28, peakY + height * .58);
          ctx.lineTo(peakX + width * .18, peakY + height * .82);
          ctx.lineTo(peakX + width, peakY + height);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    };

    // two very distant, misty ridges
    drawRidge(.045, 412, 760, 'rgba(156, 207, 202, .55)', 'rgba(91, 143, 145, .96)', 'rgba(114, 174, 169, .22)', '#f5fffb', .42);
    drawRidge(.075, 425, 820, 'rgba(118, 184, 177, .36)', 'rgba(67, 112, 112, .96)', 'rgba(84, 150, 143, .18)', '#effcf7', .3);
  }

  function drawBalloon(camera, time) {
    const span = DESIGN_W + 220;
    const x = DESIGN_W + 110 - mod(camera * .055 + time * 7 + 800, span);
    if (x < -110 || x > DESIGN_W + 110) return;
    const fade = clamp(Math.min((x + 110) / 70, (DESIGN_W + 110 - x) / 70), 0, 1);
    const y = 112 + Math.sin(time * .45) * 5;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(x, y);
    ctx.scale(.52, .52);
    ctx.rotate(Math.sin(time * .3) * .035);

    // ropes
    ctx.strokeStyle = 'rgba(91, 62, 44, .55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-16, 28);
    ctx.lineTo(-8, 48);
    ctx.moveTo(16, 28);
    ctx.lineTo(8, 48);
    ctx.stroke();

    // envelope
    const balloon = ctx.createLinearGradient(-28, -35, 24, 32);
    balloon.addColorStop(0, '#ff9b83');
    balloon.addColorStop(.48, '#f25557');
    balloon.addColorStop(1, '#c9323d');
    ctx.fillStyle = balloon;
    ctx.beginPath();
    ctx.ellipse(0, -2, 29, 36, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(112, 45, 43, .35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // cream stripe
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -2, 28, 35, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 239, 193, .78)';
    ctx.beginPath();
    ctx.moveTo(-8, -38);
    ctx.quadraticCurveTo(2, -4, -4, 34);
    ctx.lineTo(9, 34);
    ctx.quadraticCurveTo(15, -4, 5, -38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // basket
    ctx.fillStyle = '#9a6133';
    roundedRectPath(ctx, -9, 43, 18, 13, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 165, .42)';
    ctx.fillRect(-9, 43, 18, 3);
    ctx.restore();
  }

  function drawHillLayer(camera, time, palette) {
    // far pale hills
    const farOffset = mod(camera * .15, 520);
    ctx.fillStyle = 'rgba(133,209,160,.55)';
    ctx.beginPath();
    for (let i = -1; i < 4; i++) {
      const x = i * 520 - farOffset + 20;
      ctx.moveTo(x - 210, GROUND_Y + 15);
      ctx.bezierCurveTo(x - 150, GROUND_Y - 125, x - 40, GROUND_Y - 130, x + 20, GROUND_Y - 22);
      ctx.bezierCurveTo(x + 80, GROUND_Y - 115, x + 190, GROUND_Y - 90, x + 260, GROUND_Y + 15);
      ctx.closePath();
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(77,156,107,.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // medium green hills
    const midOffset = mod(camera * .3 + 200, 420);
    for (let i = -1; i < 4; i++) {
      const x = i * 420 - midOffset + 80;
      const y = GROUND_Y + 20;
      ctx.beginPath();
      ctx.moveTo(x - 240, y);
      ctx.bezierCurveTo(x - 190, y - 130, x - 60, y - 175, x + 10, y - 60);
      ctx.bezierCurveTo(x + 80, y - 160, x + 190, y - 112, x + 250, y);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#6ec57c' : '#77cf85';
      ctx.fill();
      ctx.strokeStyle = 'rgba(57,139,79,.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // broad, soft sunlit face
      ctx.beginPath();
      ctx.moveTo(x - 150, y - 38);
      ctx.bezierCurveTo(x - 120, y - 112, x - 60, y - 132, x - 12, y - 75);
      ctx.bezierCurveTo(x - 57, y - 105, x - 104, y - 80, x - 150, y - 38);
      ctx.fillStyle = 'rgba(218,248,183,.15)';
      ctx.fill();
    }

    // distant castle
    const castleOffset = mod(camera * .22, 2400);
    for (let i = 0; i < 2; i++) {
      const x = i * 2400 - castleOffset + 1560;
      if (palette && x > -180 && x < DESIGN_W + 180) {
        // The keep is anchored to its own foothill, which overlaps the valley ridge.
        const castleHill = ctx.createLinearGradient(0, GROUND_Y - 44, 0, GROUND_Y + 22);
        castleHill.addColorStop(0, 'rgba(136,203,146,.86)');
        castleHill.addColorStop(1, 'rgba(93,172,132,.92)');
        ctx.fillStyle = castleHill;
        ctx.beginPath();
        ctx.ellipse(x, GROUND_Y + 17, 104, 60, 0, Math.PI, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(228,250,207,.32)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(x, GROUND_Y + 17, 102, 58, 0, Math.PI * 1.06, Math.PI * 1.46);
        ctx.stroke();
        drawCastle(x, GROUND_Y - 7, .72, Math.round(palette.night * 100) / 100);
      }
    }

    // lower valley haze
    const valley = ctx.createLinearGradient(0, GROUND_Y - 12, 0, DESIGN_H);
    valley.addColorStop(0, 'rgba(195,236,174,0)');
    valley.addColorStop(.2, 'rgba(166,222,169,.86)');
    valley.addColorStop(1, '#77bd8e');
    ctx.fillStyle = valley;
    ctx.fillRect(0, GROUND_Y - 10, DESIGN_W, DESIGN_H - GROUND_Y + 10);
    if (state.mode === 'menu') drawForegroundMeadow(camera, time);
  }

  function drawForegroundMeadow(camera, time) {
    const ridgeY = (x) => GROUND_Y + 15 + Math.sin((x + camera * .58) * .025) * 3.2 + Math.sin((x - camera * .23) * .053 + 1.2) * 1.7;
    const field = ctx.createLinearGradient(0, GROUND_Y + 10, 0, DESIGN_H);
    field.addColorStop(0, '#a5e49a');
    field.addColorStop(.22, '#8cdb96');
    field.addColorStop(.55, '#70cd9b');
    field.addColorStop(1, '#59bda4');
    ctx.beginPath();
    ctx.moveTo(-8, ridgeY(-8));
    for (let x = 4; x <= DESIGN_W + 8; x += 8) ctx.lineTo(x, ridgeY(x));
    ctx.lineTo(DESIGN_W + 8, DESIGN_H + 4);
    ctx.lineTo(-8, DESIGN_H + 4);
    ctx.closePath();
    ctx.fillStyle = field;
    ctx.fill();

    ctx.strokeStyle = 'rgba(246,255,208,.5)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, ridgeY(-8) + 1.2);
    for (let x = 4; x <= DESIGN_W + 8; x += 8) ctx.lineTo(x, ridgeY(x) + 1.2);
    ctx.stroke();

    // A soft, sun-warmed ribbon gives the meadow depth without competing with the menu.
    ctx.save();
    ctx.globalAlpha = .26;
    const glow = ctx.createLinearGradient(0, GROUND_Y + 18, 0, DESIGN_H);
    glow.addColorStop(0, 'rgba(245,255,190,.56)');
    glow.addColorStop(.42, 'rgba(245,255,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, GROUND_Y + 15, DESIGN_W, DESIGN_H - GROUND_Y);
    ctx.restore();

    // Wind-combed grass ribbons follow the foreground parallax.
    for (let band = 0; band < 3; band++) {
      const baseY = 476 + band * 20;
      ctx.strokeStyle = `rgba(46,146,112,${.105 - band * .018})`;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const x = mod(i * 83.7 + band * 31 - camera * (.72 + band * .12), DESIGN_W + 100) - 50;
        const y = baseY + Math.sin(i * 1.8 + band) * 4;
        const sway = Math.sin(time * 1.15 + i * .8 + band) * 1.6;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 5 + sway, y - 2 + Math.sin(i + band) * 1.5, x + 11 + sway, y - 4);
      }
      ctx.stroke();
    }

    // Grass tufts on the bank, tucked between rolling clumps of wildflowers.
    for (let i = 0; i < 26; i++) {
      const x = mod(i * 149.63 + 43 - camera * .84, DESIGN_W + 100) - 50;
      const depth = (i % 4) / 3;
      const y = 465 + depth * 51 + Math.sin(i * 2.17) * 3;
      const scale = .72 + depth * .45;
      const sway = Math.sin(time * 1.4 + i * 1.31) * 1.4 * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(44,139,104,.58)' : 'rgba(48,153,113,.48)';
      ctx.lineWidth = 1.35;
      ctx.lineCap = 'round';
      for (const [dx, tip, lean] of [[-4.8, -6.5, -3.2], [-1.4, -10.5, -1.1], [2.4, -8.4, 1.6], [5.3, -5.2, 4]]) {
        ctx.beginPath();
        ctx.moveTo(dx * .45, 0);
        ctx.quadraticCurveTo(dx * .7, tip * .5, dx + lean + sway, tip);
        ctx.stroke();
      }
      ctx.restore();
    }

    const blossoms = ['#fffdf1', '#ffe28b', '#ffb7d1', '#d9c7ff', '#fffdf1', '#ffd166'];
    for (let i = 0; i < 19; i++) {
      const x = mod(i * 131.71 + 88 - camera * .67, DESIGN_W + 92) - 46;
      const depth = (i * 7 % 11) / 10;
      const y = 469 + depth * 48;
      const size = .78 + depth * .46;
      const bend = Math.sin(time * .95 + i * 1.6) * 1.4 * size;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.strokeStyle = 'rgba(39,132,97,.68)';
      ctx.lineWidth = 1.05;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(-2.4, 0, bend, -8.4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(63,158,114,.78)';
      ctx.beginPath();
      ctx.ellipse(-2.5, 1.1, 3.1, 1.2, -.55, 0, TAU);
      ctx.fill();
      ctx.translate(bend, -9);
      const isDaisy = i % 3 !== 1;
      if (isDaisy) {
        ctx.fillStyle = blossoms[i % blossoms.length];
        for (let p = 0; p < 5; p++) {
          const a = p * TAU / 5 + i * .37;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 2.9, Math.sin(a) * 2.9, 2.15, 1.7, a, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = i % 2 === 0 ? '#ffc53d' : '#ffad5c';
        ctx.beginPath();
        ctx.arc(0, 0, 1.65, 0, TAU);
        ctx.fill();
      } else {
        const petal = blossoms[i % blossoms.length];
        ctx.fillStyle = petal;
        ctx.beginPath();
        ctx.moveTo(0, 2.4);
        ctx.bezierCurveTo(-4, .8, -3.8, -3.7, -1.1, -3.7);
        ctx.bezierCurveTo(-.2, -3.8, 0, -2.9, 0, -2.4);
        ctx.bezierCurveTo(0, -2.9, .2, -3.8, 1.1, -3.7);
        ctx.bezierCurveTo(3.8, -3.7, 4, .8, 0, 2.4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.beginPath();
        ctx.ellipse(-.65, -1.5, .48, 1.1, -.25, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    // Tiny dew pearls catch the light near the bottom edge.
    for (let i = 0; i < 9; i++) {
      const x = mod(i * 211.3 + 30 - camera * .5, DESIGN_W + 40) - 20;
      const y = 506 + (i * 17 % 26);
      const twinkle = .3 + Math.abs(Math.sin(time * 1.8 + i * 2.2)) * .48;
      ctx.fillStyle = `rgba(236,255,239,${twinkle})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 1.7, .9, 0, 0, TAU);
      ctx.fill();
    }
  }

  function drawCastle(x, baseY, scale, nightGlow = 0) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#f3e6cf';
    ctx.strokeStyle = 'rgba(96,91,76,.42)';
    ctx.lineWidth = 2;
    // body
    roundedRectPath(ctx, -54, -78, 108, 78, 3);
    ctx.fill();
    ctx.stroke();
    // towers
    for (const tx of [-63, 37]) {
      roundedRectPath(ctx, tx, -104, 26, 104, 2);
      ctx.fill();
      ctx.stroke();
      // roof
      ctx.beginPath();
      ctx.moveTo(tx - 5, -104);
      ctx.lineTo(tx + 13, -132);
      ctx.lineTo(tx + 31, -104);
      ctx.closePath();
      ctx.fillStyle = '#d1615c';
      ctx.fill();
      ctx.strokeStyle = 'rgba(96,70,60,.48)';
      ctx.stroke();
    }
    // main roof
    ctx.beginPath();
    ctx.moveTo(-40, -78);
    ctx.lineTo(0, -111);
    ctx.lineTo(40, -78);
    ctx.closePath();
    ctx.fillStyle = '#dd7269';
    ctx.fill();
    ctx.stroke();
    // windows, with warm lamplight after sunset
    ctx.save();
    if (nightGlow > .04) {
      ctx.shadowColor = `rgba(255,208,104,${.85 * nightGlow})`;
      ctx.shadowBlur = 9 * nightGlow;
    }
    ctx.fillStyle = nightGlow > .04 ? `rgba(${Math.round(lerp(120, 255, nightGlow))},${Math.round(lerp(126, 220, nightGlow))},${Math.round(lerp(119, 121, nightGlow))},.82)` : 'rgba(81,91,88,.55)';
    for (const wx of [-42, -18, 8, 34]) {
      roundedRectPath(ctx, wx, -54, 8, 15, 4);
      ctx.fill();
    }
    ctx.restore();
    // door
    roundedRectPath(ctx, -11, -30, 22, 30, 10);
    ctx.fillStyle = 'rgba(81,91,88,.55)';
    ctx.fill();
    // flag
    ctx.strokeStyle = 'rgba(96,91,76,.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -111);
    ctx.lineTo(0, -152);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -151);
    ctx.lineTo(23, -143);
    ctx.lineTo(0, -135);
    ctx.closePath();
    ctx.fillStyle = '#f0d65a';
    ctx.fill();
    ctx.restore();
  }

  function drawBushes(camera) {
    const offset = mod(camera * .54 + 150, 330);
    const activeRun = state.mode === 'menu' ? null : state.run;
    for (let i = -1; i < 5; i++) {
      const x = i * 330 - offset;
      const y = GROUND_Y + 2;
      if (x < -110 || x > DESIGN_W + 110) continue;
      const scale = .72 + (i % 3) * .11;
      // A foreground shrub may peek over solid turf, but it must never hover across a pit.
      if (activeRun && Array.isArray(activeRun.grounds)) {
        const halfWidth = 52 * scale;
        const supported = activeRun.grounds.some((ground) => {
          const left = ground.x - activeRun.cameraX;
          const right = left + ground.w;
          return x - halfWidth >= left && x + halfWidth <= right;
        });
        if (!supported) continue;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = 'rgba(22,91,77,.24)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 48, 12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#3e9655';
      ctx.beginPath();
      ctx.ellipse(-27, 0, 25, 16, 0, 0, TAU);
      ctx.ellipse(0, -10, 31, 27, 0, 0, TAU);
      ctx.ellipse(28, 0, 26, 17, 0, 0, TAU);
      ctx.ellipse(0, 7, 43, 13, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(134,216,112,.34)';
      ctx.beginPath();
      ctx.ellipse(-2, -18, 15, 8, -.2, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBackground(camera, time) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const phase = dayNightPhase();
    const palette = sampleDayNight(phase);
    drawSky(phase);
    drawClouds(camera, time);
    drawBirds(camera, time);
    drawBalloon(camera, time);
    drawTimeTint(phase, palette);
    drawStars(phase, palette);
    drawCelestial(phase);
    drawMountainRange(camera, palette);
    drawHillLayer(camera, time, palette);
    drawBushes(camera);
    drawLandTint(phase, palette);
  }

  /* ==========================================================
     Rendering — world
     ========================================================== */

  function drawGrounds(run) {
    for (const ground of run.grounds) {
      const sx = ground.x - run.cameraX;
      if (sx > DESIGN_W + 30 || sx + ground.w < -30) continue;
      const top = ground.top;
      const visibleLeft = Math.max(sx, -10);
      const visibleRight = Math.min(sx + ground.w, DESIGN_W + 10);
      const width = visibleRight - visibleLeft;
      if (width <= 0) continue;

      // dirt body
      ctx.save();
      ctx.beginPath();
      ctx.rect(visibleLeft, top + 10, width, DESIGN_H - top);
      ctx.clip();
      const dirt = ctx.createLinearGradient(0, top, 0, DESIGN_H);
      dirt.addColorStop(0, '#dca264');
      dirt.addColorStop(.48, '#c8864d');
      dirt.addColorStop(1, '#a8693d');
      ctx.fillStyle = dirt;
      ctx.fillRect(visibleLeft, top + 10, width, DESIGN_H - top);

      // soil bands
      ctx.strokeStyle = 'rgba(124,74,38,.18)';
      ctx.lineWidth = 1;
      for (let yy = top + 38; yy < DESIGN_H; yy += 30) {
        ctx.beginPath();
        const shift = mod(Math.floor(ground.x / 37) * 11, 30);
        for (let xx = visibleLeft - 20; xx < visibleRight + 30; xx += 46) {
          ctx.moveTo(xx + shift, yy + 6);
          ctx.lineTo(xx + 18 + shift, yy + 2);
        }
        ctx.stroke();
      }
      // pebbles
      const first = Math.floor(Math.max(ground.x, run.cameraX - 30) / 34) * 34;
      for (let wx = first; wx < ground.x + ground.w; wx += 34) {
        if (wx < run.cameraX - 40) continue;
        const n = Math.abs(Math.sin(wx * 12.9898) * 43758.5453);
        const px = wx - run.cameraX + 9;
        const py = top + 51 + (n % 1) * 66;
        if (py < DESIGN_H - 9 && n % 3 > .38) {
          ctx.fillStyle = n % 2 > 1 ? 'rgba(245,213,149,.24)' : 'rgba(103,60,32,.16)';
          ctx.beginPath();
          ctx.ellipse(px, py, 2.4 + (n % 1) * 2, 1.5 + (n % 1), .2, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();

      // grass base
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(visibleLeft, top - 1, width, 17);
      ctx.fillStyle = '#78d95b';
      ctx.fillRect(visibleLeft, top - 1, width, 8);
      ctx.fillStyle = '#a1ea73';
      ctx.fillRect(visibleLeft, top - 1, width, 3);
      ctx.strokeStyle = '#2c6d34';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(visibleLeft, top + 15);
      ctx.lineTo(visibleRight, top + 15);
      ctx.stroke();

      // grass fringe
      ctx.fillStyle = '#4cab42';
      ctx.beginPath();
      for (let xx = visibleLeft - 6; xx < visibleRight + 10; xx += 24) {
        const phase = mod(Math.floor(xx / 24) * 7, 4);
        ctx.ellipse(xx + 7, top + 18, 12, 5 + phase, 0, 0, Math.PI);
      }
      ctx.fill();

      // edge shading for pits
      if (sx > -8) {
        ctx.fillStyle = 'rgba(92,50,28,.32)';
        ctx.fillRect(sx, top + 16, 5, DESIGN_H - top);
        ctx.fillStyle = '#6fcf59';
        ctx.beginPath();
        ctx.ellipse(sx + 2, top + 1, 10, 4, 0, 0, Math.PI);
        ctx.fill();
      }
      if (sx + ground.w < DESIGN_W + 8) {
        ctx.fillStyle = 'rgba(92,50,28,.32)';
        ctx.fillRect(sx + ground.w - 5, top + 16, 5, DESIGN_H - top);
        ctx.fillStyle = '#6fcf59';
        ctx.beginPath();
        ctx.ellipse(sx + ground.w - 2, top + 1, 10, 4, 0, 0, Math.PI);
        ctx.fill();
      }

      // small grass tufts and flowers
      const firstTuft = Math.ceil((run.cameraX - ground.x) / 75) * 75;
      for (let local = firstTuft; local < ground.w; local += 75) {
        const wx = ground.x + local;
        if (wx < run.cameraX - 20 || wx > run.cameraX + DESIGN_W + 20) continue;
        const n = Math.abs(Math.sin(wx * 3.17) * 12543.7) % 1;
        if (n < .66) {
          const px = wx - run.cameraX;
          ctx.strokeStyle = '#2f8241';
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, top - 1);
          ctx.quadraticCurveTo(px - 3, top - 9, px - 5, top - 10);
          ctx.moveTo(px + 4, top - 1);
          ctx.quadraticCurveTo(px + 6, top - 8, px + 9, top - 8);
          ctx.stroke();
          if (n > .46) {
            ctx.fillStyle = '#ffd95a';
            ctx.beginPath();
            ctx.arc(px + 9, top - 9, 2.1, 0, TAU);
            ctx.fill();
          }
        }
      }
    }
  }

  function drawPipes(run) {
    for (const pipe of run.pipes) {
      const sx = pipe.x - run.cameraX;
      if (sx > DESIGN_W + 100 || sx + pipe.w < -100) continue;
      const top = pipe.y;
      const bodyX = sx + 3;
      const bodyW = pipe.w - 6;

      // shadow
      ctx.fillStyle = 'rgba(33,88,46,.18)';
      ctx.beginPath();
      ctx.ellipse(sx + pipe.w / 2 + 8, GROUND_Y + 8, pipe.w * .72, 9, 0, 0, TAU);
      ctx.fill();

      // stem/body
      const bodyGrad = ctx.createLinearGradient(sx, 0, sx + pipe.w, 0);
      bodyGrad.addColorStop(0, '#2a9d3d');
      bodyGrad.addColorStop(.22, '#67d85b');
      bodyGrad.addColorStop(.48, '#32b64a');
      bodyGrad.addColorStop(1, '#14732f');
      ctx.fillStyle = bodyGrad;
      roundedRectPath(ctx, bodyX, top + 15, bodyW, pipe.h - 15, 3);
      ctx.fill();
      ctx.strokeStyle = '#155c2b';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // cap
      const capX = sx - 7;
      const capW = pipe.w + 14;
      ctx.beginPath();
      ctx.moveTo(capX + 9, top);
      ctx.lineTo(capX + capW - 9, top);
      ctx.quadraticCurveTo(capX + capW, top, capX + capW - 4, top + 8);
      ctx.lineTo(capX + capW - 6, top + 22);
      ctx.quadraticCurveTo(capX + capW - 10, top + 27, capX + capW - 17, top + 27);
      ctx.lineTo(capX + 17, top + 27);
      ctx.quadraticCurveTo(capX + 7, top + 27, capX + 5, top + 21);
      ctx.lineTo(capX + 2, top + 8);
      ctx.quadraticCurveTo(capX, top, capX + 9, top);
      ctx.closePath();
      const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
      capGrad.addColorStop(0, '#3fb84b');
      capGrad.addColorStop(.2, '#8aea6b');
      capGrad.addColorStop(.55, '#39bd4e');
      capGrad.addColorStop(.9, '#1f8736');
      capGrad.addColorStop(1, '#0d6327');
      ctx.fillStyle = capGrad;
      ctx.fill();
      ctx.strokeStyle = '#155c2b';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // highlight
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 18, top + 10, 6, 4, -.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.fillRect(sx + 13, top + 36, 5, Math.max(0, pipe.h - 52));
      ctx.fillStyle = 'rgba(10,88,33,.16)';
      ctx.fillRect(sx + pipe.w - 18, top + 32, 8, Math.max(0, pipe.h - 43));
    }
  }

  function drawBlock(block, run) {
    const sx = block.x - run.cameraX;
    if (sx > DESIGN_W + 60 || sx + block.w < -60) return;
    const bumpOffset = block.bump > 0 ? -Math.sin((block.bump / .24) * Math.PI) * 6 : 0;
    const x = sx;
    const y = block.y + bumpOffset;
    const w = block.w;
    const h = block.h;

    ctx.save();
    if (block.type === 'question' && !block.used) {
      const gold = ctx.createLinearGradient(x, y, x, y + h);
      gold.addColorStop(0, '#ffe67a');
      gold.addColorStop(.5, '#ffc73f');
      gold.addColorStop(1, '#ea9a1f');
      roundedRectPath(ctx, x, y, w, h, 5);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#6f441a';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      roundedRectPath(ctx, x + 4, y + 4, w - 8, 5, 2);
      ctx.fill();
      // rivets
      ctx.fillStyle = '#9b651c';
      for (const [dx, dy] of [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, 1.3, 0, TAU);
        ctx.fill();
      }
      // question mark
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2 + 1);
      ctx.scale(Math.sin(run.time * 1.9 + block.x) * .04 + 1, 1);
      ctx.fillStyle = '#69421b';
      ctx.font = '900 24px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.font = '900 23px "Arial Black", sans-serif';
      ctx.fillText('?', -.7, -.7);
      ctx.restore();
    } else if (block.type === 'question' && block.used) {
      roundedRectPath(ctx, x, y, w, h, 5);
      ctx.fillStyle = '#b8925e';
      ctx.fill();
      ctx.strokeStyle = '#5e4327';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      roundedRectPath(ctx, x + 4, y + 4, w - 8, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#725637';
      ctx.font = '900 22px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('·', x + w / 2, y + h / 2);
    } else {
      const brick = ctx.createLinearGradient(x, y, x, y + h);
      brick.addColorStop(0, '#d78951');
      brick.addColorStop(1, '#a85833');
      roundedRectPath(ctx, x, y, w, h, 4);
      ctx.fillStyle = brick;
      ctx.fill();
      ctx.strokeStyle = '#5e3522';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(87,44,25,.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 15);
      ctx.lineTo(x + w - 3, y + 15);
      ctx.moveTo(x + 15, y + 3);
      ctx.lineTo(x + 15, y + 15);
      ctx.moveTo(x + 8, y + 15);
      ctx.lineTo(x + 8, y + h - 3);
      ctx.moveTo(x + 24, y + 15);
      ctx.lineTo(x + 24, y + h - 3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,231,188,.22)';
      ctx.fillRect(x + 4, y + 4, w - 8, 3);
      ctx.fillStyle = 'rgba(87,44,25,.22)';
      ctx.fillRect(x + 3, y + h - 6, w - 6, 3);
    }
    ctx.restore();
  }

  function drawBlocks(run) {
    for (const block of run.blocks) drawBlock(block, run);
  }

  function drawCoins(run) {
    for (const coin of run.coinsArr) {
      if (coin.collected) continue;
      const sx = coin.x - run.cameraX;
      if (sx < -30 || sx > DESIGN_W + 30) continue;
      drawCoin(sx, coin.y, run.time, coin.phase, 1);
    }
  }

  const COIN_FRAME_COUNT = 32;
  const coinFrames = new Map();

  function coinFrame(style, frame) {
    const key = `${style}:${frame}`;
    if (coinFrames.has(key)) return coinFrames.get(key);
    const image = document.createElement('canvas');
    image.width = image.height = 80;
    const art = image.getContext('2d');
    art.setTransform(2, 0, 0, 2, 40, 40);
    const angle = frame * TAU / COIN_FRAME_COUNT;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const width = Math.max(.035, Math.abs(cosine));
    const donut = style === 'coin_donut';
    const diamond = style === 'coin_diamond';
    const star = style === 'coin_star';
    const heart = style === 'coin_heart';

    function face(x, outer, inner = 0) {
      art.beginPath();
      art.ellipse(x, 0, outer * width, outer, 0, 0, TAU);
      if (inner) art.ellipse(x, 0, inner * width, inner, 0, 0, TAU, true);
    }

    if (star || heart) {
      const starPath = (outer, inner) => {
        art.beginPath();
        for (let i = 0; i < 10; i++) {
          const radius = i % 2 === 0 ? outer : inner;
          const theta = -Math.PI / 2 + i * Math.PI / 5;
          const px = Math.cos(theta) * radius;
          const py = Math.sin(theta) * radius + .6;
          if (i === 0) art.moveTo(px, py); else art.lineTo(px, py);
        }
        art.closePath();
      };
      const heartPath = () => {
        art.beginPath();
        art.moveTo(0, 12.4);
        art.bezierCurveTo(-4.2, 8.5, -15, 2.3, -15, -5.9);
        art.bezierCurveTo(-15, -14.8, -4.2, -15.4, 0, -8.2);
        art.bezierCurveTo(4.2, -15.4, 15, -14.8, 15, -5.9);
        art.bezierCurveTo(15, 2.3, 4.2, 8.5, 0, 12.4);
        art.closePath();
      };
      const thickness = Math.abs(sine) * 5.6;
      const edgeDirection = -Math.sign(cosine) * thickness;
      for (let slice = 8; slice >= 1; slice--) {
        const offset = edgeDirection * slice / 8;
        art.save();
        art.translate(offset, 0);
        art.scale(width, 1);
        if (star) starPath(14.3, 6.5); else heartPath();
        art.fillStyle = star ? '#bd7017' : '#a22f65';
        art.fill();
        art.restore();
      }
      art.save();
      art.scale(width, 1);
      const faceShade = art.createLinearGradient(-10, -14, 10, 14);
      if (star) {
        faceShade.addColorStop(0, '#fffbd0');
        faceShade.addColorStop(.35, '#ffe45f');
        faceShade.addColorStop(.72, '#ffc53d');
        faceShade.addColorStop(1, '#f39a1e');
        starPath(14.3, 6.5);
        art.fillStyle = faceShade;
        art.fill();
        art.strokeStyle = '#9a5510';
        art.lineWidth = .95;
        art.lineJoin = 'round';
        art.stroke();
        starPath(8.6, 4.1);
        art.fillStyle = 'rgba(255,252,212,.36)';
        art.fill();
        art.strokeStyle = 'rgba(163,94,15,.42)';
        art.lineWidth = .55;
        art.stroke();
        art.beginPath();
        art.ellipse(-5.1, -5.4, 2.5, 1.25, -.55, 0, TAU);
        art.fillStyle = 'rgba(255,255,255,.75)';
        art.fill();
      } else {
        faceShade.addColorStop(0, '#fff1f8');
        faceShade.addColorStop(.24, '#ffb2d3');
        faceShade.addColorStop(.58, '#ff72ad');
        faceShade.addColorStop(1, '#e44286');
        heartPath();
        art.fillStyle = faceShade;
        art.fill();
        art.strokeStyle = '#8f2859';
        art.lineWidth = .95;
        art.lineJoin = 'round';
        art.stroke();
        art.beginPath();
        art.ellipse(-6.2, -6.3, 3.5, 1.65, -.62, 0, TAU);
        art.fillStyle = 'rgba(255,255,255,.78)';
        art.fill();
        art.beginPath();
        art.arc(7.4, -6.2, .95, 0, TAU);
        art.fillStyle = 'rgba(255,245,250,.66)';
        art.fill();
        art.beginPath();
        art.ellipse(-.5, 3.3, 5.4, 4.1, 0, 0, TAU);
        art.strokeStyle = 'rgba(255,230,241,.26)';
        art.lineWidth = .8;
        art.stroke();
      }
      art.restore();
    } else if (diamond) {
      const points = [[0, -14, 0], [12, 0, 0], [0, 14, 0], [-12, 0, 0], [0, 0, 8], [0, 0, -8]]
        .map(([x, y, z]) => [x * cosine + z * sine, y, z * cosine - x * sine]);
      const colors = ['#dffaff', '#79dcff', '#2799da', '#216bb4', '#7fdbff', '#b9f2ff', '#3aacf0', '#317bc4'];
      const faces = colors.map((color, index) => {
        const side = index % 4;
        const vertices = [points[side], points[(side + 1) % 4], points[index < 4 ? 4 : 5]];
        return { color, vertices, depth: vertices.reduce((sum, vertex) => sum + vertex[2], 0) };
      });
      for (const { color, vertices } of faces.sort((a, b) => a.depth - b.depth)) {
        art.beginPath();
        art.moveTo(vertices[0][0], vertices[0][1]);
        art.lineTo(vertices[1][0], vertices[1][1]);
        art.lineTo(vertices[2][0], vertices[2][1]);
        art.closePath();
        art.fillStyle = color;
        art.fill();
        art.strokeStyle = '#367caf';
        art.lineWidth = .45;
        art.stroke();
      }
    } else {
      const depth = Math.abs(sine) * (donut ? 9 : 6);
      const front = Math.sign(cosine) * sine * (donut ? 4.5 : 3);
      const radius = donut ? 13 : 12;
      for (let slice = 0; slice <= 14; slice++) {
        const x = front * (2 * slice / 14 - 1);
        face(x, radius, donut ? 5 : 0);
        art.fillStyle = donut ? '#a95832' : '#9c5513';
        art.fill('evenodd');
      }
      const shine = art.createLinearGradient(-7, -13, 9, 13);
      for (const [stop, color] of (donut
        ? [[0, '#ffe0eb'], [.43, '#ff96c3'], [1, '#bf3f82']]
        : [[0, '#fff3ab'], [.42, '#ffd34b'], [1, '#e9901c']])) shine.addColorStop(stop, color);
      face(front, radius, donut ? 5 : 0);
      art.fillStyle = shine;
      art.fill('evenodd');
      art.lineWidth = .8;
      art.strokeStyle = donut ? '#933451' : '#965411';
      art.stroke();
      if (width > .25 && donut) {
        for (let i = 0; i < 7; i++) {
          const theta = i * TAU / 7;
          const x = front + Math.cos(theta) * 9 * width;
          const y = Math.sin(theta) * 9;
          art.fillStyle = i % 2 ? '#fcf4a6' : '#b9f5ff';
          art.fillRect(x, y, Math.max(.7, width * 1.7), 1.2);
        }
      } else if (!donut && width > .25) {
        face(front, 9.1);
        art.strokeStyle = '#fff0a1';
        art.stroke();
        art.fillStyle = '#ab5816';
        art.fillRect(front - width, -5, width * 2.3, 10);
        art.fillStyle = '#fff0a1';
        art.fillRect(front - width * 1.4, -5, width, 9);
      }
      if (!donut && depth > 2) {
        art.strokeStyle = '#ffc052';
        art.beginPath();
        for (let y = -9; y <= 9; y += 3) {
          const edge = front - Math.sign(front) * (depth * .52 + Math.sqrt(144 - y * y) * width);
          art.moveTo(edge, y);
          art.lineTo(edge - Math.sign(front) * depth * .28, y);
        }
        art.stroke();
      }
    }
    coinFrames.set(key, image);
    return image;
  }

  function drawCoin(x, y, time, phase, scale = 1) {
    const rotation = mod(time * 3.4 + phase, TAU) / TAU;
    const frame = Math.round(rotation * COIN_FRAME_COUNT) % COIN_FRAME_COUNT;
    const image = coinFrame(state.playerData.equipped.coinFx, frame);
    ctx.drawImage(image, x - 20 * scale, y - 20 * scale, 40 * scale, 40 * scale);
  }

  function drawSpikes(run) {
    for (const spike of run.spikes) {
      const sx = spike.x - run.cameraX;
      if (sx > DESIGN_W + 60 || sx + spike.w < -60) continue;
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      // base
      ctx.fillStyle = 'rgba(33,50,66,.28)';
      ctx.beginPath();
      ctx.ellipse(spike.w / 2, 3, spike.w * .55, 4, 0, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 2; i++) {
        const x0 = i * 11;
        ctx.beginPath();
        ctx.moveTo(x0 + 1, 0);
        ctx.lineTo(x0 + 5.5, -spike.h);
        ctx.lineTo(x0 + 10, 0);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, -spike.h, 0, 0);
        grad.addColorStop(0, '#f2f7fb');
        grad.addColorStop(.45, '#b9c9d8');
        grad.addColorStop(1, '#6f8293');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#3d4c59';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = '#4b5c6b';
      ctx.fillRect(0, -2, spike.w, 4);
      ctx.restore();
    }
  }

  function drawFlyer(x, enemy, time) {
    const dead = enemy.dead;
    const flap = Math.sin(time * 11 + enemy.phase) * .55;
    ctx.save();
    ctx.translate(x, enemy.y + enemy.h / 2);
    if (dead) {
      ctx.globalAlpha = clamp(1 - enemy.squash * 1.4, 0, 1);
      ctx.rotate(enemy.squash * 3.2);
      ctx.scale(1 + enemy.squash, 1 - enemy.squash * .5);
    }
    // wings
    ctx.fillStyle = '#7b5bd6';
    ctx.strokeStyle = '#31234f';
    ctx.lineWidth = 1.8;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(flap * .7);
      ctx.beginPath();
      ctx.moveTo(7, -2);
      ctx.quadraticCurveTo(24, -16, 30, -3);
      ctx.quadraticCurveTo(22, 3, 8, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // body
    const bodyGrad = ctx.createLinearGradient(0, -14, 0, 12);
    bodyGrad.addColorStop(0, '#9a7bf0');
    bodyGrad.addColorStop(1, '#5b3eb5');
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 13, 0, 0, TAU);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = '#31234f';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // ears
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-13, -20);
    ctx.lineTo(-3, -12);
    ctx.moveTo(10, -10);
    ctx.lineTo(13, -20);
    ctx.lineTo(3, -12);
    ctx.fillStyle = '#6d4ecb';
    ctx.fill();
    // eyes
    ctx.fillStyle = dead ? '#2a2338' : '#fff9e9';
    ctx.beginPath();
    ctx.ellipse(-5, -2, 3.4, 4.1, 0, 0, TAU);
    ctx.ellipse(5, -2, 3.4, 4.1, 0, 0, TAU);
    ctx.fill();
    if (!dead) {
      ctx.fillStyle = '#2a2338';
      ctx.beginPath();
      ctx.arc(-5, -1, 1.7, 0, TAU);
      ctx.arc(5, -1, 1.7, 0, TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#ffe14e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7.5, -4.5); ctx.lineTo(-2.5, .5);
      ctx.moveTo(-2.5, -4.5); ctx.lineTo(-7.5, .5);
      ctx.moveTo(2.5, -4.5); ctx.lineTo(7.5, .5);
      ctx.moveTo(7.5, -4.5); ctx.lineTo(2.5, .5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEnemies(run) {
    for (const enemy of run.enemies) {
      const sx = enemy.x - run.cameraX;
      if (sx < -70 || sx > DESIGN_W + 70) continue;
      if (enemy.flying) drawFlyer(sx, enemy, run.time);
      else drawGoomba(sx, enemy, run.time);
    }
  }

  function drawGoomba(x, enemy, time) {
    const ground = GROUND_Y;
    const squash = enemy.dead ? clamp(enemy.squash / .18, 0, 1) : 0;
    ctx.save();
    ctx.translate(x, ground + 2);
    // shadow
    ctx.globalAlpha = .22;
    ctx.fillStyle = '#31512d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (enemy.dead) {
      ctx.globalAlpha = clamp(1 - enemy.squash * .7, 0, 1);
      ctx.scale(1 + squash * .25, .32 + squash * .15);
      ctx.translate(0, -10);
    } else {
      const bob = Math.abs(Math.sin(enemy.walkPhase)) * 2;
      ctx.translate(0, -bob);
      // feet
      const step = Math.sin(enemy.walkPhase) * 3.2;
      ctx.fillStyle = '#e9c289';
      ctx.strokeStyle = '#4e3020';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-11 + step, -3, 9, 4.3, -.08, 0, TAU);
      ctx.ellipse(11 - step, -3, 9, 4.3, .08, 0, TAU);
      ctx.fill();
      ctx.stroke();
      // body
      const bodyGrad = ctx.createLinearGradient(0, -46, 0, -4);
      bodyGrad.addColorStop(0, '#d58d4a');
      bodyGrad.addColorStop(.55, '#b56b36');
      bodyGrad.addColorStop(1, '#8e4e2b');
      ctx.beginPath();
      ctx.moveTo(-24, -7);
      ctx.bezierCurveTo(-27, -33, -16, -44, 0, -44);
      ctx.bezierCurveTo(16, -44, 27, -33, 24, -7);
      ctx.bezierCurveTo(15, -1, 8, -3, 0, -2);
      ctx.bezierCurveTo(-8, -3, -16, -1, -24, -7);
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = '#4e3020';
      ctx.lineWidth = 2.1;
      ctx.stroke();
      // face patch
      ctx.beginPath();
      ctx.ellipse(0, -19, 16, 12, 0, 0, TAU);
      ctx.fillStyle = '#f2d8a4';
      ctx.fill();
      // eyebrows
      ctx.strokeStyle = '#56331e';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, -23);
      ctx.lineTo(-4, -18);
      ctx.moveTo(13, -23);
      ctx.lineTo(4, -18);
      ctx.stroke();
      // eyes
      ctx.fillStyle = '#2a1e1a';
      ctx.beginPath();
      ctx.ellipse(-6, -15, 2.8, 3.7, -.08, 0, TAU);
      ctx.ellipse(6, -15, 2.8, 3.7, .08, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-6.8, -16.5, .9, 0, TAU);
      ctx.arc(5.2, -16.5, .9, 0, TAU);
      ctx.fill();
      // mouth / fangs
      ctx.strokeStyle = '#5c3723';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5, -8);
      ctx.quadraticCurveTo(0, -5, 5, -8);
      ctx.stroke();
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(-3, -4);
      ctx.lineTo(-1, -8);
      ctx.moveTo(6, -8);
      ctx.lineTo(3, -4);
      ctx.lineTo(1, -8);
      ctx.fill();
      // little horns/brows? no
      // body highlight
      ctx.strokeStyle = 'rgba(255,226,171,.26)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-7, -35, 11, Math.PI * 1.12, Math.PI * 1.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  function findSurfaceBelow(run, x) {
    let top = null;
    for (const ground of run.grounds) {
      if (x >= ground.x && x <= ground.x + ground.w) top = ground.top;
    }
    return top;
  }

  function drawPlayer(run) {
    const p = run.player;
    const sx = p.x - run.cameraX + p.w / 2;
    const feet = p.y + p.h + 2;
    const surface = findSurfaceBelow(run, p.x + p.w / 2);
    const distance = surface === null ? 999 : surface - (p.y + p.h);

    // shadow
    if (surface !== null && distance < 180) {
      const alpha = clamp(.25 - distance / 900, .035, .22);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#31582e';
      ctx.beginPath();
      ctx.ellipse(sx, surface + 4, 22 - clamp(distance / 24, 0, 8), 6, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (run.invincible > 0 && !run.dead && Math.floor(run.time * 16) % 2 === 0) {
      ctx.globalAlpha = .43;
    }

    // invincibility bubble
    if (run.invincible > 0 && !run.dead) {
      ctx.save();
      ctx.globalAlpha = .2 + Math.sin(run.time * 9) * .08;
      ctx.strokeStyle = '#fff4b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, p.y + p.h / 2, 34, 49, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    const blink = (run.time % 3.7) > 3.58;
    let squashX = 1;
    let squashY = 1;
    if (p.jumpPending && p.jumpAnticipation > 0) {
      squashX = 1.11;
      squashY = .88;
    } else if (p.landTimer > 0) {
      const k = clamp(p.landTimer / .1, 0, 1) * clamp(p.landStrength || 1, .35, 1);
      squashX = 1 + .14 * k;
      squashY = 1 - .14 * k;
    } else if (!p.onGround && !run.dead) {
      squashY = p.vy < 0
        ? 1 + clamp(-p.vy / 1600, 0, .08)
        : 1 + clamp(p.vy / 2400, 0, .06);
      squashX = 1 / squashY;
    }
    p.squashX = squashX;
    p.squashY = squashY;
    drawRunner(ctx, selectedAvatar(), sx, feet, {
      grounded: p.onGround,
      vy: p.vy,
      runPhase: run.runPhase,
      blink,
      hurt: run.dead || run.invincible > 1.1,
      mode: run.dead ? 'dying' : p.onGround ? 'run' : (p.vy < 0 ? 'jump' : 'fall'),
      airTime: p.airTime,
      spin: p.spin || 0,
      doubleJumped: p.doubleJumped && !p.onGround,
      squashX,
      squashY,
      artScale: 1.1,
    });
    ctx.globalAlpha = 1;

    const nickname = (state.nickname || '').trim();
    if (nickname && !run.dead) {
      ctx.save();
      ctx.font = '800 14px "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(13,27,43,.72)';
      ctx.strokeText(nickname, sx, p.y - 15);
      ctx.fillStyle = '#fff9e9';
      ctx.fillText(nickname, sx, p.y - 15);
      ctx.restore();
    }
  }

  function drawBlockCoins(run) {
    for (const slot of run.fx) {
      if (!slot.active || slot.kind !== 'blockCoin') continue;
      const alpha = clamp(slot.life / slot.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      drawCoin(slot.x - run.cameraX, slot.y, run.time, 0, .9);
      ctx.globalAlpha = 1;
    }
  }

  function drawTrails(run) {
    const trail = state.playerData.equipped.trail;
    const trailFilter = trail === 'trail_neon'
      ? 'hue-rotate(165deg) saturate(2.2) brightness(1.25)'
      : trail === 'trail_fire'
        ? 'sepia(1) saturate(2.4) brightness(1.12)'
        : trail === 'trail_star'
          ? 'brightness(1.25) saturate(1.35)'
          : trail === 'trail_leaf'
            ? 'hue-rotate(55deg) saturate(1.5) brightness(.95)'
            : trail === 'trail_aurora'
              ? 'hue-rotate(118deg) saturate(2) brightness(1.28)'
              : trail === 'trail_glacier'
                ? 'grayscale(1) brightness(1.85) sepia(1) hue-rotate(148deg) saturate(2.6)'
                : '';
    for (const slot of run.fx) {
      if (!slot.active || slot.kind !== 'trail') continue;
      const alpha = clamp(slot.life / slot.maxLife, 0, 1) * (slot.alpha || .3);
      ctx.save();
      if (trailFilter) ctx.filter = trailFilter;
      drawRunner(ctx, selectedAvatar(), slot.x - run.cameraX, slot.y, {
        grounded: slot.grounded,
        vy: slot.vy,
        runPhase: slot.runPhase,
        mode: slot.mode,
        alpha,
        squashX: slot.squashX,
        squashY: slot.squashY,
        artScale: 1.1,
      });
      ctx.restore();
    }
  }

  function drawParticles(run, layer = 'all') {
    if (layer !== 'popups') {
      for (const slot of run.fx) {
        if (!slot.active || !['particle', 'dust', 'sparkle', 'bubble', 'comet'].includes(slot.kind)) continue;
        const alpha = clamp(slot.life / slot.maxLife, 0, 1);
        const sx = slot.x - run.cameraX;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sx, slot.y);
        if (slot.kind === 'bubble') {
          const radius = slot.size * (1.25 - alpha * .42);
          ctx.globalAlpha = alpha * .9;
          ctx.rotate(Math.sin(slot.life * 5 + slot.wobble) * .16);
          ctx.fillStyle = 'rgba(255,255,255,.18)';
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = slot.color;
          ctx.lineWidth = Math.max(.8, radius * .19);
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, TAU);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.95)';
          ctx.lineWidth = Math.max(.65, radius * .17);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, radius * .63, Math.PI * 1.02, Math.PI * 1.43);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath();
          ctx.arc(radius * .46, -radius * .38, Math.max(.55, radius * .1), 0, TAU);
          ctx.fill();
          ctx.restore();
          continue;
        }
        if (slot.kind === 'comet') {
          const tail = slot.size * (8 + (1 - alpha) * 5);
          ctx.rotate(Math.atan2(slot.vy, slot.vx));
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, slot.size * 5.4);
          glow.addColorStop(0, 'rgba(255,255,255,.92)');
          glow.addColorStop(.24, slot.color);
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, slot.size * 5.4, 0, TAU);
          ctx.fill();
          const trailShade = ctx.createLinearGradient(-tail, 0, 0, 0);
          trailShade.addColorStop(0, 'rgba(255,255,255,0)');
          trailShade.addColorStop(.52, slot.color);
          trailShade.addColorStop(1, '#ffffff');
          ctx.fillStyle = trailShade;
          ctx.beginPath();
          ctx.moveTo(0, -slot.size * .86);
          ctx.quadraticCurveTo(-tail * .56, -slot.size * .25, -tail, 0);
          ctx.quadraticCurveTo(-tail * .56, slot.size * .25, 0, slot.size * .86);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, slot.size * .78, 0, TAU);
          ctx.fill();
          ctx.restore();
          continue;
        }
        ctx.rotate(slot.rotation);
        if (slot.shape === 'confetti') {
          const flutter = .26 + Math.abs(Math.cos(slot.rotation * .82 + slot.wobble)) * .74;
          ctx.scale(1, flutter);
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          ctx.roundRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h, Math.min(slot.w, slot.h) * .28);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.28)';
          ctx.fillRect(-slot.w / 2 + .7, -slot.h / 2 + .45, slot.w - 1.4, .65);
        } else if (slot.shape === 'sparkle') {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.moveTo(0, -slot.size * 2.3);
            ctx.quadraticCurveTo(slot.size * .25, -slot.size * .25, slot.size * 2.1, 0);
            ctx.quadraticCurveTo(slot.size * .25, slot.size * .25, 0, slot.size * 2.3);
            ctx.quadraticCurveTo(-slot.size * .25, slot.size * .25, -slot.size * 2.1, 0);
            ctx.quadraticCurveTo(-slot.size * .25, -slot.size * .25, 0, -slot.size * 2.3);
          }
          ctx.fill();
        } else if (slot.shape === 'star') {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.moveTo(0, -slot.size * 1.8);
            ctx.quadraticCurveTo(slot.size * .2, -slot.size * .2, slot.size * 1.6, 0);
            ctx.quadraticCurveTo(slot.size * .2, slot.size * .2, 0, slot.size * 1.8);
            ctx.quadraticCurveTo(-slot.size * .2, slot.size * .2, -slot.size * 1.6, 0);
            ctx.quadraticCurveTo(-slot.size * .2, -slot.size * .2, 0, -slot.size * 1.8);
          }
          ctx.fill();
        } else {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          ctx.arc(0, 0, slot.size, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (layer !== 'particles') {
      for (const slot of run.fx) {
        if (!slot.active) continue;
        if (slot.kind === 'speedLine') {
          const alpha = clamp(slot.life / slot.maxLife, 0, 1) * slot.alpha;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = '#fffbe8';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.shadowColor = 'rgba(255, 250, 220, .7)';
          ctx.shadowBlur = 7;
          ctx.beginPath();
          ctx.moveTo(slot.x, slot.y);
          ctx.lineTo(slot.x + slot.length, slot.y);
          ctx.stroke();
          ctx.restore();
          continue;
        }
        if (slot.kind !== 'popup') continue;
        const progress = 1 - slot.life / slot.maxLife;
        const alpha = clamp(slot.life / slot.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(slot.x - run.cameraX, slot.y);
        const popScale = 1 + easeOutCubic(progress) * .14;
        ctx.scale(popScale * slot.scale, popScale * slot.scale);
        ctx.font = '900 16px "Arial Black", "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(41,34,23,.42)';
        ctx.strokeText(slot.text, 0, 0);
        ctx.fillStyle = slot.color;
        ctx.fillText(slot.text, 0, 0);
        ctx.restore();
      }
    }
  }

  function drawConfetti(run) {
    for (const slot of run.fx) {
      if (!slot.active || slot.kind !== 'confetti') continue;
      if (slot.x < -30 || slot.x > DESIGN_W + 30 || slot.y > DESIGN_H + 20) continue;
      ctx.save();
      ctx.globalAlpha = .82;
      ctx.translate(slot.x, slot.y);
      ctx.rotate(slot.rotation);
      ctx.fillStyle = slot.color;
      ctx.fillRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h * (0.4 + Math.abs(Math.sin(slot.wobble)) * .6));
      ctx.restore();
    }
  }

  function drawInGameHints(run) {
    if (!run) return;
    if (run.goTimer > 0 && !run.dead) {
      const t = 1 - run.goTimer / .85;
      const alpha = run.goTimer > .2 ? 1 : run.goTimer / .2;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(DESIGN_W / 2, 187);
      ctx.rotate(-.035);
      const scale = .82 + easeOutCubic(Math.min(1, t * 3)) * .28;
      ctx.scale(scale, scale);
      ctx.font = '900 55px "Arial Black", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#19243b';
      ctx.strokeText('GO!', 0, 0);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#fff9e9';
      ctx.strokeText('GO!', 0, 0);
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('GO!', 0, 0);
      const jumpTip = dom.shell.classList.contains('has-touch')
        ? '点击跳跃键 · 再按一次二段跳'
        : 'SPACE 跳跃 · 再按一次二段跳';
      ctx.font = '800 15px "Microsoft YaHei UI", sans-serif';
      ctx.fillStyle = 'rgba(255,250,235,.86)';
      ctx.strokeStyle = 'rgba(25,36,59,.5)';
      ctx.lineWidth = 4;
      ctx.strokeText(jumpTip, 0, 56);
      ctx.fillText(jumpTip, 0, 56);
      ctx.restore();
    }
  }

  /* ==========================================================
     Rendering — scenes
     ========================================================== */

  function drawMenuScene(time) {
    drawBackground(state.menuCamera, time);
  }

  function drawWeather(run) {
    const weather = state.playerData.equipped.weather;
    if (weather === 'weather_none') return;
    ctx.save();
    if (weather === 'weather_snow') {
      ctx.fillStyle = 'rgba(239, 250, 255, .78)';
      for (let i = 0; i < 34; i++) {
        const x = ((i * 97 + run.time * 20) % (DESIGN_W + 80)) - 40;
        const y = (i * 61 + run.time * (22 + (i % 5) * 4)) % (DESIGN_H - 40);
        const r = .9 + (i % 4) * .55;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    } else if (weather === 'weather_rain') {
      const gutter = 64;
      const span = DESIGN_H + gutter * 2;
      for (let layer = 0; layer < 2; layer++) {
        const speed = layer ? 435 : 285;
        const length = layer ? 16 : 10;
        const drift = .26;
        ctx.strokeStyle = layer ? 'rgba(215, 240, 255, .52)' : 'rgba(173, 214, 244, .33)';
        ctx.lineWidth = layer ? 1.35 : .85;
        ctx.beginPath();
        for (let i = 0; i < (layer ? 20 : 27); i++) {
          const travel = run.time * speed + (i * 137 + layer * 193) % span;
          const pass = Math.floor(travel / span);
          const y = travel % span - gutter;
          const origin = mod((i + 1) * 137.51 + pass * 313.37 + layer * 47, DESIGN_W + gutter * 2) - gutter;
          const x = origin - y * drift;
          ctx.moveTo(x, y);
          ctx.lineTo(x - length * drift, y + length);
        }
        ctx.stroke();
      }
    } else if (weather === 'weather_petals') {
      const petalColors = ['#ffb3d1', '#ffd1e2', '#ff91bd', '#ffe0ec'];
      for (let i = 0; i < 21; i++) {
        const speed = 32 + (i % 5) * 9;
        const x = mod(i * 151.27 + run.time * (15 + i % 4 * 5), DESIGN_W + 80) - 40;
        const y = mod(i * 79.13 + run.time * speed, DESIGN_H + 36) - 18;
        const sway = Math.sin(run.time * 1.75 + i * 1.7) * 15;
        const size = 2.5 + (i % 4) * .65;
        ctx.save();
        ctx.translate(x + sway, y);
        ctx.rotate(run.time * (.62 + (i % 3) * .18) + i * .83);
        ctx.scale(1, .58 + Math.abs(Math.sin(run.time * 2.1 + i)) * .42);
        ctx.globalAlpha *= .88;
        ctx.fillStyle = petalColors[i % petalColors.length];
        ctx.beginPath();
        ctx.moveTo(0, -size * 1.4);
        ctx.bezierCurveTo(size * 1.1, -size * 1.2, size * 1.3, size * .3, 0, size * 1.35);
        ctx.bezierCurveTo(-size * 1.15, size * .5, -size * 1.2, -size * 1.1, 0, -size * 1.4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.38)';
        ctx.beginPath();
        ctx.ellipse(-size * .28, -size * .4, size * .22, size * .48, -.3, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else if (weather === 'weather_fireflies') {
      for (let i = 0; i < 20; i++) {
        const x = mod(i * 127.31 + Math.sin(run.time * .38 + i * 2.4) * 68 + run.time * (4 + i % 4), DESIGN_W + 48) - 24;
        const y = 126 + (i * 67.3 % 264) + Math.cos(run.time * .56 + i * 1.37) * 30;
        const pulse = .34 + Math.pow(Math.sin(run.time * (1.15 + i % 3 * .18) + i * 1.9), 2) * .62;
        const radius = 5.5 + (i % 3) * 2.1;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, `rgba(255,252,196,${.95 * pulse})`);
        glow.addColorStop(.24, `rgba(255,230,105,${.72 * pulse})`);
        glow.addColorStop(1, 'rgba(255,216,80,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(255,254,222,${pulse})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.15, 0, TAU);
        ctx.fill();
      }
    } else if (weather === 'weather_autumn') {
      const leafColors = ['#ffb14e', '#ff854d', '#ffd166', '#e8673c', '#ffc078'];
      for (let i = 0; i < 16; i++) {
        const x = mod(i * 157.91 + run.time * (24 + (i % 5) * 7), DESIGN_W + 90) - 45;
        const y = mod(i * 89.71 + run.time * (51 + (i % 4) * 10), DESIGN_H + 48) - 24;
        const sway = Math.sin(run.time * 1.42 + i * 1.8) * 20;
        const size = 3.5 + (i % 4) * .8;
        ctx.save();
        ctx.globalAlpha *= .9;
        ctx.translate(x + sway, y);
        ctx.rotate(run.time * (.7 + (i % 4) * .13) + i * .91);
        ctx.scale(1, .58 + Math.abs(Math.cos(run.time * 1.5 + i)) * .42);
        ctx.fillStyle = leafColors[i % leafColors.length];
        ctx.beginPath();
        ctx.moveTo(0, -size * 1.5);
        ctx.bezierCurveTo(size * .3, -size * 1.35, size * 1.2, -size * .78, size * 1.08, -size * .1);
        ctx.bezierCurveTo(size * .98, size * .55, size * .32, size * .95, 0, size * 1.32);
        ctx.bezierCurveTo(-size * .35, size * .9, -size * 1, size * .52, -size * 1.08, -size * .1);
        ctx.bezierCurveTo(-size * 1.18, -size * .77, -size * .3, -size * 1.36, 0, -size * 1.5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(128,62,20,.52)';
        ctx.lineWidth = .55;
        ctx.beginPath();
        ctx.moveTo(0, -size * 1.05);
        ctx.lineTo(0, size * 1.95);
        ctx.moveTo(0, -size * .08);
        ctx.lineTo(size * .65, -size * .58);
        ctx.moveTo(0, size * .22);
        ctx.lineTo(-size * .63, -size * .22);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawGameScene(time) {
    const run = state.run;
    if (!run) return;
    drawBackground(run.cameraX, run.time);
    drawWeather(run);
    let shakeX = 0;
    let shakeY = 0;
    if (run.shake > 0) {
      shakeX = (Math.random() - .5) * run.shake;
      shakeY = (Math.random() - .5) * run.shake;
    }
    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawGrounds(run);
    const nightGlow = nightGlowAmount();
    if (nightGlow > .02) {
      ctx.save();
      ctx.shadowColor = `rgba(255, 246, 205, ${.34 * nightGlow})`;
      ctx.shadowBlur = 7 * nightGlow;
      drawPipes(run);
      drawSpikes(run);
      drawBlocks(run);
      ctx.restore();
    } else {
      drawPipes(run);
      drawSpikes(run);
      drawBlocks(run);
    }
    if (nightGlow > .02) {
      ctx.save();
      ctx.shadowColor = `rgba(255, 214, 92, ${.46 * nightGlow})`;
      ctx.shadowBlur = 11 * nightGlow;
      drawCoins(run);
      drawBlockCoins(run);
      ctx.restore();
    } else {
      drawCoins(run);
      drawBlockCoins(run);
    }
    if (nightGlow > .02) {
      ctx.save();
      ctx.shadowColor = `rgba(255, 224, 168, ${.4 * nightGlow})`;
      ctx.shadowBlur = 9 * nightGlow;
      drawEnemies(run);
      ctx.restore();
    } else {
      drawEnemies(run);
    }
    drawParticles(run, 'particles');
    drawTrails(run);
    drawCompanions(run);
    if (!run.dead || run.deathTimer < 1.4) drawPlayer(run);
    drawParticles(run, 'popups');
    ctx.restore();
    if (run.invincible > 1.8 && !run.dead) {
      // small transient white edge cue on rescue
      ctx.save();
      ctx.strokeStyle = `rgba(255,249,224,${(run.invincible - 1.8) * .55})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, DESIGN_W - 10, DESIGN_H - 10);
      ctx.restore();
    }
    drawInGameHints(run);
    if (state.mode === 'gameover') drawConfetti(run);
  }

  function drawDyingScene(time) {
    const run = state.run;
    if (!run) return;
    drawBackground(run.cameraX, run.time);
    drawWeather(run);
    const pitDeath = run.deathReason === 'pit';
    if (pitDeath) drawPlayer(run);
    drawGrounds(run);
    const nightGlow = nightGlowAmount();
    if (nightGlow > .02) {
      ctx.save();
      ctx.shadowColor = `rgba(255, 238, 190, ${.38 * nightGlow})`;
      ctx.shadowBlur = 8 * nightGlow;
      drawPipes(run);
      drawSpikes(run);
      drawBlocks(run);
      drawEnemies(run);
      drawCoins(run);
      ctx.restore();
    } else {
      drawPipes(run);
      drawSpikes(run);
      drawBlocks(run);
      drawEnemies(run);
      drawCoins(run);
    }
    drawParticles(run, 'particles');
    if (!pitDeath && run.deathTimer < 1.5) drawPlayer(run);
    drawParticles(run, 'popups');
  }

  function renderScene(time) {
    const camera = state.mode === 'menu'
      ? state.menuCamera
      : (state.run ? state.run.cameraX : 0);
    clearCanvas();
    if (state.mode === 'menu') {
      drawMenuScene(state.menuTime);
    } else if (state.mode === 'playing' || state.mode === 'paused' || state.mode === 'gameover') {
      drawGameScene(time);
    } else if (state.mode === 'dying') {
      drawDyingScene(time);
    }
  }

  /* ==========================================================
     Input
     ========================================================== */

  function queueJump() {
    if (state.mode !== 'playing' || !state.run || state.shopOpen) return;
    const p = state.run.player;
    if (!p.jumpHeld) {
      p.jumpBuffer = Math.max(p.jumpBuffer, .14);
      p.jumpHeld = true;
    }
    audio.unlock();
  }

  function releaseJump() {
    if (!state.run) return;
    state.run.player.jumpHeld = false;
  }

  function handleKeyDown(event) {
    const key = event.key;
    const target = event.target;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

    if (state.nicknamePromptOpen) return;

    if (state.shopOpen) {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        closeShop();
      }
      return;
    }

    if (state.settingsOpen) {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        closeSettings();
      }
      return;
    }

    if (state.helpOpen) {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        closeHelp();
      }
      return;
    }

    if (state.achievementBoardOpen) {
      if (event.code === 'Escape') {
        event.preventDefault();
        closeAchievementBoard();
      }
      return;
    }

    if (state.achievementOpen) {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        closeAchievements();
      }
      return;
    }

    if (state.boardOpen) {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        closeBoard();
      }
      return;
    }

    const onButton = target && target.closest && target.closest('button');
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) {
      event.preventDefault();
    }

    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      if (event.repeat) return;
      if (state.mode === 'menu') {
        if (event.code === 'Space' && onButton) return;
        startRun();
      } else if (state.mode === 'playing') {
        queueJump();
      } else if (state.mode === 'gameover') {
        if (event.code === 'Space' && onButton) return;
        startRun();
      } else if (state.mode === 'paused') {
        resumeRun();
      }
      return;
    }

    if (event.code === 'KeyP' || event.code === 'Escape') {
      if (state.mode === 'playing') {
        event.preventDefault();
        pauseRun();
      } else if (state.mode === 'paused') {
        event.preventDefault();
        resumeRun();
      } else if (state.mode === 'gameover' && event.code === 'Escape') {
        openMenu();
      }
      return;
    }

  }

  function handleKeyUp(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      releaseJump();
    }
  }

  function setupInput() {
    document.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);

    dom.canvas.addEventListener('pointerdown', (event) => {
      if (state.mode !== 'playing') return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      queueJump();
    });
    window.addEventListener('pointerup', () => {
      if (state.mode === 'playing') releaseJump();
    });

    const jumpPress = (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (state.mode !== 'playing') return;
      dom.jumpButton.classList.add('is-pressed');
      try { dom.jumpButton.setPointerCapture(event.pointerId); } catch (error) { /* no-op */ }
      queueJump();
    };
    const jumpRelease = (event) => {
      event.preventDefault();
      dom.jumpButton.classList.remove('is-pressed');
      releaseJump();
    };
    dom.jumpButton.addEventListener('pointerdown', jumpPress);
    dom.jumpButton.addEventListener('pointerup', jumpRelease);
    dom.jumpButton.addEventListener('pointercancel', jumpRelease);
    dom.jumpButton.addEventListener('lostpointercapture', jumpRelease);
    dom.jumpButton.addEventListener('contextmenu', (event) => event.preventDefault());

    dom.startButton.addEventListener('click', () => startRun());
    dom.nicknameButton.addEventListener('click', () => {
      audio.unlock();
      audio.sfx('click');
      openNicknamePrompt();
    });
    dom.nicknameConfirmButton.addEventListener('click', () => {
      audio.unlock();
      audio.sfx('click');
      saveNickname();
    });
    dom.nicknameCancelButton.addEventListener('click', () => {
      audio.sfx('click');
      cancelNickname();
    });
    dom.nicknameInput.addEventListener('input', () => {
      dom.nicknameInput.classList.remove('is-invalid');
    });
    dom.nicknameInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        saveNickname();
      }
    });

    const openAvatarPicker = () => {
      audio.unlock();
      audio.sfx('click');
      window.open('avatars.html', 'avatarPicker');
    };
    dom.openAvatarButton.addEventListener('click', openAvatarPicker);
    dom.pauseAvatarButton.addEventListener('click', openAvatarPicker);
    window.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'avatar-selected') applyAvatarFromStorage();
    });
    window.addEventListener('storage', (event) => {
      if (!event.key) return;
      if ([STORAGE.avatar, STORAGE.custom, STORAGE.avatarImports].includes(event.key)) applyAvatarFromStorage();
    });

    dom.difficultySwitch.querySelectorAll('[data-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        audio.unlock();
        setMode(button.dataset.mode);
        button.blur();
      });
    });

    dom.boardButton.addEventListener('click', () => {
      audio.unlock();
      openBoard();
      dom.boardButton.blur();
    });
    dom.achievementButton.addEventListener('click', () => {
      audio.unlock();
      openAchievements();
      dom.achievementButton.blur();
    });
    dom.achievementCloseButton.addEventListener('click', closeAchievements);
    dom.achievementScreen.addEventListener('click', (event) => {
      if (event.target === dom.achievementScreen) closeAchievements();
    });
    dom.shopButton.addEventListener('click', openShop);
    dom.shopCloseButton.addEventListener('click', closeShop);
    dom.shopDoneButton.addEventListener('click', closeShop);
    dom.shopScreen.addEventListener('click', (event) => {
      if (event.target === dom.shopScreen) closeShop();
    });
    dom.shopTabs.addEventListener('click', (event) => {
      const button = event.target.closest('[data-shop-tab]');
      if (!button) return;
      state.shopTab = button.dataset.shopTab;
      audio.sfx('click');
      renderShop();
      dom.shopBody.scrollTop = 0;
    });
    dom.shopBody.addEventListener('click', (event) => {
      const unequip = event.target.closest('[data-shop-unequip]');
      if (unequip) {
        const item = SHOP_ITEM_MAP.get(unequip.dataset.shopUnequip);
        if (item && itemEquipped(item.category, item.id)) {
          equipItem(item.category, DEFAULT_EQUIPPED[item.category]);
          dom.shopStatus.textContent = `已取消装备「${item.name}」`;
          dom.shopBody.querySelector(`[data-shop-equip="${item.id}"]`)?.focus({ preventScroll: true });
        }
        return;
      }
      const buy = event.target.closest('[data-shop-buy]');
      const equip = event.target.closest('[data-shop-equip]');
      if (buy) {
        const item = SHOP_ITEM_MAP.get(buy.dataset.shopBuy);
        if (!item) return;
        const ok = buyItem(item.id, item.price);
        dom.shopStatus.textContent = ok ? `已购买「${item.name}」` : '金币不足，先去跑一局吧';
        if (ok) audio.sfx('coin');
        renderShop();
        return;
      }
      if (equip) {
        const item = SHOP_ITEM_MAP.get(equip.dataset.shopEquip);
        if (!item) return;
        equipItem(item.category, item.id);
        audio.sfx('click');
        renderShop();
      }
    });
    dom.achievementLeaderboardButton.addEventListener('click', () => openAchievementBoard());
    dom.achievementBoardCloseButton.addEventListener('click', closeAchievementBoard);
    dom.achievementBoardScreen.addEventListener('click', (event) => {
      if (event.target === dom.achievementBoardScreen) closeAchievementBoard();
    });
    dom.achievementBoardRefreshButton.addEventListener('click', () => {
      audio.sfx('click');
      void fetchAchievementBoard({ force: true });
    });
    dom.achievementList.addEventListener('scroll', hideAchievementTooltip, { passive: true });
    dom.settingsButton.addEventListener('click', () => openSettings());
    dom.hudSettingsButton.addEventListener('click', () => openSettings());
    dom.pauseSettingsButton.addEventListener('click', () => openSettings());
    dom.helpButton.addEventListener('click', () => openHelp());
    dom.helpCloseButton.addEventListener('click', closeHelp);
    dom.helpDoneButton.addEventListener('click', closeHelp);
    dom.helpScreen.addEventListener('click', (event) => {
      if (event.target === dom.helpScreen) closeHelp();
    });
    dom.settingsCloseButton.addEventListener('click', closeSettings);
    dom.settingsDoneButton.addEventListener('click', closeSettings);
    if (dom.dayNightToggle) dom.dayNightToggle.addEventListener('click', toggleDayNight);
    document.querySelectorAll('[data-background-preset]').forEach((button) => {
      button.addEventListener('click', () => {
        audio.unlock();
        audio.sfx('click');
        setBackgroundPreset(button.dataset.backgroundPreset);
      });
    });
    dom.settingsScreen.addEventListener('click', (event) => {
      if (event.target === dom.settingsScreen) closeSettings();
    });
    dom.wechatLoginButton.addEventListener('click', () => {
      audio.unlock();
      audio.sfx('click');
      startWechatLogin();
    });
    dom.wechatLogoutButton.addEventListener('click', () => {
      audio.unlock();
      audio.sfx('click');
      void logoutWechat();
    });
    dom.musicVolume.addEventListener('input', () => {
      audio.setMusicVolume(Number(dom.musicVolume.value) / 100);
      dom.musicVolumeValue.textContent = settingsVolumePercent(audio.musicVolume);
    });
    dom.musicVolume.addEventListener('change', () => audio.unlock());
    dom.sfxVolume.addEventListener('input', () => {
      audio.setSfxVolume(Number(dom.sfxVolume.value) / 100);
      dom.sfxVolumeValue.textContent = settingsVolumePercent(audio.sfxVolume);
    });
    dom.sfxVolume.addEventListener('change', () => {
      audio.unlock();
      if (audio.sfxVolume > 0) audio.sfx('click');
    });
    if (dom.themeSelect) {
      dom.themeSelect.addEventListener('change', () => {
        const value = ['auto', 'day', 'dusk', 'night'].includes(dom.themeSelect.value)
          ? dom.themeSelect.value
          : 'auto';
        state.themePreference = value;
        writeStore(STORAGE.theme, value);
        applyBackgroundTheme();
        audio.unlock();
        audio.sfx('click');
      });
    }
    if (dom.reduceMotionToggle) {
      dom.reduceMotionToggle.addEventListener('change', () => {
        state.reduceMotion = dom.reduceMotionToggle.checked;
        writeStore(STORAGE.reduceMotion, state.reduceMotion ? '1' : '0');
        applyBackgroundTheme();
      });
    }
    [
      dom.clearLocalBoardButton,
      dom.clearAchievementsButton,
      dom.clearBestsButton,
    ].forEach((button) => {
      button.addEventListener('click', () => {
        audio.unlock();
        handleSettingsClear(button.dataset.clear, button);
      });
    });
    dom.overBoardButton.addEventListener('click', () => openBoard());
    dom.boardCloseButton.addEventListener('click', closeBoard);
    dom.boardScreen.addEventListener('click', (event) => {
      if (event.target === dom.boardScreen) closeBoard();
    });
    dom.boardFilters.querySelectorAll('[data-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        audio.sfx('click');
        setBoardFilter(button.dataset.filter);
        button.blur();
      });
    });
    dom.boardSources.querySelectorAll('[data-source]').forEach((button) => {
      button.addEventListener('click', () => {
        audio.sfx('click');
        setBoardSource(button.dataset.source);
        button.blur();
      });
    });
    dom.boardGlobalViews.querySelectorAll('[data-global-view]').forEach((button) => {
      button.addEventListener('click', () => {
        audio.sfx('click');
        setBoardGlobalView(button.dataset.globalView);
        button.blur();
      });
    });
    dom.boardRefreshButton.addEventListener('click', () => {
      if (state.boardSource !== 'global' || state.onlineLoading) return;
      audio.sfx('click');
      flushPendingScores();
      fetchOnlineScores({ force: true });
    });
    dom.boardClearButton.addEventListener('click', clearBoard);
    dom.pauseButton.addEventListener('click', () => pauseRun());
    dom.hudAvatar.addEventListener('click', () => pauseRun());
    dom.resumeButton.addEventListener('click', () => resumeRun());
    dom.restartButton.addEventListener('click', () => {
      audio.sfx('click');
      startRun();
    });
    dom.homeButton.addEventListener('click', () => {
      audio.sfx('click');
      goHomeFromPause();
    });
    dom.retryButton.addEventListener('click', () => startRun());
    dom.changeAvatarButton.addEventListener('click', () => {
      audio.sfx('click');
      openMenu();
      window.open('avatars.html', 'avatarPicker');
    });
    dom.overHomeButton.addEventListener('click', () => {
      audio.sfx('click');
      openMenu();
    });

    dom.uploadInput.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      handleAvatarFile(file);
    });

    // drag & drop a photo right onto either custom card
    const onDrop = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const file = event.dataTransfer?.files?.[0];
      if (file) {
        handleAvatarFile(file);
      }
    };
    document.querySelectorAll('.avatar-card[data-avatar="custom"]').forEach((card) => {
      card.addEventListener('dragover', (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
      });
      card.addEventListener('drop', onDrop);
    });

    window.addEventListener('blur', () => {
      if (state.mode === 'playing') pauseRun();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') pauseRun();
    });

    window.addEventListener('resize', () => {
      resizeCanvas();
      renderScene(performance.now() / 1000);
    });
    window.addEventListener('orientationchange', () => {
      window.setTimeout(() => {
        resizeCanvas();
        renderScene(performance.now() / 1000);
      }, 280);
    });
  }

  /* ==========================================================
     Main loop
     ========================================================== */

  const FIXED_STEP = 1 / 120;

  function frame(now) {
    const nowSeconds = now / 1000;
    const dtRaw = state.lastTime ? (now - state.lastTime) / 1000 : 1 / 60;
    state.lastTime = now;
    const dt = Math.min(.05, Math.max(0, dtRaw));

    if (state.mode === 'playing' && state.run && state.run.hitStopUntil > performance.now()) {
      state.accumulator = 0;
      state.lastTime = now;
      renderScene(nowSeconds);
      window.requestAnimationFrame(frame);
      return;
    }

    if (state.mode === 'playing') {
      state.accumulator += dt;
      let steps = 0;
      while (state.accumulator >= FIXED_STEP && steps < 7) {
        updatePlaying(FIXED_STEP);
        state.accumulator -= FIXED_STEP;
        steps++;
        if (state.mode !== 'playing') break;
      }
      if (steps >= 7) state.accumulator = 0;
      if (state.mode === 'playing') updateHud(false);
    } else if (state.mode === 'dying') {
      state.accumulator += dt;
      let steps = 0;
      while (state.accumulator >= FIXED_STEP && steps < 7) {
        updateDying(FIXED_STEP);
        state.accumulator -= FIXED_STEP;
        steps++;
        if (state.mode !== 'dying') break;
      }
      if (steps >= 7) state.accumulator = 0;
      if (state.mode === 'dying') updateHud(false);
    } else if (state.mode === 'menu' || state.mode === 'gameover') {
      updateAmbient(dt);
    }

    // Combo badge decays visually even while paused (but not reset).
    if (state.run && state.mode === 'playing') {
      updateComboBadge();
    }

    renderScene(nowSeconds);

    window.requestAnimationFrame(frame);
  }

  /* ==========================================================
     Boot
     ========================================================== */

  function detectTouchDevice() {
    const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;
    const hasTouch = coarsePointer || (noHover && (navigator.maxTouchPoints || 0) > 0);
    dom.shell.classList.toggle('has-touch', hasTouch);
  }



  function init() {
    if (readStore(STORAGE.reduceMotion, null) === null && window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.reduceMotion = true;
    }
    applyBackgroundTheme();
    resizeCanvas();
    detectTouchDevice();
    clearLeaderboardOnce();
    if (window.matchMedia) {
      const query = window.matchMedia('(pointer: coarse)');
      if (query.addEventListener) query.addEventListener('change', detectTouchDevice);
    }
    AVATARS = buildAvatarList();
    loadAllAvatarImages();
    const storedAvatar = readStore(STORAGE.avatar, null);
    state.selected = AVATARS.some((avatar) => avatar.id === storedAvatar) ? storedAvatar : ((AVATARS[0] && AVATARS[0].id) || 'default');
    state.customData = readStore(STORAGE.custom, null);
    if (state.selected === 'custom' && !state.customData) state.selected = (AVATARS[0] && AVATARS[0].id) || 'default';

    refreshAvatarUI();
    refreshModeUI();
    normalizeRetiredAchievements();
    initializePlayerData();
    renderAchievements();
    renderProfileBadge();
    updateMenuBest();
    state.customImage = null;
    if (state.customData) {
      loadCustomImageData(state.customData);
    }

    // Clean up initial hidden screens for accessibility and layout.
    dom.pauseScreen.inert = true;
    dom.gameOverScreen.inert = true;
    dom.hud.inert = true;
    setHudVisible(false);
    showScreen('start');
    updateHud(true);
    setupInput();
    updateNicknameUI();
    updateDayNightUI();
    updateBackgroundPresetUI();
    initWechatAccount();
    if (!state.nickname) openNicknamePrompt();
    renderScene(performance.now() / 1000);
    window.requestAnimationFrame(frame);
    window.setTimeout(() => {
      fetchOnlineScores({ force: true });
      flushPendingScores().catch(() => {});
      void publishAchievementBoard();
    }, 600);
  }

  init();
})();

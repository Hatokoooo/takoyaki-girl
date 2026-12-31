'use strict';
/* 章魚燒少女☆出道大作戰 */
const $ = (s, r = document) => r.querySelector(s);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const yen = n => '¥' + Math.round(n).toLocaleString('en-US');
const A = n => `assets/${n}.webp`;
const stage = $('#stage'), screen = $('#screen'), modal = $('#modal'), fx = $('#fx');
let scale = 1;
/* 手機：避開底部的蘋果橫條，也避開 Claude App 右上角的按鈕 */
const probe = $('#safe'), touch = matchMedia('(pointer: coarse)').matches || /[?&]phone/.test(location.search);
function fit() {
  const W = innerWidth, H = innerHeight, cs = getComputedStyle(probe), px = k => parseFloat(cs[k]) || 0;
  let T = px('paddingTop'), L = px('paddingLeft'), R = px('paddingRight'), B = px('paddingBottom');
  const phone = touch && W > H && H < 520;
  if (phone && T < 30 && /iPhone/.test(navigator.userAgent) && H >= Math.min(screen.width, screen.height) - 2) T = 85; // 滿版但沒回報按鈕列高度
  const app = phone && T > 50; document.body.classList.toggle('app', app);
  let x, y;
  if (phone) B = Math.max(B, 14) + 8;
  else { const m = clamp(Math.min(W, H) * .036, 12, 40); T += m; B += m; L += m; R += m; } // 電腦：四周留空，才不會按到視窗邊邊
  if (app) { // 最上面一排（目標、暫停）放進返回鍵和右邊按鈕之間的空位
    const left = Math.max(L, 41) + 54, pill = W - 213; y = 34;
    scale = Math.min((H - y - B) / 720, (W - left - Math.max(R, 8)) / 1280);
    x = Math.max(left, Math.min((W - 1280 * scale) / 2, pill - 1190 * scale));
  } else { scale = Math.min((W - L - R) / 1280, (H - T - B) / 720); x = L + (W - L - R - 1280 * scale) / 2; y = T + (H - T - B - 720 * scale) / 2; }
  stage.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 300)); addEventListener('load', fit); fit();
/* 連點兩下：第一下換了畫面，第二下就不算，才不會按到新畫面上的按鈕 */
let viewAt = -1e9;
const viewed = () => { viewAt = performance.now(); }, fresh2 = () => performance.now() - viewAt < 400;
addEventListener('click', e => { if (e.detail > 1 && fresh2()) { e.stopPropagation(); e.preventDefault(); } }, true);
addEventListener('pointerdown', e => { if (fresh2()) e.stopPropagation(); }, true);
addEventListener('dblclick', e => e.preventDefault());
const pos = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };

/* ---------- 資料 ---------- */
const STEP = ['初級', '中級', '完成'], FULL = 3; // 每一項都分三個階段
const LOOKS = {
  brow: { n: '眉毛', at: 'salon', p: [300, 400, 800], d: ['先把雜毛修掉', '修出自然眉形', '溫柔細眉'], q: ['毛毛蟲瘦了一點！', '原來我的眉毛有形狀！', '原來我的眉毛這麼好看！'] },
  hair: { n: '頭髮', at: 'salon', p: [900, 1400, 3500], d: ['洗乾淨、梳順亂翹', '護髮，變得有光澤', '奶茶粉蓬鬆捲捲短髮'], q: ['梳子終於梳得過去了！', '頭髮滑滑的，好香！', '頭髮會發光耶……是我嗎？'] },
  outfit: { n: '衣服', at: 'salon', p: [1300, 2000, 5000], d: ['舊法被洗乾淨、補好', '全新的深藍法被', '海浪紋祭典紅法被'], q: ['醬汁印子不見了！', '新衣服的味道！', '穿上這件，整條街都像在辦祭典！'] },
  skin: { n: '皮膚', at: 'clinic', p: [600, 900, 2500], d: ['痘痘先消一半', '痘痘掰掰', '水煮蛋肌'], q: ['痘痘變少了！', '照鏡子不用瞇眼睛了！', '摸起來好滑，像章魚燒麵糊！'] },
  teeth: { n: '牙齒', at: 'clinic', p: [2000, 3000, 8000], d: ['縫隙變小一點', '排得整整齊齊', '甜甜微笑'], q: ['漏風變小了！', '可以大笑了！', '以後咬章魚燒不會漏餡了！'] },
  eye: { n: '眼睛', at: 'clinic', p: [2600, 4000, 10000], d: ['消水腫，睜開一點', '有精神的眼睛', '星星大眼'], q: ['好像睡飽了！', '客人的臉好清楚！', '世界變得好大好亮！'] },
  nose: { n: '鼻子', at: 'clinic', p: [5000, 8000, 20000], d: ['先把紅紅的退掉', '變得圓圓小小', '小巧鼻'], q: ['不像聖誕老公公的鹿了！', '側面有線條了！', '這是我的鼻子？好可愛！'] },
};
const GEAR = { // v：每一等的效果，第 0 個是還沒買
  fire: { n: '大火力爐', p: [500, 800, 1200], d: ['熟得快一點', '熟得更快', '職人火力，熟得最快'], v: [1, .92, .85, .78] },
  coat: { n: '不沾黏烤盤', p: [700, 1000, 1500], d: ['最佳時機長一點', '最佳時機更長', '最佳時機最長，很難焦'], v: [3.4, 3.9, 4.5, 5] },
  ice: { n: '彈珠汽水冰桶', p: [600, 900, 1300], d: ['汽水補得快一點', '可以放兩瓶', '可以放三瓶，補得最快'], v: [[1, 22], [1, 17], [2, 15], [3, 12]] },
};
const gearV = k => GEAR[k].v[S.gear[k] || 0];
const SHOPS = [
  { n: '夜市小攤', bg: 'bg-night', need: 0, ball: 60, tops: ['sauce', 'mayo', 'nori'] },
  { n: '商店街分店', bg: 'bg-arcade', need: 7, ball: 92, drink: 90, thirsty: .5, tops: ['sauce', 'mayo', 'nori', 'bonito'] },
  { n: '巨蛋前旗艦店', bg: 'bg-dome', need: 14, ball: 140, drink: 150, thirsty: .65, tops: ['sauce', 'mayo', 'nori', 'bonito'] },
];
const DAYS = [ // [目標, 秒數, 客人間隔]；第 1–6 天夜市、7–13 天商店街、14–20 天巨蛋前
  [1300, 80, 9.5], [1500, 80, 9], [1700, 85, 8.6], [1900, 85, 8.3], [2100, 90, 8], [2200, 90, 7.8],
  [2900, 90, 7.7], [3000, 90, 7.5], [3100, 95, 7.3], [3200, 95, 7.1], [3300, 95, 7], [3500, 95, 6.8], [3700, 95, 6.7],
  [5000, 95, 6.6], [5200, 95, 6.5], [5400, 100, 6.4], [5600, 100, 6.2], [5800, 100, 6.1], [6000, 105, 6], [6300, 105, 5.8],
].map(([goal, len, gap], i) => ({ goal, len, gap, max: i < 3 ? 3 : 4 }));
const LAST = DAYS.length, shopOf = i => i < 6 ? 0 : i < 13 ? 1 : 2;
const TOPS = { sauce: '醬汁', mayo: '美乃滋', nori: '海苔粉', bonito: '柴魚片' };
const DRINKS = { cola: '可樂', tea: '冰綠茶', milk: '草莓牛奶' };
const GUESTS = {
  office: { n: '上班族', pat: 44, tip: 1.1, size: [3, 5], ok: ['得救了……加班有救了', '好燙！好好吃！'], bad: ['我要趕末班車啊！'], hi: ['麻煩快一點……'] },
  granny: { n: '奶奶', pat: 72, tip: .9, size: [2, 3], ok: ['跟我年輕時吃的一樣呢', '小姑娘手真巧'], bad: ['唉唷，腳都站痠了'], hi: ['慢慢來沒關係唷'] },
  fan: { n: '偶像宅', pat: 52, tip: 1, size: [5, 6], ok: ['推了！我推這家了！', '好吃到要打 call！'], bad: ['演唱會要開始了啦！'], hi: ['大份的！要去應援！'] },
  lady: { n: '貴婦', pat: 40, tip: 1.9, size: [3, 4], ok: ['哎呀，太高雅了！', '不用找了'], bad: ['本小姐不等了！'], hi: ['聽說這裡很有名？'] },
  student: { n: '女大生', pat: 50, tip: 1.1, size: [4, 6], ok: ['拍照上傳！爆紅預定！', '太可愛了吧！'], bad: ['負評一顆星！'], hi: ['要拍美美的喔～'] },
  star: { n: '神祕帥哥', pat: 56, tip: 2.2, size: [4, 6], ok: ['妳烤的時候，在發光呢', '果然還是這個味道'], bad: ['……下次再來吧'], hi: ['老樣子，拜託了'] },
  lamb: { n: '小羊貴賓', pat: 36, tip: 2, size: [2, 4], ok: ['咩～！毛都蓬起來了！', '咩咩！這個送妳！'], bad: ['咩！！不等了！'], hi: ['咩～我肚子好餓！'] }, // 羊年 VIP：小費兩倍，還會掉金羊毛
};
/* 一天最多賺到目標的 1.4 倍，才不會太早買完；重玩過關的日子只拿一半（20 天都完成後照給） */
const capOf = i => Math.round(DAYS[i].goal * 1.4 / 50) * 50, again = i => i < S.day && S.day < LAST;
const fresh = () => ({ v: 3, money: 0, day: 0, stars: [], own: {}, gear: {}, talent: 0, buff: false, seen: {}, debut: false });
let S = fresh(), hasSave = false, mute = false;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* 無痕或沙盒：只存在這次遊戲 */ } } };
try { const s = JSON.parse(store.get('takoidol') || 'null'); if (s && s.v === 1) { const d = s.day, st = s.stars || []; s.day = d < 3 ? d * 2 : d < 6 ? 6 + Math.round((d - 3) * 2.3) : d < 9 ? 13 + Math.round((d - 6) * 2.3) : LAST; s.stars = Array.from({ length: s.day }, (_, i) => st[Math.min(8, i * 9 / LAST | 0)] || 1); s.v = 2; } if (s && s.v === 2) { for (const o of [s.own, s.gear]) for (const k in o || {}) if (o[k]) o[k] = 3; s.v = 3; } if (s && s.v === 3) { S = { ...fresh(), ...s }; hasSave = true; } } catch { /* 壞掉的存檔就重新開始 */ }
mute = store.get('takoidol-mute') === '1' || /[?&]mute/.test(location.search);
const save = () => { hasSave = true; store.set('takoidol', JSON.stringify(S)); };
const beauty = () => Object.keys(LOOKS).reduce((n, k) => n + (S.own[k] || 0), 0), MAXB = Object.keys(LOOKS).length * FULL; // 變美總階數

/* ---------- 聲音：全部即時合成 ---------- */
let ac, master;
function audio() {
  if (mute) return null;
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = .75; master.connect(ac.destination); }
  if (ac.state !== 'running' && ac.state !== 'closed') ac.resume()?.catch?.(() => {});
  return ac;
}
function tone(f, t = 0, d = .15, type = 'triangle', v = .2, slide = 0) {
  const c = audio(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + Math.max(0, t);
  o.type = type; o.frequency.setValueAtTime(f, s); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, s + d);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(master); o.start(s); o.stop(s + d + .02);
}
let nb;
function hiss(d = .35, v = .12, f = 5200, t = 0) {
  const c = audio(); if (!c) return; if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; const at = c.currentTime + Math.max(0, t); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0008, at + d); s.connect(b).connect(g).connect(master); s.start(at, Math.random() * .5, d);
}
const sfx = {
  tap: () => tone(660, 0, .07, 'sine', .15), pour: () => hiss(.45, .14, 3800), tako: () => tone(320, 0, .1, 'sine', .25, .6), flip: () => { tone(420, 0, .12, 'triangle', .2, 1.7); hiss(.2, .08); },
  pick: () => { tone(880, 0, .08); tone(1320, .06, .12); }, no: () => tone(170, 0, .16, 'square', .07), burn: () => hiss(.6, .18, 1400),
  coin: () => [988, 1319, 1760].forEach((f, i) => tone(f, i * .07, .18, 'triangle', .18)), mad: () => tone(220, 0, .35, 'sawtooth', .08, .6), top: () => tone(540, 0, .09, 'sine', .18, 1.3),
  shine: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, i * .08, .35, 'sine', .16)), bell: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * .11, .4, 'triangle', .18)), fail: () => [440, 392, 330].forEach((f, i) => tone(f, i * .18, .3, 'triangle', .16)),
};
function baa(v = .16, f = 430) { // 咩～
  const c = audio(); if (!c) return; const s = c.currentTime, d = .55, o = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .9, s); o.frequency.linearRampToValueAtTime(f, s + .1); o.frequency.linearRampToValueAtTime(f * .8, s + d); b.type = 'bandpass'; b.frequency.value = 1150; b.Q.value = 1.4;
  l.frequency.value = 11; lg.gain.value = 26; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .05); g.gain.setValueAtTime(v, s + d - .2); g.gain.linearRampToValueAtTime(0, s + d);
  o.connect(b).connect(g).connect(master); o.start(s); l.start(s); o.stop(s + d + .02); l.stop(s + d + .02);
}
const ring = () => { for (let i = 0; i < 6; i++) { tone(2093, i * .13, .3, 'sine', .13); tone(3136, i * .13, .2, 'sine', .06); } };
const mf = m => 440 * 2 ** ((m - 69) / 12);
const CH = [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67]]; // F G Em Am
let bgm = null, tense = false; // tense：快打烊了，音樂變快、升調、加鼓點
const TUNE = [ // 主旋律，一格是半拍，0 是休止
  69, 0, 72, 0, 74, 0, 72, 69, 71, 0, 74, 0, 76, 0, 74, 0, 79, 0, 76, 74, 0, 76, 0, 71, 72, 0, 0, 69, 0, 71, 72, 0,
  77, 0, 76, 0, 74, 0, 72, 74, 74, 0, 71, 0, 74, 76, 0, 79, 76, 0, 0, 79, 0, 76, 74, 0, 72, 74, 76, 0, 81, 0, 0, 0];
const kick = (t, v = .24) => tone(150, t, .13, 'sine', v, .35), clap = (t, v = .1) => { hiss(.1, v, 1800, t); hiss(.05, v * .6, 3200, t + .012); };
function music(on, bpm = 132) {
  if (bgm) { clearInterval(bgm); bgm = null; } tense = false; if (!on) return;
  let n = 0, next = 0;
  bgm = setInterval(() => {
    const c = audio(); if (!c || document.hidden) return; if (next < c.currentTime) next = c.currentTime + .05;
    while (next < c.currentTime + .3) {
      const st = 30 / (tense ? bpm * 1.28 : bpm), up = tense ? 2 : 0, ch = CH[(n / 8 | 0) % 4], t = next - c.currentTime, k = n % 8, m = TUNE[n % 64];
      const bar = n / 8 | 0, fill = bar % 8 === 7 && k >= 4;
      tone(mf(ch[0] - (k % 2 ? 12 : 24) + up), t, st * .75, 'triangle', k % 2 ? .1 : .17);
      if (k === 0 || k === 3 || k === 6) for (const x of ch.slice(1)) tone(mf(x + 12 + up), t, .12, 'triangle', .035);
      tone(mf(ch[[0, 2, 3, 2, 1, 2, 3, 1][k]] + 24 + up), t, .1, 'sine', .025);
      if (m) { tone(mf(m + up), t, st * 1.5, 'triangle', .115); tone(mf(m + 12 + up), t, st, 'sine', .045); }
      if (k % 2 === 0) kick(t, tense ? .28 : .2);
      if (k % 4 === 2) clap(t, tense ? .14 : .1);
      hiss(.035, k % 2 ? .05 : .022, 8500, t);
      if (fill) { clap(t, .08); clap(t + st / 2, .1); }
      if (bar % 8 === 0 && k === 0) hiss(.5, .05, 7000, t);
      if (tense) hiss(.03, .05, 7000, t + st / 2);
      n++; next += st;
    }
  }, 110);
}
function whistle() { // 嗶、嗶、嗶——
  const c = audio(); if (!c) return;
  for (const [t, d] of [[0, .16], [.26, .16], [.52, .85]]) {
    const s = c.currentTime + t, g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.16, s + .02); g.gain.setValueAtTime(.16, s + d - .05); g.gain.linearRampToValueAtTime(0, s + d);
    lfo.frequency.value = 34; lg.gain.value = 170; lfo.connect(lg); g.connect(master);
    for (const f of [2350, 2820]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; lg.connect(o.frequency); o.connect(g); o.start(s); o.stop(s + d + .02); }
    lfo.start(s); lfo.stop(s + d + .02); hiss(d, .05, 2600, t);
  }
}
const muteBtn = $('#mute');
const setMute = v => { mute = v; store.set('takoidol-mute', v ? '1' : '0'); muteBtn.classList.toggle('off', v); if (v && ac) { ac.close(); ac = null; nb = null; } };
muteBtn.onclick = () => { setMute(!mute); sfx.tap(); }; muteBtn.classList.toggle('off', mute);

/* ---------- 女主角：身體四選一，五官一項一項貼 ---------- */
const IMG = {};
const NAMES = ['hero-0', 'hero-1', 'hero-2', 'hero-3', 'hero-face', 'hero-b0', 'hero-b1', 'hero-b2', 'pan', 'title', 'ending', 'bg-night', 'bg-arcade', 'bg-dome', 'bg-salon', 'bg-clinic', 'bg-studio', 'comic-1', 'comic-2', 'comic-3', 'comic-4',
  'g-star-0', 'g-star-1', 'g-judge', ...[0, 1, 2, 3, 4].map(i => 'g-boss-' + i), 'f-lamb', 'f-wool', 'f-bell', ...Object.keys(GUESTS).map(k => 'p-' + k), ...['batter', 'tako', 'half', 'ball', 'burnt', 'sauce', 'mayo', 'nori', 'bonito', 'boat', 'b-sauce', 'b-mayo', 'b-nori', 'b-bonito', 'pick', 'ramune', 'd-cola', 'd-tea', 'd-milk'].map(n => 'f-' + n)];
const loadAll = cb => { let n = 0; return Promise.all(NAMES.map(k => new Promise(ok => { const i = IMG[k] = new Image(); i.onload = i.onerror = () => { cb(++n / NAMES.length); ok(); }; i.src = A(k); }))); };
const mask = draw => { const s = 8, a = document.createElement('canvas'); a.width = 864 / s; a.height = 1152 / s; const g = a.getContext('2d'); g.scale(1 / s, 1 / s); draw(g); return a; };
const oval = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const MASK = {
  skin: mask(g => { g.beginPath(); [[300, 334], [276, 346], [272, 390], [288, 420], [286, 470], [304, 505], [316, 545], [352, 594], [432, 632], [512, 594], [548, 545], [560, 505], [576, 470], [574, 420], [592, 390], [588, 346], [560, 334]].forEach(p => g.lineTo(...p)); g.fill(); }),
  brow: mask(g => { oval(g, 346, 360, 78, 30); oval(g, 518, 360, 78, 30); }),
  eye: mask(g => { oval(g, 329, 436, 67, 54); oval(g, 535, 436, 67, 54); }),
  nose: mask(g => oval(g, 431, 487, 58, 48)),
  teeth: mask(g => oval(g, 431, 566, 88, 39)),
};
const tmp = document.createElement('canvas'); tmp.width = 864; tmp.height = 1152;
// 四個階段的丸美（hero-0～3）位置完全對齊：頭髮、衣服、五官可以各自是不同階段
// hero-face：完成的臉＋短瀏海；hero-b0～2：前三階段的臉，配完成版長瀏海
function paintHero(c, own = S.own) {
  c.width = 864; c.height = 1152; const g = c.getContext('2d'), lv = k => own[k] || 0, h = lv('hair'), o = lv('outfit'), sk = lv('skin');
  const face = l => IMG[h === 3 ? (l === 3 ? 'hero-3' : 'hero-b' + l) : l === 3 ? 'hero-face' : 'hero-' + l];
  const layer = (img, cutout) => { const t = tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, 864, 1152); t.drawImage(img, 0, 0); t.globalCompositeOperation = 'destination-in'; t.imageSmoothingQuality = 'high'; cutout(t); g.drawImage(tmp, 0, 0); };
  g.drawImage(IMG['hero-' + h], 0, 0);
  if (o !== h) { g.clearRect(0, 664, 864, 488); layer(IMG['hero-' + o], t => { const l = t.createLinearGradient(0, 652, 0, 664); l.addColorStop(0, '#0000'); l.addColorStop(1, '#000'); t.fillStyle = l; t.fillRect(0, 0, 864, 1152); }); }
  const patch = (l, m) => layer(face(l), t => t.drawImage(MASK[m], 0, 0, 864, 1152));
  if (sk !== h) patch(sk, 'skin');
  for (const k of ['nose', 'teeth', 'eye', 'brow']) if (lv(k) !== sk) patch(lv(k), k);
}
const heroEl = (own) => { const d = el('<div class="hero"><canvas></canvas></div>'); paintHero($('canvas', d), own); return d; };

/* ---------- 共用畫面 ---------- */
let loop = null, onKey = null;
function show(node, key = null) { viewed(); loop = null; onKey = key; screen.replaceChildren(node); const b = node.querySelector?.('.bg, .street'); $('#back').style.backgroundImage = b ? b.style.backgroundImage : ''; modal.classList.remove('on'); modal.replaceChildren(); return node; }
const popup = node => { viewed(); modal.replaceChildren(el('<div class="veil"></div>'), node); modal.classList.add('on'); return node; };
const closeModal = () => { viewed(); modal.classList.remove('on'); modal.replaceChildren(); };
const float = (x, y, t, col) => { const f = el(`<div class="float" style="left:${x}px;top:${y}px">${t}</div>`); if (col) f.style.color = col; fx.append(f); setTimeout(() => f.remove(), 1100); };
const sparkle = (x, y, n = 10, set = '✦♥★') => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, r = rnd(50, 150), s = el(`<div class="spark">${pick([...set])}</div>`); s.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;color:${pick(['#ff5e93', '#ffc94d', '#b592f5', '#fff'])}`; fx.append(s); setTimeout(() => s.remove(), 900); } };
let last = performance.now();
requestAnimationFrame(function tick(t) { const dt = Math.min(.1, (t - last) / 1000); last = t; if (loop) loop(dt, t / 1000); requestAnimationFrame(tick); });
addEventListener('keydown', e => {
  if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
  if (e.code === 'KeyM') { muteBtn.click(); return; }
  if (onKey && onKey(e.code, e) === true) e.preventDefault();
});
addEventListener('contextmenu', e => e.preventDefault());

/* ---------- 對話 ---------- */
const WHO = { me: '丸美', star: '零', boss: '咩店長', judge: '羊評審' };
function talk(lines) {
  return new Promise(done => {
    let i = 0; const w = el('<div class="talk"><div class="box"><div class="who"></div><div class="tx"></div><div class="more">▼ 點一下繼續</div></div><button class="btn sub skip">跳過 ▶▶</button></div>'), h = heroEl(); w.prepend(h);
    const keyWas = onKey, npc = el('<img class="npc" alt="">'); w.insertBefore(npc, h.nextSibling);
    const end = () => { closeModal(); stage.classList.remove('talking'); onKey = keyWas; done(); };
    const step = () => { if (i >= lines.length) return end(); const [who, tx, img] = lines[i++]; $('.who', w).textContent = WHO[who] || who; $('.tx', w).textContent = tx; if (img) { npc.src = A(img); npc.style.display = ''; } else if (img === null || !npc.src) npc.style.display = 'none'; h.classList.toggle('dim', who !== 'me'); npc.classList.toggle('dim', who === 'me'); if (img) { npc.classList.toggle('bust', img === 'g-judge'); npc.classList.toggle('boss', img.startsWith('g-boss')); } who === 'boss' ? baa(.09, 300) : sfx.tap(); };
    w.onclick = step; $('.skip', w).onclick = e => { e.stopPropagation(); end(); };
    onKey = c => { if (c === 'Space' || c === 'Enter') { step(); return true; } if (c === 'Escape') { end(); return true; } };
    viewed(); modal.replaceChildren(w); modal.classList.add('on'); stage.classList.add('talking'); step();
  });
}
const once = async (k, lines) => { if (S.seen[k]) return; S.seen[k] = 1; save(); await talk(lines); };

/* ---------- 標題與開場 ---------- */
function title() {
  music(false);
  const n = show(el(`<div><div class="bg" style="background-image:url(${A('title')})"></div>
  <div class="logo"><svg viewBox="0 0 620 260" role="img" aria-label="章魚燒少女 出道大作戰"><g font-family="Yuanti TC,Microsoft JhengHei,PingFang TC,sans-serif" font-weight="900" text-anchor="middle" stroke-linejoin="round" paint-order="stroke">
  <g transform="rotate(-4 310 100)"><text x="310" y="112" font-size="112" fill="#ff5e93" stroke="#4a2436" stroke-width="30">章魚燒少女</text><text x="310" y="112" font-size="112" fill="#ff5e93" stroke="#fff" stroke-width="17">章魚燒少女</text></g>
  <g transform="rotate(-4 310 190)"><text x="318" y="206" font-size="62" fill="#ffc94d" stroke="#4a2436" stroke-width="22">☆出道大作戰☆</text><text x="318" y="206" font-size="62" fill="#fff" stroke="#ec3f78" stroke-width="11">☆出道大作戰☆</text></g></g></svg></div>
  <img class="t-boss" src="${A('g-boss-4')}" alt=""><div class="t-lamb" style="background-image:url(${A('p-lamb')})"></div>
  <div class="menu">${hasSave ? '<button class="btn" data-a="go">繼續遊戲</button>' : ''}<button class="btn ${hasSave ? 'sub' : ''}" data-a="new">${hasSave ? '從頭開始' : '開始遊戲'}</button><button class="btn sub" data-a="how">怎麼玩</button></div>
  <div class="foot">打工用滑鼠點・節奏遊戲用鍵盤 Q W E R・會自動存檔</div></div>`));
  n.onclick = e => {
    const a = e.target.dataset.a; if (!a) return; sfx.bell();
    if (a === 'go') hub(); if (a === 'how') how();
    if (a === 'new') { const start = () => { S = fresh(); save(); comic(); }; if (!hasSave) return start(); const d = popup(el('<div class="panel dlg"><h2>要從頭開始嗎？</h2><p>現在的存檔會被蓋掉，錢和變漂亮的進度都會歸零。</p><div class="row"><button class="btn sub" data-n>先不要</button><button class="btn" data-y>從頭開始</button></div></div>')); $('[data-n]', d).onclick = closeModal; $('[data-y]', d).onclick = start; }
  };
}
function how() {
  const d = popup(el(`<div class="panel dlg" style="width:820px"><h2>怎麼玩</h2><div class="keys">
  <b>① 煎</b><span>點烤盤空格倒麵糊 → 再點放章魚 → 發光時點一下翻面 → 再發光就夾起來。按住滑鼠滑過去可以一次弄好幾顆！</span>
  <b>② 選客人</b><span>點客人，看他要幾顆、加什麼料。</span>
  <b>③ 加料</b><span>點醬料瓶，要跟客人的單子一樣。</span>
  <b>飲料</b><span>第二、三間店的客人可能會加點飲料，單子上有就點那一杯。</span>
  <b>④ 上菜</b><span>點「上菜」（或再點一次客人）。越快、越剛好，小費越多。</span>
  <b>彈珠汽水</b><span>客人快生氣時點一下汽水請他喝，耐心會恢復。</span>
  <b>小羊貴賓</b><span>羊年特別來賓！等不久，但小費兩倍，做對還會送金羊毛（才藝 +1）。</span>
  <b>咩店長的鈴</b><span>最後 20 秒咩店長會搖鈴，小費全部多 20%！</span>
  <b>20 天</b><span>夜市小攤 6 天、商店街 7 天、巨蛋前 7 天。每天賺的錢有上限，賺滿就等明天！</span>
  <b>變漂亮</b><span>賺到的錢拿去沙龍和診所。變漂亮才能去更好的店，全部完成就能參加甄選！</span><b>節奏遊戲</b><span>只有練習和甄選用鍵盤：小羊落到圈圈時，按下面寫的 Q W E R。</span></div><button class="btn">知道了</button></div>`)); $('.btn', d).onclick = () => { sfx.tap(); closeModal(); };
}
function comic() {
  const tx = ['我叫丸美，20 歲。從小就一直夢想當偶像！', '可是天生長得不好看，跳舞又像章魚打結……', '只有唱歌，我真的唱得很好！', '決定了！去咩咩章魚燒打工存錢，我一定要出道！'];
  const n = show(el(`<div class="comic">${tx.map((t, i) => `<div class="p" style="left:${27 + i * 310}px;background-image:url(${A('comic-' + (i + 1))})"><div class="say">${t}</div></div>`).join('')}<button class="btn next">下一格 ▶</button></div>`));
  let i = 0; const b = $('.next', n), step = () => { if (i < 4) { n.children[i++].classList.add('on'); sfx.top(); if (i === 4) b.textContent = '去打工！'; } else hub(); };
  n.onclick = step; onKey = c => { if (c === 'Space' || c === 'Enter') { step(); return true; } }; step();
}

/* ---------- 主畫面 ---------- */
const purse = () => `<div class="purse"><div class="pill">存款 <em>${yen(S.money)}</em></div><div class="pill day">${S.day >= LAST ? `${LAST} 天全部完成！` : `第 <em>${S.day + 1}</em> 天<small>／共 ${LAST} 天</small>`}</div></div>`;
const heroFrame = () => { const f = el(`<div class="frame"><div class="namebar"><b>丸美</b>　<small>變美 ${beauty()}/${MAXB}・才藝 ${S.talent}/100</small><div class="bar"><i style="width:${beauty() / MAXB * 100}%"></i></div><div class="bar t"><i style="width:${S.talent}%"></i></div></div></div>`); f.prepend(heroEl()); return f; };
function hub() {
  music(true, 122); const d = Math.min(S.day, LAST - 1), sh = SHOPS[shopOf(d)], b = beauty(), lock = b < sh.need, ready = b === MAXB && S.day >= LAST;
  const n = show(el(`<div><div class="bg tone" style="background-image:url(${A(sh.bg)});filter:saturate(.8) brightness(1.08)"></div>${purse()}<div class="cards">
   <button class="card wide" data-a="work" style="background-image:url(${A(sh.bg)})"><span>${S.day >= LAST ? '章魚燒店（自由打工）' : lock ? '下一站：' + sh.n : `去打工　第 ${d + 1} 天・${sh.n}`}<small>${S.day >= LAST ? '選一天來賺錢' : lock ? `變美要到 ${sh.need} 階才能去（現在 ${b} 階）・點這裡可以重玩之前的日子` : `今天目標 ${yen(DAYS[d].goal)}・最多賺 ${yen(capOf(d))}`}</small></span>${S.buff ? '<span class="tag">活力滿滿！煎更快</span>' : ''}</button>
   <button class="card" data-a="salon" style="background-image:url(${A('bg-salon')})"><span>美容沙龍<small>眉毛・頭髮・衣服</small></span></button>
   <button class="card" data-a="clinic" style="background-image:url(${A('bg-clinic')})"><span>整形診所<small>皮膚・牙齒・眼睛・鼻子</small></span></button>
   <button class="card" data-a="lesson" style="background-image:url(${A('bg-studio')})"><span>偶像練習室　${yen(400)}<small>節奏遊戲：才藝上升，隔天煎更快</small></span></button>
   <button class="card" data-a="gear" style="background-image:url(${A('pan')})"><span>廚具行<small>大火力爐・不沾烤盤・冰桶</small></span></button>
   <button class="btn" data-a="audition" style="grid-column:1/3" ${ready ? '' : 'disabled'}>${ready ? '★ 參加羊年新人偶像甄選！ ★' : `羊年新人偶像甄選（還差：${[b < MAXB ? `變美 ${MAXB - b} 階` : '', S.day < LAST ? `打工 ${LAST - S.day} 天` : ''].filter(Boolean).join('、')}）`}</button>
  </div><button class="btn sub back" data-a="title" style="font-size:17px;padding:7px 16px;bottom:14px;left:44px;right:auto">回標題</button></div>`));
  n.append(heroFrame());
  n.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; sfx.tap();
    if (a === 'work') { if (lock || S.day >= LAST) chooseDay(); else shift(d); }
    if (a === 'salon' || a === 'clinic') parlor(a); if (a === 'gear') gear(); if (a === 'title') title();
    if (a === 'lesson') { if (S.money < 400) return note('學費要 ¥400，先去打工吧！'); S.money -= 400; save(); rhythm(false); }
    if (a === 'audition') audition();
  };
  story();
}
async function story() {
  await once('start', [['boss', '咩～新來的？我是咩店長。我們店只看一件事：章魚燒烤得好不好。', 'g-boss-0'], ['me', '（店、店長是羊！？）是！我會拚命烤的！（等我有錢，就去變漂亮！）']]);
  await once('sheep', [['boss', '今年是羊年，小羊貴賓會來捧場。牠們性子急，但小費是兩倍，還會送金羊毛！', 'g-boss-4'], ['boss', '打烊前 20 秒我會搖鈴，那時候小費多兩成。拚一下，咩！', 'g-boss-1'], ['me', '收集金羊毛，才藝也會進步……好，衝了！']]);
  if (S.day >= 1) await once('star', [['神祕帥哥', '一份章魚燒。……妳烤的時候，表情很棒呢。', 'g-star-0'], ['me', '咦、咦咦？我、我嗎？（帥、帥到看不清楚……）'], ['star', '我叫零。以後會常來。', 'g-star-1']]);
  if (S.day >= 3) await once('sing', [['boss', '咩？妳收攤的時候在哼歌？……再唱一次。毛都豎起來了！', 'g-boss-3'], ['me', '唱歌是我唯一會的事……跳舞就完全不行。'], ['boss', '不會就練！去練習室，跟著小羊的節拍動起來，咩！', 'g-boss-2']]);
  if (S.day >= 6) await once('shop1', [['boss', '咩哈哈，生意變好了！商店街要開分店，妳去當招牌……不過先把自己打理一下！', 'g-boss-2'], ['me', '變美到 7 階就能去了！加油，丸美！']]);
  if (S.day >= 6 && beauty() >= 7) await once('drink', [['boss', '商店街分店開始賣飲料囉！客人單子上如果有飲料，記得一起給他，咩。', 'g-boss-4'], ['me', '可樂、冰綠茶、草莓牛奶……好，不會拿錯的！']]);
  if (S.day >= 10) await once('half', [['star', '第十天了呢。妳剛剛哼的歌……是自己寫的？', 'g-star-0'], ['me', '啊！被聽到了！（好想躲進烤盤裡）'], ['star', '聲音很漂亮。別停下來。', 'g-star-1']]);
  if (S.day >= 13) await once('shop2', [['star', '巨蛋前要開旗艦店？那裡……是偶像們開演唱會的地方。', 'g-star-0'], ['me', '我總有一天，也要站上那個舞台！'], ['star', '嗯。我在上面等妳。', 'g-star-1'], ['me', '……上、上面？']]);
  if (S.day >= 17) await once('soon', [['boss', '只剩最後三天了！打完這三天、變美全部完成，就能去甄選，咩！', 'g-boss-1'], ['me', '腳步也不會再打結了。我準備好了！']]);
  if (beauty() === MAXB) await once('pretty', [['me', '鏡子裡的人……真的是我嗎？'], ['star', '變漂亮了呢。不過，我最喜歡的，還是妳烤章魚燒時的笑容。', 'g-star-0'], ['me', '零先生……（心跳加速）']]);
}
const note = t => { const d = popup(el(`<div class="panel dlg" style="width:480px"><p style="font-size:22px">${t}</p><div class="row"><button class="btn">好</button></div></div>`)); $('.btn', d).onclick = closeModal; sfx.no(); };
function chooseDay() {
  const d = popup(el(`<div class="panel dlg"><h2>要去哪一天打工？</h2><p>${S.day < LAST ? '已經完成的日子可以重玩，賺到的錢拿一半。' : '20 天都完成了！重玩可以拿到全部的錢。'}<br>1–6 天夜市小攤・7–13 天商店街分店・14–20 天巨蛋前旗艦店</p><div class="days">${DAYS.map((x, i) => `<button class="btn ${i < S.day ? 'sub' : ''}" data-d="${i}" ${i < S.day ? '' : 'disabled'}>第 ${i + 1} 天<small>${i < S.day ? '★'.repeat(S.stars[i] || 1) : '未開放'}</small></button>`).join('')}</div><div class="row"><button class="btn sub" data-x>返回</button></div></div>`));
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('x' in b.dataset) return closeModal(); if (b.dataset.d) shift(+b.dataset.d); };
}

/* ---------- 變漂亮／廚具行 ---------- */
const dots = l => `<i class="dots">${[0, 1, 2].map(i => `<b class="${i < l ? 'on' : ''}"></b>`).join('')}</i>`;
const stepItem = (v, k, l) => `<div class="item ${l === FULL ? 'own' : ''}"><div>${v.n}${dots(l)}<small>${l === FULL ? v.d[2] : '下一階：' + v.d[l]}</small></div><button class="btn" data-k="${k}" ${l === FULL || S.money < v.p[l] ? 'disabled' : ''}>${l === FULL ? '全部完成 ♥' : `${STEP[l]}　${yen(v.p[l])}`}</button></div>`;
const buy = (list, own, k) => { const l = own[k] || 0; if (!list[k] || l >= FULL || S.money < list[k].p[l]) return -1; S.money -= list[k].p[l]; own[k] = l + 1; save(); return l; }; // 回傳剛買到第幾階
function parlor(at) {
  const name = at === 'salon' ? '美容沙龍' : '整形診所', key = c => { if (c === 'Escape') hub(); };
  const n = show(el(`<div><div class="bg tone" style="background-image:url(${A('bg-' + at)})"></div>${purse()}<div class="panel shop"><h2>${name}</h2><p>${at === 'salon' ? '歡迎光臨～今天想要變成什麼樣子呢？' : '別緊張，睡一覺起來就好了喔。'}</p>
   ${Object.keys(LOOKS).filter(k => LOOKS[k].at === at).map(k => stepItem(LOOKS[k], k, S.own[k] || 0)).join('')}</div><button class="btn sub back">回街上</button></div>`), key);
  n.append(heroFrame()); $('.back', n).onclick = () => { sfx.tap(); hub(); };
  n.onclick = e => { const k = e.target.dataset.k, l = buy(LOOKS, S.own, k); if (l < 0) return; parlor(at); const fl = el('<div class="flash"></div>'); setTimeout(() => fl.remove(), 600); screen.firstChild.append(fl, el(`<div class="quip">「${LOOKS[k].q[l]}」</div>`)); sparkle(260, 330, 12 + l * 10); sfx.shine(); };
}
function gear() {
  const n = show(el(`<div><div class="bg" style="background-image:url(${A('pan')});filter:brightness(1.6) saturate(.7)"></div>${purse()}<div class="panel shop"><h2>廚具行</h2><p>工欲善其事，必先利其器！</p>${Object.keys(GEAR).map(k => stepItem(GEAR[k], k, S.gear[k] || 0)).join('')}</div><button class="btn sub back">回街上</button></div>`), c => { if (c === 'Escape') hub(); });
  n.append(heroFrame()); $('.back', n).onclick = () => { sfx.tap(); hub(); };
  n.onclick = e => { if (buy(GEAR, S.gear, e.target.dataset.k) < 0) return; gear(); sparkle(880, 300, 14); sfx.coin(); };
}

/* ---------- 營業 ---------- */
let G = null; // 目前這一天（測試也會讀）
function shift(di) {
  const D = DAYS[di], CAP = capOf(di), si = shopOf(di), sh = SHOPS[si], allowed = di === 0 ? ['sauce', 'mayo'] : sh.tops;
  const speed = gearV('fire') * (S.buff ? .85 : 1), C1 = 3.4 * speed, C2 = 2.7 * speed, WIN = gearV('coat'), LATE = 3;
  const g = G = { di, t: D.len, earn: 0, guests: [null, null, null, null], sel: -1, cells: [], stock: [], tops: new Set(), drink: '', combo: 0, best: 0, served: 0, lost: 0, perfect: 0, balls: 0, burnt: 0, ram: 1, ramT: 0, next: .4, star: di > 0, lamb: si < 1 ? [.72] : [.78, .38], wool: 0, paused: false, over: false, C1, C2 };
  S.buff = false; save();
  const n = show(el(`<div><div class="street" style="background-image:url(${A(sh.bg)})"></div><div class="walkers"></div>
   <div class="hud"><div class="pill day">第 <em>${di + 1}</em> 天<small>／${LAST}</small></div><div class="clock" title="打烊時間"><i></i></div><div class="goal"><i></i><b></b></div><div class="rush"><img src="${A('f-bell')}" alt="">小費 +20%</div><div style="flex:1"></div><button class="pill" data-a="pause" title="暫停">暫停</button></div>
   <div class="gs"></div><div class="counter"></div><div class="hint"></div>
   <div class="tray ${sh.drink ? 'd' : ''}"><div class="lab"><span>做好的章魚燒</span><span class="sn"></span></div><div class="stock">${'<div></div>'.repeat(12)}</div><button class="ram" data-a="ram"><img src="${A('f-ramune')}" alt=""><span></span></button><div class="combo"></div>${sh.drink ? `<div class="drinks">${Object.keys(DRINKS).map(k => `<button class="top" data-d="${k}"><img src="${A('f-d-' + k)}" alt="">${DRINKS[k]}</button>`).join('')}</div>` : ''}</div>
   <div class="pan"><div class="in" style="background-image:url(${A('pan')})"></div></div>
   <div class="tray r"><div class="lab"><span class="for">先點一位客人</span></div><div class="boat"><img src="${A('f-boat')}" alt=""><div class="bs"></div><img class="cup" alt=""></div><button class="btn serve" data-a="serve">上菜</button>
   <div class="tops">${Object.keys(TOPS).map(k => `<button class="top" data-t="${k}" ${allowed.includes(k) ? '' : 'disabled'}><img src="${A('f-b-' + k)}" alt="">${TOPS[k]}</button>`).join('')}</div></div></div>`));
  const Q = s => $(s, n), pan = Q('.pan'), gs = Q('.gs'), hint = Q('.hint');
  music(true, 132 + si * 6);
  { const b = el(`<div class="daycard"><b>第 ${di + 1} 天</b><span>${sh.n}・目標 ${yen(D.goal)}・最多 ${yen(CAP)}</span></div>`); n.append(b); setTimeout(() => b.remove(), 2200); }

  /* 全身圖：一條五格（站、走、走、開心、生氣） */
  const body = (type, h) => { const i = IMG['p-' + type], w = h * i.naturalWidth / 5 / i.naturalHeight; return `<div class="g" style="width:${w.toFixed(1)}px;height:${h}px;margin-left:${(-w / 2).toFixed(1)}px;background-image:url(${A('p-' + type)})"></div>`; };
  const pose = (o, k) => { if (o.pose !== k) { o.pose = k; o.g.style.backgroundPositionX = k * 25 + '%'; } };

  /* 路人在後面走來走去 */
  const crowd = [...Object.keys(GUESTS)].filter(k => k !== 'star').sort(() => Math.random() - .5);
  const walkers = crowd.map((k, i) => { const h = Math.round(rnd(118, 150)), w = { x: i * 290 + rnd(0, 120), v: rnd(24, 48) * (i % 2 ? 1 : -1), p: rnd(0, 6) }; w.e = el(`<div class="walker" style="top:${Math.round(222 + h * .9)}px">${body(k, h)}</div>`); w.g = $('.g', w.e); Q('.walkers').append(w.e); return w; }).sort((a, b) => a.e.offsetTop - b.e.offsetTop);

  /* 烤盤 */
  for (let i = 0; i < 12; i++) { const e = el(`<div class="cell" data-c="${i}" style="left:${[16.84, 38.98, 61.11, 83.25][i % 4]}%;top:${[20.7, 50.1, 79.6][i / 4 | 0]}%"><img alt=""><div class="ring"></div><div class="tip"></div></div>`); pan.append(e); g.cells.push({ s: 0, t: 0, q: 0, e, im: $('img', e), ring: $('.ring', e), tip: $('.tip', e), k: '' }); }
  const want = c => { // 這一格現在能做什麼
    if (c.s === 0) return 'pour'; if (c.s === 1) return 'tako'; if (c.s === 4) return 'toss';
    if (c.s === 2) return c.t >= C1 ? 'flip' : ''; if (c.s === 3) return c.t >= C2 ? 'pick' : ''; return '';
  };
  const cellXY = i => [pan.offsetLeft + g.cells[i].e.offsetLeft + 44, pan.offsetTop + g.cells[i].e.offsetTop + 44];
  function act(i, only) {
    const c = g.cells[i], w = want(c); if (g.over || g.paused) return ''; if (!w) { if (!only) { sfx.no(); float(...cellXY(i), '還沒熟', '#7a5a68'); } return ''; } if (only && w !== only) return '';
    if (w === 'pour') { c.s = 1; c.t = 0; sfx.pour(); } else if (w === 'tako') { c.s = 2; sfx.tako(); }
    else if (w === 'flip') { c.q = c.t < C1 + WIN ? 1 : .55; c.s = 3; c.t = 0; sfx.flip(); if (c.q === 1) float(...cellXY(i), '漂亮！'); c.im.classList.remove('flip'); void c.im.offsetWidth; c.im.classList.add('flip'); }
    else if (w === 'pick') {
      if (g.stock.length >= 12) { float(...cellXY(i), '保溫盤滿了', '#7a5a68'); return ''; }
      const q = (c.q + (c.t < C2 + WIN ? 1 : .55)) / 2; g.stock.push(q); g.balls++; if (q === 1) { g.perfect++; float(...cellXY(i), '完美★', '#ff9d00'); } sfx.pick();
      const [x, y] = cellXY(i), f = el(`<img class="fly" src="${A('f-ball')}" style="left:${x}px;top:${y}px">`); fx.append(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = 60 + (g.stock.length - 1) % 6 * 62 + 'px'; f.style.top = '500px'; })); setTimeout(() => f.remove(), 330); c.s = 0; c.t = 0;
      setTimeout(() => g === G && ui(), 300);
    } else if (w === 'toss') { c.s = 0; c.t = 0; sfx.tap(); }
    return w;
  }
  const drags = new Map(); // 每根手指各自記錄
  const cellAt = (x, y) => { // 找最近的洞，點在洞旁邊也算
    const r = pan.getBoundingClientRect(), px = (x - r.left) / r.width * 100, py = (y - r.top) / r.height * 100; if (px < -3 || px > 103 || py < -4 || py > 102) return -1;
    return clamp(Math.round((py - 20.7) / 29.45), 0, 2) * 4 + clamp(Math.round((px - 16.84) / 22.14), 0, 3);
  };
  const PREP = ['pour', 'tako'];
  function touchCell(d, i, first) { // 一次滑動：備料（倒、放）和起鍋（翻、夾）分開，才不會夾完又倒
    if (i < 0 || d.seen.has(i)) return; const w = want(g.cells[i]); if (w && d.kind && d.kind !== (PREP.includes(w) ? 1 : 2)) return;
    d.seen.add(i); const c = g.cells[i];
    if (!w && (c.s === 2 && c.t > C1 - .7 || c.s === 3 && c.t > C2 - .7)) { c.auto = true; d.kind ||= 2; return; } // 早一點點按，熟了自動做
    if (!w && !first) return; if (act(i)) d.kind ||= PREP.includes(w) ? 1 : 2;
  }
  pan.onpointerdown = e => { e.preventDefault(); const d = { seen: new Set(), kind: 0, x: e.clientX, y: e.clientY }; drags.set(e.pointerId, d); touchCell(d, cellAt(e.clientX, e.clientY), true); };
  n.onpointermove = e => { const d = drags.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, N = Math.ceil(Math.hypot(dx, dy) / (24 * scale)); for (let s = 1; s <= N; s++) touchCell(d, cellAt(d.x + dx * s / N, d.y + dy * s / N)); d.x = e.clientX; d.y = e.clientY; };
  n.onpointerup = n.onpointercancel = e => { drags.delete(e.pointerId); };

  /* 客人 */
  const say = (o, t, ms = 1700) => { $('.bub', o.e)?.remove(); const b = el(`<div class="bub">${t}</div>`); o.e.append(b); setTimeout(() => b.remove(), ms); };
  const face = (o, k) => { o.face = k; };
  function spawn() {
    const free = g.guests.map((x, i) => x || i >= D.max ? -1 : i).filter(i => i >= 0); if (!free.length) return false;
    const slot = pick(free), types = di < 1 ? ['office', 'granny', 'student'] : si < 1 ? ['office', 'granny', 'student', 'fan'] : ['office', 'granny', 'student', 'fan', 'lady'];
    let type = pick(types.filter(k => !g.guests.some(x => x && x.type === k)).concat(types.slice(0, 1))); if (g.star && g.t < D.len * .6) { g.star = false; type = 'star'; } else if (g.lamb.length && g.t < D.len * g.lamb[0]) { g.lamb.shift(); type = 'lamb'; baa(); }
    const T = GUESTS[type], size = Math.max(2, Math.round(rnd(...T.size)) - (di === 0 ? 1 : 0)), tops = allowed.filter(k => Math.random() < (k === 'sauce' ? .88 : .52)); if (!tops.length || type === 'lamb') tops.splice(0, 9, 'sauce');
    const drink = type !== 'lamb' && sh.drink && Math.random() < sh.thirsty ? pick(Object.keys(DRINKS)) : '';
    const pat = T.pat * (1.25 - di * .0105), left = slot < D.max / 2, x0 = 30 + slot * (D.max === 3 ? 400 : 313);
    const o = { slot, type, size, tops, drink, pat, left: pat, face: 0, st: 'come', x: left ? -(x0 + 320) : 1320 - x0, tx: 0, wait: rnd(1, 3), dir: left ? 1 : -1, ph: 0, jump: 0 };
    o.e = el(`<button class="guest" style="left:${x0}px" data-g="${slot}" aria-label="${T.n}"><div class="foot-s"></div><div class="wk">${body(type, type === 'lamb' ? 212 : 246)}</div><div class="ticket ${type === 'lamb' ? 'vip' : ''}" style="visibility:hidden"><div class="o"><img src="${A('f-ball')}" alt="">×${size}${tops.map(k => `<img class="n" src="${A('f-b-' + k)}" alt="${TOPS[k]}">`).join('')}${drink ? `<img class="n" src="${A('f-d-' + drink)}" alt="${DRINKS[drink]}">` : ''}</div><div class="pat"><i></i></div></div></button>`);
    o.g = $('.g', o.e); o.w = $('.wk', o.e); o.tk = $('.ticket', o.e); o.sh = $('.foot-s', o.e); gs.append(o.e); g.guests[slot] = o; return true;
  }
  const leave = (o, mood) => { o.st = 'go'; o.dir = o.slot < 2 ? -1 : 1; o.tx = o.dir * 1400; face(o, mood); $('.ticket', o.e).style.visibility = 'hidden'; g.guests[o.slot] = null; if (g.sel === o.slot) { g.sel = -1; g.tops.clear(); g.drink = ''; } gone.push(o); };
  const gone = [];
  function moveGuest(o, dt) { // 走路、踱步、東張西望、跳跳
    const mad = o.face === 2, sp = o.st === 'pace' ? (mad ? 85 : 38) : o.st === 'go' ? 330 : 400, dx = o.tx - o.x, walk = Math.abs(dx) > 2;
    if (o.hold > 0) o.hold -= dt; else if (walk) { o.dir = Math.sign(dx); o.x += o.dir * Math.min(Math.abs(dx), sp * dt); o.ph += dt * (o.st === 'pace' ? (mad ? 13 : 7) : 12); }
    else if (o.st === 'come') { o.st = 'pace'; o.dir = 1; $('.ticket', o.e).style.visibility = ''; say(o, pick(GUESTS[o.type].hi)); if (g.sel < 0) select(o.slot); }
    else if (o.st === 'pace') { o.wait -= dt; if (o.wait <= 0) { o.wait = mad ? rnd(.2, .7) : rnd(1.2, 3.6); if (Math.random() < .3) o.dir *= -1; else o.tx = rnd(-62, 62); } }
    if (o.jump > 0) o.jump -= dt;
    const hop = o.jump > 0 ? Math.abs(Math.sin(o.jump * 9)) * 34 : 0, step = walk && !(o.hold > 0) ? Math.abs(Math.sin(o.ph)) * (o.st === 'pace' ? 5 : 11) : 0, sway = walk ? Math.sin(o.ph) * 2.2 : Math.sin(performance.now() / 700 + o.slot * 2) * 1.1, br = 1 + Math.sin(performance.now() / 520 + o.slot) * .007;
    const moving = walk && !(o.hold > 0); pose(o, o.jump > 0 || (o.face === 1 && !moving) ? 3 : o.face === 2 && (o.st === 'pace' || !moving) ? 4 : moving ? (Math.sin(o.ph) > 0 ? 1 : 2) : 0);
    o.w.style.transform = `translate(${o.x.toFixed(1)}px,${(-hop - step).toFixed(1)}px) rotate(${sway.toFixed(2)}deg) scale(${o.dir},${br.toFixed(4)})`;
    o.sh.style.transform = `translateX(${o.x.toFixed(1)}px) scale(${(1 - hop / 90).toFixed(2)})`; if (o.st === 'pace') o.tk.style.transform = `translateX(${(o.x * .8).toFixed(1)}px)`;
  }
  function select(i) { const o = g.guests[i]; if (!o || o.st === 'come') return; if (g.sel === i) { if (canServe()) serve(); return; } g.sel = i; g.tops.clear(); g.drink = ''; sfx.tap(); ui(); }
  const canServe = () => { const o = g.guests[g.sel]; return !!o && g.stock.length >= o.size; };
  function top(k) { if (g.over || g.paused || !allowed.includes(k)) return; if (!g.guests[g.sel]) return sfx.no(); g.tops.has(k) ? g.tops.delete(k) : g.tops.add(k); sfx.top(); ui(); }
  function drink(k) { if (g.over || g.paused) return; if (!g.guests[g.sel]) return sfx.no(); g.drink = g.drink === k ? '' : k; hiss(.18, .08, 6000); sfx.top(); ui(); }
  function serve() {
    const o = g.guests[g.sel]; if (g.over || g.paused) return; if (!o || !canServe()) { sfx.no(); if (o) float(980, 490, `還差 ${o.size - g.stock.length} 顆`, '#7a5a68'); return; }
    g.stock.sort((a, b) => b - a); const bs = g.stock.splice(0, o.size), q = bs.reduce((a, b) => a + b, 0) / o.size, miss = Object.keys(TOPS).filter(k => g.tops.has(k) !== o.tops.includes(k)).length + (g.drink !== o.drink ? 1 : 0), P = o.left / o.pat;
    let pay = (sh.ball * o.size + 20 * (di / 7.2 + 1) * o.tops.length + (o.drink && g.drink === o.drink ? sh.drink : 0)) * (.65 + .4 * q) * Math.max(.3, 1 - .28 * miss) * (1 + beauty() * .0135);
    if (miss) g.combo = 0; else { g.combo++; g.best = Math.max(g.best, g.combo); }
    const tip = miss ? 0 : sh.ball * o.size * .5 * P * GUESTS[o.type].tip * (1 + Math.min(.5, (g.combo - 1) * .08)) * (g.t < 20 ? 1.2 : 1); pay = Math.round((pay + tip) / 10) * 10;
    const got = Math.min(pay, CAP - g.earn); g.earn += got; g.served++; const x = o.e.offsetLeft + 140; float(x, 190, got ? '+' + yen(got) : '今天賺滿了！'); sfx.coin();
    if (g.earn >= CAP && !g.full) { g.full = true; float(640, 260, '今天賺滿了！', '#ff9d00'); sparkle(640, 200, 20); }
    if (miss) { say(o, '咦？跟我點的不一樣……'); o.hold = .8; leave(o, miss > 1 ? 2 : 0); } else { say(o, pick(GUESTS[o.type].ok)); o.jump = 1.05; o.hold = 1.1; leave(o, 1); sparkle(x, 220, o.type === 'star' ? 20 : 9); if (o.type === 'lamb') { g.wool++; baa(); const w = el(`<img class="wool" src="${A('f-wool')}" style="left:${x}px" alt="">`); fx.append(w); setTimeout(() => w.remove(), 1500); setTimeout(() => float(x, 250, '金羊毛！才藝 +1', '#d98a00'), 350); } }
    const nx = g.guests.filter(x => x && x.st === 'pace').sort((a, b) => a.left - b.left)[0]; if (nx) select(nx.slot); ui();
  }
  function ramune() { const o = g.guests[g.sel]; if (g.over || g.paused || !g.ram || !o) return sfx.no(); g.ram--; o.left = Math.min(o.pat, o.left + o.pat * .5); face(o, 0); say(o, '噗咻——好清涼！'); o.jump = .7; sfx.shine(); ui(); }

  /* 介面更新 */
  const SP = [[75, 66], [112, 51], [150, 36], [90, 92], [128, 77], [166, 61]]; // 船上六個位置
  function ui() {
    Q('.goal b').textContent = g.earn >= CAP ? `今天賺滿了！${yen(CAP)}` : `${yen(g.earn)} / ${yen(D.goal)}`; Q('.goal i').style.width = clamp(g.earn / D.goal * 100, 0, 100) + '%'; Q('.goal').classList.toggle('done', g.earn >= D.goal);
    Q('.sn').textContent = g.stock.length + '/12'; [...Q('.stock').children].forEach((d, i) => { const q = g.stock[i], k = q === undefined ? '' : q === 1 ? 'a' : 'b'; if (d.dataset.k !== k) { d.dataset.k = k; d.className = k ? 'f' : ''; d.innerHTML = k ? `<img class="${k === 'b' ? 'lq' : ''}" src="${A('f-ball')}" alt="">` : ''; } });
    const o = g.guests[g.sel], ts = [...g.tops];
    Q('.for').textContent = o ? `給${GUESTS[o.type].n}：${o.size} 顆` : '先點一位客人';
    Q('.bs').innerHTML = o ? Array.from({ length: o.size }, (_, i) => { const p = SP[i], has = i < g.stock.length; return `<div class="b ${has ? '' : 'no'}" style="left:${p[0] / 216 * 100 * 2.36}px;top:${p[1] / 137 * 150}px">${has ? `<img src="${A('f-ball')}" alt="">${['sauce', 'mayo', 'nori', 'bonito'].filter(k => ts.includes(k)).map(k => `<img class="${k}" src="${A('f-' + k)}" alt="">`).join('')}` : ''}</div>`; }).join('') : '';
    n.querySelectorAll('.top').forEach(b => { const k = b.dataset.t; b.classList.toggle('on', k ? g.tops.has(k) : g.drink === b.dataset.d); });
    const cup = Q('.cup'), cs = g.drink ? A('f-d-' + g.drink) : ''; cup.style.display = cs ? '' : 'none'; if (cs && cup.getAttribute('src') !== cs) cup.src = cs;
    g.guests.forEach((x, i) => x && x.e.classList.toggle('sel', i === g.sel)); Q('.serve').disabled = !canServe();
    Q('.ram').disabled = !g.ram; Q('.ram span').innerHTML = g.ram ? (sh.drink ? `消氣<br>汽水<br>×${g.ram}` : `彈珠汽水 ×${g.ram}<br>請客人喝`) : '補貨中';
    Q('.combo').innerHTML = g.combo > 1 ? `<b>${g.combo}</b>連續滿意！` : '連續做對<br>小費會變多';
  }
  const IMGS = ['', 'batter', 'tako', 'half', 'burnt'];
  function hintText() {
    if (di > 0 || S.day > 0) return ''; const c = g.cells, o = g.guests[g.sel];
    if (c.some(x => x.s === 4)) return '焦掉了！點一下丟掉'; if (o && canServe()) return '看客人的單子加料，再按「上菜」'; if (c.some(x => x.s === 3 && x.t >= C2)) return '熟了！點一下夾起來'; if (c.some(x => x.s === 2 && x.t >= C1)) return '發光了！點一下翻面'; if (c.some(x => x.s === 1)) return '再點一下，放章魚'; if (c.every(x => x.s === 0)) return '點烤盤的洞倒麵糊（按住可以滑過去）'; return '等它發光……';
  }
  function frame(dt) {
    if (g.paused) return;
    for (const w of walkers) { w.x += w.v * dt; w.p += dt * 7; if (w.x < -90) w.x = 1360; if (w.x > 1370) w.x = -80; pose(w, Math.sin(w.p) > 0 ? 1 : 2); w.e.style.transform = `translate(${w.x.toFixed(1)}px,${(-Math.abs(Math.sin(w.p)) * 3).toFixed(1)}px) rotate(${(Math.sin(w.p) * 1.6).toFixed(2)}deg) scaleX(${w.v > 0 ? 1 : -1})`; }
    for (const o of [...g.guests, ...gone]) if (o) moveGuest(o, dt);
    for (let i = gone.length - 1; i >= 0; i--) if (Math.abs(gone[i].x) > 1350) { gone[i].e.remove(); gone.splice(i, 1); }
    if (g.over) return;
    g.t -= dt; if (g.t < 20 && !tense && g.t > 0) { tense = true; Q('.clock').classList.add('hurry'); Q('.rush').classList.add('on'); ring(); baa(.14, 300); const b = el(`<div class="bossbell"><img src="${A('g-boss-1')}" alt=""><b>最後衝刺，咩～！<br>小費 +20%</b></div>`); n.append(b); setTimeout(() => b.remove(), 2600); } Q('.clock i').style.width = clamp(g.t / D.len * 100, 0, 100) + '%';
    g.next -= dt; if (g.t > 9 && g.next <= 0) { if (spawn()) g.next = D.gap * rnd(.8, 1.2); else g.next = 1; } if (g.t > 9 && g.guests.every(x => !x) && g.next > 1.2) g.next = 1.2;
    if (g.ram < gearV('ice')[0]) { g.ramT += dt; if (g.ramT > gearV('ice')[1]) { g.ramT = 0; g.ram++; ui(); } }
    for (const o of g.guests) if (o && o.st === 'pace') {
      o.left -= dt; const p = o.left / o.pat, bar = $('.pat', o.e); bar.firstChild.style.width = clamp(p * 100, 0, 100) + '%'; const cl = p < .28 ? 'pat low' : p < .55 ? 'pat mid' : 'pat'; if (bar.className !== cl) bar.className = cl; face(o, p < .28 ? 2 : 0);
      if (o.left <= 0) { g.lost++; g.combo = 0; const loss = Math.min(g.earn, sh.ball * 2); g.earn -= loss; say(o, pick(GUESTS[o.type].bad)); if (loss) float(o.e.offsetLeft + 140, 190, '-' + yen(loss), '#4f63c9'); sfx.mad(); o.hold = .7; leave(o, 2); ui(); }
    }
    g.cells.forEach((c, i) => {
      if (c.auto && want(c)) { c.auto = false; act(i); }
      if (c.s === 2 || c.s === 3) { c.t += dt; if (c.t > (c.s === 2 ? C1 : C2) + WIN + LATE) { c.s = 4; g.burnt++; sfx.burn(); float(...cellXY(i), '焦掉了！', '#5a4a4a'); } } else if (c.s === 1) c.t = Math.min(C1 * .5, c.t + dt);
      const C = c.s === 3 ? C2 : C1, ready = (c.s === 2 || c.s === 3) && c.t >= C, late = ready && c.t >= C + WIN, src = c.s === 3 && c.t > C2 * .55 ? 'ball' : IMGS[c.s], k = [c.s, src, ready, late].join();
      if (c.k !== k) { c.k = k; c.e.className = 'cell' + (late ? ' late' : ready ? ' ready' : ''); c.im.style.display = c.s ? '' : 'none'; if (src) c.im.src = A('f-' + src); c.tip.textContent = late ? '快焦了' : ready ? (c.s === 2 ? '翻！' : '夾！') : ''; c.im.style.filter = late ? 'brightness(.7)' : ''; }
      if (c.s === 1 || c.s === 2 || c.s === 3) { c.ring.style.setProperty('--p', ready ? 100 - clamp((c.t - C) / (WIN + LATE) * 100, 0, 100) : c.t / C * 100); c.ring.style.setProperty('--c', late ? '#ff5a3c' : ready ? '#ffe14d' : '#ffffffcc'); } else c.ring.style.setProperty('--p', 0);
    });
    const h = hintText(); if (hint.textContent !== h) hint.textContent = h; hint.style.display = h ? '' : 'none';
    if (g.t <= 0) { for (const o of g.guests) if (o) { if (o.st === 'pace') say(o, '啊，打烊了……'); o.hold = .6; leave(o, 0); } ui(); finish(); }
  }
  function finish() {
    g.over = true; music(false); whistle(); screen.firstChild.append(el('<div class="closing">打烊！</div>')); const pass = g.earn >= D.goal, st = !pass ? 0 : g.earn >= D.goal * 1.35 ? 3 : g.earn >= D.goal * 1.2 ? 2 : 1; g.half = again(di); S.money += g.half ? Math.round(g.earn / 2) : g.earn; S.talent = Math.min(100, S.talent + g.wool); if (pass) { S.day = Math.max(S.day, di + 1); S.stars[di] = Math.max(S.stars[di] || 0, st); } save();
    setTimeout(() => { if (G !== g || !n.isConnected) return; pass ? sfx.bell() : sfx.fail(); const d = popup(el(`<div class="panel dlg"><img class="d-boss" src="${A('g-boss-' + (pass ? st > 1 ? 2 : 4 : 3))}" alt=""><h2>第 ${di + 1} 天　${pass ? '達標！' : '差一點點……'}</h2><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div><table><tr><td>今天賺到</td><td>${yen(g.earn)}（目標 ${yen(D.goal)}）${g.earn >= CAP ? '賺滿！' : ''}</td></tr>${g.half ? `<tr><td>重玩拿一半</td><td>${yen(Math.round(g.earn / 2))}</td></tr>` : ''}<tr><td>滿意的客人</td><td>${g.served} 位</td></tr><tr><td>氣走的客人</td><td>${g.lost} 位</td></tr><tr><td>完美章魚燒</td><td>${g.perfect}/${g.balls} 顆</td></tr><tr><td>最高連續</td><td>${g.best}</td></tr><tr><td>金羊毛</td><td>${g.wool} 顆（才藝 +${g.wool}）</td></tr></table><p>咩店長：${['「咩……沒關係，錢一樣會存起來，再來一次！」', '「不錯咩！離出道又近一步！」', '「咩哈哈，今天生意真好！」', '「咩咩咩！！妳是本店的招牌！」'][st]}</p><div class="row"><button class="btn sub" data-r>再玩一次</button><button class="btn" data-h>回街上</button></div></div>`)); $('[data-r]', d).onclick = () => shift(di); $('[data-h]', d).onclick = hub; if (pass) sparkle(640, 200, 26); }, 1900);
  }
  function pause() {
    if (g.over) return; if (g.paused) { g.paused = false; closeModal(); return; } g.paused = true;
    const d = popup(el('<div class="panel dlg" style="width:460px"><h2>休息一下</h2><div class="row"><button class="btn sub" data-q>放棄今天</button><button class="btn" data-c>繼續</button></div><p style="font-size:15px">放棄的話，今天賺的錢不會存起來。</p></div>')); $('[data-c]', d).onclick = pause; $('[data-q]', d).onclick = hub;
  }
  n.addEventListener('click', e => {
    const t = e.target.closest('[data-t]'), a = e.target.closest('[data-a]'), q = e.target.closest('[data-g]'), dr = e.target.closest('[data-d]'); if (dr) { drink(dr.dataset.d); dr.blur(); } if (t) { top(t.dataset.t); t.blur(); }
    if (q && !g.paused && !g.over) { select(+q.dataset.g); q.blur(); } if (a) { a.blur(); if (a.dataset.a === 'serve') serve(); if (a.dataset.a === 'ram') ramune(); if (a.dataset.a === 'pause') pause(); }
  });
  onKey = c => {
    if (c === 'KeyP' || c === 'Escape') { pause(); return true; }
  };
  Object.assign(g, { drinkUp: drink, act, top, serve, select, ramune, want, pause, frame }); loop = frame; ui();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.over && !G.paused && loop === G.frame) G.pause(); });

/* ---------- 節奏遊戲：練習與甄選 ---------- */
let R = null;
function song(bars, seed, hard) {
  let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647, notes = []; let prev = 72;
  for (let b = 0; b < bars; b++) { const ch = CH[b % 4], pat = hard ? pick2([[0, 1, 2, 3], [0, 1, 1.5, 2, 3], [0, .5, 1, 2, 2.5, 3], [0, 1.5, 2, 3]]) : pick2([[0, 1, 2, 3], [0, 2, 3], [0, 1, 2]]); for (const p of b === bars - 1 ? [0] : pat) { const o = ch.flatMap(x => [x + 12, x + 24]).filter(x => Math.abs(x - prev) < 9 && x > 64 && x < 84), m = o[rand() * o.length | 0] || ch[2] + 12; notes.push({ b: b * 4 + p, m, l: clamp(((m - 64) / 5) | 0, 0, 3) }); prev = m; } }
  function pick2(a) { return a[rand() * a.length | 0]; }
  for (let i = 1; i < notes.length; i++) if (notes[i].l === notes[i - 1].l && rand() < .55) notes[i].l = (notes[i].l + 1 + (rand() * 2 | 0)) % 4; // 不要一直同一格
  return notes;
}
function rhythm(final) {
  music(false); const bpm = final ? 132 : 116, spb = 60 / bpm, bars = final ? 20 : 11, notes = song(bars, final ? 20 : 7 + Math.random() * 900 | 0, final), LX = [366, 554, 742, 930], HY = 588, FALL = final ? 1.35 : 1.6;
  const n = show(el(`<div class="rh"><div class="bg" style="background-image:url(${A(final ? 'bg-dome' : 'bg-studio')});${final ? 'filter:brightness(.62) saturate(1.3)' : ''}"></div><canvas width="1280" height="720"></canvas><div class="panel gauge"><b>${final ? '評審的心' : '練習成果'}</b><div class="bar" style="height:22px"><i></i></div><p style="font-size:15px">小羊落到圈圈時，按鍵盤 <b>Q W E R</b>（手機直接點）</p></div></div>`)), h = heroEl(); n.insertBefore(h, $('.gauge', n));
  const c = n.children[1], g = c.getContext('2d'), st = R = { t: -2.4, gauge: final ? 25 + S.talent * .3 : 20, hit: 0, perfect: 0, miss: 0, combo: 0, notes, done: false, flash: [0, 0, 0, 0], bump: [0, 0, 0, 0], at: performance.now(), paused: false, final };
  let bass = 0; notes.forEach(x => { x.t = x.b * spb; x.s = 0; }); const total = notes.length;
  const judge = (t, col) => { st.say = t; st.sayC = col; st.sayT = .7; };
  const HIT = .24, BEST = .11; // 判定範圍（秒）
  function press(l, at) {
    if (st.done || st.paused) return; st.flash[l] = 1; st.bump[l] = 1; const now = st.t + clamp((at - st.at) / 1000 || 0, -.05, .05); let x = null, d = HIT;
    for (const o of notes) if (!o.s && o.l === l && Math.abs(o.t - now) < d) { x = o; d = Math.abs(o.t - now); }
    if (!x) return tone(330, 0, .05, 'sine', .06); x.s = 1; st.hit++; st.combo++;
    const p = d < BEST; if (p) st.perfect++; st.gauge = Math.min(100, st.gauge + (p ? 1 : .6) * 95 / total); judge(p ? '咩～完美！' : '不錯咩！', p ? '#ff9d00' : '#ec3f78'); tone(mf(x.m), 0, .28, 'triangle', .22); if (p) sparkle(LX[l], HY, 3, '★♥'); if (st.combo % 4 === 0) { h.classList.remove('hop'); void h.offsetWidth; h.classList.add('hop'); } if (st.combo % 8 === 0) baa(.07, 520);
  }
  c.onpointerdown = e => { const [x] = pos(e), l = LX.findIndex(v => Math.abs(v - x) < 94); if (l >= 0) press(l, e.timeStamp); };
  onKey = (k, e) => { const l = ['KeyQ', 'KeyW', 'KeyE', 'KeyR'].indexOf(k); if (l >= 0) { press(l, e.timeStamp); return true; } };
  const lamb = (x, y, w, col, ghost) => { // 小羊頭；ghost 是底下的目標圈圈
    const h = w * IMG['f-lamb'].naturalHeight / IMG['f-lamb'].naturalWidth; g.save(); g.beginPath(); g.arc(x, y, w * .52, 0, 7); g.fillStyle = ghost ? '#ffffffcc' : col; g.fill(); g.lineWidth = ghost ? 7 : 4; g.strokeStyle = ghost ? col : '#4a2436'; g.stroke(); if (ghost) g.globalAlpha = .3; g.drawImage(IMG['f-lamb'], x - w / 2, y - h / 2, w, h); g.restore(); };
  const COL = ['#ff7da6', '#ffc94d', '#7fd8c0', '#b592f5'];
  loop = dt => {
    if (st.done || document.hidden) return; st.t += dt; st.at = performance.now();
    while (bass * spb * 2 < st.t + .1 && bass < bars * 2) { const ch = CH[(bass / 2 | 0) % 4], d = bass * spb * 2 - st.t; if (d > -.1) { tone(mf(ch[0] - 12), d, .4, 'triangle', .18); tone(mf(ch[1]), d, .3, 'sine', .06); tone(mf(ch[2]), d + spb, .25, 'sine', .06); hiss(.05, .05, 8000); kick(d); kick(d + spb, .18); clap(d + spb, .1); hiss(.035, .045, 8500, d + spb / 2); hiss(.035, .045, 8500, d + spb * 1.5); tone(mf(ch[0]), d + spb / 2, .15, 'triangle', .09); tone(mf(ch[0]), d + spb * 1.5, .15, 'triangle', .09); } bass++; }
    g.clearRect(0, 0, 1280, 720); g.fillStyle = '#fff7fbd9'; g.fillRect(272, 0, 752, 720); g.strokeStyle = '#4a2436'; g.lineWidth = 4; g.strokeRect(272, -5, 752, 730);
    LX.forEach((x, i) => { if (st.flash[i] > 0) { g.fillStyle = COL[i] + '55'; g.fillRect(x - 94, 0, 188, 720); st.flash[i] -= dt * 6; } g.strokeStyle = '#4a243633'; g.lineWidth = 2; if (i) { g.beginPath(); g.moveTo(x - 94, 0); g.lineTo(x - 94, 720); g.stroke(); } lamb(x, HY - 14, 124 - st.bump[i] * 20, COL[i], true); st.bump[i] = Math.max(0, st.bump[i] - dt * 7); g.fillStyle = '#4a2436'; g.font = '900 46px sans-serif'; g.textAlign = 'center'; g.fillText('QWER'[i], x, HY + 106); });
    for (const x of notes) { if (x.s) continue; const y = HY - (x.t - st.t) / FALL * 640; if (x.t < st.t - HIT) { x.s = 2; st.miss++; st.combo = 0; st.gauge = Math.max(0, st.gauge - 60 / total); judge('漏掉了', '#8a7bbd'); continue; } if (y > -80) lamb(LX[x.l], y - 14, 118, COL[x.l]); }
    if (st.t < 0) { g.fillStyle = '#ec3f78'; g.font = '900 150px sans-serif'; g.textAlign = 'center'; g.fillText(st.t > -.6 ? 'GO!' : Math.ceil(-st.t / .8 - .2), 648, 350); }
    if (st.say && st.sayT > 0) { st.sayT -= dt; g.globalAlpha = clamp(st.sayT * 4, 0, 1); g.textAlign = 'center'; g.lineWidth = 10; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.fillStyle = st.sayC; g.font = '900 64px sans-serif'; g.strokeText(st.say, 648, 300); g.fillText(st.say, 648, 300); if (st.combo > 2) { g.font = '900 40px sans-serif'; g.strokeText(st.combo + ' 連擊', 648, 356); g.fillText(st.combo + ' 連擊', 648, 356); } g.globalAlpha = 1; }
    $('.gauge i', n).style.width = st.gauge + '%';
    if (st.t > bars * 4 * spb + .6) { st.done = true; final ? judged(st) : learned(st, total); }
  };
}
function learned(st, total) {
  const up = Math.round(4 + st.hit / total * 14 + st.perfect / total * 6); S.talent = Math.min(100, S.talent + up); S.buff = true; save(); sfx.bell();
  const d = popup(el(`<div class="panel dlg"><h2>練習結束！</h2><table><tr><td>跟上節拍</td><td>${st.hit}/${total}</td></tr><tr><td>完美</td><td>${st.perfect}</td></tr><tr><td>才藝</td><td>+${up}（現在 ${S.talent}）</td></tr></table><p>身體暖起來了！下一次打工章魚燒會煎得更快。</p><div class="row"><button class="btn sub" data-r ${S.money < 400 ? 'disabled' : ''}>再練一次 ¥400</button><button class="btn" data-h>回街上</button></div></div>`)); $('[data-h]', d).onclick = hub; $('[data-r]', d).onclick = () => { S.money -= 400; save(); rhythm(false); };
}
async function audition() {
  music(false); await talk([['judge', '歡迎來到羊年新人偶像甄選。下一位，丸美小姐。……咦，妳是之前那個歌唱得很好、跳舞卻打結的女孩？', 'g-judge'], ['me', '是！我一邊烤章魚燒，一邊練舞到今天！'], ['judge', '長相只是第一眼。讓我看看，妳能不能讓全場的羊都蓬起來。', 'g-judge'], ['me', '（跟烤章魚燒一樣……看準時機，用心翻面！）']]); rhythm(true);
}
function judged(st) {
  if (st.gauge >= 60) { S.debut = true; save(); return ending(); }
  sfx.fail(); const d = popup(el(`<div class="panel dlg"><img class="d-boss" src="${A('g-judge')}" alt=""><h2>還差一點……</h2><p>評審的心 ${Math.round(st.gauge)}%（要 60%）</p><p>「有潛力，但節奏還不夠穩。隨時歡迎再來。」<br>才藝越高，一開始的分數就越高，去練習室練練看吧！</p><div class="row"><button class="btn sub" data-h>回街上</button><button class="btn" data-r>再挑戰一次</button></div></div>`)); $('[data-h]', d).onclick = hub; $('[data-r]', d).onclick = () => rhythm(true);
}
async function ending() {
  const n = show(el(`<div><div class="bg" style="background-image:url(${A('ending')})"></div></div>`)); sfx.shine(); music(true, 144); let k = 0; const iv = setInterval(() => { if (!n.isConnected) return clearInterval(iv); sparkle(rnd(100, 1180), rnd(60, 420), 5); }, 700);
  const lines = ['「讓大家久等了！我們是羊年新人偶像團體——咩咩☆PARTY！」', '零先生在台下最前排，手上拿著一盒章魚燒，對我比了一個讚。咩店長在旁邊哭得毛都濕了。', '變漂亮讓我敢站上來。但讓大家記住我的，是每天站在烤盤前練出來的笑容。', '～ 恭喜出道！謝謝你陪丸美走到這裡 ～'];
  const b = el('<div class="panel endtext"><p style="font-size:23px"></p><button class="btn" style="font-size:18px;padding:8px 22px">下一句 ▶</button></div>'); n.append(b);
  const step = () => { if (k < lines.length) { $('p', b).textContent = lines[k++]; if (k === lines.length) $('.btn', b).textContent = '回到街上'; sfx.tap(); } else hub(); }; $('.btn', b).onclick = step; onKey = c => { if (c === 'Space' || c === 'Enter') { step(); return true; } }; step();
}

/* ---------- 開機 ---------- */
(async () => {
  const l = show(el('<div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-weight:900;font-size:26px">正在熱烤盤……<div class="bar" style="width:380px;height:24px;margin-top:16px"><i></i></div></div>')); await loadAll(p => { $('i', l).style.width = p * 100 + '%'; }); title();
})();

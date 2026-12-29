// The jukebox itself: the shelf list, the code pane, the sleeve, the keys.

import { TRACKS, trackById, trackDuration, formatTime, trackSource } from './tracks.js';
import { Engine } from './audio.js';
import { drawCover } from './art.js';

const $ = (s) => document.querySelector(s);
const els = {
  scene: $('#scene'),
  tip: $('#tip'),
  songs: $('#songs'),
  lines: $('#lines'),
  code: $('#code'),
  cover: $('#cover'),
  ext: $('#ext'),
  status: $('#status'),
  state: $('#state'),
  fps: $('#fps'),
  note: $('#note'),
  now: $('#now'),
  total: $('#total'),
  seek: $('#seek'),
  volume: $('#volume'),
  toggle: $('#toggle'),
  prev: $('#prev'),
  next: $('#next'),
  share: $('#share'),
  wide: $('#wide'),
  from: $('#from'),
};

const engine = new Engine();
let room = null;
let index = -1;
let playing = false;
let source = [];
let playStart = 0;
let activeLine = -1;
let seeking = false;
let noteTimer = 0;
let external = false;
let sceneBeforeExt = null;
let coverTimer = 0;

const current = () => (index >= 0 ? TRACKS[index] : null);

const SC_TRACK = 'Lirik Dikit Pose';
const SC_TRACK_URL = 'https://soundcloud.com/antono-ckr/lirik-dikit-pose';
const SC_WIDGET =
  'https://w.soundcloud.com/player/?visual=true&url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F2403513699&show_artwork=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&auto_play=true&color=%23ff9d4d';

const INTRO = [
  '// jukebox.js',
  '// six records by antonocik, and a room to play them in.',
  '',
  'import { room, shelf, turntable } from "./scene.js";',
  'import { synth } from "./audio.js";',
  '',
  'export const jukebox = {',
  '  records: 6,',
  '  needle: "idle",',
  '  city: "asleep",',
  '};',
  '',
  '// pick a record. the sleeve opens, the needle drops,',
  '// and a small city wakes up on the platter.',
  'export function play(record) {',
  '  turntable.spin();',
  '  room.setAccent(record.palette.accent);',
  '  city.rise();',
  '  return synth.start(record);',
  '}',
  '',
  '// space: play / pause   arrows: previous / next   f: full screen',
  '// or click one of the six covers on the wall.',
];

function setRange(el, pct) {
  el.style.setProperty('--at', `${Math.max(0, Math.min(100, pct))}%`);
}

function note(text, ms = 5200) {
  els.note.textContent = text;
  els.note.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    els.note.hidden = true;
  }, ms);
}

function esc(text) {
  return text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}

function hl(text) {
  if (!text) return ' ';
  if (/^\s*\/\//.test(text)) return `<span class="c">${esc(text)}</span>`;
  const re = /(\/\/.*$)|('(?:[^'\\]|\\.)*')|\b(export|const|function|return|if|new|let|of)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\()|([{}[\]();,.=:+\-*/%<>!?&|]+)/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : m[5] ? 'f' : 'p';
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(text.slice(last));
}

const extNo = () => String(TRACKS.length + 1).padStart(2, '0');

function buildList() {
  const frag = document.createDocumentFragment();
  TRACKS.forEach((track, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.i = String(i);
    b.innerHTML = `<span class="n">${track.no}</span><span class="s">${track.title}</span><span class="a">${track.artist}</span><span class="d">${formatTime(trackDuration(track))}</span>`;
    b.addEventListener('click', () => {
      if (i === index) togglePlay();
      else pick(i);
    });
    li.appendChild(b);
    frag.appendChild(li);
  });

  const ext = document.createElement('li');
  ext.className = 'ext';
  const link = document.createElement('button');
  link.type = 'button';
  link.title = `Streaming "${SC_TRACK}" dari SoundCloud`;
  link.innerHTML = `<span class="n">${extNo()}</span><span class="s">${SC_TRACK}</span><span class="a">antono ckr</span><span class="d">\u2197</span>`;
  link.addEventListener('click', toggleExt);
  ext.appendChild(link);
  frag.appendChild(ext);

  els.songs.appendChild(frag);
}

function toggleExt() {
  if (external) {
    closeExt();
    room?.select(index);
    updateChrome();
    return;
  }
  if (window.matchMedia('(max-width: 840px), (max-height: 520px)').matches) {
    window.open(SC_TRACK_URL, '_blank', 'noopener');
    return;
  }
  engine.pause();
  playing = false;
  external = true;
  sceneBeforeExt = document.body.dataset.scene || 'home';
  if (!els.ext.src) els.ext.src = SC_WIDGET;
  else postExt('play');
  els.ext.hidden = false;
  document.body.dataset.scene = 'soundcloud';
  document.title = `${SC_TRACK} \u2014 antono ckr`;
  note(`Memutar "${SC_TRACK}" dari SoundCloud. Klik baris ${extNo()} sekali lagi untuk menutupnya.`);
  room?.setPlaying(false);
  updateChrome();
}

function postExt(method) {
  try {
    els.ext.contentWindow?.postMessage(JSON.stringify({ method }), '*');
  } catch {}
}

function closeExt() {
  if (!external) return;
  external = false;
  postExt('pause');
  els.ext.hidden = true;
  document.body.dataset.scene = sceneBeforeExt || 'home';
  sceneBeforeExt = null;
  const t = current();
  document.title = t ? `${t.title} \u2014 antonocik jukebox` : 'Jukebox \u2014 antonocik';
}

function renderLines(lines, active) {
  source = lines;
  playStart = lines.findIndex((l) => l.startsWith('export function play'));
  els.lines.innerHTML = lines
    .map((line, i) => `<div data-i="${i}"><i>${i + 1}</i>${hl(line)}</div>`)
    .join('');
  els.lines.style.transform = 'translateY(0px)';
  activeLine = -1;
  markLine(active != null ? active : Math.max(0, playStart + 1));
}

function showSource(track) {
  renderLines(trackSource(track));
}

function showIntro() {
  renderLines(INTRO, INTRO.findIndex((l) => l.startsWith('// pick a record')));
}

function markLine(i) {
  if (i === activeLine) return;
  const el = els.lines.children[i];
  if (!el) return;
  const prev = els.lines.querySelector('div.at');
  if (prev) prev.classList.remove('at');
  el.classList.add('at');
  activeLine = i;
  const lh = el.offsetHeight || 21;
  const box = els.code.clientHeight;
  const visible = Math.max(4, Math.floor(box / lh));
  const start = Math.max(0, Math.min(i - Math.floor(visible * 0.42), Math.max(0, source.length - visible)));
  els.lines.style.transform = `translateY(${-start * lh}px)`;
}

function paintCover(track) {
  clearTimeout(coverTimer);
  els.cover.classList.add('turning');
  coverTimer = setTimeout(() => {
    drawCover(els.cover, track);
    els.cover.setAttribute('aria-label', `Sampul ${track.title} oleh antonocik`);
    els.cover.classList.remove('turning');
  }, 300);
}

function paintSleeve() {
  const t = current();
  if (t && els.cover.clientWidth) drawCover(els.cover, t);
}

function updateChrome() {
  const t = current();
  els.toggle.dataset.playing = String(playing);
  els.state.dataset.on = String(playing);
  els.status.textContent = external ? 'streaming' : playing ? 'memutar' : t ? 'jeda' : 'siap';
  els.toggle.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
  els.toggle.disabled = false;
  els.seek.disabled = !t || external;
  els.share.disabled = !t || external;
  els.total.textContent = t ? formatTime(trackDuration(t)) : '-:--';
  document
    .querySelectorAll('#songs li')
    .forEach((li, i) => li.classList.toggle('now', external ? i === TRACKS.length : i === index));
}

function pick(i, { play = true } = {}) {
  const track = TRACKS[i];
  if (!track) return;
  closeExt();
  const same = i === index;
  index = i;
  document.body.dataset.scene = track.id;
  document.documentElement.style.setProperty('--accent', track.palette.accent);
  if (!same) {
    engine.load(track);
    showSource(track);
    paintCover(track);
    els.now.textContent = '0:00';
    els.seek.value = 0;
    setRange(els.seek, 0);
    els.note.hidden = true;
  }
  room?.select(i);
  updateChrome();
  document.title = `${track.title} — antonocik jukebox`;
  if (location.hash !== `#${track.id}`) history.replaceState(null, '', `#${track.id}`);
  if (play) setPlaying(true);
  else tickUI();
}

function setPlaying(on) {
  const t = current();
  if (!t) {
    if (on) pick(0);
    return;
  }
  if (on) {
    try {
      engine.play(engine.position());
    } catch (err) {
      note('Suara tidak bisa diputar di peramban ini. Daftarnya tetap bisa dibaca.');
      return;
    }
  } else {
    engine.pause();
  }
  playing = on;
  room?.setPlaying(on);
  updateChrome();
  tickUI();
}

function togglePlay() {
  if (index < 0) pick(0);
  else setPlaying(!playing);
}

function step(dir) {
  if (index < 0) pick(0);
  else pick((index + dir + TRACKS.length) % TRACKS.length);
}

function tickUI() {
  const t = current();
  if (!t) return;
  const duration = trackDuration(t);
  const pos = engine.position();
  const progress = duration ? pos / duration : 0;
  els.now.textContent = formatTime(pos);
  if (!seeking) {
    els.seek.value = Math.round(progress * 1000);
    setRange(els.seek, progress * 100);
  }
  if (playing && source.length) {
    const line = playStart + 1 + Math.floor(progress * Math.max(1, source.length - playStart - 2));
    markLine(Math.min(source.length - 1, line));
  }
}

function showTip(track, x, y) {
  if (!track) {
    els.tip.hidden = true;
    return;
  }
  els.tip.innerHTML = `<b>${esc(track.title)}</b> <span>· ${track.no} · putar</span>`;
  els.tip.hidden = false;
  const w = els.tip.offsetWidth;
  const left = Math.max(w / 2 + 8, Math.min(window.innerWidth - w / 2 - 8, x));
  els.tip.style.left = `${left}px`;
  els.tip.style.top = `${Math.max(44, y)}px`;
}

function onKey(e) {
  if (e.target instanceof HTMLInputElement) return;
  if (e.code === 'Space') {
    e.preventDefault();
    togglePlay();
  } else if (e.code === 'ArrowRight') {
    step(1);
  } else if (e.code === 'ArrowLeft') {
    step(-1);
  } else if (e.code === 'KeyF') {
    toggleWide();
  }
}

function toggleWide() {
  const on = !document.body.classList.contains('cinema');
  document.body.classList.toggle('cinema', on);
  els.wide.setAttribute('aria-pressed', String(on));
  els.wide.setAttribute('aria-label', on ? 'Keluar dari layar penuh' : 'Layar penuh');
  if (on) {
    document.body.classList.add('awake');
    setTimeout(() => document.body.classList.remove('awake'), 2200);
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } else if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function goHome() {
  closeExt();
  engine.pause();
  playing = false;
  index = -1;
  document.body.dataset.scene = 'home';
  document.documentElement.style.removeProperty('--accent');
  document.title = 'Jukebox — antonocik';
  history.replaceState(null, '', location.pathname);
  els.note.hidden = true;
  els.now.textContent = '0:00';
  els.seek.value = 0;
  els.total.textContent = '-:--';
  setRange(els.seek, 0);
  showIntro();
  room?.setPlaying(false);
  room?.select(-1);
  updateChrome();
}

async function boot() {
  const hash = location.hash.replace(/^#\/?/, '');
  const wanted = trackById(hash);
  try {
    const { Room } = await import('./scene.js');
    room = new Room(els.scene, {
      tracks: TRACKS,
      onPick: (i) => (i === index ? togglePlay() : pick(i)),
      onToggle: () => togglePlay(),
      onHover: showTip,
      onAccent: (color) => document.documentElement.style.setProperty('--accent', color),
      getLevel: () => engine.level(),
      onFps: (fps) => {
        els.fps.textContent = `${fps.toFixed(1)} fps`;
      },
    });
    room.init();
    document.body.classList.add('lit');
  } catch (err) {
    document.body.classList.add('flat');
    console.warn('room failed', err);
    note('Ruangan 3D tidak bisa digambar di peramban ini. Daftar piringan tetap bisa diputar.');
  }
  if (wanted) {
    pick(TRACKS.indexOf(wanted), { play: false });
    note('Piringan sudah di atas meja. Tekan putar untuk memulai.');
  }
}

buildList();
updateChrome();
showIntro();

els.toggle.addEventListener('click', togglePlay);
els.prev.addEventListener('click', () => step(-1));
els.next.addEventListener('click', () => step(1));
els.from.addEventListener('click', (e) => {
  e.preventDefault();
  goHome();
});

els.seek.addEventListener('pointerdown', () => {
  seeking = true;
});
els.seek.addEventListener('input', () => {
  const t = current();
  if (!t) return;
  const pct = Number(els.seek.value) / 1000;
  engine.seek(pct * trackDuration(t));
  els.now.textContent = formatTime(pct * trackDuration(t));
  setRange(els.seek, pct * 100);
});
const endSeek = () => {
  seeking = false;
};
els.seek.addEventListener('pointerup', endSeek);
els.seek.addEventListener('pointercancel', endSeek);
els.seek.addEventListener('change', endSeek);

function applyVolume(v) {
  engine.setVolume(v / 100);
  setRange(els.volume, v);
  try {
    localStorage.setItem('antonocik.volume', String(v));
  } catch (err) {
    void err;
  }
}
els.volume.addEventListener('input', () => applyVolume(Number(els.volume.value)));
try {
  const saved = Number(localStorage.getItem('antonocik.volume'));
  if (Number.isFinite(saved) && saved >= 0) els.volume.value = String(saved);
} catch (err) {
  void err;
}
applyVolume(Number(els.volume.value));

els.share.addEventListener('click', async () => {
  const t = current();
  if (!t) return;
  const url = `${location.origin}${location.pathname}#${t.id}`;
  try {
    await navigator.clipboard.writeText(url);
    note('Tautan disalin. Kirim ke seseorang yang perlu mendengar ini.');
  } catch (err) {
    note(url, 7000);
    void err;
  }
});

els.wide.addEventListener('click', toggleWide);
document.addEventListener('fullscreenchange', () => {
  const on = Boolean(document.fullscreenElement);
  document.body.classList.toggle('cinema', on);
  els.wide.setAttribute('aria-pressed', String(on));
});
document.addEventListener('mousemove', () => {
  if (!document.body.classList.contains('cinema')) return;
  document.body.classList.add('awake');
  clearTimeout(window.__wake);
  window.__wake = setTimeout(() => document.body.classList.remove('awake'), 2400);
});
document.addEventListener('keydown', onKey);

let coverResize = 0;
new ResizeObserver(() => {
  clearTimeout(coverResize);
  coverResize = setTimeout(paintSleeve, 160);
}).observe(els.cover);

setInterval(() => {
  if (playing) tickUI();
}, 200);

window.addEventListener('hashchange', () => {
  const t = trackById(location.hash.replace(/^#\/?/, ''));
  if (t && TRACKS.indexOf(t) !== index) pick(TRACKS.indexOf(t), { play: false });
});

window.jukebox = { pick, toggle: togglePlay, step, engine, tracks: TRACKS, get playing() { return playing; } };

boot();

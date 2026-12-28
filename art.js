// Cover art, typed out of the same little letters as the room.

const LOOSE = 'abcdefghijkmnopqrstuvwxyz0123456789{}[]()<>?=+*/%$#@&|;:!~^';
const MONO = '"DejaVu Sans Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function drawCover(canvas, track, size) {
  const dpr = size ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  const css = size || canvas.clientWidth || 420;
  const W = Math.round(css * dpr);
  canvas.width = W;
  canvas.height = W;
  const g = canvas.getContext('2d');
  const p = track.palette;
  const r = rng(hash(track.id));
  const S = W / 420; // everything below is drawn at 420 and scaled
  const unit = (n) => n * S;
  g.setTransform(S, 0, 0, S, 0, 0);

  const bg = g.createLinearGradient(0, 0, 380, 420);
  bg.addColorStop(0, p.bg);
  bg.addColorStop(1, '#05040a');
  g.fillStyle = bg;
  g.fillRect(0, 0, 420, 420);

  // a field of small letters, brighter where the record is
  g.font = `400 7px ${MONO}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let y = 6; y < 420; y += 8.4) {
    for (let x = 4; x < 420; x += 4.6) {
      const dx = (x - 205) / 150;
      const dy = (y - 172) / 150;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1.32) continue;
      const lit = Math.max(0, 1 - Math.abs(d - 0.92) * 2.4);
      if (r() > 0.24 + lit * 0.5) continue;
      g.fillStyle = lit > 0.5 ? p.accent : p.dim;
      g.globalAlpha = 0.12 + lit * 0.5;
      g.fillText(LOOSE[(r() * LOOSE.length) | 0], x, y);
    }
  }
  g.globalAlpha = 1;

  // the record itself
  const cx = 205;
  const cy = 172;
  g.save();
  g.translate(cx, cy);
  g.globalCompositeOperation = 'lighter';
  const halo = g.createRadialGradient(0, 0, 40, 0, 0, 190);
  halo.addColorStop(0, `${p.accent}22`);
  halo.addColorStop(1, '#00000000');
  g.fillStyle = halo;
  g.fillRect(-210, -210, 420, 420);
  g.globalCompositeOperation = 'source-over';
  g.rotate(-0.22);
  g.fillStyle = '#07070c';
  g.beginPath();
  g.arc(0, 0, 132, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = `${p.ink}26`;
  for (let i = 1; i < 20; i++) {
    g.lineWidth = i % 4 === 0 ? 0.9 : 0.4;
    g.beginPath();
    g.arc(0, 0, 34 + i * 4.9, 0, Math.PI * 2);
    g.stroke();
  }
  // the label
  g.fillStyle = p.accent;
  g.beginPath();
  g.arc(0, 0, 36, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = p.bg;
  g.beginPath();
  g.arc(0, 0, 5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = `${p.ink}55`;
  g.lineWidth = 0.7;
  g.beginPath();
  g.arc(0, 0, 29, 0, Math.PI * 2);
  g.stroke();
  g.rotate(0.22);
  // light catching the grooves
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `${p.cool}88`;
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(0, 0, 118, -2.4, -1.1);
  g.stroke();
  g.strokeStyle = `${p.accent}55`;
  g.beginPath();
  g.arc(0, 0, 98, 0.6, 1.5);
  g.stroke();
  g.restore();
  g.globalCompositeOperation = 'source-over';

  // type
  g.fillStyle = p.ink;
  g.textAlign = 'left';
  g.font = `700 30px ${MONO}`;
  g.fillText(track.title, 24, 356, 300);
  g.font = `400 11px ${MONO}`;
  g.fillStyle = p.accent;
  g.fillText(track.artist.toUpperCase(), 24, 378);
  g.fillStyle = p.dim;
  g.fillText(`${track.year} · ${track.bpm} BPM`, 24, 396);

  g.textAlign = 'right';
  g.font = `700 64px ${MONO}`;
  g.fillStyle = `${p.accent}26`;
  g.fillText(track.no, 400, 80);
  g.font = `400 8px ${MONO}`;
  g.fillStyle = p.dim;
  g.fillText('ANTONOCIK SOUND SYSTEM', 400, 32);

  // barcode, because sleeves have one
  let bx = 330;
  for (let i = 0; i < 26; i++) {
    const w = r() > 0.6 ? 2 : 1;
    g.fillStyle = `${p.ink}88`;
    g.fillRect(bx, 386, w, 16);
    bx += w + 1.4 + (r() > 0.7 ? 1.6 : 0);
  }

  // scanlines
  g.fillStyle = '#00000022';
  for (let y = 0; y < 420; y += 3) g.fillRect(0, y, 420, 1);
}

export function drawPoster(canvas) {
  const W = (canvas.width = 512);
  const H = (canvas.height = 640);
  const g = canvas.getContext('2d');
  const r = rng(20260101);
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1a1226');
  bg.addColorStop(0.55, '#241026');
  bg.addColorStop(1, '#0b0812');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // a head made of letters, roughly
  for (let y = 30; y < 560; y += 11) {
    for (let x = 20; x < W - 20; x += 8) {
      const hx = (x - 250) / 150;
      const hy = (y - 300) / 215;
      const head = hx * hx + hy * hy;
      const shoulder = Math.abs(hx) < 1.25 && y > 430 && y < 640;
      if (head > 1 && !shoulder) continue;
      const lit = Math.max(0, 1 - Math.abs(hx - 0.25) * 1.1) * Math.max(0, 1 - Math.abs(hy + 0.1));
      g.fillStyle = r() > 0.85 ? '#ffb469' : lit > 0.45 ? '#d9784c' : '#5b3252';
      g.globalAlpha = 0.15 + lit * 0.7;
      g.font = `700 ${8 + lit * 4}px ${MONO}`;
      g.fillText(LOOSE[(r() * LOOSE.length) | 0], x, y);
    }
  }
  g.globalAlpha = 1;

  g.fillStyle = '#ffd2a8';
  g.textAlign = 'center';
  g.font = `700 46px ${MONO}`;
  g.fillText('antonocik', 256, 590);
  g.fillStyle = '#ff9d4d';
  g.font = `400 13px ${MONO}`;
  g.fillText('SIDE A · JUKEBOX', 256, 616);
  g.strokeStyle = '#ff9d4d66';
  g.lineWidth = 2;
  g.strokeRect(8, 8, W - 16, H - 16);
}

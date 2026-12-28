// The room: a desk, a turntable, a shelf, and a city that lives on the record.
// Every surface here is painted on a canvas, so nothing is downloaded but three.

import * as THREE from 'three';
import { drawCover, rng } from './art.js';

const MONO = 'ui-monospace, Menlo, Consolas, monospace';
const LOOSE = 'abcdefghijkmnopqrstuvwxyz0123456789{}[]()<>?=+*/%$#@&|;:!~^';

function sheet(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(canvas, repeat) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function woodCanvas() {
  const c = sheet(1024, 512);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#4a2a15');
  grad.addColorStop(0.45, '#5b3319');
  grad.addColorStop(1, '#341a0b');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);
  const r = rng(41);
  for (let i = 0; i < 90; i++) {
    const y = r() * 512;
    g.strokeStyle = `rgba(${200 + r() * 40}, ${150 + r() * 40}, ${90 + r() * 40}, ${0.04 + r() * 0.08})`;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 4 + (r() - 0.5) * 3);
    g.stroke();
  }
  g.font = `400 9px ${MONO}`;
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255, 196, 128, ${0.02 + r() * 0.05})`;
    g.fillText(LOOSE[(r() * LOOSE.length) | 0], r() * 1024, r() * 512);
  }
  return c;
}

function wallCanvas() {
  const c = sheet(1024, 640);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, '#0d0a17');
  grad.addColorStop(0.6, '#120d1d');
  grad.addColorStop(1, '#080610');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 640);
  const r = rng(9);
  g.font = `400 10px ${MONO}`;
  for (let y = 10; y < 640; y += 13) {
    for (let x = 6; x < 1024; x += 8) {
      if (r() > 0.22) continue;
      g.fillStyle = `rgba(${110 + r() * 60}, ${90 + r() * 60}, ${170 + r() * 60}, ${0.05 + r() * 0.12})`;
      g.fillText(LOOSE[(r() * LOOSE.length) | 0], x, y);
    }
  }
  const vign = g.createRadialGradient(512, 250, 60, 512, 320, 620);
  vign.addColorStop(0, 'rgba(255,170,90,0.06)');
  vign.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = vign;
  g.fillRect(0, 0, 1024, 640);
  return c;
}

function vinylCanvas() {
  const size = 1024;
  const c = sheet(size, size);
  const g = c.getContext('2d');
  g.fillStyle = '#0a0a0f';
  g.fillRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const r = rng(3);
  for (let i = 1; i < 130; i++) {
    const rad = 170 + i * 2.9 + r() * 1.6;
    g.strokeStyle = i % 9 === 0 ? 'rgba(150,160,190,0.14)' : `rgba(120,125,150,${0.03 + r() * 0.05})`;
    g.lineWidth = i % 9 === 0 ? 1.6 : 0.8;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.stroke();
  }
  g.font = `700 11px ${MONO}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const words = ['antonocik', 'side a', '33 rpm', 'home', 'night', 'warm', 'signal', 'groove', 'kota', 'subuh'];
  for (let ring = 0; ring < 46; ring++) {
    const rad = 182 + ring * 7.6;
    const count = Math.floor((rad * 2 * Math.PI) / 13);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ring * 0.13;
      g.save();
      g.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      g.rotate(a + Math.PI / 2);
      g.fillStyle = i % 11 === 0 ? 'rgba(240,210,170,0.30)' : 'rgba(190,190,210,0.10)';
      const word = words[ring % words.length];
      g.fillText(i % 37 === 0 ? word : LOOSE[(r() * LOOSE.length) | 0], 0, 0);
      g.restore();
    }
  }
  const sheen = g.createLinearGradient(0, 0, size, size);
  sheen.addColorStop(0, 'rgba(120,150,255,0.0)');
  sheen.addColorStop(0.42, 'rgba(130,160,255,0.14)');
  sheen.addColorStop(0.5, 'rgba(255,190,140,0.10)');
  sheen.addColorStop(0.62, 'rgba(120,150,255,0.0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.2)');
  g.fillStyle = sheen;
  g.fillRect(0, 0, size, size);
  return c;
}

function labelCanvas(track) {
  const c = sheet(512, 512);
  const g = c.getContext('2d');
  const accent = track.palette.accent;
  g.fillStyle = accent;
  g.beginPath();
  g.arc(256, 256, 250, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.28)';
  for (const radius of [250, 204, 168]) {
    g.lineWidth = 4;
    g.beginPath();
    g.arc(256, 256, radius, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = 'rgba(0,0,0,0.72)';
  g.beginPath();
  g.arc(256, 256, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(20,10,6,0.82)';
  g.textAlign = 'center';
  g.font = `700 30px ${MONO}`;
  g.fillText(String(track.title).toUpperCase(), 256, 160, 300);
  g.font = `400 16px ${MONO}`;
  g.fillText('antonocik', 256, 350);
  g.font = `400 12px ${MONO}`;
  g.fillText(`SIDE A · ${track.no} · 33 1/3`, 256, 378);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    g.strokeStyle = 'rgba(20,10,6,0.35)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236);
    const inner = i % 5 === 0 ? 214 : 226;
    g.lineTo(256 + Math.cos(a) * inner, 256 + Math.sin(a) * inner);
    g.stroke();
  }
  return c;
}

function windowsCanvas() {
  const c = sheet(128, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#0a0a12';
  g.fillRect(0, 0, 128, 256);
  const r = rng(77);
  for (let y = 8; y < 248; y += 14) {
    for (let x = 8; x < 120; x += 13) {
      if (r() > 0.45) continue;
      g.fillStyle = r() > 0.8 ? 'rgba(255,255,255,0.95)' : 'rgba(255,235,200,0.72)';
      g.fillRect(x, y, 6, 8);
    }
  }
  return c;
}

function drawVu(canvas, g, level) {
  const W = canvas.width;
  const H = canvas.height;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#e8d9b4';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2a2118';
  g.lineWidth = 2;
  g.strokeRect(1, 1, W - 2, H - 2);
  const cx = W * 0.5;
  const cy = H * 0.96;
  const rad = H * 0.8;
  g.strokeStyle = '#3a2c1e';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(cx, cy, rad, Math.PI * 1.12, Math.PI * 1.88);
  g.stroke();
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 1.15 + (i / 12) * Math.PI * 0.7;
    g.strokeStyle = i > 9 ? '#b13a2a' : '#3a2c1e';
    g.lineWidth = i % 3 === 0 ? 2 : 1;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (rad - 3), cy + Math.sin(a) * (rad - 3));
    g.lineTo(cx + Math.cos(a) * (rad + 4), cy + Math.sin(a) * (rad + 4));
    g.stroke();
  }
  g.fillStyle = '#2a2118';
  g.font = `700 9px ${MONO}`;
  g.textAlign = 'left';
  g.fillText('VU', 6, 14);
  g.textAlign = 'right';
  g.fillText('+3', W - 6, 14);
  const a = Math.PI * 1.15 + Math.min(1, level) * Math.PI * 0.7;
  g.strokeStyle = '#1a1208';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(a) * (rad - 6), cy + Math.sin(a) * (rad - 6));
  g.stroke();
  g.fillStyle = '#1a1208';
  g.beginPath();
  g.arc(cx, cy, 4, 0, Math.PI * 2);
  g.fill();
}

function buildVU() {
  const canvas = sheet(160, 96);
  const t = tex(canvas);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.18),
    new THREE.MeshBasicMaterial({ map: t, toneMapped: false })
  );
  return { canvas, g: canvas.getContext('2d'), tex: t, plane };
}

export class Room {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts || {};
    this.hoverIndex = -1;
    this.selected = -1;
    this.playing = false;
    this.cityRise = 0;
    this.cityTarget = 0;
    this.spin = 0;
    this.armNow = 0.58;
    this.armTarget = 0.58;
    this.level = 0;
    this.pointer = { x: 0, y: 0 };
    this.camX = 0;
    this.camY = 0;
    this.tip = null;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pickables = [];
    this.sleeves = [];
    this.buildings = [];
    this.lastVu = 0;
    this.fpsFrames = 0;
    this.fpsTime = 0;
  }

  init() {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = renderer;

    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color('#07060d');
    scene.fog = new THREE.Fog('#07060d', 5.2, 10);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);
    this.camera.position.set(0, 2.08, 3.22);
    this.target = new THREE.Vector3(0, 0.68, -0.18);
    this.camera.lookAt(this.target);

    this.buildRoom();
    this.buildTurntable();
    this.buildAmp();
    this.buildSpeaker();
    this.buildShelf();
    this.buildPlant();
    this.buildLamp();
    this.buildProps();
    this.buildSleeves();
    this.buildCity();
    this.buildDust();
    this.buildLights();

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.clock = new THREE.Clock();
    this.bindPointer();
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(this.canvas.parentElement);
    this.loop();
    return this;
  }

  buildLights() {
    const scene = this.scene;
    scene.add(new THREE.HemisphereLight(0x6b5f9e, 0x1a1008, 0.7));

    const key = new THREE.SpotLight(0xffd9a8, 40, 10, 0.85, 0.75, 1.6);
    key.position.set(1.3, 3.1, 2.5);
    key.target.position.set(-0.1, 0.4, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0012;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 9;
    scene.add(key, key.target);
    this.key = key;

    const cool = new THREE.DirectionalLight(0x6b84ff, 0.9);
    cool.position.set(-2.4, 2.2, -1.2);
    scene.add(cool);

    const lamp = (this.lampLight = new THREE.PointLight(0xffa45a, 7, 3.6, 2));
    lamp.position.set(-0.36, 0.74, -1.3);
    scene.add(lamp);
    this.lampBase = 7;

    const plate = (this.plateLight = new THREE.PointLight(0xffd0a0, 2.6, 2.6, 2));
    plate.position.set(0.5, 1.15, 0.55);
    scene.add(plate);

    const city = (this.cityLight = new THREE.PointLight(0xff9d4d, 0, 1.6, 2));
    city.position.set(0, 0.32, 0.1);
    scene.add(city);

    const wallLight = new THREE.SpotLight(0xffc78a, 14, 4.5, 0.75, 0.8, 1.4);
    wallLight.position.set(-1.2, 2.35, 0.4);
    wallLight.target.position.set(-1.5, 1.5, -1.8);
    scene.add(wallLight, wallLight.target);
  }

  buildRoom() {
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.16, 3.5),
      new THREE.MeshStandardMaterial({ map: tex(woodCanvas(), [3.2, 1.6]), roughness: 0.72, metalness: 0.06 })
    );
    desk.position.set(0, -0.08, 0.18);
    desk.receiveShadow = true;
    this.scene.add(desk);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 5.4),
      new THREE.MeshStandardMaterial({ map: tex(wallCanvas()), roughness: 0.96 })
    );
    wall.position.set(0, 2.15, -1.86);
    this.scene.add(wall);
  }

  buildTurntable() {
    const tt = (this.tt = new THREE.Group());
    tt.position.set(0, 0, 0.1);
    this.scene.add(tt);

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.1, 1.18),
      new THREE.MeshStandardMaterial({
        map: tex(woodCanvas(), [1.4, 1]),
        color: 0xd9b183,
        roughness: 0.6,
        metalness: 0.08,
      })
    );
    plinth.position.y = 0.075;
    plinth.castShadow = plinth.receiveShadow = true;
    tt.add(plinth);


    const feetMat = new THREE.MeshStandardMaterial({ color: 0x2a1b12, roughness: 0.8 });
    for (const [x, z] of [[-0.72, -0.5], [0.72, -0.5], [-0.72, 0.5], [0.72, 0.5]]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 12), feetMat);
      foot.position.set(x, 0.022, z);
      tt.add(foot);
    }

    const platter = (this.platter = new THREE.Group());
    platter.position.set(0, 0.158, 0);
    tt.add(platter);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.565, 0.565, 0.05, 96),
      new THREE.MeshStandardMaterial({ color: 0xcfc2a8, roughness: 0.28, metalness: 0.9 })
    );
    rim.castShadow = rim.receiveShadow = true;
    platter.add(rim);

    const discSide = new THREE.MeshStandardMaterial({ color: 0x0c0c12, roughness: 0.42, metalness: 0.2 });
    const discTop = new THREE.MeshStandardMaterial({
      map: tex(vinylCanvas()),
      roughness: 0.34,
      metalness: 0.35,
      color: 0xb9bcc9,
    });
    const disc = (this.disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.548, 0.548, 0.036, 96),
      [discSide, discTop, discSide]
    ));
    disc.position.y = 0.01;
    disc.castShadow = disc.receiveShadow = true;
    platter.add(disc);

    const labelTex = (this.labelTex = tex(labelCanvas({ title: 'antonocik', no: '00', palette: { accent: '#ec3d9a' } })));
    const label = (this.label = new THREE.Mesh(
      new THREE.CircleGeometry(0.188, 64),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.5, metalness: 0.05 })
    ));
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.033;
    platter.add(label);

    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.055, 12),
      new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.2, metalness: 0.95 })
    );
    spindle.position.y = 0.045;
    platter.add(spindle);

    const ring = (this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.52, 72),
      new THREE.MeshBasicMaterial({
        color: 0xff9d4d,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.034;
    platter.add(ring);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.1, 0.07, 24),
      new THREE.MeshStandardMaterial({ color: 0xc7bda6, roughness: 0.3, metalness: 0.8 })
    );
    pedestal.position.set(0.73, 0.175, -0.44);
    pedestal.castShadow = true;
    tt.add(pedestal);

    const arm = (this.arm = new THREE.Group());
    arm.position.set(0.73, 0.2, -0.44);
    tt.add(arm);
    const metal = new THREE.MeshStandardMaterial({ color: 0xd9d3c4, roughness: 0.25, metalness: 0.92 });

    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.52, 10), metal);
    tube.rotation.x = Math.PI / 2;
    tube.position.z = 0.26;
    tube.castShadow = true;
    arm.add(tube);

    const weight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.09, 16),
      new THREE.MeshStandardMaterial({ color: 0x2b2b32, roughness: 0.4, metalness: 0.7 })
    );
    weight.rotation.x = Math.PI / 2;
    weight.position.z = -0.05;
    arm.add(weight);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.03, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x201a17, roughness: 0.5, metalness: 0.4 })
    );
    head.position.set(0, -0.02, 0.49);
    head.castShadow = true;
    arm.add(head);

    const needle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.002, 0.05, 6),
      new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.2, metalness: 0.9 })
    );
    needle.position.set(0, -0.045, 0.52);
    arm.add(needle);
    arm.rotation.y = this.armNow;

    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.012, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 0.9 })
    );
    slot.position.set(0.6, 0.135, 0.36);
    tt.add(slot);
    const pitch = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.02, 0.045),
      new THREE.MeshStandardMaterial({ color: 0xcfc6b2, roughness: 0.3, metalness: 0.7 })
    );
    pitch.position.set(0.6, 0.147, 0.3);
    pitch.castShadow = true;
    tt.add(pitch);

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.6, 0.1, 24),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(0, 0.16, 0);
    hit.userData.toggle = true;
    tt.add(hit);
    this.platterHit = hit;
  }

  buildAmp() {
    const amp = new THREE.Group();
    amp.position.set(0, 0, -0.8);
    this.scene.add(amp);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.78, 0.36, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x26242a, roughness: 0.55, metalness: 0.35 })
    );
    body.position.y = 0.18;
    body.castShadow = body.receiveShadow = true;
    amp.add(body);

    const face = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.3, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xc9c6bd, roughness: 0.34, metalness: 0.8 })
    );
    face.position.set(0, 0.19, 0.29);
    amp.add(face);

    for (const [i, x] of [-0.36, -0.02].entries()) {
      const vu = buildVU();
      vu.plane.position.set(x, 0.21, 0.315);
      amp.add(vu.plane);
      (this.vus = this.vus || []).push(vu);
      void i;
    }

    const knobMat = new THREE.MeshStandardMaterial({ color: 0x1b1a1e, roughness: 0.4, metalness: 0.7 });
    for (let i = 0; i < 3; i++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.03, 18), knobMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(0.36 + i * 0.16, 0.19, 0.315);
      amp.add(knob);
    }

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xff6a3d })
    );
    led.position.set(0.76, 0.09, 0.315);
    amp.add(led);
    this.led = led;

    const plate = sheet(512, 96);
    const g = plate.getContext('2d');
    g.fillStyle = '#c9c6bd';
    g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#2a2620';
    g.font = `700 26px ${MONO}`;
    g.fillText('antonocik', 18, 46);
    g.font = `400 15px ${MONO}`;
    g.fillText('STEREO AMPLIFIER · MODEL A', 18, 72);
    g.fillStyle = '#8a2a1a';
    g.fillRect(432, 30, 62, 26);
    g.fillStyle = '#f0e2c8';
    g.font = `700 13px ${MONO}`;
    g.fillText('ON', 446, 49);
    const brand = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.098),
      new THREE.MeshStandardMaterial({ map: tex(plate), roughness: 0.4, metalness: 0.4 })
    );
    brand.position.set(-0.49, 0.09, 0.31);
    amp.add(brand);

    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.2),
      new THREE.MeshBasicMaterial({
        color: 0xffa04a,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(0, 0.005, 0.34);
    amp.add(glow);
    this.ampGlow = glow;
  }

  buildSpeaker() {
    const sp = new THREE.Group();
    sp.position.set(1.52, 0, -0.72);
    sp.rotation.y = -0.28;
    this.scene.add(sp);

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 1.0, 0.48),
      new THREE.MeshStandardMaterial({ map: tex(woodCanvas(), [1, 1.5]), color: 0x8a6a4a, roughness: 0.68 })
    );
    cab.position.y = 0.5;
    cab.castShadow = cab.receiveShadow = true;
    sp.add(cab);

    const baffle = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.94, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x17161a, roughness: 0.95 })
    );
    baffle.position.set(0, 0.5, 0.245);
    sp.add(baffle);

    const ringMat = new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.3, metalness: 0.8 });
    for (const [y, r] of [[0.34, 0.19], [0.72, 0.1]]) {
      const surround = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 12, 40), ringMat);
      surround.position.set(0, y, 0.262);
      sp.add(surround);
      const cone = new THREE.Mesh(
        new THREE.CircleGeometry(r * 0.92, 40),
        new THREE.MeshStandardMaterial({ color: 0x4a4640, roughness: 0.85 })
      );
      cone.position.set(0, y, 0.258);
      sp.add(cone);
      const dust = new THREE.Mesh(
        new THREE.SphereGeometry(r * 0.32, 20, 14),
        new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.6, metalness: 0.2 })
      );
      dust.position.set(0, y, 0.285);
      dust.scale.z = 0.4;
      sp.add(dust);
    }
  }

  buildShelf() {
    const shelfMat = new THREE.MeshStandardMaterial({
      map: tex(woodCanvas(), [2, 0.4]),
      color: 0xb08050,
      roughness: 0.7,
    });
    for (const y of [0.96, 1.48]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.055, 0.3), shelfMat);
      board.position.set(0.95, y, -1.62);
      board.castShadow = board.receiveShadow = true;
      this.scene.add(board);
    }
    const back = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.9, 0.02),
      new THREE.MeshStandardMaterial({ map: tex(wallCanvas()), color: 0x5a4a6a, roughness: 1 })
    );
    back.position.set(0.95, 1.22, -1.75);
    this.scene.add(back);

    const r = rng(19);
    const spineColors = [0x7e2f27, 0x98661f, 0x2c566a, 0x3b3a38, 0x56683a, 0x8a5a7a, 0xa8916a, 0x264a5a, 0x6a2a3a];
    for (const y of [0.96, 1.48]) {
      let x = 0.95 - 1.68 + r() * 0.03;
      while (x < 0.95 + 1.66) {
        const w = 0.045 + r() * 0.09;
        const h = 0.2 + r() * 0.14;
        const d = 0.2 + r() * 0.06;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshStandardMaterial({ color: spineColors[(r() * spineColors.length) | 0], roughness: 0.72 })
        );
        book.position.set(x + w / 2, y + 0.028 + h / 2, -1.62);
        book.castShadow = true;
        this.scene.add(book);
        x += w + 0.012 + r() * 0.012;
      }
    }
  }

  buildPlant() {
    const plant = new THREE.Group();
    plant.position.set(-1.9, 0, -0.95);
    this.scene.add(plant);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.13, 0.28, 22),
      new THREE.MeshStandardMaterial({ color: 0x8a4222, roughness: 0.8 })
    );
    pot.position.y = 0.14;
    pot.castShadow = pot.receiveShadow = true;
    plant.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 20),
      new THREE.MeshStandardMaterial({ color: 0x241408, roughness: 1 })
    );
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.276;
    plant.add(soil);

    const r = rng(23);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x3d7a3a,
      roughness: 0.62,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + r() * 0.4;
      const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), leafMat);
      leaf.scale.set(0.55 + r() * 0.5, 1.5 + r() * 0.9, 1);
      leaf.position.set(Math.cos(a) * 0.08, 0.42 + r() * 0.28, Math.sin(a) * 0.08);
      leaf.rotation.set(0.35 + r() * 0.9, a, (r() - 0.5) * 0.7);
      leaf.castShadow = true;
      plant.add(leaf);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.007, 0.3, 5),
        new THREE.MeshStandardMaterial({ color: 0x2c5428, roughness: 0.8 })
      );
      stem.position.set(Math.cos(a) * 0.05, 0.4, Math.sin(a) * 0.05);
      stem.rotation.z = Math.cos(a) * 0.3;
      stem.rotation.x = Math.sin(a) * 0.3;
      plant.add(stem);
    }
  }

  buildLamp() {
    const lamp = new THREE.Group();
    lamp.position.set(-0.36, 0, -1.3);
    this.scene.add(lamp);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.17, 0.045, 24),
      new THREE.MeshStandardMaterial({ color: 0x3a2312, roughness: 0.5, metalness: 0.2 })
    );
    base.position.y = 0.022;
    base.castShadow = true;
    lamp.add(base);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0xb9a887, roughness: 0.3, metalness: 0.8 })
    );
    stem.position.y = 0.33;
    lamp.add(stem);

    const shade = (this.shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.21, 0.2, 28, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xffd8a8,
        emissive: 0xffa45a,
        emissiveIntensity: 1.6,
        roughness: 0.5,
        side: THREE.DoubleSide,
      })
    ));
    shade.position.y = 0.64;
    lamp.add(shade);

    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 24),
      new THREE.MeshBasicMaterial({
        color: 0xffc07a,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.53;
    lamp.add(glow);
  }

  buildProps() {
    const mug = new THREE.Group();
    mug.position.set(0.98, 0, -0.18);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.05, 0.09, 20),
      new THREE.MeshStandardMaterial({ color: 0xe4dccd, roughness: 0.36, metalness: 0.05 })
    );
    cup.position.y = 0.045;
    cup.castShadow = true;
    mug.add(cup);
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.052, 20),
      new THREE.MeshStandardMaterial({ color: 0x2a1508, roughness: 0.28, metalness: 0.1 })
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.087;
    mug.add(coffee);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.009, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xe4dccd, roughness: 0.4 })
    );
    handle.position.set(0.062, 0.05, 0);
    mug.add(handle);
    this.scene.add(mug);

    const hp = new THREE.Group();
    hp.position.set(0.62, 0.014, 0.55);
    hp.rotation.y = 0.5;
    const hpMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.42, metalness: 0.35 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.013, 8, 30, Math.PI), hpMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.02;
    hp.add(band);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 18), hpMat);
      ear.rotation.x = Math.PI / 2;
      ear.position.set(s * 0.13, 0.02, 0);
      hp.add(ear);
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16),
        new THREE.MeshStandardMaterial({ color: 0x1e1c22, roughness: 0.8 })
      );
      pad.rotation.x = Math.PI / 2;
      pad.position.set(s * 0.13, 0.02, 0.004);
      hp.add(pad);
    }
    this.scene.add(hp);

    const tape = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.022, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x2a2620, roughness: 0.6, metalness: 0.1 })
    );
    tape.position.set(0.98, 0.012, 0.36);
    tape.rotation.y = -0.35;
    tape.castShadow = true;
    this.scene.add(tape);
    const sticker = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xd8b078, roughness: 0.8 })
    );
    sticker.rotation.x = -Math.PI / 2;
    sticker.rotation.z = -0.35;
    sticker.position.set(0.98, 0.024, 0.36);
    this.scene.add(sticker);

    const stack = new THREE.Group();
    stack.position.set(-1.24, 0, 0.5);
    const lpMat = new THREE.MeshStandardMaterial({ color: 0x121218, roughness: 0.42, metalness: 0.25 });
    [0xd4562a, 0xe0c05a, 0x4a8a9a].forEach((color, i) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.009, 48), lpMat);
      disc.position.y = 0.012 + i * 0.011;
      disc.rotation.y = i * 0.4;
      disc.castShadow = true;
      stack.add(disc);
      const lab = new THREE.Mesh(
        new THREE.CircleGeometry(0.062, 24),
        new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
      );
      lab.rotation.x = -Math.PI / 2;
      lab.position.y = 0.0172 + i * 0.011;
      stack.add(lab);
    });
    this.scene.add(stack);

    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.03, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x22335a, roughness: 0.7 })
    );
    book.position.set(-0.86, 0.015, 0.5);
    book.rotation.y = 0.22;
    book.castShadow = book.receiveShadow = true;
    this.scene.add(book);
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.024, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 0.9 })
    );
    pages.position.set(-0.86, 0.014, 0.5);
    pages.rotation.y = 0.22;
    this.scene.add(pages);
  }

  buildSleeves() {
    const group = (this.sleeveGroup = new THREE.Group());
    this.scene.add(group);

    const tracks = this.opts.tracks || [];
    tracks.forEach((track, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = -1.98 + col * 0.46;
      const y = 1.18 + (1 - row) * 0.48;

      const art = document.createElement('canvas');
      drawCover(art, track, 300);
      const map = tex(art);

      const g = new THREE.Group();
      g.position.set(x, y, -1.79);
      group.add(g);

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.43, 0.43, 0.03),
        new THREE.MeshStandardMaterial({
          color: 0x2a1a10,
          roughness: 0.55,
          metalness: 0.15,
          emissive: 0x000000,
        })
      );
      frame.castShadow = true;
      g.add(frame);

      const cover = new THREE.Mesh(
        new THREE.PlaneGeometry(0.395, 0.395),
        new THREE.MeshStandardMaterial({
          map,
          emissiveMap: map,
          emissive: 0xffffff,
          emissiveIntensity: 0.32,
          roughness: 0.55,
          metalness: 0.04,
        })
      );
      cover.position.z = 0.017;
      g.add(cover);

      const mark = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.012),
        new THREE.MeshBasicMaterial({
          color: track.palette.accent,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      mark.position.set(0, -0.222, 0.02);
      g.add(mark);

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.46, 0.1),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.z = 0.02;
      hit.userData.pick = i;
      g.add(hit);
      this.pickables.push(hit);

      this.sleeves.push({ mesh: g, hit, mark, frame, baseY: g.position.y, baseZ: g.position.z, track });
    });

    for (const y of [0.94, 1.42]) {
      const ledge = new THREE.Mesh(
        new THREE.BoxGeometry(1.44, 0.022, 0.1),
        new THREE.MeshStandardMaterial({ map: tex(woodCanvas(), [1, 0.2]), color: 0x8a5a34, roughness: 0.6 })
      );
      ledge.position.set(-1.52, y, -1.76);
      ledge.castShadow = true;
      group.add(ledge);
    }

    const plaque = sheet(512, 96);
    const pg = plaque.getContext('2d');
    pg.fillStyle = '#f0d8b4';
    pg.font = `700 30px ${MONO}`;
    pg.fillText('ANTONOCIK', 12, 42);
    pg.fillStyle = '#a98a64';
    pg.font = `400 16px ${MONO}`;
    pg.fillText('SIX RECORDS · PICK ONE', 12, 72);
    pg.strokeStyle = '#a98a6477';
    pg.lineWidth = 2;
    pg.beginPath();
    pg.moveTo(12, 84);
    pg.lineTo(500, 84);
    pg.stroke();
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.17),
      new THREE.MeshBasicMaterial({ map: tex(plaque), transparent: true, toneMapped: false })
    );
    plate.position.set(-1.52, 0.8, -1.8);
    group.add(plate);
  }

  buildCity() {
    const city = (this.city = new THREE.Group());
    city.position.y = 0.036;
    this.platter.add(city);

    const winTex = tex(windowsCanvas());
    const towerMat = new THREE.MeshStandardMaterial({
      map: winTex,
      color: 0x0f0d16,
      emissive: 0xff9d4d,
      emissiveMap: winTex,
      emissiveIntensity: 1.1,
      roughness: 0.6,
      metalness: 0.2,
    });
    this.cityMat = towerMat;

    const r = rng(101);
    const place = (x, z, w, d, h, delay) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
      b.position.y = h / 2;
      b.castShadow = true;
      const pivot = new THREE.Group();
      pivot.position.set(x, 0, z);
      pivot.add(b);
      city.add(pivot);
      this.buildings.push({ pivot, h, delay, phase: r() * Math.PI * 2 });
      return b;
    };

    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + 0.2;
      const rad = 0.14 + r() * 0.24;
      const h = 0.035 + Math.pow(r(), 2) * 0.15;
      place(Math.cos(a) * rad, Math.sin(a) * rad, 0.03 + r() * 0.03, 0.03 + r() * 0.03, h, r() * 0.5);
    }

    const towerH = 0.26;
    place(0.03, -0.04, 0.075, 0.075, towerH, 0.05);

    const spire = (this.spire = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, 0.13, 4),
      new THREE.MeshStandardMaterial({ color: 0x1a1420, emissive: 0xff9d4d, emissiveIntensity: 0.9, roughness: 0.5 })
    ));
    spire.position.set(0.03, towerH + 0.06, -0.04);
    spire.rotation.y = Math.PI / 4;
    city.add(spire);

    const crossV = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.06, 0.008),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
    );
    crossV.position.set(0.03, towerH + 0.15, -0.04);
    city.add(crossV);
    const crossH = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.008, 0.008),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
    );
    crossH.position.set(0.03, towerH + 0.155, -0.04);
    city.add(crossH);

    city.scale.y = 0.001;
    city.visible = false;
  }

  buildDust() {
    const count = 180;
    const pos = new Float32Array(count * 3);
    const r = rng(55);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 4.6;
      pos[i * 3 + 1] = r() * 1.9 + 0.1;
      pos[i * 3 + 2] = (r() - 0.5) * 2.6 - 0.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd2a0,
      size: 0.0075,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  bindPointer() {
    const canvas = this.canvas;
    let down = null;
    canvas.addEventListener('pointermove', (e) => {
      const p = this.ndcOf(e);
      this.pointer.x = p.x;
      this.pointer.y = p.y;
      const hit = this.pickAt(p.x, p.y, false);
      const index = hit && hit.pick != null ? hit.pick : -1;
      if (this.opts.onHover) {
        const s = this.sleeves[index];
        this.opts.onHover(s ? s.track : null, e.clientX, e.clientY);
      }
    });
    canvas.addEventListener('pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 7) return;
      const p = this.ndcOf(e);
      const hit = this.pickAt(p.x, p.y, true);
      if (!hit) return;
      if (hit.pick != null && this.opts.onPick) this.opts.onPick(hit.pick);
      else if (hit.toggle && this.opts.onToggle) this.opts.onToggle();
    });
    canvas.addEventListener('pointerleave', () => {
      this.setHover(-1);
      if (this.opts.onHover) this.opts.onHover(null, 0, 0);
    });
  }

  ndcOf(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: 1 - ((e.clientY - r.top) / r.height) * 2,
    };
  }

  pickAt(nx, ny, commit) {
    if (!this.raycaster) return null;
    this.ndc.set(nx, ny);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects([...this.pickables, this.platterHit], false);
    if (!hits.length) {
      if (!commit) this.setHover(-1);
      return null;
    }
    const first = hits[0].object;
    if (!commit) this.setHover(first.userData.pick != null ? first.userData.pick : -1);
    return first.userData;
  }

  setHover(index) {
    if (index === this.hoverIndex) return;
    this.hoverIndex = index;
    this.canvas.style.cursor = index >= 0 ? 'pointer' : 'default';
    this.sleeves.forEach((s, k) => {
      s.mesh.position.y = s.baseY;
      s.mesh.position.z = s.baseZ + (k === index ? 0.035 : 0) + (k === this.selected ? 0.018 : 0);
      s.mesh.scale.setScalar(k === index ? 1.05 : 1);
      s.mark.material.opacity = k === this.selected ? 0.9 : 0;
      s.frame.material.emissive.set(k === this.selected ? s.track.palette.accent : 0x000000);
      s.frame.material.emissiveIntensity = k === this.selected ? 0.55 : 0;
    });
  }

  select(index) {
    this.selected = index;
    const s = this.sleeves[index];
    if (!s) {
      this.sleeves.forEach((sl) => {
        sl.mark.material.opacity = 0;
        sl.frame.material.emissive.set(0x000000);
        sl.mesh.position.z = sl.baseZ;
      });
      return;
    }
    const track = s.track;
    this.labelTex.image = labelCanvas(track);
    this.labelTex.needsUpdate = true;
    const accent = new THREE.Color(track.palette.accent);
    this.ring.material.color.copy(accent);
    this.cityMat.emissive.copy(accent);
    this.spire.material.emissive.copy(accent);
    this.cityLight.color.copy(accent);
    this.led.material.color.copy(accent);
    this.ampGlow.material.color.copy(accent);
    this.sleeves.forEach((sl, k) => {
      sl.mark.material.color.set(sl.track.palette.accent);
      sl.mark.material.opacity = k === index ? 0.9 : 0;
      sl.mesh.position.z = sl.baseZ + (k === index ? 0.018 : 0);
      sl.frame.material.emissive.set(k === index ? sl.track.palette.accent : 0x000000);
      sl.frame.material.emissiveIntensity = k === index ? 0.55 : 0;
    });
    if (this.opts.onAccent) this.opts.onAccent(track.palette.accent);
  }

  setPlaying(on) {
    this.playing = on;
    this.armTarget = on ? -0.35 : 0.55;
    this.cityTarget = on ? 1 : 0;
    if (on) this.city.visible = true;
  }

  resize() {
    const el = this.canvas.parentElement;
    if (!el) return;
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  loop() {
    const frame = () => {
      this.frame = requestAnimationFrame(frame);
      const dt = Math.min(0.05, this.clock.getDelta());
      const t = this.clock.elapsedTime;
      const target = this.opts.getLevel ? this.opts.getLevel() : 0;
      this.level += (target - this.level) * Math.min(1, dt * 9);

      if (this.playing) this.spin += dt * 3.49;
      this.platter.rotation.y = this.spin;

      this.armNow += (this.armTarget - this.armNow) * Math.min(1, dt * 3.4);
      this.arm.rotation.y = this.armNow;

      this.cityRise += (this.cityTarget - this.cityRise) * Math.min(1, dt * 2.4);
      const ease = (v) => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 3);
      for (const b of this.buildings) {
        const local = ease((this.cityRise - b.delay) / ((1 - b.delay) || 1));
        const wobble = 1 + (this.level * 0.1 + 0.02) * Math.sin(t * 5.5 + b.phase);
        b.pivot.scale.y = Math.max(0.001, local * wobble);
      }
      this.city.visible = this.cityRise > 0.005;
      this.city.scale.y = 0.001 + ease(this.cityRise) * 0.999;
      this.cityMat.emissiveIntensity = 0.45 + this.level * 1.15;
      this.spire.material.emissiveIntensity = 0.4 + this.level * 1.1;
      this.cityLight.intensity = this.cityRise * (0.45 + this.level * 1.5);
      this.ring.material.opacity = this.playing ? 0.06 + this.level * 0.5 : 0;
      this.ring.scale.setScalar(1 + Math.sin(t * 2.2) * 0.02 + this.level * 0.06);

      this.lampLight.intensity = this.lampBase * (0.94 + Math.sin(t * 2.7) * 0.03 + Math.sin(t * 7.3) * 0.015);
      this.shade.material.emissiveIntensity = 1.45 + Math.sin(t * 2.7) * 0.08;
      this.disc.scale.set(1 + this.level * 0.004, 1, 1 - this.level * 0.004);

      if (this.reduced) {
        this.camX = this.camY = 0;
      } else {
        this.camX += (this.pointer.x * 0.13 - this.camX) * Math.min(1, dt * 2.2);
        this.camY += (-this.pointer.y * 0.07 - this.camY) * Math.min(1, dt * 2.2);
      }
      this.camera.position.x = this.camX + Math.sin(t * 0.25) * 0.02;
      this.camera.position.y = 2.08 + this.camY;
      this.camera.lookAt(this.target);

      if (this.dust && !this.reduced) {
        this.dust.rotation.y = t * 0.012;
        this.dust.position.y = Math.sin(t * 0.15) * 0.03;
      }

      if (t - this.lastVu > 0.08) {
        this.lastVu = t;
        const jitter = 1 + Math.random() * 0.05;
        drawVu(this.vus[0].canvas, this.vus[0].g, Math.min(1, this.level * jitter + 0.03));
        drawVu(this.vus[1].canvas, this.vus[1].g, Math.min(1, this.level * jitter * 0.92 + 0.02));
        this.vus[0].tex.needsUpdate = true;
        this.vus[1].tex.needsUpdate = true;
      }

      this.renderer.render(this.scene, this.camera);

      this.fpsFrames++;
      this.fpsTime += dt;
      if (this.fpsTime > 0.6) {
        if (this.opts.onFps) this.opts.onFps(this.fpsFrames / this.fpsTime);
        this.fpsFrames = 0;
        this.fpsTime = 0;
      }
    };
    frame();
  }
}

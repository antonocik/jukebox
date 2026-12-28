// The records on the shelf. Each one is a small score: tempo, chords,
// a few patterns, and the colours of its own room.

const QUALITY = {
  m7: [0, 3, 7, 10],
  m9: [0, 3, 7, 10, 14],
  maj7: [0, 4, 7, 11],
  maj9: [0, 4, 7, 11, 14],
  '6': [0, 4, 7, 9],
  add9: [0, 4, 7, 14],
  sus2: [0, 2, 7, 12],
  m: [0, 3, 7, 12],
};

export const TRACKS = [
  {
    id: 'kota_kecil',
    no: '01',
    title: 'Kota Kecil',
    artist: 'antonocik',
    year: 2021,
    bpm: 84,
    bars: 32,
    chordBars: 2,
    root: 45, // A2
    mode: 'minor',
    chords: [
      { name: 'Am7', off: 0, q: 'm7' },
      { name: 'Fmaj7', off: -4, q: 'maj7' },
      { name: 'Cmaj7', off: 3, q: 'maj7' },
      { name: 'G6', off: 10, q: '6' },
    ],
    drums: {
      kick: 'x......x..x.....',
      snare: '....x.......x...',
      hat: '..x...x...x...x.',
      clap: '',
      open: '',
    },
    bass: [0, null, null, null, 7, null, null, null, 0, null, null, null, 12, null, 7, null],
    arp: [0, null, 1, null, 2, null, 3, null, 2, null, 1, null, 0, null, 2, null],
    lead: true,
    swing: 0.16,
    space: 0.42,
    arpWave: 'triangle',
    bassWave: 'triangle',
    palette: {
      bg: '#171009',
      ink: '#f0d4ad',
      accent: '#ff9d4d',
      dim: '#8a6a4a',
      spine: '#8a4a24',
      cool: '#3d6a8a',
    },
    caption: 'tape hiss, one fan, and a lamp left on',
  },
  {
    id: 'neon_hujan',
    no: '02',
    title: 'Neon Hujan',
    artist: 'antonocik',
    year: 2022,
    bpm: 104,
    bars: 32,
    chordBars: 2,
    root: 42, // F#2
    mode: 'minor',
    chords: [
      { name: 'F#m9', off: 0, q: 'm9' },
      { name: 'Dmaj7', off: -4, q: 'maj7' },
      { name: 'Aadd9', off: 3, q: 'add9' },
      { name: 'Esus2', off: 10, q: 'sus2' },
    ],
    drums: {
      kick: 'x...x...x...x...',
      snare: '....x.......x...',
      hat: '..x...x...x...x.',
      clap: '',
      open: '..............x.',
    },
    bass: [0, null, 0, null, 0, null, 7, null, 0, null, 0, null, 10, null, 7, null],
    arp: [0, 1, 2, 3, 0, 2, 3, 2, 0, 1, 2, 3, 3, 2, 1, 0],
    lead: false,
    swing: 0.02,
    space: 0.5,
    arpWave: 'square',
    bassWave: 'sawtooth',
    palette: {
      bg: '#0e0a1c',
      ink: '#d9d2ff',
      accent: '#ff3f8e',
      dim: '#6f6396',
      spine: '#2c2260',
      cool: '#38d9ff',
    },
    caption: 'wet asphalt, a broken sign, the last bus home',
  },
  {
    id: 'orbit_lambat',
    no: '03',
    title: 'Orbit Lambat',
    artist: 'antonocik',
    year: 2023,
    bpm: 68,
    bars: 24,
    chordBars: 4,
    root: 50, // D3
    mode: 'major',
    chords: [
      { name: 'Dmaj9', off: 0, q: 'maj9' },
      { name: 'Bm7', off: -3, q: 'm7' },
      { name: 'Gmaj7', off: 5, q: 'maj7' },
      { name: 'Aadd9', off: 7, q: 'add9' },
    ],
    drums: {
      kick: 'x...............',
      snare: '....x.......x...',
      hat: '',
      clap: '',
      open: '',
    },
    bass: [0, null, null, null, null, null, null, null, 7, null, null, null, null, null, null, null],
    arp: [0, null, null, null, 2, null, null, null, 1, null, null, null, 3, null, null, null],
    lead: true,
    swing: 0,
    space: 0.72,
    arpWave: 'sine',
    bassWave: 'sine',
    palette: {
      bg: '#08161a',
      ink: '#c9f5ee',
      accent: '#4fe3c1',
      dim: '#4f7d7a',
      spine: '#1d4a4a',
      cool: '#7c8cff',
    },
    caption: 'slow air, a satellite, nothing in a hurry',
  },
  {
    id: 'lampu_jalan',
    no: '04',
    title: 'Lampu Jalan',
    artist: 'antonocik',
    year: 2024,
    bpm: 120,
    bars: 32,
    chordBars: 2,
    root: 48, // C3
    mode: 'minor',
    chords: [
      { name: 'Cm7', off: 0, q: 'm7' },
      { name: 'Abmaj7', off: -4, q: 'maj7' },
      { name: 'Ebmaj7', off: 3, q: 'maj7' },
      { name: 'Bbadd9', off: 10, q: 'add9' },
    ],
    drums: {
      kick: 'x...x...x...x...',
      snare: '....x.......x...',
      hat: '..x...x...x...x.',
      clap: '....x.......x...',
      open: '......x.......x.',
    },
    bass: [0, null, 0, null, 12, null, 0, null, 0, null, 7, null, 12, null, 10, null],
    arp: [0, null, 2, null, 1, null, 3, null, 0, null, 2, null, 3, null, 1, null],
    lead: false,
    swing: 0,
    space: 0.38,
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    palette: {
      bg: '#0f0d18',
      ink: '#efe4ff',
      accent: '#a878ff',
      dim: '#6a5d8a',
      spine: '#3c2a66',
      cool: '#ffb84d',
    },
    caption: 'four on the floor, sodium light, a street that keeps going',
  },
  {
    id: 'radio_antara',
    no: '05',
    title: 'Radio Antara',
    artist: 'antonocik',
    year: 2025,
    bpm: 92,
    bars: 32,
    chordBars: 2,
    root: 40, // E2
    mode: 'minor',
    chords: [
      { name: 'Em9', off: 0, q: 'm9' },
      { name: 'Cmaj7', off: -4, q: 'maj7' },
      { name: 'Gadd9', off: -9, q: 'add9' },
      { name: 'Dsus2', off: -2, q: 'sus2' },
    ],
    drums: {
      kick: 'x.....x...x.....',
      snare: '....x.......x..x',
      hat: '..x..x....x..x..',
      clap: '',
      open: '',
    },
    bass: [0, null, null, 7, null, null, 0, null, 0, null, null, 10, null, 7, null, null],
    arp: [0, null, null, 2, null, 1, null, null, 3, null, null, 2, null, 1, null, null],
    lead: true,
    swing: 0.2,
    space: 0.55,
    arpWave: 'triangle',
    bassWave: 'triangle',
    palette: {
      bg: '#141208',
      ink: '#f3ecc4',
      accent: '#e8d24f',
      dim: '#77704a',
      spine: '#4f4a1c',
      cool: '#6fa08a',
    },
    caption: 'a station between two others, half a song, then weather',
  },
  {
    id: 'subuh',
    no: '06',
    title: 'Subuh',
    artist: 'antonocik',
    year: 2026,
    bpm: 72,
    bars: 24,
    chordBars: 4,
    root: 46, // Bb2
    mode: 'major',
    chords: [
      { name: 'Bbmaj7', off: 0, q: 'maj7' },
      { name: 'Gm7', off: -3, q: 'm7' },
      { name: 'Ebmaj7', off: 5, q: 'maj7' },
      { name: 'Fadd9', off: 7, q: 'add9' },
    ],
    drums: {
      kick: 'x.......x.......',
      snare: '',
      hat: '',
      clap: '',
      open: '',
    },
    bass: [0, null, null, null, null, null, null, null, 7, null, null, null, 5, null, null, null],
    arp: [0, null, null, null, 1, null, null, null, 2, null, null, null, 3, null, null, null],
    lead: true,
    swing: 0,
    space: 0.7,
    arpWave: 'sine',
    bassWave: 'sine',
    palette: {
      bg: '#1c0e12',
      ink: '#ffe0d0',
      accent: '#ff7a6b',
      dim: '#8a5b58',
      spine: '#6b2c36',
      cool: '#ffc9a8',
    },
    caption: 'before the kettle, the sky doing its quietest thing',
  },
];

export function chordNotes(track, index) {
  const chord = track.chords[index % track.chords.length];
  const intervals = QUALITY[chord.q] ?? QUALITY.maj7;
  return {
    name: chord.name,
    root: track.root + chord.off,
    notes: intervals.map((i) => track.root + chord.off + 12 + i),
  };
}

export function trackDuration(track) {
  return (track.bars * 16 * 60) / track.bpm / 4;
}

export function trackById(id) {
  return TRACKS.find((t) => t.id === id) ?? null;
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '-:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

// The listing in the code pane. It is written from the same numbers the
// synthesiser reads, so what you see is what is playing.
export function trackSource(track) {
  const counts = track.bass.filter((v) => v != null).length;
  return [
    `// ${track.id}.js — record ${track.no}`,
    `// ${track.caption}.`,
    ``,
    `export const record = {`,
    `  title: '${track.title}',`,
    `  artist: 'antonocik',`,
    `  year: ${track.year},`,
    `  bpm: ${track.bpm},`,
    `  bars: ${track.bars},`,
    `  chords: [${track.chords.map((c) => `'${c.name}'`).join(', ')}],`,
    `  swing: ${track.swing.toFixed(2)},`,
    `  space: ${track.space.toFixed(2)},`,
    `};`,
    ``,
    `const { bpm, bars, chords } = record;`,
    `const step = 60 / bpm / 4;   // one sixteenth of a bar`,
    `const loop = bars * 16;      // the record goes round anyway`,
    ``,
    `export function play(i) {`,
    `  // drums first. everything else finds its place around them.`,
    `  if (beat(i, 'kick')) kick(i, 0.9);`,
    `  if (beat(i, 'snare')) snare(i, 0.45);`,
    `  if (beat(i, 'hat')) hat(i, 0.12);`,
    ``,
    `  // the chord holds for ${track.chordBars} bars, then hands over.`,
    `  const at = ${track.chordBars * 16};`,
    `  const chord = chords[((i / at) | 0) % chords.length];`,
    `  if (i % at === 0) pad(i, chord, at * step * 0.98);`,
    ``,
    `  // a small bass, walking nowhere in particular.`,
    `  bass(i, chord.root - 12, ${counts});`,
    ``,
    `  // the arpeggio is the room filling in the rest.`,
    `  arp(i, chord, { wave: '${track.arpWave}', space: ${track.space} });`,
    ``,
    `  return i % loop;`,
    `}`,
  ];
}

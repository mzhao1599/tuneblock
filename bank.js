// The song bank: public-domain melodies, each written here note by note as a short arrangement (melody plus a
// simple bass or chords, at most 3 notes at once), with where it comes from and why it is public domain.
// Notation (one string per part), checked by checkSong() and test/bank.mjs:
//   C4 D#5 Bb3   a note: letter, optional # or b, octave (C4 = middle C = MIDI 60)
//   :1.5 :1/3    duration in units (the song's `unit`: q = quarter, e = eighth); it sticks until changed
//   r            a rest;  C3+G3  two notes struck together in one part
//   !            after a note outside the song's key (D#5!): marks an accidental as meant
//   |            bar line: every bar must add up to the meter (the first may be the declared pickup)
//   @3           from here on, one unit lasts 3 redstone ticks (0.1 s each): tempo changes
import { writeMidi, parseMidi, INSTRUMENTS, TICK, MAX_SECONDS, inRange } from './song.js';
import { SONGS } from './songs.js';
export { SONGS };

export const TAGS = { classical: 'Classical', holiday: 'Holiday', folk: 'Folk', game: 'Heard in games', spooky: 'Spooky', birthday: 'Birthday', kids: 'Kids' };
export const PROG = { harp: 0, bass: 32, guitar: 24, flute: 73, bell: 9, chime: 14, xylophone: 13, iron_xylophone: 11, bit: 80, banjo: 105, pling: 88, cow_bell: 113, didgeridoo: 56 };
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
// pitch classes in a key ('G', 'Bb', 'F#m'...); minor keys also allow the raised 6th and 7th
export function scale(key) {
  const m = key.match(/^([A-G])(#|b)?(m?)$/);
  if (!m) throw new Error('bad key ' + key);
  const t = (LETTER[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  if (!m[3]) return new Set(MAJOR.map(k => (t + k) % 12));
  return new Set([...MAJOR.map(k => (t + 3 + k) % 12), (t + 9) % 12, (t + 11) % 12]);
}

const frac = s => { const [a, b] = s.split('/'); const v = b ? +a / +b : +a; if (!(v > 0)) throw new Error('bad duration ' + s); return v; };
// One part -> { notes: [{ tick, units, pitches }], ticks, bars: [units per bar] }; throws with the bar number on a slip.
export function parsePart(text, { key, bar, pickup = 0, t, transpose = 0 }) {
  const inKey = scale(key), notes = [], bars = [];
  let dur = 1, tick = 0, per = t, inBar = 0, b = 1;
  const where = () => `bar ${b}`;
  for (const tok of text.trim().split(/\s+/)) {
    if (tok === '|') { bars.push(inBar); inBar = 0; b++; continue; }
    if (tok[0] === '@') { per = +tok.slice(1); if (!(per >= 1) || per % 1) throw new Error(`${where()}: bad tempo ${tok}`); continue; }
    const [head, d] = tok.split(':');
    if (d !== undefined) dur = frac(d);
    const pitches = [];
    if (head !== 'r') for (const p of head.split('+')) {
      const m = p.match(/^([A-G])(#|b)?(\d)(!?)$/);
      if (!m) throw new Error(`${where()}: bad note ${tok}`);
      const v = 12 * (+m[3] + 1) + LETTER[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
      if (inKey.has(v % 12) === !!m[4]) throw new Error(`${where()}: ${p} ${m[4] ? 'is in' : 'is not in'} ${key}${m[4] ? ' (drop the !)' : ' (mark a meant accidental with !)'}`);
      pitches.push(v + transpose);
    }
    const ticks = dur * per;
    if (Math.abs(ticks - Math.round(ticks)) > 1e-9) throw new Error(`${where()}: ${tok} is ${ticks} ticks, not a whole number`);
    if (pitches.length) notes.push({ tick, units: dur, pitches });
    tick += Math.round(ticks); inBar += dur;
  }
  bars.push(inBar);
  const near = (a, x) => Math.abs(a - x) < 1e-9;
  bars.forEach((u, k) => {
    const first = k === 0, last = k === bars.length - 1;
    if (near(u, bar) || (first && pickup && near(u, pickup)) || (last && near(u, bar - pickup))) return;
    throw new Error(`bar ${k + 1} has ${+u.toFixed(4)} units, want ${first && pickup ? `${pickup} (pickup) or ` : ''}${bar}`);
  });
  return { notes, ticks: tick, bars };
}

// a part's notes move by the song's `transpose` plus its own `shift` (semitones; an octave up for a bell part...)
const partOpts = (s, p) => ({ ...s, transpose: (s.transpose ?? 0) + (p.shift ?? 0) });

// A bank song -> problems (empty = fine): notation, key, bars, instrument ranges, parts the same length, fits 90 s.
export function checkSong(s) {
  const bad = [];
  for (const k of ['id', 'title', 'by', 'source', 'tags', 'key', 'bar', 't', 'parts']) if (s[k] === undefined) bad.push(`missing ${k}`);
  for (const tag of s.tags ?? []) if (!TAGS[tag]) bad.push(`unknown tag ${tag}`);
  if (!/\b(1[0-8]\d\d|19[01]\d|192[0-8])\b/.test(s.source ?? '') && !/traditional/i.test(s.source ?? '')) bad.push('source must say traditional or give a year before 1929 (death or first publication)');
  let len = null;
  for (const [k, p] of (s.parts ?? []).entries()) {
    if (!PROG.hasOwnProperty(p.inst)) { bad.push(`part ${k}: unknown instrument ${p.inst}`); continue; }
    try {
      const r = parsePart(p.notes, partOpts(s, p)), { base } = INSTRUMENTS[p.inst];
      const out = r.notes.flatMap(n => n.pitches).filter(x => !inRange(p.inst, x));
      if (out.length) bad.push(`part ${k} (${p.inst}): ${out.length} notes outside its range ${base}..${base + 24}, e.g. ${out[0]}`);
      if (len === null) len = r.ticks; else if (r.ticks !== len) bad.push(`part ${k} is ${r.ticks} ticks long, part 0 is ${len}`);
    } catch (e) { bad.push(`part ${k}: ${e.message}`); }
  }
  if (len !== null && len * TICK > MAX_SECONDS) bad.push(`${(len * TICK).toFixed(1)} s is longer than ${MAX_SECONDS} s`);
  return bad;
}

// A bank song -> { bpm, tracks } for song.js writeMidi: one beat = one redstone tick (600 bpm), so every onset sits
// exactly on the 0.1 s grid and the machine plays at the written tempo.
export function songMidi(s) {
  return { bpm: 600, tracks: s.parts.map(p => ({ prog: PROG[p.inst], notes: parsePart(p.notes, partOpts(s, p)).notes.flatMap(n => n.pitches.map(x => [n.tick, 1, x, 100])) })) };
}
// -> notes as song.js parseMidi gives them (the same path a MIDI file would take)
export const songNotes = s => parseMidi(writeMidi(songMidi(s))).notes;

// Search: every word of the query must appear in the song's title, composer, subtitle (`sub`, shown), aliases (`aka`,
// search only: other names people know it by), tags or the tag's search words (TAG_WORDS). Accents, case and
// punctuation are ignored ("frere" finds Frère, "hes" finds He's, "row row" finds "Row, Row").
const TAG_WORDS = { holiday: 'christmas xmas carol', kids: 'nursery rhyme children', spooky: 'halloween scary' };
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['\u2019]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ');
const hay = new Map(SONGS.map(s => [s, fold([s.title, s.by, s.sub ?? '', ...(s.aka ?? []), ...s.tags.flatMap(t => [t, TAGS[t], TAG_WORDS[t] ?? ''])].join(' '))]));
export function findSongs(q, tag = null) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return SONGS.filter(s => (!tag || s.tags.includes(tag)) && words.every(w => hay.get(s).includes(w)));
}

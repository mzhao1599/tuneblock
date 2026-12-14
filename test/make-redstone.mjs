// Writes the note-block machine test cases for the real-game tests: per case the song (.mid), the Java datapack,
// the Bedrock .mcpack, and <case>.json with every cell (Java + Bedrock name/states, north-facing frame), the
// button, and the tempo factor g (song seconds per tick) the page chose, so the checker can rebuild the expected
// note times from the .mid on its own.
// NB_MUTATE=1: negative control. The exports get one note block one note higher and one repeater 1 tick slower,
// while the .mid and the expected cells stay right, so the game check must fail on both.
// usage: node test/make-redstone.mjs <outdir>
import { writeFileSync, mkdirSync } from 'fs';
import { parseMidi, writeMidi, arrange, fitGrid } from '../song.js';
import { SONGS, songMidi, songNotes } from '../bank.js';
import { layoutMachine } from '../redstone.js';
import { exportMachineDatapack, exportMachineMcpack, machineSlug, bedrockStatesFor } from '../export-redstone.js';
import { edgeSong } from './edge-song.mjs';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
// Bank songs to play in the game, picked by computation: the first song on the page, the longest, the most chord-heavy
// (most 3-note steps), the biggest footprint and the most notes, each time the best one not already picked.
const stats = SONGS.map(s => { const a = arrange(songNotes(s)), m = layoutMachine(a, { title: s.title });
  return { s, sec: a.seconds, chords: a.events.filter(e => e.notes.length === 3).length, area: m.sx * m.sz, notes: m.notes.length }; });
const picked = [stats[0]];
for (const k of ['sec', 'chords', 'area', 'notes']) picked.push(stats.filter(x => !picked.includes(x)).sort((a, b) => b[k] - a[k])[0]);
// NB_EXTRA=id,id,...: more bank songs to play, by id (e.g. newly added ones picked at random); Java only, since Bedrock
// allows just 10 ticking areas.
for (const id of (process.env.NB_EXTRA ?? '').split(',').filter(Boolean)) {
  const x = stats.find(y => y.s.id === id);
  if (!x) throw new Error('NB_EXTRA: no song ' + id);
  if (!picked.includes(x)) picked.push(x);
}
const cases = { edge: [edgeSong(), { width: 50 }], ...Object.fromEntries(picked.map(x => [x.s.id, [songMidi(x.s), { title: x.s.title, id: x.s.id }]])) };
console.error('bank songs picked: ' + picked.map((x, k) => `${x.s.id} (${['first', 'longest', 'most chords', 'biggest', 'most notes'][k] ?? 'extra'}: ${x.sec.toFixed(1)} s, ${x.chords} chords, ${x.area} cells, ${x.notes} notes)`).join(', '));
// edge (every instrument, every delay, a wide machine) is placed all 5 ways; the bank songs by the console command.
// Bedrock allows 10 ticking areas, one per placement. Played: edge console + east, and every bank song.
writeFileSync(`${out}/cases.json`, JSON.stringify({ cases: Object.keys(cases), spots: Object.fromEntries(Object.keys(cases).map(c => [c, c === 'edge' ? ['console', 'n', 's', 'e', 'w'] : ['console']])),
  play: [['edge', 'console'], ['edge', 'e'], ...picked.map(x => [x.s.id, 'console'])] }));
const summary = {};
for (const [name, [song, opts]] of Object.entries(cases)) {
  const mid = writeMidi(song), notes = parseMidi(mid).notes, a = arrange(notes), m = layoutMachine(a, { title: name, ...opts });
  const cells = [];
  for (let y = 0; y < m.sy; y++) for (let z = 0; z < m.sz; z++) for (let x = 0; x < m.sx; x++) {
    const b = m.grid[(y * m.sz + z) * m.sx + x];
    if (b >= 0) { const B = m.blocks[b]; cells.push([x, y, z, B.java.name, B.java.props, B.bedrock.name, bedrockStatesFor(B, 'n'), B.kind ?? '', B.note ?? null]); }
  }
  let mm = m;
  if (process.env.NB_MUTATE && name === 'edge') {
    mm = { ...m, grid: Int16Array.from(m.grid), blocks: [...m.blocks] };
    const own = (p, f) => { const B = structuredClone(mm.blocks[mm.grid[p]]); f(B); mm.blocks.push(B); mm.grid[p] = mm.blocks.length - 1; };
    const nb = m.notes.find(n => n.note < 24 && n.tick > 40), np = (nb.y * m.sz + nb.z) * m.sx + nb.x;
    own(np, B => { B.note += 1; B.java.props.note = String(B.note); });
    const rc = m.path.findLast(c => c.k === 'rep' && c.delay < 4), rp = (1 * m.sz + rc.z) * m.sx + rc.x; // late in the song: shifts the notes after it
    own(rp, B => { B.delay += 1; B.java.props.delay = String(B.delay); B.bedrock.states.repeater_delay = B.delay - 1; });
    console.error(`mutated: note at ${nb.x},${nb.y},${nb.z} +1, repeater at cell ${rp} +1 tick`);
  }
  writeFileSync(`${out}/${name}.mid`, mid);
  writeFileSync(`${out}/${name}.datapack.zip`, await exportMachineDatapack(mm));
  writeFileSync(`${out}/${name}.mcpack`, await exportMachineMcpack(mm));
  const g = fitGrid(notes.map(n => n.t)).g;
  writeFileSync(`${out}/${name}.json`, JSON.stringify({ size: [m.sx, m.sy, m.sz], slug: machineSlug(mm), g, button: m.button, start: m.start, cells,
    events: a.events, late: m.late, dropped: m.dropped + a.dropped, cut: m.cut + a.cut }));
  summary[name] = { size: [m.sx, m.sy, m.sz], notes: m.notes.length, steps: a.events.length, seconds: a.seconds, speed: a.speed, slug: machineSlug(mm) };
}
console.log(JSON.stringify(summary));

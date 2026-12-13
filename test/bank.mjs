// Every song in the bank: the notation checks pass (bar lengths, key, instrument ranges, licence note), it arranges
// with nothing cut, dropped, folded or sped up, the machine fits 64x64 with nothing late, each part stays on its own
// instrument, and the independent redstone simulation plays exactly the song's notes at the song's times.
// Also: no shipped code names Blockshot (comments may say where code was copied from) or the game the Korobeiniki tune is famous from.
// usage: node test/bank.mjs   (exit 1 on any failure)
import { readFileSync, readdirSync } from 'fs';
import { SONGS, checkSong, songNotes, songMidi, PROG, TAGS } from '../bank.js';
import { arrange, programInstrument } from '../song.js';
import { layoutMachine, materials } from '../redstone.js';
import { checkPlays } from './redstone-sim.mjs';

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log('FAIL', msg); } };

for (const [k, v] of Object.entries(PROG)) ok(programInstrument(v) === k, `PROG ${k} -> program ${v} arranges onto ${programInstrument(v)}`);
ok(SONGS.length >= 40, `at least 40 songs (${SONGS.length})`);
ok(new Set(SONGS.map(s => s.id)).size === SONGS.length, 'song ids are unique');
for (const t of Object.keys(TAGS)) ok(SONGS.some(s => s.tags.includes(t)), `tag ${t} has songs`);
for (const s of SONGS) {
  const problems = checkSong(s);
  ok(!problems.length, `${s.id}: ${problems.join('; ')}`);
  if (problems.length) continue;
  const a = arrange(songNotes(s)), m = layoutMachine(a, { title: s.title });
  ok(a.speed === 1 && a.cut === 0 && a.dropped === 0 && a.folded === 0, `${s.id}: arranged as written (speed ${a.speed}, cut ${a.cut}, dropped ${a.dropped}, folded ${a.folded})`);
  ok(m.sx <= 64 && m.sz <= 64 && m.late === 0 && m.dropped === 0 && m.cut === 0, `${s.id}: machine ${m.sx}x${m.sz}, late ${m.late}, dropped ${m.dropped}, cut ${m.cut}`);
  const want = songMidi(s).tracks.reduce((n, t) => n + t.notes.length, 0);
  ok(m.notes.length === want, `${s.id}: every written note gets a note block (${m.notes.length} of ${want})`);
  ok(new Set(m.notes.map(n => n.inst)).size === new Set(s.parts.map(p => p.inst)).size, `${s.id}: each part on its own instrument`);
  const bad = checkPlays(m, a.events);
  ok(!bad.length, `${s.id}: simulated machine plays the song: ${bad.slice(0, 3).join('; ')}`);
  ok(materials(m).length > 2, `${s.id}: materials list`);
}
// a wrong note in the notation is caught: out-of-key without "!", bar too long, out of range
{
  const base = SONGS[0];
  const bad = (notes, why) => ok(checkSong({ ...base, parts: [{ inst: 'harp', notes }] }).length > 0, `checker catches ${why}`);
  bad('C#4:4 | A3:4', 'an unmarked out-of-key note');
  bad('A3:5 | A3:4', 'a bar that is too long');
  bad('A2:4 | A3:4', 'a note below the instrument');
  ok(checkSong({ ...base, source: 'Written by someone in 2019.' }).length > 0, 'checker catches a source that is not public domain');
}
// shipped files: no Blockshot name left over, never the game's name for Korobeiniki
{
  const root = new URL('..', import.meta.url).pathname;
  const files = readdirSync(root).filter(f => /\.(js|html|css|json|md)$/.test(f));
  for (const f of files) {
    const txt = readFileSync(root + f, 'utf8'), code = txt.split('\n').filter(l => !/^\s*(\/\/|\*|<!--)/.test(l)).join('\n');
    ok(!/blockshot/i.test(code), `${f}: no "blockshot" outside comments`);
    ok(!/tetris/i.test(txt), `${f}: no "tetris"`);
  }
}
// index.html's MODULES list (the ?v= import map) names exactly the page's modules, so no file loads unversioned
{
  const root = new URL('..', import.meta.url).pathname, html = readFileSync(root + 'index.html', 'utf8');
  const mods = JSON.parse(html.match(/const MODULES = (\[[^\]]*\])/)[1].replace(/'/g, '"')).sort();
  const js = readdirSync(root).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
  ok(JSON.stringify(mods) === JSON.stringify(js), `MODULES in index.html ${mods} = page modules ${js}`);
}
console.log(fails ? `${fails} FAILED` : `ALL PASS (${SONGS.length} songs)`);
process.exit(fails ? 1 : 0);

// Every song in the bank: the notation checks pass (bar lengths, key, instrument ranges, licence note), it arranges
// with nothing cut, dropped, folded or sped up, the machine fits 64x64 with nothing late, each part stays on its own
// instrument, and the independent redstone simulation plays exactly the song's notes at the song's times.
// Also: no shipped file names Blockshot (a separate project) or the game the Korobeiniki tune is famous from.
// usage: node test/bank.mjs   (exit 1 on any failure)
import { readFileSync, readdirSync } from 'fs';
import { SONGS, checkSong, songNotes, songMidi, PROG, TAGS, findSongs } from '../bank.js';
import { arrange, programInstrument } from '../song.js';
import { layoutMachine, materials } from '../redstone.js';
import { machineSlug, machineInfo } from '../export-redstone.js';
import { checkPlays } from './redstone-sim.mjs';

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log('FAIL', msg); } };

for (const [k, v] of Object.entries(PROG)) ok(programInstrument(v) === k, `PROG ${k} -> program ${v} arranges onto ${programInstrument(v)}`);
ok(SONGS.length >= 80, `at least 80 songs (${SONGS.length})`);
ok(SONGS[0].id === 'korobeiniki', 'Korobeiniki is first (the first screen)');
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
// search finds songs by what people know them as: [query, song id that must be among the results]
for (const [q, id] of [['tetris', 'korobeiniki'], ['happy birthday', 'happy-birthday'], ['birthday', 'happy-birthday'], ['spring', 'vivaldi-spring'],
  ['four seasons', 'vivaldi-spring'], ['clair de lune', 'au-clair-de-la-lune'], ['clair', 'au-clair-de-la-lune'], ['carol of the bells', 'shchedryk'], ['big ben', 'westminster-chimes'], ['swan lake', 'swan-lake'], ['moonlight', 'moonlight'],
  ['frere', 'frere-jacques'], ['BEETHOVEN', 'ode']])
  ok(findSongs(q).some(s => s.id === id), `search "${q}" finds ${id} (got ${findSongs(q).map(s => s.id).slice(0, 5)})`);
ok(findSongs('zzqx').length === 0, 'search for nonsense finds nothing');
// kind words: every holiday song answers christmas / xmas / carol, every kids song nursery; anthems by "anthem";
// punctuation never blocks a match (he's = hes, Row, Row = row row)
for (const [q, tag] of [['christmas', 'holiday'], ['xmas', 'holiday'], ['carol', 'holiday'], ['nursery', 'kids'], ['halloween', 'spooky']])
  for (const s of SONGS.filter(x => x.tags.includes(tag))) ok(findSongs(q).includes(s), `search "${q}" finds ${tag} song ${s.id}`);
for (const [q, id] of [['anthem', 'star-spangled-banner'], ['anthem', 'god-save-the-king'], ['national anthem', 'star-spangled-banner'], ['hes a jolly', 'jolly-good-fellow'],
  ["he's a jolly", 'jolly-good-fellow'], ['he’s a jolly', 'jolly-good-fellow'], ['row row row', 'row-your-boat'], ['oh susanna', 'oh-susanna'], ['star spangled', 'star-spangled-banner'],
  ['star-spangled', 'star-spangled-banner'], ['hark the herald', 'hark-herald'], ['brahms lullaby', 'brahms-lullaby'], ['jesu joy', 'jesu-joy']])
  ok(findSongs(q).some(s => s.id === id), `search "${q}" finds ${id} (got ${findSongs(q).map(s => s.id).slice(0, 5)})`);
ok(findSongs('!!!').length === SONGS.length, 'a query of only punctuation filters nothing');
// command names: from the song id, short, typeable, unique, a valid Java function path and Bedrock function name
{
  const slugs = SONGS.map(s => machineSlug(layoutMachine(arrange(songNotes(s)), { title: s.title, id: s.id })));
  for (const [k, s] of SONGS.entries()) ok(/^[a-z][a-z0-9_]*$/.test(slugs[k]) && slugs[k] === s.id.replace(/-/g, '_'), `${s.id}: command name ${slugs[k]}`);
  ok(new Set(slugs).size === SONGS.length, 'command names are unique');
  const tw = SONGS.find(s => s.id === 'twinkle'), info = machineInfo(layoutMachine(arrange(songNotes(tw)), { title: tw.title, id: tw.id }));
  ok(info.bedrock.command === '/function noteblock/twinkle' && info.java.command === '/function noteblock:twinkle', `twinkle commands ${info.java.command} ${info.bedrock.command}`);
  ok(info.bedrock.steps.some(t => /Xbox|PlayStation|Switch/.test(t) && /Realm/.test(t)), 'Bedrock steps say how to get it onto a console');
}
for (const s of SONGS) ok((s.sub === undefined || typeof s.sub === 'string') && (s.aka === undefined || Array.isArray(s.aka)), `${s.id}: sub is text, aka a list`);
// shipped files: no Blockshot name left over. A game may be named only in search metadata (sub, shown as "used in ...",
// and aka), never in a song's id, title, composer, source or tags, and nowhere else in the page.
{
  const root = new URL('..', import.meta.url).pathname;
  const files = readdirSync(root).filter(f => /\.(js|html|css|json|md)$/.test(f));
  for (const f of files) {
    const txt = readFileSync(root + f, 'utf8');
    ok(!/blockshot/i.test(txt), `${f}: no "blockshot"`);
    if (f !== 'songs.js') ok(!/tetris/i.test(txt), `${f}: no "tetris" outside the song data`);
  }
  for (const s of SONGS) for (const k of ['id', 'title', 'by', 'source', 'tags']) ok(!/tetris/i.test(s[k]), `${s.id}: no game name in ${k}`);
  ok(/^the folk tune used in /.test(SONGS[0].sub), 'Korobeiniki names the game only as "the folk tune used in ..."');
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

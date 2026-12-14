// Tuneblock page: search or browse the bank, pick a song, hear it, see the machine, download it for Java or Bedrock.
// Everything runs in the page; no uploads, nothing sent anywhere.
import { SONGS, TAGS, songNotes } from './bank.js';
import { arrange, INSTRUMENTS, TICK } from './song.js';
import { layoutMachine, materials } from './redstone.js';
import { exportMachineDatapack, exportMachineMcpack, machineInfo } from './export-redstone.js';
import { saveFile } from './save.js';

const $ = id => document.getElementById(id);
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const S = { tag: null, song: null, m: null, ctx: null, playing: [], out: null, timer: 0 };
let picks = 0; // newest pick wins: a slow step of an older pick never overwrites a newer one

// ---------- list, search, tags ----------
const hay = new Map(SONGS.map(s => [s, fold(`${s.title} ${s.by} ${s.tags.map(t => `${t} ${TAGS[t]}`).join(' ')}`)]));
$('tags').innerHTML = [['', 'All'], ...Object.entries(TAGS)].map(([k, v]) => `<button data-tag="${k}" aria-pressed="${!k}">${v}</button>`).join('');
$('tags').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.tag = b.dataset.tag || null;
  for (const x of $('tags').children) x.setAttribute('aria-pressed', x === b);
  renderList();
});
$('q').addEventListener('input', renderList);
function renderList() {
  const words = fold($('q').value).split(/\s+/).filter(Boolean);
  const shown = SONGS.filter(s => (!S.tag || s.tags.includes(S.tag)) && words.every(w => hay.get(s).includes(w)));
  $('list').replaceChildren(...shown.map(s => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.dataset.id = s.id; b.setAttribute('aria-current', s === S.song);
    b.append(Object.assign(document.createElement('span'), { textContent: s.title }), Object.assign(document.createElement('span'), { className: 'by', textContent: s.by }));
    li.append(b); return li;
  }));
  $('none').hidden = shown.length > 0;
}
$('list').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) pick(b.dataset.id, true); });

// ---------- picking a song ----------
let viewer = null;
const viewerReady = import('./viewer.js').then(v => { viewer = v.createViewer($('view')); }).catch(err => {
  console.error(err); $('view').textContent = 'The 3D view could not load (no connection to the 3D library). Everything else works.';
});
function pick(id, fromList = false) {
  const s = SONGS.find(x => x.id === id) ?? SONGS[0], my = ++picks;
  stop();
  const m = layoutMachine(arrange(songNotes(s)), { title: s.title });
  S.song = s; S.m = m;
  $('title').textContent = s.title;
  $('by').textContent = s.by;
  $('source').textContent = `Public domain: ${s.source}`;
  const blocks = materials(m).reduce((n, [, k]) => n + k, 0);
  $('stats').textContent = `${(m.ticks * TICK).toFixed(0)} s · ${m.notes.length} notes · machine ${m.sx} × ${m.sz} blocks, ${m.sy} high · ${blocks} blocks`;
  $('mats').replaceChildren(...materials(m).map(([name, k]) => Object.assign(document.createElement('li'), { textContent: `${k} × ${name}` })));
  for (const b of ['play', 'java', 'bedrock']) $(b).disabled = false;
  for (const b of $('list').querySelectorAll('button[data-id]')) b.setAttribute('aria-current', b.dataset.id === s.id);
  history.replaceState(null, '', '#' + s.id);
  viewerReady.then(() => { if (my === picks) viewer?.show(m); });
  if (fromList && matchMedia('(max-width: 899px)').matches) $('song').scrollIntoView({ behavior: 'smooth' });
  window.tuneblockSong = { id: s.id, notes: m.notes.length, size: [m.sx, m.sy, m.sz], pick: my };
}

// ---------- preview (Web Audio, synthesized tones; no game sounds) ----------
function voice(ac, out, inst, pitch, at) {
  const f = 440 * 2 ** ((pitch - 69) / 12), g = ac.createGain(), env = (a, d, peak = 0.25) => {
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + d); return at + a + d;
  };
  g.connect(out);
  const osc = (type, freq, end, gain = 1) => { const o = ac.createOscillator(), k = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); k.gain.value = gain; o.connect(k).connect(g); o.start(at); o.stop(end + 0.05); S.playing.push(o); return o; };
  const lp = (o, hz) => { o.disconnect(); const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = hz; o.connect(fl).connect(g); };
  let end;
  switch (inst) {
    case 'bass': end = env(0.005, 0.6, 0.35); osc('sine', f, end); osc('triangle', f, end, 0.4); break;
    case 'didgeridoo': end = env(0.02, 0.5, 0.2); lp(osc('sawtooth', f, end), 600); break;
    case 'guitar': end = env(0.003, 0.5); lp(osc('sawtooth', f, end), 2200); break;
    case 'flute': end = env(0.04, 0.4, 0.22); osc('sine', f, end); osc('sine', 2 * f, end, 0.15); break;
    case 'bell': end = env(0.002, 1.5, 0.2); osc('sine', f, end); osc('sine', 2.76 * f, end, 0.3); break;
    case 'chime': end = env(0.002, 1.6, 0.18); osc('sine', f, end); osc('sine', 3 * f, end, 0.35); break;
    case 'xylophone': end = env(0.001, 0.25, 0.3); osc('sine', f, end); osc('sine', 4 * f, end, 0.2); break;
    case 'iron_xylophone': end = env(0.002, 0.6, 0.22); osc('sine', f, end); osc('triangle', 2 * f, end, 0.3); break;
    case 'bit': end = env(0.002, 0.3, 0.12); osc('square', f, end); break;
    case 'banjo': end = env(0.001, 0.35, 0.22); lp(osc('sawtooth', f, end), 3500); break;
    case 'pling': end = env(0.003, 0.9, 0.18); osc('sine', f, end); osc('square', f, end, 0.15); break;
    case 'cow_bell': end = env(0.001, 0.3, 0.2); osc('square', f, end, 0.6); osc('square', 1.48 * f, end, 0.4); break;
    default: end = env(0.004, 0.8, 0.25); osc('triangle', f, end); osc('sine', 2 * f, end, 0.2); // harp
  }
}
function play() {
  stop();
  const ac = S.ctx, out = ac.createGain(), t0 = ac.currentTime + 0.15;
  out.gain.value = 0.7; out.connect(ac.destination);
  for (const n of S.m.notes) voice(ac, out, n.inst, INSTRUMENTS[n.inst].base + n.note, t0 + (n.tick - 1) * TICK);
  S.out = out;
  $('play').textContent = '■ Stop';
  S.timer = setTimeout(stop, (S.m.ticks * TICK + 2) * 1000);
  window.tuneblockPreview = { id: S.song.id, notes: S.m.notes.length, startedAt: t0, state: ac.state };
}
function stop() {
  for (const o of S.playing) try { o.stop(); } catch {}
  S.out?.disconnect(); S.out = null; S.playing = []; clearTimeout(S.timer);
  $('play').textContent = '▶ Play';
}
$('play').addEventListener('click', async () => {
  if (S.out) return stop();
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iOS: play even with the ring switch on silent
  S.ctx ??= new AudioContext();
  await S.ctx.resume();
  play();
});

// ---------- downloads ----------
async function get(ed) {
  const m = S.m, info = machineInfo(m)[ed]; // the machine on screen at the tap, even if another song is picked meanwhile
  const data = ed === 'java' ? await exportMachineDatapack(m) : await exportMachineMcpack(m);
  saveFile(data, info.file, ed === 'java' ? 'application/zip' : 'application/octet-stream');
  $('sheetTitle').textContent = `${m.title} for ${ed === 'java' ? 'Java' : 'Bedrock'}`;
  $('sheetFile').textContent = `Downloaded ${info.file}. Then:`;
  $('cmd').textContent = info.command;
  $('copy').textContent = 'Copy';
  $('steps').replaceChildren(...info.steps.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  $('sheet').showModal();
}
$('java').addEventListener('click', () => get('java'));
$('bedrock').addEventListener('click', () => get('bedrock'));
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('cmd').textContent); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select it'; }
});

renderList();
pick(location.hash.slice(1) || SONGS[0].id); // ids are plain a-z0-9-: no decoding needed, an odd hash just falls back

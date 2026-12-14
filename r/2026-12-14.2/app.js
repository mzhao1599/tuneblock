// Tuneblock page: search or browse the bank, pick a song, hear it, see the machine, download it for Java or Bedrock.
// Everything runs in the page; no uploads, nothing sent anywhere.
import { SONGS, TAGS, songNotes, findSongs } from './bank.js';
import { arrange, TICK } from './song.js';
import { layoutMachine, materials, playback, seconds } from './redstone.js';
import { exportMachineDatapack, exportMachineMcpack, machineInfo } from './export-redstone.js';
import { saveFile } from './save.js';

const $ = id => document.getElementById(id);
const S = { tag: null, song: null, m: null, ctx: null, playing: [], out: null, timer: 0, start: 0, building: false };
let picks = 0; // newest pick wins: a slow step of an older pick never overwrites a newer one

// ---------- list, search, tags ----------
$('tags').innerHTML = [['', 'All'], ...Object.entries(TAGS)].map(([k, v]) => `<button data-tag="${k}" aria-pressed="${!k}">${v}</button>`).join('');
$('tags').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.tag = b.dataset.tag || null;
  for (const x of $('tags').children) x.setAttribute('aria-pressed', x === b);
  renderList();
});
$('q').addEventListener('input', renderList);
function renderList() {
  const shown = findSongs($('q').value, S.tag);
  $('list').replaceChildren(...shown.map(s => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.dataset.id = s.id; b.setAttribute('aria-current', s === S.song);
    const t = Object.assign(document.createElement('span'), { textContent: s.title });
    if (s.sub) t.append(Object.assign(document.createElement('small'), { textContent: s.sub }));
    b.append(t, Object.assign(document.createElement('span'), { className: 'by', textContent: s.by }));
    li.append(b); return li;
  }));
  $('none').hidden = shown.length > 0;
  if (!shown.length) $('none').textContent = S.tag && findSongs($('q').value).length ? `No ${TAGS[S.tag]} song matches. Try All, or clear the search.` : 'No song matches. Try a composer, or clear the search.';
}
$('list').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) pick(b.dataset.id, true); });

// ---------- picking a song ----------
let viewer = null;
const viewerReady = import('./viewer.js').then(v => { viewer = v.createViewer($('view')); }).catch(err => {
  console.error(err); $('view').removeAttribute('role'); $('view').removeAttribute('aria-label'); $('view').textContent = 'The 3D view could not load (no connection to the 3D library). Everything else works.';
});
function pick(id, fromList = false) {
  const s = SONGS.find(x => x.id === id) ?? SONGS[0], my = ++picks;
  stop();
  const m = layoutMachine(arrange(songNotes(s)), { title: s.title, id: s.id });
  S.song = s; S.m = m;
  $('title').textContent = s.title;
  $('by').textContent = s.sub ? `${s.by} · ${s.sub}` : s.by;
  $('source').textContent = `Public domain: ${s.source}`;
  const mats = materials(m), blocks = mats.reduce((n, [, k]) => n + k, 0);
  $('stats').textContent = `${seconds(m).toFixed(0)} s · ${m.notes.length} notes · machine ${m.sx} × ${m.sz} blocks, ${m.sy} high · ${blocks} blocks`;
  $('mats').replaceChildren(...mats.map(([name, k]) => Object.assign(document.createElement('li'), { textContent: `${k} × ${name}` })));
  for (const b of ['play', 'java', 'bedrock']) $(b).disabled = b !== 'play' && S.building;
  for (const b of $('list').querySelectorAll('button[data-id]')) b.setAttribute('aria-current', b.dataset.id === s.id);
  history.replaceState(null, '', '#' + s.id);
  if (my > 1) $('said').textContent = `${s.title} picked.`; // screen readers only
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
  for (const n of playback(S.m)) voice(ac, out, n.inst, n.pitch, t0 + (n.tick - 1) * TICK);
  S.out = out;
  playButton(true);
  if ($('status').textContent === NO_SOUND) $('status').textContent = '';
  S.timer = setTimeout(stop, (seconds(S.m) + 2) * 1000);
  window.tuneblockPreview = { id: S.song.id, notes: S.m.notes.length, startedAt: t0, state: ac.state };
}
function stop() {
  for (const o of S.playing) try { o.stop(); } catch {}
  S.out?.disconnect(); S.out = null; S.playing = []; clearTimeout(S.timer);
  S.start = 0; // a start still waiting for the audio to wake is cancelled
  playButton(false);
}
function playButton(on) { $('play').textContent = on ? '■ Stop' : '▶ Play'; $('play').setAttribute('aria-label', on ? 'Stop the preview' : 'Play a preview'); }
let starts = 0;
const NO_SOUND = 'No sound yet: tap Play again to allow sound.';
// The tap shows Stop at once; a second tap while the audio wakes cancels (never two starts). If the audio has not
// woken after 1 s (iOS leaves it "interrupted" after a call or another app), say so: a new tap can wake it.
$('play').addEventListener('click', () => {
  if (S.out || S.start) return stop();
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iOS: play even with the ring switch on silent
  S.ctx ??= new AudioContext();
  const my = S.start = ++starts, blocked = () => { if (S.start !== my) return; stop(); $('status').textContent = NO_SOUND; };
  playButton(true);
  const slow = setTimeout(blocked, 1000);
  S.ctx.resume().then(() => { clearTimeout(slow); if (S.start !== my) return; if (S.ctx.state === 'running') play(); else blocked(); },
    () => { clearTimeout(slow); blocked(); });
});

// ---------- downloads ----------
// One download at a time: both buttons are off while a pack is built, so the sheet always names the file just saved.
async function get(ed) {
  if (S.building) return;
  const m = S.m, info = machineInfo(m)[ed]; // the machine on screen at the tap, even if another song is picked meanwhile
  S.building = true; $('java').disabled = $('bedrock').disabled = true;
  let data;
  try { data = ed === 'java' ? await exportMachineDatapack(m) : await exportMachineMcpack(m); }
  finally { S.building = false; $('java').disabled = $('bedrock').disabled = false; }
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
// The address names the song: read on load and whenever it changes (back button, an edited or pasted link). Ids are
// plain a-z0-9-, matched in any case; an unknown one falls back to the first song.
const fromHash = () => location.hash.slice(1).toLowerCase() || SONGS[0].id;
addEventListener('hashchange', () => { const id = fromHash(); if (id !== S.song?.id) pick(id); });
pick(fromHash());

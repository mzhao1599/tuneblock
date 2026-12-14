// No-mod game exports for the note-block machine (redstone.js): a Java datapack and a Bedrock .mcpack that place it
// in front of the player, start button nearest them. Proven in Java
// 26.3, 1.20.1 and Bedrock BDS 1.26.70 by test/game-redstone-*.sh.
// A machine needs a state per cell (repeater facing and delay, note and instrument) and block entities (the sign;
// Bedrock note pitch), so it has its own small writers here, on the shared NBT / zip / placement helpers.
import { n, encode, gzip, DATA_VERSION } from './nbt.js';
import { zip } from './zip.js';
import { FACINGS, worldOf, tiles, dispatcher, PLACED_TAG, ROT, JAVA_TILE, packMeta, BEDROCK_BLOCK_VERSION, BEDROCK_TILE } from './export-common.js';
import { DIRS, BED_DIR, NAME } from './redstone.js';

export const APP = 'Tuneblock'; // the name players see in packs and chat (working title in code: Noteblock)
const NS = 'noteblock';         // function / structure namespace in both editions

// Sign text: up to 3 lines of 14 characters, words kept whole where they fit.
export function signLines(title) {
  const words = String(title).trim().split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (let w of words) {
    while (w.length > 14) { if (cur) { lines.push(cur); cur = ''; } lines.push(w.slice(0, 14)); w = w.slice(14); }
    if (!w) continue;
    if (cur && cur.length + 1 + w.length > 14) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].slice(0, 13) + '…'; }
  return lines;
}


// Command name. A bank song (m.id) uses its id, short and easy to type (twinkle, o_come_all_ye_faithful); a newer
// arrangement of the same song replaces the older one in a world. Without an id: title + a hash of the machine.
// Only a-z, 0-9 and _: valid in Java function paths and Bedrock function and structure names.
export function machineSlug(m) {
  if (m.id) return String(m.id).toLowerCase().replace(/[^a-z0-9]+/g, '_');
  let h = 0x811c9dc5;
  const mix = s => { for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } };
  mix(`${m.sx},${m.sy},${m.sz},${m.title}|`);
  for (let i = 0; i < m.grid.length; i++) if (m.grid[i] >= 0) mix(i + ':' + JSON.stringify(m.blocks[m.grid[i]].java) + ';');
  const base = String(m.title).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20) || 'song';
  return 'song_' + base + '_' + (h >>> 0).toString(36).slice(0, 4);
}
const lines = m => ['Press to play:', ...signLines(m.title || 'Song')];
const props = p => n.comp(Object.fromEntries(Object.entries(p).map(([k, v]) => [k, n.str(String(v))])));
const javaState = b => { const v = { Name: n.str(b.java.name) }; if (Object.keys(b.java.props).length) v.Properties = props(b.java.props); return v; };
// Java sign block entity in the 1.20.1 form (DataVersion 3465); newer games upgrade the JSON text on load
const javaSign = m => {
  const text = l => n.comp({ color: n.str('black'), has_glowing_text: n.byte(0), messages: n.list('str', [0, 1, 2, 3].map(k => ({ v: JSON.stringify({ text: l[k] ?? '' }) }))) });
  return { id: n.str('minecraft:sign'), front_text: text(lines(m)), back_text: text([]), is_waxed: n.byte(1) };
};
const at = (m, x, y, z) => m.grid[(y * m.sz + z) * m.sx + x];

// ---------- Java ----------
export function machineStructure(m, t = { o: [0, 0, 0], s: [m.sx, m.sy, m.sz] }) {
  const [ox, oy, oz] = t.o, [w, h, l] = t.s, used = new Map(), pal = [], blocks = [];
  for (let y = 0; y < h; y++) for (let z = 0; z < l; z++) for (let x = 0; x < w; x++) {
    const b = at(m, x + ox, y + oy, z + oz);
    if (b < 0) continue;
    if (!used.has(b)) { used.set(b, pal.length); pal.push({ v: javaState(m.blocks[b]) }); }
    const v = { pos: n.list('int', Int32Array.of(x, y, z)), state: n.int(used.get(b)) };
    if (m.blocks[b].kind === 'sign') v.nbt = n.comp(javaSign(m));
    blocks.push({ v });
  }
  return gzip(encode('', n.comp({
    DataVersion: n.int(DATA_VERSION), size: n.list('int', Int32Array.of(w, h, l)),
    palette: n.list('comp', pal), blocks: n.list('comp', blocks), entities: n.list('comp', []),
  })));
}

export async function exportMachineDatapack(m) {
  const slug = machineSlug(m), ts = tiles(m.sx, m.sy, m.sz, JAVA_TILE), nbts = [];
  for (const t of ts) nbts.push(await machineStructure(m, t));
  const main = dispatcher({
    header: `# ${APP} song machine: builds it in front of you, start button nearest you. Run: /function ${NS}:${slug}`,
    sel: (a, b) => `y_rotation=${a}..${b}`, call: fc => `${NS}:${slug}/${fc}`,
    tell: `tellraw @s {"text":"${APP} song machine placed (${m.sx}x${m.sy}x${m.sz}). Press the button on the near left to play.","color":"green"}`,
  });
  const files = [{ name: 'pack.mcmeta', data: packMeta(`${APP} song machine ${slug} - run /function ${NS}:${slug}`) }]; // 1.20.1+ blocks only
  for (const [fn, st] of [['functions', 'structures'], ['function', 'structure']]) { // pre-1.21, then 1.21+
    files.push({ name: `data/${NS}/${fn}/${slug}.mcfunction`, data: main });
    for (const fc of Object.keys(FACINGS)) files.push({ name: `data/${NS}/${fn}/${slug}/${fc}.mcfunction`,
      data: ts.map((t, k) => `place template ${NS}:${slug}/t${k} ~${worldOf(m, fc, ...t.o).join(' ~')} ${ROT[fc]}`).join('\n') + `\ntag @s add ${PLACED_TAG}\n` });
    nbts.forEach((b, k) => files.push({ name: `data/${NS}/${st}/${slug}/t${k}.nbt`, data: b, store: true }));
  }
  return zip(files);
}

// ---------- Bedrock ----------
// Model direction -> world direction for a player facing fc (model +x -> their right, model +z -> toward them).
const turn = (dir, fc) => {
  const { f, r } = FACINGS[fc], [dx, dz] = DIRS[dir], v = [dx * r[0] - dz * f[0], dx * r[1] - dz * f[1]];
  return Object.keys(DIRS).find(k => DIRS[k][0] === v[0] && DIRS[k][1] === v[1]);
};
const SIGN_DIR = { n: 0, s: 8, e: 4, w: 12 }; // sign facing a player who looks this way (0 = text faces south)
export function bedrockStatesFor(b, fc) {
  const s = { ...b.bedrock.states };
  if (b.kind === 'repeater') { const d = turn(b.from, fc); s.direction = BED_DIR[d]; s['minecraft:cardinal_direction'] = NAME[d]; }
  if (b.kind === 'sign') s.ground_sign_direction = SIGN_DIR[fc];
  return s;
}
const tagOf = v => typeof v === 'boolean' ? n.byte(v ? 1 : 0) : typeof v === 'number' ? n.int(v) : n.str(String(v));

// The machine turned for a player facing fc: cells in their frame + the min corner offset from their block.
export function facingCells(m, fc) {
  const cells = [];
  for (let y = 0; y < m.sy; y++) for (let z = 0; z < m.sz; z++) for (let x = 0; x < m.sx; x++) {
    const b = at(m, x, y, z);
    if (b >= 0) cells.push({ p: worldOf(m, fc, x, y, z), b });
  }
  const min = [0, 2].map(k => Math.min(...cells.map(c => c.p[k])));
  const max = [0, 2].map(k => Math.max(...cells.map(c => c.p[k])));
  return { cells, min: [min[0], 0, min[1]], size: [max[0] - min[0] + 1, m.sy, max[1] - min[1] + 1] };
}

// One .mcstructure for box t of a turned machine. Note blocks carry their pitch in a "Music" block entity
// (Bedrock's noteblock has no states), the sign its text; both go in block_position_data keyed by cell index.
export function machineMcstructure(m, fc, F = facingCells(m, fc), t = { o: [0, 0, 0], s: F.size }) {
  const [w, h, l] = t.s, vol = w * h * l, layer0 = new Int32Array(vol).fill(-1), layer1 = new Int32Array(vol).fill(-1);
  const pal = [], used = new Map(), pos = {};
  for (const { p, b } of F.cells) {
    const x = p[0] - F.min[0] - t.o[0], y = p[1] - t.o[1], z = p[2] - F.min[2] - t.o[2];
    if (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= l) continue;
    const B = m.blocks[b], st = bedrockStatesFor(B, fc), key = B.bedrock.name + JSON.stringify(st);
    if (!used.has(key)) { used.set(key, pal.length); pal.push({ v: { name: n.str(B.bedrock.name), states: n.comp(Object.fromEntries(Object.entries(st).map(([k, v]) => [k, tagOf(v)]))), version: n.int(BEDROCK_BLOCK_VERSION) } }); }
    const i = (x * h + y) * l + z;
    layer0[i] = used.get(key);
    const ent = { isMovable: n.byte(1), x: n.int(x), y: n.int(y), z: n.int(z) };
    if (B.kind === 'note') pos[i] = n.comp({ block_entity_data: n.comp({ id: n.str('Music'), note: n.byte(B.note), powered: n.byte(0), ...ent }) });
    if (B.kind === 'sign') {
      const text = s => n.comp({ Text: n.str(s), TextOwner: n.str(''), SignTextColor: n.int(-16777216), IgnoreLighting: n.byte(0), HideGlowOutline: n.byte(0), PersistFormatting: n.byte(1) });
      pos[i] = n.comp({ block_entity_data: n.comp({ id: n.str('Sign'), ...ent, FrontText: text(lines(m).join('\n')), BackText: text(''), IsWaxed: n.byte(1) }) });
    }
  }
  return encode('', n.comp({
    format_version: n.int(1), size: n.list('int', Int32Array.of(w, h, l)),
    structure: n.comp({
      block_indices: n.list('list', [{ of: 'int', v: layer0 }, { of: 'int', v: layer1 }]),
      entities: n.list('comp', []),
      palette: n.comp({ default: n.comp({ block_palette: n.list('comp', pal), block_position_data: n.comp(pos) }) }),
    }),
    structure_world_origin: n.list('int', Int32Array.of(0, 0, 0)),
  }), true);
}

export async function exportMachineMcpack(m) {
  const slug = machineSlug(m);
  const uuid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
  const manifest = { format_version: 2,
    header: { name: `${APP}: ${m.title}`, description: `Note-block machine ${m.sx}x${m.sy}x${m.sz}. Type /function ${NS}/${slug}`, uuid: uuid(), version: [1, 0, 0], min_engine_version: [1, 21, 0] },
    modules: [{ type: 'data', uuid: uuid(), version: [1, 0, 0] }] };
  const main = dispatcher({
    header: `# ${APP} song machine: builds it in front of you, start button nearest you. Run: /function ${NS}/${slug}`,
    sel: (a, b) => `rym=${a},ry=${b}`, call: fc => `${NS}/${slug}/${fc}`,
    tell: `tellraw @s {"rawtext":[{"text":"§a${APP} song machine placed (${m.sx}x${m.sy}x${m.sz}). Press the button on the near left to play."}]}`,
  });
  const files = [{ name: 'manifest.json', data: JSON.stringify(manifest, null, 2) }, { name: `functions/${NS}/${slug}.mcfunction`, data: main }];
  for (const fc of Object.keys(FACINGS)) {
    const F = facingCells(m, fc), out = [];
    tiles(...F.size, BEDROCK_TILE).forEach((t, k) => {
      const id = `${slug}_${fc}${k}`;
      files.push({ name: `structures/${NS}/${id}.mcstructure`, data: machineMcstructure(m, fc, F, t) });
      out.push(`structure load "${NS}:${id}" ~${F.min[0] + t.o[0]} ~${t.o[1]} ~${F.min[2] + t.o[2]}`);
    });
    files.push({ name: `functions/${NS}/${slug}/${fc}.mcfunction`, data: out.join('\n') + `\ntag @s add ${PLACED_TAG}\n` });
  }
  return zip(files);
}

// ---------- install steps ----------
export const machineInfo = m => {
  const slug = machineSlug(m);
  return {
    java: { file: `noteblock-${slug}-datapack.zip`, command: `/function ${NS}:${slug}`, steps: [
      'New world: on Create New World, open More > Data Packs and drag the zip in. Turn Allow Commands (cheats) ON.',
      'Existing world: Singleplayer > pick the world > Edit > Open World Folder > open "datapacks" and drop the zip in (don\'t unzip it). Then open the world with cheats on and type /reload.',
      `Stand on flat open ground, look the way you want it, and type /function ${NS}:${slug}`,
      'Press the button on the start block (near left, by the sign). The song plays once; press again to replay. Stay close: the far end must be in loaded chunks.',
    ] },
    bedrock: { file: `noteblock-${slug}.mcpack`, command: `/function ${NS}/${slug}`, steps: [
      'Open the .mcpack file (tap it on a phone or tablet, double-click on Windows). Minecraft opens and says the import worked.',
      `Edit your world (or create one): Behavior Packs > Available > activate "${APP}: ${m.title}". In Game settings turn Cheats ON.`,
      `Stand on flat open ground, look the way you want it, and type /function ${NS}/${slug}`,
      'Press the button on the start block (near left, by the sign). Stay close: Bedrock only runs redstone near you (simulation distance).',
      'Xbox, PlayStation or Switch can\'t open files: do steps 1 and 2 on a phone, tablet or PC, upload that world to a Realm, and play it from the Realm on your console.',
    ] },
  };
};

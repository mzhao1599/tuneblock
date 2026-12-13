// Shared pieces of the no-mod game exports. Copied from Blockshot (export-common.js, export-java.js,
// export-bedrock.js; proven there in the real games) and trimmed to what the note-block machine uses.
// Model: { sx, sy, sz, grid }, index (y*sz + z)*sx + x. Front faces +Z (south).

// The machine is placed this many blocks in front of the player (nearest row), so they are never inside it.
export const GAP = 2;

// Player facing -> forward vector f and right vector r on the (x, z) plane.
// Yaw ranges are Minecraft's (0 = south, 90 = west, +-180 = north, -90 = east), same on Java and Bedrock.
export const FACINGS = {
  n: { f: [0, -1], r: [1, 0], yaw: [[135, 180], [-180, -135]] },
  s: { f: [0, 1], r: [-1, 0], yaw: [[-45, 45]] },
  e: { f: [1, 0], r: [0, 1], yaw: [[-135, -45]] },
  w: { f: [-1, 0], r: [0, -1], yaw: [[45, 135]] },
};

// Where model voxel (x, y, z) lands relative to the player's block when they face `fc`:
// model left on their left, the front (z = sz-1) nearest them, GAP blocks ahead, centred, bottom at their feet.
export function worldOf(m, fc, x, y, z) {
  const { f, r } = FACINGS[fc], fwd = GAP + (m.sz - 1 - z), lat = x - Math.floor(m.sx / 2);
  return [f[0] * fwd + r[0] * lat, y, f[1] * fwd + r[1] * lat];
}

// Split a size into boxes of at most `max` per axis: [{ o:[x,y,z], s:[w,h,l] }]
export function tiles(sx, sy, sz, max) {
  const out = [], step = (n, k) => { const a = []; for (let o = 0; o < n; o += k) a.push([o, Math.min(k, n - o)]); return a; };
  for (const [ox, wx] of step(sx, max[0])) for (const [oy, wy] of step(sy, max[1])) for (const [oz, wz] of step(sz, max[2]))
    out.push({ o: [ox, oy, oz], s: [wx, wy, wz] });
  return out;
}

// Main function text shared by both editions: run the per-facing function that matches the player's yaw
// (the tag stops a second match on a range edge); with no player (console, command block) face north.
export const PLACED_TAG = 'noteblock_placed';
export function dispatcher({ header, sel, call, tell }) {
  return [
    header,
    `tag @s remove ${PLACED_TAG}`,
    ...Object.entries(FACINGS).flatMap(([fc, { yaw }]) => yaw.map(([a, b]) =>
      `execute if entity @s[tag=!${PLACED_TAG},${sel(a, b)}] run function ${call(fc)}`)),
    `execute unless entity @s run function ${call('n')}`,
    `tag @s remove ${PLACED_TAG}`,
    tell,
    '',
  ].join('\n');
}

// ---------- Java ----------
// Data pack formats: 15 = 1.20.1 ... 129 = 26.4. Old games read pack_format/supported_formats,
// 1.21.9+ reads min_format/max_format (and requires the old fields too when the range starts below 82).
export const PACK_MIN = 15, PACK_MAX = 129;
export const packMeta = (description, min = PACK_MIN) => JSON.stringify({ pack: {
  description, pack_format: min, supported_formats: { min_inclusive: min, max_inclusive: PACK_MAX }, min_format: min, max_format: PACK_MAX,
} }, null, 2);
// /place template has no size cap, but 48 per axis keeps every tile structure-block sized.
export const JAVA_TILE = [48, 48, 48];
// /place template rotation that turns the model's +x into the player's right and its front (+z) toward them.
export const ROT = { n: 'none', s: '180', e: 'clockwise_90', w: 'counterclockwise_90' };

// ---------- Bedrock ----------
// Block-state version written into each palette entry: 1.21.60.33 as (major<<24)|(minor<<16)|(patch<<8)|rev.
export const BEDROCK_BLOCK_VERSION = 18168865;
// Structure block / save limit is 64 x 384 x 64; tiles stay inside the older 64 x 256 x 64 to be safe.
export const BEDROCK_TILE = [64, 256, 64];

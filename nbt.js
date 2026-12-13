// Minimal NBT writer (big-endian for Java, little-endian for Bedrock). Copied from Blockshot (nbt.js), trimmed to
// what the note-block machine exports use.

const T = { byte: 1, short: 2, int: 3, long: 4, bytes: 7, str: 8, list: 9, comp: 10, ints: 11, longs: 12 };
export const n = {
  byte: v => ({ t: 'byte', v }), short: v => ({ t: 'short', v }), int: v => ({ t: 'int', v }),
  long: v => ({ t: 'long', v: BigInt(v) }), str: v => ({ t: 'str', v }), bytes: v => ({ t: 'bytes', v }),
  ints: v => ({ t: 'ints', v }), longs: v => ({ t: 'longs', v }),
  list: (of, v) => ({ t: 'list', of, v }), comp: v => ({ t: 'comp', v }),
};

class W {
  constructor(le = false) { this.le = le; this.buf = new Uint8Array(1 << 16); this.dv = new DataView(this.buf.buffer); this.p = 0; }
  need(k) {
    if (this.p + k <= this.buf.length) return;
    let len = this.buf.length * 2; while (len < this.p + k) len *= 2;
    const b = new Uint8Array(len); b.set(this.buf); this.buf = b; this.dv = new DataView(b.buffer);
  }
  u8(v) { this.need(1); this.dv.setInt8(this.p, v); this.p += 1; }
  i16(v) { this.need(2); this.dv.setInt16(this.p, v, this.le); this.p += 2; }
  u16(v) { this.need(2); this.dv.setUint16(this.p, v, this.le); this.p += 2; }
  i32(v) { this.need(4); this.dv.setInt32(this.p, v, this.le); this.p += 4; }
  i64(v) { this.need(8); this.dv.setBigInt64(this.p, BigInt.asIntN(64, v), this.le); this.p += 8; }
  raw(a) { this.need(a.length); this.buf.set(a, this.p); this.p += a.length; }
  str(s) { const b = new TextEncoder().encode(s); this.u16(b.length); this.raw(b); }
}

function payload(w, tag) {
  const { t, v } = tag;
  switch (t) {
    case 'byte': return w.u8(v);
    case 'short': return w.i16(v);
    case 'int': return w.i32(v);
    case 'long': return w.i64(v);
    case 'str': return w.str(v);
    case 'bytes': w.i32(v.length); return w.raw(new Uint8Array(v.buffer, v.byteOffset, v.length));
    case 'ints': w.i32(v.length); for (const x of v) w.i32(x); return;
    case 'longs': w.i32(v.length); for (const x of v) w.i64(x); return;
    case 'list':
      // v: array of {v} items, an Int32Array (int lists, fast path), or {count, items: iterable of {v}} (streamed)
      w.u8(T[tag.of]);
      if (tag.of === 'int' && ArrayBuffer.isView(v)) {
        w.i32(v.length); w.need(v.length * 4);
        for (let i = 0; i < v.length; i++) { w.dv.setInt32(w.p, v[i], w.le); w.p += 4; }
        return;
      }
      if (!Array.isArray(v)) { w.i32(v.count); let k = 0; for (const x of v.items) { payload(w, { t: tag.of, ...x }); k++; } if (k !== v.count) throw new Error('list count'); return; }
      w.i32(v.length); for (const x of v) payload(w, { t: tag.of, ...x }); return;
    case 'comp':
      for (const [k, x] of Object.entries(v)) { w.u8(T[x.t]); w.str(k); payload(w, x); }
      return w.u8(0);
  }
  throw new Error('bad tag ' + t);
}

export function encode(rootName, root, littleEndian = false) {
  const w = new W(littleEndian);
  w.u8(T.comp); w.str(rootName); payload(w, root);
  return w.buf.slice(0, w.p);
}

export async function gzip(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

// Java 1.20.1. Newer games upgrade older data on load; older games reject newer data.
export const DATA_VERSION = 3465;

// The bank's songs, written here note by note (notation: bank.js). Only melodies that are clearly in the public
// domain: composers who died long ago, traditional tunes, and works first published before 1929. Each one is a short
// arrangement: the tune, plus a simple bass, chords or a canon voice, never more than 3 notes at once.
// Fields: id, title, by, source (why it is public domain), tags, key (for the key check), bar and pickup (in units),
// t (redstone ticks per unit, 0.1 s each), transpose (semitones, whole song), parts [{ inst, notes, shift? }].
// Instrument ranges (MIDI): harp, bit, banjo, iron_xylophone 54-78; bass 30-54; guitar 42-66; flute 66-90; bell 78-102.

const rep = (s, n) => Array(n).fill(s).join(' | ');
const rests = (bars, len) => Array(bars).fill(`r:${len}`).join(' | ');

// ---------- Korobeiniki ----------
const KORO_A = `E4:1 B3:.5 C4 D4:1 C4:.5 B3 | A3:1 A3:.5 C4 E4:1 D4:.5 C4 | B3:1.5 C4:.5 D4:1 E4 | C4 A3 A3:2 |
  r:.5 D4:1 F4:.5 A4:1 G4:.5 F4 | E4:1.5 C4:.5 E4:1 D4:.5 C4 | B3:1 B3:.5 C4 D4:1 E4 | C4 A3 A3:2`;
const KORO_B = `E4:2 C4 | D4 B3 | C4 A3 | G#3 B3 | E4 C4 | D4 B3 | C4:1 E4 A4:2 | G#4:4`;
const KORO_A_BASS = `E2:1 E3 E2 E3 | A2 E3 A2 E3 | E2 E3 E2 E3 | A2 E3 A2 E3 |
  D2 A2 D2 A2 | C2 G2 C2 G2 | E2 E3 E2 E3 | A2 E3 A2:2`;
const KORO_B_BASS = `A2:2 A2 | E2 E2 | A2 A2 | E2 E2 | A2 A2 | E2 E2 | A2 A2 | E2:4`;

// ---------- Ode to Joy ----------
const ODE_1 = `E4:1 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4`;
const ODE = `${ODE_1} | E4:1.5 D4:.5 D4:2 | ${ODE_1} | D4:1.5 C4:.5 C4:2 |
  D4:1 D4 E4 C4 | D4 E4:.5 F4 E4:1 C4 | D4 E4:.5 F4 E4:1 D4 | C4 D4 G3:2 | ${ODE_1} | D4:1.5 C4:.5 C4:2`;
const ODE_BASS = `C3:2 C3 | G2 G2 | C3 C3 | G2 G2 | C3 C3 | G2 G2 | C3 C3 | G2 C3 |
  G2 C3 | G2 C3 | G2 G2 | C3 G2 | C3 C3 | G2 G2 | C3 C3 | G2 C3`;

// ---------- Twinkle Twinkle ----------
const TW_A = `C4:1 C4 G4 G4 | A4 A4 G4:2 | F4:1 F4 E4 E4 | D4 D4 C4:2`;
const TW_B = `G4:1 G4 F4 F4 | E4 E4 D4:2`;
const TW_A_BASS = `C3:2 C3 | F2 C3 | F2 C3 | G2 C3`;
const TW_B_BASS = `C3:2 F2 | C3 G2`;

// ---------- Für Elise (units: sixteenths) ----------
const ELISE_RH = `E5:1 D#5! E5 B4 D5 C5 | A4:2 r:1 C4 E4 A4 | B4:2 r:1 E4 G#4 B4 | C5:2 r:1 E4 E5 D#5! |
  E5 D#5! E5 B4 D5 C5 | A4:2 r:1 C4 E4 A4 | B4:2 r:1 E4 C5 B4`;
const ELISE_LH = `r:6 | A2:1 E3 A3 r:3 | E3:1 G#3 B3 r:3 | A2:1 E3 A3 r:3 | r:6 | A2:1 E3 A3 r:3 | E3:1 G#3 B3 r:3`;

// ---------- Canon in D (one ground-bass cycle = 2 bars) ----------
const CANON_BASS = `D3:1 A2 B2 F#2 | G2 D2 G2 A2`;
const CANON_1 = `F#5:1 E5 D5 C#5 | B4 A4 B4 C#5`;
const CANON_2 = `D5:1 C#5 B4 A4 | G4 F#4 G4 E4`;
const CANON_3 = `D4:.5 F#4 A4 G4 F#4 D4 F#4 E4 | D4 B3 D4 A4 G4 B4 A4 G4`;
const CANON_4 = `F#4:.5 D4 E4 C#5 D5 F#5 A5 A4 | B4 G4 A4 F#4 D4 D5 D5 C#5`;

// ---------- In the Hall of the Mountain King (units: eighths) ----------
const KING = `B3:1 C#4 D4 E4 F#4 D4 F#4:2 | F4!:1 C#4 F4!:2 E4:1 C4! E4:2 | B3:1 C#4 D4 E4 F#4 D4 F#4 B4 | A4 F#4 D4 F#4 A4:4`;
const KING_BASS = `B2:2 F#2 B2 F#2 | C#3 C#3 C3! C3! | B2 F#2 B2 F#2 | D3 A2 D3 A2`;

// ---------- Jingle Bells ----------
const JB_1 = `B4:1 B4 B4:2 | B4:1 B4 B4:2 | B4:1 D5 G4:1.5 A4:.5 | B4:4 | C5:1 C5 C5:1.5 C5:.5 | C5:1 B4 B4 B4:.5 B4`;
const JB_BASS_1 = `G2:2 D3 | G2 D3 | G2 D3 | G2 D3 | C3 G2 | G2 D3`;

// ---------- Frère Jacques / Row Your Boat (rounds) ----------
const FRERE = `C4:1 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4:1 F4 G4:2 |
  G4:.5 A4 G4 F4 E4:1 C4 | G4:.5 A4 G4 F4 E4:1 C4 | C4 G3 C4:2 | C4:1 G3 C4:2`;
const ROW = `C4:3 C4 | C4:2 D4:1 E4:3 | E4:2 D4:1 E4:2 F4:1 | G4:6 |
  C5:1 C5 C5 G4 G4 G4 | E4 E4 E4 C4 C4 C4 | G4:2 F4:1 E4:2 D4:1 | C4:6`;

// ---------- Silent Night (units: eighths) ----------
const SN_SILENT = `G4:1.5 A4:.5 G4:1 E4:3`;
const SN_ROUND = `A4:2 A4:1 C5:1.5 B4:.5 A4:1 | ${SN_SILENT}`;

// ---------- Deck the Halls ----------
const DECK_1 = `G4:1.5 F4:.5 E4:1 D4 | C4 D4 E4 C4 | D4:.5 E4 F4 D4 E4:1.5 D4:.5 | C4:1 B3 C4:2`;
const DECK_BASS_1 = `C3:2 C3 | C3 G2 | G2 G2 | G2 C3`;

// ---------- Minuet in G ----------
const MIN_A = `D5:1 G4:.5 A4 B4 C5 | D5:1 G4 G4 | E5:1 C5:.5 D5 E5 F#5 | G5:1 G4 G4 | C5:1 D5:.5 C5 B4 A4 | B4:1 C5:.5 B4 A4 G4`;
const MIN_LH = `G3:2 A3:1 | B3:3 | C4:3 | B3:3 | A3:3 | G3:3`;

// ---------- Eine kleine Nachtmusik ----------
const NACHT = `G4:1 r:.5 D4 G4:1 r:.5 D4 | G4:.5 D4 G4 B4 D5:1 r:1 | C5:1 r:.5 A4 C5:1 r:.5 A4 | C5:.5 A4 F#4 A4 D4:1 r:1`;
const NACHT_BASS = `G2:1 r:.5 D2 G2:1 r:.5 D2 | G2:.5 D2 G2 B2 D3:1 r:1 | C3:1 r:.5 A2 C3:1 r:.5 A2 | C3:.5 A2 F#2 A2 D2:1 r:1`;

// ---------- Rondo alla Turca (units: sixteenths) ----------
const TURCA = `C5:2 r:2 D5:1 C5 B4 C5 | E5:2 r:2 F5:1 E5 D#5! E5 | B5 A5 G#5 A5 B5 A5 G#5 A5`;
const TURCA_BASS = `A2:4 A2 | A2 A2 | E2 E2`;

// ---------- Morning Mood (units: eighths) ----------
const MOOD = `B5:1 G#5 F#5 E5 F#5 G#5 | B5 G#5 F#5 E5 F#5:.5 G#5 F#5 G#5 | B5:1 G#5 B5 C#6 G#5 C#6 | B5 G#5 F#5 E5:3`;

// ---------- Toccata in D minor (units: ticks) ----------
const TOC_HI = `A5:1 G5 A5:10 r:4 | G5:1 F5 E5 D5 C#5:3 D5:9`;
const TOC_MID = `A4:1 G4 A4:10 r:4 | G4:1 F4 E4 D4 C#4:3 D4:9`;
const TOC_MID2 = `A4:1 G4 A4:10 r:4 | E4:3 F4 C#4 D4:7`;
const TOC_LOW2 = `A3:1 G3 A3:10 r:4 | E3:3 F3 C#3 D3:7`;
const TOC_LOW = `A3:1 G3 A3:10 r:4 | G3:1 F3 E3 D3 C#3:3 D3:9`;
const TOC_BASS = `A2:1 G2 A2:10 r:4 | G2:1 F2 E2 D2 C#2:3 D2:9`;

// ---------- Funeral March (Chopin) ----------
const FUN = `Bb3:1 Bb3:.75 Bb3:.25 Bb3:2 | Db4:.75 C4:.25 C4:.75 Bb3:.25 Bb3:.75 A3:.25 Bb3:1`;
const FUN_BASS = `Bb1:1 F2 Bb1 F2 | Bb1 F2 Bb1 F2`;

// ---------- Moonlight Sonata (units: 1/12 beat = 1 tick; a triplet eighth is 4) ----------
const tri = (a, b, c, n = 4) => Array(n).fill(`${a}:4 ${b} ${c}`).join(' ');

// ---------- Blue Danube (3/4) ----------
const DANUBE_MEL = `D4:1 | D4:1 F#4 A4 | A4:3 | r:3 | r:2 D4:1 | D4:1 F#4 A4 | A4:3 | r:3 | r:2 C#4:1 |
  C#4:1 E4 B4 | B4:3 | r:3 | r:2 C#4:1 | C#4:1 E4 B4 | B4:3 | r:3 | r:3 | D4:2`;
const DANUBE_VLN = `r:1 | r:3 | r:3 | r:1 A5 A5 | r:1 F#5 F#5 | r:3 | r:3 | r:1 A5 A5 | r:1 G5 G5 |
  r:3 | r:3 | r:1 B5 B5 | r:1 G5 G5 | r:3 | r:3 | r:1 B5 B5 | r:1 F#5 F#5 | r:2`;
const DANUBE_BASS = `r:1 | D2:3 | D2 | D2 | D2 | D2 | D2 | D2 | D2 | A1 | A1 | A1 | A1 | A1 | A1 | A1 | A1 | D2:2`;

// ---------- Dies irae ----------
const DIES = `F4:1 E4 F4 D4 | E4 C4 D4 D4`;
const DIES_LOW = `F2:1 E2 F2 D2 | E2 C2 D2 D2`;

// ---------- Swan Lake ----------
const SWAN = `F#5:2 B4:.5 C#5 D5 E5 | F#5:3 D5:1 | F#5:3 D5:1 | F#5:3 B4:1 | D5:1 B4 G4 D5 | B4:4`;
const SWAN_BASS = `B2:4 | B2 | G2 | E2 | G2 | B2`;

// ---------- Sakura ----------
const SAKURA_A = `A4:1 A4 B4:2 | A4:1 A4 B4:2`;
const SAKURA_B = `A4:1 B4 C5 B4 | A4 B4:.5 A4 F4:2 | E4:1 C4 E4 F4 | E4 E4:.5 C4 B3:2`;

// ---------- Mozart, Symphony No. 40 ----------
const M40 = `Eb5:.5 D5 | D5:1 Eb5:.5 D5 D5:1 Eb5:.5 D5 | D5:1 Bb5 r Bb5:.5 A5 | G5:1 G5:.5 F5 Eb5:1 Eb5:.5 D5 | C5:1 C5 r D5:.5 C5 |
  C5:1 D5:.5 C5 C5:1 D5:.5 C5 | C5:1 A5 r A5:.5 G5 | F#5:1 F#5:.5 Eb5 D5:1 D5:.5 C5 | Bb4:1 Bb4 r:2`;
const M40_BASS = `r:1 | G2:2 G2 | G2 G2 | C3 C3 | D3 D3 | D2 D2 | D2 D2 | D2 D2 | G2:2 r:2`;

// ---------- Bach, Prelude in C (units: sixteenths; each bar is one pattern played twice) ----------
const PRE = [['C4', 'E4', 'G4 C5 E5 G4 C5 E5'], ['C4', 'D4', 'A4 D5 F5 A4 D5 F5'], ['B3', 'D4', 'G4 D5 F5 G4 D5 F5'], ['C4', 'E4', 'G4 C5 E5 G4 C5 E5'],
  ['C4', 'E4', 'A4 E5 A5 A4 E5 A5'], ['C4', 'D4', 'F#4! A4 D5 F#4! A4 D5'], ['B3', 'D4', 'G4 D5 G5 G4 D5 G5'], ['B3', 'C4', 'E4 G4 C5 E4 G4 C5'],
  ['A3', 'C4', 'E4 G4 C5 E4 G4 C5'], ['D3', 'A3', 'D4 F#4! C5 D4 F#4! C5'], ['G3', 'B3', 'D4 G4 B4 D4 G4 B4']];

export const SONGS = [
  { id: 'korobeiniki', title: 'Korobeiniki', by: 'Russian folk song', tags: ['folk', 'game'],
    source: 'Traditional Russian tune, words by Nikolay Nekrasov (1861).',
    key: 'Am', bar: 4, t: 4, parts: [
      { inst: 'bit', notes: `${KORO_A} | ${KORO_B} | ${KORO_A}` },
      { inst: 'bass', notes: `${KORO_A_BASS} | ${KORO_B_BASS} | ${KORO_A_BASS}` },
    ] },
  { id: 'ode', title: 'Ode to Joy', by: 'Beethoven', tags: ['classical'],
    source: 'Ludwig van Beethoven (died 1827), Symphony No. 9 (1824).',
    key: 'C', bar: 4, t: 4, parts: [{ inst: 'harp', notes: ODE }, { inst: 'bass', notes: ODE_BASS }] },
  { id: 'twinkle', title: 'Twinkle Twinkle Little Star', by: 'traditional', tags: ['kids', 'folk'],
    source: 'Traditional French tune "Ah! vous dirai-je, maman" (1761); words by Jane Taylor (1806).',
    key: 'C', bar: 4, t: 5, parts: [
      { inst: 'bell', shift: 24, notes: `${TW_A} | ${TW_B} | ${TW_B} | ${TW_A}` },
      { inst: 'bass', notes: `${TW_A_BASS} | ${TW_B_BASS} | ${TW_B_BASS} | ${TW_A_BASS}` },
    ] },
  { id: 'fur-elise', title: 'Für Elise', by: 'Beethoven', tags: ['classical'],
    source: 'Ludwig van Beethoven (died 1827), Bagatelle No. 25 (1810).',
    key: 'Am', bar: 6, pickup: 2, t: 2, parts: [
      { inst: 'harp', notes: `E5:1 D#5! | ${ELISE_RH} | A4:2 r:2 E5:1 D#5! | ${ELISE_RH} | A4:6` },
      { inst: 'guitar', notes: `r:2 | ${ELISE_LH} | A2:1 E3 A3 r:3 | ${ELISE_LH} | A2:1 E3 A3 r:3` },
    ] },
  { id: 'canon', title: 'Canon in D', by: 'Pachelbel', tags: ['classical'],
    source: 'Johann Pachelbel (died 1706), Canon in D. Played here a major third lower so it fits the note blocks.',
    key: 'D', bar: 4, t: 8, transpose: -4, parts: [
      { inst: 'harp', notes: `${CANON_1} | ${CANON_2} | ${CANON_3} | ${CANON_4} | ${CANON_1} | D5:4` },
      { inst: 'iron_xylophone', notes: `r:4 | r:4 | ${CANON_1} | ${CANON_2} | ${CANON_3} | ${CANON_4} | A4:4` },
      { inst: 'bass', notes: `${rep(CANON_BASS, 5)} | D3:4` },
    ] },
  { id: 'mountain-king', title: 'In the Hall of the Mountain King', by: 'Grieg', tags: ['classical', 'spooky', 'game'],
    source: 'Edvard Grieg (died 1907), Peer Gynt (1875). It speeds up each time round, like the original.',
    key: 'Bm', bar: 8, t: 3, parts: [
      { inst: 'harp', notes: `${KING} | ${KING} | @2 ${KING} | ${KING} | B3:4 r:4` },
      { inst: 'bass', notes: `${KING_BASS} | ${KING_BASS} | @2 ${KING_BASS} | ${KING_BASS} | B1:4 r:4` },
    ] },
  { id: 'happy-birthday', title: 'Happy Birthday', by: 'Mildred and Patty Hill', tags: ['birthday', 'kids'],
    source: 'Tune of "Good Morning to All" by Mildred and Patty Hill (1893). A US court found no valid copyright in the song in 2015; the case settled in 2016.',
    key: 'F', bar: 3, pickup: 1, t: 6, parts: [
      { inst: 'harp', notes: `C4:.5 C4 | D4:1 C4 F4 | E4:2 C4:.5 C4 | D4:1 C4 G4 | F4:2 C4:.5 C4 | C5:1 A4 F4 | E4 D4 Bb4:.5 Bb4 | A4:1 F4 G4 | F4:2` },
      { inst: 'bass', notes: `r:1 | F2:3 | C3 | C3 | F2 | F2 | Bb2 | C3 | F2:2` },
    ] },
  { id: 'jingle-bells', title: 'Jingle Bells', by: 'James Lord Pierpont', tags: ['holiday', 'kids'],
    source: 'James Lord Pierpont, "One Horse Open Sleigh" (1857).',
    key: 'G', bar: 4, t: 4, parts: [
      { inst: 'bell', shift: 12, notes: `${JB_1} | B4:1 A4 A4 B4 | A4:2 D5 | ${JB_1} | D5:1 D5 C5 A4 | G4:4` },
      { inst: 'bass', notes: `${JB_BASS_1} | D3 A2 | D3 A2 | ${JB_BASS_1} | D3 A2 | G2:4` },
    ] },
  { id: 'we-wish', title: 'We Wish You a Merry Christmas', by: 'traditional', tags: ['holiday'],
    source: 'Traditional English West Country carol (the old folk tune only).',
    key: 'G', bar: 3, pickup: 1, t: 6, parts: [
      { inst: 'harp', notes: `D4:1 | G4:1 G4:.5 A4 G4 F#4 | E4:1 C4 E4 | A4:1 A4:.5 B4 A4 G4 | F#4:1 D4 F#4 | B4:1 B4:.5 C5 B4 A4 | G4:1 E4 D4:.5 D4 | E4:1 A4 F#4 | G4:2` },
      { inst: 'bass', notes: `r:1 | G2:3 | C3 | A2 | D3 | B2 | E2 | C3:1 D3:2 | G2:2` },
    ] },
  { id: 'frere-jacques', title: 'Frère Jacques', by: 'traditional round', tags: ['kids', 'folk'],
    source: 'Traditional French round (in print by 1780). Three voices, each starting two bars after the last.',
    key: 'C', bar: 4, t: 6, parts: [
      { inst: 'harp', notes: `${FRERE} | ${FRERE} | ${rests(4, 4)}` },
      { inst: 'flute', shift: 12, notes: `${rests(2, 4)} | ${FRERE} | ${FRERE} | ${rests(2, 4)}` },
      { inst: 'guitar', shift: -12, notes: `${rests(4, 4)} | ${FRERE} | ${FRERE}` },
    ] },
  { id: 'saints', title: 'When the Saints Go Marching In', by: 'traditional spiritual', tags: ['folk'],
    source: 'Traditional African American spiritual.',
    key: 'C', bar: 4, pickup: 3, t: 4, parts: [
      { inst: 'harp', notes: `C4:1 E4 F4 | G4:4 | r:1 C4 E4 F4 | G4:4 | r:1 C4 E4 F4 | G4:2 E4 | C4 E4 | D4:4 |
        r:1 E4 E4 D4 | C4:3 C4:1 | E4:2 G4 | G4:1 F4:3 | r:2 E4:1 F4 | G4:2 E4 | C4 D4 | C4:4` },
      { inst: 'bass', notes: `r:3 | C3:2 G2 | C3 G2 | C3 G2 | C3 G2 | C3 G2 | C3 G2 | G2 D3 |
        G2 D3 | C3 G2 | C3 Bb2! | F2 C3 | F2 C3 | C3 G2 | C3 G2 | C3:4` },
    ] },
  { id: 'amazing-grace', title: 'Amazing Grace', by: 'traditional (New Britain)', tags: ['folk'],
    source: 'Tune "New Britain" (printed 1829); words by John Newton (1779).',
    key: 'G', bar: 3, pickup: 1, t: 8, parts: [
      { inst: 'harp', notes: `D4:1 | G4:2 B4:.5 G4 | B4:2 A4:1 | G4:2 E4:1 | D4:2 D4:1 | G4:2 B4:.5 G4 | B4:2 A4:1 | D5:3 | D5:2 B4:1 |
        D5:2 B4:.5 G4 | B4:2 A4:1 | G4:2 E4:1 | D4:2 D4:1 | G4:2 B4:.5 G4 | B4:2 A4:1 | G4:3 | r:2` },
      { inst: 'bass', notes: `r:1 | G2:3 | G2 | C3 | G2 | G2 | G2 | D3 | G2 | G2 | G2 | C3 | G2 | E2 | D3 | G2 | r:2` },
    ] },
  { id: 'greensleeves', title: 'Greensleeves', by: 'traditional English', tags: ['folk', 'holiday'],
    source: 'Traditional English tune (registered 1580). Played a tone lower so it fits the note blocks.',
    key: 'Am', bar: 6, pickup: 1, t: 4, transpose: -2, parts: [
      { inst: 'harp', notes: `A4:1 | C5:2 D5:1 E5:1.5 F5:.5 E5:1 | D5:2 B4:1 G4:1.5 A4:.5 B4:1 | C5:2 A4:1 A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 E4:2 A4:1 |
        C5:2 D5:1 E5:1.5 F5:.5 E5:1 | D5:2 B4:1 G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 | A4:3 r:3 |
        G5:3 G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 G4:1.5 A4:.5 B4:1 | C5:2 A4:1 A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 E4:3 |
        G5:3 G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 | A4:3 r:2` },
      { inst: 'bass', notes: `r:1 | A2:3 A2 | G2 G2 | A2 A2 | E2 E2 | A2 A2 | G2 G2 | A2 E2 | A2 A2 |
        C3 C3 | G2 G2 | A2 A2 | E2 E2 | C3 C3 | G2 G2 | A2 E2 | A2:3 r:2` },
    ] },
  { id: 'brahms-lullaby', title: "Brahms' Lullaby", by: 'Brahms', tags: ['classical', 'kids'],
    source: 'Johannes Brahms (died 1897), Wiegenlied Op. 49 No. 4 (1868).',
    key: 'C', bar: 3, pickup: 1, t: 8, parts: [
      { inst: 'bell', shift: 24, notes: `E4:.5 E4 | G4:1.5 E4:.5 E4:1 | G4:2 E4:.5 G4 | C5:1 B4:1.5 A4:.5 | A4:1 G4 D4:.5 E4 | F4:1 D4 D4:.5 E4 | F4:2 D4:.5 F4 |
        B4:.5 A4 G4:1 B4 | C5:2 C4:.5 C4 | C5:2 A4:.5 F4 | G4:2 E4:.5 C4 | F4:1 G4 A4 | G4:2 C4:.5 C4 | C5:2 A4:.5 F4 | G4:2 E4:.5 C4 | F4:1 E4 D4 | C4:2` },
      { inst: 'bass', notes: `r:1 | C3:3 | C3 | G2 | C3 | G2 | G2 | G2 | C3 | F2 | C3 | G2 | C3 | F2 | C3 | G2 | C3:2` },
    ] },
  { id: 'mary-lamb', title: 'Mary Had a Little Lamb', by: 'traditional', tags: ['kids', 'folk'],
    source: 'Words by Sarah Josepha Hale (1830); traditional tune as arranged by Lowell Mason (1830s).',
    key: 'C', bar: 4, t: 5, parts: [
      { inst: 'harp', notes: `E4:1 D4 C4 D4 | E4 E4 E4:2 | D4:1 D4 D4:2 | E4:1 G4 G4:2 | E4:1 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4` },
      { inst: 'bass', notes: `C3:2 G2 | C3 C3 | G2 G2 | C3 C3 | C3 G2 | C3 C3 | G2 G2 | C3:4` },
    ] },
  { id: 'row-your-boat', title: 'Row, Row, Row Your Boat', by: 'traditional round', tags: ['kids', 'folk'],
    source: 'Traditional round, published 1852. Three voices, each starting two bars after the last.',
    key: 'C', bar: 6, t: 2, parts: [
      { inst: 'harp', notes: `${ROW} | ${ROW} | ${rests(4, 6)}` },
      { inst: 'flute', shift: 12, notes: `${rests(2, 6)} | ${ROW} | ${ROW} | ${rests(2, 6)}` },
      { inst: 'guitar', shift: -12, notes: `${rests(4, 6)} | ${ROW} | ${ROW}` },
    ] },
  { id: 'london-bridge', title: 'London Bridge Is Falling Down', by: 'traditional', tags: ['kids', 'folk'],
    source: 'Traditional English nursery rhyme (printed 1744).',
    key: 'C', bar: 4, t: 4, parts: [
      { inst: 'harp', notes: `G4:1.5 A4:.5 G4:1 F4 | E4 F4 G4:2 | D4:1 E4 F4:2 | E4:1 F4 G4:2 | G4:1.5 A4:.5 G4:1 F4 | E4 F4 G4:2 | D4:2 G4 | E4:1 C4:3` },
      { inst: 'bass', notes: `C3:2 G2 | C3 C3 | G2 G2 | C3 C3 | C3 G2 | C3 C3 | G2 G2 | C3:4` },
    ] },
  { id: 'old-macdonald', title: 'Old MacDonald Had a Farm', by: 'traditional', tags: ['kids', 'folk'],
    source: 'Traditional; this tune in print by 1917.',
    key: 'G', bar: 4, t: 4, parts: [
      { inst: 'harp', notes: `G4:1 G4 G4 D4 | E4 E4 D4:2 | B4:1 B4 A4 A4 | G4:3 D4:1 | G4:1 G4 G4 D4 | E4 E4 D4:2 | B4:1 B4 A4 A4 | G4:3 D4:.5 D4 |
        G4:1 G4 G4 D4:.5 D4 | G4:1 G4 G4:2 | G4:.5 G4 G4:1 G4:.5 G4 G4:1 | G4:.5 G4 G4 G4 G4:1 G4 | G4 G4 G4 D4 | E4 E4 D4:2 | B4:1 B4 A4 A4 | G4:4` },
      { inst: 'bass', notes: `G2:2 D3 | C3 G2 | G2 D3 | G2 G2 | G2 D3 | C3 G2 | G2 D3 | G2 G2 |
        G2 D3 | G2 D3 | G2 D3 | G2 D3 | G2 D3 | C3 G2 | G2 D3 | G2:4` },
    ] },
  { id: 'silent-night', title: 'Silent Night', by: 'Franz Xaver Gruber', tags: ['holiday'],
    source: 'Franz Xaver Gruber, words by Joseph Mohr (1818).',
    key: 'C', bar: 6, t: 4, parts: [
      { inst: 'harp', notes: `${SN_SILENT} | ${SN_SILENT} | D5:2 D5:1 B4:3 | C5:2 C5:1 G4:3 | ${SN_ROUND} | ${SN_ROUND} |
        D5:2 D5:1 F5:1.5 D5:.5 B4:1 | C5:3 E5:3 | C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 | C4:6` },
      { inst: 'bass', notes: `C3:3 G2 | C3 G2 | G2 D3 | C3 G2 | F2 C3 | C3 G2 | F2 C3 | C3 G2 | G2 D3 | C3 G2 | C3 G2 | C3:6` },
    ] },
  { id: 'deck-the-halls', title: 'Deck the Halls', by: 'traditional Welsh', tags: ['holiday'],
    source: 'Traditional Welsh tune "Nos Galan"; English words 1862.',
    key: 'C', bar: 4, t: 4, parts: [
      { inst: 'harp', notes: `${DECK_1} | ${DECK_1} | D4:1.5 E4:.5 F4:1 D4 | E4:1.5 F4:.5 G4:1 D4 | E4:.5 F#4! G4:1 A4:.5 B4 C5:1 | B4 A4 G4:2 |
        G4:1.5 F4:.5 E4:1 D4 | C4 D4 E4 C4 | A4:.5 A4 A4 A4 G4:1.5 F4:.5 | E4:1 D4 C4:2` },
      { inst: 'bass', notes: `${DECK_BASS_1} | ${DECK_BASS_1} | G2:2 G2 | C3 G2 | G2 G2 | D3 G2 | C3 C3 | C3 G2 | F2 F2 | G2 C3` },
    ] },
  { id: 'minuet-g', title: 'Minuet in G', by: 'Christian Petzold', tags: ['classical'],
    source: 'Christian Petzold (died 1733), Minuet in G from the Notebook for Anna Magdalena Bach (1725).',
    key: 'G', bar: 3, t: 6, parts: [
      { inst: 'flute', notes: `${MIN_A} | F#4:1 G4:.5 A4 B4 G4 | A4:3 | ${MIN_A} | A4:1 B4:.5 A4 G4 F#4 | G4:3` },
      { inst: 'guitar', notes: `${MIN_LH} | D4:1 B3 G3 | D3:3 | ${MIN_LH} | B3:1 D4 D3 | G3:3` },
    ] },
  { id: 'nachtmusik', title: 'Eine kleine Nachtmusik', by: 'Mozart', tags: ['classical'],
    source: 'Wolfgang Amadeus Mozart (died 1791), Serenade No. 13 (1787).',
    key: 'G', bar: 4, t: 4, parts: [
      { inst: 'harp', notes: `${NACHT} | ${NACHT}` },
      { inst: 'bass', notes: `${NACHT_BASS} | ${NACHT_BASS}` },
    ] },
  { id: 'turkish-march', title: 'Turkish March (Rondo alla Turca)', by: 'Mozart', tags: ['classical'],
    source: 'Wolfgang Amadeus Mozart (died 1791), Piano Sonata No. 11 (1783). The opening phrase, twice.',
    key: 'Am', bar: 8, pickup: 4, t: 1, parts: [
      { inst: 'flute', notes: `B4:1 A4 G#4 A4 | ${TURCA} | C6:4 B4:1 A4 G#4 A4 | ${TURCA} | C6:4` },
      { inst: 'bass', notes: `r:4 | ${TURCA_BASS} | A2:4 r:4 | ${TURCA_BASS} | A2:4` },
    ] },
  { id: 'morning-mood', title: 'Morning Mood', by: 'Grieg', tags: ['classical'],
    source: 'Edvard Grieg (died 1907), Peer Gynt (1875).',
    key: 'E', bar: 6, t: 4, parts: [
      { inst: 'flute', notes: `${MOOD} | ${MOOD}` },
      { inst: 'bass', notes: rep('E2:3 B2:3', 8) },
    ] },
  { id: 'toccata', title: 'Toccata and Fugue in D minor', by: 'J. S. Bach', tags: ['classical', 'spooky', 'game'],
    source: 'Attributed to Johann Sebastian Bach (died 1750), BWV 565. The famous opening, in octaves like an organ.',
    key: 'Dm', bar: 16, t: 1, parts: [
      { inst: 'flute', notes: `${TOC_HI} | ${rests(5, 16)}` },
      { inst: 'harp', notes: `${TOC_MID} | ${TOC_MID2} | r:16 | r:16 | D4:16` },
      { inst: 'guitar', notes: `r:16 | r:16 | ${TOC_LOW2} | ${TOC_LOW} | A3:16` },
      { inst: 'bass', notes: `r:16 | r:16 | r:16 | r:16 | ${TOC_BASS} | D2:16` },
    ] },
  { id: 'funeral-march', title: 'Funeral March', by: 'Chopin', tags: ['classical', 'spooky'],
    source: 'Frédéric Chopin (died 1849), Piano Sonata No. 2 (1839).',
    key: 'Bbm', bar: 4, t: 8, parts: [
      { inst: 'harp', notes: `${FUN} | ${FUN} | Bb3:4` },
      { inst: 'bass', notes: `${FUN_BASS} | ${FUN_BASS} | Bb1:4` },
    ] },
  { id: 'moonlight', title: 'Moonlight Sonata', by: 'Beethoven', tags: ['classical', 'spooky'],
    source: 'Ludwig van Beethoven (died 1827), Piano Sonata No. 14 (1801). The opening bars of the first movement.',
    key: 'C#m', bar: 48, t: 1, parts: [
      { inst: 'harp', notes: `${tri('G#3', 'C#4', 'E4')} | ${tri('G#3', 'C#4', 'E4')} | ${tri('A3', 'C#4', 'E4', 2)} ${tri('A3', 'D4!', 'F#4', 2)} |
        G#3:4 C4 F#4 G#3 C#4 E4 G#3 C#4 D#4 F#3 C4 D#4 | ${tri('G#3', 'C#4', 'E4', 1)} r:36` },
      { inst: 'bass', notes: `C#2+C#3:48 | B1+B2:48 | A1+A2:24 F#1+F#2:24 | G#1+G#2:48 | C#2+C#3:48` },
    ] },
  { id: 'blue-danube', title: 'The Blue Danube', by: 'Johann Strauss II', tags: ['classical'],
    source: 'Johann Strauss II (died 1899), The Blue Danube waltz (1866).',
    key: 'D', bar: 3, pickup: 1, t: 4, parts: [
      { inst: 'harp', notes: DANUBE_MEL },
      { inst: 'flute', notes: DANUBE_VLN },
      { inst: 'bass', notes: DANUBE_BASS },
    ] },
  { id: 'dies-irae', title: 'Dies irae', by: 'Gregorian chant', tags: ['spooky'],
    source: 'Medieval plainchant "Dies irae", printed in the Roman Missal of 1570. Each time round another voice joins.',
    key: 'Dm', bar: 4, t: 6, parts: [
      { inst: 'bass', notes: `${DIES_LOW} | ${DIES_LOW} | ${DIES_LOW} | D2:4` },
      { inst: 'harp', notes: `r:4 | r:4 | ${DIES} | ${DIES} | D4:4` },
      { inst: 'bell', shift: 24, notes: `r:4 | r:4 | r:4 | r:4 | ${DIES} | D4:4` },
    ] },
  { id: 'swan-lake', title: 'Swan Lake', by: 'Tchaikovsky', tags: ['classical'],
    source: 'Pyotr Ilyich Tchaikovsky (died 1893), Swan Lake (1876).',
    key: 'Bm', bar: 4, t: 6, parts: [
      { inst: 'harp', notes: `${SWAN} | ${SWAN}` },
      { inst: 'bass', notes: `${SWAN_BASS} | ${SWAN_BASS}` },
    ] },
  { id: 'sakura', title: 'Sakura Sakura', by: 'Japanese folk song', tags: ['folk'],
    source: 'Traditional Japanese folk song (Edo period; printed 1888).',
    key: 'Am', bar: 4, t: 6, parts: [
      { inst: 'banjo', notes: `${SAKURA_A} | ${SAKURA_B} | ${SAKURA_B} | ${SAKURA_A} | E4:1 F4 B4:.5 A4 F4:1 | E4:4` },
      { inst: 'bass', notes: rep('A2:2 E2:2', 14) },
    ] },
  { id: 'la-cucaracha', title: 'La Cucaracha', by: 'traditional', tags: ['folk'],
    source: 'Traditional Spanish and Mexican folk song.',
    key: 'F', bar: 4, pickup: 1.5, t: 4, parts: [
      { inst: 'harp', notes: `C4:.5 C4 C4 | F4:1.5 A4:1 C4:.5 C4 C4 | F4:1.5 A4:1 r:1.5 | F4:.5 F4 E4 E4 D4 D4 C4:1 | r:2.5 C4:.5 C4 C4 |
        E4:1.5 G4:1 C4:.5 C4 C4 | E4:1.5 G4:1 r:1.5 | C5:.5 D5 C5 Bb4 A4 G4 F4:1` },
      { inst: 'bass', notes: `r:1.5 | F2:2 C3 | F2 C3 | C3 C3 | C3 C3 | C3 G2 | C3 G2 | C3 F2` },
    ] },
  { id: 'gymnopedie', title: 'Gymnopédie No. 1', by: 'Erik Satie', tags: ['classical'],
    source: 'Erik Satie, Gymnopédie No. 1 (published 1888).',
    key: 'D', bar: 3, t: 8, parts: [
      { inst: 'flute', notes: `${rests(4, 3)} | r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3` },
      { inst: 'bass', notes: rep('G2:3 | D2:3', 4) },
      { inst: 'harp', notes: rep('r:1 B3+F#4:2 | r:1 C#4+F#4:2', 4) },
    ] },
  { id: 'clementine', title: 'Oh My Darling, Clementine', by: 'traditional', tags: ['folk', 'kids'],
    source: 'American folk song, published 1884.',
    key: 'C', bar: 3, t: 4, parts: [
      { inst: 'harp', notes: `C4:.75 C4:.25 C4:1 G3 | E4:.75 E4:.25 E4:1 C4 | C4:.75 E4:.25 G4:1 G4 | F4:.75 E4:.25 D4:2 |
        D4:.75 E4:.25 F4:1 F4 | E4:.75 D4:.25 E4:1 C4 | C4:.75 E4:.25 D4:1 G3 | B3:.75 D4:.25 C4:2` },
      { inst: 'bass', notes: `C3:3 | C3 | C3 | G2 | G2 | C3 | C3:1 G2:2 | G2:1 C3:2` },
    ] },
  { id: 'drunken-sailor', title: 'Drunken Sailor', by: 'sea shanty', tags: ['folk'],
    source: 'Traditional sea shanty.',
    key: 'Dm', bar: 2, t: 4, parts: [
      { inst: 'harp', notes: `A4:.5 A4:.25 A4 A4:.5 A4:.25 A4 | A4:.5 D4 F4 A4 | G4:.5 G4:.25 G4 G4:.5 G4:.25 G4 | G4:.5 C4 E4 G4 |
        A4:.5 A4:.25 A4 A4:.5 A4:.25 A4 | A4:.5 B4 C5 D5 | C5 A4 G4 E4 | D4:1 D4 |
        A4:1 A4 | A4:.5 D4 F4 A4 | G4:1 G4 | G4:.5 C4 E4 G4 | A4:1 A4 | A4:.5 B4 C5 D5 | C5 A4 G4 E4 | D4:1 D4` },
      { inst: 'bass', notes: rep('D3:1 A2 | D3 A2 | C3 G2 | C3 G2 | D3 A2 | D3 A2 | C3 A2 | D3:2', 2) },
    ] },
  { id: 'entertainer', title: 'The Entertainer', by: 'Scott Joplin', tags: ['classical'],
    source: 'Scott Joplin (died 1917), The Entertainer (1902). The opening hook, twice.',
    key: 'C', bar: 8, pickup: 2, t: 2, parts: [
      { inst: 'flute', notes: `D5:1 D#5! | E5:1 C6:2 E5:1 C6:2 E5:1 C6:1 | r:4 C6:1 D6 D#6! E6 | C6:1 D6 E6:2 B5:1 D6:2 C6:1 | r:6 D5:1 D#5! |
        E5:1 C6:2 E5:1 C6:2 E5:1 C6:1 | r:4 C6:1 D6 D#6! E6 | C6:1 D6 E6:2 B5:1 D6:2 C6:1 | r:6` },
      { inst: 'bass', notes: `r:2 | C2:4 G2 | C2 G2 | C2 G2 | C2 r:4 | C2:4 G2 | C2 G2 | C2 G2 | C2:6` },
      { inst: 'harp', notes: `r:2 | r:2 E4+G4:2 r:2 E4+G4 | r:2 E4+G4 r:2 E4+G4 | r:2 E4+G4 r:2 F4+B3 | r:2 E4+G4 r:4 |
        r:2 E4+G4:2 r:2 E4+G4 | r:2 E4+G4 r:2 E4+G4 | r:2 E4+G4 r:2 F4+B3 | r:2 E4+G4:2 r:2` },
    ] },
  { id: 'camptown-races', title: 'Camptown Races', by: 'Stephen Foster', tags: ['folk'],
    source: 'Stephen Foster (died 1864), "Gwine to Run All Night" (1850).',
    key: 'C', bar: 2, t: 4, parts: [
      { inst: 'banjo', notes: rep('G4:.5 G4 E4 G4 | A4 G4 E4:1 | E4:.5 D4:1.5 | E4:.5 D4:1.5 | G4:.5 G4 E4 G4 | A4 G4 E4:1 | D4:1 E4:.5 D4 | C4:2', 2) },
      { inst: 'bass', notes: rep('C3:1 G2 | C3 G2 | G2 D3 | G2 D3 | C3 G2 | C3 G2 | G2 D3 | C3:2', 2) },
    ] },
  { id: 'yankee-doodle', title: 'Yankee Doodle', by: 'traditional', tags: ['folk', 'kids'],
    source: 'Traditional American tune (1770s).',
    key: 'C', bar: 4, t: 4, parts: [
      { inst: 'harp', notes: rep('C4:.5 C4 D4 E4 C4 E4 D4 G3 | C4 C4 D4 E4 C4:1 B3 | C4:.5 C4 D4 E4 F4 E4 D4 C4 | B3 G3 A3 B3 C4:1 C4', 2) },
      { inst: 'bass', notes: rep('C3:1 C3 C3 G2 | C3 C3 C3 G2 | C3 C3 C3 C3 | G2 G2 C3 C3', 2) },
    ] },
  { id: 'hot-cross-buns', title: 'Hot Cross Buns', by: 'traditional', tags: ['kids'],
    source: 'Traditional English street cry and nursery rhyme (printed 1798).',
    key: 'C', bar: 4, t: 4, parts: [
      { inst: 'harp', notes: rep('E4:1 D4 C4:2 | E4:1 D4 C4:2 | C4:.5 C4 C4 C4 D4 D4 D4 D4 | E4:1 D4 C4:2', 2) },
      { inst: 'bass', notes: rep('C3:2 C3 | C3 C3 | C3 G2 | C3 C3', 2) },
    ] },
  { id: 'mozart-40', title: 'Symphony No. 40', by: 'Mozart', tags: ['classical'],
    source: 'Wolfgang Amadeus Mozart (died 1791), Symphony No. 40 (1788). The opening theme.',
    key: 'Gm', bar: 4, pickup: 1, t: 4, parts: [
      { inst: 'flute', notes: M40 },
      { inst: 'bass', notes: M40_BASS },
    ] },
  { id: 'prelude-c', title: 'Prelude in C', by: 'J. S. Bach', tags: ['classical'],
    source: 'Johann Sebastian Bach (died 1750), Prelude in C major, The Well-Tempered Clavier Book 1 (1722). Played a minor third lower so it fits the note blocks.',
    key: 'C', bar: 16, t: 2, transpose: -3, parts: [
      { inst: 'guitar', notes: `${PRE.map(([a, b]) => rep(`${a}:1 ${b}:7`, 2).replace(' | ', ' ')).join(' | ')} | C3+G3:16` },
      { inst: 'harp', notes: `${PRE.map(([, , c]) => rep(`r:2 ${c.replace(/^(\S+)/, '$1:1')}`, 2).replace(' | ', ' ')).join(' | ')} | E4:16` },
    ] },
  { id: 'farmer-dell', title: 'The Farmer in the Dell', by: 'traditional', tags: ['kids', 'folk'],
    source: 'Traditional singing game, printed 1883.',
    key: 'C', bar: 6, pickup: 1, t: 3, parts: [
      { inst: 'harp', notes: `G3:1 | C4:2 C4:1 C4:2 C4:1 | C4:3 r:2 D4:1 | E4:2 E4:1 E4:2 E4:1 | E4:3 r:3 | G4:3 G4:2 A4:1 | G4:2 E4:1 C4:2 D4:1 | E4:2 E4:1 D4:2 D4:1 | C4:5` },
      { inst: 'bass', notes: `r:1 | C3:3 G2 | C3 G2 | C3 G2 | C3 G2 | C3 G2 | C3 G2 | G2 G2 | C3:5` },
    ] },
];

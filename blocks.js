// The blocks a note-block machine uses: game ids and placed states per edition, and a display colour.
// Values copied from Blockshot's generated palette.js (colours are averages computed from each texture; no game
// files are shipped). sand and glass are not full-cube palette blocks there: their rows are written here.
export const BLOCKS = [
  ['smooth_stone', [160, 160, 160]], ['note_block', [98, 63, 44], 'noteblock'], ['dirt', [138, 99, 70]], ['oak_planks', [165, 134, 81]],
  ['pumpkin', [199, 119, 28]], ['white_wool', [234, 237, 237]], ['clay', [161, 167, 180]], ['gold_block', [247, 211, 69]],
  ['packed_ice', [143, 180, 251]], ['bone_block', [229, 226, 208], null, { axis: 'y' }, { pillar_axis: 'y' }], ['iron_block', [221, 221, 221]],
  ['emerald_block', [57, 206, 99]], ['hay_block', [168, 141, 39], null, { axis: 'y' }, { pillar_axis: 'y' }], ['glowstone', [184, 151, 111]],
  ['soul_sand', [84, 64, 53]], ['stone', [126, 126, 126]], ['sand', [219, 207, 163]], ['glass', [200, 225, 230]],
].map(([id, rgb, bedrock = null, java = {}, bed = {}]) => ({ id, rgb, bedrock: bedrock ?? id, states: { java, bedrock: bed } }));

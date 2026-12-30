import ancient from './ancient.js';
import new7 from './new7.js';
import historic from './historic.js';
import modern from './modern.js';
export const MODELS = {...ancient, ...new7, ...historic, ...modern};
/* how to frame each one: [radius to fit, height of interest, ground colour, camera angle] */
export const FRAME = {
  giza: [180, 95, 'sand', .72], gardens: [62, 24, 'sand', .6], zeus: [40, 17, 'sand', .55], artemis: [78, 26, 'sand', .7], mausoleum: [29, 44, 'sand', .6], colossus: [30, 38, 'stone', .35], pharos: [66, 112, 'none', .7],
  greatwall: [120, 40, 'grass', .45], petra: [30, 40, 'sand', .25], colosseum: [115, 46, 'stone', .9], chichen: [48, 30, 'grass', .65], machu: [125, 34, 'grass', .45], redeemer: [130, 185, 'grass', .25], taj: [95, 72, 'grass', .55],
  gobekli: [32, 5, 'sand', .5], stonehenge: [32, 7, 'grass', .5], parthenon: [46, 18, 'sand', .65], moai: [34, 11, 'grass', .25], pantheon: [50, 40, 'stone', .35], hagia: [70, 78, 'stone', .65], borobudur: [86, 36, 'grass', .7], angkor: [150, 62, 'grass', .55], forbidden: [170, 34, 'stone', .5], potala: [135, 112, 'grass', .2], abusimbel: [34, 34, 'sand', .2], pisa: [42, 56, 'grass', .55],
  liberty: [60, 94, 'none', .4], eiffel: [150, 330, 'grass', .7], goldengate: [700, 210, 'none', .2], empire: [130, 440, 'stone', .65], hoover: [250, 260, 'stone', .45], sydney: [105, 55, 'none', .9], cntower: [150, 550, 'stone', .6], petronas: [120, 450, 'stone', .35], millau: [720, 250, 'grass', .25], burj: [190, 828, 'sand', .5],
};

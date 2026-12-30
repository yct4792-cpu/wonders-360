import {WONDERS} from '../../data/wonders.js';
/* shorthand used by every place: stop(x, z, [look], title, text, evidence, floorHint) */
export const stop = (x, z, look, t, d, ev = 0, y) => ({p: [x, z, y], look, t, d, ev});
export const carry = (name, job, wear, label, item, from, to, done, n = 3, prop) => ({name, job, wear, prop, task: {type: 'carry', label, item, from, to, done, n}});
export const work = (name, job, wear, label, spots, verb, anim, done, sound = 'knock', prop) => ({name, job, wear, prop, task: {type: 'use', label, spots, verb, anim, done, sound}});
export const seek = (name, job, wear, label, spots, done, prop) => ({name, job, wear, prop, task: {type: 'visit', label, spots, done}});
export const meet = (name, job, wear, label, n, done, prop) => ({name, job, wear, prop, task: {type: 'talk', label, n, done}});
/* a person built once from a random maker, for roles and guides */
export const one = (maker, over = {}) => { let i = .2; const r = () => (i = (i * 7.31 + .137) % 1); return {...maker(r), ...over}; };
export function site(id, o) {
  const w = WONDERS.find(x => x.id === id);
  return {model: id, title: w ? w.name : o.title, when: w ? w.when : o.when, weather: ['clear', 'cloudy', 'rain', 'fog'], ...o};
}

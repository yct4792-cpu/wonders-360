/* Walk round the pyramid while it is being built: the lab's ramps and the sledge teams, at your feet. */
import * as THREE from 'three';
import * as C from './costumes.js';
import {stop, carry, seek, one, site} from './util.js';
import {Lab, METHODS, KNOWN, HEIGHT} from '../lab.js';
import {Builder} from '../kit.js';
import {store, P} from '../util.js';

/* a sledge at true size; the haulers are real people, added separately */
function sledge() {
  const g = new THREE.Group(), B = new Builder();
  for (const x of [-.75, .75]) B.box('wood', '#7d5a36', .24, .22, 2.8, x, 0, 0);
  B.box('wood', '#8a6238', 1.9, .12, 2.2, 0, .22, 0); B.box('ashlar', '#efd9a8', 1.5, 1.1, 1.6, 0, .34, 0);
  for (const x of [-.7, .7]) B.beam('wood', '#c9a86a', [x, .3, 1.4], [x * .8, .9, 6.2], .035);
  B.jar('#b5653a', .2, 1.44, .1, .45);
  B.finish(g); return g;
}

const RAMPS = METHODS.filter(m => m.id !== 'aliens'), STEPS = [.2, .45, .7, 1];

function setup(ctx) {
  const {group, walk} = ctx, updates = [];
  const viewer = {stage: () => group, updates, renderer: {shadowMap: {}}, reset() {}, fit() {}, target: new THREE.Vector3()};
  const lab = new Lab(viewer);
  lab.makeTeam = sledge;
  lab.method = store.get('method', 'straight'); if (!RAMPS.some(m => m.id === lab.method)) lab.method = 'straight';
  lab.p = store.get('p', .45);
  const ghost = () => lab.teams.forEach(t => t.g.traverse(o => { o.userData.ghost = true; }));
  lab.open(); ghost();
  /* four haulers lean on the ropes in front of each nearby sledge */
  const gangs = [], v = new THREE.Vector3(), r = (() => { let i = .3; return () => (i = (i * 9.73 + .211) % 1); })();
  const gang = k => gangs[k] ||= Array.from({length: 4}, (_, i) => { const p = walk.person(C.egyWorker(r), 300 + k * 4 + i); p.pose = 'haul'; walk.scene.add(p.root); return p; });
  group.userData.update = (t, dt) => {
    for (const u of updates) u(t);
    let used = 0;
    for (let i = 0; i < lab.teams.length; i++) {
      const team = lab.teams[i]; team.g.scale.setScalar(1);
      const yaw = Math.atan2(Math.sin(team.g.rotation.y) * Math.cos(team.g.rotation.x), Math.cos(team.g.rotation.y) * Math.cos(team.g.rotation.x));
      const fwd = v.set(0, 0, 1).applyQuaternion(team.g.quaternion), dist = team.g.position.distanceTo(walk.pos);
      if (used >= 5 || dist > 90) continue;
      const list = gang(used++);
      list.forEach((p, j) => {
        const side = j % 2 ? .62 : -.62, ahead = 3.6 + (j >> 1) * 1.7, flat = Math.hypot(fwd.x, fwd.z) || 1, sx = fwd.z / flat, sz = -fwd.x / flat;
        p.root.visible = true; p.dist = dist;
        p.root.position.set(team.g.position.x + fwd.x * ahead + sx * side, team.g.position.y + fwd.y * ahead, team.g.position.z + fwd.z * ahead + sz * side);
        p.root.rotation.y = Math.atan2(fwd.x, fwd.z); p.speed = .8; p.update(dt || .016);
      });
    }
    for (let k = used; k < gangs.length; k++) gangs[k].forEach(p => { p.root.visible = false; });
  };
  const changed = () => { ghost(); walk.resolid(); };
  walk.labNext = () => { const i = RAMPS.findIndex(m => m.id === lab.method); lab.set(RAMPS[(i + 1) % RAMPS.length].id); store.set('method', lab.method); changed(); const m = RAMPS.find(x => x.id === lab.method); walk.toast(`${P(m.name)}：${P(m.how)}`, 11); };
  walk.labHeight = () => { const i = STEPS.findIndex(s => s > lab.p + .02); lab.set(null, i < 0 ? STEPS[0] : STEPS[i]); store.set('p', lab.p); changed(); walk.toast(`${P(['现在盖到约', 'Built to about'])} ${Math.round(lab.p * HEIGHT)} m`, 5); };
}

export default site('lab', {
  model: null, title: ['金字塔建造现场', 'Pyramid building site'], when: ['约公元前 2560 年 · 设想', 'c. 2560 BC · a reconstruction of ideas'],
  hour: 8.4, weather: ['clear', 'cloudy', 'sand'], surface: 'sand', deck: 'stone', ground: {none: true, y: -.5}, spawn: [172, 150, .86], pitch: .12, limit: 300, env: {birds: true, wind: .2}, shadow: 60, run: 11, fog: .0007,
  build: setup,
  sounds: [['crowd', 130, 1, 60], ['water', 0, 0, 280]],
  things: [{p: [164, 138], r: 3.2, label: ['换一种坡道设想', 'Try the next ramp idea'], do: w => w.labNext()}, {p: [178, 138], r: 3.2, label: ['盖高一些', 'Build higher'], do: w => w.labHeight()}],
  plants: [{k: 'palm', n: 90, area: [-40, 245, 170, 14]}, {k: 'reeds', n: 160, area: [0, 264, 220, 4]}, {k: 'scrub', n: 120, c: [0, 0], r0: 180, r1: 300}],
  floor: [['rock', 300, 110, [.08, .5]]],
  hello: ['今天要运好多石头！', 'Lots of stone to move today!'],
  chat: [['沙子洒点水，滑橇好拉多了。', 'Wet the sand a little and the sledge pulls far easier.'], ['采石场就在工地旁边。', 'The quarry is right beside the site.'], ['好石灰石是从河对岸坐船来的。', 'The fine limestone comes by boat from across the river.'], ['干活有面包和啤酒，不是奴隶。', 'We are fed with bread and beer. We are not slaves.']],
  guide: {who: one(C.egyOfficial, {hat: 'nemes'}), name: ['工程监督（虚构）', 'The overseer (imagined)']},
  people: [{who: C.egyWorker, n: 6, at: [182, 60, 22]}, {who: C.egyWorker, n: 4, pts: [[186, 20], [192, 34], [180, 48], [196, 8]], act: 'hammer', prop: 'hammer'}, {who: C.egyWorker, n: 4, path: [[182, 70], [140, 120], [70, 180], [20, 200]], pose: 'carry', prop: 'jar'}, {who: C.egyFolk, n: 5, at: [160, 140, 12]}, {who: C.egyScribe, n: 2, pts: [[152, 132], [157, 128]], act: 'sitfloor'}],
  animals: [{k: 'ox', n: 3, at: [120, 170, 12]}, {k: 'donkey', n: 4, at: [60, 220, 16]}, {k: 'dog', n: 2, at: [170, 130, 8]}],
  birds: [{n: 16, at: [0, 300], r: 100, h: 24, color: '#f4f4f0'}],
  stops: [
    stop(171, 146, [0, 60, 0], ['建造现场', 'The building site'], ['走到两个木牌处，可以换坡道设想、调高度。', 'Walk to the two posts to change the ramp idea or the height.'], 2),
    stop(182, 46, [220, 6, 20], KNOWN[0][0], KNOWN[0][1], 0),
    stop(40, 250, [10, 2, 300], KNOWN[5][0], KNOWN[5][1], 0),
    stop(128, 128, [0, 40, 0], KNOWN[3][0], KNOWN[3][1], 0),
    stop(-150, 100, [-200, 6, -10], KNOWN[2][0], KNOWN[2][1], 0),
  ],
  roles: [
    carry(['运水人', 'Water carrier'], ['把水从河边送到拉石头的队伍。', 'Take water from the river to the hauling teams.'], one(C.egyWorker), ['送到', 'Delivered'], 'jar', [44, 248], [132, 126], ['沙子湿了，好拉多了！', 'The sand is wet and the sledge slides!']),
    seek(['监工书吏', 'Scribe'], ['清点四处工地。', 'Check four parts of the site.'], one(C.egyScribe), ['清点', 'Counted'], [[182, 46], [40, 250], [128, 128], [164, 138]], ['账目清楚了！', 'The tally is done!'], 'staff'),
  ],
  real: ['采石场、运石日志、工人村、滑橇与湿沙是有证据的；每一种坡道都只是设想，人物和场地布置是想象。', 'Quarries, the logbook, the workers’ town, sledges and wet sand have evidence. Every ramp shown is an idea, and people and layout are imagined.'],
});

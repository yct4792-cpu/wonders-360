import * as C from './costumes.js';
import {stop, carry, work, seek, meet, one, site} from './util.js';
import {wallLine, wallTop, wallGround} from '../models/new7.js';
import {flight} from '../models/util.js';
const TAU = Math.PI * 2;

const onWall = (x, side = 0) => [x, wallLine(x) + side, wallTop(x)];
const wallPath = (a, b, side = 0) => { const p = []; for (let x = a; a < b ? x <= b : x >= b; x += a < b ? 6 : -6) p.push([x, wallLine(x) + side]); return p.concat(p.slice(1, -1).reverse()); };

export default {
  greatwall: site('greatwall', {
    when: ['明代（约 1500 年代）· 复原', 'Ming dynasty, 1500s · reconstruction'], hour: 7.5, weather: ['clear', 'cloudy', 'snow', 'fog'], surface: 'grass', deck: 'stone',
    ground: {none: false, mat: 'grass', color: '#788e4a', y: -2.6, size: 3200}, spawn: [20, wallLine(20), Math.PI / 2 + .1, wallTop(20)], limit: 232, fog: .0016, run: 9, shadow: 50,
    env: {birds: true, wind: .24},
    floor: [], plants: [{k: 'pine', n: 260, c: [0, 0], r0: 260, r1: 420}],
    build({B, r, group}) {
      for (let i = 0; i < 260; i++) { const x = r.range(-200, 200), z = wallLine(x) + r.range(9, 46) * (r() < .5 ? -1 : 1); const y = wallGround(x) * Math.exp(-Math.pow((z - wallLine(x)) / 55, 2)) - .6; B.cyl('wood', '#5f4630', .14, .22, 2.4, x, y, z, 6); for (let k = 0; k < 4; k++) B.cone('soft', r.pick(['#2f5a34', '#386a3a', '#4a6a30']), 2 - k * .4, 2.2, x, y + 1.6 + k * 1.2, z, 9); }
      for (const x of [-66, 0, 66, 132]) { const y = wallTop(x), z = wallLine(x); B.beam('wood', '#6a4a2a', [x + 4, y + 6.1, z], [x + 4, y + 12, z], .09); B.awning('#c23b2e', [x + 4, y + 11.8, z], [x + 7.4, y + 11.4, z + .4], [x + 7.2, y + 9.4, z + .4], [x + 4, y + 9.6, z], .2); B.cyl('brick', '#8a7a62', .9, 1.1, .9, x - 3, y + 6.1, z, 12); B.cone('paint', '#ff8a20', .5, 1.2, x - 3, y + 7, z, 8); }
    },
    lamps: [-132, -66, 0, 66, 132].map(x => [x + 3, wallLine(x + 3) - 2, wallTop(x + 3)]),
    things: [-66, 66].map(x => ({p: [x, wallLine(x), wallTop(x)], label: ['敲响警鼓', 'Sound the drum'], sound: 'gong', say: ['鼓声传向下一座敌台。', 'The drum carries to the next tower.']})),
    hello: ['军爷辛苦！', 'Well met!'],
    chat: [['白天举烟，夜里点火，一座传一座。', 'Smoke by day, fire by night, passed tower to tower.'], ['这些砖是在山下窑里烧好，一块块背上来的。', 'The bricks were fired below and carried up one by one.'], ['冬天守台，风像刀子一样。', 'In winter the wind up here cuts like a knife.'], ['灰浆里掺了糯米浆，特别结实。', 'Sticky rice went into the mortar. It holds hard.']],
    guide: {who: one(C.ming, {female: false, wear: 'robe', top: '#2f4a6a', hat: 'cap'}), name: ['把总老赵（虚构）', 'Captain Zhao (imagined)']},
    people: [{who: C.mingSoldier, n: 3, path: wallPath(-30, 40, 1.4), prop: 'spear', y: 40}, {who: C.mingSoldier, n: 2, pts: [[-8, wallLine(-8) - 1.8], [60, wallLine(60) + 1.8]], act: 'idle', prop: 'spear', y: wallTop(0)}, {who: C.mingSoldier, n: 3, path: wallPath(70, 125, -1.2), prop: 'spear', y: 60}, {who: C.ming, n: 4, path: wallPath(8, 36, -1), pose: 'carry', prop: 'basket', y: wallTop(20)}, {who: C.ming, n: 2, pts: [[34, wallLine(34) + 1.8], [-24, wallLine(-24) - 1.8]], act: 'hammer', prop: 'hammer', y: wallTop(30)}],
    animals: [{k: 'donkey', n: 3, at: [8, wallLine(8) + 24, 8]}, {k: 'horse', n: 2, at: [-20, wallLine(-20) + 26, 8]}, {k: 'goat', n: 6, at: [40, wallLine(40) - 28, 12]}],
    birds: [{n: 10, at: [0, 0], r: 90, h: 75, color: '#3a3028', s: 1.6}, {n: 16, at: [60, 30], r: 40, h: 52}],
    stops: [
      stop(...onWall(14).slice(0, 2), [66, wallTop(66) + 4, wallLine(66)], ['长城城墙', 'On the wall'], ['你脚下是明代砖石长城的样子：墙顶可以走马，外侧垛口用来瞭望和射击。', 'This is the Ming brick wall: a walkway wide enough for horses, crenels on the outer side for watching and shooting.'], 0, wallTop(14)),
      stop(...onWall(12).slice(0, 2), [0, wallTop(0) + 4, wallLine(0)], ['敌台', 'The watchtower'], ['敌台可驻兵、储物。穿过拱门进去看看。', 'Towers housed soldiers and stores. Walk through the arch.'], 0, wallTop(12)),
      stop(...onWall(66 - 9).slice(0, 2), [132, wallTop(132) + 6, wallLine(132)], ['烽火传信', 'Signals'], ['烽燧用烟和火传递军情。长城在不同朝代多次修建，并不是一条连续的墙。', 'Smoke and fire carried warnings. The Wall was built many times by many dynasties and is not one unbroken line.'], 0, wallTop(57)),
      stop(...onWall(-58).slice(0, 2), [-132, wallTop(-132), wallLine(-132)], ['从月球能看见吗？', 'Visible from the Moon?'], ['不能。它很长，但很窄，从月球上肉眼看不见。', 'No. It is very long but very narrow, and cannot be seen by eye from the Moon.'], 0, wallTop(-58)),
    ],
    roles: [
      carry(['运砖民夫', 'Brick carrier'], ['把砖运到修补的地方。', 'Carry bricks to the repair.'], one(C.ming, {female: false, wear: 'tunic', top: '#7a5a3a'}), ['运到', 'Bricks delivered'], 'block', [8, wallLine(8), wallTop(8)], [34, wallLine(34), wallTop(34)], ['这一段修好了！', 'This stretch is mended!'], 3),
      seek(['巡城士兵', 'Sentry'], ['沿城墙巡查四个点。', 'Patrol four points along the wall.'], one(C.mingSoldier), ['巡查', 'Checked'], [onWall(36), onWall(64), onWall(2), onWall(-30)], ['一切平安！', 'All is well!'], 'spear'),
    ],
    real: ['明长城的砖石结构、敌台和烽燧是真的；这里的山形、走向和人物是示意和想象的。', 'The Ming brickwork, towers and beacons are real. This ridge, the route and the people are illustrative.'],
  }),
  petra: site('petra', {
    when: ['约公元 40 年 · 复原', 'c. AD 40 · reconstruction'], hour: 9.5, weather: ['clear', 'cloudy', 'sand', 'rain'], surface: 'sand', deck: 'stone',
    ground: {mat: 'sand', color: '#d09a6e', y: -.2}, spawn: [-2.7, 92, -.24], limit: 130, env: {birds: true, wind: .12}, shadow: 55,
    plants: [{k: 'scrub', n: 60, c: [0, 14], r0: 8, r1: 30}], floor: [['rock', 200, 60, [.06, .4]]],
    build({B, r}) {
      for (let z = -40; z < 140; z += 12) for (const s of [-1, 1]) for (let y = 0; y < 3; y++) B.ball('sandstone', r.pick(['#b8704c', '#a9603f', '#c27a52', '#9c5236']), r.range(12, 17), s * (z < 30 ? 56 : 30) + r.range(-3, 3) + (z > 30 ? Math.sin((z - 32) / 17) * 7 : 0), 4 + y * 15, z + r.range(-3, 3), 1, 1.1, 1, 2);
      for (const [x, z] of [[-15, 14], [16, 18]]) B.stall(x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, r.pick(['#8a2f28', '#3a4a6a']), [{jar: '#c9783a'}, {bolt: ['#e4dac2', '#8a3a2a']}, {c: '#d9a53c'}]);
    },
    lamps: [[-6, 6], [6, 6], [-14, 18], [14, 20], [-3, -18], [3, -18], [2, 60], [-3, 40]], glow: [[0, -20, 0]],
    sounds: [['crowd', 0, 2, 14]],
    hello: ['愿你旅途平安！', 'Peace on your road!'],
    chat: [['我们的商队从南方带来乳香和没药。', 'Our caravan brings frankincense and myrrh from the south.'], ['纳巴泰人最会收集和储存雨水。', 'We Nabataeans know how to catch and keep every drop of rain.'], ['峡谷里下大雨要当心，水来得很快。', 'Beware rain in the Siq. The water comes fast.']],
    guide: {who: one(C.nabataean, {female: false, wear: 'robe', hat: 'turban', beard: '#1a100a'}), name: ['商队向导拉贝尔（虚构）', 'Rabel the caravan guide (imagined)']},
    people: [{who: C.nabataean, n: 9, at: [0, 12, 14]}, {who: C.nabataean, n: 2, pts: [[-13, 14], [14, 18]], act: 'idle'}, {who: C.nabataean, n: 3, path: [[0, 26], [2, 44], [5, 58], [2, 44], [-2, 26], [-6, 8]], speed: .8, prop: 'staff'}, {who: C.nabataean, n: 2, pts: [[-9, 3], [9, 4]], act: 'sitfloor'}],
    animals: [{k: 'camel', n: 6, at: [9, 14, 7]}, {k: 'donkey', n: 3, at: [-9, 20, 6]}, {k: 'goat', n: 4, at: [-18, 6, 6]}],
    birds: [{n: 8, at: [0, 0], r: 30, h: 58, color: '#2a2a30'}],
    stops: [
      stop(5, 74, [0, 14, 0], ['穿过峡谷', 'Down the Siq'], ['走在又窄又高的峡谷里，尽头忽然露出宝库。跟着裂缝往前走。', 'The narrow canyon hides everything until the Treasury appears at the end. Follow the slot.'], 0),
      stop(1, 24, [0, 22, -6], ['“宝库”立面', 'The Treasury front'], ['约 40 米高，整座从砂岩崖壁上凿出。它多半是王陵，并不是宝库。', 'About 40 m high, carved straight from the sandstone. It was probably a royal tomb, not a treasury.'], 1),
      stop(0, -8, [0, 6, -26], ['里面', 'Inside'], ['门内只是朴素的石室，和华丽的外表很不一样。', 'Behind the door are plain rock rooms, nothing like the front.'], 0, 1.6),
      stop(12, 12, [15, 2, 18], ['香料商路', 'The incense road'], ['佩特拉靠商路致富。商队和摊位是想象的。', 'Petra grew rich on trade. The caravan and stalls are imagined.'], 1),
    ],
    roles: [
      carry(['商队伙计', 'Caravan hand'], ['把香料从骆驼旁搬到摊位。', 'Carry spice sacks from the camels to the stall.'], one(C.nabataean, {female: false, wear: 'robe', hat: 'turban'}), ['搬到', 'Loads stowed'], 'basket', [10, 14], [-12, 14], ['货物清点完毕！', 'All the cargo is counted!']),
      work(['石匠', 'Rock carver'], ['在崖壁脚下修整三处雕刻。', 'Dress three carvings at the cliff foot.'], one(C.nabataean, {female: false, wear: 'tunic'}), ['雕凿', 'Carved'], [[-9, -2.4, 1.6], [9, -2.4, 1.6], [2.6, -1.4, 1.6]], ['凿一凿', 'Chisel'], 'hammer', ['花纹清晰了！', 'The carving stands out clean!'], 'knock', 'hammer'),
    ],
    real: ['宝库立面、峡谷入口和墓室是真实存在的；雕像细节为简化，商队和市集是想象的。', 'The façade, the canyon approach and the plain inner rooms are real. Sculpture detail is simplified; caravan and market are imagined.'],
  }),
  colosseum: site('colosseum', {
    when: ['约公元 80 年代 · 复原', 'AD 80s · reconstruction'], hour: 14, surface: 'stone', deck: 'stone',
    ground: {mat: 'ashlar', color: '#c4b8a4', y: -.05}, spawn: [128, 6, 1.6], limit: 230, run: 11, shadow: 60,
    env: {birds: true, city: true}, plants: [{k: 'cypress', n: 50, c: [0, 0], r0: 118, r1: 180}, {k: 'pine', n: 30, c: [0, 0], r0: 130, r1: 200}], floor: [['rock', 60, 100, [.05, .2]]],
    build({B, r, walk}) {
      for (let i = 0; i < 90; i++) { const a = r() * TAU, d = r.range(150, 280), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z) < 16 && x > 0) continue; const w = r.range(12, 22), h = r.range(7, 18); B.box('plaster', r.pick(['#d8a070', '#c98a5a', '#e8c89a', '#b87850']), w, h, w * .8, x, 0, z, a); B.hip('tile', '#b8583a', w, w * .8, 2.4, x, h, z, a, .6, .5); for (let k = -w / 2 + 2; k < w / 2; k += 3.4) for (let y = 3; y < h - 2; y += 3.4) B.box('plain', '#3a2418', 1.2, 1.7, .2, x + Math.cos(-a) * k + Math.sin(-a) * w * .41, y, z - Math.sin(-a) * k + Math.cos(-a) * w * .41, -a); }
      for (const [x, z] of [[108, -12], [112, 18], [120, -20]]) B.stall(x, z, -Math.PI / 2, r.pick(['#8a2f22', '#3a5a7a', '#c9a23f']), [{bread: '#c99a58'}, {jar: '#b5653a'}, {c: '#c8502a'}]);
    },
    crowd: [[0, 0, 46, 31, 26, 4]],
    things: [{p: [42, 0, 0], label: ['上看台', 'Go up to the seats'], to: [-60, 0, 20], yaw: -1.57, pitch: -.3, say: ['前排大理石座位留给元老。', 'The front marble seats were kept for senators.']}, {p: [-60, 0, 20], r: 3, label: ['回到场地', 'Back to the arena'], to: [38, 0, 0]}],
    lamps: [[100, -8], [100, 8], [46, -5], [46, 5], [-46, 0], [0, 26], [0, -26]],
    sounds: [['crowd', 0, 12, -45], ['crowd', 0, 12, 45], ['crowd', 112, 2, 0]],
    hello: ['Salve！你好！', 'Salve!'],
    chat: [['今天有角斗，听说来了个名手。', 'Games today, and a famous fighter, they say.'], ['座位按身份分，越有地位越靠前。', 'Your seat depends on your rank. The great sit low.'], ['头顶的大帆布能给观众遮阳。', 'The great awning shades the crowd.'], ['场地下面的通道和升降机是后来才完备的。', 'The tunnels and lifts under the floor came a little later.']],
    guide: {who: one(C.roman, {female: false, wear: 'robe', top: '#f4f0e6', drape: '#f4f0e6'}), name: ['市民卢修斯（虚构）', 'Lucius, a citizen (imagined)']},
    people: [{who: C.roman, n: 10, at: [112, 2, 18]}, {who: C.legionary, n: 4, pts: [[98, -6], [98, 6], [47, -4.5], [47, 4.5]], act: 'idle', prop: 'spear'}, {who: C.gladiator, n: 4, pts: [[-8, -4], [-5.8, -4.6], [6, 5], [8.4, 5.4]], act: 'hammer', prop: 'staff', say: [['看好了！', 'Watch this!'], ['观众一喊，手心都是汗。', 'When they roar, my palms sweat.']]}, {who: C.roman, n: 2, pts: [[0, 0], [-16, 8]], act: 'wave'}, {who: C.child(C.roman), n: 2, at: [116, -10, 8]}],
    animals: [{k: 'donkey', n: 2, at: [118, 30, 8]}, {k: 'dog', n: 2, at: [110, -26, 8]}],
    stops: [
      stop(112, 3, [86, 26, 0], ['斗兽场外墙', 'The outer wall'], ['四层高约 48 米，80 个拱门编号入场。今天北侧外墙完整，南侧大多已毁；这里复原了完整的一圈。', 'Four storeys, about 48 m, with 80 numbered arches. Today only part of the outer ring stands; here it is shown whole.'], 0),
      stop(56, 0, [0, 8, 0], ['入场通道', 'The way in'], ['沿长轴的大门通向场地。走进去。', 'A great gate on the long axis leads to the arena. Walk in.'], 0),
      stop(12, 0, [-40, 16, -20], ['竞技场', 'The arena'], ['约 83×48 米的椭圆场地，能坐约 5 万人。', 'An oval about 83 by 48 m, with room for about 50,000.'], 0),
      stop(-30, 8, [-60, 20, 30], ['看台', 'The stands'], ['走到场边按“上看台”可以坐到观众中间。', 'By the arena wall you can go up into the crowd.'], 1),
    ],
    roles: [
      work(['角斗学徒', 'Trainee fighter'], ['对着三个训练桩练习。', 'Practise at three posts.'], one(C.gladiator), ['练习', 'Drills done'], [[10, -12], [-14, -10], [-2, 14]], ['挥击', 'Strike'], 'hammer', ['观众为你欢呼！', 'The crowd cheers you!'], 'knock', 'staff'),
      carry(['卖水人', 'Water seller'], ['把水罐从集市送到场边。', 'Carry water from the market to the arena.'], one(C.roman, {female: false, wear: 'tunic'}), ['送到', 'Delivered'], 'jar', [108, -10], [46, 0], ['解渴了！', 'Thirst quenched!']),
    ],
    real: ['建筑尺寸、层数和座位分级是真的；完整外圈、遮阳篷样式、角斗场面和人物是复原与想象。场面只做格斗练习，不表现流血。', 'Size, storeys and ranked seating are real. The whole outer ring, the awning, the scene and people are reconstruction. Fighters only spar; no bloodshed is shown.'],
  }),
  chichen: site('chichen', {
    when: ['约公元 900–1100 年 · 复原', 'c. AD 900–1100 · reconstruction'], hour: 9, surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#9aa45c', y: -.05}, spawn: [10, 78, .14], limit: 160, env: {birds: true}, shadow: 50,
    plants: [{k: 'jungle', n: 420, c: [0, 0], r0: 108, r1: 190}, {k: 'bush', n: 200, c: [0, 0], r0: 96, r1: 130}, {k: 'palm', n: 30, c: [0, 0], r0: 90, r1: 130}, {k: 'grass', n: 600, c: [0, 0], r0: 36, r1: 90}],
    build({B, r}) {
      for (const [x, z] of [[58, 40], [68, 20], [56, 56]]) { B.box('plaster', '#d8cfb4', 7, 2.4, 5, x, 0, z); B.hip('thatch', '#a88a4a', 7, 5, 3, x, 2.4, z, 0, 1, .4); B.box('plain', '#2a1a10', 1.2, 1.9, .2, x, 0, z + 2.55); }
      for (const [x, z] of [[36, 46], [44, 34]]) B.stall(x, z, -Math.PI / 2, r.pick(['#a8432b', '#2f6a8a']), [{c: '#c8502a'}, {jar: '#c9783a'}, {c: '#d9a53c'}]);
      B.box('ashlar', '#d5cab0', 9, 1.4, 9, -34, 0, 46); flight(B, 'ashlar', '#d5cab0', [-34, 0, 54], [-34, 1.4, 50.5], 4, .28);
    },
    sounds: [['crowd', 40, 1, 40], ['fire', -34, 2, 46]],
    lamps: [[-7, 37], [7, 37], [-34, 46, 1.4], [40, 40], [0, 7, 24], [-92, 20]],
    things: [{p: [0, 39], label: ['拍手听回声', 'Clap for the echo'], sound: 'knock', say: ['在台阶前拍手，回声听起来像鸟叫。是不是有意设计，仍有争论。', 'A clap before the stair comes back like a bird’s chirp. Whether that was designed is debated.']}],
    hello: ['愿玉米丰收！', 'May the maize grow!'],
    chat: [['春分秋分时，台阶边会出现蛇一样的光影。', 'At the equinoxes a serpent of light creeps down the stair.'], ['四面台阶加顶上一级，正好 365。', 'Four stairs of 91 and the top step make 365.'], ['球场上的石环，把球穿过去可不容易。', 'Getting the ball through that stone ring is no easy thing.'], ['可可豆在这里能当钱用。', 'Cacao beans pass as money here.']],
    guide: {who: one(C.maya, {female: true, wear: 'sarong', hair: '#160e0a'}), name: ['记历人伊西（虚构）', 'Ix the calendar keeper (imagined)']},
    people: [{who: C.maya, n: 11, at: [30, 44, 16]}, {who: C.mayaPriest, n: 1, pts: [[-34, 46]], act: 'wave', y: 1.4}, {who: C.maya, n: 3, pts: [[-37, 56], [-34, 57], [-31, 56]], act: 'pray', face: Math.PI}, {who: C.maya, n: 4, path: [[-84, 46], [-84, -4], [-98, -4], [-98, 46]]}, {who: C.maya, n: 2, pts: [[36, 46], [44, 34]], act: 'idle'}, {who: C.child(C.maya), n: 3, at: [56, 48, 8]}],
    animals: [{k: 'dog', n: 3, at: [50, 30, 12]}, {k: 'goat', n: 0, at: [0, 0, 1]}],
    birds: [{n: 14, at: [0, 0], r: 70, h: 36, color: '#1f7a4a'}],
    stops: [
      stop(6, 62, [0, 16, 0], ['羽蛇神金字塔', 'El Castillo'], ['9 层台基，四面台阶各 91 级，加上顶部平台正好 365。', 'Nine terraces and four stairs of 91 steps, which with the top platform make 365.'], 0),
      stop(3, 40, [6, 2, 36], ['蛇头', 'The serpent heads'], ['北面台阶底部有两个羽蛇头。春秋分时光影像蛇爬下来。可以直接走上台阶。', 'Two feathered serpent heads guard the north stair. At the equinoxes the shadow looks like a snake. You can climb the stair.'], 0),
      stop(3, 9, [0, 27, 0], ['塔顶神殿', 'The temple on top'], ['顶上的神殿是举行仪式的地方。现实中今天已不允许攀登。', 'Rites were held in the temple on top. Today climbing the real pyramid is not allowed.'], 0, 24),
      stop(-92, 46, [-92, 6, 20], ['大球场', 'The great ball court'], ['中美洲最大的球场之一，墙上有石环。', 'One of the largest ball courts in Mesoamerica, with stone rings on its walls.'], 0),
    ],
    roles: [
      carry(['献可可人', 'Cacao bearer'], ['把可可豆从市集送到祭台。', 'Carry cacao from the market to the platform.'], one(C.maya, {female: false, wear: 'loin'}), ['献上', 'Offered'], 'basket', [38, 42], [-34, 48, 1.4], ['祭礼准备好了！', 'The offering is ready!']),
      seek(['记历学徒', 'Calendar pupil'], ['走到金字塔四面台阶脚下观察影子。', 'Watch the shadow at the foot of all four stairs.'], one(C.maya, {female: true, wear: 'sarong'}), ['观察', 'Observed'], [[0, 39], [39, 0], [0, -39], [-39, 0]], ['你读懂了历法！', 'You have read the calendar!']),
    ],
    real: ['金字塔、台阶数、蛇头和球场是真实的；原先的彩色灰泥大多脱落，村舍、仪式和人物是想象的。', 'The pyramid, step counts, serpent heads and ball court are real. Its painted plaster is mostly gone; huts, rites and people are imagined.'],
  }),
  machu: site('machu', {
    when: ['约公元 1450 年 · 复原', 'c. 1450 · reconstruction'], hour: 7.8, weather: ['fog', 'clear', 'cloudy', 'rain'], surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#748a48', y: -.05, size: 2400}, spawn: [-12, -20, .1, 28.8], limit: 170, fog: .0009, run: 7, shadow: 50,
    env: {birds: true, wind: .18},
    plants: [{k: 'jungle', n: 260, c: [0, -50], r0: 140, r1: 240}, {k: 'grass', n: 700, c: [0, -50], r0: 0, r1: 60, y: 28.85}], floor: [['rock', 120, 130, [.1, .7]]],
    hills: {r: 430, n: 30, h: [130, 260], color: '#5f7458', green: '#4a6644', seed: 8},
    build({B, r}) {
      for (let i = 0; i < 9; i++) B.jar(r.pick(['#b5653a', '#8a4a2a']), -30 + r.range(-2, 2), 28.8, -30 - i * 2.2, r.range(1, 1.5));
      for (const x of [-24, -28]) B.stall(x, -22, 0, '#a8392f', [{c: '#d9a53c'}, {bread: '#c99a58'}, {c: '#7d3a5a'}], {y: 28.8});
      B.box('poly', '#bcb3a3', 4, .9, 8, -2, 28.8, -40);
    },
    sounds: [['water', 30, 29, -40], ['crowd', -22, 30, -28]],
    lamps: [[-20, -24, 28.8], [-8, -40, 28.8], [4, -66, 28.8], [30, -30, 28.8], [-14, -70, 28.8]],
    hello: ['Allillanchu！你好！', 'Allillanchu!'],
    chat: [['我们用不着灰浆，石头也咬得紧紧的。', 'We need no mortar. The stones grip each other.'], ['梯田能挡住水土，还能暖住根。', 'The terraces hold the soil and keep roots warm.'], ['结绳记数，比你想的能记得多。', 'The knotted cords remember more than you would think.'], ['这里可能是国王的行宫，不是“失落的城”。', 'This was likely a royal estate, not a lost city.']],
    guide: {who: one(C.inca, {female: false, wear: 'tunic', hat: 'chullo'}), name: ['结绳官图帕（虚构）', 'Tupa the cord keeper (imagined)']},
    people: [{who: C.inca, n: 8, at: [-14, -32, 10], y: 28.8}, {who: C.inca, n: 3, path: [[-14, -20], [-14, -60], [-6, -74], [-14, -60]], pose: 'carry', prop: 'jar', y: 28.8}, {who: C.inca, n: 5, pts: [[-30, 57], [-16, 57.2], [20, 49.6], [-40, 42], [34, 34.6]], act: 'sweep', prop: 'broom'}, {who: C.inca, n: 2, pts: [[-24, -24], [-28, -24]], act: 'idle', y: 28.8}, {who: C.child(C.inca), n: 3, at: [-10, -44, 6], y: 28.8}],
    animals: [{k: 'llama', n: 8, at: [-14, -56, 12], y: 28.8}, {k: 'llama', n: 3, at: [-60, 64, 10]}],
    birds: [{n: 4, at: [0, -80], r: 100, h: 110, color: '#22201c', s: 3}],
    stops: [
      stop(-12, -24, [-20, 110, -190], ['马丘比丘', 'Machu Picchu'], ['背后的尖峰是华纳比丘。城建在两山之间的山脊上，海拔约 2430 米。', 'The peak behind is Huayna Picchu. The town sits on a ridge between peaks, about 2,430 m up.'], 0, 28.8),
      stop(4, -62, [4, 32, -70], ['拴日石', 'The Intihuatana'], ['整块岩石雕成，可能与观测太阳有关，用法仍有讨论。', 'Carved from the living rock, probably linked to the sun. Its exact use is discussed.'], 2, 28.8),
      stop(30, -22, [36, 33, -30], ['太阳神殿', 'The Sun Temple'], ['弧形石墙是印加最精细的石工之一。', 'Its curved wall is some of the finest Inca stonework.'], 0, 28.8),
      stop(-5, 16, [-30, 6, 80], ['梯田', 'The terraces'], ['沿石阶一层层走下去。梯田用来种植和稳固山坡。', 'Take the stone stairs down. The terraces grew food and held the slope.'], 0, 17),
    ],
    roles: [
      carry(['种玉米的农人', 'Maize farmer'], ['把收成从梯田背回仓库。', 'Carry the harvest from a terrace to the store.'], one(C.inca, {female: false, wear: 'tunic'}), ['背回', 'Harvest stored'], 'basket', [-5, 44, 10], [-24, -26, 28.8], ['仓库装满了！', 'The store is full!']),
      meet(['信使', 'Chasqui runner'], ['把口信带给五个人。', 'Carry a message to five people.'], one(C.inca, {female: false, wear: 'tunic', hat: 'headcloth'}), ['传到', 'Message passed'], 5, ['消息传遍了！', 'Everyone has heard!'], 'staff'),
    ],
    real: ['梯田、石墙、太阳神殿和拴日石是真实的；房屋位置和大小做了简化，屋顶和人物是复原与想象。', 'Terraces, stonework, the Sun Temple and the carved stone are real. House layout is simplified; roofs and people are reconstruction.'],
  }),
  redeemer: site('redeemer', {
    when: ['今天', 'Today'], hour: 16.5, weather: ['clear', 'cloudy', 'fog', 'rain'], surface: 'stone', deck: 'stone', modern: true,
    ground: {mat: 'concrete', color: '#b8b4a4', y: -2, size: 3000}, spawn: [2, 17, 0, 116.3], pitch: .42, limit: 19.2, fog: .0009, fall: 100,
    env: {birds: true, wind: .26, city: false}, floor: [], water: [{x: 0, z: 900, w: 2400, d: 1000, y: -1.2, color: '#3a6f8a', sea: true}],
    hills: {r: 900, n: 34, h: [60, 220], color: '#5f7458', green: '#4a6644', seed: 21, gap: a => Math.sin(a) > .75},
    lamps: [[-14, 11, 116.3], [14, 11, 116.3], [-14, -11, 116.3], [14, -11, 116.3]], sounds: [['crowd', 0, 118, 12]],
    hello: ['Olá！你好！', 'Olá!'],
    chat: [['风好大，帽子要拿稳。', 'Hold on to your hat up here.'], ['那座圆圆的山就是面包山。', 'The rounded peak over there is Sugarloaf.'], ['晚上打灯的时候，全城都看得见。', 'Lit at night, the whole city can see it.'], ['我是坐小火车上来的。', 'I came up on the little train.']],
    guide: {who: one(C.modern, {female: true, wear: 'trousers', top: '#2f7a5a', bottom: '#2f3a54', hat: 'cap'}), name: ['导游安娜（虚构）', 'Ana the guide (imagined)']},
    people: [{who: C.modern, n: 10, at: [0, 11, 8], y: 116.3}, {who: C.modern, n: 5, pts: [[-12, 14], [12, 14.6], [17, 4], [-17, 3], [6, 17.6]], act: 'photo', prop: 'phone', face: Math.PI, y: 116.3}, {who: C.guard, n: 1, pts: [[-6, 6]], act: 'idle', y: 116.3}],
    birds: [{n: 7, at: [0, 0], r: 60, h: 140, color: '#22201c', s: 2}],
    stops: [
      stop(2, 16, [0, 140, 0], ['基督像', 'Christ the Redeemer'], ['像高约 30 米，加基座约 38 米，臂展约 28 米。1931 年落成。', 'The figure is about 30 m, 38 m with the base, and the arms span about 28 m. Opened in 1931.'], 0, 116.3),
      stop(0, 17.5, [300, 90, 560], ['面包山与海湾', 'Sugarloaf and the bay'], ['科科瓦多山高约 700 米。这里的山和城市做了压缩简化。', 'Corcovado is about 700 m high. The mountain and city here are compressed and simplified.'], 0, 116.3),
      stop(-16, -6, [0, 130, 0], ['背面', 'Around the back'], ['表面贴着许多小块皂石。基座里有一间小礼拜堂。', 'The surface is faced with small soapstone tiles. A small chapel sits in the base.'], 0, 116.3),
    ],
    roles: [
      work(['摄影师', 'Photographer'], ['在三个位置拍到好照片。', 'Get a good shot from three spots.'], one(C.modern, {female: false, wear: 'trousers', camera: true}), ['拍摄', 'Photos taken'], [[0, 17, 116.3], [-16, 8, 116.3], [16, -8, 116.3]], ['按快门', 'Shoot'], 'photo', ['三张都很棒！', 'Three great shots!'], 'knock', 'phone'),
      meet(['志愿讲解员', 'Volunteer'], ['和五位游客打招呼。', 'Greet five visitors.'], one(C.modern, {female: true, wear: 'shorts', top: '#c8502a'}), ['问候', 'Greeted'], 5, ['大家都很开心！', 'Everyone is smiling!']),
    ],
    real: ['雕像的高度、臂展和年份是真的；山体、城市和海湾是压缩的示意，游客是虚构的。', 'The statue’s size and date are real. The mountain, city and bay are a compressed sketch, and the visitors are invented.'],
  }),
  taj: site('taj', {
    when: ['约公元 1653 年 · 复原', 'c. 1653 · reconstruction'], hour: 7.2, weather: ['clear', 'fog', 'cloudy', 'rain'], surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#8a9a52', y: -.1}, spawn: [3, 214, .014], limit: 250, env: {birds: true}, shadow: 60, run: 10, glow: [[0, 10, 9], [0, -10, 9]],
    water: [{x: 0, z: -175, w: 900, d: 150, color: '#5a8a8a'}],
    plants: [{k: 'tree', n: 110, area: [0, 142, 60, 68], keep: (x, z) => Math.abs(x) > 16 && Math.abs(z - 144) > 9}, {k: 'flower', n: 300, area: [0, 142, 56, 66], keep: x => Math.abs(x) > 8}, {k: 'tree', n: 60, c: [0, 40], r0: 120, r1: 220}], floor: [],
    build({B}) { B.box('sandstone', '#b4604a', 280, 3, 2, 0, -.1, -96); },
    sounds: [['water', 0, 1, 104], ['water', 0, 2, 144]],
    lamps: [[-9, 214], [9, 214], [-9, 150], [9, 150], [-9, 80], [9, 80], [-30, 58, 2], [30, 58, 2]],
    hello: ['Namaste！你好！', 'Peace be with you!'],
    chat: [['这座陵墓是皇帝为他心爱的皇后修的。', 'The emperor built this for the wife he loved.'], ['清晨的大理石是粉红色的，中午发白。', 'At dawn the marble is pink, at noon white.'], ['花纹是用宝石一点点嵌进石头里的。', 'The flowers are stones set into the marble piece by piece.'], ['四座宣礼塔稍微向外倾，地震时不易砸到主殿。', 'The minarets lean out a little, so in a quake they fall away from the tomb.']],
    guide: {who: one(C.mughal, {female: false, wear: 'coat', hat: 'turban', top: '#f4efe2'}), name: ['园丁总管卡里姆（虚构）', 'Karim the head gardener (imagined)']},
    people: [{who: C.mughal, n: 9, path: [[7.4, 208], [7.4, 160], [12, 144], [7.4, 128], [7.4, 80], [-7.4, 80], [-7.4, 128], [-12, 144], [-7.4, 160], [-7.4, 208]]}, {who: C.mughal, n: 7, at: [0, 62, 9]}, {who: C.mughal, n: 3, pts: [[24, 120], [-26, 168], [30, 90]], act: 'sweep', prop: 'broom'}, {who: C.mughal, n: 4, at: [30, 36, 9], y: 9}, {who: C.child(C.mughal), n: 2, at: [-20, 110, 6]}],
    animals: [{k: 'elephant', n: 2, at: [40, 224, 10]}, {k: 'horse_w', n: 2, at: [-34, 224, 8]}, {k: 'cat', n: 2, at: [10, 66, 5]}],
    birds: [{n: 24, at: [0, 0], r: 60, h: 52, color: '#2a3a34'}, {n: 12, at: [0, 140], r: 30, h: 16, color: '#3a8a3a'}],
    stops: [
      stop(2, 212, [0, 30, 0], ['从大门看泰姬陵', 'From the great gate'], ['水渠把整座建筑倒映出来。整体高约 73 米。', 'The channel carries its reflection. The whole stands about 73 m.'], 0),
      stop(8, 144, [0, 40, 0], ['四分花园', 'The garden in four'], ['水渠把花园分成四块，象征天园。当年的植物和今天的草坪不同。', 'Water divides the garden in four, an image of paradise. Planting then differed from today’s lawns.'], 0),
      stop(3, 56, [0, 30, 0], ['登上大理石台基', 'Onto the marble plinth'], ['两侧台阶通向台基。四座宣礼塔各约 40 米。', 'Stairs on both sides climb to the plinth. Each minaret is about 40 m.'], 0, 9),
      stop(1, 22, [0, 10, 0], ['墓室', 'The chamber'], ['这里看到的是纪念石棺，真正的墓在下面。现实中室内禁止拍照。', 'These are the memorial tombs; the real graves lie below. Photography is not allowed inside the real one.'], 0, 9),
    ],
    roles: [
      carry(['宝石镶嵌学徒', 'Inlay apprentice'], ['把石料从清真寺旁送到台基上。', 'Carry stones from beside the mosque up to the plinth.'], one(C.mughal, {female: false, wear: 'coat', hat: 'turban'}), ['送到', 'Delivered'], 'basket', [-66, 40], [-24, 36, 9], ['师傅夸你手稳！', 'The master praises your steady hands!']),
      work(['园丁', 'Gardener'], ['照料三处花圃。', 'Tend three flower beds.'], one(C.mughal, {female: true, wear: 'gown'}), ['浇花', 'Beds tended'], [[18, 120], [-18, 166], [20, 190]], ['浇水', 'Water'], 'sweep', ['花开得真好！', 'The garden blooms!'], 'knock', 'jar'),
    ],
    real: ['建筑布局、尺寸、宣礼塔外倾和花园水渠是真的；墓室做了很大简化，嵌花图案省略，人物是想象的。', 'Layout, size, the leaning minarets and the water garden are real. The chamber is much simplified, inlay patterns are left out, and the people are imagined.'],
  }),
};

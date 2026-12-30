import * as C from './costumes.js';
import {stop, carry, work, seek, meet, one, site} from './util.js';
import {column} from '../models/util.js';

export default {
  gobekli: site('gobekli', {
    when: ['约公元前 9500 年 · 复原', 'c. 9500 BC · reconstruction'], hour: 17.4, weather: ['clear', 'cloudy', 'rain', 'snow'], surface: 'grass',
    ground: {mat: 'dirt', color: '#b89a6a'}, spawn: [3, 27, .12], limit: 130, env: {birds: true, wind: .18}, shadow: 36,
    plants: [{k: 'grass', n: 1400, c: [0, 0], r0: 13, r1: 90}, {k: 'olive', n: 40, c: [0, 0], r0: 45, r1: 120}, {k: 'bush', n: 80, c: [0, 0], r0: 34, r1: 110}],
    hills: {r: 420, n: 22, h: [20, 55], color: '#b49a70', green: '#8a9458', seed: 5},
    build({B, r}) {
      for (const [x, z] of [[24, 16], [29, 6], [-30, 18]]) { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; B.beam('wood', '#7a5a38', [x + Math.cos(a) * 2.6, -.4, z + Math.sin(a) * 2.6], [x, 2.8, z], .07); } B.cone('thatch', '#a88a54', 2.5, 2.9, x, -.4, z, 11); B.box('plain', '#1e140c', 1, 1.4, .3, x, -.4, z + 2.05); }
      for (let i = 0; i < 6; i++) B.cone('paint', ['#ffb020', '#ff8a10', '#ffd040'][i % 3], .42 - i * .04, 1.1, 14 + Math.sin(i * 2) * .3, -.4, 17 + Math.cos(i * 2) * .3, 8); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; B.ball('rock', '#8a7a62', .26, 14 + Math.cos(a) * .9, -.3, 17 + Math.sin(a) * .9); }
      for (let i = 0; i < 6; i++) B.box('sandstone', '#d0bd96', r.range(1, 2.4), r.range(.3, .6), r.range(.5, 1), -20 + i * 2.6, -.4, 24 + r.range(-2, 2), r());
    },
    sounds: [['fire', 14, 1, 17], ['crowd', -14, 1, 22]], lamps: [[14, 17], [6, 12], [-6, 12], [-18, 3], [15, -5]],
    hello: ['你也来帮忙立石头吗？', 'Here to help raise the stones?'],
    chat: [['远近的人每年聚在这里，一起干活、一起吃。', 'People gather here from far around, to work and to feast.'], ['石头上刻的是狐狸、蛇和鸟。', 'Foxes, snakes and birds are cut into the stones.'], ['我们还不种地，靠打猎和采集。', 'We do not farm yet. We hunt and gather.'], ['这根柱子有手有腰带，像一个巨大的人。', 'That pillar has hands and a belt, like a giant person.']],
    guide: {who: one(C.neolithic, {female: true, hairStyle: 'braid', top: '#a87a4a'}), name: ['采集者阿芙（虚构）', 'Ava the gatherer (imagined)']},
    people: [{who: C.neolithic, n: 6, at: [-14, 22, 8]}, {who: C.neolithic, n: 4, pts: [[-19, 22.6], [-15, 25.4], [-11, 22.8], [-9, 26]], act: 'hammer', prop: 'hammer'}, {who: C.neolithic, n: 4, pts: [[12.4, 17], [14, 18.8], [15.8, 16.4], [13, 15.4]], act: 'sitfloor'}, {who: C.neolithic, n: 4, path: [[0, 24], [0, 8], [-3, 2], [0, 8]], pose: 'carry', prop: 'basket'}, {who: C.child(C.neolithic), n: 3, at: [18, 26, 6]}],
    animals: [{k: 'goat', n: 6, at: [-34, -20, 14]}, {k: 'sheep', n: 3, at: [34, 30, 10]}, {k: 'dog', n: 2, at: [12, 20, 6]}],
    birds: [{n: 12, at: [0, 0], r: 50, h: 24, color: '#241c14'}, {n: 4, at: [0, 0], r: 80, h: 60, color: '#3a2a1a', s: 2.4}],
    stops: [
      stop(2, 21, [0, 3, 0], ['石圈', 'The stone circles'], ['这些石圈比巨石阵早约六千年，立柱呈 T 字形，最高约 5.5 米。', 'These circles are about 6,000 years older than Stonehenge. The T-shaped pillars reach about 5.5 m.'], 0),
      stop(0, 6, [-1.7, 4, 0], ['中央双柱', 'The two central pillars'], ['走进石圈：两根高柱上刻着手臂和腰带，像人形。代表谁，没人知道。', 'Walk inside: the tall pair have arms and belts, like people. Who they stand for is unknown.'], 2),
      stop(-14, 20, [-19, 1, 23], ['怎么做出来的', 'How they were made'], ['用燧石工具和石锤在岩层上开凿，再由许多人拖运立起。细节仍是推测。', 'Cut from bedrock with flint and stone tools, then hauled upright by many hands. The details are inferred.'], 1),
      stop(13, 22, [14, 1, 17], ['聚会与宴饮', 'Feasts'], ['遗址出土大量动物骨头，说明有大型聚餐。近年也发现了居住痕迹。', 'Heaps of animal bone point to big feasts. Recent digs have also found signs of people living here.'], 1),
    ],
    roles: [
      carry(['运石人', 'Stone bearer'], ['把石料从采石处搬到石圈入口。', 'Carry stone from the quarry to the entrance.'], one(C.neolithic, {female: false}), ['搬到', 'Stones brought'], 'block', [-20, 24], [0, 12], ['石料够砌一圈矮墙了！', 'Enough to build up the ring wall!']),
      work(['刻石匠', 'Carver'], ['在石料上刻出动物。', 'Carve animals into the blocks.'], one(C.neolithic, {female: true}), ['刻画', 'Carved'], [[-18, 21], [-13, 21], [-8, 21]], ['敲刻', 'Carve'], 'hammer', ['狐狸活灵活现！', 'The fox looks alive!'], 'knock', 'hammer'),
    ],
    real: ['石圈、T 形柱、浮雕和年代是考古事实；当年有没有屋顶、仪式怎么进行、人们的衣着都是推测。', 'The circles, T-pillars, reliefs and date are excavated fact. Whether they were roofed, what was done there and what people wore are inference.'],
  }),
  stonehenge: site('stonehenge', {
    when: ['约公元前 2500 年 · 复原', 'c. 2500 BC · reconstruction'], hour: 7.1, weather: ['fog', 'clear', 'cloudy', 'rain'], surface: 'grass',
    ground: {mat: 'grass', color: '#7c9450', y: -.15}, spawn: [33, 74, .42], limit: 170, env: {birds: true, wind: .2}, shadow: 40,
    plants: [{k: 'grass', n: 1500, c: [0, 0], r0: 18, r1: 110}, {k: 'flower', n: 80, c: [0, 0], r0: 55, r1: 100}, {k: 'tree', n: 70, c: [0, 0], r0: 140, r1: 200}], floor: [['rock', 40, 70, [.05, .2]]],
    hills: {r: 440, n: 18, h: [12, 30], color: '#8a9a6a', green: '#6f8a50', seed: 11},
    build({B, r}) {
      for (const [x, z] of [[-46, 30], [-52, 18]]) { B.cyl('plaster', '#c9b48a', 3.2, 3.2, 2, x, -.2, z, 20); B.cone('thatch', '#b0904e', 4, 3.6, x, 1.8, z, 20); B.box('plain', '#1e140c', 1.1, 1.8, .4, x, -.2, z + 3.1); }
      for (let i = 0; i < 6; i++) B.cone('paint', ['#ffb020', '#ff8a10', '#ffd040'][i % 3], .45 - i * .05, 1.2, -40 + Math.sin(i * 2) * .3, -.2, 36 + Math.cos(i * 2) * .3, 8);
    },
    sounds: [['fire', -40, 1, 36]], lamps: [[-40, 36], [30, 66], [22, 52], [0, 24]],
    hello: ['太阳快出来了。', 'The sun is nearly up.'],
    chat: [['大石头来自北边二十多公里外。', 'The big stones came from about twenty-five kilometres north.'], ['小一点的蓝石来自很远的威尔士。', 'The smaller bluestones came all the way from Wales.'], ['夏至时太阳从那块石头的方向升起。', 'At midsummer the sun rises out beyond that stone.'], ['横梁是用榫卯扣在立石上的。', 'The lintels are jointed on, like woodwork.']],
    guide: {who: one(C.briton, {female: false, beard: '#8a8078', hair: '#8a8078', cloak: '#4a5a3a'}), name: ['长者布兰（虚构）', 'Bran the elder (imagined)']},
    people: [{who: C.briton, n: 7, at: [20, 42, 12]}, {who: C.briton, n: 6, pts: [[4, 22], [8, 21], [-1, 23], [12, 20], [-5, 21], [6, 26]], act: 'idle', face: 3.4}, {who: C.briton, n: 4, path: [[-40, 32], [-20, 30], [0, 26], [-20, 30]], pose: 'carry', prop: 'basket'}, {who: C.briton, n: 2, pts: [[-42, 37], [-38, 37]], act: 'sitfloor'}, {who: C.child(C.briton), n: 3, at: [-34, 26, 6]}],
    animals: [{k: 'sheep', n: 12, at: [46, -30, 22]}, {k: 'ox', n: 3, at: [-50, -28, 12]}, {k: 'dog', n: 2, at: [-36, 34, 6]}],
    stops: [
      stop(30, 68, [0, 5, 0], ['巨石阵', 'Stonehenge'], ['外圈立石高约 4 米，上架横梁；里面是五组更高的三石塔。', 'An outer ring about 4 m high carried lintels, with five taller trilithons inside.'], 0),
      stop(27, 56, [26, 2, 60], ['踵石', 'The Heel Stone'], ['夏至日出大致在它这个方向；许多学者认为冬至日落同样重要。', 'The midsummer sunrise is roughly this way. Many think the midwinter sunset mattered as much.'], 1),
      stop(1, 12, [0, 5, -8.5], ['石阵中央', 'Inside the circle'], ['走到马蹄形中间抬头看。最大的立石露出地面约 7 米。', 'Stand in the horseshoe and look up. The tallest stone rises about 7 m.'], 0),
      stop(-30, 30, [-46, 2, 28], ['建造者的住处', 'Where builders lived'], ['附近的杜灵顿墙发现过房屋遗迹。这里的屋子是按那类发现想象的。', 'Houses were found nearby at Durrington Walls. These huts are imagined from that kind of find.'], 1),
    ],
    roles: [
      carry(['搬运人', 'Hauler'], ['把食物从营地送到石阵。', 'Take food from the camp to the stones.'], one(C.briton, {female: false}), ['送到', 'Delivered'], 'basket', [-38, 34], [0, 20], ['大家有东西吃了！', 'Everyone can eat!']),
      seek(['观天者', 'Sky watcher'], ['在石阵内外四处观察日出方向。', 'Check the sunrise line from four places.'], one(C.briton, {female: true}), ['观察', 'Observed'], [[26, 56], [8, 14], [0, -1], [-12, -16]], ['夏至线找到了！', 'You found the midsummer line!'], 'staff'),
    ],
    real: ['石头来源、尺寸、榫卯和夏至方向有研究依据；完整的外圈、用途、仪式和人物是复原与想象。', 'Stone sources, sizes, joints and the solstice line are researched. The completed ring, its purpose, rites and people are reconstruction and imagination.'],
  }),
  parthenon: site('parthenon', {
    when: ['约公元前 432 年 · 复原', 'c. 432 BC · reconstruction'], hour: 10.5, surface: 'stone', deck: 'stone',
    ground: {mat: 'sandstone', color: '#cdb892', y: -.05, hill: (x, z) => { const d = Math.max(0, Math.hypot(x / 1.5, z) - 56); return -Math.min(70, d * d * .09); }}, spawn: [66, 24, 1.22], limit: 92, env: {birds: true, wind: .18}, fall: -20, shadow: 50,
    plants: [{k: 'olive', n: 90, c: [0, 0], r0: 90, r1: 150}, {k: 'cypress', n: 50, c: [0, 0], r0: 100, r1: 190}, {k: 'bush', n: 60, c: [0, 0], r0: 58, r1: 76}], floor: [['rock', 240, 70, [.06, .5]]],
    water: [{x: -620, z: 260, w: 560, d: 800, y: -68, color: '#3a6f8a'}],
    hills: {r: 600, n: 24, h: [20, 80], color: '#9aa4a8', green: '#8a9a80', seed: 15},
    build({B, r}) {
      for (let i = 0; i < 260; i++) { const a = r() * 6.283, d = r.range(130, 300), x = Math.cos(a) * d, z = Math.sin(a) * d, w = r.range(5, 10); B.box('plaster', r.pick(['#f0e8d8', '#e8d8b8', '#d8b890']), w, r.range(3, 6), w * .8, x, -70, z, a); B.hip('tile', '#c2603c', w, w * .8, 1.4, x, -64, z, a, .3, .4); }
      B.box('marble', '#ded6c2', 6, 1, 3, 46, -.05, 0); for (let i = 0; i < 6; i++) B.cone('paint', ['#ffb020', '#ff8a10'][i % 2], .5, 1.3, 46 + Math.sin(i * 2) * 1.4, .95, Math.cos(i * 2) * .6, 8);
    },
    things: [], sounds: [['fire', 46, 2, 0], ['crowd', 52, 1, 8]], glow: [[-9, 0, 1.5], [8, 0, 1.5]],
    hello: ['雅典欢迎你！', 'Athens welcomes you!'],
    chat: [['大理石是从彭特利库斯山运来的。', 'The marble comes from Mount Pentelicus.'], ['柱子中间微微鼓起，看起来才直。', 'The columns swell a little, so that they look straight.'], ['当年雕刻都是上了色的。', 'The carvings were painted in bright colours.'], ['里面的雅典娜像身上有很多黄金。', 'The Athena inside carries a great weight of gold.']],
    guide: {who: one(C.greek, {female: true, wear: 'chiton', top: '#f4efe2', drape: '#8a3a5a'}), name: ['雅典人菲比（虚构）', 'Phoebe of Athens (imagined)']},
    people: [{who: C.greek, n: 9, at: [54, 14, 14]}, {who: C.greek, n: 5, path: [[46, 12], [44, -12], [20, -23], [-24, -23], [-44, 0], [-24, 23], [24, 23]]}, {who: C.greek, n: 3, pts: [[51, -2.4], [51, 0], [51, 2.4]], act: 'pray', face: -Math.PI / 2}, {who: C.greek, n: 3, pts: [[-20, 24], [-8, 26], [10, 25]], act: 'hammer', prop: 'hammer'}, {who: C.greekPriest, n: 1, pts: [[45, 4]], act: 'wave'}],
    animals: [{k: 'sheep', n: 4, at: [56, -18, 6]}, {k: 'ox', n: 2, at: [60, -10, 5]}, {k: 'cat', n: 3, at: [30, 27, 5]}],
    stops: [
      stop(54, 20, [0, 10, 0], ['帕特农神庙', 'The Parthenon'], ['正面 8 根、侧面 17 根多立克柱，约 69.5×30.9 米，建于雅典卫城上。', 'Eight Doric columns by seventeen, about 69.5 by 30.9 m, on the Acropolis of Athens.'], 0),
      stop(44, 0, [33, 16, 0], ['山墙雕刻', 'The pediment'], ['东面山墙讲雅典娜的诞生。原雕像大多已残缺，这里是简化的想象。', 'The east pediment told Athena’s birth. Much is lost; what you see is a simple imagining.'], 1),
      stop(8, 0, [-14, 7, 0], ['雅典娜像', 'Athena Parthenos'], ['约 11.5 米高，黄金与象牙制成。原像早已消失。', 'About 11.5 m, in gold and ivory. The original is long lost.'], 1, 1.5),
      stop(30, 26, [0, 12, 14], ['石上的色彩', 'Colour on marble'], ['今天看到的白色并非原貌，三陇板和背景曾涂红涂蓝。', 'Its whiteness today is not how it looked: the frieze was painted red and blue.'], 0),
    ],
    roles: [
      carry(['节日献礼人', 'Festival bearer'], ['把祭品篮送进神庙。', 'Carry offering baskets into the temple.'], one(C.greek, {female: true, wear: 'chiton'}), ['献上', 'Offered'], 'basket', [52, 10], [2, 0, 1.5], ['献给雅典娜的礼物到了！', 'Athena has her gifts!']),
      work(['石匠', 'Mason'], ['打磨三块大理石。', 'Dress three marble blocks.'], one(C.greek, {female: false, wear: 'tunic'}), ['打磨', 'Dressed'], [[-20, 25], [-8, 27], [10, 26]], ['敲凿', 'Chisel'], 'hammer', ['师傅点头了！', 'The master nods!'], 'knock', 'hammer'),
    ],
    real: ['建筑尺寸、柱数、大理石来源和彩绘痕迹是真的；完整屋顶、雕像细节、城市和人物是复原与想象。', 'Size, column count, marble source and traces of paint are real. The whole roof, sculpture detail, town and people are reconstruction.'],
  }),
  moai: site('moai', {
    when: ['约 1500 年 · 复原', 'c. 1500 · reconstruction'], hour: 16.2, surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#86944e', y: -.05, hill: (x, z) => z < -13 ? -Math.min(8, (-13 - z) * .5) : 0}, spawn: [8, 36, .2], limit: 150, env: {birds: true, wind: .26}, fall: -9,
    water: [{x: 0, z: -500, w: 1600, d: 960, y: -1.6, color: '#2a6a92', sea: true}],
    plants: [{k: 'grass', n: 1400, c: [0, 30], r0: 6, r1: 90}, {k: 'rock', n: 120, c: [0, 10], r0: 36, r1: 90, s: [.3, 1.4]}, {k: 'palm', n: 60, area: [0, 90, 110, 34]}],
    hills: {r: 420, n: 14, h: [25, 80], color: '#7a8450', green: '#5a7040', seed: 18, gap: a => Math.sin(a) < .15},
    build({B, r}) {
      for (const [x, z] of [[-52, 40], [-58, 26], [50, 44]]) { for (let k = -4; k <= 4; k += .8) { const h = 2.2 * Math.sqrt(1 - (k / 4.4) ** 2); B.beam('wood', '#8a6a42', [x + k, 0, z - 1.6], [x + k, h, z], .08); B.beam('wood', '#8a6a42', [x + k, 0, z + 1.6], [x + k, h, z], .08); } B.gable('thatch', '#a89050', 8.4, 3.2, 2.2, x, 0, z, 0, .1, .2); }
      for (let i = 0; i < 6; i++) B.cone('paint', ['#ffb020', '#ff8a10', '#ffd040'][i % 3], .45 - i * .05, 1.2, -44 + Math.sin(i * 2) * .3, -.05, 34 + Math.cos(i * 2) * .3, 8);
    },
    sounds: [['fire', -44, 1, 34], ['sea', 0, 0, -22]], lamps: [[-44, 34], [-14, 14], [14, 14], [-38, 24]],
    hello: ['Iorana！你好！', 'Iorana!'],
    chat: [['祖先的脸朝着村子，背对着大海。', 'The ancestors face the village, their backs to the sea.'], ['石像是在火山口的采石场刻好再运来的。', 'They were carved at the crater quarry and moved here.'], ['有人说石像是“走”来的：绳子左右拉，一摇一摆。', 'Some say they walked: rocked forward with ropes, side to side.'], ['红色的帽子来自另一个采石场。', 'The red topknots come from a different quarry.']],
    guide: {who: one(C.rapanui, {female: false, hat: 'feathers', plume: '#8a2f28'}), name: ['老人马卡（虚构）', 'Maka the elder (imagined)']},
    people: [{who: C.rapanui, n: 8, at: [-6, 24, 14]}, {who: C.rapanui, n: 6, path: [[-30, 14], [30, 14], [30, 30], [-30, 30]], pose: 'haul', speed: .5}, {who: C.rapanui, n: 3, pts: [[-41, 33], [-44, 37], [-47, 33]], act: 'sitfloor'}, {who: C.rapanui, n: 3, pts: [[34, 16], [38, 20], [31, 22]], act: 'hammer', prop: 'hammer'}, {who: C.child(C.rapanui), n: 4, at: [-28, 40, 10]}],
    animals: [{k: 'dog', n: 0, at: [0, 0, 1]}],
    birds: [{n: 30, at: [0, -40], r: 60, h: 20, color: '#f0f0f0'}, {n: 8, at: [0, 0], r: 40, h: 30, color: '#22201c'}],
    stops: [
      stop(2, 24, [0, 7, -2], ['石像与石台', 'The moai on their platform'], ['石台叫 ahu。石像多数面向内陆，守望着村落。', 'The platform is an ahu. Most moai face inland, watching over a village.'], 0),
      stop(-18, 12, [-24, 6, -2], ['眼睛', 'The eyes'], ['1970 年代末发现了珊瑚做的眼睛：装上眼睛后，石像才“活”过来。', 'A coral eye was found in the late 1970s. With eyes set in, a statue was thought to come alive.'], 0),
      stop(-30, 22, [-38, 3, 22], ['怎么搬运', 'How were they moved?'], ['“摇着走”的实验能成功，但具体方法仍有争论。', 'Experiments show they can be walked with ropes, but the method is still debated.'], 2),
      stop(2, 6, [0, 1, -40], ['登上石台看海', 'Up by the sea'], ['请从斜板走上去。现实中今天禁止踩踏石台，因为它是圣地。', 'Walk up the ramp. Today nobody may step on a real ahu, which is sacred ground.'], 0),
    ],
    roles: [
      carry(['送水人', 'Water bearer'], ['把水送给拉绳的人。', 'Take water to the rope teams.'], one(C.rapanui, {female: true}), ['送到', 'Delivered'], 'jar', [-44, 30], [0, 16], ['大家喝上水了！', 'The teams have water!']),
      work(['雕像匠', 'Statue carver'], ['修整三块石料。', 'Work three stones.'], one(C.rapanui, {female: false}), ['雕刻', 'Carved'], [[34, 14], [39, 21], [30, 23]], ['敲凿', 'Carve'], 'hammer', ['祖先的脸显现了！', 'An ancestor’s face appears!'], 'knock', 'hammer'),
    ],
    real: ['石台、石像高度差异、红色石帽和珊瑚眼睛是真的；这一排七尊是示意组合，房屋、搬运场面和人物是想象的。', 'Platforms, statue sizes, red topknots and coral eyes are real. This row of seven is a composite, and huts, hauling and people are imagined.'],
  }),
  pantheon: site('pantheon', {
    when: ['约公元 126 年 · 复原', 'c. AD 126 · reconstruction'], hour: 11.8, surface: 'stone', deck: 'stone',
    ground: {mat: 'ashlar', color: '#c0b098', y: -.12}, spawn: [7, 78, .09], limit: 130, env: {birds: true, city: true}, shadow: 46, glow: [[0, -8, .3], [0, -18, .3], [-10, -8, .3], [10, -8, .3]],
    floor: [['rock', 30, 90, [.04, .14]]], plants: [{k: 'cypress', n: 16, c: [0, 0], r0: 100, r1: 130}],
    build({B, r}) {
      for (const s of [-1, 1]) { for (let j = 0; j < 14; j++) { column(B, s * 34, -.1, 18 + j * 5, 6.4, .42, {order: 'corinth', c: '#e4dcc8', flutes: 1}); } B.box('marble', '#ded6c2', 2.4, .9, 70, s * 34, 6.3, 50.5); B.box('plaster', '#d8a070', 1, 7, 70, s * 39, -.1, 50.5); B.gable('tile', '#b8583a', 70, 7, 1.4, s * 36.5, 7.2, 50.5, Math.PI / 2, .3); }
      for (let i = 0; i < 70; i++) { const a = r.range(1.9, 4.4), x = Math.sin(a) * r.range(52, 100), z = Math.cos(a) * r.range(52, 90) - 8, x2 = r() < .5 ? x : -x; const w = r.range(8, 15), h = r.range(7, 16); B.box('plaster', r.pick(['#d8a070', '#c98a5a', '#e8c89a', '#b87850']), w, h, w * .8, x2, -.1, z); B.hip('tile', '#b8583a', w, w * .8, 2, x2, h - .1, z, 0, .5, .5); }
      for (const [x, z] of [[-24, 60], [-27, 72], [24, 70]]) B.stall(x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, r.pick(['#8a2f22', '#3a5a7a', '#c9a23f']), [{bread: '#c99a58'}, {jar: '#b5653a'}, {c: '#c8502a'}]);
    },
    sounds: [['water', 0, 2, 64], ['crowd', -20, 1, 66]],
    hello: ['Salve！你好！', 'Salve!'],
    chat: [['进去抬头看，天光从圆孔直接照下来。', 'Go in and look up. Daylight drops through the round opening.'], ['下雨时雨水也会进来，地面有排水孔。', 'Rain comes in too, and the floor has drains.'], ['穹顶越往上，混凝土里掺的石头越轻。', 'Higher up, lighter stone goes into the concrete.'], ['门楣上写着阿格里帕的名字，其实是哈德良时代建成的。', 'The front names Agrippa, but it was finished under Hadrian.']],
    guide: {who: one(C.roman, {female: true, wear: 'gown', top: '#e8d8c0', drape: '#7a3a5a'}), name: ['市民茱莉亚（虚构）', 'Julia, a Roman (imagined)']},
    people: [{who: C.roman, n: 10, at: [2, 62, 18]}, {who: C.roman, n: 4, path: [[1.6, 50], [1.6, 24], [1.6, 2], [-8, -12], [8, -14], [-1.6, 2], [-1.6, 24], [-1.6, 50]], y: 1}, {who: C.roman, n: 5, at: [0, -10, 12], y: .3}, {who: C.legionary, n: 2, pts: [[-6.3, 44], [6.3, 44]], act: 'idle', prop: 'spear'}, {who: C.child(C.roman), n: 2, at: [12, 60, 6]}],
    animals: [{k: 'donkey', n: 2, at: [-22, 90, 6]}, {k: 'cat', n: 3, at: [20, 52, 7]}],
    stops: [
      stop(6, 62, [0, 14, 41], ['门廊', 'The porch'], ['16 根整石花岗岩柱，运自埃及。', 'Sixteen single-piece granite columns, shipped from Egypt.'], 0),
      stop(1, 20, [0, 8, -8], ['青铜大门', 'The great doors'], ['穿过大门，圆厅一下子展开。', 'Through the doors the round hall opens all at once.'], 0, 1.3),
      stop(3, -2, [0, 40, -8], ['穹顶与天眼', 'The dome and the oculus'], ['内径和高度都是约 43.3 米。至今仍是世界最大的无筋混凝土穹顶。', 'Across and high are both about 43.3 m. It is still the largest unreinforced concrete dome.'], 0, .3),
      stop(-9, -18, [-21, 5, -8], ['壁龛神像', 'The niches'], ['壁龛里原来摆什么像，并不确切知道。', 'What statues stood in the niches is not known for sure.'], 3, .3),
    ],
    roles: [
      carry(['献花人', 'Flower bearer'], ['把花篮放到圆厅中央的光斑处。', 'Set flower baskets where the light falls.'], one(C.roman, {female: true, wear: 'gown'}), ['放好', 'Placed'], 'basket', [-22, 62], [0, -8, .3], ['光里摆满了花！', 'Flowers stand in the light!']),
      meet(['向导学徒', 'Young guide'], ['向五个人介绍这座神殿。', 'Tell five people about the temple.'], one(C.roman, {female: false, wear: 'tunic'}), ['介绍', 'Told'], 5, ['你讲得真好！', 'Well told!'], 'staff'),
    ],
    real: ['穹顶尺寸、天眼、花岗岩柱和铭文是真的；屋顶原有的铜瓦、雕像、广场和人物是简化复原。', 'Dome size, oculus, granite columns and inscription are real. Statues, the square and people are a simplified reconstruction.'],
  }),
  hagia: site('hagia', {
    when: ['约公元 537 年 · 复原', 'c. AD 537 · reconstruction'], hour: 10, surface: 'stone', deck: 'stone',
    ground: {mat: 'ashlar', color: '#c4b498', y: -.12}, spawn: [4, 84, .2], limit: 150, env: {birds: true, city: true}, shadow: 56, glow: [[0, 0, .3], [0, -20, .3], [0, 20, .3], [-20, 0, .3], [20, 0, .3]],
    floor: [['rock', 30, 90, [.04, .14]]], plants: [{k: 'cypress', n: 40, c: [0, 0], r0: 60, r1: 120}],
    water: [{x: 380, z: 0, w: 320, d: 1200, color: '#3a6f8a', sea: true}],
    build({B, r}) {
      for (let i = 0; i < 120; i++) { const a = r() * 6.283, d = r.range(115, 240), x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > 190) continue; const w = r.range(9, 16), h = r.range(6, 14); B.box('plaster', r.pick(['#d8a070', '#c98a5a', '#e8c89a', '#d8c4a8']), w, h, w * .8, x, -.1, z, a); B.hip('tile', '#b8583a', w, w * .8, 2, x, h - .1, z, a, .5, .5); }
      for (const [x, z] of [[-22, 66], [22, 70]]) B.stall(x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, r.pick(['#6a1f5a', '#1f4a6a']), [{bolt: ['#8a2f28', '#c9a35a', '#2f5a3a']}, {jar: '#b5653a'}, {bread: '#c99a58'}]);
    },
    sounds: [['crowd', 0, 2, 12]],
    hello: ['愿你平安。', 'Peace be with you.'],
    chat: [['抬头看，穹顶好像悬在光里。', 'Look up. The dome seems to hang on the light.'], ['绿色和红色的石柱是从帝国各地运来的。', 'The green and red columns came from all over the empire.'], ['只用了五年多就建成了。', 'It was raised in little more than five years.'], ['后来地震让穹顶塌过一次，重建得更高了。', 'Later an earthquake brought the first dome down, and it was rebuilt steeper.']],
    guide: {who: one(C.byzantine, {female: false, wear: 'robe', top: '#2f5a3a', beard: '#2a180c'}), name: ['书记官狄奥多（虚构）', 'Theodore the clerk (imagined)']},
    people: [{who: C.byzantine, n: 9, at: [0, 58, 16]}, {who: C.byzantine, n: 8, at: [0, 8, 13], y: .3}, {who: C.byzantine, n: 4, path: [[0, 40], [0, 20], [0, -18], [-12, -8], [-12, 16], [-2, 24]], y: .3}, {who: C.byzantine, n: 3, pts: [[-3, -24], [0, -23], [3, -24]], act: 'pray', face: Math.PI, y: .3}, {who: C.legionary, n: 2, pts: [[-4.6, 39], [4.6, 39]], act: 'idle', prop: 'spear'}],
    animals: [{k: 'horse', n: 2, at: [-40, 70, 7]}, {k: 'cat', n: 4, at: [16, 48, 8]}],
    birds: [{n: 26, at: [0, 0], r: 60, h: 60, color: '#d8d8de'}],
    stops: [
      stop(6, 74, [0, 30, 0], ['圣索菲亚', 'Hagia Sophia'], ['原为拜占庭大教堂。四座宣礼塔是一千年后奥斯曼时代加的，这里为对照仍保留。', 'Built as a Byzantine cathedral. The four minarets were added nearly a thousand years later and are kept here for comparison.'], 0),
      stop(0, 30, [0, 30, -10], ['中殿', 'The nave'], ['主穹顶直径约 31 米，顶高约 55 米。', 'The main dome spans about 31 m and reaches about 55 m.'], 0, .3),
      stop(2, 4, [14, 36, -14], ['帆拱', 'Pendentives'], ['三角形的帆拱把圆穹顶架在方形空间上，是关键发明。', 'Curved triangles set a round dome over a square room: the great idea here.'], 0, .3),
      stop(-8, -20, [0, 22, -34], ['后殿镶嵌画', 'The apse mosaic'], ['现存后殿的圣母子镶嵌画完成于 9 世纪，晚于建造时。', 'The apse mosaic of mother and child dates from the 9th century, after the building.'], 0, .3),
    ],
    roles: [
      work(['点灯人', 'Lamp lighter'], ['把四处大灯添油点亮。', 'Tend the great lamps.'], one(C.byzantine, {female: false, wear: 'robe'}), ['点灯', 'Lamps lit'], [[10, 0, .3], [0, 22, .3], [-10, -12, .3]], ['添油', 'Light'], 'wave', ['满殿灯火！', 'The whole hall glows!'], 'chime', 'torch'),
      carry(['工匠学徒', 'Mosaic apprentice'], ['把彩色石片送到后殿。', 'Carry coloured glass to the apse.'], one(C.byzantine, {female: false, wear: 'robe'}), ['送到', 'Delivered'], 'basket', [-20, 62], [0, -24, .3], ['镶嵌师可以开工了！', 'The mosaic master can start!']),
    ],
    real: ['穹顶尺寸、帆拱和建造年代是真的；内部大幅简化，灯具、镶嵌和人物是想象。今天它是清真寺，参观有着装要求。', 'Dome size, pendentives and date are real. The interior is much simplified; lamps, mosaic and people are imagined. Today it is a mosque with a dress code.'],
  }),
  borobudur: site('borobudur', {
    when: ['约公元 825 年 · 复原', 'c. AD 825 · reconstruction'], hour: 7.6, weather: ['fog', 'clear', 'cloudy', 'rain'], surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#6f8a44', y: -.05}, spawn: [4, 84, .24], limit: 150, env: {birds: true}, shadow: 50, fog: .0016, run: 7.5,
    plants: [{k: 'jungle', n: 380, c: [0, 0], r0: 108, r1: 200}, {k: 'palm', n: 100, c: [0, 0], r0: 82, r1: 130}, {k: 'bush', n: 140, c: [0, 0], r0: 75, r1: 110}, {k: 'grass', n: 600, c: [0, 0], r0: 64, r1: 90}], floor: [['rock', 60, 90, [.05, .2]]],
    hills: {r: 430, n: 16, h: [60, 170], color: '#6a7a84', green: '#4a6a50', seed: 19},
    build({B, r}) { for (const [x, z] of [[-30, 78], [32, 80]]) { B.box('wood', '#8a6238', 7, 3, 5, x, -.05, z); B.hip('thatch', '#8a7040', 7, 5, 3.4, x, 2.95, z, 0, 1.2, .4); } },
    sounds: [['crowd', -16, 1, 76]], lamps: [[-5, 72], [5, 72], [-30, 74], [32, 76], [0, 0, 29.6], [-6, 46, 10.6]],
    hello: ['愿你安好。', 'May you be well.'],
    chat: [['一层层往上走，就像离开尘世走向觉悟。', 'Climbing level by level is like leaving the world behind.'], ['浮雕要顺时针绕着看。', 'The carvings are read walking clockwise.'], ['每个镂空佛塔里都坐着一尊佛。', 'A Buddha sits inside each pierced stupa.'], ['这些石块靠榫槽拼合，不用灰浆。', 'The blocks lock together without mortar.']],
    guide: {who: one(C.buddhistMonk), name: ['僧人达摩（虚构）', 'Brother Dharma (imagined)']},
    people: [{who: C.javanese, n: 9, at: [0, 74, 14]}, {who: C.buddhistMonk, n: 5, path: [[2, 72], [58, 66], [58, -58], [-58, -58], [-58, 66]], speed: .8}, {who: C.buddhistMonk, n: 6, pts: [[-10, 33], [12, 33], [-24, 0], [23, 4], [0, -24], [-19, 0]], act: 'sitfloor'}, {who: C.javanese, n: 2, pts: [[-28, 82], [34, 84]], act: 'sweep', prop: 'broom'}, {who: C.child(C.javanese), n: 2, at: [20, 80, 6]}],
    animals: [{k: 'elephant', n: 2, at: [-52, 88, 8]}, {k: 'goat', n: 3, at: [50, 90, 8]}],
    stops: [
      stop(5, 76, [0, 24, 0], ['婆罗浮屠', 'Borobudur'], ['九层平台：下面六层方形、上面三层圆形，顶上是主塔。边长约 123 米。', 'Nine levels, six square below and three round above, with a great stupa on top. About 123 m a side.'], 0),
      stop(3, 55, [20, 8, 55], ['上台阶', 'Up the stairs'], ['四面中轴各有台阶。走上去。', 'A stair rises on each of the four sides. Climb it.'], 0, 3.2),
      stop(3, 23.5, [14, 26, 22], ['镂空佛塔', 'The pierced stupas'], ['上层圆台上有 72 座镂空小塔。', 'Seventy-two latticed stupas stand on the round terraces.'], 0, 22.8),
      stop(2, 7.6, [0, 38, 0], ['主塔', 'The crown'], ['最高处的主塔是实心外观，象征最高境界。', 'The great closed stupa at the top stands for the highest state.'], 1, 29.6),
    ],
    roles: [
      carry(['供花人', 'Flower offerer'], ['把鲜花从村口供到塔顶。', 'Carry flowers from the village to the top.'], one(C.javanese, {female: true}), ['供上', 'Offered'], 'basket', [-26, 72], [3, 8, 29.6], ['花供在塔前了！', 'Flowers rest before the stupa!'], 2),
      seek(['朝圣者', 'Pilgrim'], ['顺时针走过四面。', 'Walk clockwise past all four sides.'], one(C.javanese, {female: false}), ['走到', 'Reached'], [[62, 0, 3], [0, -62, 3], [-62, 0, 3], [0, 62, 3]], ['一圈功德圆满！', 'The circuit is complete!'], 'staff'),
    ],
    real: ['层数、尺寸和 72 座镂空塔是真的；浮雕省略，佛像做了大幅简化，村舍和人物是想象的。', 'Levels, size and the 72 pierced stupas are real. The reliefs are left out, figures much simplified; huts and people are imagined.'],
  }),
  angkor: site('angkor', {
    when: ['约公元 1150 年 · 复原', 'c. 1150 · reconstruction'], hour: 7.7, weather: ['clear', 'fog', 'cloudy', 'rain'], surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#748c44', y: -.1}, spawn: [3, 250, .08], limit: 270, env: {birds: true}, shadow: 60, run: 11, fog: .0012,
    plants: [{k: 'jungle', n: 300, c: [0, 0], r0: 280, r1: 380}, {k: 'bush', n: 160, area: [0, 160, 90, 66], keep: x => Math.abs(x) > 14}, {k: 'grass', n: 700, area: [0, 160, 90, 80], keep: x => Math.abs(x) > 7}], floor: [],
    sounds: [['water', -38, 0, 140], ['crowd', 0, 2, 100]], lamps: [[-6, 96], [6, 96], [-6, 160], [6, 160], [0, 75, 3], [0, 40, 12], [0, 24, 30]],
    hello: ['Chum reap sour！你好！', 'Chum reap sour!'],
    chat: [['五座塔代表须弥山的五座峰。', 'The five towers stand for the five peaks of Mount Meru.'], ['护城河代表环绕世界的海洋。', 'The moat stands for the ocean around the world.'], ['石块从山里开采，顺水道运来。', 'The stone came from the hills, floated along canals.'], ['最上层的台阶很陡，要手脚并用。', 'The top stairs are steep. Use your hands.']],
    guide: {who: one(C.khmer, {female: true, top: '#c9a35a', hairStyle: 'bun'}), name: ['宫廷舞者索帕（虚构）', 'Sophea the court dancer (imagined)']},
    people: [{who: C.khmer, n: 9, path: [[2.6, 240], [2.6, 160], [2.6, 100], [-2.6, 100], [-2.6, 160], [-2.6, 240]], y: 3.4}, {who: C.khmer, n: 6, at: [0, 74, 9], y: 3}, {who: C.buddhistMonk, n: 4, pts: [[-14, 72], [-10, 76], [14, 74], [18, 70]], act: 'sitfloor', y: 3}, {who: C.khmer, n: 4, at: [-30, 130, 14]}, {who: C.khmer, n: 2, pts: [[24, 120], [30, 180]], act: 'sweep', prop: 'broom'}],
    animals: [{k: 'elephant', n: 3, at: [40, 190, 14]}, {k: 'ox', n: 3, at: [-52, 196, 10]}],
    birds: [{n: 30, at: [0, 140], r: 60, h: 20, color: '#2a2a30'}],
    stops: [
      stop(2, 200, [0, 40, 0], ['吴哥窟', 'Angkor Wat'], ['世界上最大的宗教建筑群之一，中央塔高约 65 米。', 'One of the largest religious monuments on earth; the central tower is about 65 m.'], 0, 3.4),
      stop(0, 92, [0, 30, 0], ['外回廊', 'The outer gallery'], ['回廊壁上刻着长长的史诗浮雕，这里只做了轮廓。', 'Long epic reliefs line the galleries; only their outline is shown.'], 0, 3.4),
      stop(0, 66, [0, 30, 0], ['第二层', 'The second level'], ['沿台阶一层层向上，像攀登神山。', 'Climb level by level, as if up the sacred mountain.'], 0, 3),
      stop(3, 24, [0, 55, 0], ['中央塔下', 'Beneath the centre'], ['最初供奉毗湿奴，后来成为佛教寺庙。', 'Built for Vishnu, it later became a Buddhist temple.'], 0, 30),
    ],
    roles: [
      carry(['运石工', 'Stone porter'], ['把石料从大象旁运到门口。', 'Carry stone from the elephants to the gate.'], one(C.khmer, {female: false, top: null}), ['运到', 'Delivered'], 'block', [30, 184], [0, 100, 3.4], ['石料到齐了！', 'The stone is all in!']),
      meet(['宫廷信使', 'Court messenger'], ['向五个人传达国王的话。', 'Pass the king’s word to five people.'], one(C.khmer, {female: false}), ['传到', 'Told'], 5, ['话都传到了！', 'The word has spread!'], 'staff'),
    ],
    real: ['布局、五塔、护城河和建造年代是真的；回廊浮雕省略，台阶和塔身做了简化，人物是想象。', 'Plan, five towers, moat and date are real. Reliefs are left out, stairs and towers simplified; people are imagined.'],
  }),
  forbidden: site('forbidden', {
    when: ['清代（约 1750 年代）· 复原', 'Qing dynasty, 1750s · reconstruction'], hour: 8.6, weather: ['clear', 'snow', 'cloudy', 'sand'], surface: 'stone', deck: 'stone',
    ground: {mat: 'ashlar', color: '#b8ae98', y: -.1}, spawn: [2, 170, .07], limit: 210, env: {birds: true, city: false}, shadow: 56, run: 10, glow: [[0, -6, 9], [-12, -6, 9], [12, -6, 9]],
    floor: [['rock', 20, 80, [.04, .12]]], plants: [{k: 'cypress', n: 40, area: [-92, 40, 7, 80]}, {k: 'cypress', n: 40, area: [92, 40, 7, 80]}],
    hills: {r: 520, n: 16, h: [20, 60], color: '#8a94a0', green: '#7a8a80', seed: 23},
    sounds: [['crowd', 0, 2, 50]], lamps: [[-8, 118], [8, 118], [-8, 60], [8, 60], [-10, 36], [10, 36], [-14, 10, 8.6], [14, 10, 8.6]],
    things: [{p: [-14, 10, 8.6], label: ['敲钟', 'Ring the bell'], sound: 'chime', say: ['钟声在宫墙间回荡。', 'The bell rolls round the palace walls.']}],
    hello: ['吉祥！', 'Good day to you!'],
    chat: [['走路要轻，说话要小声。', 'Tread softly and keep your voice low.'], ['黄色琉璃瓦只有皇家能用。', 'Only the throne may use yellow tiles.'], ['院子里不种树，有人说是怕刺客藏身。', 'No trees in the great court. Some say so no one can hide.'], ['铜缸里装着水，防火用的。', 'The bronze vats hold water against fire.']],
    guide: {who: one(C.qing, {female: false, wear: 'robe', top: '#2a3a6a', hat: 'mandarin'}), name: ['内务府官员（虚构）', 'A palace official (imagined)']},
    people: [{who: C.qing, n: 8, path: [[3, 160], [3, 122], [3, 60], [10, 40], [-10, 40], [-3, 60], [-3, 122], [-3, 160]]}, {who: C.qing, n: 10, pts: [[-14, 46], [-14, 52], [-14, 58], [-14, 64], [-14, 70], [14, 46], [14, 52], [14, 58], [14, 64], [14, 70]], act: 'idle'}, {who: C.mingSoldier, n: 4, pts: [[-6, 141], [6, 141], [-9, 38], [9, 38]], act: 'idle', prop: 'spear'}, {who: C.emperor, n: 1, pts: [[0, -12]], act: 'sit', y: 9.8, face: 0, say: [['平身。', 'You may rise.'], ['今日有何奏报？', 'What report do you bring today?']]}, {who: C.qing, n: 3, pts: [[-30, 80], [28, 30], [-34, 20]], act: 'sweep', prop: 'broom'}, {who: C.qing, n: 3, at: [0, 14, 8], y: 8.6}],
    animals: [{k: 'cat', n: 4, at: [30, 40, 12]}, {k: 'horse', n: 2, at: [-30, 170, 6]}],
    birds: [{n: 30, at: [0, 40], r: 80, h: 34, color: '#1c1c22'}],
    stops: [
      stop(1, 150, [0, 14, 130], ['午门方向', 'The great gate'], ['紫禁城南北约 961 米、东西约 753 米。这里只复原中轴一段并做了压缩。', 'The real palace is about 961 by 753 m. Only part of the central line is shown, compressed.'], 0),
      stop(3, 60, [0, 18, -5], ['中轴与三大殿', 'The central line'], ['主要大殿都在南北中轴线上，建在三层汉白玉台基上。', 'The main halls stand on one north–south line, on a three-tier white marble terrace.'], 0),
      stop(1, 8, [0, 12, -12], ['太和殿内', 'Inside the throne hall'], ['皇帝的宝座在大殿中央。走上台阶进殿看看。', 'The throne sits at the middle of the great hall. Go up and in.'], 0, 8.6),
      stop(-30, 20, [-72, 5, 20], ['两侧宫院', 'The side courts'], ['两边是成片的院落。传说有 9999 间半房；现代统计因算法不同，约 8700 到 9400 间。', 'Courtyards spread on both sides. Legend says 9,999 and a half rooms; modern counts run from about 8,700 to 9,400.'], 1),
    ],
    roles: [
      carry(['送奏折的太监', 'Memorial runner'], ['把奏折送进大殿。', 'Take the reports into the hall.'], one(C.qing, {female: false, hat: 'cap'}), ['送到', 'Delivered'], 'basket', [-10, 60], [0, -4, 8.6], ['奏折呈上了！', 'The reports are presented!']),
      work(['扫院人', 'Courtyard sweeper'], ['把广场打扫干净。', 'Sweep the great court.'], one(C.qing, {female: false, wear: 'robe', hat: 'cap'}), ['打扫', 'Swept'], [[-22, 60], [20, 90], [-8, 110]], ['扫一扫', 'Sweep'], 'sweep', ['广场干干净净！', 'The court is spotless!'], 'knock', 'broom'),
    ],
    real: ['中轴布局、黄瓦红墙和三层台基是真的；建筑数量、比例大幅简化，人物和场景是想象。', 'The axis, yellow tiles, red walls and three-tier terrace are real. Number and proportion of buildings are much reduced; people and scenes are imagined.'],
  }),
  potala: site('potala', {
    when: ['约公元 1695 年以后 · 复原', 'after 1695 · reconstruction'], hour: 9.8, weather: ['clear', 'snow', 'cloudy', 'fog'], surface: 'stone', deck: 'stone',
    ground: {mat: 'dirt', color: '#b4a078', y: -1.1}, spawn: [6, 196, .2], limit: 260, env: {birds: true, wind: .24}, shadow: 70, run: 10, fog: .0008,
    plants: [{k: 'pine', n: 90, area: [-150, 190, 70, 40]}, {k: 'pine', n: 90, area: [150, 190, 70, 40]}, {k: 'bush', n: 120, c: [0, -10], r0: 150, r1: 260}, {k: 'grass', n: 700, area: [0, 185, 90, 40]}], floor: [['rock', 200, 120, [.1, .8]]],
    build({B, r}) {
      for (let x = -52; x <= 52; x += 6.5) if (Math.abs(x) > 9) { B.cyl('paint', '#d9ad32', 1, 1, 1.9, x, -1.1, 146, 20); B.cyl('paint', '#8a2f28', 1.08, 1.08, .25, x, -.2, 146, 20); }
      for (let i = 0; i < 8; i++) { const x = -70 + i * 20; B.beam('wood', '#8a6238', [x, -1.1, 168], [x, 6, 168], .1); B.beam('wood', '#8a6238', [x + 20, -1.1, 168], [x + 20, 6, 168], .1); if (Math.abs(x + 10) > 12) for (let k = 0; k < 14; k++) B.box('cloth', ['#2f5fb0', '#f4f4f0', '#c23b2e', '#2f8a4a', '#e8b82a'][k % 5], 1.1, 1.3, .05, x + 1 + k * 1.35, 4.4 - Math.sin(k / 14 * 3.14) * .9, 168); }
      for (let i = 0; i < 30; i++) { const x = r.range(90, 190) * (i % 2 ? 1 : -1), z = r.range(120, 180); B.box('plaster', '#f0ece0', 9, 5, 7, x, -1.1, z); B.box('paint', '#5a2620', 9.4, .9, 7.4, x, 3.4, z); for (const k of [-2.4, 2.4]) B.box('plain', '#231510', 1.3, 1.8, .2, x + k, .8, z + 3.55); }
    },
    sounds: [['crowd', 0, 2, 150], ['fire', -12, 1, 176]], lamps: [[-10, 176], [10, 176], [-12, 136], [12, 136], [-30, 100, 14], [-30, 40, 34], [0, 24, 34]],
    things: [{p: [-48, 146], label: ['转经筒', 'Spin the prayer wheel'], sound: 'chime', say: ['顺时针推动，一圈又一圈。', 'Push it clockwise, round and round.']}, {p: [13.5, 146], label: ['转经筒', 'Spin the prayer wheel'], sound: 'chime', say: ['顺时针推动，一圈又一圈。', 'Push it clockwise, round and round.']}],
    hello: ['扎西德勒！', 'Tashi delek!'],
    chat: [['海拔三千六百多米，走慢一点。', 'We are above 3,600 m. Go slowly.'], ['白宫住人办事，红宫供佛和灵塔。', 'The White Palace was for living and governing, the Red for shrines and tombs.'], ['墙是夯土和石头砌的，越往上越薄。', 'The walls are stone and earth, thinner as they rise.'], ['绕山转经要按顺时针走。', 'Walk the holy circuit clockwise.']],
    guide: {who: one(C.tibetan, {female: false, wear: 'chuba', hat: 'fedora'}), name: ['向导扎西（虚构）', 'Tashi the guide (imagined)']},
    people: [{who: C.tibetan, n: 10, path: [[-60, 152], [60, 152], [62, 141], [-62, 141]], speed: .7}, {who: C.tibetan, n: 6, at: [0, 180, 16]}, {who: C.monk, n: 4, path: [[0, 140], [0, 120], [-34, 108], [-4, 96], [-34, 108], [0, 120]]}, {who: C.monk, n: 3, pts: [[-8, 20], [0, 22], [-14, 20]], act: 'sitfloor', y: 34}, {who: C.tibetan, n: 3, pts: [[-14, 176], [-9, 178], [-11, 172]], act: 'pray', face: Math.PI}],
    animals: [{k: 'ox', n: 4, at: [50, 196, 14]}, {k: 'horse', n: 2, at: [-50, 194, 10]}, {k: 'dog', n: 3, at: [20, 176, 14]}],
    birds: [{n: 20, at: [0, 60], r: 90, h: 80, color: '#22201c'}, {n: 3, at: [0, 0], r: 160, h: 160, color: '#3a2a1a', s: 3}],
    stops: [
      stop(4, 190, [0, 70, 0], ['布达拉宫', 'Potala Palace'], ['依红山而建，高约 117 米，东西长约 360 米。现存主体建于 17 世纪。', 'Built up the Red Hill, about 117 m high and 360 m long. Most of it dates from the 17th century.'], 0),
      stop(-12, 148, [-48, 2, 146], ['转经道', 'The pilgrim circuit'], ['信众绕着宫殿顺时针行走、转动经筒。', 'Pilgrims walk clockwise round the palace, spinning prayer wheels.'], 0),
      stop(1, 122, [-34, 30, 60], ['之字形石阶', 'The zig-zag stair'], ['沿石阶向上走。', 'Take the stairs upward.'], 0, -1),
      stop(-6, 26, [-4, 75, -10], ['红宫之下', 'Below the Red Palace'], ['红宫里供奉历代达赖喇嘛的灵塔。这里只做外观。', 'The Red Palace holds the tomb shrines of past Dalai Lamas. Only the outside is shown.'], 0, 34),
    ],
    roles: [
      carry(['背水人', 'Water carrier'], ['把水背上山。', 'Carry water up the hill.'], one(C.tibetan, {female: true}), ['背到', 'Delivered'], 'jar', [0, 158], [-30, 40, 34], ['水缸满了！', 'The water jars are full!'], 2),
      seek(['朝圣者', 'Pilgrim'], ['沿转经道走过四处。', 'Walk the circuit past four points.'], one(C.tibetan, {female: false}), ['走到', 'Reached'], [[-58, 152], [56, 152], [58, 141], [-58, 141]], ['转经圆满！', 'The circuit is done!'], 'staff'),
    ],
    real: ['宫殿分白宫红宫、依山高度和年代是真的；山体、台阶和建筑大幅简化，内部未做，人物是想象。', 'The White and Red palaces, hillside height and date are real. Hill, stairs and buildings are much simplified, there is no interior, and people are imagined.'],
  }),
  abusimbel: site('abusimbel', {
    when: ['约公元前 1255 年 · 复原', 'c. 1255 BC · reconstruction'], hour: 7.2, weather: ['clear', 'cloudy', 'sand'], surface: 'sand', deck: 'stone',
    ground: {mat: 'sand', color: '#d8aa6c', y: -.6}, spawn: [6, 38, .2], limit: 110, env: {birds: true}, shadow: 46, glow: [[0, -17, .1], [0, -23, .1], [0, -28.5, .1]],
    water: [{x: 0, z: 190, w: 900, d: 260, y: -1.2, color: '#3a7f8a'}],
    plants: [{k: 'palm', n: 50, area: [0, 52, 90, 4]}, {k: 'reeds', n: 120, area: [0, 59, 110, 2]}], floor: [['rock', 200, 80, [.06, .5]]],
    build({B, r}) { for (let i = 0; i < 80; i++) B.ball('sandstone', r.pick(['#c9955e', '#c08c58', '#cc9a62']), r.range(10, 20), r.range(-160, 160), r.range(-4, 12), r.range(-95, -58), 1.3, 1, 1, 2); for (const x of [-24, 24]) B.stall(x, 24, x < 0 ? Math.PI / 2 : -Math.PI / 2, r.pick(['#d9b44a', '#3a7a8a']), [{jar: '#b5653a'}, {bread: '#c99a58'}, {c: '#d5a437'}]); },
    sounds: [['crowd', 14, 1, 22]], lamps: [[-20, 14], [20, 14], [-4.6, -5], [4.6, -5]],
    hello: ['法老万岁！', 'Life to the king!'],
    chat: [['四尊大像都是拉美西斯二世自己。', 'All four giants are the king himself, Ramesses the Second.'], ['每年两天，朝阳会照进最里面的神殿。', 'On two days a year the rising sun reaches the innermost shrine.'], ['1960 年代整座庙被切块搬高，免得淹进水库。', 'In the 1960s the whole temple was cut up and moved above a new lake.'], ['脚边的小像是王室家人。', 'The small figures at his legs are the royal family.']],
    guide: {who: one(C.egyOfficial, {hat: 'headcloth', collar: '#c9a227'}), name: ['祭司卡（虚构）', 'Ka the priest (imagined)']},
    people: [{who: C.egyFolk, n: 8, at: [0, 26, 14]}, {who: C.nubian, n: 4, path: [[-30, 40], [-6, 30], [-4, 4], [-6, 30]], pose: 'carry', prop: 'basket'}, {who: C.egyWorker, n: 4, pts: [[-24, 5], [24, 5], [30, 12], [-30, 12]], act: 'hammer', prop: 'hammer'}, {who: C.egyOfficial, n: 2, pts: [[-2.4, -11.8], [2.4, -11.8]], act: 'pray', face: Math.PI, y: .1}, {who: C.child(C.egyFolk), n: 2, at: [18, 34, 6]}],
    animals: [{k: 'camel', n: 3, at: [-36, 32, 8]}, {k: 'donkey', n: 3, at: [36, 34, 8]}, {k: 'cat', n: 2, at: [6, 10, 4]}],
    birds: [{n: 20, at: [0, 60], r: 50, h: 18, color: '#f4f4f0'}],
    stops: [
      stop(4, 34, [0, 16, -10], ['四尊巨像', 'The four colossi'], ['每尊坐像约 20 米高，凿在山崖上。', 'Each seated figure is about 20 m tall, cut into the cliff.'], 0),
      stop(-7, 8, [-6.6, 4, -2], ['王室家人', 'The royal family'], ['腿边的小像包括王后奈菲尔塔利等家人。', 'The smaller figures include Queen Nefertari and others of the family.'], 0),
      stop(0, -13, [0, 6, -31], ['柱厅', 'The pillared hall'], ['走进大门：两排王像柱通向最深处。', 'Through the door, two rows of royal pillar statues lead inward.'], 0, .1),
      stop(1, -26.5, [0, 3, -31], ['至圣所', 'The sanctuary'], ['里面坐着四尊神像。约 2 月和 10 月下旬的两个清晨，阳光能照到它们。', 'Four seated gods wait here. Around late February and late October the morning sun reaches them.'], 0, .1),
    ],
    roles: [
      carry(['献礼人', 'Offering bearer'], ['把贡品送进至圣所。', 'Carry offerings into the sanctuary.'], one(C.nubian), ['送到', 'Offered'], 'basket', [22, 24], [0, -26, .1], ['众神收下了！', 'The gods have received them!']),
      work(['雕刻匠', 'Sculptor'], ['修整巨像脚边的雕刻。', 'Finish carvings at the giants’ feet.'], one(C.egyWorker, {female: false}), ['雕刻', 'Carved'], [[-18, 4], [18, 4], [0, 4]], ['敲凿', 'Carve'], 'hammer', ['完工了！', 'The work is done!'], 'knock', 'hammer'),
    ],
    real: ['巨像尺寸、阳光照入和整体搬迁是真的；内部大厅简化很多，壁画和人物是想象。', 'The colossi, the sun alignment and the 1960s move are real. The inner halls are much simplified; wall pictures and people are imagined.'],
  }),
  pisa: site('pisa', {
    when: ['约 1372 年 · 复原', 'c. 1372 · reconstruction'], hour: 15.5, surface: 'grass', deck: 'stone',
    ground: {mat: 'grass', color: '#7c9c48', y: -.3}, spawn: [8, 46, .46], limit: 120, env: {birds: true, city: true}, shadow: 40,
    plants: [{k: 'grass', n: 800, c: [0, 0], r0: 15, r1: 70}, {k: 'flower', n: 80, c: [0, 0], r0: 40, r1: 70}, {k: 'cypress', n: 30, c: [0, 0], r0: 95, r1: 120}], floor: [],
    build({B, r}) {
      for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = r.range(75, 150), x = Math.cos(a) * d, z = Math.sin(a) * d; if (x < -20 && x > -60) continue; const w = r.range(8, 14), h = r.range(7, 15); B.box('plaster', r.pick(['#e8b878', '#d8905a', '#f0d8a8', '#c97f62']), w, h, w * .8, x, -.3, z, a); B.hip('tile', '#b8583a', w, w * .8, 2.2, x, h - .3, z, a, .6, .5); for (let y = 2; y < h - 2; y += 3) for (let k = -w / 2 + 1.8; k < w / 2; k += 2.8) B.box('plain', '#2e4a3a', 1, 1.6, .15, x + Math.cos(-a) * k + Math.sin(-a) * w * .41, y, z - Math.sin(-a) * k + Math.cos(-a) * w * .41, -a); }
      for (const [x, z] of [[24, 30], [32, 18]]) B.stall(x, z, -Math.PI / 2, r.pick(['#8a2f22', '#2f5a7a']), [{bread: '#c99a58'}, {bolt: ['#8a2f28', '#35605a']}, {jar: '#b5653a'}]);
    },
    things: [{p: [0, 10.5], r: 3.4, label: ['爬楼梯上塔顶', 'Climb to the top'], to: [1.6, 6.4, 55], yaw: 3.14, pitch: -.5, say: ['真实的塔里有约 290 级螺旋台阶。', 'The real tower has about 290 spiral steps inside.']}, {p: [1.6, 6.4, 55], r: 3, label: ['下塔', 'Go down'], to: [0, 14, 0]}],
    sounds: [['crowd', 26, 1, 24]],
    hello: ['Buongiorno！', 'Buongiorno!'],
    chat: [['还没建完它就开始歪了。', 'It began to lean before it was finished.'], ['停工很多年，地基才压实，塔才没倒。', 'Long pauses let the ground settle, and that saved it.'], ['这座塔其实是旁边大教堂的钟楼。', 'It is really the bell tower of the cathedral.'], ['后来的工匠把上面几层悄悄往回修正。', 'Later builders bent the upper floors back a little.']],
    guide: {who: one(C.medieval, {female: false, wear: 'tunic', top: '#35605a', hat: 'cap'}), name: ['钟楼匠人马泰奥（虚构）', 'Matteo of the works (imagined)']},
    people: [{who: C.medieval, n: 10, at: [14, 24, 16]}, {who: C.medieval, n: 4, path: [[-22, 26], [-22, -24], [16, -20], [18, 16]]}, {who: C.medieval, n: 3, pts: [[-10, 14], [-13, 6], [-12, -8]], act: 'hammer', prop: 'hammer'}, {who: C.child(C.medieval), n: 3, at: [20, 40, 8]}],
    animals: [{k: 'donkey', n: 2, at: [-16, 34, 7]}, {k: 'dog', n: 2, at: [22, 8, 8]}],
    birds: [{n: 22, at: [0, 0], r: 30, h: 58, color: '#c8c8d0'}],
    stops: [
      stop(10, 40, [0, 30, 0], ['比萨斜塔', 'The Leaning Tower'], ['约 56 米高，现在倾斜约 4 度。', 'About 56 m high, leaning about 4 degrees today.'], 0),
      stop(0, 12, [0, 6, 0], ['塔门', 'The door'], ['走到门口按“爬楼梯上塔顶”。', 'At the door, press Climb to go to the top.'], 0),
      stop(-24, 16, [-38, 16, -6], ['大教堂', 'The cathedral'], ['塔、教堂和洗礼堂组成奇迹广场。这里的教堂是简化的。', 'Tower, cathedral and baptistry make up the Square of Miracles. The cathedral is simplified here.'], 0),
      stop(14, 4, [0, 40, 0], ['伽利略的实验', 'Galileo’s test'], ['传说伽利略在塔上同时丢下两个球，但很可能从未真的做过。', 'The story says Galileo dropped two balls from here. He very likely never did.'], 2),
    ],
    roles: [
      carry(['建塔学徒', 'Builder’s lad'], ['把石料运到塔脚。', 'Carry stone to the foot of the tower.'], one(C.medieval, {female: false}), ['运到', 'Delivered'], 'block', [24, 26], [-10, 8], ['石料够砌钟室了！', 'Enough for the bell chamber!']),
      meet(['面包小贩', 'Bread seller'], ['把面包卖给五个人。', 'Sell bread to five people.'], one(C.medieval, {female: true}), ['卖出', 'Sold'], 5, ['面包卖光了！', 'Sold out!'], 'basket'),
    ],
    real: ['高度、倾斜、建造中停工和钟楼用途是真的；周围城市和人物是想象，塔顶用“上去”按钮代替楼梯。', 'Height, lean, building pauses and its use as a bell tower are real. The town and people are imagined, and a button stands in for the stairs.'],
  }),
};

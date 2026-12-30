import * as C from './costumes.js';
import {sculpt, column} from '../models/util.js';
const TAU = Math.PI * 2;
import {stop, carry, work, seek, meet, one, site} from './util.js';

export default {
  giza: site('giza', {
    when: ['约公元前 2560 年 · 复原', 'c. 2560 BC · reconstruction'], hour: 8.5, weather: ['clear', 'cloudy', 'sand', 'fog'], surface: 'sand',
    ground: {mat: 'sand', color: '#d8b27c', y: -.4, hill: (x, z) => { const d = Math.max(0, Math.hypot(x + 80, z - 60) - 520) / 200; return d * d * 3 * (1 + Math.sin(x / 47) * Math.sin(z / 61)) - (z > 640 ? Math.min(3, (z - 640) / 12) : 0); }},
    limit: 640, spawn: [46, 205, .2], run: 14, shadow: 60,
    water: [{x: 0, z: 760, w: 2400, d: 220, y: -1.4, color: '#4a8577'}],
    env: {birds: true, wind: .14},
    plants: [{k: 'palm', n: 150, area: [0, 610, 620, 45], s: [.9, 1.5]}, {k: 'reeds', n: 220, area: [0, 648, 640, 8]}, {k: 'rock', n: 200, c: [0, 0], r0: 128, r1: 330, s: [.3, 1.6]}],
    floor: [['rock', 320, 130, [.06, .4]], ['scrub', 80, 120, [.5, 1]]],
    build({B, r, walk}) {
      /* the builders' village and the harbour */
      for (let i = 0; i < 34; i++) { const x = 150 + (i % 6) * 13 + r.range(-2, 2), z = 190 + Math.floor(i / 6) * 13 + r.range(-2, 2), w = r.range(5, 8), d = r.range(5, 8), h = r.range(2.6, 3.4); B.box('mudbrick', r.pick(['#b98a62', '#c49668', '#a87a52']), w, h, d, x, -.4, z); B.box('mudbrick', '#a87a52', w + .3, .3, d + .3, x, h - .4, z); B.box('plain', '#2c1c10', 1.1, 2, .2, x, -.4, z - d / 2 - .05); B.box('plain', '#2c1c10', .5, .5, .2, x + w / 3, 1.3, z - d / 2 - .05); if (i % 3 === 0) B.jar('#b5653a', x - w / 2 - .5, -.4, z - 1, 1.2); if (i % 5 === 1) B.awning('#d9c48a', [x - w / 2, h - .6, z - d / 2], [x + w / 2, h - .6, z - d / 2], [x + w / 2, h - 1.1, z - d / 2 - 2.6], [x - w / 2, h - 1.1, z - d / 2 - 2.6], .2); }
      for (const [x, z] of [[118, 182], [126, 194], [114, 204]]) B.stall(x, z, r.range(-.3, .3), r.pick(['#d9b44a', '#a8432b', '#3a7a8a']), [{bread: '#c99a58'}, {jar: '#b5653a'}, {c: '#7d9a3f'}]);
      /* stone yard: blocks, sledges, levers */
      for (let i = 0; i < 70; i++) B.box('ashlar', r.pick(['#e2c995', '#d5b985', '#e9d6a8']), r.range(1.2, 2), r.range(.8, 1.2), r.range(1, 1.6), 84 + (i % 10) * 3.2 + r.range(-.5, .5), -.4, 138 + Math.floor(i / 10) * 3.4, r.range(-.15, .15));
      for (const [x, z] of [[36, 160], [30, 178], [62, 150]]) { for (const k of [-.7, .7]) B.box('wood', '#7d5a36', .22, .3, 3.4, x + k, -.4, z); B.box('ashlar', '#e2c995', 1.8, 1.1, 1.8, x, -.1, z); for (const k of [-.6, .6]) B.beam('wood', '#c9b080', [x + k, .3, z - 1.2], [x + k * 1.5, .7, z - 9], .04); }
      B.box('ashlar', '#cdb384', 120, 1.6, 8, 40, -1.6, 652); B.boat(10, -1.6, 668, .05, 26, '#b98c50', '#f3ead2'); B.boat(70, -1.6, 690, -.2, 22, '#a9783f', '#efe6cc'); B.boat(-90, -1.6, 700, .12, 24, '#b98c50', '#f3ead2');
    },
    hello: ['愿你平安！', 'Peace to you!'],
    chat: [['这块石头从旁边的采石场拉来，湿沙让滑橇好走多了。', 'This block came from the quarry beside us. Wet sand makes the sledge run easier.'], ['我们按班组干活，有面包、啤酒和鱼吃。', 'We work in gangs, and we are fed bread, beer and fish.'], ['细白的外层石是用船从图拉运来的。', 'The fine white casing comes by boat from Tura.'], ['我叫我们这一队“胡夫之友”。工人常给队伍起名字。', 'Our gang calls itself Friends of Khufu. Gangs do name themselves.'], ['今天风大，小心沙子进眼睛。', 'Windy today. Mind the sand in your eyes.']],
    guide: {who: one(C.egyScribe, {hat: 'headcloth'}), name: ['书吏尼弗尔（虚构）', 'Nefer the scribe (imagined)']},
    people: [
      {who: C.egyWorker, n: 6, pts: [[34.6, 151.5], [37.4, 151.5], [28.6, 169.5], [31.4, 169.5], [60.6, 141.5], [63.4, 141.5]], act: 'haul', face: Math.PI},
      {who: C.egyWorker, n: 5, pts: [[82, 137], [89, 144], [95, 137], [101, 148], [108, 141]], act: 'hammer', prop: 'hammer'},
      {who: C.egyWorker, n: 3, path: [[70, 165], [20, 140], [50, 130], [100, 170]], prop: 'jar'},
      {who: C.egyFolk, n: 6, at: [124, 196, 16], say: [['面包刚出炉！', 'Bread, fresh from the oven!'], ['村里住的是工匠和他们的家人。', 'Craftsmen and their families live in this village.']]},
      {who: C.child(C.egyFolk), n: 3, at: [140, 186, 12]},
      {who: C.egyOfficial, n: 1, pts: [[20, 130]], act: 'idle', prop: 'staff'},
      {who: C.egyScribe, n: 2, pts: [[76, 132], [112, 188]], act: 'sitfloor'},
    ],
    animals: [{k: 'ox', n: 4, at: [50, 175, 25]}, {k: 'donkey', n: 5, at: [120, 170, 22]}, {k: 'goat', n: 7, at: [165, 175, 20]}, {k: 'camel', n: 0, at: [0, 0, 1]}, {k: 'dog', n: 2, at: [130, 200, 20]}, {k: 'cat', n: 2, at: [160, 200, 8]}],
    birds: [{n: 16, at: [0, 560], r: 120, h: 30}, {n: 5, at: [0, 0], r: 90, h: 180, color: '#3a3028', s: 2}],
    stops: [
      stop(46, 196, [0, 40, 0], ['大金字塔', 'The Great Pyramid'], ['原高约 146.6 米，底边约 230 米，约 230 万块石头。你看到的是快完工时的样子：上部已经铺上白色外层石。', 'About 146.6 m high and 230 m a side, about 2.3 million blocks. You see it near completion, the top already cased in white stone.'], 0),
      stop(56, 152, [62, 0, 148], ['拉石头的班组', 'The hauling gangs'], ['滑橇加湿沙是有依据的做法。这里的人数和动作是想象的。', 'Sledges on wetted sand have real evidence behind them. The number of people and what they do here are imagined.'], 1),
      stop(112, 178, [130, 2, 195], ['建造者的村子', 'The builders’ village'], ['考古在金字塔南面发现了面包房、住房和工匠墓。这里的房子布局是想象的。', 'South of the pyramids, digs found bakeries, housing and builders’ tombs. The layout here is imagined.'], 0),
      stop(96, 128, [140, 8, 20], ['采石场与王后金字塔', 'Quarry and queens’ pyramids'], ['东边三座小金字塔属于王室女性。大部分石灰岩就在吉萨开采。', 'The three small pyramids on the east belong to royal women. Most of the limestone was cut at Giza.'], 0),
      stop(230, 252, [330, 12, 250], ['狮身人面像', 'The Great Sphinx'], ['一般认为建于胡夫的儿子哈夫拉时期，所以在胡夫时代它还没有雕成。这里为了参观放在现在的位置附近。', 'Usually dated to Khafre, Khufu’s son, so it would not yet exist in Khufu’s day. It is shown here, near its place, for the visit.'], 2),
      stop(10, 640, [20, 0, 700], ['尼罗河港口', 'The harbour'], ['梅勒尔日记记下了用船运石头。河道今天已经远离这里。', 'The Diary of Merer records stone arriving by boat. The river channel has since moved away.'], 0, -.4),
    ],
    roles: [
      carry(['运水工', 'Water carrier'], ['把尼罗河水挑到滑橇前面，让沙子变湿。', 'Carry water to the sledges so the sand turns firm.'], one(C.egyWorker, {wear: 'kilt', hat: 'headcloth'}), ['送水', 'Water delivered'], 'jar', [70, 162], [36, 148], ['沙子湿了，滑橇好拉多了！', 'The sand is wet and the sledge slides!']),
      work(['石匠', 'Stonemason'], ['在采石场把石块敲方。', 'Square up blocks in the stone yard.'], one(C.egyWorker, {wear: 'loin'}), ['凿石', 'Blocks dressed'], [[86, 140], [96, 146], [106, 139]], ['敲一敲', 'Chisel'], 'hammer', ['三块石头合格了。', 'Three blocks pass inspection.'], 'knock', 'hammer'),
      meet(['书吏学徒', 'Scribe’s apprentice'], ['向五个人打听今天干了什么，记在纸草上。', 'Ask five people about their day and note it on papyrus.'], one(C.egyScribe), ['记录', 'Noted'], 5, ['今天的记录完成了！', 'Today’s log is complete!']),
    ],
    real: ['金字塔的尺寸、采石场、工人村、湿沙拉滑橇和船运日志有考古依据。坡道形状、村子布局、人物都是想象的。', 'The pyramid’s size, the quarries, workers’ town, wetted sand and shipping log rest on archaeology. The ramp shape, village layout and people are imagined.'],
  }),
  gardens: site('gardens', {
    when: ['约公元前 600 年 · 想象', 'c. 600 BC · imagined'], hour: 9, weather: ['clear', 'cloudy', 'sand', 'fog'], surface: 'sand', deck: 'stone',
    ground: {mat: 'sand', color: '#cfae7c'}, spawn: [-1, 87, -.02], limit: 260, env: {birds: true, wind: .08},
    water: [{x: 0, z: 118, w: 500, d: 40, color: '#4a8577'}],
    plants: [{k: 'palm', n: 70, area: [0, 92, 150, 8], s: [.8, 1.3]}, {k: 'palm', n: 60, c: [0, 0], r0: 90, r1: 200}, {k: 'reeds', n: 90, area: [0, 100, 180, 4]}, {k: 'flower', n: 60, area: [0, 58, 30, 6]}],
    build({B, r}) {
      for (let i = 0; i < 46; i++) { const a = r.range(2, 6.6), x = Math.cos(a) * r.range(95, 170), z = Math.sin(a) * r.range(95, 150); if (z > 66) continue; const w = r.range(7, 13), h = r.range(3.5, 6.5); B.box('brick', r.pick(['#b98a62', '#c49668', '#a87a52', '#c9a070']), w, h, w * .8, x, -.4, z); B.box('brick', '#d0a578', w + .4, .5, w * .8 + .4, x, h - .4, z); B.box('plain', '#2c1c10', 1.4, 2.4, .2, x, -.4, z + w * .4 + .05); }
      for (const s of [-1, 1]) { B.box('paint', '#2f5f9a', 6, 13, 6, s * 9, -.4, 70); B.box('paint', '#d9a53c', 6.4, .6, 6.4, s * 9, 12.6, 70); for (let k = -2; k <= 2; k += 2) B.box('paint', '#2f5f9a', 1.2, 1.2, 1.2, s * 9 + k, 13.2, 72.6); for (let y = 2; y < 10; y += 3) for (let k = -1.6; k <= 1.6; k += 3.2) B.box('paint', '#d9a53c', 1.4, .9, .2, s * 9 + k, y, 73.05); }
      for (const [x, z] of [[-14, 62], [16, 60]]) B.stall(x, z, r.range(-.2, .2), r.pick(['#8a3a4a', '#3a5a7a']), [{c: '#7d9a3f'}, {jar: '#b5653a'}, {bread: '#c99a58'}]);
    },
    hello: ['愿神明保佑你！', 'May the gods keep you!'],
    chat: [['水要一桶一桶提到最高层，花园才不会干。', 'Water has to be lifted to the very top or the garden dies.'], ['听说王为思念家乡青山的王后建了这花园。', 'They say the king built it for a queen who missed her green hills.'], ['谁也没找到这花园的遗迹，你就当在梦里。', 'No one has ever found these gardens. Think of this as a dream.']],
    guide: {who: one(C.babylonian, {female: true, wear: 'robe', hat: 'veil', top: '#3a5a7a'}), name: ['园丁阿玛（虚构）', 'Ama the gardener (imagined)']},
    people: [{who: C.babylonian, n: 8, at: [0, 66, 22]}, {who: C.babylonian, n: 3, at: [0, 56, 14], pose: 'carry', prop: 'jar'}, {who: C.babylonian, n: 2, pts: [[-12, 58], [18, 56]], act: 'idle'}, {who: C.babylonian, n: 4, pts: [[-22, 37.2], [20, 37.2], [-12, 30.8], [14, 24.3]], act: 'sweep', prop: 'broom', y: 7}, {who: C.child(C.babylonian), n: 3, at: [-16, 70, 10]}],
    animals: [{k: 'donkey', n: 3, at: [20, 74, 8]}, {k: 'goat', n: 5, at: [-28, 80, 10]}, {k: 'cat', n: 2, at: [14, 64, 5]}],
    stops: [
      stop(5, 74, [0, 14, 0], ['层层花园', 'The terraces'], ['古代作家说有一座层层抬高、种满树木的花园。它是否存在、在哪里，至今没有考古定论。', 'Ancient writers describe a garden raised in terraces. Whether it existed, or where, is still not settled by archaeology.'], 2),
      stop(0, 46, [0, 20, 0], ['大台阶', 'The great stair'], ['眼前的拱廊、藤蔓和台阶都是按文字描述想象的。走上去看看。', 'The arcades, vines and stairs are imagined from written descriptions. Climb up and look.'], 3),
      stop(42, -30, [42, 10, -44], ['提水轮', 'The water wheel'], ['怎样把水送到高处是个难题。水车和螺旋提水器都是后人的推测。', 'How water reached the top is the puzzle. Wheels and screw pumps are later guesses.'], 2),
      stop(2, 30.5, [0, 8, 60], ['从上面看巴比伦', 'Babylon from above'], ['蓝色釉砖的城门参考了伊什塔尔门。这里的城市布局是想象的。', 'The blue-glazed gate towers take after the Ishtar Gate. The town layout is imagined.'], 3, 11),
    ],
    roles: [
      carry(['浇花人', 'Waterer'], ['从河边提水，送到大台阶下。', 'Carry water from the river to the foot of the stair.'], one(C.babylonian, {female: false, wear: 'tunic'}), ['送水', 'Jars delivered'], 'jar', [12, 90], [4, 54], ['花园喝饱了水！', 'The garden has had its drink!']),
      seek(['采花人', 'Flower gatherer'], ['爬上各层，找到四处开花的地方。', 'Climb the terraces and find four flower beds.'], one(C.babylonian, {female: true, wear: 'robe'}), ['找到', 'Found'], [[30, 37], [-30, 30.5, 8], [0, 24.5, 12], [-18, 18, 16]], ['花束扎好了！', 'Your bouquet is tied!'], 'basket'),
    ],
    real: ['只有后世的文字描述；没有公认的遗迹。整座花园、城市和人物都是想象复原。', 'Only later written accounts exist, with no agreed remains. The garden, town and people are all imagined.'],
  }),
  zeus: site('zeus', {
    when: ['约公元前 430 年 · 复原', 'c. 430 BC · reconstruction'], hour: 10, surface: 'sand', deck: 'stone',
    ground: {mat: 'dirt', color: '#c4ac84'}, spawn: [3, 64, .04], limit: 240, glow: [[0, -12, 2], [0, 6, 2], [4, -20, 2], [-4, -20, 2]], env: {birds: true}, shadow: 50,
    plants: [{k: 'olive', n: 90, c: [0, 0], r0: 42, r1: 120}, {k: 'cypress', n: 40, c: [0, 0], r0: 60, r1: 150}, {k: 'grass', n: 500, c: [0, 0], r0: 34, r1: 90}],
    hills: {r: 420, n: 26, h: [30, 80], color: '#9aa078', green: '#6f8456', seed: 9},
    build({B, r}) {
      B.box('ashlar', '#cfc4aa', 9, 1.2, 14, 0, -.4, 46); B.box('rock', '#b8ac94', 4, 1.6, 4, 0, .8, 48);
      for (let i = 0; i < 6; i++) B.cone('paint', ['#ffb020', '#ff8a10', '#ffd040'][i % 3], .6 - i * .06, 1.6, Math.sin(i * 2) * .5, 2.4, 48 + Math.cos(i * 2) * .5, 8);
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = 38 + Math.floor(i / 2) * 7; B.box('marble', '#ded6c2', 1.6, 1.4, 1.6, s * 17, -.4, z); sculpt(B, {wear: 'loin', top: '#8a6a3a', skin: '#8a6a3a', hair: '#8a6a3a'}, {pose: i % 3 === 0 ? 'wave' : 'stand', x: s * 17, y: 1, z, h: 2.1, ry: -s * 1.57, color: '#8a6a3a', m: 'metal'}); }
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++) column(B, s * 34, -.4, -30 + j * 6, 6, .4, {c: '#e4dcc6'});
      for (const s of [-1, 1]) { B.box('ashlar', '#d2c6aa', .6, 6, 50, s * 37, -.4, -6); B.gable('tile', '#c2603c', 52, 7, 1.6, s * 35.4, 5.9, -6, Math.PI / 2, .6); }
    },
    sounds: [['fire', 0, 3, 48], ['crowd', 8, 1, 52]],
    hello: ['向宙斯致敬！', 'Honour to Zeus!'],
    chat: [['我从很远的城邦走来看奥运会。', 'I walked from a far city to see the Games.'], ['赛会期间各城邦休战，路上才安全。', 'A sacred truce protects travellers during the festival.'], ['神像的皮肤是象牙，衣袍是黄金。', 'His skin is ivory and his robe is gold.'], ['地上那池橄榄油能让象牙不开裂。', 'The pool of oil is said to keep the ivory from cracking.']],
    guide: {who: one(C.greekPriest), name: ['祭司克里昂（虚构）', 'Kleon the priest (imagined)']},
    people: [{who: C.greek, n: 9, at: [4, 52, 16]}, {who: C.greek, n: 3, pts: [[-6, 40], [7, 42], [-10, 52]], act: 'pray', face: Math.PI}, {who: C.greek, n: 4, path: [[0, 37], [0, -10], [3.5, -12], [3.5, 30], [10, 36], [10, 40]], y: 2}, {who: C.greekPriest, n: 1, pts: [[2.6, 45]], act: 'wave'}, {who: C.child(C.greek), n: 2, at: [-14, 56, 6]}],
    animals: [{k: 'ox', n: 3, at: [-24, 58, 5]}, {k: 'sheep', n: 5, at: [26, 62, 7]}, {k: 'dog', n: 1, at: [12, 58, 6]}],
    stops: [
      stop(2, 58, [0, 12, 30], ['宙斯神庙', 'The Temple of Zeus'], ['多立克柱式，正面 6 根、侧面 13 根柱子，长约 64 米。走上台阶进去。', 'A Doric temple with 6 columns by 13, about 64 m long. Go up the steps and in.'], 0),
      stop(0, -5, [0, 9, -20], ['宙斯巨像', 'The statue'], ['约 12 米高的坐像，菲迪亚斯用象牙和黄金制作。原像早已消失，样子来自古人描述和钱币。', 'About 12 m, seated, made by Pheidias of ivory and gold. It is long lost; its look comes from ancient descriptions and coins.'], 1, 2),
      stop(0, 40, [0, 3, 48], ['祭坛', 'The altar'], ['宙斯大祭坛是献祭的中心。这里的形状是想象的。', 'The great altar of Zeus was the heart of the sacrifices. Its shape here is imagined.'], 3),
      stop(14, 52, [17, 2, 52], ['冠军雕像', 'Victors’ statues'], ['奥运冠军可以在圣地立像。这里的雕像是想象的。', 'Olympic winners could set up statues in the sanctuary. These ones are imagined.'], 1),
    ],
    roles: [
      carry(['献祭人', 'Offering bearer'], ['把果篮从祭坛送到神像脚下。', 'Carry offerings from the altar to the foot of the statue.'], one(C.greek, {female: false, wear: 'chiton'}), ['献上', 'Offered'], 'basket', [5, 46], [0, -5.5], ['祭品献上了。', 'Your offerings are made.']),
      work(['殿中清扫人', 'Temple sweeper'], ['把神庙里扫干净。', 'Sweep the temple floor.'], one(C.greek, {female: true, wear: 'chiton'}), ['扫地', 'Swept'], [[3, 14, 2], [-3, 2, 2], [3, -10, 2]], ['扫一扫', 'Sweep'], 'sweep', ['神庙一尘不染。', 'The floor is spotless.'], 'knock', 'broom'),
    ],
    real: ['神庙基址和柱子尺寸有考古依据；神像已消失，外形按古代描述推测；人物和祭祀场面是想象的。', 'The temple’s plan and column sizes rest on excavation. The statue is lost and its look is inferred from ancient accounts. People and rites are imagined.'],
  }),
  artemis: site('artemis', {
    when: ['约公元前 300 年 · 复原', 'c. 300 BC · reconstruction'], hour: 16, surface: 'sand', deck: 'stone',
    ground: {mat: 'dirt', color: '#c8b08a'}, spawn: [105, 22, 1.36], limit: 320, glow: [[-34, 0, 2.4], [-10, 0, 2.4], [14, 0, 2.4]], env: {birds: true}, shadow: 60,
    plants: [{k: 'olive', n: 80, c: [0, 0], r0: 100, r1: 220}, {k: 'cypress', n: 50, c: [0, 0], r0: 95, r1: 200}, {k: 'grass', n: 400, c: [0, 0], r0: 80, r1: 140}],
    hills: {r: 520, n: 26, h: [40, 100], color: '#a09a78', green: '#6f8456', seed: 4},
    build({B, r}) {
      for (let i = 0; i < 5; i++) B.stall(86, -40 + i * 12, -Math.PI / 2, r.pick(['#a8432b', '#3a6a8a', '#d9b44a']), [{c: '#d5a437'}, {jar: '#b5653a'}, {bolt: ['#f4efe2', '#8a3a5a']}]);
      B.box('ashlar', '#d5ccb6', 8, 2, 20, 90, -.4, 24); for (let j = 0; j < 6; j++) column(B, 93, 1.6, 15 + j * 3.6, 7, .4, {order: 'ionic'});
      for (let i = 0; i < 5; i++) B.cone('paint', ['#ffb020', '#ff8a10'][i % 2], .7, 1.8, 90 + Math.sin(i * 2) * .5, 1.6, 24 + Math.cos(i * 2) * .5, 8);
    },
    sounds: [['fire', 90, 3, 24], ['crowd', 84, 1, -16]],
    hello: ['阿尔忒弥斯赐福！', 'Artemis bless you!'],
    chat: [['这些银色小神龛很受朝圣者欢迎。', 'Pilgrims love these little shrines of the goddess.'], ['柱子有 18 米高，抬头脖子都酸了。', 'The columns stand 18 m. Your neck aches looking up.'], ['老神庙被纵火烧掉后，城里人又建了这一座。', 'The old temple was burned by an arsonist, and the city built this one.']],
    guide: {who: one(C.greek, {female: true, wear: 'chiton', top: '#f4efe2', drape: '#3a6a8a'}), name: ['以弗所人达芙妮（虚构）', 'Daphne of Ephesus (imagined)']},
    people: [{who: C.greek, n: 8, at: [84, -6, 16]}, {who: C.greek, n: 4, pts: [[83.6, -40], [83.6, -28], [83.6, -16], [83.6, -4]], act: 'idle'}, {who: C.greek, n: 5, path: [[72, 0], [50, 3], [20, 3], [-20, 3], [20, -4], [50, -4]], y: 2.6}, {who: C.greekPriest, n: 1, pts: [[87, 24]], act: 'wave'}, {who: C.greek, n: 2, pts: [[80, 22], [80, 27]], act: 'pray', face: Math.PI / 2}],
    animals: [{k: 'donkey', n: 3, at: [100, -30, 10]}, {k: 'goat', n: 4, at: [105, 45, 8]}, {k: 'cat', n: 2, at: [82, 8, 6]}],
    stops: [
      stop(92, 8, [50, 14, 0], ['百柱神庙', 'A forest of columns'], ['约 127 根爱奥尼克柱，每根约 18 米高，整座建在大理石台基上。', 'About 127 Ionic columns, each about 18 m tall, on a marble platform.'], 1),
      stop(20, 0, [-40, 8, 0], ['女神像', 'The goddess'], ['以弗所的阿尔忒弥斯像样子独特，胸前挂着许多圆形饰物。它们代表什么，学者看法不一。', 'Ephesian Artemis wears rows of rounded ornaments. Scholars disagree about what they are.'], 2, 2.4),
      stop(88, -28, [86, 2, -20], ['朝圣者市集', 'The pilgrims’ market'], ['神庙吸引大量访客，城里有做纪念品的手艺人。摊位布局是想象的。', 'Visitors came from far off and craftsmen made souvenirs. The stall layout is imagined.'], 1),
      stop(84, 24, [90, 3, 24], ['祭坛', 'The altar'], ['祭坛在神庙前方。这里的样子是简化的想象。', 'An altar stood before the temple. This one is a simple imagining.'], 3),
    ],
    roles: [
      carry(['银匠学徒', 'Silversmith’s apprentice'], ['把小神像从摊位送到神庙里。', 'Take the little figurines from the stall into the temple.'], one(C.greek, {female: false, wear: 'tunic'}), ['送到', 'Delivered'], 'basket', [83, -16], [-30, 0], ['女神收下了你的礼物。', 'Your gifts are placed before the goddess.']),
      meet(['朝圣者', 'Pilgrim'], ['向五个人打听神庙的故事。', 'Hear about the temple from five people.'], one(C.greek, {female: true, wear: 'chiton'}), ['听到', 'Stories heard'], 5, ['你成了这里的常客！', 'You know the stories now!'], 'staff'),
    ],
    real: ['神庙大小与柱式有考古和古代记载依据；今天只剩一根重立的柱子。雕刻细节、神像放法、市集和人物是想象的。', 'Size and order rest on excavation and ancient writers; today one re-erected column stands. Carved detail, the statue’s setting, the market and people are imagined.'],
  }),
  mausoleum: site('mausoleum', {
    when: ['约公元前 350 年 · 复原', 'c. 350 BC · reconstruction'], hour: 9.5, surface: 'stone', deck: 'stone',
    ground: {mat: 'ashlar', color: '#d0c0a0'}, spawn: [6, 62, .08], limit: 220, env: {birds: true}, fall: -6,
    water: [{x: -200, z: 0, w: 220, d: 500, sea: true}],
    plants: [{k: 'olive', n: 30, c: [0, 0], r0: 36, r1: 60}, {k: 'cypress', n: 40, c: [0, 0], r0: 44, r1: 70}, {k: 'bush', n: 80, c: [0, 0], r0: 28, r1: 60}],
    hills: {r: 420, n: 24, h: [30, 70], color: '#a09a74', green: '#748450', seed: 12, gap: a => Math.cos(a) < -.3},
    build({B, r}) {
      for (let i = 0; i < 90; i++) { const a = r() * TAU, d = r.range(72, 150), x = Math.cos(a) * d, z = Math.sin(a) * d; if (x < -70) continue; const w = r.range(6, 11), h = r.range(3, 6); B.box('plaster', r.pick(['#f0e8d8', '#e8d8b8', '#d8b890']), w, h, w * .8, x, -.4, z); B.gable('tile', '#c2603c', w, w * .8, 1.6, x, h - .4, z, 0, .4); B.box('plain', '#4a2c18', 1.2, 2.2, .2, x, -.4, z + w * .4 + .05); }
      for (const [x, z] of [[-30, 46], [-20, 52], [26, 48]]) B.stall(x, z, r.range(-.3, .3), r.pick(['#3a6a8a', '#a8432b']), [{c: '#7d9a3f'}, {bread: '#c99a58'}, {jar: '#b5653a'}]);
      for (let i = 0; i < 4; i++) B.boat(-105 - i * 14, -.6, -50 + i * 34, r(), 14, '#8a5f36', '#f0e6cc');
    },
    sounds: [['crowd', -24, 1, 48]],
    hello: ['欢迎来哈利卡纳苏斯！', 'Welcome to Halicarnassus!'],
    chat: [['王后下令请来最好的雕刻家。', 'The queen called for the finest sculptors.'], ['以后大陵墓都被叫作“mausoleum”，就从这里来的。', 'The word mausoleum comes from this very tomb.'], ['顶上的四马战车要仰着头才看得清。', 'You have to crane to see the chariot on top.']],
    guide: {who: one(C.carian, {female: false, wear: 'coat', beard: '#1a100a'}), name: ['石雕师匹西（虚构）', 'Pythis the carver (imagined)']},
    people: [{who: C.carian, n: 8, at: [0, 46, 18]}, {who: C.carian, n: 4, at: [-26, 46, 8]}, {who: C.carian, n: 4, path: [[30, 30], [30, -30], [-30, -30], [-30, 30]]}, {who: C.carian, n: 3, pts: [[14, 34], [-12, 34], [32, 14]], act: 'hammer', prop: 'hammer'}, {who: C.child(C.carian), n: 2, at: [10, 54, 6]}],
    animals: [{k: 'donkey', n: 3, at: [34, 48, 7]}, {k: 'dog', n: 2, at: [-10, 56, 10]}, {k: 'cat', n: 3, at: [-28, 50, 5]}],
    stops: [
      stop(4, 52, [0, 26, 0], ['陵墓全貌', 'The whole tomb'], ['约 45 米高：高台基、36 根柱子的柱廊、24 级金字塔顶和顶上的战车。', 'About 45 m: a tall base, a colonnade of 36 columns, a pyramid of 24 steps and a chariot on top.'], 1),
      stop(8, 30, [0, 10, 15], ['雕刻饰带', 'The sculptures'], ['古人记载有几位著名雕刻家各负责一面。这里的人像是简化的。', 'Ancient writers name famous sculptors, one for each side. The figures here are simplified.'], 1),
      stop(-24, 40, [-26, 2, 48], ['集市', 'The market'], ['摊位和人物是想象的。', 'The stalls and people are imagined.'], 3),
      stop(-60, 0, [-120, 0, 0], ['海港', 'The harbour'], ['哈利卡纳苏斯是今天土耳其的博德鲁姆，一座海港城市。', 'Halicarnassus is today’s Bodrum in Turkey, a harbour city.'], 0),
    ],
    roles: [
      work(['雕刻师', 'Sculptor'], ['把三块石雕打磨好。', 'Finish three carvings.'], one(C.carian, {female: false, wear: 'tunic', top: '#d8c8a0'}), ['雕刻', 'Carved'], [[14, 35.4], [-12, 35.4], [33.4, 14]], ['雕一刀', 'Carve'], 'hammer', ['雕像可以装上去了！', 'The carvings are ready to raise!'], 'knock', 'hammer'),
      carry(['搬运工', 'Porter'], ['把石料从码头运到工场。', 'Haul stone from the harbour to the yard.'], one(C.carian, {female: false, wear: 'tunic'}), ['运到', 'Delivered'], 'block', [-70, 14], [-14, 36], ['石料齐了。', 'The stone is in.']),
    ],
    real: ['台基、柱数和金字塔顶的级数依据古代记载与发掘，整体外形是学者的几种复原之一。城市、人物是想象的。', 'The base, column count and 24 steps rest on ancient accounts and digging; the overall look is one of several reconstructions. Town and people are imagined.'],
  }),
  colossus: site('colossus', {
    when: ['约公元前 280 年 · 复原', 'c. 280 BC · reconstruction'], hour: 17, surface: 'stone', deck: 'stone',
    ground: {mat: 'cobble', color: '#c6b490'}, spawn: [8, -44, 2.95], limit: 210, env: {birds: true, wind: .18}, fall: -6,
    water: [{x: 0, z: 130, w: 520, d: 208, sea: true}],
    plants: [{k: 'olive', n: 40, area: [0, -90, 120, 30]}, {k: 'cypress', n: 40, area: [0, -80, 130, 40]}, {k: 'bush', n: 90, area: [0, -60, 90, 40]}],
    hills: {r: 420, n: 24, h: [30, 80], color: '#a09a74', green: '#748450', seed: 2, gap: a => Math.sin(a) > -.2},
    build({B, r}) {
      for (let i = 0; i < 80; i++) { const x = r.range(-150, 150), z = r.range(-160, -55); if (Math.abs(x - 8) < 8) continue; const w = r.range(6, 11), h = r.range(3, 7); B.box('plaster', r.pick(['#f0e8d8', '#e8d8b8', '#d8b890', '#f4f0e6']), w, h, w * .8, x, -.4, z); B.gable('tile', '#c2603c', w, w * .8, 1.6, x, h - .4, z, 0, .4); B.box('plain', '#4a2c18', 1.2, 2.2, .2, x, -.4, z + w * .4 + .05); B.box('plain', '#2f4a6a', 1, 1, .2, x + w * .26, h * .5, z + w * .4 + .05); }
      B.box('ashlar', '#c6ba9e', 190, 2.2, 6, 0, -1.4, 25); for (let i = 0; i < 24; i++) { B.jar('#b5653a', -80 + i * 7 + r.range(-2, 2), .8, 23 + r.range(-1, 1), 1.2); }
      for (const [x, z] of [[-24, -34], [-12, -38], [24, -36]]) B.stall(x, z, r.range(-.3, .3), r.pick(['#3a6a8a', '#d9b44a']), [{c: '#c8502a'}, {jar: '#b5653a'}, {bread: '#c99a58'}]);
      B.boat(40, -.6, 66, 1.4, 18, '#8a5f36', '#f0e6cc'); B.boat(-50, -.6, 90, -.4, 22, '#8a5f36', '#e8d8b0');
    },
    sounds: [['crowd', -16, 1, -36], ['sea', 30, 0, 26]],
    hello: ['海风好啊！', 'Fair winds!'],
    chat: [['这座像是用打败围城后留下的军械换钱造的。', 'They paid for him by selling the siege gear the enemy left behind.'], ['里面是铁架和石头，外面包青铜。', 'Inside are iron bars and stone; outside, bronze.'], ['他没有跨在港口上，那是后人想出来的。', 'He did not straddle the harbour. That is a later fancy.']],
    guide: {who: one(C.greek, {female: false, wear: 'chiton', beard: '#2a180c'}), name: ['水手尼科（虚构）', 'Niko the sailor (imagined)']},
    people: [{who: C.greek, n: 7, at: [0, -28, 16]}, {who: C.greek, n: 3, pts: [[-24, -31.6], [-12, -35.6], [24, -33.6]], act: 'idle'}, {who: C.greek, n: 4, path: [[-60, 18], [60, 18]], pose: 'carry', prop: 'jar'}, {who: C.greek, n: 2, pts: [[-30, 20], [34, 20]], act: 'haul', face: 0}, {who: C.child(C.greek), n: 2, at: [20, -20, 8]}],
    animals: [{k: 'donkey', n: 3, at: [34, -28, 8]}, {k: 'cat', n: 3, at: [-30, 18, 6]}, {k: 'dog', n: 1, at: [6, -30, 8]}],
    stops: [
      stop(6, -30, [0, 26, 0], ['太阳神巨像', 'The Colossus'], ['约 33 米高的青铜像，立在港口边的台座上。原像约公元前 226 年地震倒塌。', 'A bronze about 33 m high on a pedestal by the harbour. It fell in an earthquake around 226 BC.'], 0),
      stop(30, 14, [12, 2, 40], ['港口', 'The harbour'], ['“跨在港口上、船从胯下过”是中世纪以后的想象，工程上做不到。', 'The picture of ships sailing between its legs is a later invention and could not have stood.'], 0),
      stop(-18, -30, [-12, 2, -38], ['码头市集', 'The quay market'], ['罗得岛是繁忙的贸易港。摊位和人物是想象的。', 'Rhodes was a busy trading port. Stalls and people are imagined.'], 1),
      stop(0, -10, [0, 16, 0], ['台座脚下', 'At his feet'], ['姿势没有可靠图像，高举火炬是现代常见画法，这里只是一种推测。', 'No sure image shows his pose. The raised arm is a common modern drawing, only a guess.'], 2),
    ],
    roles: [
      carry(['码头工', 'Dock worker'], ['把陶罐从船边搬到市集。', 'Carry jars from the quay to the market.'], one(C.greek, {female: false, wear: 'tunic'}), ['搬到', 'Jars carried'], 'jar', [30, 19], [-16, -34], ['货都上岸了！', 'The cargo is ashore!']),
      work(['铜匠', 'Bronzesmith'], ['敲打三处铜片。', 'Hammer three bronze plates into place.'], one(C.greek, {female: false, wear: 'tunic', belt: '#3a2a1c'}), ['敲打', 'Plates fitted'], [[7, 9], [-7, 9], [0, -9]], ['敲铜片', 'Hammer'], 'hammer', ['铜皮合上了。', 'The bronze skin is fitted.'], 'chime', 'hammer'),
    ],
    real: ['巨像存在、约 33 米高、地震倒塌有古代记载；样子、姿势、确切位置都不知道，是想象。', 'Ancient writers record the statue, its height of about 33 m and its fall. Its look, pose and exact site are unknown and imagined here.'],
  }),
  pharos: site('pharos', {
    when: ['约公元前 250 年 · 复原', 'c. 250 BC · reconstruction'], hour: 16.6, surface: 'stone', deck: 'stone',
    ground: {mat: 'sand', color: '#c9b088', y: -1.2}, spawn: [3, 112, .03], limit: 190, env: {birds: true, wind: .24}, fall: -4,
    water: [{x: 0, z: 0, w: 900, d: 900, y: -.6, sea: true}],
    floor: [['rock', 80, 40, [.2, .9]]], plants: [{k: 'palm', n: 0}],
    build({B, r}) {
      B.box('ashlar', '#c6ba9e', 16, 1.8, 14, 0, -1.4, 126);
      for (const s of [-1, 1]) for (let z = 30; z < 130; z += 8) B.cyl('ashlar', '#d8cfb4', .45, .55, 1.4, s * 6.4, 2.6, z, 12);
      for (let i = 0; i < 4; i++) B.boat(-70 + i * 46, -1.2, 70 + (i % 2) * 40, r() * 3, 16, '#8a5f36', '#f0e6cc');
      B.box('wood', '#7d5a36', 3, 1.2, 2, 4.5, 2.6, 100); B.jar('#b5653a', -4.6, 2.6, 96, 1.3); B.jar('#a9582f', -4.2, 2.6, 98, 1);
    },
    lamps: [[-5.4, 110], [5.4, 90], [-5.4, 70], [5.4, 50], [-3, 18, 8], [3, 18, 8]],
    things: [{p: [0, 17, 8], label: ['上灯塔', 'Climb to the lantern'], to: [0, 7, 94.4], yaw: 3.14, pitch: -.3, say: ['这是塔顶灯室下的平台。夜里这里燃火引航。', 'The platform under the lantern. A fire burned here at night to guide ships.']}, {p: [0, 7, 94.4], label: ['下塔', 'Go down'], to: [0, 19, 8]}],
    sounds: [['sea', -20, 0, 80], ['fire', 0, 96, 0]],
    hello: ['一路顺风！', 'Safe harbour!'],
    chat: [['夜里这火光在海上很远就看得见。', 'At night the fire shows far out to sea.'], ['燃料要一趟趟运上去。', 'Fuel has to be carried up, trip after trip.'], ['“Pharos”后来在好几种语言里就是灯塔的意思。', 'Pharos became the word for lighthouse in several languages.']],
    guide: {who: one(C.greek, {female: false, wear: 'chiton', top: '#a8553a'}), name: ['守灯人菲隆（虚构）', 'Philon the keeper (imagined)']},
    people: [{who: C.greek, n: 5, path: [[2, 120], [2, 44], [-2, 44], [-2, 120]], y: 3}, {who: C.greek, n: 3, at: [0, 126, 5], y: 2}, {who: C.greek, n: 3, path: [[-14, 20], [14, 20], [14, 16], [-14, 16]], y: 8, pose: 'carry', prop: 'basket'}, {who: C.greek, n: 1, pts: [[5, 94.4]], act: 'idle', y: 7}],
    animals: [{k: 'donkey', n: 2, at: [0, 122, 4], y: 2}],
    birds: [{n: 26, at: [0, 0], r: 60, h: 60, color: '#e8e8ea'}, {n: 8, at: [0, 90], r: 30, h: 12, color: '#f0f0f0'}],
    stops: [
      stop(2, 92, [0, 55, 0], ['亚历山大灯塔', 'The Lighthouse'], ['三段式高塔：方形、八角形、圆形。高度常说约 100 米以上，确切数字不确定。', 'Three stages: square, eight-sided, round. Usually put above 100 m, though the exact height is uncertain.'], 1, 3),
      stop(0, 44, [0, 16, 0], ['入口坡道', 'The ramp up'], ['后世记载说要经过一条高坡道进塔。', 'Later accounts say a raised ramp led to the door.'], 1, 3),
      stop(0, 18, [0, 90, 0], ['塔脚', 'At the foot'], ['走到门口按“上灯塔”，可以到顶上看海。', 'At the door, press Climb to go up and look over the sea.'], 3, 8),
      stop(3, 124, [-30, 0, 100], ['港口', 'The harbour'], ['灯塔立在港口的法罗斯岛上，今天原址是一座中世纪城堡。', 'It stood on Pharos island in the harbour. A medieval fort stands there now.'], 0, 2),
    ],
    roles: [
      carry(['送柴人', 'Fuel carrier'], ['把柴火从码头运到塔门口。', 'Carry fuel from the quay to the door.'], one(C.greek, {female: false, wear: 'tunic'}), ['送到', 'Loads delivered'], 'basket', [3, 122], [3, 19], ['今晚的火够烧了！', 'Enough fuel for tonight!'], 2),
      seek(['守望人', 'Lookout'], ['在塔脚四角察看来船。', 'Watch for ships from all four corners.'], one(C.greek, {female: false, wear: 'chiton'}), ['察看', 'Checked'], [[19, 19, 8], [-19, 19, 8], [-19, -19, 8], [19, -19, 8]], ['海面平安。', 'All quiet at sea.'], 'spear'),
    ],
    real: ['灯塔确实存在并立了一千多年；分段外形来自古代钱币与记载，细节、雕像和人物是想象的。', 'The tower stood for well over a thousand years. Its stages come from coins and writers; details, statues and people are imagined.'],
  }),
};

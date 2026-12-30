import {Viewer} from '../src/viewer.js';
import {MODELS} from '../src/models/index.js';
const v = new Viewer(), c = new Viewer({alpha: true});
window.ids = Object.keys(MODELS);
const VIEWS = {giza: {yaw: .72, pitch: .12, zoom: .82, aim: .42}};
window.shot = (id, w, h) => v.snapshot(id, w, h, VIEWS[id]);
window.cut = id => c.cutout(id);

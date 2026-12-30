/* node render.mjs <bundle.js> <outdir> <mode: shot|cut|both> [ids...] */
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const [bundle, out, mode, ...only] = process.argv.slice(2);
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
await p.setContent('<body></body>'); await p.addScriptTag({content: fs.readFileSync(bundle, 'utf8')});
const ids = only.length ? only : await p.evaluate(() => window.ids);
const meta = {};
for (const id of ids) {
  try {
    if (mode !== 'cut') { const u = await p.evaluate(i => window.shot(i, 640, 440), id); fs.writeFileSync(`${out}/${id}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
    if (mode !== 'shot') { const r = await p.evaluate(i => window.cut(i), id); fs.writeFileSync(`${out}/${id}-cut.png`, Buffer.from(r.url.split(',')[1], 'base64')); meta[id] = [+r.w.toFixed(1), +r.h.toFixed(1)]; }
  } catch (e) { console.log('FAIL', id, e.message.slice(0, 300)); }
}
fs.writeFileSync(`${out}/cuts.json`, JSON.stringify(meta));
await b.close();

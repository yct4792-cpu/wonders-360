/* node tools/walk.mjs <script.mjs> : open the built page in headless chromium at phone size and run steps */
import {createRequire} from 'module';
import path from 'path';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('pageerror ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warn') && !/ERR_TUNNEL|GPU stall/.test(m.text())) errs.push(m.type() + ' ' + m.text().slice(0, 300)); });
const W = +process.env.W || 390, H = +process.env.H || 780;
await p.setViewport({width: W, height: H, hasTouch: true, isMobile: true});
const sleep = ms => new Promise(r => setTimeout(r, ms));
await p.goto('file://' + process.cwd() + '/dist/wonders-360.html'); await sleep(1500);
const api = {p, sleep, errs,
  shot: n => p.screenshot({path: `build/${n}.png`}),
  go: async h => { await p.evaluate(h => { location.hash = h; }, h); await sleep(600); },
  click: s => p.evaluate(s => document.querySelector(s).click(), s),
  enter: async (id, ms = 5000) => { await p.evaluate(h => { location.hash = h; }, id === 'lab' ? 'build' : 'w-' + id); await sleep(500); await p.evaluate(() => document.querySelector('[data-walk]').click()); await p.waitForFunction(() => { const l = document.querySelector('.wload'); return l && (l.hidden || /无法|could not/.test(l.textContent)); }, {timeout: 300000}); await sleep(ms); },
};
const mod = await import(path.resolve(process.argv[2]));
await mod.default(api);
console.log(errs.length ? [...new Set(errs)].slice(0, 20).join('\n') : 'no errors');
await b.close();

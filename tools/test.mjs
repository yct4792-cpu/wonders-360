import {createRequire} from 'module';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
const errs = [];
p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ' ' + m.text().slice(0, 200)); });
await p.setViewport({width: 390, height: 780, hasTouch: true, isMobile: true});
const sleep = ms => new Promise(r => setTimeout(r, ms));
await p.goto('file://' + process.cwd() + '/dist/wonders-360.html'); await sleep(4000);
const go = async (h, ms = 2000) => { await p.evaluate(h => { location.hash = h; }, h); await sleep(ms); };
const shot = n => p.screenshot({path: `build/t-${n}.png`});
const over = () => p.evaluate(() => { const v = document.querySelector('#view'); return v.scrollWidth - v.clientWidth; });
await shot('home'); console.log('home', await over());
await go('build', 3000); await shot('lab-straight');
const scrollTo = async sel => { await p.evaluate(s => document.querySelector(s).scrollIntoView({block: 'start'}), sel); await sleep(600); };
for (const m of ['zigzag', 'spiral', 'internal', 'edge', 'lever', 'pulley', 'hydraulic', 'aliens']) { await p.evaluate(m => document.querySelector(`[data-m="${m}"]`).click(), m); await sleep(900); await scrollTo('#st'); await sleep(900); await shot('lab-' + m); }
await scrollTo('#mOut'); await shot('lab-text');
await p.evaluate(() => { document.querySelector('#yrs').scrollIntoView({block: 'center'}); }); await sleep(500); await p.click('#quiz [data-a="0"]'); await sleep(400); await shot('lab-quiz'); console.log('build', await over());
await go('all'); await shot('all'); console.log('all', await over());
await go('w-petronas', 3000); await shot('detail'); await p.evaluate(() => { document.querySelector('#view').scrollTop = 900; }); await sleep(500); await shot('detail2'); console.log('detail', await over());
await go('compare'); await shot('compare'); console.log('compare', await over());
await go('map'); await shot('map'); await p.evaluate(() => document.querySelector('[data-rg="me"]').click()); await p.evaluate(() => document.querySelector('[data-pin="petra"]').dispatchEvent(new MouseEvent('click', {bubbles: true}))); await sleep(500); await shot('map2'); console.log('map', await over());
const ids = await p.evaluate(() => Object.keys(window.CUTS));
for (const id of ids) { await go('w-' + id, 500); const o = await over(); if (o) console.log('overflow', id, o); const ok = await p.evaluate(() => !!document.querySelector('canvas.gl')); if (!ok) console.log('no canvas', id); }
await go('w-giza', 2500); await p.click('[data-lang="en"]'); await sleep(2500); await shot('en'); await p.click('#bWiki'); await sleep(600); await shot('wiki'); await p.click('#pClose');
console.log(ids.length, 'checked;', errs.length ? [...new Set(errs)].slice(0, 15).join('\n') : 'no errors');
await b.close();

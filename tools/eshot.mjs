/* node tools/eshot.mjs entry.js outprefix : bundle an entry, call window.shot() in headless chromium, save the PNGs */
import {createRequire} from 'module';
import fs from 'fs';
import {execFileSync} from 'child_process';
const require = createRequire(process.env.NODE_MODULES + '/');
const chromium = (await import(require.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(require.resolve('puppeteer-core'))).default;
const [entry, out] = process.argv.slice(2);
execFileSync(process.env.NODE_MODULES + '/.bin/esbuild', [entry, '--bundle', '--format=iife', '--charset=utf8', '--outfile=/tmp/e.js', '--log-level=warning'], {stdio: 'inherit'});
const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], headless: true, protocolTimeout: 900000});
const p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text().slice(0, 300)));
await p.setContent('<body style="margin:0"></body>'); await p.addScriptTag({content: fs.readFileSync('/tmp/e.js', 'utf8')});
const r = await p.evaluate(() => window.shot());
[].concat(r).forEach((u, i) => fs.writeFileSync(`${out}${i}.png`, Buffer.from(u.split(',')[1], 'base64')));
await b.close();

# 奇迹 360 · Wonders 360

Encyclopedia of 36 ancient and modern wonders plus a pyramid building lab: 37 walk-in 3D scenes with people, roles, tours,
lifts, day/night, weather and sound, plus turnable models, size comparison, map. Chinese, English or both. Installable.

- `dist/wonders-360.html`: everything in one file (built; this is what the claude.ai page shows). `docs/`: the installable phone app (needs an https host).
- `data/wonders.js`: all text. `src/sites/*.js`: the walk-in scenes. `src/walk/`: the walk engine (`human.js` = people and
  their clothes). `src/models/*.js`: the 3D models. `src/lab.js`, `src/viewer.js`, `src/app.js`, `src/kit.js`.
- `data/people/`: realistic people and movements converted from Microsoft Rocketbox (MIT, (c) 2020 Microsoft;
  github.com/microsoft/Microsoft-Rocketbox). Rebuild with `tools/people.py <downloaded files> data/people` (needs `bpy`,
  pillow, numpy). The licence text is shown on the page under the accuracy note.

## Change something
`npm i three@0.169.0 esbuild@0.24.0 world-atlas@2 topojson-client@3 @sparticuz/chromium puppeteer-core`, set
`NODE_MODULES` and `NODE_PATH`. `python3 -I tools/build.py` (add `--thumbs` after changing a model), then
`node tools/test.mjs`; `node tools/walk.mjs <script>` drives the walk-in scenes.

## Not checked, and where it falls short
Not tried on a real phone. Statues and far seated crowds are still simple shapes; period clothes are built over modern
bodies and there is a limited set of faces; no child figures; scenery is simplified. Main figures were spot-checked online
on 30 Dec 2026 (several not: e.g. Parthenon statue height); the rest of the text was written by AI and not checked line by
line. Wikipedia, photo and map pop-ups could not be tested where built.

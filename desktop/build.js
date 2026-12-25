// Copies the browser game into desktop/game and swaps the Google fonts for bundled files.
const fs = require('fs'), path = require('path');
const from = path.join(__dirname, '..'), to = path.join(__dirname, 'game');
const FILES = ['index.html', 'style.css', 'card-back.svg', 'sim.js', 'flavor.js', 'art.js', 'audio.js', 'arena.js', 'game.js', 'three.core.min.js', 'three.module.min.js', 'audio'];
const FONTS = { grandstander: 'Grandstander', nunito: 'Nunito' };

for (const f of FILES) fs.cpSync(path.join(from, f), path.join(to, f), { recursive: true });

for (const f of ['pad.js', 'achievements.js', 'desktop.css']) fs.copyFileSync(path.join(__dirname, f), path.join(to, f));
for (const d of ['achievements', 'fonts']) fs.mkdirSync(path.join(to, d), { recursive: true });
for (const a of require('./achievements')) fs.copyFileSync(path.join(__dirname, 'steam', 'achievements', `${a.id}_ACHIEVED.png`), path.join(to, 'achievements', `${a.id}_ACHIEVED.png`));

let css = '';
for (const [id, name] of Object.entries(FONTS)) {
  const pkg = path.join(__dirname, 'node_modules', '@fontsource', id);
  fs.copyFileSync(path.join(pkg, 'LICENSE'), path.join(to, 'fonts', `${name}-LICENSE.txt`));
  for (const w of [600, 800]) for (const set of ['latin-ext', 'latin']) {
    const f = `${id}-${set}-${w}-normal.woff2`;
    fs.copyFileSync(path.join(pkg, 'files', f), path.join(to, 'fonts', f));
    const range = set === 'latin' ? 'unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;' : 'unicode-range:U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF;';
    css += `@font-face{font-family:${name};font-style:normal;font-weight:${w};font-display:block;src:url(${f}) format("woff2");${range}}\n`;
  }
}
fs.writeFileSync(path.join(to, 'fonts', 'fonts.css'), css);

let html = fs.readFileSync(path.join(to, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
html = html.replace(/<link rel="preconnect"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
html = html.replace('<link rel="stylesheet" href="style.css">', '$&\n<link rel="stylesheet" href="desktop.css">').replace('<script type="module" src="game.js">', '<script src="achievements.js"></script>\n<script src="pad.js"></script>\n$&');
if (!html.includes('desktop.css') || !html.includes('pad.js')) throw Error('index.html changed, so the desktop files were not added');
if (/https?:/.test(html) || !html.includes('fonts/fonts.css')) throw Error('index.html still loads something from the web');
fs.writeFileSync(path.join(to, 'index.html'), html);

const v = /const VERSION = (\d+);/.exec(fs.readFileSync(path.join(to, 'game.js'), 'utf8'))[1];
const pkg = path.join(__dirname, 'package.json'), j = JSON.parse(fs.readFileSync(pkg, 'utf8'));
if (j.version !== `${v}.0.0`) { j.version = `${v}.0.0`; fs.writeFileSync(pkg, JSON.stringify(j, null, 2) + '\n'); }
console.log(`Game version ${v} copied to desktop/game`);

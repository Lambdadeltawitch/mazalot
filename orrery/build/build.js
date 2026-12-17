// Assembles ../orrery.html. Run from anywhere:  node build/build.js
// The UI script is src/ui.js (already patched and generalised; no personal chart data).
// The place list is not rebuilt here: the block between the CITIES markers in the current orrery.html is kept
// (rebuild it with build-cities.py). The page is written to a temp file and renamed, so it is never half-written.
const { fs, D, OUT } = require('./common.js');
const S = f => fs.readFileSync(D + '/src/' + f, 'utf8');
const script1 = S('astronomy-engine.html').trimEnd();   // Astronomy Engine by Don Cross (MIT), verbatim
if (!script1.startsWith('<script>') || !script1.endsWith('</script>')) throw new Error('astronomy block tags');
let head = S('head.html');
head = head.replace('</style>', () => S('extra.css') + '</style>');
const eng = S('engine.js');
const content = S('content.json').trim();
JSON.parse(content);
const ui = fs.readFileSync(D + '/src/ui.js', 'utf8').trimEnd();
if (!ui.startsWith('<script>') || !ui.endsWith('</script>')) throw new Error('ui tags');
let cities = '/*CITIES-BEGIN*/window.CITIES=null;/*CITIES-END*/';
try { const old = fs.readFileSync(OUT, 'utf8'), a = old.indexOf('/*CITIES-BEGIN*/'), b = old.indexOf('/*CITIES-END*/'); if (a >= 0 && b > a) cities = old.slice(a, b + '/*CITIES-END*/'.length); } catch (e) { }
const out = head.trimEnd() + '\n' + script1 + '\n<script>\n' + eng.trim() + '\n</script>\n<script>window.CONTENT = ' + content.replace(/<\/script/gi, '<\\/script') + ';</script>\n<script>' + cities + '</script>\n' + ui + '\n</body>\n</html>\n';
fs.writeFileSync(OUT + '.tmp', out);
fs.renameSync(OUT + '.tmp', OUT);
console.log('written', out.length, cities.includes('window.CITIES=null') ? 'WARNING: no place list kept, run build-cities.py' : 'place list kept');

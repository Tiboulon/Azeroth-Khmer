// Prépare la version servie en ligne : le code en un fichier (dist/app.js), les données en un fichier (dist/data.json),
// et dans sw.js la liste des fichiers avec leur empreinte (le téléphone ne télécharge que ce qui a changé).
//   npm i --no-save esbuild@0.28.2      (une fois)
//   node tools/build.mjs                construit
//   node tools/build.mjs --check        dit seulement si la construction est à jour (code 1 sinon)
// Sur le PC (http://localhost), l'appli lit les sources js/ et data/ : rien à construire pour travailler.
// En ligne, .github/workflows/build.yml relance ce script à chaque envoi : impossible de publier une version à moitié faite.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = p => path.join(ROOT, p), read = p => fs.readFileSync(at(p));
let esbuild; for (const from of [ROOT + '/', '/home/claude/work/', process.cwd() + '/']) try { esbuild = createRequire(from)('esbuild'); break; } catch { }
if (!esbuild) { console.error('esbuild manque : npm i --no-save esbuild@0.28.2'); process.exit(2); }
const check = process.argv.includes('--check'), sha = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12), walk = d => fs.readdirSync(at(d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]).sort();

// le code : un seul fichier, noms de fonctions gardés (les rapports de bug restent lisibles)
const js = Buffer.from((await esbuild.build({ entryPoints: [at('js/main.js')], bundle: true, write: false, format: 'esm', target: 'esnext', charset: 'utf8', minifyWhitespace: true, minifySyntax: true, legalComments: 'none', banner: { js: '// Azeroth Khmer, fichier construit par tools/build.mjs : modifier js/, pas ici. Icônes : game-icons.net (Lorc, Delapouite et contributeurs), CC BY 3.0' } })).outputFiles[0].contents);
// les données : tout data/, sauf la page de relecture (à part) et le journal des versions, qui change à chaque envoi :
// ainsi une mise à jour sans nouvelle leçon ne redemande pas les données
const pack = {}; walk('data').filter(p => p.endsWith('.json') && !['data/relecture.json', 'data/changelog.json', 'data/autres_voix.json'].includes(p)).forEach(p => pack[p] = JSON.parse(read(p)));
const data = Buffer.from(JSON.stringify(pack));

const out = { 'dist/app.js': js, 'dist/data.json': data }, has = p => fs.existsSync(at(p)), get = p => out[p] || read(p);
// toujours là, même hors ligne ; le reste (montures…) se garde à la première utilisation
const CORE = ['css/app.css', 'dist/app.js', 'dist/data.json', 'data/changelog.json', 'manifest.webmanifest', ...walk('fonts').filter(p => p.endsWith('.woff2')), 'icons/logo-180.png', 'icons/logo-192.png', 'img/logo.webp', 'img/bg-n.webp', 'img/bg-a.webp', 'img/bg-h.webp', 'img/mounts/base-A.webp', 'img/mounts/base-H.webp', ...walk('img/race').filter(p => p.endsWith('.webp'))];
const LAZY = [...walk('img'), ...walk('icons')].filter(p => !CORE.includes(p) && p !== 'img/apercu.jpg');
const miss = CORE.filter(p => !out[p] && !has(p)); if (miss.length) { console.error('absents :', miss); process.exit(1); }
const table = L => Object.fromEntries(L.map(p => [p, sha(get(p))])), core = table(CORE), lazy = table(LAZY), build = sha(JSON.stringify([core, lazy]));
let html = read('index.html').toString().replace(/build: '[^']*', size: \[[^\]]*\]/, `build: '${build}', size: [${js.length}, ${data.length}]`); out['index.html'] = Buffer.from(html); core['index.html'] = sha(out['index.html']);
const show = o => '{\n' + Object.entries(o).map(([k, v]) => `  '${k}': '${v}'`).join(',\n') + '\n}';
out['sw.js'] = Buffer.from(read('sw.js').toString().replace(/\/\*<\*\/[\s\S]*?\/\*>\*\//, () => `/*<*/\nconst BUILD = '${build}';\nconst CORE = ${show(core)};\nconst LAZY = ${show(lazy)};\n/*>*/`));
const old = Object.keys(out).filter(p => !has(p) || !read(p).equals(out[p]));
if (check) { console.log(old.length ? 'À reconstruire : ' + old.join(', ') : `Construction à jour (${build})`); process.exit(old.length ? 1 : 0); }
fs.mkdirSync(at('dist'), { recursive: true }); old.forEach(p => fs.writeFileSync(at(p), out[p]));
console.log(`dist ${build} : code ${(js.length / 1024).toFixed(0)} Ko, données ${(data.length / 1024).toFixed(0)} Ko, ${CORE.length + 1} fichiers gardés, ${LAZY.length} à la demande${old.length ? ' · changés : ' + old.join(', ') : ' · rien de changé'}`);

// Checks the production build in dist/ against quality-budgets.json (bundle).
// Prints one line per problem and exits 1 when there is any; prints nothing when within budget.
// Run after `npm run build`. Entry JS and CSS are what index.html loads up front; every other JS
// chunk is loaded on demand (the 3D scene) and has its own, larger budget.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const root = process.argv[2] || process.cwd();
const dist = join(root, 'dist');
const budget = JSON.parse(readFileSync(join(root, 'quality-budgets.json'), 'utf8')).bundle;
const problems = [];

if (!existsSync(join(dist, 'index.html'))) {
  console.log('dist/index.html is missing: run npm run build first');
  process.exit(1);
}

const kb = (bytes) => bytes / 1024;
const gzipKB = (file) => kb(gzipSync(readFileSync(file)).length);
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entry = new Set(
  [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]),
);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

let entryJs = 0;
let css = 0;
let images = 0;
for (const file of walk(dist)) {
  const rel = file.slice(dist.length + 1).replaceAll('\\', '/');
  const ext = extname(file);
  if (ext === '.js' && entry.has(rel)) entryJs += gzipKB(file);
  else if (ext === '.css') css += gzipKB(file);
  else if (ext === '.js') {
    const size = gzipKB(file);
    if (size > budget.lazyJsGzipKB) {
      problems.push(
        `${rel}: ${size.toFixed(1)} KB gzip, budget ${budget.lazyJsGzipKB} KB for an on-demand chunk`,
      );
    }
  } else if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(ext)) images += kb(statSync(file).size);
}

if (entryJs > budget.entryJsGzipKB) {
  problems.push(
    `JS loaded up front: ${entryJs.toFixed(1)} KB gzip, budget ${budget.entryJsGzipKB} KB`,
  );
}
if (css > budget.cssGzipKB) {
  problems.push(`CSS: ${css.toFixed(1)} KB gzip, budget ${budget.cssGzipKB} KB`);
}
if (images > budget.imagesKB) {
  problems.push(`Images in dist/: ${images.toFixed(0)} KB, budget ${budget.imagesKB} KB`);
}

for (const p of problems) console.log(p);
process.exit(problems.length ? 1 : 0);

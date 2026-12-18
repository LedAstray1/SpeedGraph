import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');

// Only the browser app is embedded, never Git files, dependencies, or personal runs.
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const name of ['index.html', 'app.js', 'style.css', 'LICENSE']) {
  cpSync(path.join(root, name), path.join(dist, name));
}
cpSync(path.join(root, 'files'), path.join(dist, 'files'), { recursive: true });
console.log('Prepared SpeedGraph web assets in dist/');

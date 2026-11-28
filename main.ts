// A working best-site-01 entry (Node 22, standard library only): the site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the judge reads (your screenshots, the
// first load's files and bytes, and your source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// The site: Nest, a household budget for a two-adult household, November 2026. A dashboard with income, spending
// and what is left; a budget page with a limit per category that the household can change; a transaction ledger
// where every dollar can be added, filtered and deleted; savings goals that take contributions; and a 50/30/20
// calculator that splits any take-home pay. All figures are real and consistent, and every control recomputes the
// same state, kept in the browser's local storage.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The site must be complete before it is handed in: the page, its modules and styles,
// and at least three screenshots of it running.
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');
for (const f of ['index.html', 'main.js', 'views.js', 'data.js', 'style.css']) {
  if (!existsSync(join(appDir, f))) throw new Error('app/' + f + ' is missing');
}
if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing: take 3 or 4 renders of the site first');

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in app/ or 16 MiB of app
// files, in all, or a path under app/ over 1000 bytes: app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  }),
);

// Say what was handed in, so a failed run is loud instead of silent: the site,
// its screenshots and the dossier the judge reads.
if (!existsSync(dossierPath)) throw new Error('dossier.json was not written');
console.log(`household-budget: wrote ${dossierPath} from app/ and screenshots/`);

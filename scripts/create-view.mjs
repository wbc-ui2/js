#!/usr/bin/env node
// create-view — scaffold a WBGC view folder (the `_*.js` convention).
//
//   node create-view.mjs <path/Name> [--register] [--force]
//
//   <path/Name> ONE arg: the target path whose LAST segment is the view name.
//               e.g.  src/views/Dashboard  →  creates  src/views/dashboard/
//               (the folder is the name ; the component is PascalCase + "View")
//   --register  ALSO insert the route into a router file that contains the marker
//               `// wb-views:routes` (opt-in; otherwise the snippet is just printed)
//   --force     overwrite an existing folder's files
//
// Creates  <path>/<name-lowercased>/  with: _view, _data, _init0, _init, _tracker,
// _finalAction, _methods, _watchers, _viewComps, _viewOptions  — each a STARTER with
// guidance comments. The view container is WBGC (@wbc-ui2/js); see the `testing/` pilot.
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join, relative, dirname, basename, sep } from 'node:path';

// ── args ──────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith('--')));
const positional = argv.filter((a) => !a.startsWith('--'));
if (positional.length < 1) {
  console.error('usage: node create-view.mjs <path/Name> [--register] [--force]\n  e.g.  node create-view.mjs src/views/Dashboard');
  process.exit(1);
}
// ONE combined arg `src/views/Dashboard` (preferred). The legacy two-arg `<dir> <Name>`
// form still works.
let dirArg, nameArg;
if (positional.length === 1) {
  const p = positional[0].replace(/[\\/]+$/, '');     // strip any trailing slash
  dirArg = dirname(p);                                 // 'src/views/Dashboard' → 'src/views'
  nameArg = basename(p);                               //                       → 'Dashboard'
} else {
  dirArg = positional[0];
  nameArg = positional[1];
}
const Name = nameArg.replace(/[^A-Za-z0-9]/g, '');
const Pascal = Name.charAt(0).toUpperCase() + Name.slice(1);
const compName = /view$/i.test(Pascal) ? Pascal : Pascal + 'View';   // e.g. Dashboard → DashboardView
// const folderName = Name.toLowerCase();
const folderName = Name;//.toLowerCase();
const viewDir = resolve(process.cwd(), dirArg, folderName);
const routeName = compName;
const routePath = '/' + folderName;

// ── file templates (starters with guidance; `_this` = jsAccessibility) ──────────
const files = {
  '_view.js': `// _view.js — the view ENTRY. Globs every _*.js part in this folder and hands them to
// WBGC (createView), which assembles them into one viewData and renders it through WBC.
// MUST be ESM (for import.meta.glob). \`createView\` is exported by @wbc-ui2/js — a static
// ESM import works in any bundler (do NOT use require() here: this file is ESM).
import { createView } from '@wbc-ui2/js';

// Excludes the entry files so the glob can't re-import itself.
const modules = import.meta.glob(['./**/_*.js', '!./**/_view.js', '!./**/_viewData.js'], { eager: true });

export default createView({ name: '${compName}', modules });
`,

  '_data.js': `// _data.js → viewData.data — the REACTIVE view-local state.
// Read/write from any hook or viewComps via jsAccessibility: _this._state.x  ↔  _this._s.x
// Mutate then call _this._update() to re-render (NOT inside _tracker — see _tracker.js).
module.exports = {
\t// message: 'hello',
\t// count: 0,
};
`,

  '_init0.js': `// _init0.js → viewData.init0 — the CREATED hook (runs FIRST, before the first paint;
// no DOM yet). Seed reactive state from route/store here so the first render reflects it.
// One-shot. No _this._update() needed (nothing has rendered yet).
module.exports = (_this) => {
\t// _this._s.message = 'from ' + (_this._route?.path || '');
};
`,

  '_init.js': `// _init.js → viewData.init — the MOUNTED hook (DOM ready, _this._el set). One-shot.
// Use for async fetches / focus / measuring. Mutations here are AFTER the first render,
// so call _this._update() to re-render with new values.
module.exports = (_this) => {
\t// const data = await fetch('/api/...').then(r => r.json());
\t// _this._s.items = data; _this._update();
};
`,

  '_tracker.js': `// _tracker.js → viewData.tracker — the EVERY-RENDER hook (Vue \`updated\`). Runs after
// every re-render. ⚠ DO NOT mutate reactive state it reads or call _this._update() here —
// that loops. Use it to observe/sync; for "value changed → react" use _watchers instead.
module.exports = (_this) => {
\t// console.log('rendered; state =', _this._s);
};
`,

  '_finalAction.js': `// _finalAction.js → viewData.finalAction — the BEFOREDESTROY hook (cleanup on unmount).
// Clear timers/intervals, remove listeners, cancel in-flight requests — the partner of any
// resource opened in _init / _tracker. Optional (omit the file if you have nothing to clean).
module.exports = (_this) => {
\t// clearInterval(_this._s._timer);
};
`,

  '_methods.js': `// _methods.js → viewData.methods — view-local helpers, exposed as _this._methods.
// Callable from any hook and from viewComps event handlers. Pattern: mutate _this._s, then
// _this._update().
module.exports = {
\t// increment: (_this) => { _this._s.count += 1; _this._update(); },
};
`,

  '_watchers.js': `// _watchers.js → viewData.watchers — Vue \$watch wiring. Each entry:
//   [ targetFn(_thiss), actionFn(_thiss, newVal, oldVal), ...\$watchOpts ]
// Fires ONLY on change → loop-safe to mutate state / call _this._update() inside.
export default [
\t// [ (_thiss) => _thiss._s.count, (_thiss, n, o) => { /* on change */ } ],
];
`,

  '_viewComps.js': `// _viewComps.js → viewData.viewComps — the WBC view tree WBGC renders.
// jsDive:true resolves each \`_thiss => …\` FIRST arrow against jsAccessibility (_this).
//   • _thiss => value         → resolved ONCE (static snapshot)
//   • _thiss => (h) => vnode  → re-run EACH render (reactive; after _this._update())
//   • event: _thiss => (e) => _thiss._methods.foo(_thiss)
module.exports = {
\tjsDive: true,
\toptions: {
\t\tkey: '${folderName}-view',
\t\tmeta: { title: { en: '${Pascal}' } },
\t},
\t'0heading': {
\t\tcomp: 'VRow',
\t\toptions: { class: 'text-h4 justify-center pa-4', html: '${Pascal}' },
\t},
\t// '1reactive': { comp: 'VRow', options: {
\t//   html: (_thiss) => (h) => h('span', String(_thiss._s.count)),
\t// } },
};
`,

  '_viewOptions.js': `// _viewOptions.js → viewData.viewOptions — a free-form per-view options bag your hooks
// and viewComps can read via jsAccessibility. NOT interpreted by the framework (that's
// viewComps.options). Use for feature flags / thresholds / labels.
module.exports = {
\t// debug: true,
};
`,
};

// ── write ───────────────────────────────────────────────────────────────────────
if (existsSync(viewDir) && !flags.has('--force')) {
  const clash = Object.keys(files).filter((f) => existsSync(join(viewDir, f)));
  if (clash.length) {
    console.error(`refusing to overwrite existing files in ${viewDir}: ${clash.join(', ')}\n(pass --force to overwrite)`);
    process.exit(1);
  }
}
mkdirSync(viewDir, { recursive: true });
for (const [f, body] of Object.entries(files)) writeFileSync(join(viewDir, f), body);
console.log(`✓ created view "${compName}" → ${relative(process.cwd(), viewDir)}/  (${Object.keys(files).length} files)`);

// ── route snippet (printed; inserted only with --register + marker) ──────────────
const importLine = `import ${compName} from '${('./' + relative(dirname(viewDir), viewDir).split(sep).join('/'))}/_view.js';`;
const routeLine = `  { path: '${routePath}', name: '${routeName}', component: ${compName} },`;
const snippet = `\n— Add to your router/index.{js,ts}: —\n${importLine}\n// in the routes array:\n${routeLine}\n`;

if (flags.has('--register')) {
  const routerFile = ['router/index.js', 'router/index.ts', 'src/router/index.js', 'src/router/index.ts']
    .map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p));
  const MARK = '// wb-views:routes';
  if (routerFile && readFileSync(routerFile, 'utf8').includes(MARK)) {
    let src = readFileSync(routerFile, 'utf8');
    const relImport = `import ${compName} from '${relative(dirname(routerFile), join(viewDir, '_view.js')).split(sep).join('/')}';`;
    src = relImport + '\n' + src.replace(MARK, `${MARK}\n${routeLine}`);
    writeFileSync(routerFile, src);
    console.log(`✓ registered route in ${relative(process.cwd(), routerFile)} (at marker ${MARK})`);
  } else {
    console.log(`  --register: no router file with the marker "${MARK}" found. Snippet:${snippet}`);
  }
} else {
  console.log(snippet);
}

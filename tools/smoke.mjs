// Smoke checks for the exact shipped build: module syntax, the true
// numbers in the title, no network references, and the file inventory.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { DISTRICTS, LANDMARKS } from '../game/src/districts.js';
import { TASKS } from '../game/src/tasks.js';
import { MEDALS } from '../game/src/medals.js';
import { MODES } from '../game/src/modes.js';
import { VEHICLES } from '../game/src/vehicles.js';
import { TITLE } from '../game/src/config.js';

const root = new URL('..', import.meta.url).pathname;
let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`);
  if (!ok) failures++;
};

const srcDir = join(root, 'game/src');
for (const file of readdirSync(srcDir)) {
  try {
    execFileSync(process.execPath, ['--check', join(srcDir, file)], { stdio: 'pipe' });
    check(`parses ${file}`, true);
  } catch (err) {
    check(`parses ${file}`, false, String(err.stderr || err.message));
  }
}

check('title length >= 80', TITLE.length >= 80, `${TITLE.length} chars`);
check('9 districts true', DISTRICTS.length === 9 && TITLE.includes('9 districts'));
check('36 landmarks true', LANDMARKS.length === 36 && TITLE.includes('36 landmarks'));
check('72 tasks true', TASKS.length === 72 && TITLE.includes('72 dawn tasks'));
check('144 medals true', MEDALS.length === 144 && TITLE.includes('144 medals'));
check('3 vehicles true', VEHICLES.length === 3 && TITLE.includes('3 vehicles'));
check('4 modes true', MODES.length === 4 && TITLE.includes('4 modes'));
check('every task crosses districts', TASKS.every((t) => t.from.district !== t.to.district));

const gameFiles = [];
(function walk(dir, rel) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, `${rel}${entry.name}/`);
    else gameFiles.push({ rel: `${rel}${entry.name}`, bytes: statSync(path).size });
  }
})(join(root, 'game'), 'game/');
check('game file count sane', gameFiles.length < 100, `${gameFiles.length} files`);

for (const f of gameFiles) {
  const body = readFileSync(join(root, f.rel), 'utf8');
  const network = /(https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(body) || /fetch\(|XMLHttpRequest|WebSocket/.test(body);
  check(`no network refs in ${f.rel}`, !network);
}

const shotsDir = join(root, 'screenshots');
const shots = readdirSync(shotsDir).filter((f) => /\.(jpg|png)$/.test(f));
check('3-4 screenshots', shots.length >= 3 && shots.length <= 4, shots.join(', '));
for (const shot of shots) {
  const bytes = statSync(join(shotsDir, shot)).size;
  check(`screenshot ${shot} under 256 KiB`, bytes <= 262144, `${bytes} bytes`);
}

console.log(failures ? `SMOKE FAIL (${failures})` : 'SMOKE PASS');
process.exitCode = failures ? 1 : 0;

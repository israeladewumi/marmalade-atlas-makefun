// Screenshot capture: serves game/ locally and renders the four staged
// states in headless Chrome at 1280x720, as PNGs for JPEG conversion.
//   node tools/shots.mjs   (CHROME overrides the browser binary)
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const chrome = process.env.CHROME
  || `${process.env.HOME}/workspace/tools/browsers/headless-shell/chrome-headless-shell-linux64/chrome-headless-shell`;
const outDir = process.env.SHOT_DIR || '/tmp/marmalade-shots';
mkdirSync(outDir, { recursive: true });

const SHOTS = [
  ['1-cover', 'cover'],
  ['2-atlas', 'atlas'],
  ['3-fen-boat', 'fen'],
  ['4-finale', 'finale'],
];

const server = spawn(process.execPath, ['serve.ts'], { cwd: root, stdio: 'ignore' });
try {
  await new Promise((resolve) => setTimeout(resolve, 900));
  for (const [name, shot] of SHOTS) {
    execFileSync(chrome, [
      '--headless', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
      '--window-size=1280,720', '--virtual-time-budget=5000',
      `--screenshot=${outDir}/${name}.png`,
      `http://localhost:8080/?shot=${shot}&seed=20261224`,
    ], { stdio: 'ignore', timeout: 60000 });
    console.log(`shot ${name}.png`);
  }
} finally {
  server.kill();
}

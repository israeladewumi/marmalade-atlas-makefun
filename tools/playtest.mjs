// Headless playtest: serves game/ locally, loads ?selftest=1 in
// headless Chrome, and reads the verdict the game writes into its
// document title after performing real actions through its own loop.
import { spawn, execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const chrome = process.env.CHROME
  || `${process.env.HOME}/workspace/tools/browsers/headless-shell/chrome-headless-shell-linux64/chrome-headless-shell`;

const server = spawn(process.execPath, ['serve.ts'], { cwd: root, stdio: 'ignore' });
try {
  await new Promise((resolve) => setTimeout(resolve, 900));
  const dom = execFileSync(chrome, [
    '--headless', '--disable-gpu', '--no-sandbox',
    '--window-size=1280,720', '--virtual-time-budget=6000',
    '--dump-dom', 'http://localhost:8080/?selftest=1',
  ], { encoding: 'utf8', timeout: 60000 });
  const title = (dom.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  console.log(`playtest title: ${title}`);
  const status = (dom.match(/Selftest[^<]*/) || [])[0] || '';
  console.log(status);
  if (!title.startsWith('SELFTEST PASS')) process.exitCode = 1;
} finally {
  server.kill();
}

import { spawn } from 'node:child_process';

const API_URL = 'http://localhost:8787';

/**
 * Starts the API, then Expo. Expo gets the terminal to itself, because it
 * draws the QR code and listens for key presses.
 */
const api = spawn('pnpm', ['--filter', '@yemoja/api', 'dev'], { stdio: ['ignore', 'ignore', 'inherit'] });
let expo;

function stop(code = 0) {
  api.kill();
  expo?.kill();
  process.exit(code);
}

async function waitForApi() {
  for (let attempt = 0; attempt < 60; attempt++) {
    const isUp = await fetch(`${API_URL}/openapi.json`).then(
      (response) => response.ok,
      () => false,
    );
    if (isUp) return true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
api.on('exit', () => {
  console.error('The API stopped. Is another copy already running?');
  stop(1);
});

console.log('Starting the API');
if (!(await waitForApi())) {
  console.error('The API did not start.');
  stop(1);
}
console.log(`API ready on ${API_URL}`);
expo = spawn('pnpm', ['exec', 'expo', 'start', ...process.argv.slice(2)], {
  cwd: 'apps/mobile',
  stdio: 'inherit',
});
expo.on('exit', (code) => stop(code ?? 0));

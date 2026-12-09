const { chromium } = require('playwright');
const [,, out, from = '0', to = '10', step = String(1/30)] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => m.type() === 'error' && console.log('ERR', m.text()));
  await p.goto('http://127.0.0.1:8765/scene.html'); await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
  require('fs').mkdirSync(out, { recursive: true });
  let i = 0; const t0 = Date.now();
  for (let t = +from; t < +to - 1e-6; t += +step, i++) {
    await p.evaluate(t => window.renderAt(t), t);
    await p.screenshot({ path: `${out}/${String(i).padStart(4, '0')}.png` });
  }
  console.log('frames', i, 'sec/frame', ((Date.now() - t0) / 1000 / i).toFixed(2));
  await b.close();
})();

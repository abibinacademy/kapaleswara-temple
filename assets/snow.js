// Kailasa snowfall: slow ash-flakes drifting on a cold wind. One fixed canvas for the whole page.
(() => {
  const cv = document.getElementById('snow');
  if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cx = cv.getContext('2d');
  let w, h, dpr, flakes = [], target = 1, amt = 1, t = 0;
  const N = () => Math.round(Math.min(160, w * h / 9000));
  const make = (y) => ({ x: Math.random() * w, y: y ?? Math.random() * h, r: .4 + Math.random() ** 2 * 2.2, v: .15 + Math.random() * .45, ph: Math.random() * 6.28, a: .25 + Math.random() * .6 });
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: N() }, () => make());
  }
  function frame() {
    t += .01; amt += (target - amt) * .02;
    cx.clearRect(0, 0, w, h);
    const wind = Math.sin(t * .7) * .35 + .25, n = Math.round(flakes.length * amt);
    for (let i = 0; i < n; i++) {
      const f = flakes[i];
      f.y += f.v * (1 + f.r * .4); f.x += wind * f.r * .5 + Math.sin(t * 2 + f.ph) * .25;
      if (f.y > h + 4) Object.assign(f, make(-4));
      if (f.x > w + 4) f.x = -4; else if (f.x < -4) f.x = w + 4;
      cx.globalAlpha = f.a * Math.min(1, amt * 1.4);
      cx.fillStyle = f.r > 1.6 ? '#f4efe6' : '#cfd8e2';
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', size); size(); frame();
  window.Snow = { set: (v) => { target = v; } };
})();

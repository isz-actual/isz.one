/* ISZ homepage hero motion: drifting ice particle field + gold ISZ mark drawn on load.
   Light by design: 2D canvas, capped particle count, pauses offscreen and in background tabs.
   Honors prefers-reduced-motion by drawing a single still frame. */
(function () {
  var hero = document.querySelector('.hero-redesign');
  var canvas = document.getElementById('hero-field');
  if (!hero || !canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ICE = '74,158,191';   // #4A9EBF
  var GOLD = '201,168,76';  // #C9A84C
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, parts = [], running = false, visible = true, raf = 0, last = 0;

  function count() {
    var area = w * h;
    var n = Math.round(area / 14000);
    return Math.max(24, Math.min(n, w < 768 ? 36 : 90));
  }

  function make(randomY) {
    var gold = Math.random() < 0.1;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 10,
      r: gold ? 1.2 + Math.random() * 1.2 : 0.5 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(0.05 + Math.random() * 0.18),
      a: 0.25 + Math.random() * 0.5,
      tw: Math.random() * Math.PI * 2,
      gold: gold
    };
  }

  function resize() {
    var rect = hero.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = count();
    parts = [];
    for (var i = 0; i < n; i++) parts.push(make(true));
  }

  function draw(dt) {
    ctx.clearRect(0, 0, w, h);
    var linkDist = w < 768 ? 70 : 110;
    var i, j, p, q, dx, dy, d;
    // faint signal lines between near neighbours
    ctx.lineWidth = 0.6;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      for (j = i + 1; j < parts.length; j++) {
        q = parts[j];
        dx = p.x - q.x; dy = p.y - q.y;
        if (Math.abs(dx) > linkDist || Math.abs(dy) > linkDist) continue;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < linkDist) {
          ctx.strokeStyle = 'rgba(' + ICE + ',' + (0.12 * (1 - d / linkDist)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (dt) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.tw += 0.0015 * dt;
        if (p.y < -10 || p.x < -10 || p.x > w + 10) parts[i] = p = make(false);
      }
      var alpha = p.a * (0.65 + 0.35 * Math.sin(p.tw));
      ctx.fillStyle = 'rgba(' + (p.gold ? GOLD : ICE) + ',' + alpha.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(t) {
    if (!running) return;
    var dt = last ? Math.min(t - last, 50) / 16.67 : 1;
    last = t;
    draw(dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce || !visible || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize();
  draw(0);
  hero.classList.add('motion-ready');

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { resize(); draw(0); }, 150);
  });

  if (reduce) return;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : start();
  });
  start();
})();

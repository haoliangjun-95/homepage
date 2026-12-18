/* 水墨粒子引擎：九位诗人意境的 Canvas 特效层
   山水（云起/桂花）、落霞（秋水浮金）、江月（月光波光/秋雁）、烟渚（江雾/月光碎纹/萤火/水鸟）
   东篱（菊瓣/蝴蝶/归鸟）、望岳（云海/飞鸟）、大江（波光/扁舟/浪沫）
   灯火（灯火/夜雾/孤雁）、藕花（荷瓣/雨丝/鸥鹭） */
var InkFX = (function () {
  var canvas = null;
  var ctx = null;
  var W = 0;
  var H = 0;
  var DPR = 1;
  var scene = '';
  var particles = [];
  var fliers = [];
  var ripples = [];
  var mouse = { x: -9999, y: -9999, lx: -9999, ly: -9999, moved: 0 };
  var flierSpecs = [];
  var rafId = 0;
  var sceneT0 = 0;
  var lastNow = 0;
  var initialized = false;

  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(motionQuery && motionQuery.matches);

  /* 各意境的粒子配方（color 为宣纸模式，colorDark 为夜墨模式） */
  var CONFIGS = {
    wangwei: {
      /* 坐看云起时：自下而上浮起的山云；人闲桂花落：细小金桂飘落 */
      fog: { count: 4, color: [146, 158, 152], colorDark: [176, 188, 182], rise: true, alpha: 0.055 },
      petal: { count: 11, color: [226, 202, 142], colorDark: [218, 192, 128], size: [1.2, 2.4], speed: [7, 13], alpha: 0.42 }
    },
    wangbo: {
      /* 秋水共长天一色：夕照落在水面上的碎金 */
      glint: { count: 18, color: [232, 190, 136], colorDark: [236, 198, 148], zone: 'water', flow: 1 }
    },
    libai: {
      /* 长风万里送秋雁：江面月色波光与掠过的雁阵 */
      wind: { count: 6, color: [116, 132, 138], colorDark: [222, 234, 238] },
      glint: { count: 20, color: [208, 222, 228], colorDark: [214, 228, 234], zone: 'water', flow: 1 },
      fliers: [{ kind: 'goose', every: [28000, 52000], count: 3 }]
    },
    meng: {
      fog: { count: 4, color: [138, 150, 150], colorDark: [170, 185, 183] },
      glint: { count: 24, color: [208, 218, 216], colorDark: [212, 226, 222], zone: 'water' },
      firefly: { count: 7, color: [226, 220, 178], colorDark: [232, 226, 182] },
      fliers: [{ kind: 'waterbird', every: [16000, 34000] }],
      mouse: 'ripple'
    },
    tao: {
      petal: { count: 15, color: [224, 198, 120], colorDark: [212, 184, 112], size: [2.4, 4.4], speed: [8, 17], alpha: 0.55 },
      /* 采菊东篱下：落英与蝴蝶；山气日夕佳，飞鸟相与还：归鸟成双 */
      fliers: [
        { kind: 'butterfly', every: [20000, 42000] },
        { kind: 'bird', every: [26000, 48000], count: 2 }
      ],
      mouse: 'repel'
    },
    du: {
      cloud: { count: 10, color: [158, 172, 182], colorDark: [150, 168, 180] },
      fliers: [{ kind: 'bird', every: [16000, 36000], count: 2 }],
      mouse: 'drift'
    },
    su: {
      glint: { count: 32, color: [212, 214, 206], colorDark: [216, 224, 220], zone: 'water', flow: 1 },
      /* 大江东去，浪淘尽：江面顺流而下的浪沫 */
      foam: { count: 16, color: [108, 124, 132], colorDark: [228, 236, 238] },
      fliers: [{ kind: 'boat', every: [30000, 58000] }],
      mouse: 'ripple'
    },
    xin: {
      lantern: { count: 16, color: [230, 180, 110], colorDark: [236, 188, 116], size: [1.4, 3] },
      fog: { count: 3, color: [96, 102, 116], colorDark: [120, 112, 108] },
      fliers: [{ kind: 'goose', every: [24000, 48000] }],
      mouse: 'repel'
    },
    yi: {
      petal: { count: 13, color: [226, 172, 182], colorDark: [216, 156, 170] },
      rain: { count: 26, color: [158, 164, 178], colorDark: [170, 178, 192] },
      glint: { count: 14, color: [222, 200, 208], colorDark: [224, 202, 210], zone: 'water' },
      /* 争渡，争渡，惊起一滩鸥鹭：一滩鸥鹭成群落水惊起 */
      fliers: [{ kind: 'egret', every: [18000, 34000], count: 3 }],
      mouse: 'ripple'
    }
  };

  function isDark() {
    return document.documentElement.dataset.mode === 'dark';
  }

  /* 特效质量：小屏或低内存设备粒子减半，保帧率 */
  function fxScale() {
    var small = window.innerWidth < 720;
    var lowMem = navigator.deviceMemory && navigator.deviceMemory <= 4;
    return (small || lowMem) ? 0.5 : 1;
  }

  function pal(conf) {
    return isDark() ? conf.colorDark : conf.color;
  }

  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }

  /* ---------- 粒子构造 ---------- */
  function makeFog(c) {
    var col = pal(c);
    return {
      type: 'fog', col: col,
      x: rnd(-0.1, 1.1) * W, y: rnd(0.25, 0.8) * H,
      w: rnd(0.22, 0.4) * W, h: rnd(0.04, 0.08) * H,
      vx: rnd(4, 10) * (Math.random() < 0.5 ? -1 : 1),
      vy: c.rise ? -rnd(3, 8) : 0,
      alpha: c.alpha || 0.05,
      phase: rnd(0, Math.PI * 2)
    };
  }

  function makeGlint(c) {
    var col = pal(c);
    return {
      type: 'glint', col: col,
      x: rnd(0, 1) * W, y: rnd(0.6, 0.94) * H,
      r: rnd(0.8, 2.2), vx: (c.flow ? rnd(8, 20) : rnd(-4, 4)),
      vy: rnd(-3, 1), phase: rnd(0, Math.PI * 2), tw: rnd(0.6, 1.6)
    };
  }

  function makeFirefly(c) {
    var col = pal(c);
    return {
      type: 'firefly', col: col,
      x: rnd(0, 1) * W, y: rnd(0.35, 0.85) * H,
      r: rnd(1, 2), vx: rnd(-6, 6), vy: rnd(-5, 3),
      phase: rnd(0, Math.PI * 2), tw: rnd(0.4, 1.1)
    };
  }

  function makePetal(c) {
    var col = pal(c);
    var minSize = (c.size && c.size[0]) || 2.5;
    var maxSize = (c.size && c.size[1]) || 5;
    var minSpeed = (c.speed && c.speed[0]) || 9;
    var maxSpeed = (c.speed && c.speed[1]) || 20;
    return {
      type: 'petal', col: col,
      x: rnd(0, 1) * W, y: rnd(-0.2, 1) * H,
      r: rnd(minSize, maxSize), vy: rnd(minSpeed, maxSpeed), sway: rnd(12, 30),
      rot: rnd(0, Math.PI * 2), vr: rnd(-0.8, 0.8),
      alpha: c.alpha || 0.5, phase: rnd(0, Math.PI * 2)
    };
  }

  function makeCloud(c) {
    var col = pal(c);
    return {
      type: 'cloud', col: col,
      x: rnd(-0.1, 1.1) * W, y: rnd(0.3, 0.75) * H,
      r: rnd(50, 130), vx: rnd(3, 8) * (Math.random() < 0.5 ? -1 : 1),
      depth: rnd(0.4, 1), swell: rnd(4, 12), phase: rnd(0, Math.PI * 2)
    };
  }

  function makeLantern(c) {
    var col = pal(c);
    var minSize = (c.size && c.size[0]) || 1.2;
    var maxSize = (c.size && c.size[1]) || 2.6;
    return {
      type: 'lantern', col: col,
      x: rnd(0, 1) * W, y: rnd(0.2, 0.9) * H,
      r: rnd(minSize, maxSize), phase: rnd(0, Math.PI * 2),
      tw: rnd(0.5, 1.4), bob: rnd(2, 6)
    };
  }

  function makeRain(c) {
    var col = pal(c);
    return {
      type: 'rain', col: col,
      x: rnd(0, 1.1) * W, y: rnd(-0.2, 1) * H,
      len: rnd(10, 22), vy: rnd(60, 110), vx: rnd(-16, -7),
      alpha: rnd(0.1, 0.22)
    };
  }

  function makeFoam(c) {
    var col = pal(c);
    return {
      type: 'foam', col: col,
      x: rnd(-0.2, 1) * W, y: rnd(0.82, 0.97) * H,
      len: rnd(22, 52), thickness: rnd(1.2, 2.4),
      vx: rnd(12, 28), alpha: rnd(0.16, 0.34),
      lift: rnd(1.5, 4), phase: rnd(0, Math.PI * 2)
    };
  }

  function makeWind(c) {
    var col = pal(c);
    return {
      type: 'wind', col: col,
      x: rnd(0, 1.2) * W, y: rnd(0.16, 0.72) * H,
      len: rnd(40, 110), curve: rnd(4, 12),
      vx: -rnd(30, 65), alpha: rnd(0.06, 0.15),
      thickness: rnd(0.8, 1.5), phase: rnd(0, Math.PI * 2)
    };
  }

  var MAKERS = { fog: makeFog, glint: makeGlint, firefly: makeFirefly, petal: makePetal, cloud: makeCloud, lantern: makeLantern, rain: makeRain, foam: makeFoam, wind: makeWind };

  function buildParticles() {
    particles = [];
    fliers = [];
    ripples = [];
    var conf = CONFIGS[scene];
    if (!conf) {
      return;
    }
    var scale = fxScale();
    Object.keys(conf).forEach(function (k) {
      var c = conf[k];
      if (MAKERS[k]) {
        var count = Math.max(3, Math.round(c.count * scale));
        for (var i = 0; i < count; i++) {
          particles.push(MAKERS[k](c));
        }
      }
    });
    flierSpecs = [];
    var specs = conf.fliers || (conf.flier ? [conf.flier] : []);
    specs.forEach(function (spec) {
      if (!spec || !spec.every) {
        return;
      }
      flierSpecs.push({
        kind: spec.kind,
        every: spec.every,
        count: Math.max(1, Math.round((spec.count || 1) * scale)),
        lastAt: performance.now(),
        nextIn: rnd(spec.every[0], spec.every[1]) * 0.2
      });
    });
  }

  /* ---------- 飞掠物 ---------- */
  function spawnFlier(kind, delay) {
    var y0, amp, dur, rise = 0;
    if (kind === 'waterbird') { y0 = rnd(0.6, 0.72); amp = rnd(0.02, 0.05); dur = rnd(16000, 24000); }
    else if (kind === 'butterfly') { y0 = rnd(0.4, 0.6); amp = rnd(0.06, 0.12); dur = rnd(20000, 30000); }
    else if (kind === 'bird') { y0 = rnd(0.18, 0.32); amp = rnd(0.03, 0.07); dur = rnd(14000, 22000); }
    else if (kind === 'boat') { y0 = rnd(0.8, 0.86); amp = rnd(0.004, 0.01); dur = rnd(40000, 64000); }
    else if (kind === 'egret') { y0 = rnd(0.62, 0.78); amp = rnd(0.03, 0.07); dur = rnd(16000, 26000); rise = rnd(0.1, 0.18); }
    else { y0 = rnd(0.14, 0.3); amp = rnd(0.03, 0.08); dur = rnd(18000, 28000); } /* goose */
    fliers.push({
      kind: kind, t0: performance.now() + (delay || 0), dur: dur,
      y0: y0 * H, rise: rise * H, amp: amp * H, phase: rnd(0, Math.PI * 2),
      size: kind === 'goose' ? rnd(16, 22) : (kind === 'boat' ? rnd(34, 46) : (kind === 'egret' ? rnd(14, 20) : rnd(10, 16)))
    });
  }

  function drawFlier(f, now) {
    var p = (now - f.t0) / f.dur;
    if (p < 0) {
      return true;
    }
    if (p >= 1) {
      return false;
    }
    var x = -0.08 * W + p * 1.16 * W;
    var y = f.y0 - p * f.rise + Math.sin(p * Math.PI * 2 + f.phase) * f.amp;
    var alpha = p < 0.08 ? p / 0.08 : (p > 0.92 ? (1 - p) / 0.08 : 1);
    alpha = Math.max(0, Math.min(1, alpha)) * (f.kind === 'egret' ? 0.68 : 0.55);
    var mist;
    if (f.kind === 'egret') {
      mist = isDark() ? [222, 226, 224] : [116, 128, 128];
    } else {
      mist = isDark() ? [200, 208, 206] : [70, 76, 74];
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(' + mist[0] + ',' + mist[1] + ',' + mist[2] + ',' + alpha + ')';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineCap = 'round';

    if (f.kind === 'boat') {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-f.size / 2, 0);
      ctx.quadraticCurveTo(0, f.size * 0.22, f.size / 2, 0);
      ctx.lineTo(f.size * 0.34, -2);
      ctx.quadraticCurveTo(0, f.size * 0.1, -f.size * 0.34, -2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -f.size * 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, -f.size * 0.68);
      ctx.quadraticCurveTo(f.size * 0.34, -f.size * 0.4, 2, -f.size * 0.12);
      ctx.closePath();
      ctx.fill();
    } else if (f.kind === 'butterfly') {
      var flap = Math.abs(Math.sin(now / 130 + f.phase)) * 0.6 + 0.4;
      ctx.lineWidth = 1.4;
      var wing = f.size * flap;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-wing, -wing * 0.8, -wing * 1.4, -wing * 0.2);
      ctx.quadraticCurveTo(-wing * 0.7, wing * 0.3, 0, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(wing, -wing * 0.8, wing * 1.4, -wing * 0.2);
      ctx.quadraticCurveTo(wing * 0.7, wing * 0.3, 0, 0);
      ctx.fill();
    } else {
      /* bird / goose / egret / waterbird：简笔 V 形 */
      var s = f.size;
      var flap2 = Math.sin(now / (f.kind === 'egret' ? 150 : 190) + f.phase) * s * (f.kind === 'egret' ? 0.2 : 0.16);
      ctx.lineWidth = (f.kind === 'goose' || f.kind === 'egret') ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(-s, flap2 * 0.4);
      ctx.quadraticCurveTo(-s * 0.4, -s * 0.5 + flap2, 0, 0);
      ctx.quadraticCurveTo(s * 0.4, -s * 0.5 + flap2, s, flap2 * 0.4);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  /* ---------- 绘制基元 ---------- */
  function softDot(x, y, r, col, alpha) {
    ctx.beginPath();
    ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (alpha * 0.25) + ')';
    ctx.arc(x, y, r * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + alpha + ')';
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- 主循环 ---------- */
  var t = 0;

  function tick(now) {
    rafId = 0;
    var conf = CONFIGS[scene];
    if (!ctx || !conf || reduced || document.hidden) {
      return;
    }
    rafId = requestAnimationFrame(tick);
    t = now / 1000;
    /* 按真实帧间隔推进，120Hz 与掉帧时速度保持一致 */
    var dt = lastNow ? Math.min(0.05, Math.max(0, (now - lastNow) / 1000)) : 0.016;
    lastNow = now;
    var k = dt * 60;
    ctx.clearRect(0, 0, W, H);
    /* 切入场景时粒子淡入，与 CSS 层 0.9s 过渡同步 */
    ctx.globalAlpha = Math.min(1, Math.max(0, (now - sceneT0) / 900));

    /* 粒子更新与绘制 */
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (p.type === 'fog') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        var y = p.y + Math.sin(t * 0.2 + p.phase) * 8;
        ctx.save();
        ctx.translate(p.x, y);
        ctx.scale(1, p.h / p.w);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.alpha + ')';
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (p.x < -p.w) { p.x = W + p.w * 0.5; }
        if (p.x > W + p.w) { p.x = -p.w * 0.5; }
        if (p.vy && p.y < -p.h) {
          p.y = H + p.h;
          p.x = rnd(-0.1, 1.1) * W;
        }
      } else if (p.type === 'glint') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        var a = 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * p.tw + p.phase));
        softDot(p.x, p.y, p.r, p.col, a);
        if (p.x > W + 8) { p.x = -8; }
        if (p.x < -8) { p.x = W + 8; }
        if (p.y < H * 0.55 || p.y > H + 6) { p.y = rnd(0.6, 0.94) * H; }
      } else if (p.type === 'firefly') {
        p.x += p.vx * dt + Math.sin(t * 0.6 + p.phase) * 0.2 * k;
        p.y += p.vy * dt;
        var af = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * p.tw + p.phase));
        softDot(p.x, p.y, p.r, p.col, af);
        if (p.x < -10) { p.x = W + 10; }
        if (p.x > W + 10) { p.x = -10; }
        if (p.y < H * 0.25 || p.y > H) { p.vy *= -1; }
      } else if (p.type === 'petal') {
        p.y += p.vy * dt;
        p.x += Math.sin(t * 0.8 + p.phase) * 0.35 * k;
        p.rot += p.vr * dt;
        /* 鼠标靠近散开 */
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var d2 = dx * dx + dy * dy;
        if (conf.mouse === 'repel' && d2 < 8100) {
          var d = Math.sqrt(d2) || 1;
          p.x += (dx / d) * 1.6 * k;
          p.y += (dy / d) * 1.2 * k;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.alpha + ')';
        ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (p.y > H + 12) {
          p.y = -12;
          p.x = rnd(0, 1) * W;
        }
      } else if (p.type === 'cloud') {
        var vx = p.vx;
        if (conf.mouse === 'drift') {
          vx += Math.max(-14, Math.min(14, (mouse.x - W / 2) * 0.02)) * p.depth;
        }
        p.x += vx * dt;
        var cy = p.y + Math.sin(t * 0.12 + p.phase) * p.swell;
        var cr = p.r * (1 + Math.sin(t * 0.1 + p.phase) * 0.03);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + (0.05 + p.depth * 0.035) + ')';
        ctx.arc(p.x, cy, cr, 0, Math.PI * 2);
        ctx.fill();
        if (p.x < -p.r * 2) { p.x = W + p.r; }
        if (p.x > W + p.r * 2) { p.x = -p.r; }
      } else if (p.type === 'rain') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.alpha + ')';
        ctx.lineWidth = 1;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 0.12, p.y + p.len);
        ctx.stroke();
        if (p.y > H + 24 || p.x < -24) {
          p.y = rnd(-0.15, -0.02) * H;
          p.x = rnd(0, 1.15) * W;
        }
      } else if (p.type === 'wind') {
        p.x += p.vx * dt;
        var wy = p.y + Math.sin(t * 0.4 + p.phase) * 4;
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.alpha + ')';
        ctx.lineWidth = p.thickness;
        ctx.lineCap = 'round';
        ctx.moveTo(p.x, wy);
        ctx.quadraticCurveTo(p.x + p.len * 0.5, wy - p.curve, p.x + p.len, wy + 0.5);
        ctx.stroke();
        ctx.restore();
        if (p.x + p.len < -20) {
          p.x = W + rnd(0, W * 0.3);
          p.y = rnd(0.16, 0.72) * H;
        }
      } else if (p.type === 'foam') {
        p.x += p.vx * dt;
        var fy = p.y + Math.sin(t * 0.7 + p.phase) * p.lift;
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.alpha + ')';
        ctx.lineWidth = p.thickness;
        ctx.lineCap = 'round';
        ctx.moveTo(p.x, fy);
        ctx.quadraticCurveTo(p.x + p.len * 0.5, fy - 2.2, p.x + p.len, fy + 0.6);
        ctx.stroke();
        ctx.restore();
        if (p.x > W + p.len) {
          p.x = -p.len - rnd(0, W * 0.12);
          p.y = rnd(0.82, 0.97) * H;
        }
      } else if (p.type === 'lantern') {
        var dlx = p.x - mouse.x, dly = p.y - mouse.y;
        var dl2 = dlx * dlx + dly * dly;
        if (conf.mouse === 'repel' && dl2 < 10000) {
          var dl = Math.sqrt(dl2) || 1;
          p.x += (dlx / dl) * 1.1 * k;
          p.y += (dly / dl) * 0.8 * k;
        }
        var al = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * p.tw + p.phase));
        var ly = p.y + Math.sin(t * 0.5 + p.phase) * p.bob;
        softDot(p.x, ly, p.r, p.col, al);
        p.x = ((p.x % W) + W) % W;
        p.y = Math.min(H, Math.max(0, p.y));
      }
    }

    /* 鼠标水纹（烟渚/大江：下半屏移动时晕开涟漪） */
    if (conf.mouse === 'ripple' && mouse.y > H * 0.5) {
      var mdx = mouse.x - mouse.lx, mdy = mouse.y - mouse.ly;
      mouse.moved += Math.sqrt(mdx * mdx + mdy * mdy);
      if (mouse.moved > 42) {
        mouse.moved = 0;
        ripples.push({ x: mouse.x, y: mouse.y, r: 3, alpha: 0.35 });
        if (ripples.length > 8) {
          ripples.shift();
        }
      }
    }
    mouse.lx = mouse.x;
    mouse.ly = mouse.y;

    for (var ri = ripples.length - 1; ri >= 0; ri--) {
      var rp = ripples[ri];
      rp.r += 0.55 * k;
      rp.alpha *= Math.pow(0.985, k);
      if (rp.alpha < 0.02) {
        ripples.splice(ri, 1);
        continue;
      }
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(' + pal(conf.glint || { color: [200, 208, 206], colorDark: [210, 220, 218] }).join(',') + ',' + rp.alpha + ')';
      ctx.lineWidth = 1;
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    /* 飞掠物 */
    for (var si = 0; si < flierSpecs.length; si++) {
      var spec = flierSpecs[si];
      if (now - spec.lastAt > spec.nextIn) {
        spec.lastAt = now;
        spec.nextIn = rnd(spec.every[0], spec.every[1]);
        for (var ci = 0; ci < spec.count; ci++) {
          spawnFlier(spec.kind, ci * rnd(600, 1400));
        }
      }
    }
    for (var fi = fliers.length - 1; fi >= 0; fi--) {
      if (!drawFlier(fliers[fi], now)) {
        fliers.splice(fi, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- 尺寸与初始化 ---------- */
  function resize() {
    if (!canvas) {
      return;
    }
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    /* 大屏高 DPR 时给画布像素总量封顶，软粒子不需要逐像素精度 */
    var pixels = W * H;
    if (pixels * DPR * DPR > 6000000) {
      DPR = Math.max(1, Math.sqrt(6000000 / pixels));
    }
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function startLoop() {
    if (rafId || !ctx || !CONFIGS[scene] || reduced || document.hidden) {
      return;
    }
    lastNow = 0;
    rafId = requestAnimationFrame(tick);
  }

  /* 当前意境没有配方或系统关闭动效时停止空转循环，只清一次画布 */
  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (ctx) {
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
    }
    lastNow = 0;
  }

  function setScene(next) {
    scene = next;
    buildParticles();
    sceneT0 = performance.now();
    if (!CONFIGS[scene] || reduced) {
      stopLoop();
    } else {
      startLoop();
    }
  }

  function init() {
    if (reduced) {
      return;
    }
    if (!initialized) {
      canvas = document.getElementById('fx-canvas');
      if (!canvas || !canvas.getContext) {
        return;
      }
      ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }
      initialized = true;
      resize();
      var resizeTimer = 0;
      window.addEventListener('resize', function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
          if (!ctx || reduced) {
            return;
          }
          resize();
          buildParticles();
          if (CONFIGS[scene]) {
            startLoop();
          }
        }, 150);
      });
      window.addEventListener('mousemove', function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }, { passive: true });
      window.addEventListener('mouseout', function () {
        mouse.x = -9999;
        mouse.y = -9999;
      });
      /* 页面切到后台时停止绘制，回来时接着画（不重复淡入） */
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          stopLoop();
        } else {
          sceneT0 = performance.now() - 900;
          startLoop();
        }
      });
    }
    setScene(document.documentElement.dataset.scene || 'wangbo');
  }

  /* 系统“减少动态效果”偏好运行中变化时，也要即时停/启 Canvas */
  function onMotionChange() {
    reduced = !!(motionQuery && motionQuery.matches);
    if (reduced) {
      stopLoop();
    } else {
      init();
    }
  }

  function boot() {
    if (motionQuery) {
      if (motionQuery.addEventListener) {
        motionQuery.addEventListener('change', onMotionChange);
      } else if (motionQuery.addListener) {
        motionQuery.addListener(onMotionChange);
      }
    }
    init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  return { setScene: setScene };
})();

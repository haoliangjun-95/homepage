function escHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* 拒绝 javascript:/data: 等危险协议，防止配置被篡改后成为注入点 */
function safeUrl(value) {
  var url = String(value == null ? '' : value).trim();
  return /^(javascript|vbscript|data):/i.test(url) ? '#' : url;
}

function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function renderPage() {
  var site = CONFIG.site;
  var profile = CONFIG.profile;

  document.title = site.title;
  document.getElementById('page-favicon').href = safeUrl(site.favicon);
  document.getElementById('page-description').content = site.description;
  document.getElementById('page-keywords').content = site.keywords;

  console.log('%c' + site.console.copyright,
    'background-color: #b23b32; color: #f7f2e6; font-size: 24px; font-weight: bold; padding: 10px;');
  site.console.cat.forEach(function (line) {
    console.log('%c' + line, 'color: #b23b32; font-size: 20px;');
  });

  /* hero */
  document.getElementById('profile-avatar-img').src = safeUrl(profile.avatar);
  /* 名字逐字墨显 */
  var nameEl = document.getElementById('welcome-name');
  nameEl.innerHTML = profile.name.split('').map(function (ch, i) {
    return '<span class="ink-char" style="animation-delay:' + (0.35 + i * 0.16) + 's">' + escHtml(ch) + '</span>';
  }).join('');
  var heroSeal = document.getElementById('hero-seal');
  if (heroSeal) {
    heroSeal.textContent = profile.name;
  }
  document.getElementById('profile-subrole').textContent = profile.subRole;
  document.getElementById('profile-role').textContent = profile.role;
  document.getElementById('profile-motto').textContent = profile.motto;

  var tagsHtml = '';
  profile.tags.forEach(function (tag) {
    tagsHtml += '<span class="tag">' + escHtml(tag) + '</span>';
  });
  document.getElementById('profile-tags').innerHTML = tagsHtml;

  var socialHtml = '';
  CONFIG.socialLinks.forEach(function (link) {
    var iconSvg = SOCIAL_ICONS[link.type] || '';
    var tip = escHtml(link.tip);
    var popupAttr = link.popup ? ' data-popup="' + escHtml(safeUrl(link.popup)) + '"' : '';
    socialHtml += '<a class="social-item" title="' + tip + '" aria-label="' + tip + '"' + popupAttr + ' href="' + escHtml(safeUrl(link.url)) + '">' + iconSvg + '</a>';
  });
  document.getElementById('social-links').innerHTML = socialHtml;
  document.querySelectorAll('#social-links [data-popup]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      pop(el.dataset.popup);
    });
  });

  /* 运动数据看板 */
  var statsHtml = '';
  CONFIG.stats.forEach(function (stat) {
    var icon = SOCIAL_ICONS[stat.icon] || '';
    var isNumber = typeof stat.value === 'number';
    statsHtml += '<div class="stat-card">' +
      '<span class="stat-icon">' + icon + '</span>' +
      '<div class="stat-value"' + (isNumber ? ' data-count="' + escHtml(stat.value) + '">0' : '>' + escHtml(stat.value)) +
      (stat.unit ? '<span class="stat-unit">' + escHtml(stat.unit) + '</span>' : '') + '</div>' +
      '<div class="stat-label">' + escHtml(stat.label) + '</div>' +
      '</div>';
  });
  document.getElementById('stats-container').innerHTML = statsHtml;

  /* 摄影作品墙 */
  var photosUrl = CONFIG.photos.url;
  var photosHtml = '';
  CONFIG.photos.items.forEach(function (photo) {
    var inner;
    if (photo.image) {
      inner = '<img class="photo-img" src="' + escHtml(safeUrl(photo.image)) + '" alt="' + escHtml(photo.title) + '" loading="lazy">' +
        '<span class="photo-label">' + escHtml(photo.title) + '</span>';
    } else {
      inner = '<span class="photo-placeholder">' + SOCIAL_ICONS.camera +
        '<span class="photo-ph-title">' + escHtml(photo.title) + '</span>' +
        '<span class="photo-ph-desc">' + escHtml(photo.description) + '</span></span>';
    }
    photosHtml += '<a class="photo-card" href="' + escHtml(safeUrl(photo.url || photosUrl)) + '" target="_blank" rel="noopener">' + inner + '</a>';
  });
  document.getElementById('photos-container').innerHTML = photosHtml;
  document.getElementById('photos-more').href = safeUrl(photosUrl);

  /* 徽章墙 */
  var techHtml = '';
  CONFIG.badges.tech.forEach(function (name) {
    techHtml += '<span class="badge badge-tech">' + escHtml(name) + '</span>';
  });
  document.getElementById('tech-badges').innerHTML = techHtml;
  var gearHtml = '';
  CONFIG.badges.gear.forEach(function (name) {
    gearHtml += '<span class="badge badge-gear">' + escHtml(name) + '</span>';
  });
  document.getElementById('gear-badges').innerHTML = gearHtml;

  /* 板块标题图标 */
  document.querySelectorAll('.section-ico').forEach(function (el) {
    el.innerHTML = SOCIAL_ICONS[el.dataset.icon] || '';
  });

  /* 项目分区 */
  var categoriesHtml = '';
  CONFIG.categories.forEach(function (cat) {
    var icon = SOCIAL_ICONS[cat.icon] || '';
    var itemsHtml = '';
    cat.items.forEach(function (item) {
      itemsHtml += '<a class="project-card" target="_blank" rel="noopener" href="' + escHtml(safeUrl(item.url)) + '">' +
        '<div class="project-info"><h3>' + escHtml(item.title) + '</h3><p>' + escHtml(item.description) + '</p></div>' +
        '<img class="project-thumb" src="' + escHtml(safeUrl(item.image)) + '" alt="' + escHtml(item.title) + '" loading="lazy"></a>';
    });
    categoriesHtml += '<div class="category">' +
      '<div class="cat-title">' + icon + escHtml(cat.name) + '</div>' +
      '<div class="project-list">' + itemsHtml + '</div></div>';
  });
  document.getElementById('categories-container').innerHTML = categoriesHtml;

  /* 记事（中式墨点时间线） */
  var lineHtml = '';
  CONFIG.timeline.forEach(function (item) {
    lineHtml += '<li><span class="cr-dot" aria-hidden="true"></span><span class="cr-date">' + escHtml(item.date) + '</span><span class="cr-text">' + escHtml(item.text) + '</span></li>';
  });
  document.getElementById('line').innerHTML = lineHtml;

  /* footer */
  document.getElementById('page-footer').innerHTML = escHtml(site.copyright) + ' | <a href="' + escHtml(safeUrl(site.icp.url)) + '" target="_blank" rel="noopener">' + escHtml(site.icp.text) + '</a>';
}

/* 数字 count-up：滚动进入视口时从 0 滚到目标值 */
function initCountUp() {
  var els = document.querySelectorAll('.stat-value[data-count]');
  if (prefersReducedMotion()) {
    els.forEach(function (el) {
      el.textContent = el.dataset.count;
    });
    return;
  }
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (el) {
      el.textContent = el.dataset.count;
    });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }
      var el = entry.target;
      io.unobserve(el);
      var target = parseInt(el.dataset.count, 10);
      var duration = 1100;
      var startTime = null;
      function tick(ts) {
        if (startTime === null) {
          startTime = ts;
        }
        var p = Math.min((ts - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) {
          requestAnimationFrame(tick);
        }
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  els.forEach(function (el) {
    io.observe(el);
  });
}

/* 主题色切换：色点在 hero 终端栏，选择存 localStorage */
var ACCENTS = [
  { id: 'zhusha', color: '#b23b32', name: '朱砂' },
  { id: 'daiqing', color: '#33607d', name: '黛青' },
  { id: 'zhuqing', color: '#46744f', name: '竹青' },
  { id: 'tenghuang', color: '#a8842f', name: '藤黄' },
  { id: 'zitan', color: '#7d4a66', name: '紫檀' }
];

function initAccentSwitch() {
  var root = document.documentElement;
  var saved = null;
  try {
    saved = localStorage.getItem('accent');
  } catch (e) { /* 隐私模式等场景忽略 */ }
  var valid = ACCENTS.some(function (a) { return a.id === saved; });
  if (valid) {
    root.dataset.accent = saved;
  }
  var current = root.dataset.accent || 'zhusha';
  var wrap = document.getElementById('accent-switch');
  ACCENTS.forEach(function (a) {
    var btn = document.createElement('button');
    btn.className = 'accent-dot' + (a.id === current ? ' active' : '');
    btn.dataset.accent = a.id;
    btn.style.setProperty('--c', a.color);
    btn.setAttribute('aria-label', a.name);
    btn.title = a.name;
    btn.addEventListener('click', function () {
      current = a.id;
      root.dataset.accent = a.id;
      try {
        localStorage.setItem('accent', a.id);
        localStorage.setItem('accentCustom', '1'); /* 手动选过印色，意境不再自动引导 */
      } catch (e) { /* 忽略 */ }
      wrap.querySelectorAll('.accent-dot').forEach(function (d) {
        d.classList.toggle('active', d.dataset.accent === a.id);
      });
    });
    wrap.appendChild(btn);
  });
}

/* 明暗模式：三态循环 自动（按本地时间）→ 浅色 → 深色
   偏好存 localStorage('mode')，生效值挂在 html[data-mode]，偏好挂在 html[data-mode-pref] */
var SUN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
var CLOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';

function effectiveMode(pref) {
  if (pref === 'auto') {
    var h = new Date().getHours();
    return (h >= 18 || h < 6) ? 'dark' : 'light';
  }
  return pref;
}

function applyMode(pref) {
  var root = document.documentElement;
  root.dataset.modePref = pref;
  root.dataset.mode = effectiveMode(pref);
  var meta = document.getElementById('theme-color-meta');
  if (meta) {
    meta.content = root.dataset.mode === 'light' ? '#f4efe4' : '#15161a';
  }
}

function getModePref() {
  var pref = document.documentElement.dataset.modePref;
  if (pref !== 'auto' && pref !== 'light' && pref !== 'dark') {
    try {
      pref = localStorage.getItem('mode');
    } catch (e) { /* 忽略 */ }
  }
  return (pref === 'light' || pref === 'dark') ? pref : 'auto';
}

function initModeToggle() {
  var btn = document.getElementById('mode-toggle');
  var root = document.documentElement;
  var NEXT = { auto: 'light', light: 'dark', dark: 'auto' };
  var LABEL = {
    auto: '自动模式（6:00-18:00 宣纸，18:00-6:00 夜墨）',
    light: '宣纸模式',
    dark: '夜墨模式'
  };

  function render() {
    var pref = root.dataset.modePref || 'auto';
    btn.innerHTML = pref === 'auto' ? CLOCK_ICON : (pref === 'light' ? SUN_ICON : MOON_ICON);
    var label = LABEL[pref] + '，点击切换';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  btn.addEventListener('click', function () {
    var next = NEXT[getModePref()] || 'auto';
    applyMode(next);
    try {
      localStorage.setItem('mode', next);
    } catch (e) { /* 忽略 */ }
    render();
  });

  /* 自动模式下每分钟复核，跨越 6 点 / 18 点边界时页面自动切换 */
  window.setInterval(function () {
    if (getModePref() === 'auto') {
      applyMode('auto');
    }
  }, 60000);

  render();
}

/* 名言/诗句：按意境场景渲染（王维诗 / 王勃骈句） */
/* 诗句：按意境场景渲染九位诗人的句子 */
var QUOTE_KEYS = {
  wangwei: 'quotes',
  wangbo: 'quotesWangbo',
  libai: 'quotesLibai',
  meng: 'quotesMeng',
  tao: 'quotesTao',
  du: 'quotesDu',
  su: 'quotesSu',
  xin: 'quotesXin',
  yi: 'quotesYi'
};

function renderQuotes() {
  var scene = document.documentElement.dataset.scene;
  var key = QUOTE_KEYS[scene] || 'quotes';
  var quotes = (CONFIG[key] && CONFIG[key].length) ? CONFIG[key] : (CONFIG.quotes || []);
  var section = document.getElementById('quote-title');
  if (!quotes.length) {
    if (section) {
      section.parentElement.style.display = 'none';
    }
    return;
  }
  if (section) {
    section.parentElement.style.display = '';
  }
  var html = '';
  quotes.forEach(function (q) {
    html += '<div class="quote-item"><p class="quote-text">' + escHtml(q.text) + '</p><p class="quote-author">' + escHtml(q.author) + '</p></div>';
  });
  document.getElementById('quote-list').innerHTML = html;
}

/* 意境档案：副题随意境切换 */
function applySceneProfile() {
  var scene = document.documentElement.dataset.scene;
  var profiles = CONFIG.sceneProfiles || {};
  var p = profiles[scene];
  var el = document.getElementById('profile-subrole');
  if (el) {
    el.textContent = (p && p.subRole) || CONFIG.profile.subRole;
  }
}

/* 各意境的“本命印色”与卷首签名句 */
var NATIVE_ACCENT = {
  wangwei: 'zhuqing',
  wangbo: 'zhusha',
  libai: 'daiqing',
  meng: 'daiqing',
  tao: 'tenghuang',
  du: 'zhusha',
  su: 'daiqing',
  xin: 'zhusha',
  yi: 'zitan'
};

var SCENE_FLASH = {
  wangwei: '行到水穷处，坐看云起时',
  wangbo: '落霞与孤鹜齐飞，秋水共长天一色',
  libai: '长风破浪会有时，直挂云帆济沧海',
  meng: '野旷天低树，江清月近人',
  tao: '采菊东篱下，悠然见南山',
  du: '会当凌绝顶，一览众山小',
  su: '大江东去，浪淘尽',
  xin: '众里寻他千百度，灯火阑珊处',
  yi: '常记溪亭日暮，误入藕花深处'
};

function accentIsCustom() {
  try {
    return localStorage.getItem('accentCustom') === '1';
  } catch (e) { return false; }
}

function applyAccent(id) {
  document.documentElement.dataset.accent = id;
  try {
    localStorage.setItem('accent', id);
  } catch (e) { /* 忽略 */ }
  document.querySelectorAll('#accent-switch .accent-dot').forEach(function (d) {
    d.classList.toggle('active', d.dataset.accent === id);
  });
}

function showSceneFlash(scene) {
  var el = document.getElementById('scene-flash');
  if (!el || !SCENE_FLASH[scene] || prefersReducedMotion()) {
    return;
  }
  el.innerHTML = '<span>' + SCENE_FLASH[scene] + '</span>';
  el.classList.remove('show');
  void el.offsetWidth; /* 重置动画 */
  el.classList.add('show');
}

/* 意境直达：八宫格面板，一键切换诗人意境 */
var SCENE_NAMES = {
  wangwei: '山水',
  wangbo: '落霞',
  libai: '江月',
  meng: '烟渚',
  tao: '东篱',
  du: '望岳',
  su: '大江',
  xin: '灯火',
  yi: '藕花'
};

var SCENE_POETS = {
  wangwei: '王维',
  wangbo: '王勃',
  libai: '李白',
  meng: '孟浩然',
  tao: '陶渊明',
  du: '杜甫',
  su: '苏轼',
  xin: '辛弃疾',
  yi: '李清照'
};

var SCENE_ORDER = ['wangwei', 'wangbo', 'libai', 'meng', 'tao', 'du', 'su', 'xin', 'yi'];

/* defaultScene 支持拼音 id、诗人名或意境名，例如 wangbo / 王勃 / 落霞 / 王勃·落霞 */
function normalizeSceneName(value) {
  if (typeof value !== 'string') {
    return null;
  }
  var v = value.trim();
  if (!v) {
    return null;
  }
  if (SCENE_ORDER.indexOf(v) !== -1) {
    return v;
  }
  var compact = v.replace(/[·・•\s]/g, '');
  for (var i = 0; i < SCENE_ORDER.length; i++) {
    var id = SCENE_ORDER[i];
    if (v === SCENE_POETS[id] || v === SCENE_NAMES[id] || compact === SCENE_POETS[id] + SCENE_NAMES[id]) {
      return id;
    }
  }
  return null;
}

function initSceneToggle() {
  var root = document.documentElement;
  var btn = document.getElementById('scene-toggle');
  var panel = document.getElementById('scene-panel');
  if (!btn || !panel) {
    return;
  }
  var wrap = btn.parentElement;
  var hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  var mobileQuery = window.matchMedia('(max-width: 720px)');

  /* 手机窗口只响应点击，不因悬停/聚焦自动展开 */
  function canHoverOpen() {
    return hoverQuery.matches && !mobileQuery.matches;
  }

  function renderBtn() {
    var scene = root.dataset.scene || 'wangbo';
    btn.textContent = SCENE_NAMES[scene] || scene;
    btn.setAttribute('aria-label', '意境：' + btn.textContent + '，' + (canHoverOpen() ? '悬停选择' : '点击选择'));
    btn.title = btn.getAttribute('aria-label');
    /* 标签页标题随意境变化 */
    document.title = '皓亮君的主页 · ' + btn.textContent;
  }

  function renderPanel() {
    var scene = root.dataset.scene || 'wangbo';
    panel.querySelectorAll('.scene-item').forEach(function (item) {
      item.classList.toggle('active', item.dataset.scene === scene);
    });
  }

  function applyScene(next, options) {
    options = options || {};
    root.dataset.scene = next;
    if (options.persist !== false) {
      try {
        localStorage.setItem('scene', next);
      } catch (e) { /* 忽略 */ }
    }
    /* 印色引导：用户未手动选过印色时，切换到该意境的本命印色 */
    if (!accentIsCustom()) {
      applyAccent(NATIVE_ACCENT[next] || 'zhusha');
    }
    if (options.refreshContent !== false && window.CONFIG && CONFIG.site) {
      renderQuotes();
      applySceneProfile();
      observeReveals('.quote-item');
    }
    if (window.InkFX && InkFX.setScene) {
      InkFX.setScene(next);
    }
    if (options.flash !== false) {
      showSceneFlash(next);
    }
    renderBtn();
    renderPanel();
  }

  /* 构建八宫格 */
  SCENE_ORDER.forEach(function (id) {
    var item = document.createElement('button');
    item.className = 'scene-item';
    item.dataset.scene = id;
    item.setAttribute('role', 'menuitem');
    item.innerHTML = SCENE_NAMES[id] + '<span class="poet">' + SCENE_POETS[id] + '</span>';
    item.addEventListener('click', function () {
      applyScene(id);
      closePanel();
    });
    panel.appendChild(item);
  });

  function openPanel() {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    renderPanel();
  }

  function closePanel() {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (panel.hidden) {
      openPanel();
    } else {
      closePanel();
    }
  });

  /* 宽屏桌面（有悬停能力）：悬浮显示、离开隐藏；手机窗口只保留点击开合 */
  var hideTimer = null;

  function showNow() {
    if (!canHoverOpen()) {
      return;
    }
    window.clearTimeout(hideTimer);
    openPanel();
  }

  function hideSoon() {
    if (!canHoverOpen()) {
      return;
    }
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(closePanel, 260);
  }

  wrap.addEventListener('mouseenter', showNow);
  wrap.addEventListener('mouseleave', hideSoon);
  /* 键盘聚焦同样可用 */
  wrap.addEventListener('focusin', showNow);
  wrap.addEventListener('focusout', hideSoon);

  function onInteractionModeChange() {
    window.clearTimeout(hideTimer);
    if (!canHoverOpen()) {
      closePanel();
    }
    renderBtn();
  }

  if (hoverQuery.addEventListener) {
    hoverQuery.addEventListener('change', onInteractionModeChange);
    mobileQuery.addEventListener('change', onInteractionModeChange);
  } else {
    hoverQuery.addListener(onInteractionModeChange);
    mobileQuery.addListener(onInteractionModeChange);
  }

  document.addEventListener('click', function (e) {
    if (!panel.hidden && !panel.contains(e.target) && e.target !== btn) {
      closePanel();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) {
      closePanel();
    }
  });

  renderBtn();
  return { apply: applyScene };
}

/* 滚动晕入：板块元素进入视口时墨晕显现（可重复用于新渲染的元素） */
var revealIO = null;

function getRevealIO() {
  if (!revealIO) {
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
  }
  return revealIO;
}

function observeReveals(selector) {
  if (!('IntersectionObserver' in window)) {
    return;
  }
  document.querySelectorAll(selector).forEach(function (el) {
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
      getRevealIO().observe(el);
    }
  });
}

function initReveal() {
  observeReveals('.stat-card, .photo-card, .badge-group, .project-card, .chronicle li, .quote-item');
}

/* 墨息粒子：生成一组缓缓上升的墨点 */
function initMotes() {
  var wrap = document.getElementById('ink-motes');
  if (!wrap || prefersReducedMotion()) {
    return;
  }
  var MOTES = [
    { left: 6, size: 7, dur: 24, delay: -3, sway: 34 },
    { left: 13, size: 5, dur: 19, delay: -11, sway: -26 },
    { left: 21, size: 8, dur: 28, delay: -7, sway: 18 },
    { left: 29, size: 4, dur: 17, delay: -15, sway: -38 },
    { left: 36, size: 6, dur: 22, delay: -1, sway: 42 },
    { left: 44, size: 9, dur: 30, delay: -19, sway: -22 },
    { left: 52, size: 5, dur: 18, delay: -9, sway: 30 },
    { left: 60, size: 7, dur: 26, delay: -14, sway: -34 },
    { left: 67, size: 4, dur: 16, delay: -5, sway: 24 },
    { left: 74, size: 8, dur: 27, delay: -21, sway: -18 },
    { left: 81, size: 6, dur: 21, delay: -12, sway: 36 },
    { left: 88, size: 5, dur: 23, delay: -2, sway: -30 },
    { left: 94, size: 7, dur: 25, delay: -17, sway: 20 },
    { left: 98, size: 4, dur: 20, delay: -8, sway: -24 }
  ];
  /* 小屏减半，降低合成层与绘制开销 */
  var list = window.innerWidth < 720
    ? MOTES.filter(function (_, i) { return i % 2 === 0; })
    : MOTES;
  list.forEach(function (m) {
    var s = document.createElement('span');
    s.className = 'mote';
    s.style.left = m.left + '%';
    s.style.width = m.size + 'px';
    s.style.height = m.size + 'px';
    s.style.animationDuration = m.dur + 's';
    s.style.animationDelay = m.delay + 's';
    s.style.setProperty('--sway', m.sway + 'px');
    wrap.appendChild(s);
  });
}

/* 点击晕墨涟漪 */
function initRipple() {
  if (prefersReducedMotion()) {
    return;
  }
  document.addEventListener('pointerdown', function (e) {
    var r = document.createElement('span');
    r.className = 'ink-ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    var size = 180 + Math.round(Math.random() * 120);
    r.style.width = size + 'px';
    r.style.height = size + 'px';
    r.addEventListener('animationend', function () {
      r.remove();
    });
    document.body.appendChild(r);
  });
}

/* 滚动视差：墨雾/远山/墨浪随滚动缓移 */
  function initParallax() {
    if (prefersReducedMotion()) {
      return;
    }
    /* 小屏设备停用滚动视差，保帧率（水墨层自身动画保留） */
    if (window.innerWidth < 720) {
      return;
    }
    /* 仅此时才给视差层提升合成层（CSS 见 html.parallax） */
    document.documentElement.classList.add('parallax');
  var flow = document.querySelector('.ink-flow');
  var clouds = document.querySelector('.ink-clouds');
  var mountains = document.querySelector('.ink-mountains');
  var waves = document.querySelector('.ink-waves');
  var ticking = false;

  function apply() {
    var y = window.scrollY || 0;
    if (flow) {
      flow.style.transform = 'translateY(' + (y * -0.06) + 'px)';
    }
    if (clouds) {
      clouds.style.transform = 'translateY(' + (y * 0.03) + 'px)';
    }
    if (mountains) {
      mountains.style.transform = 'translateY(' + (y * 0.08) + 'px)';
    }
    if (waves) {
      waves.style.transform = 'translateY(' + (y * 0.12) + 'px)';
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(apply);
    }
  }, { passive: true });
}

/* 赞赏码弹窗 */
function toggleClass(selector, className) {
  document.querySelectorAll(selector).forEach(function (element) {
    element.classList.toggle(className);
  });
}

function pop(imageURL) {
  var tcMainElement = document.querySelector('.tc-img');
  if (imageURL && safeUrl(imageURL) !== '#') {
    tcMainElement.src = imageURL;
  }
  toggleClass('.tc-main', 'active');
  toggleClass('.tc', 'active');
}

var tc = document.getElementsByClassName('tc');
var tc_main = document.getElementsByClassName('tc-main');
tc[0].addEventListener('click', function () {
  pop();
});
tc_main[0].addEventListener('click', function (event) {
  event.stopPropagation();
});

function injectAnalytics() {
  var analytics = CONFIG && CONFIG.analytics && CONFIG.analytics['51la'];
  if (analytics) {
    var s = document.createElement('script');
    s.src = 'https://sdk.51.la/js-sdk-pro.min.js';
    s.onload = function () {
      if (window.LA && window.LA.init) {
        window.LA.init({ id: analytics.id, ck: analytics.ck });
      }
    };
    document.body.appendChild(s);
  }
}

/* 滚动进度墨线：顶端印色细线随卷轴展开 */
function initScrollProgress() {
  var bar = document.querySelector('.scroll-progress');
  if (!bar) {
    return;
  }
  var ticking = false;
  function apply() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, (window.scrollY || 0) / max) : 0;
    /* 只改合成属性，避免每帧触发布局与重绘 */
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(apply);
    }
  }, { passive: true });
  apply();
}

/* 板块标题的鎏金/流墨背景动画只在视口附近运行，离屏即暂停 */
function initSectionAnimationGate() {
  if (!('IntersectionObserver' in window)) {
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      entry.target.classList.toggle('anim-pause', !entry.isIntersecting);
    });
  }, { rootMargin: '80px 0px' });
  document.querySelectorAll('.section').forEach(function (section) {
    io.observe(section);
  });
}

/* 是否已有用户手动选择的意境（localStorage 中的合法值） */
function hasSavedScene() {
  try {
    var sc = localStorage.getItem('scene');
    return SCENE_ORDER.indexOf(sc) !== -1;
  } catch (e) {
    return false;
  }
}

/* 应用 config.json 的 defaultScene：仅限无本地手动选择时，且不写入本地记忆 */
function applyConfiguredDefaultScene() {
  if (hasSavedScene()) {
    return;
  }
  var rawDefault = CONFIG && CONFIG.defaultScene;
  if (rawDefault == null || rawDefault === '') {
    return;
  }
  var configured = normalizeSceneName(rawDefault);
  if (!configured) {
    console.warn('config.json 的 defaultScene 无效（可用诗人名、意境名或拼音 id）：' + rawDefault);
    return;
  }
  if (document.documentElement.dataset.scene === configured) {
    return;
  }
  if (sceneController && sceneController.apply) {
    sceneController.apply(configured, { persist: false, flash: false, refreshContent: false });
  }
}

/* 界面交互不依赖配置，DOM 就绪即初始化（面板/按钮即刻可用） */
initAccentSwitch();
/* 印色引导：未手动选过印色时，按当前意境落到本命印色 */
if (!accentIsCustom()) {
  applyAccent(NATIVE_ACCENT[document.documentElement.dataset.scene || 'wangbo'] || 'zhusha');
}
initModeToggle();
var sceneController = initSceneToggle();
initMotes();
initRipple();
initParallax();
initScrollProgress();
initSectionAnimationGate();

CONFIG_READY.then(function () {
  if (!CONFIG.site) {
    return;
  }
  renderPage();
  applyConfiguredDefaultScene();
  applySceneProfile();
  initCountUp();
  renderQuotes();
  initReveal();
  injectAnalytics();
});

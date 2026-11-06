function renderPage() {
  var site = CONFIG.site;
  var profile = CONFIG.profile;

  document.title = site.title;
  document.getElementById('page-favicon').href = site.favicon;
  document.getElementById('page-description').content = site.description;
  document.getElementById('page-keywords').content = site.keywords;

  console.log('%c' + site.console.copyright,
    'background-color: #b388ff; color: #0a0e14; font-size: 24px; font-weight: bold; padding: 10px;');
  site.console.cat.forEach(function (line) {
    console.log('%c' + line, 'color: #b388ff; font-size: 20px;');
  });

  /* hero */
  document.getElementById('profile-avatar-img').src = profile.avatar;
  document.getElementById('welcome-name').textContent = profile.name;
  document.getElementById('profile-subrole').textContent = profile.subRole;
  document.getElementById('profile-role').textContent = profile.role;
  document.getElementById('profile-motto').textContent = profile.motto;

  var tagsHtml = '';
  profile.tags.forEach(function (tag) {
    tagsHtml += '<span class="tag">' + tag + '</span>';
  });
  document.getElementById('profile-tags').innerHTML = tagsHtml;

  var socialHtml = '';
  CONFIG.socialLinks.forEach(function (link) {
    var iconSvg = SOCIAL_ICONS[link.type] || '';
    var onclick = link.popup ? ' onclick="pop(\'' + link.popup + '\')"' : '';
    socialHtml += '<a class="social-item" title="' + link.tip + '" aria-label="' + link.tip + '"' + onclick + ' href="' + link.url + '">' + iconSvg + '</a>';
  });
  document.getElementById('social-links').innerHTML = socialHtml;

  /* 运动数据看板 */
  var statsHtml = '';
  CONFIG.stats.forEach(function (stat) {
    var icon = SOCIAL_ICONS[stat.icon] || '';
    var isNumber = typeof stat.value === 'number';
    statsHtml += '<div class="stat-card">' +
      '<span class="stat-icon">' + icon + '</span>' +
      '<div class="stat-value"' + (isNumber ? ' data-count="' + stat.value + '">0' : '>' + stat.value) +
      (stat.unit ? '<span class="stat-unit">' + stat.unit + '</span>' : '') + '</div>' +
      '<div class="stat-label">' + stat.label + '</div>' +
      '</div>';
  });
  document.getElementById('stats-container').innerHTML = statsHtml;

  /* 摄影作品墙 */
  var photosUrl = CONFIG.photos.url;
  var photosHtml = '';
  CONFIG.photos.items.forEach(function (photo) {
    var inner;
    if (photo.image) {
      inner = '<img class="photo-img" src="' + photo.image + '" alt="' + photo.title + '" loading="lazy">' +
        '<span class="photo-label">' + photo.title + '</span>';
    } else {
      inner = '<span class="photo-placeholder">' + SOCIAL_ICONS.camera +
        '<span class="photo-ph-title">' + photo.title + '</span>' +
        '<span class="photo-ph-desc">' + photo.description + '</span></span>';
    }
    photosHtml += '<a class="photo-card" href="' + (photo.url || photosUrl) + '" target="_blank" rel="noopener">' + inner + '</a>';
  });
  document.getElementById('photos-container').innerHTML = photosHtml;
  document.getElementById('photos-more').href = photosUrl;

  /* 徽章墙 */
  var techHtml = '';
  CONFIG.badges.tech.forEach(function (name) {
    techHtml += '<span class="badge badge-tech">' + name + '</span>';
  });
  document.getElementById('tech-badges').innerHTML = techHtml;
  var gearHtml = '';
  CONFIG.badges.gear.forEach(function (name) {
    gearHtml += '<span class="badge badge-gear">' + name + '</span>';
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
      itemsHtml += '<a class="project-card" target="_blank" rel="noopener" href="' + item.url + '">' +
        '<div class="project-info"><h3>' + item.title + '</h3><p>' + item.description + '</p></div>' +
        '<img class="project-thumb" src="' + item.image + '" alt="' + item.title + '" loading="lazy"></a>';
    });
    categoriesHtml += '<div class="category">' +
      '<div class="cat-title"><span class="path-mark">~/</span>' + icon + cat.name + '</div>' +
      '<div class="project-list">' + itemsHtml + '</div></div>';
  });
  document.getElementById('categories-container').innerHTML = categoriesHtml;

  /* 时间线 git log 风 */
  var lineHtml = '';
  CONFIG.timeline.forEach(function (item) {
    lineHtml += '<li><span class="gl-dot" aria-hidden="true"></span><span class="gl-date">' + item.date + '</span><span class="gl-text">' + item.text + '</span></li>';
  });
  document.getElementById('line').innerHTML = lineHtml;

  /* footer */
  document.getElementById('page-footer').innerHTML = site.copyright + ' | <a href="' + site.icp.url + '" target="_blank" rel="noopener">' + site.icp.text + '</a>';
}

/* 数字 count-up：滚动进入视口时从 0 滚到目标值 */
function initCountUp() {
  var els = document.querySelectorAll('.stat-value[data-count]');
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
  { id: 'violet', color: '#b388ff', name: '紫' },
  { id: 'mint', color: '#2ee6a8', name: '薄荷绿' },
  { id: 'cyan', color: '#53d8ff', name: '青' },
  { id: 'orange', color: '#ff9e64', name: '橙' },
  { id: 'rose', color: '#ff6e9c', name: '玫红' }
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
  var current = root.dataset.accent || 'violet';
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
    meta.content = root.dataset.mode === 'light' ? '#f5f7fa' : '#0a0e14';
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
    auto: '自动模式（6:00-18:00 浅色，18:00-6:00 深色）',
    light: '浅色模式',
    dark: '深色模式'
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

/* 名言 fortune：渲染配置里的全部名言，按配置顺序 */
function renderQuotes() {
  var quotes = CONFIG.quotes || [];
  var section = document.getElementById('quote-title');
  if (!quotes.length) {
    if (section) {
      section.parentElement.style.display = 'none';
    }
    return;
  }
  var html = '';
  quotes.forEach(function (q) {
    html += '<div class="quote-item"><p class="quote-text">' + q.text + '</p><p class="quote-author mono">' + q.author + '</p></div>';
  });
  document.getElementById('quote-list').innerHTML = html;
}

/* 赞赏码弹窗 */
function toggleClass(selector, className) {
  document.querySelectorAll(selector).forEach(function (element) {
    element.classList.toggle(className);
  });
}

function pop(imageURL) {
  var tcMainElement = document.querySelector('.tc-img');
  if (imageURL) {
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
    s.src = '//sdk.51.la/js-sdk-pro.min.js';
    s.onload = function () {
      if (window.LA && window.LA.init) {
        window.LA.init({ id: analytics.id, ck: analytics.ck });
      }
    };
    document.body.appendChild(s);
  }
}

CONFIG_READY.then(function () {
  initAccentSwitch();
  initModeToggle();
  if (!CONFIG.site) {
    return;
  }
  renderPage();
  initCountUp();
  renderQuotes();
  injectAnalytics();
});

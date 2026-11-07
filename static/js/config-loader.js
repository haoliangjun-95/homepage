var CONFIG = {};

function strokeIcon(inner) {
  return '<svg class="iconSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
}

var SOCIAL_ICONS = {
  /* 品牌图标（fill 风格，继承 currentColor） */
  github: '<svg class="iconSvg" viewBox="0 0 1024 1024" fill="currentColor" aria-hidden="true"><path d="M511.6 76.3C264.3 76.2 64 276.4 64 523.5 64 718.9 189.3 885 363.8 946c23.5 5.9 19.9-10.8 19.9-22.2v-77.5c-135.7 15.9-141.2-73.9-150.3-88.9C215 726 171.5 718 184.5 703c30.9-15.9 62.4 4 98.9 57.9 26.4 39.1 77.9 32.5 104 26 5.7-23.5 17.9-44.5 34.7-60.8-140.6-25.2-199.2-111-199.2-213 0-49.5 16.3-95 48.3-131.7-20.4-60.5 1.9-112.3 4.9-120 58.1-5.2 118.5 41.6 123.2 45.3 33-8.9 70.7-13.6 112.9-13.6 42.4 0 80.2 4.9 113.5 13.9 11.3-8.6 67.3-48.8 121.3-43.9 2.9 7.7 24.7 58.3 5.5 118 32.4 36.8 48.9 82.7 48.9 132.3 0 102.2-59 188.1-200 212.9 23.5 23.2 38.1 55.4 38.1 91v112.5c0.8 9 0 17.9 15 17.9 177.1-59.7 304.6-227 304.6-424.1 0-247.2-200.4-447.3-447.5-447.3z"/></svg>',
  email: '<svg class="iconSvg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.24-8 5.11-8-5.11V6.29l8 5.11 8-5.11v1.95z"/></svg>',
  wechat: '<svg class="iconSvg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.7 3C4.9 3 2 5.6 2 8.8c0 1.8 1 3.4 2.5 4.5l-.6 2 2.1-1.1c.7.2 1.4.3 2.2.3a5.6 5.6 0 0 1-.2-1.5c0-3.1 3-5.6 6.6-5.6h.5C14.5 4.9 11.9 3 8.7 3zm-2.4 3a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.8 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zM15.4 8.4c-3.3 0-6 2.2-6 5s2.7 5 6 5c.7 0 1.3-.1 1.9-.3l1.9 1-.5-1.8c1.6-1 2.7-2.3 2.7-3.9 0-2.8-2.7-5-6-5zm-2.2 2.7a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6zm4.4 0a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"/></svg>',
  site: '<svg class="iconSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  project: '<svg class="iconSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>',

  /* 运动与爱好图标（stroke 风格） */
  medal: strokeIcon('<circle cx="12" cy="8" r="6"/><path d="M8.5 13.2 7 22l5-3 5 3-1.5-8.8"/>'),
  run: strokeIcon('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'),
  route: strokeIcon('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8"/>'),
  mountain: strokeIcon('<path d="m3 20 6.5-11 3 5.2L15 10l6 10H3z"/>'),
  camera: strokeIcon('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
  code: strokeIcon('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>'),
  gear: strokeIcon('<path d="M6 9V7a6 6 0 0 1 12 0v2"/><rect x="4" y="9" width="16" height="12" rx="2"/><path d="M9 13h6"/>'),
  book: strokeIcon('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>')
};

var CONFIG_READY = fetch('./config.json')
  .then(function (res) {
    if (!res.ok) {
      throw new Error('config.json 加载失败: ' + res.status);
    }
    return res.json();
  })
  .then(function (data) {
    CONFIG = data;
  })
  .catch(function (err) {
    console.error('配置加载失败:', err);
  });

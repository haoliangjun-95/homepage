# 皓亮君的个人主页 · 文艺水墨风

基于纯 HTML、CSS、JavaScript 与 Canvas 的配置驱动个人主页——一纸水墨，九位诗人。

## 设计

- **新中式极简**：宣纸米白基底、楷体行楷书法（霞鹜文楷子集跨设备一致）、竖排鎏金标题、简约浅描边卡片、充足留白
- **宣纸/夜墨双模式**：按时间自动（6:00-18:00 宣纸），右上工具条三态切换
- **五套印色**：朱砂（默认）/黛青/竹青/藤黄/紫檀
- **九位诗人意境**（右上角直达面板九宫格一键切换；默认意境由 `config.json` 的 `defaultScene` 设置，当前为 `王勃`；桌面悬停展开，手机窗口点击展开、选后自动收起）：王维·山水 / 王勃·落霞 / 李白·江月 / 孟浩然·烟渚 / 陶渊明·东篱 / 杜甫·望岳 / 苏轼·大江 / 辛弃疾·灯火 / 李清照·藕花——副题、诗句、天空、山水雾色随意境联动

## 特效

- **CSS/SVG 层**：卷轴开场、逐字墨显、盖印呼吸、四层滚动视差、水面倒影扭曲、孤鹜孤帆仙鹤飞鸟（振翅/轻摇）、落霞云带、远山漂移、墨浪川流、九意境签名景物（清泉、岸树、泊舟、菊瓣、山巅流光、断崖、灯串、荷瓣与舟尾水纹）
- **Canvas 层**（九位诗人专属）：云起/桂花、秋水浮金、长风/秋雁、江雾/月光碎纹/萤火/水鸟、菊瓣/蝴蝶/归鸟、云海/飞鸟、波光/扁舟/浪沫、灯火/夜雾/孤雁、荷瓣/雨丝/鸥鹭 + 鼠标互动（水纹晕开/菊瓣散开/云海跟随/灯火散开）
- 小屏与低内存设备自动粒子减半、停用视差；非当前意境的景物动画暂停，离屏板块标题动画暂停；Canvas 按真实帧间隔步进并限制画布像素总量；`prefers-reduced-motion` 全量降级（运行中切换即时生效）

## 板块

卷首（头像·行楷名字·朱砂印·简介·标签）→ 行迹（运动数据 count-up）→ 光影（摄影墙）→ 器物（技/器徽章）→ 拙作（项目）→ 记事（时间线）→ 箴言（随意境切换的诗人句子）

## 使用方法

1. 编辑 `config.json`：`defaultScene`（默认意境，支持诗人名 `王维` / `王勃` / `李白` / `孟浩然` / `陶渊明` / `杜甫` / `苏轼` / `辛弃疾` / `李清照`、意境名 `山水` / `落霞` / `江月` / `烟渚` / `东篱` / `望岳` / `大江` / `灯火` / `藕花`，也兼容原拼音 id；用户手动切换后优先使用本地记忆）、资料、`stats[]`（运动数据）、`photos[]`、`badges`、`quotes*`（九组诗句）、`sceneProfiles`（各意境副题）
2. 部署到任意静态托管服务（Nginx 配置见下）

## Nginx 部署

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /www/wwwroot/homepage;
    index index.html;

    error_page 404 /404.html;

    # 安全响应头（若不用 51.la 统计，可从 CSP 中去掉 https://*.51.la）
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://*.51.la; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.51.la; connect-src 'self' https://*.51.la; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'" always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options DENY always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Strict-Transport-Security "max-age=31536000" always;

    # 禁止访问隐藏文件/目录（.git、.idea 等），保留 .well-known 供证书签发
    location ~ /\.(?!well-known) {
        deny all;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/css application/javascript image/svg+xml application/json;
    gzip_min_length 1k;

    location ~* \.(jpg|jpeg|png|gif|webp|ico|svg|css|js|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

## 项目结构

```
├── index.html            # 主页面（水墨骨架 + 九意境）
├── config.json           # 站点全部内容配置（默认意境/诗句/数据/档案）
├── 404.html              # 水墨风 404 页
├── robots.txt / sitemap.xml
├── static/
│   ├── css/style.css     # 水墨设计系统（宣纸/夜墨 × 九意境）
│   ├── js/
│   │   ├── config-loader.js  # 异步配置 + SVG 图标库
│   │   ├── canvas-fx.js      # 九诗人 Canvas 粒子引擎
│   │   └── script.js         # 渲染/意境面板/主题切换/动效
│   ├── img/              # 头像、缩略图、og 分享卡
│   ├── fonts/LXGWWenKai-brush.woff2  # 霞鹜文楷子集（26KB）
│   └── svg/snake-Dark.svg
└── README.md
```

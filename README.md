# 皓亮君的个人主页 · 极客跑者版

基于纯 HTML、CSS 和 JavaScript 的配置驱动个人主页，深色终端 × 运动数据混合风格。
（基于开源项目 [Zyyo](https://zyyo.net) 二次开发后重设计）

## 设计

- **深色单主题**：墨蓝黑基底 + 终端绿/青渐变强调色 + 琥珀色摄影点缀
- **终端元素贯穿**：窗口铬（● ● ●）、`$` 提示符、`~/` 路径、光标闪烁
- **系统字体栈**：中文 PingFang/雅黑，数据与代码 ui-monospace，零字体下载
- **CSS 点阵网格背景**，无背景图片

## 板块

1. **Hero 终端卡**：头像、渐变名、`Full-Stack Developer · Endurance Athlete`、标签、社交链接
2. **运动数据看板** `~/training.log`：全马 PB、完赛场次、年度跑量、徒步线路（滚动进入视口数字 count-up）
3. **摄影作品墙**：照片卡片链接 gallery 子站（无图时渐变占位卡）
4. **技术栈/装备徽章墙**：纯 CSS 徽章（tech 绿色 / gear 琥珀）
5. **项目分区** `~/projects`：个人网站、Github 项目、开源推荐
6. **时间线** `$ git log --build`：commit graph 风格
7. **贪吃蛇**：GitHub 贡献图动画，终端卡片承载

## 使用方法

1. 编辑 `config.json`：资料、`stats[]`（运动数据）、`photos[]`、`badges`、`timeline`、`categories` 等
2. `photos.items[].image` 填图片路径即可替换占位卡
3. 部署到任意静态托管服务（Nginx 配置见下）

## Nginx 部署

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /www/wwwroot/homepage;
    index index.html;

    error_page 404 /404.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/css application/javascript image/svg+xml application/json;
    gzip_min_length 1k;

    location ~* \.(jpg|jpeg|png|gif|webp|ico|svg|css|js)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

## 项目结构

```
├── index.html            # 主页面（终端风骨架）
├── config.json           # 站点全部内容配置
├── 404.html              # 深色终端风 404 页
├── robots.txt / sitemap.xml
├── static/
│   ├── css/style.css     # 设计系统（深色单主题）
│   ├── js/
│   │   ├── config-loader.js  # 异步配置加载 + SVG 图标库
│   │   └── script.js         # 渲染 + count-up + 弹窗 + 统计
│   ├── img/              # 头像、项目缩略图、赞赏码
│   └── svg/snake-Dark.svg    # 贪吃蛇贡献图动画
└── README.md
```

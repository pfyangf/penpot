# Iconfont 图标插件（Penpot）

自研 Penpot 图标插件，内置常用线性图标，同时支持导入阿里 Iconfont 项目的 Symbol 图标库。

## 功能

- 内置 30+ 常用线性图标（首页、搜索、用户、设置、图表、商品、订单、下载等）
- 支持导入 Iconfont 项目的 Symbol JS（`//at.alicdn.com/t/c/font_xxx.js`）
- 支持直接粘贴 `iconfont.js` / `window._iconfont_svg_string_xxx = '<svg>...</svg>'` 内容解析
- 搜索过滤、尺寸选择（16 / 24 / 32 / 48）、颜色选择；支持「保留原色」开关（多色图标可保留原本配色，默认按所选颜色统一染色）
- 支持把导入的图标库保存为项目组（浏览器 localStorage 持久化），下次打开插件自动恢复上次项目，顶部下拉框随时切换、重命名、删除不同项目
- 保存链接的项目支持「刷新」重新拉取最新图标；打开插件时会静默自动刷新当前远程项目
- 加载成功后自动收起导入面板，图标网格 4 列两行名称展示，避免只显示一行
- 点击图标插入到 Penpot 当前画布中心，生成可编辑矢量图形

## 安装地址

部署后，在 Penpot 的 Plugins 面板中添加以下 manifest URL：

```
http://192.168.0.156:9011/plugins/iconfont/manifest.json
```

插件静态资源由 Penpot 前端容器 `/var/www/app/plugins/iconfont/` 提供，对应 nginx 的 `/plugins` 路径。

## 目录

| 文件 | 说明 |
|---|---|
| `manifest.json` | Penpot 插件清单 |
| `plugin.js` | 插件沙箱入口（打开 UI、接收消息、创建矢量图形） |
| `ui.html` / `ui.css` / `ui.js` | 插件弹窗界面 |
| `demo-icons.js` | 内置图标数据 |
| `icon.png` | 插件图标 |

## 开发/部署

构建自定义前端镜像时会将该目录复制到镜像内 `/var/www/app/plugins/iconfont/`：

```bash
docker build -f deploy/Dockerfile.frontend.iconfont -t penpotapp/frontend:2.20-iconfont .
```

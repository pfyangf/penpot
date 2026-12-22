# 云枢 Penpot 二开部署说明

本目录用于维护 `pfyangf/penpot` fork 的自定义部署：在官方 Penpot 2.20 基础上增加 **Iconfont 图标插件**，在 156 上部署自定义前端镜像，同时保留原有数据。

## 仓库关系

| 远端 | 地址 | 用途 |
|---|---|---|
| `origin` | `https://github.com/pfyangf/penpot.git` | 我们的 fork，所有二开提交推到这里 |
| `upstream` | `https://github.com/penpot/penpot.git` | 官方主仓库，用于定期同步 |

## 二开内容

- 新增插件：`plugins/apps/iconfont-plugin/`
  - 内置 30+ 常用线性图标
  - 支持导入阿里 Iconfont 项目的 Symbol JS（`//at.alicdn.com/t/c/font_xxx.js`）
  - 支持直接粘贴 `window._iconfont_svg_string_xxx = '<svg>...</svg>'` 内容解析
  - 搜索、16/24/32/48 尺寸、颜色选择，点击插入到画布中心
- 新增插件：`plugins/apps/export-html-plugin/`（导出当前页面/选中元素为独立 HTML + CSS 文件）
- 新增插件：`plugins/apps/widgets-plugin/`（内置组件库：50 个后台常用组件）
- 自定义前端镜像 Dockerfile：`deploy/Dockerfile.frontend.iconfont`
  - 基于官方 `penpotapp/frontend:2.20`，把插件静态文件打进镜像 `/var/www/app/plugins/iconfont/`、`/var/www/app/plugins/export-html/` 与 `/var/www/app/plugins/widgets/`
  - 通过 nginx 的 `/plugins` 路径对外提供，manifest 地址：
    - `http://192.168.0.156:9011/plugins/iconfont/manifest.json`
    - `http://192.168.0.156:9011/plugins/export-html/manifest.json`
    - `http://192.168.0.156:9011/plugins/widgets/manifest.json`
- 其他组件（backend / exporter / mcp / admin-console / postgres / valkey / mailpit）继续使用官方同版本镜像，避免数据库/API 版本不一致。

## 在 156 上构建与部署

### 1. 构建自定义前端镜像

在 156 上（或本地构建后 `docker save | ssh 192.168.0.156 docker load`）：

```bash
# 假设仓库已同步到 156 的 /home/workspace/app/penpot-fork
cd /home/workspace/app/penpot-fork
docker build -f deploy/Dockerfile.frontend.iconfont -t penpotapp/frontend:2.20-iconfont .
```

### 2. 部署前备份现有数据

156 上现有 Penpot 数据位于 `/home/workspace/app/penpot/data/`（postgres + assets 绑定目录）。

```bash
cd /home/workspace/app/penpot
docker compose down
tar czf /home/workspace/app/penpot/backups/data-$(date +%Y%m%d-%H%M%S).tgz data/
```

### 3. 切换前端镜像

把 `/home/workspace/app/penpot/docker-compose.yml` 中：

```yaml
image: "penpotapp/frontend:${PENPOT_VERSION:-2.18}"
```

改为：

```yaml
image: "penpotapp/frontend:2.20-iconfont"
```

其他配置（端口 `9011`、`PENPOT_SECRET_KEY`、`data/postgres` 和 `data/assets` 的 bind mount）保持不变，然后：

```bash
docker compose up -d
```

### 4. 在 Penpot 中安装图标插件

1. 打开 http://192.168.0.156:9011 并登录
2. 打开任意设计文件
3. 左侧/顶部进入 Plugins 面板，添加插件 manifest URL：
   ```
   http://192.168.0.156:9011/plugins/iconfont/manifest.json
   ```
4. 打开插件即可搜索、设置尺寸/颜色并插入图标（支持导入本地 SVG 文件；导出的 Iconfont 图标较多时请在 iconfont.cn 点击「更新代码」后复制新的 Symbol 链接）
5. 如需加载阿里 Iconfont 项目图标：在 iconfont.cn 复制 Symbol 类型链接（如 `//at.alicdn.com/t/c/font_xxx.js`）粘贴到插件“导入”区域；如果遇到跨域限制，直接打开该链接复制 JS 内容粘贴解析

### 5. 导出 HTML 插件

在 Plugins 面板添加上面的 `export-html` manifest URL，打开「导出 HTML」插件，即可把当前页面的所有画板或选中元素导出为独立的 HTML + CSS 文件（使用 Penpot 的 `generateMarkup` / `generateStyle` 能力）。

### 6. 内置组件库插件

在 Plugins 面板添加 `http://192.168.0.156:9011/plugins/widgets/manifest.json`，打开后可看到基础、表单、导航、数据展示、反馈、图表等分类组件，点击插入画布中心。

### 7. Iconfont 项目组

Iconfont 插件导入图标库后会自动保存为项目组到浏览器 localStorage，下次打开自动恢复上次项目，顶部下拉框可以切换、重命名、删除不同项目。

## 同步主仓库变更

仓库已经配置 `upstream` 指向 `penpot/penpot`。定期同步：

```bash
# 在本地仓库目录执行
./deploy/sync-upstream.sh
# 或使用 rebase 保持线性历史
./deploy/sync-upstream.sh --rebase
```

脚本会自动：

1. 创建备份分支 `backup/pre-sync-<时间>`，出问题可随时回退
2. `git fetch upstream --prune` 拉取官方最新 `develop`
3. 合并（或 rebase）到本地 `develop`
4. 推送到 `origin develop`

如果出现冲突，脚本会停下并提示解决；解决完冲突提交后执行 `git push origin develop` 即可。

同步上游后如果官方修改了前端基础镜像版本，请同步更新 `deploy/Dockerfile.frontend.iconfont` 里的 `FROM penpotapp/frontend:<版本>`，重新构建并部署。

## 手动同步（等价命令）

```bash
git fetch upstream --prune
git checkout develop
git merge upstream/develop
git push origin develop
```

## 资源保留说明

- 升级/重新部署只替换前端容器镜像，不修改 `/home/workspace/app/penpot/data/` 下的 PostgreSQL 数据和 assets 文件
- 原有注册账号、团队项目、库映射关系、模板、已导入文件均保留
- 部署前备份位于 `/home/workspace/app/penpot/backups/`

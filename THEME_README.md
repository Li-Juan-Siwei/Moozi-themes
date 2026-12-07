<!-- 由主项目 scripts/sync-public-docs.js 生成，请勿直接编辑此副本。 -->

# Moozi 桌面端主题开发指南

主题是纯 CSS 皮肤，不执行 JS。你只需要提供 `manifest.json` 和 `style.css`，通过 `[data-theme-skin="<主题ID>"]` 选择器覆盖应用的颜色变量（必要时再覆盖少量组件选择器）。

- 适用端：桌面端。移动端没有主题市场。
- 主题包只有两个文件，不能带字体、图片等额外资源。
- 相关文档：插件开发见 `https://github.com/Li-Juan-Siwei/Moozi-plugins/blob/main/PLUGIN_DEVELOPMENT.md`；主题分发仓见 `README.md`。

---

## 目录

1. [主题能做什么](#1-主题能做什么)
2. [安装目录与生效方式](#2-安装目录与生效方式)
3. [快速开始](#3-快速开始)
4. [manifest.json](#4-manifestjson)
5. [CSS 写法](#5-css-写法)
6. [完整 CSS 变量表](#6-完整-css-变量表)
7. [组件选择器覆盖](#7-组件选择器覆盖)
8. [本地调试与热重载](#8-本地调试与热重载)
9. [测试清单](#9-测试清单)
10. [发布到官方主题仓](#10-发布到官方主题仓)
11. [限制与安全](#11-限制与安全)
12. [参考位置](#12-参考位置)

---

## 1. 主题能做什么

主题可以：

- 覆盖颜色变量，改变背景、文字、边框、按钮、卡片、编辑器、看板、滚动条等配色；
- 用 `[data-theme-skin]` 作用域覆盖少量组件选择器，修正变量覆盖不到的细节；
- 分别提供浅色和深色两套配色（通过 `modes` 声明）；
- 在集市卡片上显示配色预览（`preview`）。

主题不能：

- 执行 JS、改 DOM 结构、加面板或命令；
- 带图片/字体等资源文件（下载器只取 `manifest.json` + `style.css`）；
- 改变布局、交互逻辑或功能；
- 按工作空间使用不同皮肤（皮肤选择是全局的；启停状态按空间独立）。

如果要做功能性扩展，请写插件。

---

## 2. 安装目录与生效方式

主题和插件装在同一个目录：**存储根的共享目录**。

| 场景 | 存储根 | 主题目录（中文文件夹命名） |
| --- | --- | --- |
| 正式安装版 | `~/Documents/moozi-note` | `<存储根>/共享/插件/<主题ID>/` |
| 开发版（未打包） | `~/Documents/moozi-dev-note` | `<存储根>/共享/插件/<主题ID>/` |

- 文件夹命名跟随语言：繁体 `共享/外掛`，英文 `Shared/plugins`。
- 主题 ID 约定以 `theme-` 开头（如 `theme-my-skin`）；官方仓要求如此，应用本身不强制。
- `installed.json` 在 `<存储根>/共享/插件/installed.json`，全局共用。

生效方式：

1. 主题文件放进安装目录并登记 `installed.json`；
2. 应用把 `style.css` 作为全局样式注入；
3. 用户选择该主题后，`<html>` 上会加 `data-theme-skin="<主题ID>"`；
4. 主题的 CSS 选择器命中后覆盖变量。

启停状态按工作空间独立：某个空间停用主题后，该空间不加载它的 `style.css`；皮肤选择本身是全局的，所以「当前皮肤在当前空间被停用」时，界面会回到默认配色。应用主题时会自动在当前空间启用它（见第 8 节）。

---

## 3. 快速开始

推荐从模板开始：`templates/theme-example/`。

### 3.1 复制模板

把模板目录复制成 `theme-<你的名字>/`，修改：

- `manifest.json` 的 `name`、`version`、`description`、`author`、`icon`、`modes`、`preview`；
- `style.css` 的配色。

### 3.2 放进安装目录

PowerShell（正式安装版、中文命名）：

```powershell
$plugins = Join-Path $HOME "Documents\moozi-note\共享\插件"
New-Item -ItemType Directory -Force -Path (Join-Path $plugins "theme-my-skin")
Copy-Item .\manifest.json, .\style.css (Join-Path $plugins "theme-my-skin")
```

Bash（macOS / Git Bash）：

```bash
plugins="$HOME/Documents/moozi-note/共享/插件"
mkdir -p "$plugins/theme-my-skin"
cp manifest.json style.css "$plugins/theme-my-skin/"
```

开发版把 `moozi-note` 换成 `moozi-dev-note`；英文命名用 `Shared/plugins`。不要把 `~` 写在双引号里。

### 3.3 登记 installed.json

编辑 `<存储根>/共享/插件/installed.json`：

```json
{
  "plugins": [
    {
      "id": "theme-my-skin",
      "installedAt": 1756972800000,
      "enabled": true
    }
  ]
}
```

保存后目录监听通常会自动重载；没反应就重启应用。

### 3.4 应用主题

两个入口等价：

- 「设置 → 集市 → 主题」：找到主题卡片，点「应用」；
- 「设置 → 基本设置 → 主题」：在下拉框里选择。

如果主题只声明了 `modes: ["dark"]`，应用时会自动切到深色；只声明 `["light"]` 时在深色模式下会自动切回浅色。

---

## 4. manifest.json

```json
{
  "name": "我的主题",
  "version": "1.0.0",
  "description": "一句话说明配色风格。",
  "author": "Your Name",
  "icon": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" fill=\"currentColor\" viewBox=\"0 0 16 16\"><path d=\"...\"/></svg>",
  "category": "theme",
  "modes": ["light", "dark"],
  "preview": {
    "light": { "bg": "#ffffff", "text": "#333333", "primary": "#4a9eff" },
    "dark": { "bg": "#1a1a1a", "text": "#e0e0e0", "primary": "#5ba8ff" }
  }
}
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `name` | 是 | 主题显示名 |
| `version` | 是 | 版本号；更新必须提升，应用靠版本差异提示更新 |
| `description` | 否 | 集市卡片描述 |
| `author` | 否 | 作者 |
| `icon` | 否 | 16×16 SVG 字符串，显示在主题卡片上 |
| `category` | 是 | 必须是 `"theme"` |
| `modes` | 否 | 支持的模式：`["light"]`、`["dark"]` 或两者；缺省两者 |
| `preview` | 否 | 集市卡片预览色，`light`/`dark` 各含 `bg`、`text`、`primary` |

注意：

- 主题不需要 `entry` 字段；有 JS 入口也不会被执行（主题市场只下载两个文件）。
- `preview` 只影响集市卡片的色板，不影响实际应用。
- `modes` 决定「应用主题时是否自动切换深浅色」，不决定 CSS 是否生效；CSS 是否命中由选择器决定（见下节）。

### 4.1 themes.json

官方主题仓的 `themes.json` 由 `build-manifest.js` 从各主题的 `manifest.json` 生成，**不要手改**：

```bash
cd themes-repo
node build-manifest.js
```

生成脚本会校验必填字段、`category`、`modes` 的取值，并输出 `id/name/version/description/author/icon/modes/preview`。

---

## 5. CSS 写法

### 5.1 基本规则

1. **所有选择器都必须带 `[data-theme-skin="<主题ID>"]`**，否则会影响默认主题和其他主题。
2. 浅色和深色分开写：浅色用 `:not([data-theme="dark"])`，深色用 `[data-theme="dark"]` 组合。
3. 不要用 `:root`、`html`、`body`、`*` 作为无限定的顶层选择器。
4. 不要用 `@import` 引入外部资源。
5. 尽量只覆盖变量；确实需要覆盖组件时，所有选择器都加主题前缀。

### 5.2 选择器模板

```css
/* 浅色：只在没有 data-theme="dark" 时生效 */
[data-theme-skin="theme-my-skin"]:not([data-theme="dark"]) {
  --bg-primary: #ffffff;
  --text-primary: #333333;
  --primary-color: #4a9eff;
}

/* 深色：同时带 data-theme="dark" 和皮肤属性 */
[data-theme="dark"][data-theme-skin="theme-my-skin"] {
  --bg-primary: #1a1a1a;
  --text-primary: #e0e0e0;
  --primary-color: #5ba8ff;
}
```

只支持深色的主题可以不写浅色块，只写深色块；只支持浅色的主题只写浅色块。

### 5.3 特异性说明

- 应用默认变量定义在 `:root`（特异性 0,1,0）和 `html[data-theme="dark"]`（0,1,1）。
- 裸写 `[data-theme-skin="..."]` 是 0,1,0，与 `:root` 相同，但主题 CSS 后加载，浅色下能覆盖。
- **深色下必须写 `[data-theme="dark"][data-theme-skin="..."]`（0,2,0）**，否则裸皮肤选择器的特异性低于 `html[data-theme="dark"]`，深色变量不会被覆盖。
- 需要覆盖具体组件时，选择器至少要和被覆盖的规则同等特异；不要用 `!important` 大面积压。

### 5.4 最小示例

```css
[data-theme-skin="theme-my-skin"]:not([data-theme="dark"]) {
  --primary-color: #e8a33d;
  --primary-hover: #d4912f;
  --primary-light: #fdf3e0;
  --bg-primary: #fffaf0;
  --bg-secondary: #f7f1e6;
  --text-primary: #5c4a33;
  --text-secondary: #8a7358;
  --border-color: #e3d6c0;
  --sidebar-bg: #f3ead9;
  --editor-bg: #fffaf0;
  --card-bg: #fffaf0;

  --btn-primary-bg: #e8a33d;
  --btn-primary-text: #ffffff;
  --menu-bg: #fffaf0;
  --menu-border: #e3d6c0;
  --menu-hover: #f3ead9;
  --input-bg: #ffffff;
  --input-border: #d8c7ad;
  --input-text: #5c4a33;
  --input-placeholder: #a08c72;
}

[data-theme="dark"][data-theme-skin="theme-my-skin"] {
  --primary-color: #f0b45c;
  --primary-hover: #f5c364;
  --primary-light: #3d2f12;
  --bg-primary: #262014;
  --bg-secondary: #2f281a;
  --text-primary: #efe2c8;
  --text-secondary: #c8b795;
  --border-color: #4a3d28;
  --sidebar-bg: #211a11;
  --editor-bg: #262014;
  --card-bg: #2f281a;

  --btn-primary-bg: #f0b45c;
  --btn-primary-text: #1a1a1a;
  --menu-bg: #2f281a;
  --menu-border: #4a3d28;
  --menu-hover: #3a3020;
  --input-bg: #211a11;
  --input-border: #5a4a30;
  --input-text: #efe2c8;
  --input-placeholder: #9a8768;
}
```

---

## 6. 完整 CSS 变量表

以下变量定义在 `apps/desktop/pages/styles/theme.css`。主题至少覆盖常用色；变量缺失时回退默认值。列表按用途分组，变量名是唯一权威。

### 6.1 主色调

- `--primary-color`：主色（按钮、链接、选中态）
- `--primary-hover`：主色悬停
- `--primary-light`：主色浅底（选中背景、标签底色）

### 6.2 背景

- `--bg-primary`：页面/编辑器主背景
- `--bg-secondary`：侧边栏、卡片次背景
- `--bg-tertiary`：输入框、按钮三级背景
- `--bg-hover`：悬停背景
- `--bg-active`：激活背景
- `--board-canvas-bg`：白板画布背景（比卡片背景更深，用于区分卡片）

### 6.3 文字

- `--text-primary`：主要文字
- `--text-secondary`：次要文字
- `--text-tertiary`：辅助信息
- `--text-inverse`：深色背景上的反色文字

### 6.4 边框

- `--border-color`：标准边框
- `--border-color-hover`：边框悬停
- `--border-color-light`：浅边框
- `--border-light`：更浅的分隔线
- `--border-dark`：深边框
- `--app-border-color`：窗口/应用边框

### 6.5 阴影

- `--shadow-sm`：小阴影
- `--shadow-md`：中阴影
- `--shadow-lg`：大阴影

### 6.6 功能色

- `--success-color`：成功
- `--warning-color`：警告
- `--error-color`：错误
- `--info-color`：信息

### 6.7 标题栏

- `--titlebar-bg`：标题栏背景
- `--titlebar-text`：标题栏文字
- `--titlebar-btn-hover-bg`：模块按钮悬停背景
- `--titlebar-btn-active-bg`：模块按钮激活背景
- `--titlebar-btn-active-text`：模块按钮激活文字/图标

### 6.8 侧边栏

- `--sidebar-bg`：侧边栏背景
- `--sidebar-text`：侧边栏文字
- `--sidebar-border`：侧边栏边框

### 6.9 编辑器

- `--editor-bg`：编辑器背景
- `--editor-text`：编辑器正文
- `--editor-border`：编辑器边框

### 6.10 卡片

- `--card-bg`：卡片背景
- `--card-preview-bg`：画廊/瀑布流/时间线卡片预览背景
- `--card-preview-border`：卡片预览边框
- `--card-border`：卡片边框
- `--card-hover`：卡片悬停
- `--card-shadow`：卡片阴影颜色
- `--card-shadow-hover`：卡片悬停阴影颜色

### 6.11 按钮

- `--btn-primary-bg`：主按钮背景
- `--btn-primary-text`：主按钮文字
- `--btn-secondary-bg`：次按钮背景
- `--btn-secondary-text`：次按钮文字
- `--btn-hover-bg`：次按钮悬停背景

### 6.12 菜单/下拉

- `--menu-bg`：菜单背景
- `--menu-border`：菜单边框
- `--menu-hover`：菜单项悬停

### 6.13 输入框

- `--input-bg`：输入框背景
- `--input-border`：输入框边框
- `--input-text`：输入文字
- `--input-placeholder`：占位文字

### 6.14 看板

- `--kanban-column-bg`：看板列背景
- `--kanban-card-bg`：看板卡片背景
- `--kanban-header-red` / `--kanban-header-purple` / `--kanban-header-pink` / `--kanban-header-blue` / `--kanban-header-green`：看板列头色

### 6.15 滚动条

- `--scrollbar-thumb`：滚动条滑块
- `--scrollbar-thumb-hover`：滚动条滑块悬停

> 新增变量以 `apps/desktop/pages/styles/theme.css` 为准；本表更新时同步该文件。主题可以只覆盖其中一部分，未覆盖的走默认值。

---

## 7. 组件选择器覆盖

只覆盖变量通常够用。如果某些细节仍不协调（例如某个图标的颜色、某个弹层的边框），可以覆盖组件选择器，但必须遵守：

1. 所有选择器都带 `[data-theme-skin="<主题ID>"]`；
2. 只改颜色/阴影/边框等视觉属性，不改 `display`、`position`、尺寸等布局属性；
3. 不使用 `!important`，除非确实压不过且已确认影响范围；
4. 不选中 `.ProseMirror` 内部的节点结构，不隐藏功能按钮。

示例：

```css
/* 只改颜色，不改布局 */
[data-theme-skin="theme-my-skin"] .leftbox {
  border-right-color: var(--border-color);
}

[data-theme-skin="theme-my-skin"] .card-preview {
  box-shadow: var(--card-shadow);
}

[data-theme="dark"][data-theme-skin="theme-my-skin"] .modal-content {
  border-color: var(--border-color);
}
```

参考：`themes/theme-pure/style.css` 做了大量组件级覆盖（264 条规则），可以作为写法参考，但不要直接复制——它的选择器与具体组件类名强耦合，宿主改版后容易失效。

---

## 8. 本地调试与热重载

### 8.1 开发循环

1. 把主题文件放进安装目录并登记 `installed.json`（见第 3 节）。
2. 应用里选中该主题。
3. 直接编辑安装目录里的 `style.css` 并保存。
4. 主进程监听插件目录，约 1 秒内自动重新注入样式；不需要重启应用。
5. 如果没反应，重启应用一次（确认监听是否生效）。

如果不想每次手动复制，可以使用模板里的 `templates/dev-sync.js`：它会监听你的主题源目录并复制 `manifest.json`、`style.css` 到安装目录（按 `folder-language.json` 解析路径）。

### 8.2 深浅色切换

- 左侧栏底部按钮切换浅色/深色；主题 CSS 会按 `data-theme` 命中对应块。
- 测试时三种状态都要看：浅色、深色、切换到其他主题后再切回。
- 如果主题只支持单一模式，应用会自动切到对应模式；确认 `modes` 与实际 CSS 一致。

### 8.3 启用状态

- 主题的启停按工作空间独立。当前空间停用主题后，它不会出现在「基本设置 → 主题」下拉框；在「集市 → 主题」点「应用」会自动在当前空间启用。
- 皮肤选择是全局的；换空间不会改变选中的主题，但目标空间若停用了该主题，会显示默认配色。这是预期行为。

### 8.4 调试变量

开发者工具 Console：

```js
// 当前皮肤
document.documentElement.getAttribute("data-theme-skin");
// 当前深浅
document.documentElement.getAttribute("data-theme");
// 某个变量的实际值
getComputedStyle(document.documentElement).getPropertyValue("--bg-primary");
```

样式节点：

```js
document.getElementById("plugin-style-theme-my-skin");
```

---

## 9. 测试清单

发布前至少检查：

- 浅色/深色两套配色都完整，文字对比度足够（正文至少 4.5:1）。
- 主界面：标题栏、左侧栏、右侧栏、主面板、设置弹窗、确认框、下拉菜单。
- 编辑器：正文、标题、引用、代码块、表格、列表、行内代码、链接、选中态、光标。
- 卡片：仓库网格、画廊、看板、时间线、卡片弹窗、空状态。
- 白板：画布背景、卡片、连线、工具栏、框选。
- 阅读器/网页：PDF/EPUB 阅读区、内嵌浏览器工具栏。
- 滚动条、输入框 placeholder、禁用态、悬停/聚焦态。
- 安装的插件面板（如果用户同时用插件）在主题下仍然可读。
- 切换主题、切换深浅、重启应用后状态正确。
- 没有外部 URL、`@import`、字体文件或图片引用。

---

## 10. 发布到官方主题仓

1. 在 `themes/` 下新建 `theme-<名字>/`，放入 `manifest.json`、`style.css`。
2. 提升 `manifest.json` 的 `version`。
3. 运行 `node build-manifest.js` 生成/更新 `themes.json`。
4. 推送到 `Li-Juan-Siwei/Moozi-themes`。
5. 推送后可选 purge jsDelivr 清单缓存（应用优先走 GitHub Contents API，失败才回退 CDN）：

   ```bash
   curl "https://purge.jsdelivr.net/gh/Li-Juan-Siwei/Moozi-themes@main/themes.json"
   ```

6. 第三方投稿见 `CONTRIBUTING.md`；当前只接受审核通过的主题进入官方仓。

注意：

- `themes.json` 由脚本生成，不要手改；漏条目会导致市场看不到主题。
- 主题文件路径是 `themes/<主题ID>/manifest.json` 与 `style.css`，目录名必须等于 `id`。
- 主题市场不做文件哈希校验（不同于插件），因此审核更重要；不要提交来源不明的 CSS。

---

## 11. 限制与安全

### 11.1 已知限制

- 只有 `manifest.json` + `style.css` 两个文件；不能带图片、字体、音视频。
- 不能执行 JS，不能加交互或数据能力。
- 不能改布局结构；只建议改变量，组件覆盖要克制。
- 皮肤选择是全局的，不能按工作空间使用不同皮肤；启停按空间独立。
- 主题 CSS 注入后对所有窗口生效；没有「仅当前窗口」的主题。
- 宿主改版可能让组件选择器失效；变量是更稳定的接口。

### 11.2 安全

- 不要用 `@import`/`url()` 引用外部资源（可能泄露用户 IP/使用习惯，也会被审核拒绝）。
- 不要用 CSS 覆盖出仿冒按钮、隐藏安全提示或遮挡关闭按钮。
- 主题是纯 CSS，但仍可做钓鱼式覆盖；官方仓会人工审核。
- 用户从非官方渠道安装主题时，应用不会校验哈希；请提醒用户只使用可信来源。

---

## 12. 参考位置

- 主题变量定义：`apps/desktop/pages/styles/theme.css`
- 主题应用逻辑：`packages/core/src/composables/useTheme.js`（`setSkin` 设置 `data-theme-skin`）
- 主题市场下载/安装：`apps/desktop/main/theme-market.js`
- 主题设置界面：`apps/desktop/pages/components/leftpanel/setting/PluginSetting.vue`、`BasicSetting.vue`
- 官方主题：`themes/`
  - `theme-cream`：浅色 + 深色完整示例
  - `theme-obsidian`：仅深色示例
  - `theme-pure`：组件选择器覆盖参考
- 主题模板：`templates/theme-example/`
- 主题 manifest schema：`manifest.schema.json`

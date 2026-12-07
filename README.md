# Moozi-themes

Moozi 桌面端的公开主题分发仓。主题是纯 CSS 皮肤，只有 `manifest.json` + `style.css`；应用通过 GitHub Contents API / jsDelivr / raw 拉取清单与文件，下载后安装到本地用户目录。

- **完整主题指南**：[`THEME_README.md`](./THEME_README.md)（由主项目同步生成，包含 manifest、CSS 写法、完整变量表、调试、发布）
- **最小模板**：[`templates/theme-example/`](./templates/theme-example/)
- **manifest schema**：[`manifest.schema.json`](./manifest.schema.json)
- **清单生成**：`node build-manifest.js`
- **投稿/审核**：[`CONTRIBUTING.md`](./CONTRIBUTING.md)

## 仓库结构

```
themes-repo/
├── themes.json               # 主题清单（应用拉取的入口，由脚本生成，勿手改）
├── build-manifest.js         # 清单生成 + manifest 校验
├── manifest.schema.json      # manifest JSON Schema（编辑器补全用）
├── THEME_README.md           # 完整主题指南（主项目同步生成）
├── CONTRIBUTING.md           # 投稿与审核
├── templates/
│   ├── theme-example/
│   └── dev-sync.js
└── themes/
    └── theme-<name>/         # 每个主题一个目录，目录名 = 主题 ID，必须以 theme- 开头
        ├── manifest.json
        └── style.css
```

## 快速开始

```bash
# 1. 复制模板
cp -r templates/theme-example ../themes/theme-my-skin
cd ../themes/theme-my-skin

# 2. 修改 manifest.json；把 style.css 里的 theme-example 全部替换成 theme-my-skin

# 3. 同步到应用安装目录（自动解析存储根与文件夹命名语言）
node ../../templates/dev-sync.js
```

首次使用还需要在 `<存储根>/共享/插件/installed.json` 登记主题 ID（或在应用「集市 → 主题」点一次应用）。应用监听安装目录，保存 `style.css` 后约 1 秒自动重载。

本地路径、选择器规则、完整变量表、测试清单见 [`THEME_README.md`](./THEME_README.md)。

## 主题 manifest

```json
{
  "name": "我的主题",
  "version": "1.0.0",
  "description": "一句话说明配色风格。",
  "author": "Your Name",
  "icon": "<svg …></svg>",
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
| `version` | 是 | 版本号；更新必须提升 |
| `description` | 否 | 集市卡片描述 |
| `author` | 否 | 作者 |
| `icon` | 否 | 16×16 SVG 字符串 |
| `category` | 是 | 必须是 `"theme"` |
| `modes` | 否 | `["light"]` / `["dark"]` / 两者；缺省两者 |
| `preview` | 否 | 集市卡片色板，`light`/`dark` 各含 `bg`、`text`、`primary` |

主题不需要 `entry`，也不能带 JS 或额外资源文件（下载器只取 `manifest.json` + `style.css`）。

## CSS 写法

所有选择器都必须带主题 ID：

```css
/* 浅色 */
[data-theme-skin="theme-my-skin"]:not([data-theme="dark"]) {
  --primary-color: #e8a33d;
  --bg-primary: #fffaf0;
  --text-primary: #5c4a33;
}

/* 深色：必须同时带 data-theme="dark"，否则特异性压不过默认深色变量 */
[data-theme="dark"][data-theme-skin="theme-my-skin"] {
  --primary-color: #f0b45c;
  --bg-primary: #262014;
  --text-primary: #efe2c8;
}
```

- 不要用 `:root`、`html`、`body`、`*` 做无限定覆盖。
- 不要用 `@import` 或外部 `url()`。
- 完整 65 个变量见 [`THEME_README.md`](./THEME_README.md) 第 6 节。

## themes.json 格式

数组，每项从对应主题的 `manifest.json` 生成：

```json
[
  {
    "id": "theme-candy",
    "name": "糖果乐园",
    "version": "1.0.0",
    "description": "……",
    "author": "Moozi Team",
    "icon": "<svg …></svg>",
    "modes": ["light"],
    "preview": { "light": { "bg": "#fffbf0", "text": "#3d2c45", "primary": "#ff6b9d" } }
  }
]
```

- `id` 必须与 `themes/` 下的目录名一致，并以 `theme-` 开头。
- 运行 `node build-manifest.js` 生成；脚本会校验必填字段、`category`、`modes`、`preview`，不通过时退出码为 1。
- 不要手改 `themes.json`。

## 应用端拉取顺序

应用按以下顺序依次尝试，全部失败时使用本地磁盘缓存：

1. 清单：GitHub Contents API（实时）→ jsDelivr → GitHub raw → 本地缓存
2. 主题文件：GitHub Contents API → jsDelivr → GitHub raw

主题文件路径为 `<base>/themes/<theme-id>/manifest.json` 与 `style.css`。

## 新增 / 更新主题

1. 在 `themes/` 下新建 `theme-<name>/`，编写 `manifest.json` 和 `style.css`。
2. 提升 `manifest.json` 的 `version`。
3. 运行 `node build-manifest.js` 更新 `themes.json`。
4. 推送到本仓库后，可选 purge jsDelivr 清单缓存：

   ```bash
   curl "https://purge.jsdelivr.net/gh/Li-Juan-Siwei/Moozi-themes@main/themes.json"
   ```

## 开发指南副本

`THEME_README.md` 是主项目 `scripts/sync-public-docs.js` 生成的分发副本，不要直接编辑。改主项目的 `THEME_README.md` 后运行：

```bash
node scripts/sync-public-docs.js
```

再提交本仓库。

## 安全说明

主题是纯 CSS，不执行 JS，但仍可以用 CSS 做视觉覆盖/仿冒界面。请务必：

- 不引用外部资源（`@import`、远程 `url()`）；
- 不隐藏安全提示、关闭按钮或仿冒按钮；
- 保持文字对比度（正文至少 4.5:1）；
- 审核清单见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。

## 投稿

见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。提交即表示你有权分发该主题，并同意按仓库现有许可证/授权方式发布（如无明确许可证，以仓库说明为准）。

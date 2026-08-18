# Moozi-themes

Mozi 桌面端的远程主题仓库。应用通过 jsDelivr CDN 拉取本仓库的主题清单和主题文件，下载后安装到本地用户目录。

## 仓库结构

```
themes-repo/
├── themes.json          # 主题清单（应用拉取的入口）
└── themes/
    └── <theme-id>/      # 每个主题一个目录，theme-id 即目录名
        ├── manifest.json
        └── style.css
```

## themes.json 格式

数组，每项字段均从对应主题的 `manifest.json` 提取：

```json
[
  {
    "id": "theme-candy",
    "name": "糖果乐园",
    "version": "1.0.0",
    "description": "……",
    "author": "Mozi",
    "icon": "<svg …></svg>",
    "modes": ["light"],
    "preview": { "light": { "bg": "#fffbf0", "text": "#3d2c45", "primary": "#ff6b9d" } }
  }
]
```

- `id` 必须与 `themes/` 下的目录名一致，并以 `theme-` 开头。
- `preview` 用于应用内的主题卡片色板预览（light/dark 可选）。
- `modes` 声明主题支持 `light` / `dark` 中的哪些模式。

## 应用端 CDN 地址

应用按以下顺序依次尝试源，全部失败时使用本地磁盘缓存：

1. jsDelivr：`https://cdn.jsdelivr.net/gh/Li-Juan-Siwei/Moozi-themes@main/themes.json`
2. GitHub raw：`https://raw.githubusercontent.com/Li-Juan-Siwei/Moozi-themes/main/themes.json`

主题文件路径为 `<base>/themes/<theme-id>/manifest.json` 与 `<base>/themes/<theme-id>/style.css`。

## 如何新增主题

1. 在 `themes/` 下新建 `theme-<name>/` 目录，编写 `manifest.json`（含 `category: "theme"`、`modes`、`preview`）和 `style.css`。
2. `style.css` 中的选择器形如：
   ```css
   [data-theme-skin="theme-<name>"]:not([data-theme="dark"]) { --primary-color: …; }
   [data-theme="dark"][data-theme-skin="theme-<name>"] { --primary-color: …; }
   ```
3. 在 `themes.json` 中追加对应条目（id 与目录名一致），并提升 `version`。
4. 推送到 GitHub 后，jsDelivr 可能需要数分钟刷新缓存；如需立即生效，可临时用 `@<commit-sha>` 代替 `@main` 验证。

更新已有主题时记得同时更新 `manifest.json` 与 `themes.json` 中的 `version`，应用端靠版本号差异提示更新。

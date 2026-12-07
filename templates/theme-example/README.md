# theme-example 模板

最小主题模板：`manifest.json` + `style.css`。

## 使用

1. 把本目录复制成 `themes/theme-<你的名字>/`（目录名 = 主题 ID，必须以 `theme-` 开头）。
2. 修改 `manifest.json` 的 `name`、`version`、`description`、`author`、`icon`、`modes`、`preview`。
3. 把 `style.css` 里所有 `theme-example` 替换成你的主题 ID。
4. 调整浅色块 `[data-theme-skin="..."]:not([data-theme="dark"])` 和深色块 `[data-theme="dark"][data-theme-skin="..."]` 的颜色。
5. 运行 `node build-manifest.js` 更新 `themes.json`。

本地安装/调试：把 `manifest.json`、`style.css` 放进 `<存储根>/共享/插件/<主题ID>/` 并登记 `installed.json`，或用 `templates/dev-sync.js` 自动同步。

完整说明见主项目 `THEME_README.md`，发布流程见 `../README.md`。

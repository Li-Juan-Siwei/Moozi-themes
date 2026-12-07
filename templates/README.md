# 主题模板

`theme-example/` 是最小主题模板（`manifest.json` + `style.css`），带浅色/深色变量示例。

## 快速使用

```bash
cp -r templates/theme-example ../themes/theme-my-skin
cd ../themes/theme-my-skin
# 修改 manifest.json，替换 style.css 里的 theme-example
node ../../templates/dev-sync.js
```

同步脚本会把 `manifest.json`、`style.css` 复制到：

- 正式安装版：`<存储根>/共享/插件/<主题ID>/`
- 开发版：`node ../../templates/dev-sync.js --dev` → `~/Documents/moozi-dev-note/共享/插件/<主题ID>/`
- 自定义存储根：`--root "D:/Moozi"`；直接指定目标：`--out "D:/Moozi/共享/插件/theme-my-skin"`

首次使用仍需在 `installed.json` 登记主题 ID，或在应用「集市 → 主题」点一次应用。

## 参考

- 完整主题指南：主项目 `THEME_README.md`
- manifest schema：`../manifest.schema.json`
- 发布说明：`../README.md`

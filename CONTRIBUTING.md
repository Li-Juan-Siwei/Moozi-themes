# 主题投稿与审核

本仓是 Moozi 桌面端的官方主题分发仓。主题是纯 CSS，不执行 JS，但仍可能通过视觉覆盖影响用户判断，需要人工审核。

## 投稿前自检

- [ ] 已读 [`THEME_README.md`](./THEME_README.md)，目录名以 `theme-` 开头，等于主题 ID。
- [ ] `manifest.json` 通过 [`manifest.schema.json`](./manifest.schema.json)：`name`、`version`、`category: "theme"`、`modes`、`preview` 完整。
- [ ] `style.css` 所有选择器都带 `[data-theme-skin="<主题ID>"]`。
- [ ] 深色块使用 `[data-theme="dark"][data-theme-skin="<主题ID>"]`（否则压不过默认深色变量）。
- [ ] 没有 `@import`、外部 `url()`、字体文件、图片文件；主题包只有两个文件。
- [ ] 没有用 CSS 隐藏关闭按钮、安全提示、权限弹窗，或伪造按钮。
- [ ] 浅色/深色都检查过；正文对比度至少 4.5:1。
- [ ] 切换主题、切换深浅、重启应用后状态正常。
- [ ] 更新了 `version`，已运行 `node build-manifest.js` 更新 `themes.json`。

## 审核清单（维护者）

- 选择器是否全部限定在主题 ID 下，是否影响默认主题或其他主题。
- 是否只改颜色/阴影/边框；有没有改布局、隐藏功能元素、覆盖交互区域。
- 深色/浅色是否都完整；输入框 placeholder、禁用态、选中态、悬停态是否可辨。
- 是否引用了外部资源或跟踪像素。
- `preview` 是否与实际配色一致；描述是否夸大。
- 组件选择器是否与当前宿主类名匹配；是否容易随版本失效（变量优先）。
- 作者是否有权分发配色/图标；是否复制了未授权主题。

## 提交流程

1. Fork 本仓，在 `themes/theme-<name>/` 下提交 `manifest.json` + `style.css`。
2. 运行 `node build-manifest.js`，把生成的 `themes.json` 一并提交。
3. 开 Pull Request，附浅色/深色截图（可选但推荐）和主题用途说明。
4. 维护者按清单审核；通过后合并，可选 purge `themes.json` 缓存。
5. 版本更新走同样的流程；不要直接改已发布版本。

## 安全说明

- 主题是 CSS，不执行脚本；但可以用视觉覆盖做钓鱼式界面，审核重点在此。
- 主题市场不做文件哈希校验（不同于插件），因此不要从未知来源安装主题。
- 提交即表示你有权分发该主题，并同意按仓库现有许可证/授权方式发布；如仓库没有明确许可证，以仓库说明为准。

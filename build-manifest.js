/**
 * 生成 themes.json 清单
 *
 * 扫描 themes/ 下每个主题目录，读取 manifest.json，校验必填字段后
 * 输出 id/name/version/description/author/icon/modes/preview。
 *
 * 用法：node build-manifest.js
 */
const fs = require("fs");
const path = require("path");

const themesDir = path.join(__dirname, "themes");
const outputPath = path.join(__dirname, "themes.json");

const problems = [];
const list = [];

function check(condition, message) {
  if (!condition) problems.push(message);
}

for (const entry of fs.readdirSync(themesDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const id = entry.name;
  const dir = path.join(themesDir, id);
  const manifestPath = path.join(dir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.warn(`跳过 ${id}：缺少 manifest.json`);
    continue;
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  } catch (e) {
    problems.push(`${id}: manifest.json 不是合法 JSON（${e.message}）`);
    continue;
  }

  const before = problems.length;
  check(id.startsWith("theme-"), `${id}: 目录名必须以 theme- 开头`);
  check(!!manifest.name, `${id}: 缺少 name`);
  check(!!manifest.version, `${id}: 缺少 version`);
  check(manifest.category === "theme", `${id}: category 必须是 theme`);
  if (manifest.modes !== undefined) {
    check(Array.isArray(manifest.modes), `${id}: modes 必须是数组`);
    if (Array.isArray(manifest.modes)) {
      check(
        manifest.modes.every((m) => m === "light" || m === "dark"),
        `${id}: modes 只能包含 light/dark`
      );
      check(new Set(manifest.modes).size === manifest.modes.length, `${id}: modes 不能重复`);
    }
  }
  if (manifest.preview !== undefined) {
    for (const mode of ["light", "dark"]) {
      const item = manifest.preview?.[mode];
      if (item === undefined) continue;
      check(!!item && typeof item === "object", `${id}: preview.${mode} 必须是对象`);
      if (item && typeof item === "object") {
        for (const key of ["bg", "text", "primary"]) {
          check(typeof item[key] === "string" && item[key], `${id}: preview.${mode}.${key} 必须是非空字符串`);
        }
      }
    }
  }
  if (problems.length > before) continue;

  list.push({
    id,
    name: manifest.name || id,
    version: manifest.version || "1.0.0",
    description: manifest.description || "",
    author: manifest.author || "",
    icon: manifest.icon || "",
    modes: Array.isArray(manifest.modes) ? manifest.modes : ["light", "dark"],
    ...(manifest.preview ? { preview: manifest.preview } : {}),
  });
}

if (problems.length) {
  console.error("主题清单校验失败：");
  for (const message of problems) console.error(`  - ${message}`);
  process.exit(1);
}

list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
fs.writeFileSync(outputPath, JSON.stringify(list, null, 2) + "\n", "utf-8");
console.log(`已生成 themes.json（${list.length} 个主题）`);

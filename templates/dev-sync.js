// 主题开发同步脚本（无第三方依赖，放在主题目录根运行）
//
//   node dev-sync.js                 # 同步到正式安装版存储根
//   node dev-sync.js --dev           # 同步到开发版 moozi-dev-note
//   node dev-sync.js --root <目录>   # 指定自定义存储根
//   node dev-sync.js --out <目录>    # 直接指定目标主题目录
//
// 应用主进程监听插件安装目录，文件同步后约 1 秒自动重载。
// 首次使用仍需在 installed.json 登记主题 ID，或在应用「集市」安装/应用一次。
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const themeDir = __dirname;
const themeId = path.basename(themeDir);

const SHARED_DIR = { zh: "共享", zht: "共享", en: "Shared" };
const PLUGINS_DIR = { zh: "插件", zht: "外掛", en: "plugins" };

function readArg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : null;
}

const useDev = process.argv.includes("--dev");
const explicitRoot = readArg("--root");
const explicitOut = readArg("--out");

function readFolderLanguage(root) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(root, "folder-language.json"), "utf-8"));
    return data.language || "zh";
  } catch {
    return "zh";
  }
}

function resolveInstallDir() {
  if (explicitOut) return path.resolve(explicitOut);
  const root = explicitRoot
    ? path.resolve(explicitRoot)
    : path.join(os.homedir(), "Documents", useDev ? "moozi-dev-note" : "moozi-note");
  const lang = readFolderLanguage(root);
  return path.join(
    root,
    SHARED_DIR[lang] || SHARED_DIR.zh,
    PLUGINS_DIR[lang] || PLUGINS_DIR.zh,
    themeId
  );
}

const installDir = resolveInstallDir();

function copyFile(name) {
  const src = path.join(themeDir, name);
  if (!fs.existsSync(src)) return;
  const dest = path.join(installDir, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  console.log(`[dev-sync] ${name} -> ${dest}`);
}

function syncAll() {
  copyFile("manifest.json");
  copyFile("style.css");
}

function scheduleSync() {
  clearTimeout(scheduleSync.timer);
  scheduleSync.timer = setTimeout(syncAll, 200);
}

fs.mkdirSync(installDir, { recursive: true });
syncAll();
console.log(`[dev-sync] 主题 ${themeId} 同步目录: ${installDir}`);
console.log("[dev-sync] 如应用未加载，请先在 installed.json 登记该主题（或在集市应用一次）");

try {
  fs.watch(themeDir, { recursive: true }, scheduleSync);
  console.log("[dev-sync] 监听中，修改 style.css/manifest.json 后自动同步");
} catch {
  for (const name of ["manifest.json", "style.css"]) {
    const p = path.join(themeDir, name);
    if (fs.existsSync(p)) {
      try {
        fs.watch(p, scheduleSync);
      } catch {
        /* 忽略无法监听的文件 */
      }
    }
  }
  console.log("[dev-sync] 监听中（降级模式）");
}

// cr: Abdul MD
// owner/cleanjunk — ek file: metadata + code feature (gabungan se engine8/plugins/owner/cleanjunk.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "cleanjunk",
  "command": [
    "cleanjunk",
    "bersihsampah",
    "cleansampah",
    "cleantrash"
  ],
  "category": "owner",
  "desc": "Clean karein file Trash (.bak, .corrupted, .tmp, .old) poore project bot, Included folder session/storage",
  "usage": ".cleanjunk [delete karein]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/cleanjunk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cleanjunk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "cleanjunk",
    alias: ["bersihsampah", "cleansampah", "cleantrash"],
    category: "owner",
    description: "Clean karein file Trash (.bak, .corrupted, .tmp, .old) mein tamam project bot, Included folder session/storage",
    usage: ".cleanjunk [delete karein]",
    example: ".cleanjunk delete karein",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const SKIP_DIRS = new Set([
    "node_modules",
    ".git",
    "assets",
  ]);
  
  const SENSITIVE_DIRS = new Set([
    "session",
    "sessions",
    "auth",
    "storage",
  ]);
  
  const JUNK_PATTERNS = [
    /\.bak$/i,
    /\.corrupted(\.\d+)?\.bak$/i,
    /\.corrupted(\.\d+)?$/i,
    /\.tmp$/i,
    /\.old$/i,
    /\.orig$/i,
    /^\.DS_Store$/i,
    /\.log\.\d+$/i,
  ];
  
  function formatBytes(bytes) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }
  
  function scanDir(dir, results, root, inSensitive = false) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
  
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
  
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        if (entry.name.startsWith(".")) continue;
  
        const nowSensitive = inSensitive || SENSITIVE_DIRS.has(entry.name.toLowerCase());
        scanDir(fullPath, results, root, nowSensitive);
        continue;
      }
  
      if (JUNK_PATTERNS.some((p) => p.test(entry.name))) {
        let size = 0;
        try {
          size = fs.statSync(fullPath).size;
        } catch {}
        results.push({
          path: path.relative(root, fullPath),
          fullPath,
          size,
          sensitive: inSensitive,
        });
      }
    }
  }
  
  function formatRow(r) {
    return r.sensitive ? `⚠️ ${r.path}` : r.path;
  }
  
  async function handler(m, { sock }) {
    try {
      const root = process.cwd();
      const results = [];
      scanDir(root, results, root);
  
      if (results.length === 0) {
        await m.react("✅");
        return m.reply(`✅ Nahi maujood hai file Trash mila. Project ho chuka saaf!`);
      }
  
      const totalSize = results.reduce((s, r) => s + r.size, 0);
      const sensitiveCount = results.filter((r) => r.sensitive).length;
      const confirm = (m.args[0] || "").toLowerCase();
      const isConfirmed = confirm === "hapus" || confirm === "yes" || confirm === "confirm";
  
      if (!isConfirmed) {
        await m.react("🧹");
  
        const shown = results.slice(0, 30);
        const tableData = shown.map((r, i) => [
          (i + 1).toString(),
          formatRow(r),
          formatBytes(r.size),
        ]);
  
        const extra = results.length - shown.length;
  
        await sock.sendTable(
          m.chat,
          "Clean Junk - Preview",
          ["#", "File", "Ukuran"],
          tableData,
          m,
          {
            headerText: `Mila ${results.length} file Trash | Total: ${formatBytes(totalSize)}${sensitiveCount > 0 ? `\n⚠️ ${sensitiveCount} folder mein session/storage/auth` : ""}${extra > 0 ? `\n(${extra} file baqi nahi show kiya gaya)` : ""}`,
            footer: `Chunein Action neeche ye`,
          }
        );
  
        await sock.sendMessage(
          m.chat,
          {
            text: `⚠️ ${results.length} file Trash Ready delete kiya gaya (${formatBytes(totalSize)}).${sensitiveCount > 0 ? `\n⚠️ Included ${sensitiveCount} file folder mein session/storage/auth.` : ""}\nLanjutkan?`,
            footer: "Clean Junk",
            interactiveButtons: [
              {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                  display_text: "🗑️ Sab delete karein",
                  id: `${m.prefix}cleanjunk delete karein`,
                }),
              },
              {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                  display_text: "🔄 Scan Repeat",
                  id: `${m.prefix}cleanjunk`,
                }),
              },
            ],
          },
          { quoted: m },
        );
        return;
      }
  
      let deleted = 0;
      let deletedSize = 0;
      let deletedSensitive = 0;
      const deletedList = [];
      const failed = [];
  
      for (const r of results) {
        try {
          fs.unlinkSync(r.fullPath);
          deleted++;
          deletedSize += r.size;
          if (r.sensitive) deletedSensitive++;
          deletedList.push(r);
        } catch (err) {
          failed.push(`${r.path} (${err.message})`);
        }
      }
  
      await m.react("✅");
  
      const shown = deletedList.slice(0, 30);
      const tableData = shown.map((r, i) => [
        (i + 1).toString(),
        formatRow(r),
        formatBytes(r.size),
      ]);
      const extra = deletedList.length - shown.length;
  
      await sock.sendTable(
        m.chat,
        "Clean Junk - Complete",
        ["#", "File Deleted", "Ukuran"],
        tableData,
        m,
        {
          headerText: `✅ Deleted: ${deleted} file (${formatBytes(deletedSize)})${deletedSensitive > 0 ? ` | ⚠️ ${deletedSensitive} se session/storage/auth` : ""}${failed.length > 0 ? ` | ❌ Failed: ${failed.length}` : ""}${extra > 0 ? `\n(${extra} file baqi nahi show kiya gaya)` : ""}`,
          footer: failed.length > 0 ? `Nakaam: ${failed.slice(0, 5).join(", ")}` : "Project ho chuka saaf!",
        }
      );
  
      await sock.sendMessage(
        m.chat,
        {
          text: `Khatam cleaning ${deleted} file Trash.`,
          footer: "Clean Junk",
          interactiveButtons: [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🔄 Check karein Dobara",
                id: `${m.prefix}cleanjunk`,
              }),
            },
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "📂 List Plugin",
                id: `${m.prefix}lpc`,
              }),
            },
          ],
        },
        { quoted: m },
      );
    } catch (error) {
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// owner/gantiscraper — ek file: metadata + code feature (gabungan se engine7/plugins/owner/gantiscraper.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gantiscraper",
  "command": [
    "gantiscraper",
    "replacescraper",
    "updatescraper",
    "gantiscrape"
  ],
  "category": "owner",
  "desc": "change karein code scraper jo pehle se maujood hai mein src/scraper",
  "usage": ".gantiscraper [namafile]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/gantiscraper", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gantiscraper.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { pathToFileURL } = require("url");
  const { hotReloadPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.e7.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "gantiscraper",
    alias: ["replacescraper", "updatescraper", "gantiscrape"],
    category: "owner",
    description: "Badlein code scraper jo ho chuka maujood hai di src/scraper",
    usage: ".gantiscraper [namafile]",
    example: ".gantiscraper ig",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const SCRAPER_DIR = path.join(process.cwd(), "src", "scraper");
  const PLUGINS_DIR = path.join(process.cwd(), "plugins");
  
  function listScrapers() {
    if (!fs.existsSync(SCRAPER_DIR)) return [];
    return fs
      .readdirSync(SCRAPER_DIR)
      .filter((f) => f.endsWith(".js"))
      .map((f) => f.replace(".js", ""));
  }
  
  function findScraperFile(name) {
    const files = fs.readdirSync(SCRAPER_DIR).filter((f) => f.endsWith(".js"));
  
    for (const file of files) {
      if (file.replace(".js", "").toLowerCase() === name.toLowerCase()) {
        return { file, path: path.join(SCRAPER_DIR, file) };
      }
    }
    return null;
  }
  
  function walkJsFiles(dir) {
    if (!fs.existsSync(dir)) return [];
  
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const files = [];
  
    for (const entry of entries) {
      const entryPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...walkJsFiles(entryPath));
        continue;
      }
      if (entry.isFile() && entry.name.endsWith(".js")) {
        files.push(entryPath);
      }
    }
  
    return files;
  }
  
  function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  
  function findDependentPluginFiles(scraperName) {
    const escapedName = escapeRegex(scraperName);
    const patterns = [
      new RegExp(`src[\\/]scraper[\\/]${escapedName}\\.js`, "i"),
      new RegExp(`scraper[\\/].*${escapedName}\\.js`, "i"),
    ];
  
    return walkJsFiles(PLUGINS_DIR).filter((filePath) => {
      const content = fs.readFileSync(filePath, "utf8");
      return patterns.some((pattern) => pattern.test(content));
    });
  }
  
  async function hotReloadScraperModule(filePath) {
    const fileUrl = pathToFileURL(path.resolve(filePath)).href;
    await import(`${fileUrl}?t=${Date.now()}`);
    return { success: true };
  }
  
  async function hotReloadDependentPlugins(scraperName) {
    const dependentFiles = findDependentPluginFiles(scraperName);
    const results = [];
  
    for (const dependentFile of dependentFiles) {
      const reloadResult = await hotReloadPlugin(dependentFile);
      results.push({
        file: path.relative(process.cwd(), dependentFile),
        success: !!reloadResult?.success,
        error: reloadResult?.error || null,
      });
    }
  
    return results;
  }
  
  async function handler(m, { sock }) {
    const quoted = m.quoted;
    const args = m.args;
  
    if (args[0]?.toLowerCase() === "list") {
      const scrapers = listScrapers();
      if (!scrapers.length) {
        return m.reply(`📂 Folder src/scraper khali`);
      }
  
      let text = `📂 *List SCRAPER*\n\n` + `╭─〔 *src/scraper* 〕───⬣\n`;
  
      scrapers.forEach((s, i) => {
        const stat = fs.statSync(path.join(SCRAPER_DIR, `${s}.js`));
        text += `│ ${i + 1}. \`${s}.js\` (${(stat.size / 1024).toFixed(1)} KB)\n`;
      });
  
      text +=
        `╰───────⬡\n\n` +
        `Total: ${scrapers.length} scraper\n\n` +
        `> Istemal karein \`${m.prefix}gantiscraper <naam>\` ke sath reply code`;
  
      return m.reply(text);
    }
  
    if (!quoted) {
      return m.reply(
        `🔄 *Badlein SCRAPER*\n\n` +
          `Reply code scraper naya ke sath caption:\n` +
          `\`${m.prefix}gantiscraper\` - Auto detect se export\n` +
          `\`${m.prefix}gantiscraper namafile\` - Custom naam file\n\n` +
          `📋 *Dekhein list scraper:*\n` +
          `\`${m.prefix}gantiscraper list\`\n\n` +
          `⚠️ *Warning:*\nCode purana hoga mein-backup pehle change kiya ja sakta hai`,
      );
    }
  
    let code = quoted.text || quoted.body || "";
  
    if (
      quoted.mimetype === "application/javascript" ||
      quoted.filename?.endsWith(".js")
    ) {
      try {
        code = (await quoted.download()).toString();
      } catch (e) {
        return m.reply(`❌ *Nakaam*\n\nFailed download file`);
      }
    }
  
    if (!code || code.length < 30) {
      return m.reply(`❌ *Nakaam*\n\nCode bohot chota hai ya ghalat hai`);
    }
  
    const hasExport =
      code.includes("module.exports") ||
      code.includes("export ") ||
      code.includes("export default") ||
      code.includes("export {");
  
    if (!hasExport) {
      return m.reply(
        `❌ *Nakaam*\n\nCode nahi hai format scraper jo valid\nZaroori maujood hai export`,
      );
    }
  
    let fileName = args[0];
  
    if (!fileName) {
      const defaultMatch = code.match(
        /export\s+default\s+(?:async\s+)?function\s+(\w+)|export\s+default\s+(\w+)/,
      );
      if (defaultMatch) {
        fileName = defaultMatch[1] || defaultMatch[2];
      } else {
        const namedExport = code.match(
          /export\s+(?:async\s+)?function\s+(\w+)|export\s+const\s+(\w+)\s*=/,
        );
        if (namedExport) {
          fileName = namedExport[1] || namedExport[2];
        }
      }
    }
  
    if (!fileName) {
      return m.reply(
        `❌ *Nakaam*\n\nNahi sakta hai mendeteksi naam scraper\nUse karein \`${m.prefix}gantiscraper <namafile>\``,
      );
    }
  
    fileName = fileName.toLowerCase().replace(/[^a-z0-9\-_]/g, "");
  
    if (!fileName) {
      return m.reply(`❌ *Nakaam*\n\nName file ghalat hai`);
    }
  
    await m.react("🕕");
  
    try {
      if (!fs.existsSync(SCRAPER_DIR)) {
        fs.mkdirSync(SCRAPER_DIR, { recursive: true });
      }
  
      const existing = findScraperFile(fileName);
      let filePath = path.join(SCRAPER_DIR, `${fileName}.js`);
      let isNewFile = !existing;
      let backupPath = null;
      let oldSize = 0;
  
      if (existing) {
        filePath = existing.path;
        oldSize = fs.statSync(filePath).size;
  
        const backupDir = path.join(process.cwd(), "backup", "scraper");
        if (!fs.existsSync(backupDir)) {
          fs.mkdirSync(backupDir, { recursive: true });
        }
  
        const timestamp = new Date()
          .toISOString()
          .replace(/[:.]/g, "-")
          .slice(0, 19);
        backupPath = path.join(backupDir, `${fileName}_${timestamp}.js`);
        fs.copyFileSync(filePath, backupPath);
      }
  
      fs.writeFileSync(filePath, code);
  
      let scraperReload = { success: false };
      let pluginReloads = [];
  
      try {
        scraperReload = await hotReloadScraperModule(filePath);
        pluginReloads = await hotReloadDependentPlugins(fileName);
      } catch (reloadError) {
        if (backupPath && fs.existsSync(backupPath)) {
          fs.copyFileSync(backupPath, filePath);
        } else if (isNewFile && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        throw reloadError;
      }
  
      await m.react("✅");
  
      let replyText =
        `✅ *SCRAPER ${isNewFile ? "ADDED" : "CHANGE KIYA JA SAKTA HAI"}*\n\n` +
        `╭─〔 *DETAIL* 〕───⬡\n` +
        `│ File: \`${fileName}.js\`\n` +
        `│ Folder: \`src/scraper\`\n` +
        `│ Size: \`${code.length} bytes\`\n`;
  
      if (!isNewFile) {
        replyText += `│ Old Size: \`${oldSize} bytes\`\n`;
      }
  
      replyText += `╰───────⬡\n\n`;
  
      if (backupPath) {
        const relBackup = path.relative(process.cwd(), backupPath);
        replyText += `💾 *Backup:*\n\`${relBackup}\`\n\n`;
      }
  
      const reloadSuccess = pluginReloads.filter((item) => item.success);
      const reloadFailed = pluginReloads.filter((item) => !item.success);
  
      replyText +=
        `🔄 *Hot Reload:*\n` +
        `- Scraper: ${scraperReload.success ? "✅ Success" : "⚠️ Pending"}\n` +
        `- Plugin Detected: ${pluginReloads.length}\n` +
        `- Plugin Kamyab Reload: ${reloadSuccess.length}\n` +
        `- Plugin Nakaam Reload: ${reloadFailed.length}\n\n`;
  
      if (reloadSuccess.length) {
        replyText += `✅ *Plugin Reloaded:*\n`;
        replyText += reloadSuccess
          .slice(0, 10)
          .map((item) => `- \`${item.file}\``)
          .join("\n");
        replyText += `\n\n`;
      }
  
      if (reloadFailed.length) {
        replyText += `⚠️ *Plugin Nakaam Reload:*\n`;
        replyText += reloadFailed
          .slice(0, 10)
          .map(
            (item) => `- \`${item.file}\`${item.error ? ` (${item.error})` : ""}`,
          )
          .join("\n");
        replyText += `\n\n`;
      }
  
      if (!pluginReloads.length) {
        replyText += `ℹ️ Nahi maujood hai plugin jo seedha mengimpor scraper ye.\n\n`;
      }
  
      if (reloadFailed.length > 0) {
        replyText += `⚠️ Kuch hissa reload nakaam, restart bot shayad required`;
      } else {
        replyText += `Scraper ho chuka on aur Ready istemal hota hai!`;
      }
  
      return m.reply(replyText);
    } catch (error) {
      await m.react("☢");
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

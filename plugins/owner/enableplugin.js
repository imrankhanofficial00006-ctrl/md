// cr: Abdul MD
// owner/enableplugin — ek file: metadata + code feature (gabungan se engine3/plugins/owner/enableplugin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "enableplugin",
  "command": [
    "enableplugin",
    "eplugin",
    "pluginenable",
    "onplugin"
  ],
  "category": "owner",
  "desc": "Enabling wapas plugin jo disabled",
  "usage": ".enableplugin <nama_plugin>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/enableplugin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/enableplugin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "enableplugin",
    alias: ["eplugin", "pluginenable", "onplugin"],
    category: "owner",
    description: "Enabling wapis plugin jo disabled",
    usage: ".enableplugin <nama_plugin>",
    example: ".enableplugin sticker",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function findPluginFile(pluginName) {
    const pluginsDir = path.join(process.cwd(), "plugins");
    const categories = fs.readdirSync(pluginsDir).filter((f) => {
      return fs.statSync(path.join(pluginsDir, f)).isDirectory();
    });
  
    for (const category of categories) {
      const categoryPath = path.join(pluginsDir, category);
      const files = fs.readdirSync(categoryPath).filter((f) => f.endsWith(".js"));
  
      for (const file of files) {
        try {
          const filePath = path.join(categoryPath, file);
          const plugin = await import(`file://${filePath.replace(/\\/g, "/")}`);
  
          if (!plugin.config) continue;
  
          const name = Array.isArray(plugin.config.name)
            ? plugin.config.name[0]
            : plugin.config.name;
  
          const aliases = plugin.config.alias || [];
  
          if (name === pluginName || aliases.includes(pluginName)) {
            return { filePath, plugin, category, file };
          }
        } catch {}
      }
    }
  
    return null;
  }
  
  async function handler(m, { sock }) {
    const args = m.args || [];
    const pluginName = args[0]?.toLowerCase();
  
    if (!pluginName) {
      return m.reply(
        `🔌 *ᴇɴᴀʙʟᴇ ᴘʟᴜɢɪɴ*\n\n` +
          `> Naam likhein plugin jo chahte hain enabled\n\n` +
          `*Contoh:*\n` +
          `> \`${m.prefix}enableplugin sticker\`\n` +
          `> \`${m.prefix}enableplugin tiktok\``,
      );
    }
  
    const found = await findPluginFile(pluginName);
  
    if (!found) {
      return m.reply(`❌ Plugin *${pluginName}* nahi mila!`);
    }
  
    const { filePath, plugin, category, file } = found;
  
    if (plugin.config.isEnabled !== false) {
      return m.reply(`⚠️ Plugin *${pluginName}* ho chuka on!`);
    }
  
    try {
      let content = fs.readFileSync(filePath, "utf-8");
  
      content = content.replace(/isEnabled:\s*false/i, "isEnabled: true");
  
      fs.writeFileSync(filePath, content);
  
      await m.reply(
        `✅ *ᴘʟᴜɢɪɴ ᴇɴᴀʙʟᴇᴅ*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 📦 Plugin: *${plugin.config.name}*\n` +
          `┃ 📁 Category: *${category}*\n` +
          `┃ 📄 File: *${file}*\n` +
          `┃ 🟢 Status: *On hai*\n` +
          `╰┈┈⬡\n\n` +
          `> Restart bot ya istemal karein hot reload ke liye apply.`,
      );
    } catch (error) {
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

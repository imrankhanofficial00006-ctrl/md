// cr: Abdul MD
// maker/windowsmaker — ek file: metadata + code feature (gabungan se engine8/plugins/maker/windowsmaker.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "windowsmaker",
  "command": [
    "windowsmaker",
    "wm2"
  ],
  "category": "maker",
  "desc": "Feature Windows Media Player Maker via API",
  "usage": ".wm <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/windowsmaker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/windowsmaker.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch")); 
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "windowsmaker",
    alias: ["wm2"],
    category: "maker",
    description: "Feature Windows Media Player Maker via API",
    usage: ".wm <text>",
    example: ".wm Kazs",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const API_KEY = "kyzo_f0e476030972b564";
  const BASE_URL = "https://kyzorohan.web.id/api";
  
  async function handler(m, { sock }) {
    const arg = m.args.join(" ").trim();
  
    if (!arg) {
      return m.reply(
        `❌ *Parameter text nahi mila.*\n\n` +
        `*Penggunaan:* ${m.prefix}${m.command} <text>\n` +
        `*Misaal:* ${m.prefix}${m.command} Kazs`
      );
    }
  
    await m.react("🕕");
    try {
      const url = `${BASE_URL}/wmpmaker?text=${encodeURIComponent(arg)}&key=${API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();
  
      if (!data.status || !data.output) throw new Error("Nakaam generate tasveer WMP Maker");
  
      await sock.sendMessage(
        m.chat,
        { image: { url: data.output } },
        { quoted: m }
      );
      
      await m.react("✅");
    } catch (e) {
      console.error("[WINDOWS_MAKER]", e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

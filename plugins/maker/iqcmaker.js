// cr: Abdul MD
// maker/iqcmaker — ek file: metadata + code feature (gabungan se engine8/plugins/maker/iqcmaker.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "iqcmaker",
  "command": [
    "iqcmaker",
    "iqcm"
  ],
  "category": "maker",
  "desc": "Feature IQC Fake Quote Maker via API",
  "usage": ".iqcm <teks>|<replysender>|<replytext>",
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
module.exports = __hm.plugin("maker/iqcmaker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/iqcmaker.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch")); 
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "iqcmaker",
    alias: ["iqcm"], 
    category: "maker",
    description: "Feature IQC Fake Quote Maker via API",
    usage: ".iqcm <text>|<replysender>|<replytext>",
    example: ".iqcm gmau|wlee|dih",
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
        `*Penggunaan:* ${m.prefix}${m.command} <text>|<replysender>|<replytext>\n` +
        `*Misaal:* ${m.prefix}${m.command} gmau|wlee|dih`
      );
    }
  
    await m.react("🕕");
    try {
      
      const [teks, replysender = "User", replytext = "Pesan"] = arg.split("|");
  
      const url = `${BASE_URL}/iqc?teks=${encodeURIComponent(teks.trim())}&replysender=${encodeURIComponent(replysender.trim())}&replytext=${encodeURIComponent(replytext.trim())}&key=${API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();
  
      if (!data.status || !data.output) throw new Error("Nakaam generate tasveer IQC");
  
      await sock.sendMessage(
        m.chat,
        { image: { url: data.output } },
        { quoted: m }
      );
      
      await m.react("✅");
    } catch (e) {
      console.error("[IQC_MAKER]", e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

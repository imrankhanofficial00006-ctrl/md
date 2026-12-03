// cr: Abdul MD
// tools/caribug — ek file: metadata + code feature (gabungan se engine3/plugins/tools/caribug.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "caribug",
  "command": [
    "caribug",
    "debug",
    "findbug"
  ],
  "category": "tools",
  "desc": "search karein bug mein code pemrograman",
  "usage": ".caribug [code] ya reply code",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 20,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/caribug", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/caribug.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "caribug",
    alias: ["debug", "findbug"],
    category: "tools",
    description: "Talash karein bug mein code pemrograman",
    usage: ".caribug [code] ya reply code",
    example: ".caribug function test() {}",
    cooldown: 20,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { args }) {
    let code = m.quoted?.text || args.join(" ");
  
    if (!code) {
      return m.reply(
        `*🐛 Talash karein BUG*\n\nSend karein code ya reply paigham code ke liye talash kar raha bug.\n\nMisaal:\n\`${m.prefix}caribug function test() {}\``
      );
    }
  
    m.react("🕕");
  
    try {
      const apiUrl = `https://api.cuki.biz.id/api/aicode/caribug`;
      const res = await axios.get(apiUrl, {
        params: {
          apikey: config.APIkey.cuki,
          code: code,
          language: "auto"
        },
        timeout: 60000
      });
  
      const data = res.data;
  
      if (!data.success || !data.data) {
        throw new Error("Nakaam menganalisa code se server");
      }
  
      const info = data.data;
      const meta = info.metadata;
      const bugInfo = info.bugsFound;
      
      let text = `🐛 *Nateeja ANALISA BUG*\n\n`;
      text += `*Bahasa:* ${meta.detectedLanguage}\n`;
      text += `*Tingkat:* ${meta.severityInfo.level} ${meta.severityInfo.icon}\n`;
      text += `*Bug Mila:* ${bugInfo.total}\n\n`;
      
      if (bugInfo.summary) {
        text += `*📝 Summary:*\n${bugInfo.summary}\n\n`;
      }
      
      if (info.codeAnalysis?.fixed?.code) {
        text += `*✨ Code Fix:*\n\`\`\`${meta.detectedLanguage}\n${info.codeAnalysis.fixed.code}\n\`\`\`\n\n`;
      }
      
      if (bugInfo.details && bugInfo.details.length > 0) {
        text += `*📌 Detail:* \n`;
        bugInfo.details.forEach((d, i) => {
          text += `- ${d.type || d.description}\n`;
        });
      }
  
      m.react("✅");
      await m.reply(text.trim());
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      console.error("[CariBug]", err.message);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

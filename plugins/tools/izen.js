// cr: Abdul MD
// tools/izen — ek file: metadata + code feature (gabungan se engine3/plugins/tools/izen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "izen",
  "command": [
    "izen",
    "skiplink"
  ],
  "category": "tools",
  "desc": "Bypass shortlink / skiplink use kar raha hai izen",
  "usage": ".izen link",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/izen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/izen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "izen",
    alias: ["skiplink", "izen"],
    category: "tools",
    description: "Bypass shortlink / skiplink use kar raha hai izen",
    usage: ".izen link",
    example: ".izen https://sfl.gl/xxxxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { args, sock }) {
    if (!args[0]) {
      let txt = `🔗 *SKIPLINK BYPASS* 🔗\n\n`;
      txt += `Salam bhai! Ke paas hai link jo mushkil ngelewatin Ad? Sini main help karein lewatin taake seedha ke Destination end!\n\n`;
      txt += `*Method Istemal karein:*\n`;
      txt += `👉 \`${m.prefix}izen <link>\`\n\n`;
      txt += `*Contoh:*\n`;
      txt += `👉 \`${m.prefix}izen https://sfl.gl/xxxxx\``;
      return m.reply(txt);
    }
  
    await m.react("⏳");
    
    try {
      const res = await fetch(`https://anabot.my.id/api/tools/izenLOL?url=${encodeURIComponent(args[0])}&apikey=${(global.apiKeys && global.apiKeys.anabot) || ''}`);
      const json = await res.json();
      
      if (!json.data?.result?.result) {
         return m.reply("❌ Waduh bhai, nakaam ngelewatin link- ye! Koshish karein link doosra ya.");
      }
      
      let txt = `✅ *Kamyab BYPASS LINK!* ✅\n\n`;
      txt += `*Link Asli:* \n`;
      txt += `🔗 ${args[0]}\n\n`;
      txt += `*Nateeja Bypass:* \n`;
      txt += `🚀 ${json.data.result.result}\n\n`;
      txt += `Umeed hai ngebantu ya bhai! ✨`;
      
      await m.reply(txt);
      await m.react("✅");
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      m.reply(`❌ Sorry bhai, koi error aa gaya hai System! 😭\nError: ${e.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

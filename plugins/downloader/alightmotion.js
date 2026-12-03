// cr: Abdul MD
// download/alightmotion — ek file: metadata + code feature (gabungan se engine3/plugins/download/alightmotion.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "alightmotiondl",
  "command": [
    "alightmotiondl",
    "alightmotion",
    "amdl"
  ],
  "category": "downloader",
  "desc": "Download project/preset Alight Motion",
  "usage": ".amdl <link>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/alightmotion", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/alightmotion.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "alightmotiondl",
      alias: ["alightmotion", "amdl"],
      category: "downloader",
      description: "Download project/preset Alight Motion",
      usage: ".amdl <link>",
      example: ".amdl https://alight.link/...",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      if (!text) {
          let help = `📥 *ALIGHT MOTION DOWNLOADER*\n\n`
          help += `Feature ye membantumu download kar raha project ya preset se Alight Motion ke sath asaan!\n\n`
          help += `*Use karne ka tareeqa:*\n`
          help += `- Type karein *${m.prefix}amdl <link_alight_motion>*\n\n`
          help += `*Misaal:* ${m.prefix}amdl https://alight.link/xxxxx`
          return m.reply(help);
      }
  
      await m.react("🕕");
  
      try {
          const targetUrl = text.trim();
  
          const apiUrl = `https://kyzznekoo.zone.id/api/alightmotion/download?url=${encodeURIComponent(targetUrl)}`;
  
          const response = await axios.get(apiUrl, {
              headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
                  "Content-Type": "application/json"
              },
              data: {},
              timeout: 60000
          });
  
          const data = response.data;
  
          if (!data || !data.status || !data.data || !data.data.url) {
              await m.react("❌");
              return m.reply(`Sorry, link Alight Motion wo ghalat hai ya project ho chuka delete kiya gaya.`);
          }
  
          const downloadUrl = data.data.url;
  
          await sock.sendMessage(m.chat, {
              document: { url: downloadUrl },
              mimetype: "application/zip",
              fileName: `AlightMotion_${config.bot.name}.zip`,
              caption: `✅ Kamyab download kar raha preset Alight Motion!`
          }, { quoted: m });
  
          await m.react("✅");
  
      } catch (error) {
          console.error("[AMDL Plugin Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

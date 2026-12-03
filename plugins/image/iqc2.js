// cr: Abdul MD
// canvas/iqc2 — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/iqc2.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "iqc2",
  "command": [
    "iqc2",
    "qc3"
  ],
  "category": "image",
  "desc": "banayein Fake Quote iOS style ke sath Info Battery aur provider.",
  "usage": ".iqc2 [text/reply]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/iqc2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/iqc2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "iqc2",
      alias: ["qc3"],
      category: "image",
      description: "Bana raha Fake Quote iOS style ke sath maloomat Battery aur provider.",
      usage: ".iqc2 [text/reply]",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      try {
          const targetText = text || (m.quoted && m.quoted.text ? m.quoted.text : "");
          
          if (!targetText) {
              return m.reply(
                  `Salam *${m.pushName}*, lagta hai aap abhi nahi entering teksnya.\n\n` +
                  `Meherbani kar ke istemal karein command ke sath format:\n` +
                  `- .iqc2 <text aap>\n` +
                  `- Ya reply karein (reply) paigham shakhs doosra ke sath .iqc2`
              );
          }
  
          await m.react('🕕');
  
          const providers = ["INDOSAT", "TELKOMSEL", "XL", "TRI", "SMARTFREN", "WIFI"];
          const randomProvider = providers[Math.floor(Math.random() * providers.length)];
          
          const now = new Date();
          const jam = now.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).replace('.', ':');
          
          const randomBaterai = Math.floor(Math.random() * (100 - 10 + 1)) + 10; // 10-100
  
          const apiUrl = `https://api.nexray.eu.cc/maker/v1/iqc?text=${encodeURIComponent(targetText)}&provider=${encodeURIComponent(randomProvider)}&jam=${encodeURIComponent(jam)}&baterai=${randomBaterai}`;
          
          await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });
          
          await m.react('✅');
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error("[IQC2 Plugin Error]", error);
          await m.react('❌');
          m.reply(`Sorry *${m.pushName}*, koi error aa gaya hai waqt trying bana raha tasveer quote. Meherbani kar ke dobara koshish karein kuch waqt.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// maker/fakebook — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakebook.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakebook",
  "command": [
    "fakebook",
    "bookquote",
    "quotebuku",
    "fakebuku"
  ],
  "category": "maker",
  "desc": "banayein Image quote estetis gaya Page Book",
  "usage": ".fakebook <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakebook", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakebook.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "fakebook",
    alias: ["bookquote", "quotebuku", "fakebuku"],
    category: "maker",
    description: "Bana raha tasveer quote estetis gaya Page Book",
    usage: ".fakebook <text>",
    example: ".fakebook Mencintaimu hai hal terindah jo kabhi maujood hai.",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    const inputTeks = text || m.text?.split(' ').slice(1).join(' ') || '';
  
    if (!inputTeks) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Usage:\n\`.fakebook <text>\`\n\n` +
        `Misaal:\n\`.fakebook Mencintaimu hai hal terindah jo kabhi maujood hai.\``
      );
    }
  
    await m.react('⏳');
  
    try {
      const apiUrl = `https://api.nexray.web.id/maker/fakebook?teks=${encodeURIComponent(inputTeks.trim())}`;
  
      const response = await withNetworkRetry(() => axios.get(apiUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      }));
  
      await sock.sendMessage(m.chat, {
        image: Buffer.from(response.data),
        caption: `📖 *Fake Book Quote Generated!*`
      }, { quoted: m });
  
      await m.react('✅');
  
    } catch (error) {
      console.error('[FAKEBOOK ERROR]', error);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(error, 'AlwaysCodex FakeBook')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

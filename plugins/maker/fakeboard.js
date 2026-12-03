// cr: Abdul MD
// maker/fakeboard — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakeboard.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakeboard",
  "command": [
    "fakeboard",
    "boardquote",
    "quoteboard",
    "papanquote"
  ],
  "category": "maker",
  "desc": "banayein Image Board quote/kutipan ke sath author custom",
  "usage": ".fakeboard <teks>|<author>",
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
module.exports = __hm.plugin("maker/fakeboard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeboard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "fakeboard",
    alias: ["boardquote", "quoteboard", "papanquote"],
    category: "maker",
    description: "Bana raha tasveer Board quote/kutipan ke sath author custom",
    usage: ".fakeboard <text>|<author>",
    example: ".fakeboard Fixed himmmat agarche codingan error|Alwayscodex",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    const input = text || m.text?.split(' ').slice(1).join(' ') || '';
    const [teks, author] = input.split('|').map(v => v ? v.trim() : '');
  
    if (!teks) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Usage:\n\`.fakeboard <text>|<author>\`\n\n` +
        `Misaal:\n\`.fakeboard Fixed himmmat agarche codingan error|Alwayscodex\``
      );
    }
  
    // Istemal karein naam Sender agar author nahi filled
    const authorName = author || m.pushName || 'Anonymous';
  
    await m.react('⏳');
  
    try {
      const apiUrl = `https://api.nexray.web.id/maker/fakeboard?teks=${encodeURIComponent(teks)}&author=${encodeURIComponent(authorName)}`;
  
      const response = await withNetworkRetry(() => axios.get(apiUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      }));
  
      await sock.sendMessage(m.chat, {
        image: Buffer.from(response.data),
        caption: `🎨 *Fake Board Quote Generated!*`
      }, { quoted: m });
  
      await m.react('✅');
  
    } catch (error) {
      console.error('[FAKEBOARD ERROR]', error);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(error, 'AlwaysCodex FakeBoard')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

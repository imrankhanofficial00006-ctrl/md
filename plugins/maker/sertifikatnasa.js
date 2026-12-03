// cr: Abdul MD
// maker/sertifikatnasa — ek file: metadata + code feature (gabungan se engine7/plugins/maker/sertifikatnasa.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sertifikatnasa",
  "command": [
    "sertifikatnasa",
    "nasacert",
    "sertifnasa",
    "sertifikat-nasa"
  ],
  "category": "maker",
  "desc": "Generate Image Certificate NASA ke sath Name custom",
  "usage": ".sertifikatnasa <nama>",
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
module.exports = __hm.plugin("maker/sertifikatnasa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sertifikatnasa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "sertifikatnasa",
    alias: ["nasacert", "sertifnasa", "sertifikat-nasa"],
    category: "maker",
    description: "Generate tasveer Certificate NASA ke sath naam custom",
    usage: ".sertifikatnasa <naam>",
    example: ".sertifikatnasa John Doe",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    // Lein naam se input ya istemal karein pushName Sender agar nahi filled
    const nameQuery = text ? text.trim() : m.pushName;
  
    if (!nameQuery) {
      return m.reply(`⚠️ *Format Ghalat*\n\nUsage:\n\`.sertifikatnasa <naam>\`\n\nMisaal:\n\`.sertifikatnasa John Doe\``);
    }
  
    const apiUrl = `https://api.nexray.web.id/maker/sertifikat-nasa?nama=${encodeURIComponent(nameQuery)}`;
  
    await m.react('⏳');
  
    try {
      const response = await withNetworkRetry(() => fetch(apiUrl, { timeout: 30000 }));
      const contentType = response.headers.get('content-type') || '';
  
      // Agar API returning tasveer seedha (Buffer)
      if (contentType.includes('image')) {
        const imageBuffer = await response.buffer();
        await sock.sendMessage(m.chat, {
          image: imageBuffer,
          caption: `📜 *CERTIFICATE NASA GENERATED* 🚀\n\n👤 *Upar Naam:* ${nameQuery}`
        }, { quoted: m });
        await m.react('✅');
        return;
      }
  
      // Agar API returning JSON
      const resJson = await response.json();
      if ((resJson.status || resJson.success) && resJson.result) {
        const imageUrl = typeof resJson.result === 'string' ? resJson.result : resJson.result.url;
        await sock.sendMessage(m.chat, {
          image: { url: imageUrl },
          caption: `📜 *CERTIFICATE NASA GENERATED* 🚀\n\n👤 *Upar Naam:* ${nameQuery}`
        }, { quoted: m });
        await m.react('✅');
      } else {
        await m.react('❌');
        m.reply(`❌ *Nakaam generate:* ${resJson.message || 'Error aa gaya hai par server API.'}`);
      }
  
    } catch (err) {
      console.error('[CERTIFICATE NASA ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(err, 'AlwaysCodex Certificate NASA')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

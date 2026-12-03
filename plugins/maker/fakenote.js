// cr: Abdul MD
// maker/fakenote — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakenote.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakenote",
  "command": [
    "fakenote"
  ],
  "category": "maker",
  "desc": "Generate Image Note speech bubble meme",
  "usage": ".fakenote name|Message|avatar_url",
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
module.exports = __hm.plugin("maker/fakenote", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakenote.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "fakenote",
    alias: [],
    category: "maker",
    description: "Generate tasveer Note speech bubble meme",
    usage: ".fakenote name|paigham|avatar_url",
    example: ".fakenote @kyynhz|jadilah insaan berkualitas, nahi menindas ke liye ban gaya Top",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    if (!text) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Usage:\n\`.fakenote name|paigham|avatar_url\`\n\n` +
        `Misaal:\n\`.fakenote @kyynhz|jadilah insaan berkualitas, nahi menindas ke liye ban gaya Top\``
      );
    }
  
    // Parse parameter: name | paigham | avatar
    let [inputName, inputMessage, inputAvatar] = text.split('|').map(v => v ? v.trim() : '');
  
    // Agar user sirf entering paigham baghair "|", naam automatic se pushName
    if (!inputMessage && inputName) {
      inputMessage = inputName;
      inputName = m.pushName ? `@${m.pushName.replace(/\s+/g, '').toLowerCase()}` : '@user';
    }
  
    if (!inputMessage) {
      return m.reply(`⚠️ Daalein paigham jo chahte hain show kiya gaya par note!`);
    }
  
    await m.react('⏳');
  
    try {
      let avatarUrl = inputAvatar || '';
  
      // Agar avatar nahi filled via URL, koshish karein lein PP Sender se WhatsApp
      if (!avatarUrl) {
        try {
          avatarUrl = await sock.profilePictureUrl(m.sender, 'image');
        } catch {
          avatarUrl = 'https://telegra.ph/file/24167123924712411.jpg'; // Fallback default avatar
        }
      }
  
      const apiUrl = `https://api.nexray.web.id/maker/fakenote?name=${encodeURIComponent(inputName)}&message=${encodeURIComponent(inputMessage)}&avatar=${encodeURIComponent(avatarUrl)}`;
  
      const response = await withNetworkRetry(() => fetch(apiUrl, { timeout: 30000 }));
      const contentType = response.headers.get('content-type') || '';
  
      // Agar API returning tasveer seedha (Buffer)
      if (contentType.includes('image')) {
        const imageBuffer = await response.buffer();
        await sock.sendMessage(m.chat, {
          image: imageBuffer,
          caption: `✨ *Fake Note Generated!*`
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
          caption: `✨ *Fake Note Generated!*`
        }, { quoted: m });
        await m.react('✅');
      } else {
        await m.react('❌');
        m.reply(`❌ *Nakaam generate:* ${resJson.message || 'Error aa gaya hai par server API.'}`);
      }
  
    } catch (err) {
      console.error('[FAKENOTE ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(err, 'AlwaysCodex Fake Note')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// maker/quotephoto — ek file: metadata + code feature (gabungan se engine7/plugins/maker/quotephoto.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "quotephoto",
  "command": [
    "quotephoto",
    "qphoto",
    "quotepic",
    "katatutur",
    "picturequote"
  ],
  "category": "maker",
  "desc": "banayein Image Quotes quote estetik upar Paper",
  "usage": ".quotephoto Text|author",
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
module.exports = __hm.plugin("maker/quotephoto", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/quotephoto.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "quotephoto",
    alias: ["qphoto", "quotepic", "katatutur", "picturequote"],
    category: "maker",
    description: "Banayein tasveer Quotes quote estetik upar Paper",
    usage: ".quotephoto text|author",
    example: ".quotephoto Mat shak start karne ke liye hal naya|Geto",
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
      return m.reply(`⚠️ *Format Ghalat*\n\nUsage:\n\`.quotephoto text|author\`\n\nMisaal:\n\`.quotephoto Mat shak ke liye start kar raha hai hal naya|Geto\``);
    }
  
    // Parse argumen text aur author (pemisah use kar raha hai "|")
    let [teksInput, authorInput] = text.split('|').map(v => v ? v.trim() : '');
  
    if (!teksInput) {
      return m.reply(`⚠️ Text likhein quote jo chahte hain banaya gaya!\n\nMisaal:\n\`.quotephoto Fixed himmmat agarche thaka hua|Geto\``);
    }
  
    // Agar author nahi filled, automatic use kar raha hai pushname / naam Sender
    const authorName = authorInput || m.pushName || 'Anonymous';
    const apiKey = "4ZtwE";
    const apiUrl = `https://api.theresav.biz.id/canvas/reminder?teks=${encodeURIComponent(teksInput)}&author=${encodeURIComponent(authorName)}&apikey=${apiKey}`;
  
    await m.react('⏳');
  
    try {
      const response = await fetch(apiUrl);
      const contentType = response.headers.get('content-type') || '';
  
      // Agar API seedha returning tasveer (Buffer)
      if (contentType.includes('image')) {
        const imageBuffer = await response.buffer();
        await sock.sendMessage(m.chat, {
          image: imageBuffer,
          caption: `✨ *Quote Photo Generated!*`
        }, { quoted: m });
        await m.react('✅');
        return;
      }
  
      // Agar API returning JSON
      const resJson = await response.json();
      if (resJson.status && resJson.result) {
        const imageUrl = typeof resJson.result === 'string' ? resJson.result : resJson.result.url;
        await sock.sendMessage(m.chat, {
          image: { url: imageUrl },
          caption: `✨ *Quote Photo Generated!*`
        }, { quoted: m });
        await m.react('✅');
      } else {
        await m.react('❌');
        m.reply(`❌ *Nakaam generate:* ${resJson.message || 'Error aa gaya hai par server API.'}`);
      }
  
    } catch (err) {
      console.error('[QUOTE Photo ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Occurred Error:* ${err.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// canvas/applemusic — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/applemusic.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "applemusic-canvas",
  "command": [
    "applemusic-canvas",
    "applemusic",
    "applecanvas"
  ],
  "category": "image",
  "desc": "banayein Image pemutar Apple Music se Photo",
  "usage": ".applemusic-canvas Title | Artist (reply Image)",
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
module.exports = __hm.plugin("canvas/applemusic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/applemusic.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
    name: "applemusic-canvas",
    alias: ["applemusic", "applecanvas"],
    category: "image",
    description: "Banayein tasveer pemutar Apple Music se Photo",
    usage: ".applemusic-canvas unwan | Artist (reply tasveer)",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function uploadImage(buffer) {
    const form = new FormData();
    form.append('file', buffer, { filename: 'image.jpg', contentType: 'image/jpeg' });
    
    const response = await axios.post('https://c.termai.cc/api/upload?key=AIzaBj7z2z3xBjsk', form, {
        headers: form.getHeaders(),
        timeout: 30000
    });
    
    if (response.data?.path) {
        return response.data.path;
    } else if (response.data?.files && response.data.files[0]?.url) {
        return response.data.files[0].url;
    }
    
    throw new Error('Upload nakaam');
  }
  
  async function handler(m, { sock, text }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === "imageMessage");
    
    if (!isImage || !text || !text.includes("|")) {
      let help = `🎵 *APPLE MUSIC CANVAS*\n\n`
      help += `Feature ye istemal hota hai ke liye bana raha desain pemutar gana Apple Music jo awesome se gambarmu!\n\n`
      help += `*Use karne ka tareeqa:*\n`
      help += `- Tasveer bhejein ke sath caption *${m.prefix}applemusic-canvas Unwan Gana | Naam Artist*\n`
      help += `- Ya reply karein (reply) tasveer ke sath paigham *${m.prefix}applemusic-canvas Unwan Gana | Naam Artist*\n\n`
      help += `*Misaal:* ${m.prefix}applemusic-canvas Glimpse of Us | Joji`
      return m.reply(help);
    }
    
    await m.react("🕕");
    
    try {
      let [title, artist] = text.split("|").map(s => s.trim());
      
      let buffer;
      if (m.quoted && m.quoted.isMedia) {
        buffer = await m.quoted.download();
      } else if (m.isMedia) {
        buffer = await m.download();
      }
      
      if (!buffer) {
        await m.react("❌");
        return m.reply(`Sorry, System nakaam download kar raha tasveer cover jo aap dein.`);
      }
  
      const coverUrl = await uploadImage(buffer);
      
      const apiUrl = `https://my.izuka-api.xyz/api/canvas/apple-music?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}&coverUrl=${encodeURIComponent(coverUrl)}`;
      
      const response = await axios.get(apiUrl, { responseType: 'arraybuffer' });
      
      await sock.sendMessage(m.chat, { image: Buffer.from(response.data) }, { quoted: m });
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[APPLEMUSIC Plugin Error]", error);
      await m.react("❌");
      m.reply(`Sorry, nakaam bana raha canvas Apple Music. Koshish karein dobara kuch waqt.`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

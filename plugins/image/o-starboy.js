// cr: Abdul MD
// canvas/starboy — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/starboy.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "starboy",
  "command": [
    "starboy",
    "canvasstarboy",
    "efekstarboy"
  ],
  "category": "image",
  "desc": "banayein Image Effect Starboy se Photo",
  "usage": ".starboy <reply/kirim foto>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/starboy", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/starboy.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const axios = __hmDef(require("axios"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  
  const pluginConfig = {
    name: "starboy",
    alias: ["canvasstarboy", "efekstarboy"],
    category: "image",
    description: "Banayein tasveer Effect Starboy se Photo",
    usage: ".starboy <reply/bhejein foto>",
    example: ".starboy",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || "";
  
    if (!mime.startsWith("image/")) {
      return m.reply(
        `🌟 *S T A R B O Y*\n\n> Tasveer bhejein ke sath caption *${m.prefix + m.command}* ya reply karein tasveer jo ho chuka bheja gaya.`,
      );
    }
  
    m.react("🕕");
  
    try {
      const media = await q.download();
      if (!media) throw new Error("Download karne mein nakami hui media");
  
      const imageUrl = await uploadImage(media);
      if (!imageUrl) throw new Error("Nakaam uploading tasveer");
  
      const url = `https://api.cuki.biz.id/api/canvas/starboy?apikey=${config.APIkey.cuki}&image=${encodeURIComponent(imageUrl)}`;
      
      const { data } = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000
      });
  
      const imageBuffer = Buffer.from(data, 'binary');
  
      m.react("✅");
      await sock.sendMessage(m.chat, { 
        image: imageBuffer, 
        caption: `🌟 *S T A R B O Y*` 
      }, { quoted: m });
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.log(error);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

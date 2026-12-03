// cr: Abdul MD
// canvas/mvp — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/mvp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mvp",
  "command": [
    "mvp",
    "sertifikatmvp"
  ],
  "category": "image",
  "desc": "banayein certificate MVP",
  "usage": ".mvp <nama>",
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
module.exports = __hm.plugin("canvas/mvp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mvp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "mvp",
    alias: ["sertifikatmvp", "mvp"],
    category: "image",
    description: "Banayein certificate MVP",
    usage: ".mvp <naam>",
    example: ".mvp Fauzan",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
  
    if (!text) {
      return m.reply(`⚠️ Meherbani kar ke daalein naam!\nMisaal: \`${m.prefix}${m.command} Fauzan\``);
    }
  
    if (text.length > 20) {
      return m.reply("⚠️ Naam bohot lamba hai! Max 20 Character.");
    }
  
    await m.react("🕕");
  
    try {
      const backgroundUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772230577235.jpeg";
      
      const response = await axios.get(backgroundUrl, { responseType: 'arraybuffer' });
      const bg = await loadImage(Buffer.from(response.data));
  
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      ctx.font = "bold 32px sans-serif";
      ctx.fillStyle = "#918A81";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
  
      ctx.fillText(text, 640, 530);
  
      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: "🎉 Ye wo certificate MVP aap!"
      }, { quoted: m });
  
      await m.react("✅");
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// canvas/juaraml — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/juaraml.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "juaraml",
  "command": [
    "juaraml"
  ],
  "category": "image",
  "desc": "Banayein certificate Champion Mobile Legends",
  "usage": ".juaraml <nama>",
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
module.exports = __hm.plugin("canvas/juaraml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/juaraml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "juaraml",
    alias: [],
    category: "image",
    description: "Banayein certificate Champion Mobile Legends",
    usage: ".juaraml <naam>",
    example: ".juaraml Fauzan",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  let isFontLoaded = false;
  async function loadFont() {
      if (isFontLoaded) return;
      const fontBuffer = await axios.get("https://files.catbox.moe/8wqg77.ttf", { responseType: "arraybuffer" }).then(r => r.data);
      GlobalFonts.register(Buffer.from(fontBuffer), "Times New Roman");
      isFontLoaded = true;
  }
  
  async function handler(m, { sock }) {
    await loadFont();
    const name = m.text?.trim();
  
    if (!name) {
      return m.reply(`⚠️ Meherbani kar ke daalein namanya!\nMisaal: \`${m.prefix}${m.command} Fauzan\``);
    }
  
    if (name.length > 50) {
      return m.reply(`⚠️ Naam bohot lamba hai! Max 50 Letter.`);
    }
  
    await m.react("🕕");
    
    try {
      const backgroundUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772230373362.jpeg";
      const bgBuffer = await axios.get(backgroundUrl, { responseType: "arraybuffer" }).then(r => r.data);
      const bg = await loadImage(Buffer.from(bgBuffer));
  
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      let fontSize = 45;
      ctx.font = `bold italic ${fontSize}px "Times New Roman"`;
      ctx.fillStyle = "#e6c85e";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
  
      let maxTextWidth = 480;
      while (ctx.measureText(name.toUpperCase()).width > maxTextWidth && fontSize > 10) {
        fontSize--;
        ctx.font = `bold italic ${fontSize}px "Times New Roman"`;
      }
  
      let certX = canvas.width * 0.665;
      let certY = canvas.height * 0.555;
  
      ctx.save();
      ctx.fillStyle = "#090909";
      ctx.fillRect(certX - 250, certY - 40, 500, 80);
      ctx.restore();
  
      ctx.fillText(name.toUpperCase(), certX, certY);
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "🏆 *Certificate Champion ML*" }, { quoted: m });
      await m.react("✅");
  
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

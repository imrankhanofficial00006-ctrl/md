// cr: Abdul MD
// canvas/basket — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/basket.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "basket",
  "command": [
    "basket"
  ],
  "category": "image",
  "desc": "banayein Image basket ke sath Name custom",
  "usage": ".basket <nama>",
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
module.exports = __hm.plugin("canvas/basket", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/basket.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "basket",
    alias: ["basket"],
    category: "image",
    description: "Banayein tasveer basket ke sath naam custom",
    usage: ".basket <naam>",
    example: ".basket Fauzan",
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
      try {
          const fontBuffer = await axios.get("https://files.catbox.moe/8wqg77.ttf", { responseType: "arraybuffer" }).then(r => r.data);
          GlobalFonts.register(Buffer.from(fontBuffer), "ArialBoldBasket");
          isFontLoaded = true;
      } catch (e) { globalThis.__haimiyaCatch?.(e);
      }
  }
  
  async function handler(m, { sock }) {
    await loadFont();
    const text = m.text?.trim();
  
    if (!text) {
      return m.reply(`⚠️ Meherbani kar ke daalein teksnya!\nMisaal: \`${m.prefix}${m.command} Fauzan\``);
    }
  
    if (text.length > 25) {
      return m.reply("⚠️ Naam bohot lamba hai! Max 25 Character.");
    }
  
    await m.react("🕕");
  
    try {
      const backgroundUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772229249253.jpeg";
      const bgBuffer = await axios.get(backgroundUrl, { responseType: 'arraybuffer' }).then(r => r.data);
      const bg = await loadImage(Buffer.from(bgBuffer));
      
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      const fontFace = isFontLoaded ? "ArialBoldBasket" : "sans-serif";
      ctx.font = `bold 40px "${fontFace}"`;
      ctx.fillStyle = "#1a1a1a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
  
      ctx.fillText(text, (canvas.width / 2) - 110, 545);
  
      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: "🏀 Tasveer basket kamyab banaya gaya!"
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

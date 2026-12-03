// cr: Abdul MD
// canvas/nokia — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/nokia.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "nokia",
  "command": [
    "nokia"
  ],
  "category": "image",
  "desc": "banayein meme nokia",
  "usage": ".nokia <nama> | <pesan>",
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
module.exports = __hm.plugin("canvas/nokia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nokia.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "nokia",
    alias: ["nokia"],
    category: "image",
    description: "Banayein meme nokia",
    usage: ".nokia <naam> | <paigham>",
    example: ".nokia Bot | Salam World",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const input = m.text?.trim();
  
    if (!input || !input.includes("|")) {
      return m.reply(`⚠️ Meherbani kar ke daalein naam aur paigham dipisah ke sath Sign |\nMisaal: \`${m.prefix}${m.command} Bot|Salam sab kuch\``);
    }
  
    const [nama, text] = input.split("|").map((v) => v.trim());
  
    if (!nama || !text) {
      return m.reply(`⚠️ Meherbani kar ke lengkapi naam aur paigham!\nMisaal: \`${m.prefix}${m.command} Bot|Halo\``);
    }
  
    await m.react("🕕");
  
    try {
      const bgUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1771087955018.jpeg";
      const response = await axios.get(bgUrl, { responseType: 'arraybuffer' });
      const bg = await loadImage(Buffer.from(response.data));
  
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
  
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      ctx.font = 'bold 52px "Arial Black", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.fillText(nama, 342, 222);
      ctx.fillStyle = "#e1e5eb";
      ctx.shadowBlur = 3;
      ctx.shadowColor = "rgba(255, 255, 255, 0.5)";
      ctx.fillText(nama, 340, 220);
      ctx.shadowBlur = 0;
  
      ctx.font = '32px "Arial Black", sans-serif';
      ctx.fillStyle = "rgba(20, 20, 20, 0.8)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.shadowBlur = 1;
      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
  
      const maxWidth = 580;
      const x = 90;
      let y = 300;
      const lineHeight = 38;
  
      const words = text.split(" ");
      let line = "";
  
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) {
          ctx.fillText(line, x, y);
          line = words[n] + " ";
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, y);
  
      const buffer = await canvas.encode("jpeg");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: `📱 Paigham nokia se ${nama}`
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

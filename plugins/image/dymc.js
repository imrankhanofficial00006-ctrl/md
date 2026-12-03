// cr: Abdul MD
// canvas/dymc — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/dymc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "dymc",
  "command": [
    "dymc",
    "dynamiccircular"
  ],
  "category": "image",
  "desc": "banayein Image ke sath Effect dynamic circular text",
  "usage": ".dymc <teks>",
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
module.exports = __hm.plugin("canvas/dymc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dymc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "dymc",
    alias: ["dymc", "dynamiccircular"],
    category: "image",
    description: "Banayein tasveer ke sath Effect dynamic circular text",
    usage: ".dymc <text>",
    example: ".dymc Abdul MD BOT (sath sath reply Image)",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  function drawCircularText(ctx, text, centerX, centerY, radius) {
    const chars = text.split('');
    const n = chars.length;
    const arcSpan = Math.PI * 0.7;
    const angleIncrement = n > 1 ? arcSpan / (n - 1) : 0;
    const start = Math.PI / 2 + arcSpan / 2;
  
    for (let i = 0; i < n; i++) {
      const char = chars[i];
      const angle = start - i * angleIncrement;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle - Math.PI / 2);
      ctx.strokeText(char, 0, 0);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  }
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
  
    if (!text) {
      return m.reply(`⚠️ Meherbani kar ke daalein text!\nMisaal: \`${m.prefix}${m.command} Salam (sath sath reply karein tasveer)\``);
    }
  
    const msg = m.message;
    const isQuotedImage = m.quoted && (getContentType(m.quoted.message) === "imageMessage" || m.quoted.mtype === "imageMessage");
    const isImage = getContentType(msg) === "imageMessage" || m.mtype === "imageMessage";
  
    if (!isImage && !isQuotedImage) {
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply karein tasveer ke sath caption \`${m.prefix}${m.command} ${text}\``);
    }
  
    await m.react("🕕");
  
    try {
      const targetMsg = isQuotedImage ? m.quoted : m;
      const mediaData = await downloadMediaMessage(
        targetMsg,
        "buffer",
        {},
        { logger: console }
      );
  
      const bgUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1771157829363.jpeg";
      const bgBuffer = await axios.get(bgUrl, { responseType: 'arraybuffer' }).then(r => r.data);
      
      const bg = await loadImage(Buffer.from(bgBuffer));
      const userImg = await loadImage(mediaData);
  
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      const size = 489;
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2 - 12;
  
      const minSide = Math.min(userImg.width, userImg.height);
      const sx = (userImg.width - minSide) / 2;
      const sy = (userImg.height - minSide) / 2;
  
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
  
      ctx.drawImage(
        userImg,
        sx,
        sy,
        minSide,
        minSide,
        centerX - size / 2,
        centerY - size / 2,
        size,
        size
      );
      ctx.restore();
  
      ctx.beginPath();
      ctx.arc(centerX, centerY, size / 2 + 18, 0, Math.PI * 2);
      ctx.lineWidth = 12;
      ctx.strokeStyle = "white";
      ctx.stroke();
  
      ctx.save();
      const maxFontSize = 80;
      const minFontSize = 40;
      let fontSize = maxFontSize;
      if (text.length > 10) fontSize = Math.max(minFontSize, maxFontSize - (text.length - 10) * 2);
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillStyle = "white";
      ctx.strokeStyle = "black";
      ctx.lineWidth = 5;
  
      const radius = size / 2 + 80;
      drawCircularText(ctx, text.toUpperCase(), centerX, centerY + 50, radius);
      ctx.restore();
  
      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: "✨ Kamyab bana raha Effect dymc!"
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

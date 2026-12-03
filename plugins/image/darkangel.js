// cr: Abdul MD
// canvas/darkangel — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/darkangel.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "darkangel",
  "command": [
    "darkangel"
  ],
  "category": "image",
  "desc": "Banayein card dark angel se fotomu",
  "usage": ".darkangel <teks> (reply/send karein Photo)",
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
module.exports = __hm.plugin("canvas/darkangel", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/darkangel.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "darkangel",
    alias: [],
    category: "image",
    description: "Banayein card dark angel se fotomu",
    usage: ".darkangel <text> (reply/bhejein Photo)",
    example: ".darkangel Dark",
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
      return m.reply(`⚠️ Meherbani kar ke daalein teksnya!\nMisaal: \`${m.prefix}${m.command} Halo\``);
    }
  
    let media = null;
    const msgObj = m.quoted?.message ? m.quoted : m;
    const type = getContentType(msgObj.message);
  
    if (!type || type !== "imageMessage") {
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply Photo ke sath command \`${m.prefix}${m.command} <text>\``);
    }
    
    await m.react("🕕");
    
    try {
      media = await downloadMediaMessage(msgObj, "buffer", {});
      if (!media) throw new Error("Nakaam read karta hai media");
  
      const bgUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1771191256062.jpeg";
      const bgBuffer = await axios.get(bgUrl, { responseType: "arraybuffer" }).then(r => r.data);
  
      const bg = await loadImage(Buffer.from(bgBuffer));
      const userImg = await loadImage(media);
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      const circleSize = 130;
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
  
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleSize, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
  
      const scale = Math.max((circleSize * 2 + 20) / userImg.width, (circleSize * 2 + 20) / userImg.height);
      const imgWidth = userImg.width * scale;
      const imgHeight = userImg.height * scale;
  
      ctx.drawImage(
        userImg,
        0, 0, userImg.width, userImg.height,
        centerX - imgWidth / 2,
        centerY - imgHeight / 2,
        imgWidth,
        imgHeight
      );
      ctx.restore();
  
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleSize + 5, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
  
      ctx.save();
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 2;
  
      const maxFontSize = 32;
      const minFontSize = 16;
      let fontSize = maxFontSize;
      if (text.length > 10) fontSize = Math.max(minFontSize, maxFontSize - (text.length - 10));
      ctx.font = `bold ${fontSize}px serif`;
  
      const radius = circleSize + 80;
      drawCircularText(ctx, text.toUpperCase(), centerX, centerY - 25, radius);
      ctx.restore();
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "🖤 *Dark Angel*" }, { quoted: m });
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

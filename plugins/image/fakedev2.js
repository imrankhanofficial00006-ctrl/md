// cr: Abdul MD
// canvas/fakedev2 — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakedev2.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakedev2",
  "command": [
    "fakedev2"
  ],
  "category": "image",
  "desc": "Banayein Image fakedev 2 se fotomu",
  "usage": ".fakedev2 <teks> (reply/send karein Photo)",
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
module.exports = __hm.plugin("canvas/fakedev2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakedev2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "fakedev2",
    alias: [],
    category: "image",
    description: "Banayein tasveer fakedev 2 se fotomu",
    usage: ".fakedev2 <text> (reply/bhejein Photo)",
    example: ".fakedev2 developer",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  const drawCircularTextBottom = (context, str, cx, cy, rad) => {
    const fontSize = 85;
    const arcSpan = Math.PI * 0.6; 
    const textRadius = rad + 75; 
    const chars = str.toUpperCase().split("");
    const n = chars.length;
    const angleIncrement = n > 1 ? arcSpan / (n - 1) : 0;
    const start = (Math.PI / 2) + (arcSpan / 2);
  
    context.font = `bold italic ${fontSize}px "Nunito"`;
    context.fillStyle = "#ffffff";
    context.textAlign = "center";
    context.textBaseline = "middle";
  
    for (let i = 0; i < n; i++) {
      const char = chars[i];
      const angle = start - i * angleIncrement;
      const x = cx + Math.cos(angle) * textRadius;
      const y = cy + Math.sin(angle) * textRadius;
  
      context.save();
      context.translate(x, y);
      context.rotate(angle - Math.PI / 2);
      context.lineWidth = 4;
      context.strokeStyle = "rgba(0,0,0,0.5)";
      context.strokeText(char, 0, 0);
      context.fillText(char, 0, 0);
      context.restore();
    }
  };
  
  let isFontLoaded = false;
  async function loadFont() {
      if (isFontLoaded) return;
      const fontBuffer = await axios.get("https://files.catbox.moe/76wwjt.ttf", { responseType: "arraybuffer" }).then(r => r.data);
      GlobalFonts.register(Buffer.from(fontBuffer), "Nunito");
      isFontLoaded = true;
  }
  
  async function handler(m, { sock }) {
    await loadFont();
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
  
      const bgUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772229788017.jpeg";
      const bgBuffer = await axios.get(bgUrl, { responseType: "arraybuffer" }).then(r => r.data);
  
      const userImg = await loadImage(media);
      const background = await loadImage(Buffer.from(bgBuffer));
  
      const canvas = createCanvas(1024, 1024);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(background, 0, 0, 1024, 1024);
  
      const centerX = 518; 
      const centerY = 455; 
      const radius = 235; 
  
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.clip();
  
      const aspect = userImg.width / userImg.height;
      let drawWidth, drawHeight, dx, dy;
      
      if (aspect > 1) {
        drawHeight = radius * 2;
        drawWidth = drawHeight * aspect;
        dx = centerX - drawWidth / 2;
        dy = centerY - radius;
      } else {
        drawWidth = radius * 2;
        drawHeight = drawWidth / aspect;
        dx = centerX - radius;
        dy = centerY - drawHeight / 2;
      }
      
      ctx.drawImage(userImg, dx, dy, drawWidth, drawHeight);
      ctx.restore();
  
      drawCircularTextBottom(ctx, text.trim(), centerX, centerY, radius);
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "👨‍💻 *Fake Dev v2*" }, { quoted: m });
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

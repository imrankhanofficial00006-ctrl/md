// cr: Abdul MD
// canvas/fakedev3 — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakedev3.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakedev3",
  "command": [
    "fakedev3"
  ],
  "category": "image",
  "desc": "Banayein Image fakedev 3 se fotomu",
  "usage": ".fakedev3 <teks> (reply/send karein Photo)",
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
module.exports = __hm.plugin("canvas/fakedev3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakedev3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "fakedev3",
    alias: [],
    category: "image",
    description: "Banayein tasveer fakedev 3 se fotomu",
    usage: ".fakedev3 <text> (reply/bhejein Photo)",
    example: ".fakedev3 developer",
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
  
      const bgURL = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772226320613.jpeg";
      const blueTickURL = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772220719294.jpeg";
  
      const [bgRes, tickRes] = await Promise.all([
        axios.get(bgURL, { responseType: "arraybuffer" }).then(r => r.data),
        axios.get(blueTickURL, { responseType: "arraybuffer" }).then(r => r.data)
      ]);
  
      const userImage = await loadImage(media);
      const bgImg = await loadImage(Buffer.from(bgRes));
      const tickImg = await loadImage(Buffer.from(tickRes));
  
      const canvas = createCanvas(1080, 1080);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = 263;
  
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      
      // Cut middle ke liye avatar agar proporsional
      const minSide = Math.min(userImage.width, userImage.height);
      const cropX = (userImage.width - minSide) / 2;
      const cropY = (userImage.height - minSide) / 2;
      
      ctx.drawImage(userImage, cropX, cropY, minSide, minSide, centerX - radius, centerY - radius, radius * 2, radius * 2);
      ctx.restore();
  
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
  
      ctx.save();
      ctx.font = "bold 72px 'Segoe UI', 'Arial Black', Arial";
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
  
      const arcSpan = Math.PI * 0.55;
      const textRadius = radius + 75;
      const chars = text.toUpperCase().split("");
      const n = chars.length;
      const angleIncrement = n > 1 ? arcSpan / (n - 1) : 0;
      const start = Math.PI / 2 + arcSpan / 2;
  
      for (let i = 0; i < n; i++) {
          const angle = start - i * angleIncrement;
          const x = centerX + Math.cos(angle) * textRadius;
          const y = centerY + Math.sin(angle) * textRadius;
  
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle - Math.PI / 2);
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 3;
          ctx.strokeText(chars[i], 0, 0);
          ctx.fillText(chars[i], 0, 0);
          ctx.restore();
      }
  
      ctx.restore();
  
      // Hamesha add karein verified tick
      ctx.drawImage(
          tickImg,
          centerX + Math.cos(0) * (radius + 60) - 35,
          centerY - 35,
          70,
          70
      );
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "👨‍💻 *Fake Dev v3*" }, { quoted: m });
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

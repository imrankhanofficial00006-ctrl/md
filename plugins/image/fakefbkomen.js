// cr: Abdul MD
// canvas/fakefbkomen — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakefbkomen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakefbkomen",
  "command": [
    "fakefbkomen",
    "fbkomen",
    "komenfb"
  ],
  "category": "image",
  "desc": "Banayein Image Comment Fake facebook",
  "usage": ".fakefbkomen <nama>|<komentar> (reply/send karein Photo)",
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
module.exports = __hm.plugin("canvas/fakefbkomen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakefbkomen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "fakefbkomen",
    alias: ["fbkomen", "komenfb"],
    category: "image",
    description: "Banayein tasveer Comment Fake facebook",
    usage: ".fakefbkomen <naam>|<komentar> (reply/bhejein Photo)",
    example: ".fakefbkomen Fauzan|Ye Comment main",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
  
  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
  
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const testWidth = ctx.measureText(testLine).width;
  
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
  
    ctx.fillText(line, x, y);
  }
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
    if (!text || !text.includes("|")) {
      return m.reply(`⚠️ Meherbani kar ke daalein naam aur Comment jo dipisahkan ke sath Sign |!\nMisaal: \`${m.prefix}${m.command} Fauzan|Ye Comment\``);
    }
  
    const [nama, ...komenArr] = text.split("|");
    const komentar = komenArr.join("|").trim();
  
    let media = null;
    const msgObj = m.quoted?.message ? m.quoted : m;
    const type = getContentType(msgObj.message);
  
    if (!type || type !== "imageMessage") {
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply Photo ke sath command \`${m.prefix}${m.command}\``);
    }
    
    await m.react("🕕");
    
    try {
      media = await downloadMediaMessage(msgObj, "buffer", {});
      if (!media) throw new Error("Nakaam read karta hai media");
  
      const avatar = await loadImage(media);
      const canvas = createCanvas(1280, 780);
      const ctx = canvas.getContext("2d");
  
      ctx.fillStyle = "#1877f2";
      ctx.fillRect(0, 0, canvas.width, 60);
  
      ctx.fillStyle = "#f0f2f5";
      ctx.fillRect(0, 60, canvas.width, canvas.height - 60);
  
      const postWidth = 800;
      const postX = (canvas.width - postWidth) / 2;
      const postY = 100;
  
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "rgba(0,0,0,0.1)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;
      roundedRect(ctx, postX, postY, postWidth, 600, 10);
      ctx.fill();
      ctx.shadowColor = "transparent";
  
      const postHeaderY = postY + 20;
      ctx.save();
      ctx.beginPath();
      ctx.arc(postX + 30, postHeaderY + 20, 25, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      
      // Cut middle ke liye avatar agar proporsional
      const minSide = Math.min(avatar.width, avatar.height);
      const cropX = (avatar.width - minSide) / 2;
      const cropY = (avatar.height - minSide) / 2;
      ctx.drawImage(avatar, cropX, cropY, minSide, minSide, postX + 5, postHeaderY, 50, 50);
      ctx.restore();
  
      ctx.fillStyle = "#050505";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(nama.trim(), postX + 70, postHeaderY + 25);
  
      ctx.fillStyle = "#65676b";
      ctx.font = "13px sans-serif";
      ctx.fillText("naya sirf · 🌍", postX + 70, postHeaderY + 45);
  
      const imgX = postX + 30;
      const imgY = postHeaderY + 80;
      const imgW = postWidth - 60;
      const imgH = 300;
      ctx.drawImage(avatar, imgX, imgY, imgW, imgH);
  
      ctx.fillStyle = "#050505";
      ctx.font = "16px sans-serif";
      wrapText(ctx, komentar, imgX, imgY + imgH + 40, imgW, 28);
  
      ctx.fillStyle = "#65676b";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText("👍 Pasand · 💬 Comment · ↗️ Share karein", postX + 30, postY + 580);
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "💬 *Fake FB Comment*" }, { quoted: m });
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

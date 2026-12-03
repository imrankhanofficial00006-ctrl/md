// cr: Abdul MD
// canvas/fakewa — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakewa.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakewa",
  "command": [
    "fakewa"
  ],
  "category": "image",
  "desc": "Banayein Profile WA Fake",
  "usage": ".fakewa <nama>|<nomor>|[status] (reply/send karein Photo)",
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
module.exports = __hm.plugin("canvas/fakewa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakewa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "fakewa",
    alias: [],
    category: "image",
    description: "Banayein Profile WA Fake",
    usage: ".fakewa <naam>|<number>|[status] (reply/bhejein Photo)",
    example: ".fakewa Fauzan|08123456789|Busy",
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
      return m.reply(`⚠️ Meherbani kar ke daalein naam aur number!\nMisaal: \`${m.prefix}${m.command} Fauzan|08123456789|Busy\``);
    }
  
    const parts = input.split("|");
    const nama = parts[0]?.trim();
    let nomor = parts[1]?.trim();
    const status = parts[2]?.trim() || "Busy";
  
    if (!nama || !nomor) {
      return m.reply(`⚠️ Parameter 'naam' aur 'number' required`);
    }
  
    if (nomor.startsWith("08")) nomor = "62" + nomor.slice(1);
  
    let media = null;
    const msgObj = m.quoted?.message ? m.quoted : m;
    const type = getContentType(msgObj.message);
  
    if (!type || type !== "imageMessage") {
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply Photo ke sath command \`${m.prefix}${m.command} <naam>|<number>|[status]\``);
    }
  
    await m.react("🕕");
    
    try {
      media = await downloadMediaMessage(msgObj, "buffer", {});
      if (!media) throw new Error("Nakaam read karta hai media");
  
      const bgUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772230249397.jpeg";
      const bgBuffer = await axios.get(bgUrl, { responseType: "arraybuffer" }).then(r => r.data);
  
      const avatar = await loadImage(media);
      const background = await loadImage(Buffer.from(bgBuffer));
  
      const canvas = createCanvas(background.width, background.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(background, 0, 0);
  
      const avatarSize = 350;
      const avatarX = (canvas.width - avatarSize) / 2;
      const avatarY = 163;
      
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      
      const minSide = Math.min(avatar.width, avatar.height);
      const cropX = (avatar.width - minSide) / 2;
      const cropY = (avatar.height - minSide) / 2;
      ctx.drawImage(avatar, cropX, cropY, minSide, minSide, avatarX, avatarY, avatarSize, avatarSize);
      ctx.restore();
  
      ctx.fillStyle = "#25D366";
      ctx.font = "25px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Edit", avatarX + avatarSize / 2, avatarY + avatarSize + 104);
  
      const startY = 760;
      const gapY = 150;
      ctx.textAlign = "left";
      ctx.font = "30px Arial";
      ctx.fillStyle = "#a7a4a4";
      ctx.fillText(nama, 165, startY + 25);
      ctx.fillText(status, 165, startY + gapY + 25);
  
      function formatNomor(n) {
        if (n.startsWith("62") && n.length >= 10) return `+62 ${n.slice(2,5)}-${n.slice(5,9)}-${n.slice(9)}`;
        else if (n.startsWith("+")) return n;
        else if (/^\d+$/.test(n)) return `+${n}`;
        else return n;
      }
  
      ctx.fillText(formatNomor(nomor), 165, startY + gapY * 2 + 25);
      ctx.fillStyle = "#25D366";
      ctx.fillText("Instagram", 165, startY + gapY * 3 + 26);
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "📱 *Fake WA*" }, { quoted: m });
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

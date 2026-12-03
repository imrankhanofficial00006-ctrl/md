// cr: Abdul MD
// canvas/fakeffduo — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakeffduo.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakeffduo",
  "command": [
    "fakeffduo"
  ],
  "category": "image",
  "desc": "Banayein Image banner Fake FF (Duo)",
  "usage": ".fakeffduo <nama1>|<nama2>|[bgNum]",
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
module.exports = __hm.plugin("canvas/fakeffduo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeffduo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "fakeffduo",
    alias: [],
    category: "image",
    description: "Banayein tasveer banner Fake FF (Duo)",
    usage: ".fakeffduo <nama1>|<nama2>|[bgNum]",
    example: ".fakeffduo Fauzan|Bot|1",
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
      const fontBuffer = await axios.get("https://files.catbox.moe/knb2k0.otf", { responseType: "arraybuffer" }).then(r => r.data);
      GlobalFonts.register(Buffer.from(fontBuffer), "TeutonNormal");
      isFontLoaded = true;
  }
  
  async function handler(m, { sock }) {
    await loadFont();
    const input = m.text?.trim();
    if (!input || !input.includes("|")) {
      return m.reply(`⚠️ Meherbani kar ke daalein 2 naam dipisah ke sath Sign |\nMisaal: \`${m.prefix}${m.command} Fauzan|Bot|1\``);
    }
  
    const parts = input.split("|");
    const name1 = parts[0]?.trim();
    const name2 = parts[1]?.trim();
    const bg = parseInt(parts[2]?.trim() || "1");
  
    if (!name1 || !name2) {
      return m.reply(`⚠️ Parameter name1 aur name2 required!`);
    }
  
    const githubBaseUrl = "https://raw.githubusercontent.com/Raavfy-24/Maker/refs/heads/main";
    const max = 50;
  
    if (bg < 1 || bg > max) {
      return m.reply(`⚠️ Background zaroori hai 1-${max}`);
    }
  
    await m.react("🕕");
    
    try {
      const bgUrl = `${githubBaseUrl}/FAKE%20FF%20DUO/${bg}.png`;
      const bgBuffer = await axios.get(bgUrl, { responseType: "arraybuffer" }).then(r => r.data);
  
      const background = await loadImage(Buffer.from(bgBuffer));
      const canvas = createCanvas(background.width, background.height);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
  
      ctx.font = `bold 38px "TeutonNormal"`;
      ctx.textAlign = "center";
  
      ctx.fillStyle = "#ffffff";
      ctx.fillText(name1, 212, canvas.height - 314);
  
      ctx.fillStyle = "#ffb300";
      ctx.fillText(name1, 212, canvas.height - 314);
  
      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.lineWidth = 1.6;
      ctx.strokeText(name1, 212, canvas.height - 314);
  
  
      ctx.fillStyle = "#ffffff";
      ctx.fillText(name2, 740, canvas.height - 434);
  
      ctx.fillStyle = "#ffb300";
      ctx.fillText(name2, 740, canvas.height - 434);
  
      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.lineWidth = 1.6;
      ctx.strokeText(name2, 740, canvas.height - 434);
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "🎮 *Fake FF Duo*" }, { quoted: m });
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

// cr: Abdul MD
// canvas/profileff — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/profileff.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "profileff",
  "command": [
    "profileff",
    "profilff",
    "pff"
  ],
  "category": "image",
  "desc": "banayein Image Profile FF awesome",
  "usage": ".profileff <nama> | <guild> | <bg_index>",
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
module.exports = __hm.plugin("canvas/profileff", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/profileff.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "profileff",
    alias: ["profilff", "pff"],
    category: "image",
    description: "Banayein tasveer Profile FF awesome",
    usage: ".profileff <naam> | <guild> | <bg_index>",
    example: ".profileff Fauzan | Abdul MD | 1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  const backgroundList = [
    "https://files.catbox.moe/6a4utu.jpg",
    "https://files.catbox.moe/bkc7z4.jpg",
    "https://files.catbox.moe/5f4r4j.jpg",
    "https://files.catbox.moe/wgvfbb.jpg",
    "https://files.catbox.moe/wo1fi3.jpg",
    "https://files.catbox.moe/11hbzc.jpg",
    "https://files.catbox.moe/8ahm3q.jpg",
    "https://files.catbox.moe/ohpm1n.jpg",
    "https://files.catbox.moe/nneipb.jpg",
    "https://files.catbox.moe/oge6p6.jpg",
    "https://files.catbox.moe/uoqhpg.jpg"
  ];
  
  let isFontLoaded = false;
  async function loadFont() {
      if (isFontLoaded) return;
      try {
          const fontBuffer = await axios.get("https://files.catbox.moe/knb2k0.otf", { responseType: "arraybuffer" }).then(r => r.data);
          GlobalFonts.register(Buffer.from(fontBuffer), "TeutonFF");
          isFontLoaded = true;
      } catch (e) { globalThis.__haimiyaCatch?.(e);
      }
  }
  
  async function handler(m, { sock }) {
    await loadFont();
    const input = m.text?.trim();
  
    if (!input) {
      return m.reply(`⚠️ Meherbani kar ke daalein naam!\nMisaal: \`${m.prefix}${m.command} Fauzan | Guild | rand\``);
    }
  
    const parts = input.split("|").map(v => v.trim());
    const nickname = parts[0];
    const guild = parts[1] || "";
    let bgPick = parts[2] || "rand";
  
    if (bgPick.toLowerCase() === "rand" || bgPick.toLowerCase() === "random") {
      bgPick = String(Math.floor(Math.random() * backgroundList.length) + 1);
    }
  
    const index = parseInt(bgPick, 10) - 1;
    if (isNaN(index) || index < 0 || index >= backgroundList.length) {
      return m.reply(`⚠️ Background ghalat hai! Chunein number 1–${backgroundList.length} ya 'rand'.`);
    }
  
    await m.react("🕕");
  
    try {
      const bgBuffer = await axios.get(backgroundList[index], { responseType: 'arraybuffer' }).then(r => r.data);
      const bg = await loadImage(Buffer.from(bgBuffer));
      
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      const safeLeft = 300;
      const safeRight = canvas.width - 50;
      const maxWidth = safeRight - safeLeft;
      const x = safeLeft;
      const yName = canvas.height - 200;
      const yGuild = yName + 150;
      
      const fontFamily = isFontLoaded ? "TeutonFF" : "sans-serif";
  
      const fitText = (ctx, text, maxWidth, maxFont, minFont, fontFamily) => {
        let size = maxFont;
        while (size > minFont) {
          ctx.font = `bold ${size}px "${fontFamily}"`;
          if (ctx.measureText(text).width <= maxWidth) break;
          size -= 2;
        }
        return size;
      };
  
      const ellipsize = (ctx, text, maxWidth) => {
        if (ctx.measureText(text).width <= maxWidth) return text;
        let t = text;
        while (t.length > 1 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
        return t + "…";
      };
  
      let nameSize = fitText(ctx, nickname, maxWidth, 90, 26, fontFamily);
      ctx.font = `bold ${nameSize}px "${fontFamily}"`;
      ctx.textAlign = "left";
  
      const drawOutlined = (text, x, y) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillText(text, x, y);
        ctx.fillStyle = "#ffb300";
        ctx.fillText(text, x, y);
        ctx.strokeStyle = "rgba(0,0,0,0.8)";
        ctx.lineWidth = 1.8;
        ctx.strokeText(text, x, y);
      };
  
      drawOutlined(ellipsize(ctx, nickname, maxWidth), x, yName);
  
      if (guild.length > 0) {
        let guildSize = fitText(ctx, guild, maxWidth, 90, 26, fontFamily);
        ctx.font = `bold ${guildSize}px "${fontFamily}"`;
        drawOutlined(ellipsize(ctx, guild, maxWidth), x, yGuild);
      }
  
      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: `🔥 Profile FF kamyab banaya gaya!\n👤 Naam: ${nickname}\n🛡️ Guild: ${guild || "-"}`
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

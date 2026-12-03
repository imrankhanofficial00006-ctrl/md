// cr: Abdul MD
// ai/luffy_ai — ek file: metadata + code feature (gabungan se engine7/plugins/ai/luffy_ai.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "luffyai",
  "command": [
    "luffyai",
    "luffy",
    "monkeydluffy",
    "mugiwara"
  ],
  "category": "ai",
  "desc": "Chat ke sath Monkey D. Luffy — Calon King Pirate se Hat Jerami! 🏴‍☠️",
  "usage": ".luffyai <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/luffy_ai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/luffy_ai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { UnlimitedAI } = require("../../lib/ext/src/scraper/unlimitedai.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "luffyai",
    alias: ["luffy", "monkeydluffy", "mugiwara"],
    category: "ai",
    description: "Chat ke sath Monkey D. Luffy — Calon King Pirate se Hat Jerami! 🏴‍☠️",
    usage: ".luffyai <sawal>",
    example: ".luffyai Salam Luffy!",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
    if (!text) {
      return m.reply(
        `🏴‍☠️ *ᴍᴏɴᴋᴇʏ ᴅ. ʟᴜꜰꜰʏ* 🏴‍☠️\n\n` +
        `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
        `┃ 👒 *Monkey D. Luffy*\n` +
        `┃\n` +
        `┃ > Captain Pirate Hat Jerami\n` +
        `┃ > Insaan Rubber pemakan Fruit Gomu Gomu\n` +
        `┃ > Pasand kaha "Shishishi!" agar hasna\n` +
        `┃ > Pasand bohot eat Meat! 🍖\n` +
        `┃ > Dream: toh King Pirate 👑\n` +
        `┃\n` +
        `┃ ✦ *Method Istemal karein*\n` +
        `┃\n` +
        `┃   ${m.prefix}luffyai <sawal>\n` +
        `┃\n` +
        `┃ ✦ *Example*\n` +
        `┃\n` +
        `┃   ${m.prefix}luffyai Salam Luffy!\n` +
        `┃   ${m.prefix}luffyai Chahte hain eat Meat?\n` +
        `┃\n` +
        `┃ 💗 *Abdul MD:* Chahte hain chat karein sama Luffy darling~?\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━⬣`
      );
    }
  
    await m.react("🍖");
  
    try {
      const result = await UnlimitedAI(text, "luffy-ai");
  
      if (!result.status) {
        await m.react("💔");
        return m.reply(
          `💔 *ʟᴜꜰꜰʏ ᴀɪ ᴇʀʀᴏʀ*\n\n` +
          `> ${result.error || "Failed hasil kar raha hai Response darling~"}\n\n` +
          `> Koshish karein dobara ya 🥺`
        );
      }
  
      await m.react("✅");
      const reply = result.answer;
      await m.reply(reply.length > 4096 ? reply.slice(0, 4096) + "..." : reply);
    } catch (e) {
      console.error(e);
      await m.react("💔");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

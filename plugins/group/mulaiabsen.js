// cr: Abdul MD
// group/mulaiabsen — ek file: metadata + code feature (gabungan se engine3/plugins/group/mulaiabsen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mulaiabsen",
  "command": [
    "mulaiabsen",
    "startabsen",
    "bukaabsen",
    "openabsen"
  ],
  "category": "group",
  "desc": "start karein Session absen Group mein (admin only)",
  "usage": ".mulaiabsen [Details]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/mulaiabsen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mulaiabsen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
    name: "mulaiabsen",
    alias: ["startabsen", "bukaabsen", "openabsen"],
    category: "group",
    description: "Shuru karein Session absen Group mein (admin only)",
    usage: ".mulaiabsen [Details]",
    example: ".mulaiabsen Rapat Weekly",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
    isAdmin: true,
  };
  
  if (!global.absensi) global.absensi = {};
  
  async function handler(m, { sock }) {
    const chatId = m.chat;
  
    if (global.absensi[chatId]) {
      return m.reply(
        `❌ *ᴍᴀsɪʜ ᴀᴅᴀ ᴀʙsᴇɴ*\n\n` +
          `> Abhi bhi maujood hai Session absen Group mein ye!\n\n` +
          `> Type karein *.hapusabsen* ke liye delete kar raha\n` +
          `> ya *.cekabsen* ke liye dekh raha hai list`,
      );
    }
  
    const keterangan = m.text?.trim() || "Absen Daily";
  
    global.absensi[chatId] = {
      keterangan: keterangan,
      createdBy: m.sender,
      createdAt: new Date().toISOString(),
      peserta: [],
    };
  
    const saluranId = config.saluran?.id || "120363424132521336@newsletter";
    const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  
    await m.reply(
      `📋 *ABSEN HO CHUKA ROAD NIHH*\n\n` +
        `「 📋 *ɪɴғᴏ* 」\n` +
        `📝 ${keterangan}\n` +
        `👑 Banaya gaya ki taraf se: @${m.sender.split("@")[0]}\n` +
        `👥 Participant: 0\n\n` +
        `Ke liye aap jo chahte hain ikutan absen, meherbani kar ke type karein *${m.prefix}absen*` +
        `Ke liye admin jo chahte hain check karein absen, meherbani kar ke type karein *${m.prefix}cekabsen*` +
        `Ke liye admin jo chahte hain delete karein absen, meherbani kar ke type karein *${m.prefix}hapusabsen*`,
      { mentions: [m.sender] },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

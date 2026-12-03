// cr: Abdul MD
// group/cekabsen — ek file: metadata + code feature (gabungan se engine3/plugins/group/cekabsen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "cekabsen",
  "command": [
    "cekabsen",
    "listabsen",
    "daftarabsen",
    "lihathadir"
  ],
  "category": "group",
  "desc": "dekhein List Participant jo ho chuka absen",
  "usage": ".cekabsen",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/cekabsen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekabsen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const moment = __hmDef(require("moment-timezone"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
    name: "cekabsen",
    alias: ["listabsen", "daftarabsen", "lihathadir"],
    category: "group",
    description: "Dekhein list Participant jo ho chuka absen",
    usage: ".cekabsen",
    example: ".cekabsen",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  if (!global.absensi) global.absensi = {};
  async function handler(m, { sock }) {
    const chatId = m.chat;
    if (!global.absensi[chatId]) {
      return m.reply(
        `❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ᴀʙsᴇɴ*\n\n` +
          `> Abhi nahi maujood hai Session absen Group mein ye!\n\n` +
          `> Admin sakta hai start kar raha hai ke sath\n` +
          `> *.mulaiabsen [Details]*`,
      );
    }
    const absen = global.absensi[chatId];
    const now = moment().tz("Asia/Jakarta");
    const dateStr = now.format("D MMMM YYYY");
    const createdDate = moment(absen.createdAt).tz("Asia/Jakarta");
    const timeStr = createdDate.format("HH:mm");
    let list = "┃ _Belum maujood hai jo absen_";
    if (absen.peserta.length > 0) {
      list = absen.peserta
        .map((jid, i) => `┃ ${i + 1}. @${jid.split("@")[0]}`)
        .join("\n");
    }
    const saluranId = config.saluran?.id || "120363424132521336@newsletter";
    const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
    await m.reply(
      `📋 *List Jo HO CHUKA ABSEN*\n\n` +
        `╭┈┈⬡「 📋 *INFO* 」\n` +
        `┃ 📝 ${absen.keterangan}\n` +
        `┃ 📅 ${dateStr}\n` +
        `┃ ⏰ Started: ${timeStr}\n` +
        `┃ 👑 Banaya gaya: @${absen.createdBy.split("@")[0]}\n` +
        `├┈┈⬡「 👥 *PARTICIPANT (${absen.peserta.length})* 」\n` +
        `${list}\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `Type karein *${m.prefix}absen* ke liye hadir`,
      { mentions: [...absen.peserta, absen.createdBy] },
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

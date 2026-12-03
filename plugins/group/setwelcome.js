// cr: Abdul MD
// group/setwelcome — ek file: metadata + code feature (gabungan se engine3/plugins/group/setwelcome.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setwelcome",
  "command": [
    "setwelcome",
    "customwelcome"
  ],
  "category": "group",
  "desc": "Set custom welcome message",
  "usage": ".setwelcome <pesan>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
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
module.exports = __hm.plugin("group/setwelcome", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setwelcome.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "setwelcome",
    alias: ["customwelcome"],
    category: "group",
    description: "Set custom welcome paigham",
    usage: ".setwelcome <paigham>",
    example: ".setwelcome Salam {user}, Khush Aamdeed {group}!",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const text = m.fullArgs?.trim() || m.args.join(" ");
  
    if (!text) {
      return m.reply(
        `📝 *sᴇᴛ ᴡᴇʟᴄᴏᴍᴇ*\n\n` +
          `╭┈┈⬡「 📋 *ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀ* 」\n` +
          `┃ ◦ \`{user}\` - Naam member\n` +
          `┃ ◦ \`{number}\` - Number member\n` +
          `┃ ◦ \`{group}\` - Naam group\n` +
          `┃ ◦ \`{desc}\` - Tafseel group\n` +
          `┃ ◦ \`{count}\` - Amount member\n` +
          `┃ ◦ \`{owner}\` - Naam owner group\n` +
          `┃ ◦ \`{date}\` - Tareekh (DD/MM/YYYY)\n` +
          `┃ ◦ \`{time}\` - Waqt (HH:mm WIB)\n` +
          `┃ ◦ \`{day}\` - Din (Monday, Tuesday, wagera)\n` +
          `┃ ◦ \`{bot}\` - Naam bot\n` +
          `┃ ◦ \`{prefix}\` - Prefix bot\n` +
          `╰┈┈⬡\n\n` +
          `\`Contoh:\`\n` +
          `\`${m.prefix}setwelcome Salam {user}! 👋\`\n` +
          `\`Khush aamdeed di {group} par {day}, {date}\``,
      );
    }
  
    db.setGroup(m.chat, { welcomeMsg: text, welcome: true });
    db.save();
  
    m.react("✅");
  
    await m.reply(
      `✅ Khush aamdeed kamyab mein set ban gaya *${text}*\nChahte hain reset? type karein ${m.prefix}resetwelcome`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

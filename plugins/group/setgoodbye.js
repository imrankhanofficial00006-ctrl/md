// cr: Abdul MD
// group/setgoodbye — ek file: metadata + code feature (gabungan se engine3/plugins/group/setgoodbye.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setgoodbye",
  "command": [
    "setgoodbye",
    "customgoodbye"
  ],
  "category": "group",
  "desc": "Set custom goodbye message",
  "usage": ".setgoodbye <pesan>",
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
module.exports = __hm.plugin("group/setgoodbye", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setgoodbye.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "setgoodbye",
    alias: ["customgoodbye"],
    category: "group",
    description: "Set custom goodbye paigham",
    usage: ".setgoodbye <paigham>",
    example: ".setgoodbye Bye {user}, Allah Hafiz dobara!",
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
    const text = m.text || m.args.join(" ");
  
    if (!text) {
      return m.reply(
        `📝 *sᴇᴛ ɢᴏᴏᴅʙʏᴇ*\n\n` +
          `╭┈┈⬡「 📋 *ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀ* 」\n` +
          `┃ ◦ \`{user}\` - Naam member\n` +
          `┃ ◦ \`{number}\` - Number member\n` +
          `┃ ◦ \`{group}\` - Naam group\n` +
          `┃ ◦ \`{desc}\` - Tafseel group\n` +
          `┃ ◦ \`{count}\` - Remaining member\n` +
          `┃ ◦ \`{owner}\` - Naam owner group\n` +
          `┃ ◦ \`{date}\` - Tareekh (DD/MM/YYYY)\n` +
          `┃ ◦ \`{time}\` - Waqt (HH:mm WIB)\n` +
          `┃ ◦ \`{day}\` - Din (Monday, Tuesday, wagera)\n` +
          `┃ ◦ \`{bot}\` - Naam bot\n` +
          `┃ ◦ \`{prefix}\` - Prefix bot\n` +
          `╰┈┈⬡\n\n` +
          `\`Contoh:\`\n` +
          `\`${m.prefix}setgoodbye Bye {user}! 👋\`\n` +
          `\`Allah Hafiz dobara par {day}, {date}\``,
      );
    }
  
    db.setGroup(m.chat, { goodbyeMsg: text, goodbye: true, leave: true });
    db.save();
  
    m.react("✅");
  
    await m.reply(
      `✅ Khuda hafiz kamyab mein set ban gaya *${text}*\nChahte hain reset? type karein ${m.prefix}resetgoodbye`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

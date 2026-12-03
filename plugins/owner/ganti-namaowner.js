// cr: Abdul MD
// owner/badlein-namaowner — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-namaowner.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-namaowner",
  "command": [
    "ganti-namaowner",
    "setnamaowner",
    "setnameowner",
    "setownername"
  ],
  "category": "owner",
  "desc": "change karein Name owner (main ya Extra)",
  "usage": ".ganti-namaowner <nomor> <nama baru>",
  "owner": true,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/ganti-namaowner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-namaowner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { getOwnerName } = require("../../lib/ext/config.e3.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "ganti-namaowner",
    alias: ["setnamaowner", "setnameowner", "setownername"],
    category: "owner",
    description: "Badlein naam owner (bunyadi ya izafi)",
    usage: ".badlein-namaowner <number> <naam naya>",
    example: ".ganti-namaowner 628xxx Fauzan",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, config }) {
    const db = getDatabase();
    const input = m.args;
  
    if (!input[0]) {
      const nameMap = db.setting("ownerNames") || {};
      const mainOwnerNum = config.owner?.number?.[0] || "";
      const mainName = config.owner?.name || "Owner";
      let list = `👤 *ᴏᴡɴᴇʀ ɴᴀᴍᴇ ʟɪsᴛ*\n\n`;
      list += `👑 Main: *${mainName}* (${mainOwnerNum})\n`;
      const entries = Object.entries(nameMap);
      if (entries.length > 0) {
        entries.forEach(([num, name]) => {
          list += `👤 ${num}: *${name}*\n`;
        });
      } else {
        list += `\n> Abhi nahi maujood hai naam custom ke liye owner izafi`;
      }
      list += `\n\n*Penggunaan:*\n`;
      list += `\`${m.prefix}badlein-namaowner <number> <naam>\`\n`;
      list += `\`${m.prefix}badlein-namaowner main <naam>\` — badlein naam owner bunyadi`;
      return m.reply(list);
    }
  
    if (input[0].toLowerCase() === "main") {
      const newName = input.slice(1).join(" ").trim();
      if (!newName) {
        return m.reply(
          `👤 *ɢᴀɴᴛɪ ɴᴀᴍᴀ ᴏᴡɴᴇʀ ᴜᴛᴀᴍᴀ*\n\n> Naam waqt ye: *${config.owner?.name || "-"}*\n\n\`${m.prefix}badlein-namaowner main <naam naya>\``,
        );
      }
      try {
        const configPath = path.join(process.cwd(), "config.js");
        let configContent = fs.readFileSync(configPath, "utf8");
        configContent = configContent.replace(
          /owner:\s*\{[\s\S]*?name:\s*['"]([^'"]*)['"]/,
          (match, oldName) =>
            match
              .replace(`'${oldName}'`, `'${newName}'`)
              .replace(`"${oldName}"`, `'${newName}'`),
        );
        fs.writeFileSync(configPath, configContent);
        config.owner.name = newName;
        return m.reply(
          `✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Naam owner bunyadi change kiya ja sakta hai ke: *${newName}*`,
        );
      } catch (error) {
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  
    const targetNumber = input[0].replace(/[^0-9]/g, "");
    const newName = input.slice(1).join(" ").trim();
  
    if (!targetNumber || targetNumber.length < 10) {
      return m.reply(
        `❌ *ɢᴀɢᴀʟ*\n\n> Number ghalat hai\n\n\`${m.prefix}badlein-namaowner 628xxx NamaOwner\``,
      );
    }
  
    if (!newName) {
      const currentName = getOwnerName(targetNumber);
      return m.reply(
        `👤 *ɴᴀᴍᴀ ᴏᴡɴᴇʀ*\n\n> ${targetNumber}: *${currentName}*\n\n\`${m.prefix}ganti-namaowner ${targetNumber} <naam naya>\``,
      );
    }
  
    const nameMap = db.setting("ownerNames") || {};
    nameMap[targetNumber] = newName;
    db.setting("ownerNames", nameMap);
  
    return m.reply(
      `✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Naam owner *${targetNumber}* change kiya ja sakta hai ke: *${newName}*`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

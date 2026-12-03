// cr: Abdul MD
// owner/delallowner — ek file: metadata + code feature (gabungan se engine8/plugins/owner/delallowner.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "delallowner",
  "command": [
    "delallowner",
    "hapusallowner",
    "delownerall",
    "clearowner",
    "resetowner"
  ],
  "category": "owner",
  "desc": "delete karein tamam owner jo added ke zariye .addowner",
  "usage": ".delallowner ya",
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
module.exports = __hm.plugin("owner/delallowner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delallowner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  const { removeJadibotOwner, getJadibotOwners } = require("../../lib/ext/src/lib/haimiya-jadibot-database.e8.js");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getGroupMode } = require("../../lib/ext/plugins/e8/group/botmode.js");
  
  const pluginConfig = {
    name: "delallowner",
    alias: ["hapusallowner", "delownerall", "clearowner", "resetowner"],
    category: "owner",
    description: "Delete karein sab owner jo shamil kiya gaya ke zariye .addowner",
    usage: ".delallowner ya",
    example: ".delallowner ya",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  // Sama jaise savePanelConfig mein addowner.js: likhein repeat ownerPanels ke config.js
  function saveOwnerPanels() {
    try {
      const configPath = path.join(process.cwd(), "config.js");
      let content = fs.readFileSync(configPath, "utf8");
      const str = JSON.stringify(config.pterodactyl.ownerPanels || []);
      content = content.replace(/ownerPanels:\s*\[.*?\]/s, `ownerPanels: ${str}`);
      fs.writeFileSync(configPath, content, "utf8");
      return true;
    } catch (e) {
      console.error("[DelAllOwner] Nakaam save karein config panel:", e.message);
      return false;
    }
  }
  
  const digits = (v) => String(v || "").replace(/[^0-9]/g, "");
  const toJid = (v) => (digits(v) ? `${digits(v)}@s.whatsapp.net` : null);
  
  async function handler(m, { jadibotId, isJadibot }) {
    const db = getDatabase();
    if (!db) return m.reply("❌ Database abhi nahi Ready, koshish karein dobara.");
  
    const confirmed = ["ya", "yes", "confirm", "y"].includes(
      (m.args[0] || "").toLowerCase(),
    );
  
    const groupMode = m.isGroup ? getGroupMode(m.chat, db) : "private";
    const isCpanelMode = m.isGroup && groupMode === "cpanel";
  
    // ── Tentukan list jo hoga delete kiya gaya ke mutabiq mode ──
    let targets = [];
    let label = "full owner";
  
    if (isJadibot && jadibotId) {
      targets = [...getJadibotOwners(jadibotId)];
      label = "owner jadibot";
    } else if (isCpanelMode) {
      if (!config.pterodactyl) config.pterodactyl = {};
      targets = [...(config.pterodactyl.ownerPanels || [])];
      label = "owner panel";
    } else {
      if (!db.data.owner) db.data.owner = [];
      targets = [...db.data.owner];
    }
  
    if (targets.length === 0) {
      return m.reply(`❌ Nahi maujood hai ${label} nateeja addowner jo sakta hai delete kiya gaya.`);
    }
  
    const mentions = targets.map(toJid).filter(Boolean);
    const list = targets.map((n, i) => `${i + 1}. @${digits(n)}`).join("\n");
  
    if (!confirmed) {
      return m.reply(
        `⚠️ *Delete karein Sab ${label.toUpperCase()}*\n\n${list}\n\n` +
          `Total: *${targets.length}*\n` +
          (isJadibot || isCpanelMode
            ? ""
            : `> Owner bunyadi se config.js nahi shamil hon Deleted.\n`) +
          `\nType karein \`${m.prefix}${m.command} ya\` ke liye aage barhein.`,
        { mentions },
      );
    }
  
    // ── Eksekusi ──
    if (isJadibot && jadibotId) {
      targets.forEach((n) => removeJadibotOwner(jadibotId, n));
    } else if (isCpanelMode) {
      config.pterodactyl.ownerPanels = [];
      if (!saveOwnerPanels()) {
        config.pterodactyl.ownerPanels = targets;
        return m.reply("❌ Nakaam save kar raha hai ke config.js, nahi maujood hai jo delete kiya gaya.");
      }
    } else {
      db.data.owner = [];
      const nameMap = db.setting("ownerNames") || {};
      targets.forEach((n) => delete nameMap[n]);
      db.setting("ownerNames", nameMap);
      db.save();
    }
  
    await m.react("✅");
    return m.reply(
      `✅ *Kamyab*\n\nDelete kar raha hai *${targets.length}* ${label}:\n${list}`,
      { mentions },
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

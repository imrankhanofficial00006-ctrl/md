// cr: Abdul MD
// owner/autojoingc — ek file: metadata + code feature (gabungan se engine3/plugins/owner/autojoingc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autojoingc",
  "command": [
    "autojoingc",
    "autojoin",
    "autojoingroup"
  ],
  "category": "owner",
  "desc": "Auto join Group se link jo Detected chat mein",
  "usage": ".autojoingc on/off",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autojoingc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autojoingc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "autojoingc",
    alias: ["autojoin", "autojoingroup"],
    category: "owner",
    description: "Auto join group se link jo Detected chat mein",
    usage: ".autojoingc on/off",
    example: ".autojoingc on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  const GROUP_LINK_REGEX = /chat\.whatsapp\.com\/([a-zA-Z0-9]{18,24})/gi;
  async function handler(m) {
    const db = getDatabase();
    const arg = (m.args?.[0] || "").toLowerCase();
    if (!arg || !["on", "off"].includes(arg)) {
      const current = db.setting("autoJoinGc") || false;
      return m.reply(
        `🔗 *AUTO JOIN GROUP*\n\nStatus: *${current ? "ON ✅" : "OFF ❌"}*\n\n\`${m.prefix}autojoingc on\` — on karein\n\`${m.prefix}autojoingc off\` — off karein`,
      );
    }
    const enabled = arg === "on";
    db.setting("autoJoinGc", enabled);
    await db.save();
    m.reply(
      `${enabled ? "✅" : "❌"} Auto join group *${enabled ? "enabled" : "disabled"}*`,
    );
  }
  async function autoJoinDetector(m, sock) {
    const db = getDatabase();
    if (!db?.ready) return false;
    if (!db.setting("autoJoinGc")) return false;
    if (!m.body) return false;
    const matches = [...m.body.matchAll(GROUP_LINK_REGEX)];
    if (!matches.length) return false;
    let joined = 0;
    for (const match of matches) {
      const code = match[1];
      try {
        const result = await sock.groupAcceptInvite(code);
        if (result) {
          joined++;
        }
      } catch (e) {
        const msg = e.message || String(e);
        if (msg.includes("already") || msg.includes("participant")) {
          await m.reply(`⚠️ Ho chuka maujood hai Group mein wo`);
        } else if (msg.includes("expired") || msg.includes("revoked")) {
          await m.reply(`❌ Link group ho chuka expired/revoked`);
        } else {
          await m.reply(te(m.prefix, m.command, m.pushName));
        }
      }
    }
    return joined > 0;
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "autoJoinDetector", { enumerable: true, get: () => autoJoinDetector });
  return __hmExports
})

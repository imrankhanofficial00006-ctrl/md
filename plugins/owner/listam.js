// cr: Abdul MD
// owner/listam — ek file: metadata + code feature (gabungan se engine7/plugins/owner/listam.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "listam",
  "command": [
    "listam",
    "amlist",
    "listroleam"
  ],
  "category": "owner",
  "desc": "List user role Alight Motion",
  "usage": ".listam [role]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/listam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/listam.js'
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const { listRole, ROLES, isRealOwner } = require("../../lib/ext/src/lib/am-roles.js");
  
  const pluginConfig = {
    name: "listam",
    alias: ["amlist", "listroleam"],
    category: "owner",
    description: "List user role Alight Motion",
    usage: ".listam [role]",
    example: ".listam partner",
    isOwner: false,
    isPremium: false,
    cooldown: 5,
    isEnabled: true,
  };
  
  async function handler(m, { text, isOwner }) {
    const { getRole } = await Promise.resolve().then(() => __hmNs(require("../../lib/ext/src/lib/am-roles.js")));
    const ownerFlag = Boolean(isOwner || m.isOwner || isRealOwner(m.sender));
    const actor = ownerFlag ? "owner" : getRole(m.sender, false);
    if (actor === "free" || actor === "member") {
      return m.reply("❌ Sirf reseller+ / owner.");
    }
  
    const want = String(text || "").trim().toLowerCase();
    const roles = want && ROLES.includes(want) && want !== "free" ? [want] : ["member", "reseller", "premium", "partner", "owner"];
  
    let out = `*📋 LIST AM ROLE*\n\n`;
    for (const r of roles) {
      const db = listRole(r);
      const keys = Object.keys(db);
      out += `*${r.toUpperCase()}* (${keys.length})\n`;
      if (!keys.length) out += `└ (khali)\n\n`;
      else {
        keys.slice(0, 50).forEach((k, i) => {
          out += `${i + 1}. ${k.replace(/\D/g, "")}\n`;
        });
        if (keys.length > 50) out += `... +${keys.length - 50} dobara\n`;
        out += `\n`;
      }
    }
    return m.reply(out.trim());
  }
  
  const config = pluginConfig;
  
  const __hmDefault = { config: pluginConfig, handler };
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})

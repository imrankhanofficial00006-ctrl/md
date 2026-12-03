// cr: Abdul MD
// owner/delam — ek file: metadata + code feature (gabungan se engine7/plugins/owner/delam.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "delam",
  "command": [
    "delam",
    "delamrole",
    "unam",
    "removeam"
  ],
  "category": "owner",
  "desc": "delete karein role AM (toh free)",
  "usage": ".delam <@tag|reply|628xxx>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/delam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delam.js'
  const __hmExports = {};
  /**
   * .delam <@tag|reply|628xxx> → role toh free
 */
  const { getRole, setRole, canManageTarget, extractTarget, isRealOwner } = require("../../lib/ext/src/lib/am-roles.js");
  
  const pluginConfig = {
    name: "delam",
    alias: ["delamrole", "unam", "removeam"],
    category: "owner",
    description: "Delete karein role AM (toh free)",
    usage: ".delam <@tag|reply|628xxx>",
    example: ".delam 6283xxx",
    isOwner: false,
    isPremium: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command, isOwner }) {
    const pfx = prefix || ".";
    const target = extractTarget(m, text || "");
    if (!target) {
      return m.reply(
        `*DEL AM ROLE*\n\nFormat: *${pfx}${command}* <@tag|reply|nomer>\nTarget hoga toh *free*.`
      );
    }
  
    // fallback ke m.isOwner agar context.isOwner nahi ke-pass (jaga-jaga)
    const ownerFlag = Boolean(isOwner || m.isOwner || isRealOwner(m.sender));
    const actorRole = ownerFlag ? "owner" : getRole(m.sender, false);
    const targetRole = getRole(target, false);
  
    if (targetRole === "free") {
      return m.reply(`ℹ️ Target ho chuka *free*.`);
    }
  
    if (!ownerFlag && actorRole === "free") {
      return m.reply(`❌ Aap nahi ke paas hai Permission.`);
    }
  
    // reseller+ can only remove lower ranks; owner asli/bot sakta hai delete karein role kuch bhi
    if (!ownerFlag) {
      if (!canManageTarget(actorRole, targetRole)) {
        return m.reply(
          `❌ Role *${actorRole}* nahi sakta hai delete kar raha *${targetRole}*.`
        );
      }
      // reseller only removes member, etc. — canManageTarget pehle se rank-based
    }
  
    setRole(target, "free", { by: m.sender });
    return m.reply(
      `✅ Role AM delete kiya gaya\n👤 ${target.replace(/\D/g, "")}\n🎖️ Abhi: *free*`
    );
  }
  
  const config = pluginConfig;
  
  const __hmDefault = { config: pluginConfig, handler };
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})

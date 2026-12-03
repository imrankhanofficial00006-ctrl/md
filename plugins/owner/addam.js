// cr: Abdul MD
// owner/addam — ek file: metadata + code feature (gabungan se engine7/plugins/owner/addam.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addam",
  "command": [
    "addam",
    "addamrole",
    "setam"
  ],
  "category": "owner",
  "desc": "add karein role Alight Motion (member/reseller/premium/partner/owner)",
  "usage": ".addam <role> <@tag|reply|628xxx>",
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
module.exports = __hm.plugin("owner/addam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addam.js'
  const __hmExports = {};
  /**
   * .addam <role> <@tag|reply|628xxx>
   * role: member | reseller | premium | partner | owner
   */
  const { ROLES, getRole, setRole, canAddRole, canManageTarget, extractTarget, rankOf, isRealOwner } = require("../../lib/ext/src/lib/am-roles.js");
  
  const ADDABLE_ROLES = ["member", "reseller", "premium", "partner", "owner"];
  
  const pluginConfig = {
    name: "addam",
    alias: ["addamrole", "setam"],
    category: "owner",
    description: "Add karein role Alight Motion (member/reseller/premium/partner/owner)",
    usage: ".addam <role> <@tag|reply|628xxx>",
    example: ".addam partner 6283xxx",
    isOwner: false,
    isPremium: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command, isOwner }) {
    const pfx = prefix || ".";
    // fallback ke m.isOwner agar context.isOwner nahi ke-pass (jaga-jaga)
    const ownerFlag = Boolean(isOwner || m.isOwner || isRealOwner(m.sender));
    const args = String(text || "").trim().split(/\s+/).filter(Boolean);
    const role = (args[0] || "").toLowerCase();
  
    if (!role || !ADDABLE_ROLES.includes(role)) {
      return m.reply(
        `*ADD AM ROLE*\n\n` +
          `Format:\n*${pfx}${command}* <role> <@tag|reply|nomer>\n\n` +
          `Role: member · reseller · premium · partner · owner\n\n` +
          `Misaal:\n*${pfx}${command}* partner @user\n` +
          `*${pfx}${command}* member 6283xxxx\n` +
          `(ya reply paigham target)`
      );
    }
  
    const actorRole = ownerFlag ? "owner" : getRole(m.sender, false);
  
    // Owner asli & bot sakta hai nambah role kuch bhi (Included owner), freely hierarki
    if (!ownerFlag && !canAddRole(actorRole, role)) {
      return m.reply(
        `❌ Role *${actorRole}* nahi sakta hai add kar raha *${role}*.\n` +
          `Hierarki: free < member < reseller < premium < partner < owner`
      );
    }
  
    const target = extractTarget(m, args.slice(1).join(" "));
    if (!target) {
      return m.reply(`❌ Target nahi mila. Tag, reply, ya fill karein number (628…).`);
    }
  
    const targetRole = getRole(target, false);
    if (!ownerFlag && !canManageTarget(actorRole, targetRole) && targetRole !== "free") {
      return m.reply(
        `❌ Nahi sakta hai change *${targetRole}* (setara/zyada ooncha se aap).`
      );
    }
  
    setRole(target, role, { by: m.sender, at: Date.now() });
    const num = target.replace(/\D/g, "");
    return m.reply(
      `✅ *AM Role di-set*\n\n` +
        `👤 ${num}\n` +
        `🎖️ Role: *${role}*\n` +
        `👮 Ki taraf se: *${actorRole}*`
    );
  }
  
  const config = pluginConfig;
  
  const __hmDefault = { config: pluginConfig, handler };
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})

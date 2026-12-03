// cr: Abdul MD
// owner/blockallmember — ek file: metadata + code feature (gabungan se engine8/plugins/owner/blockallmember.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "blockallmember",
  "command": [
    "blockallmember",
    "blockall",
    "unblockallmember",
    "unblockall"
  ],
  "category": "owner",
  "desc": "Block tamam member mein tamam Group jo followed bot",
  "usage": ".blockallmember",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/blockallmember", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blockallmember.js'
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  /**
 * Plugin: blockallmember.js
 * Location: plugins/owner/blockallmember.js
 */
  
  const pluginConfig = {
    name: ["blockallmember", "blockall"],
    alias: ["unblockallmember", "unblockall"],
    category: "owner",
    description: "Block sab member mein sab group jo followed bot",
    usage: ".blockallmember",
    example: ".blockallmember",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const command = (m.command || "").toLowerCase();
    const isUnblock = command.startsWith("unblock");
  
    m.react("🕕");
    await m.reply(`⏳ Fetch kar raha hai list group...`);
  
    let allGroups = {};
    try {
      allGroups = await sock.groupFetchAllParticipating();
    } catch (e) {
      m.react("❌");
      return m.reply("❌ Nakaam lein list group: " + e.message);
    }
  
    const groupIds = Object.keys(allGroups);
    if (!groupIds.length) {
      m.react("❌");
      return m.reply("❌ Bot nahi maujood hai Group mein manapun.");
    }
  
    const skipJids = new Set();
  
    const botRawId = sock.user?.id || "";
    const botNum = botRawId.replace(/:[\d]+@.*/, "").replace("@s.whatsapp.net", "");
    if (botNum) skipJids.add(botNum + "@s.whatsapp.net");
  
    try {
      const { default: config } = await Promise.resolve().then(() => __hmNs(require("../../lib/ext/config.e8.js")));
      const owners = Array.isArray(config.owner) ? config.owner : [config.owner];
      owners.forEach((o) => {
        if (!o) return;
        const num = o.replace(/[^0-9]/g, "");
        if (num) skipJids.add(num + "@s.whatsapp.net");
      });
    } catch {}
  
    const memberSet = new Set();
  
    for (const gid of groupIds) {
      const participants = allGroups[gid]?.participants || [];
      for (const p of participants) {
        
        const jid = p.jid || p.phoneNumber || p.id || (typeof p === "string" ? p : "");
        if (!jid) continue;
        if (!jid.endsWith("@s.whatsapp.net")) continue;
        if (skipJids.has(jid)) continue;
        memberSet.add(jid);
      }
    }
  
    const members = [...memberSet];
    console.log(`[BlockAll] Total unique: ${members.length} se ${groupIds.length} Group`);
  
    if (!members.length) {
      m.react("❌");
      return m.reply(`❌ Nahi maujood hai member jo sakta hai processed.\nGroup: ${groupIds.length}`);
    }
  
    await m.reply(
      `📋 *${members.length} number unique* se *${groupIds.length} group*\n` +
      `⏳ Shuru karein ${isUnblock ? "unblock" : "block"}...\n_(sakta hai eat kuch minute)_`
    );
  
    let success = 0, failed = 0, skipped = 0;
  
    for (let i = 0; i < members.length; i++) {
      const jid = members[i];
      try {
        await sock.updateBlockStatus(jid, isUnblock ? "unblock" : "block");
        success++;
      } catch (e) {
        const msg = e?.message || "";
        if (
          msg.includes("not-authorized") ||
          msg.includes("item-not-found") ||
          msg.includes("not-found")
        ) {
          skipped++;
        } else {
          failed++;
        }
      }
  
      if (i > 0 && i % 10 === 0) {
        await new Promise((r) => setTimeout(r, 1500));
      }
  
      if (i > 0 && i % 50 === 0) {
        await m.reply(
          `⏳ Progress: ${i}/${members.length}\n` +
          `✅ ${success} | ❌ ${failed} | ⏭️ ${skipped}`
        ).catch(() => {});
      }
    }
  
    m.react("✅");
    await m.reply(
      `╭─「 ${isUnblock ? "🔓 Unblock" : "🚫 Block"} Khatam 」\n` +
      `│  Total group   : ${groupIds.length}\n` +
      `│  Total number  : ${members.length}\n` +
      `│  ✅ Kamyab  : ${success}\n` +
      `│  ❌ Nakaam     : ${failed}\n` +
      `│  ⏭️ Dilewati  : ${skipped}\n` +
      `╰─────────────────`
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

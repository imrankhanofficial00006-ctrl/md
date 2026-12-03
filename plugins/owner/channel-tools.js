// cr: Abdul MD
// owner/channel-tools — ek file: metadata + code feature (gabungan se engine7/plugins/owner/channel-tools.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "followch",
  "command": [
    "followch",
    "unfollowch",
    "setnamech"
  ],
  "category": "owner",
  "desc": "Manajemen channel/newsletter Extra se Aqua",
  "usage": ".followch <channelJid> / .createch <nama>",
  "owner": true,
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
module.exports = __hm.plugin("owner/channel-tools", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/channel-tools.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "followch",
    alias: ["followch", "unfollowch", "setnamech"],
    category: "owner",
    description: "Manajemen channel/newsletter izafi se Aqua",
    usage: ".followch <channelJid> / .createch <naam>",
    example: ".followch CHANNEL_ID",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const cmd = String(m.command || "").toLowerCase();
    try {
      if (cmd === "followch") {
        const id = String(m.args?.[0] || "").trim();
        if (!id) return m.reply(`Misaal: ${m.prefix}followch CHANNEL_ID`);
        if (typeof sock.newsletterFollow !== "function") return m.reply("❌ Baileys Abdul MD nahi menyediakan newsletterFollow.");
        await sock.newsletterFollow(id.includes("@newsletter") ? id : `${id}@newsletter`);
        return m.reply(`✅ Kamyab follow channel ${id}`);
      }
  
      if (cmd === "unfollowch") {
        const id = String(m.args?.[0] || "").trim();
        if (!id) return m.reply(`Misaal: ${m.prefix}unfollowch CHANNEL_ID`);
        if (typeof sock.newsletterUnfollow !== "function") return m.reply("❌ Baileys Abdul MD nahi menyediakan newsletterUnfollow.");
        await sock.newsletterUnfollow(id.includes("@newsletter") ? id : `${id}@newsletter`);
        return m.reply(`✅ Kamyab unfollow channel ${id}`);
      }
  
      if (cmd === "setnamech") {
        const raw = String(m.args?.join(" ") || "").trim();
        if (!raw) return m.reply(`Misaal: ${m.prefix}setnamech Naam Channel Naya\nYa: ${m.prefix}setnamech 120363...@newsletter|Naam Channel Naya`);
        let channel = "";
        let name = raw;
        if (raw.includes("|")) [channel, name] = raw.split("|", 2).map(v => v.trim());
        channel ||= m.chat?.endsWith("@newsletter") ? m.chat : null;
        if (!channel && sock.newsletterMetadata) channel = (await sock.newsletterMetadata("jid", m.chat))?.id;
        if (!channel) return m.reply("Daalein ID/JID channel ke sath format `channelJid|Naam Naya`.");
        if (typeof sock.newsletterUpdateName !== "function") return m.reply("❌ Baileys Abdul MD nahi menyediakan newsletterUpdateName.");
        await sock.newsletterUpdateName(channel, name);
        return m.reply(`✅ Naam channel kamyab tabdeel kiya gaya ban gaya ${name}`);
      }
  
    } catch (e) {
      console.error(`[AQUA-${cmd}]`, e?.message || e);
      return m.reply(`❌ Nakaam running ${m.prefix}${cmd}: ${e?.message || e}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

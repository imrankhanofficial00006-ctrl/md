// cr: Abdul MD
// group/groupautomation — ek file: metadata + code feature (gabungan se engine3/plugins/group/groupautomation.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antiunadmin",
  "command": [
    "antiunadmin",
    "antidemote",
    "antikick",
    "autoinfogc",
    "antiadmin"
  ],
  "category": "group",
  "desc": "Settings Protection admin, AntiKick, info Group, aur sambutan Member",
  "usage": ".antiunadmin on/off | .antikick on/off | .autoinfogc on/off | .autosambut on/off | .antiadmin on/off | .antiadmin Permission @taguser",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/groupautomation", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/groupautomation.js'
  const __hmExports = {};
  const { resolveAnyLidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  
  const pluginConfig = {
    name: "antiunadmin",
    alias: ["antidemote", "antikick", "autoinfogc", "antiadmin"],
    category: "group",
    description: "Settings Protection admin, AntiKick, info group, aur sambutan member",
    usage: ".antiunadmin on/off | .antikick on/off | .autoinfogc on/off | .autosambut on/off | .antiadmin on/off | .antiadmin Permission @taguser",
    example: ".antikick on",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: false,
    isBotAdmin: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const FEATURE_MAP = {
    antiunadmin: { field: "antiunadmin", label: "Anti Unadmin / Anti Demote", detail: "Memulihkan admin jo diturunkan baghair Permission, phir trying lowering pelaku." },
    antidemote: { field: "antiunadmin", label: "Anti Unadmin / Anti Demote", detail: "Memulihkan admin jo diturunkan baghair Permission, phir trying lowering pelaku." },
    antikick: { field: "antikick", label: "AntiKick", detail: "Trying add kar raha hai wapas Member jo removed aur send kar raha hai Report Private ko owner." },
    autoinfogc: { field: "autoinfogc", label: "AutoInfoGC", detail: "Announcing Change admin, Member exit, aur Change Info/Group Settings Group mein." },
    antiadmin: { field: "antiadmin", label: "AntiAdmin", detail: "Cancel kar raha hai Promo admin jo nahi allowed, phir trying lowering target aur pelakunya." },
  };
  
  function statusText(value) {
    return value === true ? "🟢 ACTIVE" : "🔴 INACTIVE";
  }
  
  function normalizeJid(value, participants = []) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    return resolveAnyLidToJid(raw, participants) || raw;
  }
  
  function getTargets(m) {
    const targets = [];
    if (Array.isArray(m.mentionedJid)) targets.push(...m.mentionedJid);
    if (m.quoted?.sender) targets.push(m.quoted.sender);
    return [...new Set(targets.filter(Boolean))];
  }
  
  async function handler(m, { db, config }) {
    const command = String(m.command || "antiunadmin").toLowerCase();
    const feature = FEATURE_MAP[command] || FEATURE_MAP.antiunadmin;
    const args = Array.isArray(m.args) ? m.args.map((arg) => String(arg).toLowerCase()) : [];
    const group = db.getGroup(m.chat) || {};
  
    if (command === "antiadmin" && args[0] === "izin") {
      const normalizedSender = normalizeJid(m.sender, m.groupMetadata?.participants || []);
      let isBotOwner = m.isOwner === true;
      try { isBotOwner = isBotOwner || Boolean(config?.isOwner?.(normalizedSender)); } catch {}
      if (!isBotOwner) {
        return m.reply("⛔ Command `.antiadmin Permission` sirf sakta hai istemal hota hai ki taraf se Bot Owner.");
      }
      const rawTarget = getTargets(m)[0];
      if (!rawTarget) {
        return m.reply(`Istemal ka tareeqa: \`${m.prefix}antiadmin Permission @taguser\`\nMention admin jo aap allow karein ke liye add kar raha hai administrator group.`);
      }
      const target = normalizeJid(rawTarget, m.groupMetadata?.participants || []);
      const participants = Array.isArray(m.groupMetadata?.participants) ? m.groupMetadata.participants : [];
      const isMember = participants.some((participant) => {
        const raw = participant?.id || participant?.jid || participant?.phoneNumber || "";
        return normalizeJid(raw, participants) === target;
      });
      if (!isMember) {
        return m.reply("❌ Target zaroori hai ban gaya member group ye pehle.");
      }
  
      const allowed = Array.isArray(group.antiadminAllowed) ? group.antiadminAllowed : [];
      const alreadyAllowed = allowed.some((jid) => normalizeJid(jid, participants) === target);
      if (!alreadyAllowed) {
        db.setGroup(m.chat, { antiadminAllowed: [...allowed, target] });
        if (typeof db.save === "function") await db.save();
      }
      return m.reply(
        `${alreadyAllowed ? "ℹ️" : "✅"} ${alreadyAllowed ? "Permission pehle se registered hai ke liye" : "Permission AntiAdmin given ko"} @${target.split("@")[0].split(":")[0]}.\n\nWaqt AntiAdmin on, Promo jo kiya jata hai target ye nahi hoga cancelled ki taraf se AntiAdmin.`,
        { mentions: [target] },
      );
    }
  
    if (!m.isAdmin && !m.isOwner) {
      return m.reply("⛔ Sirf admin group ya Bot Owner jo sakta hai change settings Protection group.");
    }
  
    const requested = args[0];
    if (!["on", "off"].includes(requested)) {
      const current = group[feature.field] === true;
      const extra = command === "antiadmin"
        ? `\n\nPermission sirf: ${Array.isArray(group.antiadminAllowed) ? group.antiadminAllowed.length : 0} akun.`
        : "";
      return m.reply(
        `🛡️ *${feature.label.toUpperCase()}*\n\nStatus: ${statusText(current)}\n${feature.detail}${extra}\n\nUsage: \`${m.prefix}${command} on\` ya \`${m.prefix}${command} off\``,
      );
    }
  
    const enabled = requested === "on";
    db.setGroup(m.chat, { [feature.field]: enabled });
    if (typeof db.save === "function") await db.save();
  
    const note = enabled
      ? "\n\nMake sure karein bot ban gaya Group Admin aur rakhta hai kewenangan jo memadai agar tindakan automatic sakta executed."
      : "";
    return m.reply(
      `${enabled ? "✅" : "🔕"} *${feature.label.toUpperCase()} ${enabled ? "ENABLED" : "DISABLED"}*\n\n${enabled ? feature.detail : "Feature disabled aur nahi hoga kar raha hai tindakan automatic."}${note}`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

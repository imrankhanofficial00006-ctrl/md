// cr: Abdul MD
// owner/notifch — ek file: metadata + code feature (gabungan se engine7/plugins/owner/notifch.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "notifch",
  "command": [
    "notifch",
    "mutech"
  ],
  "category": "owner",
  "desc": "Setting Notification channel WhatsApp jo followed bot",
  "usage": ".notifch <nomor>|on/off",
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
module.exports = __hm.plugin("owner/notifch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifch.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "notifch",
    alias: ["mutech"],
    category: "owner",
    description: "Setting Notification channel WhatsApp jo followed bot",
    usage: ".notifch <number>|on/off",
    example: ".notifch 1,3|on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    try {
      if (typeof sock.newsletterFetchAllParticipating !== "function") {
        return m.reply("❌ WhatsApp/Baileys par Version ye nahi menyediakan feature list channel.");
      }
  
      if (m.chat?.endsWith("@newsletter")) {
        const action = String(m.text || "").trim().toLowerCase();
        if (!['on', 'off'].includes(action)) {
          return m.reply(`Gunakan:\n${m.prefix}notifch on — band karein Notification channel ye\n${m.prefix}notifch off — on karein Notification channel ye`);
        }
        if (action === 'on' && typeof sock.newsletterMute === 'function') {
          await sock.newsletterMute(m.chat);
          return m.reply("🔕 Notification channel ye kamyab turned OFF.");
        }
        if (action === 'off' && typeof sock.newsletterUnmute === 'function') {
          await sock.newsletterUnmute(m.chat);
          return m.reply("🔔 Notification channel ye kamyab enabled.");
        }
        return m.reply("❌ Method mute/unmute channel nahi Available par Baileys ye.");
      }
  
      const channels = await sock.newsletterFetchAllParticipating();
      const list = Object.values(channels || {});
      if (!list.length) return m.reply("❌ Nahi maujood hai channel jo followed bot.");
  
      const raw = String(m.text || "").trim();
      if (!raw) {
        const teks = list.map((ch, i) => `${i + 1}. ${ch.name || "Baghair Name"}\n   ID: ${ch.id}\n   Subs: ${ch.subscribers || 0}`).join("\n\n");
        return m.reply(`*📋 Channel jo Followed (${list.length})*\n\n${teks}\n\nGunakan:\n${m.prefix}notifch 1,3|on\n${m.prefix}notifch 2|off`);
      }
  
      const [idPart, actionRaw] = raw.split("|", 2).map(v => v?.trim());
      const action = actionRaw?.toLowerCase();
      if (!idPart || !['on', 'off'].includes(action)) {
        return m.reply(`Format: ${m.prefix}notifch 1,3|on ya ${m.prefix}notifch 2|off`);
      }
  
      const indexes = idPart.split(',').map(v => Number.parseInt(v.trim(), 10) - 1);
      const results = [];
      for (const idx of indexes) {
        const target = Number.isInteger(idx) ? list[idx] : null;
        if (!target?.id) continue;
        try {
          if (action === 'on') {
            if (typeof sock.newsletterMute !== 'function') throw new Error('newsletterMute nahi Available');
            await sock.newsletterMute(target.id);
            results.push(`🔕 ${target.name || target.id} dimute.`);
          } else {
            if (typeof sock.newsletterUnmute !== 'function') throw new Error('newsletterUnmute nahi Available');
            await sock.newsletterUnmute(target.id);
            results.push(`🔔 ${target.name || target.id} di-unmute.`);
          }
        } catch (e) {
          results.push(`⚠️ ${target.name || target.id}: ${e?.message || 'Failed processed'}`);
        }
      }
  
      return m.reply(results.length ? results.join('\n') : "❌ Maujood nahi hai Number channel jo valid.");
    } catch (e) {
      console.error('[NotifCh]', e?.message || e);
      return m.reply(`❌ Nakaam setting Notification channel: ${e?.message || 'unknown error'}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

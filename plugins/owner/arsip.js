// cr: Abdul MD
// owner/Archive — ek file: metadata + code feature (gabungan se engine1/plugins/owner/Archive.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "Archive",
  "command": [
    "arsip",
    "archive"
  ],
  "category": "owner",
  "desc": "Arsipkan/kholein Archive chat",
  "usage": ".arsip <nomor/reply> ya .arsip open karein <nomor>",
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
module.exports = __hm.plugin("owner/arsip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/arsip.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
    name: "arsip",
    alias: ["archive"],
    category: "owner",
    description: "Arsipkan/kholein Archive chat",
    usage: ".arsip <number/reply> ya .arsip kholein <number>",
    example: ".arsip 628xxx",
    isOwner: true,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    try {
      const action = m.args[0]?.toLowerCase();
      let targetJid = null;
      let archive = true;
  
      if (action === "buka" || action === "unarchive") {
        archive = false;
        const num = (m.args[1] || "").replace(/[^0-9]/g, "");
        if (num) {
          targetJid = num + "@s.whatsapp.net";
        } else if (m.quoted) {
          targetJid = m.quoted.sender || m.quoted.participant;
        } else if (!m.isGroup) {
          targetJid = m.chat;
        }
      } else if (action === "semua") {
        await m.react("🕕");
        global.isFetchingGroups = true;
        const groups = await sock.groupFetchAllParticipating();
        global.isFetchingGroups = false;
        const groupIds = Object.keys(groups);
        let count = 0;
        for (const jid of groupIds) {
          try {
            await sock.chatModify({ archive: true, lastMessages: [] }, jid);
            count++;
          } catch {}
        }
        await m.react("✅");
        return m.reply(
          `📁 *${count} chat kamyab Ai save karein~* ★\n\n> Ne, private chat nahi sakta hai diarsipkan sekaligus ya... Sorry~`
        );
      } else {
        if (m.mentionedJid?.length > 0) {
          targetJid = m.mentionedJid[0];
        } else if (m.quoted) {
          targetJid = m.quoted.sender || m.quoted.participant;
        } else if (m.args[0]) {
          const num = m.args[0].replace(/[^0-9]/g, "");
          if (num) targetJid = num + "@s.whatsapp.net";
        } else if (!m.isGroup) {
          targetJid = m.chat;
        }
      }
  
      if (!targetJid) {
        return m.reply(
          "★ *ᴀʀsɪᴘ ᴄʜᴀᴛ* ★\n\n" +
            "Ne ne~ chahte hain arsipkan chat kaun? Ai sakta help karein lho~\n\n" +
            "> `.arsip 628xxx` — Save karein chat ke Archive\n" +
            "> `.arsip` (mein private chat) — Arsipkan chat ye\n" +
            "> `.arsip` (reply Message) — Arsipkan chat Sender\n" +
            "> `.arsip kholein 628xxx` — Remove karein se Archive\n" +
            "> `.arsip sab` — Arsipkan tamam Group sekaligus\n\n" +
            "> *Ke sath pyaar, Ai hoga menjaganya bilkul theek~ ✨*"
        );
      }
  
      await sock.chatModify({ archive, lastMessages: [] }, targetJid);
      await m.react("✅");
      const target = targetJid.split("@")[0];
      return m.reply(
        archive
          ? `📁 *ᴄʜᴀᴛ ᴅɪsɪᴍᴘᴀɴ ★*\n\n> Target: ${target}\n> Ai save karein ke sath bhara hua pyaar ya~\n> Istemal karein \`.arsip kholein ${target}\` agar chahte hain opened dobara!`
          : `📂 *ᴀʀsɪᴘ ᴅɪʙᴜᴋᴀ ★*\n\n> Target: ${target}\n> Yosh! Ai ho chuka remove karein se Archive~ ✨`
      );
    } catch (error) {
      console.error("Archive Plugin Error:", error);
      await m.reply(`❌ *Mou~ maujood hai jo ghalat...*\n\n> ${error.message}\n\n> Lekin Ai nahi Surrender! Koshish karein dobara ya~ ★`);
    }
  }
  
  module.exports = {
    config: pluginConfig,
    handler,
  };
  return module.exports
})

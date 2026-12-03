// cr: Abdul MD
// owner/bcgc — ek file: metadata + code feature (gabungan se engine7/plugins/owner/bcgc.js)
const gcsel = require("../../lib/gcselect.js")
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "bcgc",
  "command": [
    "bcgc",
    "broadcastgc",
    "bcgroup",
    "jedabcgc",
    "delaybcgc",
    "setjedabcgc",
    "stopbcgc",
    "stopbroadcastgc"
  ],
  "category": "owner",
  "desc": "Broadcast Message ke tamam Group ke sath Support tamam Type media",
  "usage": ".bcgc",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/bcgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bcgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const { fetchGroupsSafe } = require("../../lib/ext/src/lib/haimiya-jpm-helper.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "bcgc",
    alias: [
      "broadcastgc",
      "bcgroup",
      "jedabcgc",
      "delaybcgc",
      "setjedabcgc",
      "stopbcgc",
      "stopbroadcastgc",
    ],
    category: "owner",
    description:
      "Broadcast paigham ke sab group ke sath Support sab Type media",
    usage: ".bcgc",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  function parseDelay(input) {
    if (!input) return null;
    const match = input.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;
    const val = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    switch (unit) {
      case "s":
        return val * 1000;
      case "m":
        return val * 60 * 1000;
      case "h":
        return val * 60 * 60 * 1000;
      case "d":
        return val * 24 * 60 * 60 * 1000;
      default:
        return null;
    }
  }
  
  function formatDelay(ms) {
    if (ms >= 86400000) return `${(ms / 86400000).toFixed(0)} Day`;
    if (ms >= 3600000) return `${(ms / 3600000).toFixed(0)} jam`;
    if (ms >= 60000) return `${(ms / 60000).toFixed(0)} minute`;
    return `${(ms / 1000).toFixed(0)} second`;
  }
  
  async function handler(m, { sock }) {
  
    gcsel.parseM(m)
    const db = getDatabase();
    const command = m.command?.toLowerCase() || "";
    const input = m.fullArgs?.trim() || m.text?.trim() || "";
  
    if (command === "stopbcgc" || command === "stopbroadcastgc") {
      if (!global.statusBcgc) {
        return m.reply(`❌ Nahi maujood hai broadcast group jo ho raha walking.`);
      }
      global.stopBcgc = true;
      m.react("⏹️");
      return m.reply(
        `⏹️ *Broadcast Group Stopped*\n\n> Process broadcast ho raha stopped...`,
      );
    }
  
    if (
      command === "jedabcgc" ||
      command === "delaybcgc" ||
      command === "setjedabcgc"
    ) {
      return handleSetDelay(m, db, input);
    }
  
    if (input.toLowerCase() === "on") {
      db.setting("bcgcEnabled", true);
      return m.reply(
        `✅ *Broadcast Group Enabled*\n\n> Abhi aap sakta hai bhej raha broadcast ke sab group.`,
      );
    }
  
    if (input.toLowerCase() === "off") {
      db.setting("bcgcEnabled", false);
      return m.reply(
        `✅ *Broadcast Group Disabled*\n\n> Broadcast group ho chuka turned OFF.`,
      );
    }
  
    if (!input && !m.quoted) {
      const enabled = db.setting("bcgcEnabled");
      const jeda = db.setting("jedaBcgc") || 5000;
      return m.reply(
        `📢 *Broadcast Group*\n\n` +
          `Bhejein paigham ke tamam group sekaligus mein ek command.\n\n` +
          `*Status waqt ye:*\n` +
          `> Broadcast: *${enabled ? "✅ Active" : "❌ Inactive"}*\n` +
          `> Pause: *${formatDelay(jeda)}* (*${jeda}ms*)\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}bcgc on* — On karein broadcast\n` +
          `> *${m.prefix}bcgc off* — Off karein broadcast\n` +
          `> *${m.prefix}bcgc <paigham>* — Bhejein broadcast text\n` +
          `> *${m.prefix}bcgc* (reply Photo/video/audio/Document) — Bhejein ke sath media\n` +
          `> *${m.prefix}bcgc* (reply paigham text) — Bhejein fill karein paigham jo mein-reply\n\n` +
          `*JEDA:*\n` +
          `> *${m.prefix}jedabcgc 5s* — Set pause 5 second\n` +
          `> *${m.prefix}jedabcgc 2m* — Set pause 2 minute\n\n` +
          `*STOP:*\n` +
          `> *${m.prefix}stopbcgc* — Stop karein broadcast jo walking`,
      );
    }
  
    if (global.statusBcgc) {
      return m.reply(
        `❌ *Broadcast Ho raha Walking*\n\n> Type karein *${m.prefix}stopbcgc* ke liye stop kar raha hai pehle.`,
      );
    }
  
    const enabled = db.setting("bcgcEnabled");
    if (!enabled) {
      return m.reply(
        `❌ *Broadcast Abhi nahi On*\n\n> Type karein *${m.prefix}bcgc on* pehle ke liye enabling.`,
      );
    }
  
    m.react("📢");
  
    try {
      let mediaBuffer = null;
      let mediaType = null;
      let text = input || "";
      const qmsg = m.quoted || m;
  
      if (!text && m.quoted) {
        text = m.quoted.body || m.quoted.text || m.quoted.contentText || "";
      }
  
      if (qmsg.isImage) {
        try {
          mediaBuffer = await qmsg.download();
          mediaType = "image";
        } catch {}
      } else if (qmsg.isVideo) {
        try {
          mediaBuffer = await qmsg.download();
          mediaType = "video";
        } catch {}
      } else if (qmsg.isAudio || qmsg.mimetype?.startsWith("audio")) {
        try {
          mediaBuffer = await qmsg.download();
          mediaType = "audio";
        } catch {}
      } else if (qmsg.isSticker) {
        try {
          mediaBuffer = await qmsg.download();
          mediaType = "sticker";
        } catch {}
      } else if (
        qmsg.isDocument ||
        (qmsg.mimetype && !qmsg.mimetype.startsWith("text/plain"))
      ) {
        try {
          mediaBuffer = await qmsg.download();
          mediaType = "document";
        } catch {}
      }
  
      if (!text && !mediaBuffer) {
        m.react("❌");
        return m.reply(
          `❌ *Nahi Maujood hai Content*\n\n` +
            `Bhejein paigham, Photo, audio, video, ya Document pehle.\n\n` +
            `*Method jo sahi:*\n` +
            `1. Bhejein text/Photo/video/audio/Document\n` +
            `2. Paigham ko reply karein wo ke sath *${m.prefix}bcgc*\n` +
            `3. Bot hoga broadcast ke sab group`,
        );
      }
  
      let allGroups = await fetchGroupsSafe(sock)
  
      allGroups = await gcsel.pickM(m, allGroups)
  
      if (!allGroups) return
      let groupIds = Object.keys(allGroups);
  
      const blacklist = db.setting("jpmBlacklist") || [];
      const blCount = groupIds.filter((id) => blacklist.includes(id)).length;
      groupIds = groupIds.filter((id) => !blacklist.includes(id));
  
      if (groupIds.length === 0) {
        m.react("❌");
        return m.reply(
          `❌ *Nahi Maujood hai Group*\n\n> Bot nahi find kiya group jo sakta hai dituju${blCount > 0 ? ` (${blCount} Group mein-blacklist)` : ""}`,
        );
      }
  
      const jeda = db.setting("jedaBcgc") || 5000;
      const ctx = saluranCtx();
  
      await m.reply(
        `📢 *Broadcast Group Started*\n\n` +
          `> 📝 Paigham: *${text.substring(0, 50)}${text.length > 50 ? "..." : ""}*\n` +
          `> 📷 Media: *${mediaBuffer ? mediaType : "Maujood nahi hai"}*\n` +
          `> 👥 Target: *${groupIds.length}* group\n` +
          `> ⏱️ Pause: *${formatDelay(jeda)}*\n` +
          `> 📊 Estimasi: *${Math.ceil((groupIds.length * jeda) / 60000)} minute*\n\n` +
          `_Sedang bhej raha ke sab group..._`,
      );
  
      global.statusBcgc = true;
      let success = 0;
      let failed = 0;
  
      for (const gid of groupIds) {
        if (global.stopBcgc) {
          delete global.stopBcgc;
          delete global.statusBcgc;
          await m.reply(
            `⏹️ *Broadcast Group Stopped*\n\n` +
              `> ✅ Kamyab: *${success}*\n` +
              `> ❌ Nakaam: *${failed}*\n` +
              `> ⏸️ Remaining: *${groupIds.length - success - failed}*`,
          );
          return;
        }
  
        try {
          if (mediaType === "sticker") {
            await sock.sendMessage(
              gid,
              { sticker: mediaBuffer, contextInfo: ctx },
              { quoted: m },
            );
          } else if (mediaType === "audio") {
            await sock.sendMessage(
              gid,
              {
                audio: mediaBuffer,
                mimetype: qmsg.mimetype || "audio/mpeg",
                ptt: qmsg.ptt || false,
                contextInfo: ctx,
              },
              { quoted: m },
            );
          } else if (mediaType === "document") {
            await sock.sendMessage(
              gid,
              {
                document: mediaBuffer,
                mimetype: qmsg.mimetype || "application/octet-stream",
                fileName: qmsg.fileName || "file",
                caption: text || undefined,
                contextInfo: ctx,
              },
              { quoted: m },
            );
          } else if (mediaBuffer) {
            await sock.sendMessage(
              gid,
              {
                [mediaType]: mediaBuffer,
                caption: text,
                contextInfo: ctx,
              },
              { quoted: m },
            );
          } else {
            await sock.sendMessage(
              gid,
              { text, contextInfo: ctx },
              { quoted: m },
            );
          }
          success++;
        } catch {
          failed++;
        }
  
        await new Promise((r) => setTimeout(r, jeda));
      }
  
      delete global.statusBcgc;
      m.react("✅");
      await m.reply(
        `✅ *Broadcast Group Khatam!*\n\n` +
          `> ✅ Kamyab: *${success}*\n` +
          `> ❌ Nakaam: *${failed}*\n` +
          `> 📊 Total: *${groupIds.length}*`,
      );
    } catch (e) {
      delete global.statusBcgc;
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  async function handleSetDelay(m, db, input) {
    const current = db.setting("jedaBcgc") || 5000;
  
    if (!input) {
      return m.reply(
        `⏱️ *Pause Broadcast Group*\n\n` +
          `Set karein pause waqt deliver pengiriman paigham ke har group.\n` +
          `Semakin purana pause, semakin Safe se spam detection.\n\n` +
          `> Pause waqt ye: *${formatDelay(current)}* (*${current}ms*)\n\n` +
          `*METHOD Istemal karein:*\n` +
          `> *${m.prefix}jedabcgc <number><satuan>*\n\n` +
          `*SATUAN:*\n` +
          `> *s* — second • *m* — minute • *h* — ghanta • *d* — din\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}jedabcgc 5s* → 5 second\n` +
          `> *${m.prefix}jedabcgc 2m* → 2 minute\n` +
          `> *${m.prefix}jedabcgc 1h* → 1 ghanta`,
      );
    }
  
    const ms = parseDelay(input);
    if (!ms || ms < 1000) {
      return m.reply(`❌ Format ghalat hai. Misaal: *5s*, *2m*, *1h*, *1d*`);
    }
  
    db.setting("jedaBcgc", ms);
    return m.reply(
      `✅ *Pause Broadcast Group Tabdeel kiya gaya*\n\n` +
        `> Pehle wala: *${formatDelay(current)}* (*${current}ms*)\n` +
        `> Abhi: *${formatDelay(ms)}* (*${ms}ms*)\n\n` +
        `> Estimasi 100 group: *${Math.ceil((100 * ms) / 60000)} minute*`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

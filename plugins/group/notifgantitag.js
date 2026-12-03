// cr: Abdul MD
// group/notifgantitag — ek file: metadata + code feature (gabungan se engine3/plugins/group/notifgantitag.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notifgantitag",
  "command": [
    "notifgantitag",
    "notiflabel",
    "notiftag",
    "labeltag"
  ],
  "category": "group",
  "desc": "Setting Notification Change label/tag member",
  "usage": ".notifgantitag <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/notifgantitag", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifgantitag.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { isToxic, handleToxicMessage, DEFAULT_TOXIC_WORDS } = require("../../lib/ext/plugins/e3/group/antitoxic.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "notifgantitag",
    alias: ["notiflabel", "notiftag", "labeltag"],
    category: "group",
    description: "Setting Notification Change label/tag member",
    usage: ".notifgantitag <on/off>",
    example: ".notifgantitag on",
    isGroup: true,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();
    const sub2 = args[1]?.toLowerCase();
    const groupData = db.getGroup(m.chat) || {};
    const currentStatus = groupData.notifLabelChange === true;
    if (sub === "on" && sub2 === "all") {
      if (!m.isOwner) {
        return m.reply(`❌ Sirf owner jo sakta hai use kar raha hai feature ye!`);
      }
      m.react("🕕");
      try {
        const groups = await sock.groupFetchAllParticipating();
        const groupIds = Object.keys(groups);
        let count = 0;
        for (const groupId of groupIds) {
          db.setGroup(groupId, { notifLabelChange: true });
          count++;
        }
        m.react("✅");
        return m.reply(
          `✅ *ɴᴏᴛɪꜰ ʟᴀʙᴇʟ ɢʟᴏʙᴀʟ ᴏɴ*\n\n` +
            `> Notification badlein label enabled mein *${count}* group!`,
        );
      } catch (err) {
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
    if (sub === "off" && sub2 === "all") {
      if (!m.isOwner) {
        return m.reply(`❌ Sirf owner jo sakta hai use kar raha hai feature ye!`);
      }
      m.react("🕕");
      try {
        const groups = await sock.groupFetchAllParticipating();
        const groupIds = Object.keys(groups);
        let count = 0;
        for (const groupId of groupIds) {
          db.setGroup(groupId, { notifLabelChange: false });
          count++;
        }
        m.react("✅");
        return m.reply(
          `❌ *ɴᴏᴛɪꜰ ʟᴀʙᴇʟ ɢʟᴏʙᴀʟ ᴏꜰꜰ*\n\n` +
            `> Notification badlein label disabled mein *${count}* group!`,
        );
      } catch (err) {
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
    if (sub === "on") {
      if (currentStatus) {
        return m.reply(
          `⚠️ *ɴᴏᴛɪꜰ ʟᴀʙᴇʟ ᴀʟʀᴇᴀᴅʏ ᴀᴄᴛɪᴠᴇ*\n\n` +
            `> Status: *✅ ON*\n` +
            `> Notification badlein label ho chuka on Group mein ye.\n\n` +
            `_Gunakan \`${m.prefix}notifgantitag off\` ke liye disabling._`,
        );
      }
      db.setGroup(m.chat, { notifLabelChange: true });
      return m.reply(
        `✅ *ɴᴏᴛɪꜰ ʟᴀʙᴇʟ ᴀᴋᴛɪꜰ*\n\n` +
          `> Notification Change label member kamyab enabled!\n` +
          `> Bot hoga memberitahu jab maujood hai member jo labelnya change kiya ja sakta hai.\n\n` +
          `_Misaal: Admin add kar raha hai tag "VIP" ke member_`,
      );
    }
    if (sub === "off") {
      if (!currentStatus) {
        return m.reply(
          `⚠️ *ɴᴏᴛɪꜰ ʟᴀʙᴇʟ ᴀʟʀᴇᴀᴅʏ ɪɴᴀᴄᴛɪᴠᴇ*\n\n` +
            `> Status: *❌ OFF*\n` +
            `> Notification badlein label ho chuka off Group mein ye.\n\n` +
            `_Gunakan \`${m.prefix}notifgantitag on\` ke liye enabling._`,
        );
      }
      db.setGroup(m.chat, { notifLabelChange: false });
      return m.reply(
        `❌ *ɴᴏᴛɪꜰ ʟᴀʙᴇʟ ɴᴏɴᴀᴋᴛɪꜰ*\n\n` +
          `> Notification Change label member kamyab disabled.`,
      );
    }
    m.reply(
      `🏷️ *ɴᴏᴛɪꜰ ɢᴀɴᴛɪ ᴛᴀɢ/ʟᴀʙᴇʟ*\n\n` +
        `> Status: *${currentStatus ? "✅ ON" : "❌ OFF"}*\n\n` +
        `\`\`\`━━━ ᴘɪʟɪʜᴀɴ ━━━\`\`\`\n` +
        `> \`${m.prefix}notifgantitag on\` → On karein\n` +
        `> \`${m.prefix}notifgantitag off\` → Off karein\n` +
        `> \`${m.prefix}notifgantitag on all\` → Global ON (owner)\n` +
        `> \`${m.prefix}notifgantitag off all\` → Global OFF (owner)\n\n` +
        `> 📋 *Feature ye hoga memberitahu waqt:*\n` +
        `> • Admin add kar raha hai label ke member\n` +
        `> • Admin delete kar raha label se member\n` +
        `> • Label member changed`,
    );
  }
  async function handleLabelChange(msg, sock) {
    try {
      const db = getDatabase();
      const protocolMessage = msg.message?.protocolMessage;
      if (!protocolMessage) return false;
      if (protocolMessage.type !== 30) return false;
      const memberLabel = protocolMessage.memberLabel;
      if (!memberLabel) return false;
      const groupJid = msg.key.remoteJid;
      if (!groupJid?.endsWith("@g.us")) return false;
      const groupData = db.getGroup(groupJid) || {};
      const participant = msg.key.participant || msg.participant || "Unknown";
      const label = memberLabel.label || "";
      if (groupData.antitoxic && label && label.trim()) {
        try {
          const toxicWords = groupData.toxicWords || DEFAULT_TOXIC_WORDS;
          const toxicCheck = isToxic(label, toxicWords);
          if (toxicCheck.toxic) {
            await sock.sendText(
              groupJid,
              `Hei @${participant.split("@")[0]}, Tag aap mengandung Word toxic !`,
              null,
              {
                mentions: [participant],
                contextInfo: {
                  ...saluranCtx(),
                  mentionedJid: [participant],
                },
              },
            );
            return true;
          }
        } catch {}
      }
      if (groupData.notifLabelChange !== true) return false;
      let groupMeta = null;
      try {
        groupMeta = await sock.groupMetadata(groupJid);
      } catch {}
      let notifText = "";
      if (label && label.trim()) {
        notifText = `🎉 @${participant.split("@")[0]} ho chuka change label ban gaya *${label}*`;
      } else {
        notifText = `🥗 @${participant.split("@")[0]} ho chuka delete kar raha label`;
      }
      console.log(notifText);
      await sock.sendText(groupJid, notifText, null, {
        mentions: [participant],
        contextInfo: {
          ...saluranCtx(),
          mentionedJid: [participant],
        },
      });
      return true;
    } catch (error) {
      console.error("[NotifLabelChange] Error:", error.message);
      return false;
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "handleLabelChange", { enumerable: true, get: () => handleLabelChange });
  return __hmExports
})

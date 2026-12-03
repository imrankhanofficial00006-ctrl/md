// cr: Abdul MD
// group/welcome — ek file: metadata + code feature (gabungan se engine3/plugins/group/welcome.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "welcome",
  "command": [
    "wc"
  ],
  "category": "group",
  "desc": "Setting welcome message ke liye Group",
  "usage": ".welcome <on/off>",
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
module.exports = __hm.plugin("group/welcome", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/welcome.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const moment = __hmDef(require("moment-timezone"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { createWideDiscordCard } = require("../../lib/ext/src/lib/haimiya-welcome-card.js");
  const { resolveAnyLidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  const path = __hmDef(require("path"));
  const fs = __hmDef(require("fs"));
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  function resolvePlaceholders(
    template,
    username,
    groupName,
    groupDesc,
    memberCount,
    groupOwner,
    prefix,
  ) {
    const now = moment().tz("Asia/Jakarta");
    const dayNames = {
      Sunday: "Week",
      Monday: "Monday",
      Tuesday: "Tuesday",
      Wednesday: "Wednesday",
      Thursday: "Thursday",
      Friday: "Friday",
      Saturday: "Saturday",
    };
    const dayId = dayNames[now.format("dddd")] || now.format("dddd");
    return template
      .replace(/{user}/gi, `@${username}`)
      .replace(/{number}/gi, username)
      .replace(/{group}/gi, groupName || "Group")
      .replace(/{desc}/gi, groupDesc || "")
      .replace(/{count}/gi, memberCount?.toString() || "0")
      .replace(/{owner}/gi, groupOwner || "Admin")
      .replace(/{date}/gi, now.format("DD/MM/YYYY"))
      .replace(/{time}/gi, now.format("HH:mm"))
      .replace(/{day}/gi, dayId)
      .replace(/{bot}/gi, config.bot?.name || "Abdul MD")
      .replace(/{prefix}/gi, prefix);
  }
  const pluginConfig = {
    name: "welcome",
    alias: ["wc"],
    category: "group",
    description: "Setting welcome paigham ke liye group",
    usage: ".welcome <on/off>",
    example: ".welcome on",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  // eslint-disable-next-line require-await
  async function buildWelcomeMessage(
    participant,
    groupName,
    groupDesc,
    memberCount,
    customMsg = null,
    groupOwner = "",
    prefix = ".",
  ) {
    const greetings = [
      `Aakhirkar aaya bhi`,
      `Khush aamdeed`,
      `Welcome`,
      `Salam`,
      `Hai`,
      `Yokoso~`,
      `Ohayou~`,
    ];
    const quotes = [
      `Mat toh silent reader ya!`,
      `Chill sirf, anggap House khud!`,
      `Chalein seedha gas chat karein!`,
      `Ready-Ready rame bareng!`,
      `Mat sharm-sharm, hum sab temen!`,
      `Agar confused shuru karein, nyapa sirf pehle 😄`,
    ];
    const emojis = ["🎐", "🌸", "✨", "💫", "🪸", "🔥", "💖"];
    const headers = [
      `🎐 Ohayou~ minna-san!
 Din ye hum Arrival tomodachi naya 🌱
 Chalein sambut bareng-bareng~`,
      `🌸 Ohayou minna-san!
 Ek dost naya aakhirkar join ✨
 Umeed hai betah aur seedha nimbrung ya~`,
      `✨ Ohayou~!
 Tomodachi naya aaya le jao vibes naya 💫
 Yoroshiku ne~ chalein mazedar-seruan bareng!`,
      `🪸 Ohayou minna-san!
 Group ye nambah ek Family dobara 🤍
 Tanoshii jikan o issho ni sugoso ne~`,
    ];
    const greeting = greetings[Math.floor(Math.random() * greetings.length)];
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    const header = headers[Math.floor(Math.random() * headers.length)];
    const username = participant?.split("@")[0] || "User";
    const now = moment().tz("Asia/Jakarta");
    const dayNames = {
      Sunday: "Week",
      Monday: "Monday",
      Tuesday: "Tuesday",
      Wednesday: "Wednesday",
      Thursday: "Thursday",
      Friday: "Friday",
      Saturday: "Saturday",
    };
    const dayId = dayNames[now.format("dddd")] || now.format("dddd");
    if (customMsg) {
      return resolvePlaceholders(
        customMsg,
        username,
        groupName,
        groupDesc,
        memberCount,
        groupOwner,
        prefix,
      );
    }
    let msg = `👋🏻 *WELCOME MEMBER Naya* 👋🏻\n\n`;
    msg += `${header}\n`;
    msg += `${emoji} ${greeting}, *@${username}* 💫\n\n`;
    msg += `📌 *INFO GROUP*\n`;
    msg += `> 🏠 *Naam* : ${groupName}\n`;
    msg += `> 👥 *Member* : ${memberCount}\n`;
    msg += `> 📅 *Tareekh* : ${moment().tz("Asia/Jakarta").format("DD/MM/YYYY")}\n`;
  
    if (groupDesc) {
      msg += `\n📝 *Tafseel*\n> ❝ ${groupDesc.slice(0, 120)}${groupDesc.length > 120 ? "..." : ""} ❞\n`;
    }
  
    msg += `\n✨ *Tips Din Ye*\n> 「 ${quote} 」\n\n🌸 _Yoroshiku ne~ umeed hai betah ya!_ 🤍`;
  
    return msg;
  }
  async function sendWelcomeMessage(sock, groupJid, participant, groupMeta) {
    try {
      const db = getDatabase();
      const groupData = db.getGroup(groupJid);
      if (groupData?.welcome !== true) return false;
      const welcomeType = db.setting("welcomeType") || 1;
      const realParticipant = resolveAnyLidToJid(
        participant,
        groupMeta?.participants || [],
      );
      const memberCount = groupMeta?.participants?.length || 0;
      const groupName = groupMeta?.subject || "Group";
      let userName = realParticipant?.split("@")[0] || "User";
      let ppUrl =
        "https://cdn.gimita.id/download/pp%20kosong%20wa%20default%20(1)_1769506608569_52b57f5b.jpg";
      try {
        ppUrl = await sock.profilePictureUrl(realParticipant, "image");
      } catch { }
      const text = await buildWelcomeMessage(
        realParticipant,
        groupMeta?.subject,
        groupMeta?.descOwner,
        memberCount,
        groupData?.welcomeMsg,
        groupMeta?.owner?.split("@")[0] || "",
        config.command?.prefix || ".",
      );
      const saluranId = config.saluran?.id || "120363424132521336@newsletter";
      const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
      if (welcomeType === 2) {
        const cardBody = groupData?.welcomeMsg
          ? resolvePlaceholders(
            groupData.welcomeMsg,
            userName,
            groupMeta?.subject,
            groupMeta?.desc,
            memberCount,
            groupMeta?.owner?.split("@")[0] || "",
            config.command?.prefix || ".",
          )
          : `Khush aamdeed Group mein *${groupName}* 🎉\nMember ke-${memberCount}`;
        await sock.sendButtons(groupJid, {
          text: `👋 Khush aamdeed *@${userName}*`,
          footer: config.bot?.name || "Abdul MD",
          carousel: [
            {
              image: { url: ppUrl },
              title: "Khush aamdeed",
              body: cardBody,
              footer: config.bot?.name || "Abdul MD",
              buttons: [
                {
                  displayText: "👋 Salam @" + userName,
                  id: "hi",
                },
              ],
            },
          ],
          contextInfo: {
            ...saluranCtx(),
            mentionedJid: [realParticipant],
          },
        });
      } else if (welcomeType === 3) {
        const textOnly = groupData?.welcomeMsg
          ? resolvePlaceholders(
            groupData.welcomeMsg,
            userName,
            groupMeta?.subject,
            groupMeta?.desc,
            memberCount,
            groupMeta?.owner?.split("@")[0] || "",
            config.command?.prefix || ".",
          )
          : `*Salam* @${userName} 👋\nKhush aamdeed Group mein *${groupName}* 🌸`;
        await sock.sendMessage(groupJid, {
          text: textOnly,
          contextInfo: {
            ...saluranCtx(),
            mentionedJid: [realParticipant],
            forwardedNewsletterMessageInfo: {
              newsletterName: config?.saluran?.name,
              newsletterJid: config?.saluran?.id,
            },
          },
        });
      } else if (welcomeType === 4) {
        await sock.sendText(groupJid, text, null, {
          mentions: [realParticipant],
          contextInfo: {
            ...saluranCtx(),
            mentionedJid: [realParticipant],
          },
        });
      } else if (welcomeType === 5) {
        await sock.sendPreview(
          groupJid,
          {
            caption: "https://welcome.guys " + text,
            url: "https://welcome.guys",
            title: `Khush aamdeed to ${groupName}`,
            description: `👋 Salam ${userName}!`,
            image: ppUrl,
            previewType: 0,
          },
          {
            contextInfo: {
              mentionedJid: [realParticipant],
            }
          }
        );
      } else if (welcomeType === 6) {
        await sock.sendMessage(groupJid, {
          video: getAssetBuffer("haimiya-mp4") || { url: "https://files.catbox.moe/k28dhp.mp4" },
          gifPlayback: true,
          caption: text,
          contextInfo: {
            mentionedJid: [realParticipant],
          }
        });
      } else if (welcomeType === 7) {
        const qFake = {
          key: {
            fromMe: false,
            participant: realParticipant,
            remoteJid: realParticipant
          },
          message: {
            conversation: `Salam sab kuch! 👋`
          }
        };
  
        await sock.sendButtons(groupJid, {
          image: { url: ppUrl },
          text: text,
          footer: config.bot?.name || "Abdul MD",
          contextInfo: {
            mentionedJid: [realParticipant],
            isForwarded: true,
            forwardingScore: 9,
            forwardedNewsletterMessageInfo: {
              newsletterJid: saluranId,
              newsletterName: saluranName,
              serverMessageId: 127,
            },
          },
          buttons: [
            {
              displayText: "👋 Salam",
              id: "hi",
            },
          ],
        }, { quoted: qFake });
      } else if (welcomeType === 8) {
        await sock.sendMessage(groupJid, {
          text: `Hai @${userName}, welcome to group ${groupName}`,
          mentions: [realParticipant],
        });
      } else {
        await sock.sendMessage(groupJid, {
          text: text,
          mentions: [realParticipant],
        });
      }
      return true;
    } catch (error) {
      console.error("Khush aamdeed Error:", error);
      return false;
    }
  }
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();
    const sub2 = args[1]?.toLowerCase();
    const groupData = db.getGroup(m.chat) || {};
    const currentStatus = groupData.welcome === true;
    if (sub === "on" && sub2 === "all") {
      if (!m.isOwner) {
        return m.reply(config.messages.ownerOnly);
      }
      m.react("🕕");
      try {
        const groups = await sock.groupFetchAllParticipating();
        const groupIds = Object.keys(groups);
        let count = 0;
        for (const groupId of groupIds) {
          db.setGroup(groupId, { welcome: true });
          count++;
        }
        m.react("✅");
        return m.reply(
          `✅ *ᴡᴇʟᴄᴏᴍᴇ ɢʟᴏʙᴀʟ ᴏɴ*\n\n` +
          `> Khush aamdeed enabled mein *${count}* group!`,
        );
      } catch (err) {
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
    if (sub === "off" && sub2 === "all") {
      if (!m.isOwner) {
        return m.reply(config.messages.ownerOnly);
      }
      m.react("🕕");
      try {
        const groups = await sock.groupFetchAllParticipating();
        const groupIds = Object.keys(groups);
        let count = 0;
        for (const groupId of groupIds) {
          db.setGroup(groupId, { welcome: false });
          count++;
        }
        m.react("✅");
        return m.reply(
          `❌ *ᴡᴇʟᴄᴏᴍᴇ ɢʟᴏʙᴀʟ ᴏꜰꜰ*\n\n` +
          `> Khush aamdeed disabled mein *${count}* group!`,
        );
      } catch (err) {
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
    if (sub === "on") {
      if (currentStatus) {
        return m.reply(
          `⚠️ *ᴡᴇʟᴄᴏᴍᴇ ᴀʟʀᴇᴀᴅʏ ᴀᴄᴛɪᴠᴇ*\n\n` +
          `> Status: *✅ ON*\n` +
          `> Khush aamdeed ho chuka on Group mein ye.\n\n` +
          `_Gunakan \`${m.prefix}welcome off\` ke liye disabling._`,
        );
      }
      db.setGroup(m.chat, { welcome: true });
      return m.reply(
        `✅ *ᴡᴇʟᴄᴏᴍᴇ ᴀᴋᴛɪꜰ*\n\n` +
        `> Khush aamdeed paigham kamyab enabled!\n` +
        `> Member naya hoga disambut automatic.\n\n` +
        `_Gunakan \`${m.prefix}setwelcome\` ke liye custom paigham._`,
      );
    }
    if (sub === "off") {
      if (!currentStatus) {
        return m.reply(
          `⚠️ *ᴡᴇʟᴄᴏᴍᴇ ᴀʟʀᴇᴀᴅʏ ɪɴᴀᴄᴛɪᴠᴇ*\n\n` +
          `> Status: *❌ OFF*\n` +
          `> Khush aamdeed ho chuka off Group mein ye.\n\n` +
          `_Gunakan \`${m.prefix}welcome on\` ke liye enabling._`,
        );
      }
      db.setGroup(m.chat, { welcome: false });
      return m.reply(
        `❌ *ᴡᴇʟᴄᴏᴍᴇ ɴᴏɴᴀᴋᴛɪꜰ*\n\n` +
        `> Khush aamdeed paigham kamyab disabled.\n` +
        `> Member naya nahi hoga disambut.`,
      );
    }
    m.reply(
      `👋 *ᴡᴇʟᴄᴏᴍᴇ sᴇᴛᴛɪɴɢs*\n\n` +
      `> Status: *${currentStatus ? "✅ ON" : "❌ OFF"}*\n\n` +
      `\`\`\`━━━ ᴘɪʟɪʜᴀɴ ━━━\`\`\`\n` +
      `> \`${m.prefix}welcome on\` → On karein\n` +
      `> \`${m.prefix}welcome off\` → Off karein\n` +
      `> \`${m.prefix}welcome on all\` → Global ON (owner)\n` +
      `> \`${m.prefix}welcome off all\` → Global OFF (owner)\n` +
      `> \`${m.prefix}setwelcome\` → Custom paigham\n` +
      `> \`${m.prefix}resetwelcome\` → Reset default`,
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "sendWelcomeMessage", { enumerable: true, get: () => sendWelcomeMessage });
  return __hmExports
})

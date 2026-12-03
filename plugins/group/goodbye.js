// cr: Abdul MD
// group/goodbye — ek file: metadata + code feature (gabungan se engine3/plugins/group/goodbye.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "goodbye",
  "command": [
    "goodbye",
    "bye"
  ],
  "category": "group",
  "desc": "Setting goodbye message ke liye Group",
  "usage": ".goodbye <on/off>",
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
module.exports = __hm.plugin("group/goodbye", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/goodbye.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { cacheParticipantLids, getCachedJid, isLid, isLidConverted, lidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  const moment = __hmDef(require("moment-timezone"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const { createGoodbyeCard } = require("../../lib/ext/src/lib/haimiya-welcome-card.js");
  const { resolveAnyLidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  const path = __hmDef(require("path"));
  const fs = __hmDef(require("fs"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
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
    name: "goodbye",
    alias: ["bye", "leave"],
    category: "group",
    description: "Setting goodbye paigham ke liye group",
    usage: ".goodbye <on/off>",
    example: ".goodbye on",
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
  async function buildGoodbyeMessage(
    participant,
    groupName,
    groupDesc,
    memberCount,
    customMsg = null,
    groupOwner = "",
    prefix = ".",
  ) {
    const farewells = [
      `Sayonara`,
      `Allah Hafiz`,
      `Bye bye`,
      `Dadah`,
      `See you`,
      `Dhyaan se`,
      `Oyasumi~`,
    ];
    const quotes = [
      `Umeed hai langkahmu hamesha dimudahkan ke samne wala.`,
      `Shukriya ho chuka toh part se group ye.`,
      `Umeed hai hum sakta hai bertemu dobara mein doosra waqt.`,
      `Door hamesha Open agar ek waqt chahte hain wapis.`,
      `Jaga diri bilkul theek ya, tomodachi.`,
      `Memory yahan bakal Fixed maujood hai.`,
    ];
    const emojis = ["🌙", "👋", "🥀", "💫", "😢", "🤍"];
    const headers = [
      `🌙 Oyasumi~ minna-san...
 Din ye ek tomodachi zaroori hai berpamitan.
 Umeed hai Journey barunya bhara hua kindness.`,
      `🥀 Minna-san...
 Maujood hai perpisahan chota din ye.
 Shukriya ho chuka kabhi walking saath.`,
      `💫 Sayonara~
 Nahi hai end, sirf Allah Hafiz.
 Umeed hai din-harimu hamesha halka garam.`,
      `🌌 Minna-san...
 Ek Star moved Sky night ye.
 Dua karein jo Best untuknya ya.`,
    ];
    const farewell = farewells[Math.floor(Math.random() * farewells.length)];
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
    let msg = `👋🏻 *SAYONARA MEMBER* 👋🏻\n\n`;
    msg += `${header}\n`;
    msg += `${emoji} ${farewell}, *@${username}* 🤍\n\n`;
    msg += `📌 *INFO GROUP*\n`;
    msg += `> 🏠 *Naam* : ${groupName}\n`;
    msg += `> 👥 *Remaining Member* : ${memberCount}\n`;
    msg += `> 📅 *Tareekh* : ${now.format("DD/MM/YYYY")}\n\n`;
    msg += `💌 *Paigham*\n> 「 ${quote} 」\n\n🌸 _Sampai jumpa dobara, tomodachi._ 🤍`;
  
    return msg;
  
    return msg;
  }
  async function sendGoodbyeMessage(sock, groupJid, participant, groupMeta) {
    try {
      const db = getDatabase();
      const groupData = db.getGroup(groupJid);
      if (groupData?.goodbye !== true && groupData?.leave !== true) return false;
      const goodbyeType = db.setting("goodbyeType") || 1;
      if (groupMeta?.participants) {
        cacheParticipantLids(groupMeta.participants);
      }
      let realParticipant = participant;
      const cachedJid = getCachedJid(participant);
      if (cachedJid && !isLidConverted(cachedJid)) {
        realParticipant = cachedJid;
      } else if (isLid(participant)) {
        const lidFormat = participant;
        const cachedFromLid = getCachedJid(lidFormat);
        if (cachedFromLid && !isLidConverted(cachedFromLid)) {
          realParticipant = cachedFromLid;
        } else {
          realParticipant = lidToJid(participant);
        }
      } else if (isLidConverted(participant)) {
        const lidNumber = participant.replace("@s.whatsapp.net", "");
        const lidFormat = lidNumber + "@lid";
        const cachedFromLid = getCachedJid(lidFormat);
        if (cachedFromLid && !isLidConverted(cachedFromLid)) {
          realParticipant = cachedFromLid;
        }
      }
      const memberCount = groupMeta?.participants?.length || 0;
      const groupName = groupMeta?.subject || "Group";
      let userName = realParticipant?.split("@")[0] || "User";
      let ppUrl =
        "https://cdn.gimita.id/download/pp%20kosong%20wa%20default%20(1)_1769506608569_52b57f5b.jpg";
      try {
        ppUrl = (await sock.profilePictureUrl(realParticipant, "image")) || ppUrl;
      } catch { }
      const text = await buildGoodbyeMessage(
        realParticipant,
        groupMeta?.subject,
        groupMeta?.descOwner,
        memberCount,
        groupData?.goodbyeMsg,
        groupMeta?.owner?.split("@")[0] || "",
        config.command?.prefix || ".",
      );
      const saluranId = config.saluran?.id || "120363424132521336@newsletter";
      const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
      if (goodbyeType === 2) {
        const cardBody = groupData?.goodbyeMsg
          ? resolvePlaceholders(
            groupData.goodbyeMsg,
            userName,
            groupMeta?.subject,
            groupMeta?.desc,
            memberCount,
            groupMeta?.owner?.split("@")[0] || "",
            config.command?.prefix || ".",
          )
          : `Shukriya ho chuka join ho gaya mein *${groupName}*\nSisa ${memberCount} member`;
        await sock.sendButtons(groupJid, {
          text: `👋 *Sayonara* *@${userName}*`,
          footer: config.bot?.name || "Abdul MD",
          carousel: [
            {
              image: { url: ppUrl },
              title: "Khuda hafiz",
              body: cardBody,
              footer: config.bot?.name || "Abdul MD",
              buttons: [
                {
                  displayText: "👋 Mubarak Rehta hai",
                  id: "bye",
                },
              ],
            },
          ],
          contextInfo: {
            ...saluranCtx(),
            mentionedJid: [realParticipant],
          },
        });
      } else if (goodbyeType === 3) {
        const textOnly = groupData?.goodbyeMsg
          ? resolvePlaceholders(
            groupData.goodbyeMsg,
            userName,
            groupMeta?.subject,
            groupMeta?.desc,
            memberCount,
            groupMeta?.owner?.split("@")[0] || "",
            config.command?.prefix || ".",
          )
          : `*Sayonara* @${userName} 👋`;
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
      } else if (goodbyeType === 4) {
        await sock.sendText(groupJid, text, null, {
          mentions: [realParticipant],
          contextInfo: {
            ...saluranCtx(),
            mentionedJid: [realParticipant],
          },
        });
      } else if (goodbyeType === 5) {
        await sock.sendPreview(
          groupJid,
          {
            caption: "https://goodbye.guys " + text,
            url: "https://goodbye.guys",
            title: `Khuda hafiz from ${groupName}`,
            description: `👋 Sayonara @${userName}!`,
            image: ppUrl,
            previewType: 1,
          },
          {
            contextInfo: {
              mentionedJid: [realParticipant],
            }
          }
        );
      } else if (goodbyeType === 6) {
        await sock.sendMessage(groupJid, {
          video: getAssetBuffer("haimiya-mp4") || { url: "https://files.catbox.moe/k28dhp.mp4" },
          gifPlayback: true,
          caption: text,
          contextInfo: {
            mentionedJid: [realParticipant],
          }
        });
      } else if (goodbyeType === 7) {
        const qFake = {
          key: {
            fromMe: false,
            participant: realParticipant,
            remoteJid: realParticipant
          },
          message: {
            conversation: `Khuda hafiz sab kuch! 👋`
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
              displayText: "👋 Mubarak Rehta hai",
              id: "bye",
            },
          ],
        }, { quoted: qFake });
      } else if (goodbyeType === 8) {
        await sock.sendMessage(groupJid, {
          text: `Khuda hafiz @${userName}, from group ${groupName}`,
          mentions: [realParticipant],
        });
      } else {
        let canvasBuffer = null;
        try {
          canvasBuffer = await createGoodbyeCard(
            userName,
            ppUrl,
            groupName,
            memberCount.toLocaleString(),
          );
        } catch (e) {
          console.error("Khuda hafiz Canvas Error:", e.message);
        }
        await sock.sendMessage(groupJid, {
          image: canvasBuffer,
          caption: text,
          mentions: [realParticipant],
          contextInfo: {
            ...saluranCtx(),
            mentionedJid: [realParticipant],
            forwardedNewsletterMessageInfo: {
              newsletterJid: saluranId,
              newsletterName: saluranName,
              serverMessageId: 127,
            },
          },
        });
      }
      return true;
    } catch (error) {
      console.error("Khuda hafiz Error:", error);
      return false;
    }
  }
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();
    const sub2 = args[1]?.toLowerCase();
    const groupData = db.getGroup(m.chat) || {};
    const currentStatus = groupData.goodbye === true;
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
          db.setGroup(groupId, { goodbye: true, leave: true });
          count++;
        }
        m.react("✅");
        return m.reply(
          `✅ *ɢᴏᴏᴅʙʏᴇ ɢʟᴏʙᴀʟ ᴏɴ*\n\n` +
          `> Khuda hafiz enabled mein *${count}* group!`,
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
          db.setGroup(groupId, { goodbye: false, leave: false });
          count++;
        }
        m.react("✅");
        return m.reply(
          `❌ *ɢᴏᴏᴅʙʏᴇ ɢʟᴏʙᴀʟ ᴏꜰꜰ*\n\n` +
          `> Khuda hafiz disabled mein *${count}* group!`,
        );
      } catch (err) {
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
    if (sub === "on") {
      if (currentStatus) {
        return m.reply(
          `⚠️ *ɢᴏᴏᴅʙʏᴇ ᴀʟʀᴇᴀᴅʏ ᴀᴄᴛɪᴠᴇ*\n\n` +
          `> Status: *✅ ON*\n` +
          `> Khuda hafiz ho chuka on Group mein ye.\n\n` +
          `_Gunakan \`${m.prefix}goodbye off\` ke liye disabling._`,
        );
      }
      db.setGroup(m.chat, { goodbye: true, leave: true });
      return m.reply(
        `✅ *ɢᴏᴏᴅʙʏᴇ ᴀᴋᴛɪꜰ*\n\n` +
        `> Khuda hafiz paigham kamyab enabled!\n` +
        `> Member jo bahir niklein hoga diya gaya paigham.\n\n` +
        `_Gunakan \`${m.prefix}setgoodbye\` ke liye custom paigham._`,
      );
    }
    if (sub === "off") {
      if (!currentStatus) {
        return m.reply(
          `⚠️ *ɢᴏᴏᴅʙʏᴇ ᴀʟʀᴇᴀᴅʏ ɪɴᴀᴄᴛɪᴠᴇ*\n\n` +
          `> Status: *❌ OFF*\n` +
          `> Khuda hafiz ho chuka off Group mein ye.\n\n` +
          `_Gunakan \`${m.prefix}goodbye on\` ke liye enabling._`,
        );
      }
      db.setGroup(m.chat, { goodbye: false, leave: false });
      return m.reply(
        `❌ *ɢᴏᴏᴅʙʏᴇ ɴᴏɴᴀᴋᴛɪꜰ*\n\n` +
        `> Khuda hafiz paigham kamyab disabled.\n` +
        `> Member jo bahir niklein nahi hoga diya gaya paigham.`,
      );
    }
    m.reply(
      `👋 *ɢᴏᴏᴅʙʏᴇ sᴇᴛᴛɪɴɢs*\n\n` +
      `> Status: *${currentStatus ? "✅ ON" : "❌ OFF"}*\n\n` +
      `\`\`\`━━━ ᴘɪʟɪʜᴀɴ ━━━\`\`\`\n` +
      `> \`${m.prefix}goodbye on\` → On karein\n` +
      `> \`${m.prefix}goodbye off\` → Off karein\n` +
      `> \`${m.prefix}goodbye on all\` → Global ON (owner)\n` +
      `> \`${m.prefix}goodbye off all\` → Global OFF (owner)\n` +
      `> \`${m.prefix}setgoodbye\` → Custom paigham\n` +
      `> \`${m.prefix}resetgoodbye\` → Reset default`,
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "sendGoodbyeMessage", { enumerable: true, get: () => sendGoodbyeMessage });
  return __hmExports
})

// cr: Abdul MD
// tools/upch2 — ek file: metadata + code feature (gabungan se engine7/plugins/tools/upch2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "upch2",
  "command": [
    "upch2",
    "setchid2",
    "addchid2",
    "getchid2"
  ],
  "category": "tools",
  "desc": "Varian broadcast ke channel se Abdul MD.",
  "usage": ".upch2 <teks>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/upch2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/upch2.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const channels = {}; 
  
  const handler = async (m, { sock, text, command }) => {
    const user = m.sender;
    
    if (command === "setchid") {
      if (!text) return await m.reply("Istemal karein: .setchid <id channel>");
      channels[user] = [text];
      return await m.reply(`ID channel kamyab save hota hai: ${text}`);
    }
  
    if (command === "addchid") {
      if (!text) return await m.reply("Istemal karein: .addchid <id channel>");
      if (!channels[user]) channels[user] = [];
      if (!channels[user].includes(text)) {
        channels[user].push(text);
        return await m.reply(`ID channel kamyab shamil kiya gaya: ${text}`);
      } else {
        return await m.reply("ID channel ho chuka maujood hai mein list.");
      }
    }
  
    if (command === "getchid") {
      const chidList = channels[user];
      return await m.reply(chidList ? `ID channel Aap:\n${chidList.join("\n")}` : "Abhi maujood nahi hai ID channel jo save hota hai.");
    }
  
    const chidList = channels[user];
    if (!chidList || chidList.length === 0) return await m.reply("Set pehle ID channel ke sath .setchid ya .addchid");
  
    if (!text && !m.quoted) return await m.reply("Text likhein ya reply media ke sath text");
  
    let messageOptions = {};
  
    if (m.quoted && m.quoted.mimetype) {
      let mime = m.quoted.mimetype;
  
      if (/image/.test(mime)) {
        messageOptions = {
          image: await m.quoted.download(),
          caption: text || m.quoted.text || ""
        };
      } else if (/video/.test(mime)) {
        messageOptions = {
          video: await m.quoted.download(),
          caption: text || m.quoted.text || "",
          mimetype: mime
        };
      } else if (/audio/.test(mime)) {
        messageOptions = {
          audio: await m.quoted.download(),
          mimetype: "audio/mp4",
          fileName: "audio.mp3",
          ptt: true,
          contextInfo: {
            forwardingScore: 1,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: chidList[0], 
              serverMessageId: null,
              newsletterName: "Abdul MD",
            },
            externalAdReplyOffOffOff: {
              title: "Cihuyy",
              body: text || "Message audio",
              thumbnailUrl: "https://files.catbox.moe/liodxn.jpg", // Tabdeel karein sama thumbnail bot aap sab
              sourceUrl: null,
              mediaType: 1,
              renderLargerThumbnail: false,
            },
          }
        };
      } else if (/sticker/.test(mime)) {
        messageOptions = {
          sticker: await m.quoted.download()
        };
      }
    } else {
      messageOptions = { text: text };
    }
  
    for (const chid of chidList) {
      await sock.sendMessage(chid, messageOptions);
    }
  
    await m.reply("Paigham kamyab bheja gaya ke sab channel.");
  };
  
  
  const __hmDefault = handler;
  const pluginConfig = {
    name: 'upch2',
    alias: ['setchid2', 'addchid2', 'getchid2'],
    category: 'tools',
    description: 'Varian broadcast ke channel se Abdul MD.',
    usage: '.upch2 <text>',
    example: '.upch2 <teks>',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

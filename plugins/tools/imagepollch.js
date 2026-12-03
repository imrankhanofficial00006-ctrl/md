// cr: Abdul MD
// tools/imagepollch — ek file: metadata + code feature (gabungan se engine8/plugins/tools/imagepollch.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "imagepollch",
  "command": [
    "imagepollch",
    "pollch",
    "imgpollch"
  ],
  "category": "tools",
  "desc": "banayein polling interaktif berbasis Image sirf ke liye sent ke Channel (Newsletter)",
  "usage": ".imagepollch <jid_saluran> | <nama_1> | <nama_2> | <url_1> | <url_2>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/imagepollch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/imagepollch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const { prepareWAMessageMedia, generateWAMessageFromContent, proto } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: "imagepollch",
    alias: ["pollch", "imgpollch"],
    category: "tools",
    description: "Bana raha polling interaktif berbasis tasveer sirf ke liye bheja gaya ke Channel (Newsletter)",
    usage: ".imagepollch <jid_saluran> | <nama_1> | <nama_2> | <url_1> | <url_2>",
    example: ".imagepollch 120363... @newsletter | Cat | Dog | https://link1.jpg | https://link2.jpg",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function sendImagePollToChannel(conn, jid, values) {
    const messageSecret = crypto.randomBytes(32);
  
    const hashOpt = (name, sha) =>
      crypto
        .createHash('sha256')
        .update(
          crypto.createHash('sha256').update(String(name)).digest('hex') +
            (sha ? Buffer.from(sha).toString('base64') : '')
        )
        .digest('hex');
  
    const images = await Promise.all(
      values.map(async (item, index) => {
        const mediaInput = typeof item.image === 'string' ? { url: item.image } : item.image;
  
        const { imageMessage } = await prepareWAMessageMedia(
          { image: mediaInput },
          { upload: conn.waUploadToServer }
        );
  
        if (!imageMessage?.fileSha256)
          throw new Error(`imageMessage nakaam banaya gaya par index ${index}`);
  
        return {
          index,
          name: String(item.name),
          imageMessage,
          optionHash: hashOpt(item.name, imageMessage.fileSha256)
        };
      })
    );
  
    const parent = generateWAMessageFromContent(
      jid,
      {
        pollCreationMessageV3: {
          name: 'Pilih gambar favorit',
          selectableOptionsCount: 1,
          options: images.map(({ name, optionHash }) => ({
            optionName: name,
            optionHash
          })),
          pollContentType: proto.Message.PollContentType.IMAGE
        },
        messageContextInfo: { messageSecret }
      },
      {}
    );
  
    const parentKey = parent.key;
  
    // Bhejein paigham bunyadi polling ke Channel
    await conn.relayMessage(jid, parent.message, {
      messageId: parentKey.id,
      additionalNodes: [{
        tag: 'meta',
        attrs: {
          polltype: 'creation',
          contenttype: 'image'
        }
      }]
    });
  
    // Bhejein lampiran tasveer asosiasi polling ke Channel
    for (const { imageMessage } of images) {
      const child = proto.Message.create({
        messageContextInfo: {
          messageAssociation: {
            parentMessageKey: parentKey,
            associationType: proto.MessageAssociation.AssociationType.MEDIA_POLL
          }
        },
        pollCreationOptionImageMessage: {
          message: { imageMessage }
        }
      });
  
      await conn.relayMessage(jid, child, {
        messageId: crypto.randomUUID(),
        additionalNodes: [{
          tag: 'meta',
          attrs: {
            message_association_type: 'media_poll'
          }
        }]
      });
    }
  }
  
  async function handler(m, { sock, text, prefix, command }) {
    const conn = sock || m.conn;
  
    if (!text || !text.includes('|')) {
      return m.reply(
        `❌ *Format ghalat hai!*\n\n` +
        `> *Misaal:* \`${prefix + command} 120363xxxx@newsletter | Options 1 | Options 2 | https://url1.jpg | https://url2.jpg\``
      );
    }
  
    try {
      let parts = text.split('|').map(v => v.trim()).filter(Boolean);
  
      let targetJid = parts[0];
      parts.shift(); 
  
      if (!targetJid.includes('@newsletter')) {
        targetJid = `${targetJid}@newsletter`;
      }
  
      let middleIndex = parts.findIndex(p => p.startsWith('http'));
      if (middleIndex === -1) middleIndex = Math.ceil(parts.length / 2);
  
      let names = parts.slice(0, middleIndex);
      let urls = parts.slice(middleIndex);
  
      if (names.length === 0) names = ['Pilihan 1', 'Pilihan 2'];
      if (urls.length === 0) {
        urls = [
          'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg',
          'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg'
        ];
      }
  
      let items = names.map((name, i) => ({
        name: name,
        image: urls[i] || urls[urls.length - 1]
      }));
  
      await m.react("⏳");
      await sendImagePollToChannel(conn, targetJid, items);
      await m.react("✅");
      await m.reply(`✅ Kamyab bhej raha polling tasveer ke Channel: \`${targetJid}\``);
  
    } catch (err) {
      console.error("[ImagePollCh Error Details]:", err);
      await m.react("❌");
      return m.reply(`⚠️ *Bhejne mein nakami hui ke Channel:* ${err.message || err}\n\nMake sure karein bot ho chuka ban gaya **Admin** mein Channel wo.`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// tools/imagepoll — ek file: metadata + code feature (gabungan se engine8/plugins/tools/imagepoll.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "imagepoll",
  "command": [
    "imagepoll",
    "pollimg",
    "imgpoll"
  ],
  "category": "tools",
  "desc": "banayein polling interaktif berbasis bohot Image use kar raha hai URL",
  "usage": ".imagepoll <nama_1> | <nama_2> | <url_1> | <url_2>",
  "owner": false,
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
module.exports = __hm.plugin("tools/imagepoll", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/imagepoll.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const { prepareWAMessageMedia, generateWAMessageFromContent, proto } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: "imagepoll",
    alias: ["pollimg", "imgpoll"],
    category: "tools",
    description: "Bana raha polling interaktif berbasis bohot tasveer use kar raha hai URL",
    usage: ".imagepoll <nama_1> | <nama_2> | <url_1> | <url_2>",
    example: ".imagepoll Cat | Dog | https://link1.jpg | https://link2.jpg",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function sendImagePoll(conn, jid, values) {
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
  
    if (!text) {
      return m.reply(
        `❌ *Format ghalat hai!*\n\n` +
        `> *Misaal:* \`${prefix + command} Cat | Dog | https://url1.jpg | https://url2.jpg\``
      );
    }
  
    try {
      let parts = text.split('|').map(v => v.trim()).filter(Boolean);
  
      // Pisahkan naam Options aur URL tasveer taur par automatic
      let middleIndex = Math.ceil(parts.length / 2);
      if (parts.some(p => p.startsWith('http'))) {
        middleIndex = parts.findIndex(p => p.startsWith('http'));
      }
  
      let names = parts.slice(0, middleIndex);
      let urls = parts.slice(middleIndex);
  
      // Fallback default agar Amount nahi seimbang
      if (names.length === 0) names = ['Pilihan 1', 'Pilihan 2'];
      if (urls.length === 0) {
        urls = [
          'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg',
          'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg'
        ];
      }
  
      let items = names.map((name, i) => ({
        name: name,
        image: urls[i] || urls[urls.length - 1] // Agar URL kam, istemal karein URL aakhri ke taur par duplikat Safe
      }));
  
      await sendImagePoll(conn, m.chat, items);
    } catch (err) {
      console.error("[ImagePoll Error]", err);
      return m.reply(`⚠️ *Nakaam bana raha polling tasveer:* ${err.message || err}`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

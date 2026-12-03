// cr: Abdul MD
// group/fullpp — ek file: metadata + code feature (gabungan se engine8/plugins/group/fullpp.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "fullpp",
  "command": [
    "fullpp",
    "setppfull",
    "ppfull"
  ],
  "category": "group",
  "desc": "Set Photo Profile Group/Bot baghair crop (Full Size)",
  "usage": ".fullpp <reply/kirim gambar>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/fullpp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fullpp.js'
  const __hmExports = {};
  /**
   * Group / Bot Full PP (No Crop / Full Size)
   * Adapted for ChiiMD2 / Abdul MD Engine
   */
  
  const { sharp } = require("../../lib/ext/src/lib/haimiya-lazy.js");
  const { downloadContentFromMessage } = require("@whiskeysockets/baileys"); // Hum istemal karein core downloader
  
  const pluginConfig = {
      name: "fullpp",
      alias: ["setppfull", "ppfull"],
      category: "group",
      description: "Set Photo Profile Group/Bot baghair crop (Full Size)",
      usage: ".fullpp <reply/bhejein tasveer>",
      isOwner: false,
      isGroup: false,
      isEnabled: true,
  };
  
  async function generateFullProfilePicture(buffer) {
      const img = await sharp(buffer)
          .resize(720, 720, { fit: 'inside' })
          .jpeg({ quality: 90 })
          .toBuffer();
      return img;
  }
  
  const S_WHATSAPP_NET = '@s.whatsapp.net';
  
  async function setFullProfilePicture(conn, jid, buffer) {
      const img = await generateFullProfilePicture(buffer);
  
      await conn.query({
          tag: 'iq',
          attrs: {
              target: jid,
              to: S_WHATSAPP_NET,
              type: 'set',
              xmlns: 'w:profile:picture',
          },
          content: [{
              tag: 'picture',
              attrs: { type: 'image' },
              content: img,
          }],
      });
  }
  
  async function handler(m, { sock }) {
      const conn = sock || m.conn;
  
      // Validasi Hak Access (Taake Safe)
      if (m.isGroup && !m.isAdmin && !m.isOwner) {
          return m.reply("❌ Command ye sirf sakta hai istemal hota hai ki taraf se *Admin Group*.");
      }
      if (!m.isGroup && !m.isOwner) {
          return m.reply("❌ Command ye sirf sakta hai istemal hota hai ki taraf se *Bot Owner*.");
      }
  
      // Deteksi Tasveer Fleksibel
      const q = m.quoted ? m.quoted : m;
      const mime = (q.msg || q).mimetype || q.mediaType || '';
      const isImage = /image/i.test(mime) || q.mtype === 'imageMessage' || q.type === 'imageMessage';
  
      if (!isImage) {
          return m.reply(`❌ *Format Ghalat!*\n\n> Reply karein (reply) tasveer ya bhejein tasveer ke sath caption *${m.prefix}fullpp* ke liye banaya gaya PP.`);
      }
  
      await m.react("⏳");
  
      try {
          let mediaBuffer;
          
          // Koshish karein istemal karein Function download default agar maujood hai
          if (typeof q.download === 'function') {
              mediaBuffer = await q.download();
          } else {
              // Bypass Function error ke sath core downloader low-level
              const messageContent = q.msg || q; 
              const stream = await downloadContentFromMessage(messageContent, 'image');
              
              let buffer = Buffer.from([]);
              for await (const chunk of stream) {
                  buffer = Buffer.concat([buffer, chunk]);
              }
              mediaBuffer = buffer;
          }
  
          if (!mediaBuffer) {
              throw new Error('Nakaam menyedot data tasveer (Buffer khali).');
          }
  
          // Tentukan Target JID (Agar Group mein, badlein PP Group. Agar mein private, badlein PP Bot)
          const targetJid = m.isGroup 
              ? m.chat 
              : (conn.user?.id ? conn.user.id.split(':')[0] + '@s.whatsapp.net' : m.sender);
  
          // Eksekusi Stanza IQ ke liye bypass cropping
          await setFullProfilePicture(conn, targetJid, mediaBuffer);
  
          await m.react("✅");
          return m.reply(`🎉 *Kamyab!*\n\n> Profile Photo ${m.isGroup ? 'Group' : 'bot'} kamyab updated ban gaya *Full Size* baghair cut.`);
  
      } catch (e) {
          console.error('[FullPP Error]', e);
          await m.react("❌");
          return m.reply(`⚠️ *Nakaam Change Profile Photo*\n\n> ${e.message || e}`);
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

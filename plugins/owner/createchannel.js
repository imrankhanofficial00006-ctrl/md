// cr: Abdul MD
// owner/createchannel — ek file: metadata + code feature (gabungan se engine7/plugins/owner/createchannel.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "createchannel",
  "command": [
    "createchannel",
    "createch"
  ],
  "category": "owner",
  "desc": "banayein WhatsApp Channel/newsletter naya",
  "usage": ".createchannel <nama>|<deskripsi>",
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
module.exports = __hm.plugin("owner/createchannel", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/createchannel.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const { downloadMediaMessage } = require("@whiskeysockets/baileys");
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'createchannel',
    alias: ['createch'],
    category: 'owner',
    description: 'Bana raha WhatsApp Channel/newsletter naya',
    usage: '.createchannel <naam>|<tafseel>',
    example: '.createchannel Abdul MD|Channel Official bot',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    isEnabled: true,
  };
  
  const DEFAULT_CHANNEL_IMAGE = 'https://files.catbox.moe/xpntd8.jpg';
  
  async function uploadCatbox(buffer) {
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('fileToUpload', buffer, { filename: 'channel.jpg' });
    const res = await axios.post('https://catbox.moe/user/api.php', form, {
      headers: form.getHeaders(),
      timeout: 30000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    const url = String(res.data || '').trim();
    if (!url.startsWith('https://')) throw new Error('Catbox nahi returning URL');
    return url;
  }
  
  async function handler(m, { sock }) {
    const text = String(m.text || '').trim();
    if (!text) return m.reply(`📛 Istemal karein format:\n${m.prefix || '.'}createchannel <naam>|<tafseel>`);
  
    const [nameRaw, ...descParts] = text.split('|');
    const name = String(nameRaw || '').trim();
    const desc = descParts.join('|').trim() || 'Maujood nahi hai Description.';
    if (!name) return m.reply('❌ Naam channel fill karna lazmi hai.');
  
    let imageUrl = DEFAULT_CHANNEL_IMAGE;
    try {
      const quoted = m.quoted;
      if (quoted && (quoted.mtype === 'imageMessage' || quoted.type === 'imageMessage' || quoted.isMedia)) {
        const buffer = await (quoted.download?.() || downloadMediaMessage(quoted, 'buffer', {}));
        if (buffer) imageUrl = await uploadCatbox(buffer);
      }
    } catch (e) {
      console.warn('[CREATECHANNEL] Upload image nakaam:', e?.message || e);
    }
  
    try {
      if (typeof sock.newsletterCreate !== 'function') {
        return m.reply('❌ Baileys par SC ye nahi menyediakan `newsletterCreate`.');
      }
  
      const newsletter = await sock.newsletterCreate(name, desc, { url: imageUrl });
      const invite = newsletter?.invite || '';
      const id = newsletter?.id || '—';
      const link = invite ? `https://whatsapp.com/channel/${invite}` : 'Available nahi hai';
  
      await sock.sendMessage(m.chat, {
        text: `✅ *Channel Kamyab Banaya gaya!*\n\n📡 *Naam:* ${name}\n📝 *Tafseel:* ${desc}\n🆔 *ID:* ${id}\n🔗 *Link:* ${link}`,
        contextInfo: {
          externalAdReply: {
            title: name,
            body: 'WhatsApp Channel',
            sourceUrl: invite ? link : 'https://whatsapp.com/channel',
            thumbnailUrl: imageUrl,
            mediaType: 1,
            renderLargerThumbnail: true,
          },
        },
      }, { quoted: m });
    } catch (err) {
      console.error('[CREATECHANNEL]', err);
      await m.reply(`❌ Nakaam bana raha channel: ${err?.message || err}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

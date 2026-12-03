// cr: Abdul MD
// maker/fakenotifwa — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakenotifwa.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakenotifwa",
  "command": [
    "fakenotifwa",
    "fakenotif",
    "notifwa"
  ],
  "category": "maker",
  "desc": "banayein Image Display fake Notification WhatsApp iOS via AlwaysCodex API",
  "usage": ".fakenotifwa Name|Message|jam|Date (ya reply Image ke liye PP)",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakenotifwa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakenotifwa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
    name: "fakenotifwa",
    alias: ["fakenotif", "notifwa"],
    category: "maker",
    description: "Bana raha tasveer Display fake Notification WhatsApp iOS via AlwaysCodex API",
    usage: ".fakenotifwa naam|paigham|ghanta|tareekh (ya reply tasveer ke liye PP)",
    example: ".fakenotifwa Abdul MD 💫|Haii sayangg ho chuka eat belumm? 🥺|6.39|Monday, 6 March",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function uploadToCatbox(buffer) {
    try {
      const form = new FormData();
      form.append('reqtype', 'fileupload');
      form.append('fileToUpload', buffer, { filename: 'avatar.jpg' });
  
      const res = await axios.post('https://catbox.moe/user/api.php', form, {
        headers: form.getHeaders()
      });
      return res.data;
    } catch (err) {
      console.error('[CATBOX UPLOAD ERROR]', err);
      return null;
    }
  }
  
  async function handler(m, { sock, text }) {
    if (!text) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Usage:\n\`.fakenotifwa naam|paigham|ghanta|tareekh\`\n\n` +
        `Misaal:\n\`.fakenotifwa Abdul MD 💫|Haii sayangg ho chuka eat belumm? 🥺|6.39|Monday, 6 March\`\n\n` +
        `_Catatan: Bhejein/reply tasveer ke liye change kar raha hai Profile Photo._`
      );
    }
  
    const [username, chat, jamInput, tanggalInput] = text.split('|').map(v => v ? v.trim() : '');
  
    if (!username || !chat) {
      return m.reply(`⚠️ Username aur paigham Min zaroori hai filled!\nMisaal: \`.fakenotifwa Alwayscodex|Salam dek\``);
    }
  
    await m.react('⏳');
  
    try {
      let ppurl = '';
      const q = m.quoted ? m.quoted : m;
      const isImage = q.mtype === 'imageMessage' || q.type === 'imageMessage' || (q.msg && q.msg.mtype === 'imageMessage');
  
      // 1. Lein Profile Photo se tasveer jo bheja gaya/direply
      if (isImage && typeof q.download === 'function') {
        const imgBuffer = await q.download();
        ppurl = await uploadToCatbox(imgBuffer);
      }
  
      // 2. Fallback ke Profile Photo WhatsApp Sender agar nahi maujood hai tasveer
      if (!ppurl) {
        try {
          ppurl = await sock.profilePictureUrl(m.sender, 'image');
        } catch {
          ppurl = 'https://files.catbox.moe/u8o0j2.jpg'; // Avatar default
        }
      }
  
      // Default Ghanta aur Tareekh agar nahi filled user
      const jam = jamInput || new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '.');
      const tanggal = tanggalInput || new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  
      // Endpoint API AlwaysCodex
      const apiUrl = `https://api.nexray.web.id/maker/fakenotifwa?username=${encodeURIComponent(username)}&chat=${encodeURIComponent(chat)}&ppurl=${encodeURIComponent(ppurl)}&tanggal=${encodeURIComponent(tanggal)}&jam=${encodeURIComponent(jam)}`;
  
      const response = await withNetworkRetry(() => axios.get(apiUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      }));
  
      await sock.sendMessage(m.chat, {
        image: Buffer.from(response.data),
        caption: `✨ *Fake Notification WhatsApp Generated!*`
      }, { quoted: m });
  
      await m.react('✅');
  
    } catch (error) {
      console.error('[FAKENOTIFWA ERROR]', error);
      await m.react('❌');
      await m.reply(`❌ *Occurred Error API:* ${error.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

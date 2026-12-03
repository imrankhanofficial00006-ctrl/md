// cr: Abdul MD
// maker/fakeml2 — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakeml2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakeml2",
  "command": [
    "fakeml2",
    "mlfake2",
    "fakecardml2",
    "profileml2"
  ],
  "category": "maker",
  "desc": "banayein Card Profile Mobile Legends Fake (v2)",
  "usage": ".fakeml2 username|rank|border (reply/send karein Photo ke liye avatar)",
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
module.exports = __hm.plugin("maker/fakeml2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeml2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
    name: "fakeml2",
    alias: ["mlfake2", "fakecardml2", "profileml2"],
    category: "maker",
    description: "Bana raha Card Profile Mobile Legends Fake (v2)",
    usage: ".fakeml2 username|rank|border (reply/bhejein Photo ke liye avatar)",
    example: ".fakeml2 AlwaysCodex|imo|10",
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
    const input = (text || m.text?.split(' ').slice(1).join(' ') || '').trim();
  
    // Agar input khali, dikhayein Guide & list Option jo Available
    if (!input) {
      let guide = `🎮 *FAKEML2 - MOBILE LEGENDS CARD MAKER* 🎮\n\n`;
      guide += `Format Usage:\n`;
      guide += `\`${m.prefix || '.'}fakeml2 username|rank|border\`\n\n`;
      guide += `> _Kirim/reply tasveer bersamaan ke sath command ke liye custom Photo avatar!_\n\n`;
      
      guide += `🏆 *List Options Rank:* \n`;
      guide += `• \`gm\` (Grandmaster)\n`;
      guide += `• \`epic\` (Epic)\n`;
      guide += `• \`legend\` (Legend)\n`;
      guide += `• \`honor\` (Mythic Honor)\n`;
      guide += `• \`glory\` (Mythic Glory)\n`;
      guide += `• \`imo\` (Mythic Immortal)\n`;
      guide += `• \`mawi\` (Mawi)\n\n`;
  
      guide += `🖼️ *List Options Border:* \n`;
      guide += `• Number \`0\` pahunch gaya \`16\`\n\n`;
  
      guide += `📌 *Usage Example:*\n`;
      guide += `• \`${m.prefix || '.'}fakeml2 AlwaysCodex|imo|10\`\n`;
      guide += `• \`${m.prefix || '.'}fakeml2 Abdul MD|glory|5\`\n`;
  
      return m.reply(guide.trim());
    }
  
    const [usernameInput, rankInput, borderInput] = input.split('|').map(v => v ? v.trim() : '');
  
    if (!usernameInput) {
      return m.reply(`⚠️ Username zaroori hai filled!\nMisaal: \`${m.prefix || '.'}fakeml2 AlwaysCodex|imo|10\``);
    }
  
    const username = usernameInput;
    const rank = (rankInput || 'imo').toLowerCase();
    const border = borderInput || '10';
  
    await m.react('⏳');
  
    try {
      let avatarUrl = '';
      const q = m.quoted ? m.quoted : m;
      const isImage = q.mtype === 'imageMessage' || q.type === 'imageMessage' || (q.msg && q.msg.mtype === 'imageMessage');
  
      // 1. Lein avatar se tasveer jo bheja gaya/direply
      if (isImage && typeof q.download === 'function') {
        const imgBuffer = await q.download();
        avatarUrl = await uploadToCatbox(imgBuffer);
      }
  
      // 2. Fallback ke Profile Photo WA Sender agar nahi maujood hai tasveer
      if (!avatarUrl) {
        try {
          avatarUrl = await sock.profilePictureUrl(m.sender, 'image');
        } catch {
          avatarUrl = 'https://files.catbox.moe/u8o0j2.jpg';
        }
      }
  
      const apiUrl = `https://api.nexray.web.id/maker/fakelobyml?username=${encodeURIComponent(username)}&rank=${encodeURIComponent(rank)}&border=${encodeURIComponent(border)}&avatar=${encodeURIComponent(avatarUrl)}`;
  
      const response = await withNetworkRetry(() => axios.get(apiUrl, {
        responseType: 'arraybuffer',
        timeout: 30000,
        headers: {
          Accept: 'image/*',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        validateStatus: status => status >= 200 && status < 300
      }));
  
      const contentType = String(response.headers?.['content-type'] || '').toLowerCase();
      if (!contentType.startsWith('image/')) {
        throw new Error(`Nexray Fake ML returning content-type ghalat hai: ${contentType || 'unknown'}`);
      }
  
      await sock.sendMessage(m.chat, {
        image: Buffer.from(response.data),
        caption: `🎮 *Fake ML Profile Card Generated!*\n\n👤 *Username:* ${username}\n🏆 *Rank:* ${rank}\n🖼️ *Border:* ${border}`
      }, { quoted: m });
  
      await m.react('✅');
  
    } catch (error) {
      console.error('[FAKEML2 ERROR]', error);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(error, 'AlwaysCodex Fake ML')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

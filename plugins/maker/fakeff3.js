// cr: Abdul MD
// maker/fakeff3 — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakeff3.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakeff3",
  "command": [
    "fakeff3",
    "fffake3",
    "fakecardff3",
    "profileff3"
  ],
  "category": "maker",
  "desc": "banayein Card Profile/lobby Free Fire Fake (v3)",
  "usage": ".fakeff3 username|lobby",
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
module.exports = __hm.plugin("maker/fakeff3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeff3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "fakeff3",
    alias: ["fffake3", "fakecardff3", "profileff3"],
    category: "maker",
    description: "Bana raha Card Profile/lobby Free Fire Fake (v3)",
    usage: ".fakeff3 username|lobby",
    example: ".fakeff3 AlwaysCodex|1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    const input = (text || m.text?.split(' ').slice(1).join(' ') || '').trim();
  
    // Agar input khali, dikhayein Guide & list Options lobby
    if (!input) {
      let guide = `🔫 *FAKEFF3 - FREE FIRE CARD MAKER* 🔫\n\n`;
      guide += `Format Usage:\n`;
      guide += `\`${m.prefix || '.'}fakeff3 username|lobby\`\n\n`;
  
      guide += `🏕️ *Options Lobby:* \n`;
      guide += `• Number \`1\` pahunch gaya \`30\`\n\n`;
  
      guide += `📌 *Usage Example:*\n`;
      guide += `• \`${m.prefix || '.'}fakeff3 AlwaysCodex|1\`\n`;
      guide += `• \`${m.prefix || '.'}fakeff3 Abdul MD|22\`\n`;
  
      return m.reply(guide.trim());
    }
  
    const [usernameInput, lobbyInput] = input.split('|').map(v => v ? v.trim() : '');
  
    if (!usernameInput) {
      return m.reply(`⚠️ Username zaroori hai filled!\nMisaal: \`${m.prefix || '.'}fakeff3 AlwaysCodex|1\``);
    }
  
    const username = usernameInput;
    const lobby = lobbyInput || '1'; // Default ke lobby 1 agar khali
  
    await m.react('⏳');
  
    try {
      const apiUrl = `https://api.nexray.web.id/maker/fakelobyff?username=${encodeURIComponent(username)}&lobby=${encodeURIComponent(lobby)}`;
  
      const response = await withNetworkRetry(() => axios.get(apiUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      }));
  
      await sock.sendMessage(m.chat, {
        image: Buffer.from(response.data),
        caption: `🔫 *Fake FF Profile Card Generated (v3)!*\n\n👤 *Username:* ${username}\n🏕️ *Lobby:* ${lobby}`
      }, { quoted: m });
  
      await m.react('✅');
  
    } catch (error) {
      console.error('[FAKEFF3 ERROR]', error);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(error, 'AlwaysCodex Fake FF')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

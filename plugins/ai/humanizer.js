// cr: Abdul MD
// ai/humanizer — ek file: metadata + code feature (gabungan se engine7/plugins/ai/humanizer.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "humanize",
  "command": [
    "humanize",
    "humanizer",
    "aihumanize",
    "zerogpt"
  ],
  "category": "ai",
  "desc": "change karein Text AI-generated toh zyada natural (Humanized)",
  "usage": ".humanize <teks> (ya reply Text)",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/humanizer", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/humanizer.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "humanize",
    alias: ["humanizer", "aihumanize", "zerogpt"],
    category: "ai",
    description: "Tabdeel karein text AI-generated toh zyada natural (Humanized)",
    usage: ".humanize <text> (ya reply text)",
    example: ".humanize Ki bunyad par analisis jo mendalam...",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    // Lein text se input seedha Ya se paigham jo mein-reply (quoted text)
    let queryText = text || (m.quoted && m.quoted.text ? m.quoted.text : '');
  
    if (!queryText) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Usage:\n\`.humanize <text>\` ya reply paigham text AI ke sath \`.humanize\`\n\n` +
        `Misaal:\n\`.humanize Ki bunyad par analisis jo mendalam, sakta hai disimpulkan ke... (min. 50 Character)\``
      );
    }
  
    queryText = queryText.trim();
  
    // Validasi limit Min Character (ke mutabiq dokumentasi API: min 50 Character)
    if (queryText.length < 50) {
      return m.reply(`⚠️ *Text Bohot chota hai!*\nMin text jo mein-humanize hai *50 Character*. Text aap waqt ye: ${queryText.length} karakter.`);
    }
  
    const apiUrl = `https://api.nexray.web.id/ai/humanizer?teks=${encodeURIComponent(queryText)}`;
  
    await m.react('⏳');
  
    try {
      const response = await withNetworkRetry(() => fetch(apiUrl, { timeout: 30000 }));
      const res = await response.json();
  
      // Mengakomodasi Response 'kamyab' ke mutabiq spesifikasi JSON API
      if ((!res.success && !res.status) || !res.result) {
        await m.react('❌');
        return m.reply(`❌ *Nakaam:* Nahi mila respon se server Humanizer.`);
      }
  
      const humanizedResult = res.result;
  
      await m.react('✅');
      await m.reply(
        `✨ *AI TEXT HUMANIZER* ✨\n\n` +
        `${humanizedResult}\n\n` +
        `📊 *Lamba Start:* ${res.input_length || queryText.length} Character | *Lamba Nateeja:* ${res.output_length || humanizedResult.length} Character`
      );
  
    } catch (err) {
      console.error('[HUMANIZER ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(err, 'AlwaysCodex Humanizer')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

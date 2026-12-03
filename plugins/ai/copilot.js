// cr: Abdul MD
// ai/copilot — ek file: metadata + code feature (gabungan se engine7/plugins/ai/copilot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "copilot",
  "command": [
    "copilot"
  ],
  "category": "ai",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/copilot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/copilot.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /*• Name Feature : copilot 3 model
 • Type : Plugin ESM
 • Link Channel : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  • Author : Abdul MD
  */
  const pluginConfig = {
    name: "copilot",
    alias: [],
    category: "ai",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      throw `Meherbani kar ke dein a paigham.\n\nMisaal: ${usedPrefix + command} Hello, what is a black hole?`;
    }
  
    try {
      await m.reply('Thinking...');
  
      const models = ['default', 'gpt-5', 'think-deeper'];
      const randomModel = models[Math.floor(Math.random() * models.length)];
      
      const apiUrl = `https://theresapis.vercel.app/ai/copilot?message=${encodeURIComponent(text)}&model=${randomModel}`;
      
      const response = await fetch(apiUrl);
      const json = await response.json();
  
      if (json.status && json.result && json.result.text) {
        const resultText = json.result.text;
        await m.reply(`${resultText}\n\n*(Model: ${randomModel})*`);
      } else {
        throw new Error('Ghalat API response format or nakaam request.');
      }
    } catch (error) {
      console.error(error);
      m.reply('Sorry kijiye, an error occurred while process ho raha hai your request. Meherbani kar ke baad mein dobara koshish karein.');
    }
  };
  
  handler.description = 'Chat with an AI using a randomly selected model (default, gpt-5, think-deeper).';
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

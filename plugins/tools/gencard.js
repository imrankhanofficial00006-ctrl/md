// cr: Abdul MD
// tools/gencard — ek file: metadata + code feature (gabungan se engine7/plugins/tools/gencard.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gencard",
  "command": [
    "gencard",
    "ccgen",
    "cardgen",
    "fakecc"
  ],
  "category": "tools",
  "desc": "banayein data dummy Number Credit Card (Visa, MasterCard, JCB, Amex)",
  "usage": ".gencard Type | Amount",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/gencard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gencard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
    @ Base: https://www.lambdatest.com/free-online-tools/credit-card-number-generator
    @ Author: Abdul MD
    @ Note: Credit Card Generator by Lambdatest.
  */
  
  const axios = __hmDef(require("axios"));
  
  const creditGenerator = async (type, amount) => {
    const allowedTypes = ["Visa", "American Express", "MasterCard", "JCB"];
    
    // Normalisasi input type (Case-insensitive)
    const matchedType = allowedTypes.find(t => t.toLowerCase() === type.toLowerCase());
    
    if (!matchedType) {
      throw new Error(
        `Type Card "${type}" ghalat hai.\nType jo Available: *${allowedTypes.join(", ")}*`
      );
    }
  
    const numAmount = parseInt(amount);
    if (isNaN(numAmount) || numAmount <= 0 || numAmount > 100) {
      throw new Error(`Amount Card ghalat hai. Number likhein darmiyan *1 tak 100*.`);
    }
  
    try {
      const config = {
        method: 'GET',
        url: `https://backend.lambdatest.com/api/dev-tools/credit-card-generator?type=${encodeURIComponent(matchedType)}&no-of-cards=${numAmount}`,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36',
          'Accept': 'application/json',
          'Accept-Encoding': 'gzip, deflate, br, zstd',
          'sec-ch-ua-platform': '"Android"',
          'sec-ch-ua': '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
          'content-type': 'application/json',
          'dnt': '1',
          'sec-ch-ua-mobile': '?1',
          'origin': 'https://www.lambdatest.com',
          'sec-fetch-site': 'same-site',
          'sec-fetch-mode': 'cors',
          'sec-fetch-dest': 'empty',
          'referer': 'https://www.lambdatest.com/free-online-tools/credit-card-number-generator',
          'accept-language': 'id,en-US;q=0.9,en;q=0.8,ja;q=0.7',
          'priority': 'u=1, i'
        }
      };
  
      const api = await axios.request(config);
      return api.data;
  
    } catch (e) {
      console.error('[CreditGenerator Error]', e);
      throw new Error('Nakaam fetch kar raha hai data se server LambdaTest.');
    }
  };
  
  const pluginConfig = {
    name: 'gencard',
    alias: ['ccgen', 'cardgen', 'fakecc'],
    category: 'tools',
    description: 'Bana raha data dummy number Credit Card (Visa, MasterCard, JCB, Amex)',
    usage: '.gencard Type | Amount',
    example: '.gencard Visa | 5',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
  };
  
  async function handler(m, { text, command, prefix }) {
    const pfx = prefix || m.prefix || '.';
  
    if (!text) {
      if (m.react) await m.react('❌');
      return m.reply(
        `*Format Ghalat!*\n\n` +
        `Meherbani kar ke daalein Type Card aur Amount jo desired.\n` +
        `\`${pfx}${command} Type | Amount\`\n\n` +
        `*Type jo Available:*\n` +
        `• Visa\n` +
        `• MasterCard\n` +
        `• American Express\n` +
        `• JCB\n\n` +
        `*Contoh:*\n` +
        `\`${pfx}${command} Visa | 5\``
      );
    }
  
    const [typeInput, amountInput] = text.split('|').map(s => s?.trim());
  
    if (!typeInput || !amountInput) {
      if (m.react) await m.react('❌');
      return m.reply(
        `*Format Kam Complete!*\n\n` +
        `Istemal karein Sign pemisah Line straight (|).\n` +
        `Misaal: \`${pfx}${command} MasterCard | 3\``
      );
    }
  
    if (m.react) await m.react('⏳');
  
    try {
      const cards = await creditGenerator(typeInput, amountInput);
  
      if (!cards || !Array.isArray(cards) || cards.length === 0) {
        if (m.react) await m.react('❌');
        return m.reply('❌ Nahi maujood hai Card jo kamyab banaya gaya.');
      }
  
      if (m.react) await m.react('✅');
  
      let resultText = `💳 *CREDIT CARD GENERATOR*\n\n`;
      resultText += `📌 *Type:* ${typeInput.toUpperCase()}\n`;
      resultText += `📊 *Total:* ${cards.length} Kartu\n\n`;
      resultText += `───────────────\n\n`;
  
      cards.forEach((card, index) => {
        resultText += `*${index + 1}. Card Details*\n`;
        resultText += `• *Card Number:* \`${card.cardNumber || card['Card Number'] || card.number || '-'}\`\n`;
        resultText += `• *Expiry Date:* \`${card.expDate || card['Expiration Date'] || card.expiry || '-'}\`\n`;
        resultText += `• *CVV:* \`${card.cvv || card.CVV || card.cvc || '-'}\`\n`;
        if (card.name || card['Name']) {
          resultText += `• *Name:* ${card.name || card['Name']}\n`;
        }
        resultText += `\n`;
      });
  
      resultText += `⚠️ *Note:* Data upar murni dummy/fake ke liye keperluan testing (testing).`;
  
      await m.reply(resultText);
  
    } catch (error) {
      console.error('CreditGen Plugin Error:', error);
      if (m.react) await m.react('❌');
      await m.reply('❌ *FAILED*\n\n> ' + error.message);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

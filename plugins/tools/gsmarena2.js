// cr: Abdul MD
// tools/gsmarena2 — ek file: metadata + code feature (gabungan se engine7/plugins/tools/gsmarena2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gsmarena2",
  "command": [
    "gsmarena2",
    "gsmspek2",
    "hpspek2"
  ],
  "category": "tools",
  "desc": "Pencarian spesifikasi HP GSM Arena (varian Abdul MD).",
  "usage": ".gsmarena2 <nama hp>",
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
module.exports = __hm.plugin("tools/gsmarena2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gsmarena2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function searchPhone(phoneName) {
    try {
      const searchUrl = `https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=${encodeURIComponent(phoneName)}`;
      const { data } = await axios.get(searchUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const $ = cheerio.load(data);
      const phoneLink = $('.makers ul li a').first().attr('href');
      return phoneLink ? `https://www.gsmarena.com/${phoneLink}` : null;
    } catch (error) {
      return null;
    }
  }
  
  async function getExchangeRates() {
    try {
      const response = await axios.get('https://api.exchangerate-api.com/v4/latest/EUR');
      return response.data.rates;
    } catch (error) {
      return null;
    }
  }
  
  async function scrapeAllSpecs(url) {
    try {
      const { data } = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const $ = cheerio.load(data);
      const specs = {};
      
      $('div#specs-list table').each((_, table) => {
        const category = $(table).find('th').text().trim();
        const specDetails = {};
        $(table).find('tr').each((_, row) => {
          const key = $(row).find('td.ttl').text().trim();
          const value = $(row).find('td.nfo').text().trim();
          if (key && value) specDetails[key] = value;
        });
        if (category && Object.keys(specDetails).length) specs[category] = specDetails;
      });
  
      const phoneName = $('h1').text().trim();
      const priceEur = specs['Misc']?.['Price'] || 'N/A';
      let prices = { EUR: priceEur };
      if (priceEur !== 'N/A' && priceEur.includes('EUR')) {
        const eurValue = parseFloat(priceEur.match(/[\d.]+/)[0]);
        const rates = await getExchangeRates();
        if (rates) {
          prices = {
            EUR: `${eurValue.toFixed(2)} EUR`,
            USD: (eurValue * rates.USD).toFixed(2) + ' USD',
            IDR: (eurValue * rates.IDR).toFixed(0) + ' IDR'
          };
        }
      }
  
      const imageUrl = $('.specs-photo-main img').attr('src') || 'N/A';
  
      return { phoneName, specs, prices, imageUrl };
    } catch (error) {
      return null;
    }
  }
  
  let handler = async (m, { sock, text }) => {
    if (!text) return m.reply('Chahte hain Talash karein Hp Ap');
    
    m.reply('Talash for HP Specifications...');
    
    const phoneUrl = await searchPhone(text);
    if (!phoneUrl) {
      return m.reply(`HP "${text}" nahi mila!`);
    }
  
    const result = await scrapeAllSpecs(phoneUrl);
    if (!result) {
      return m.reply(`Nakaam hasil kar raha hai data ke liye "${text}"`);
    }
  
    const { phoneName, specs, prices, imageUrl } = result;
    
    let specText = `${phoneName}\n`;
    
    if (prices) {
      specText += `\nPrice :\n`;
      Object.entries(prices).forEach(([currency, price]) => {
        specText += `- ${currency} : ${price}\n`;
      });
    }
    
    Object.entries(specs).forEach(([category, details]) => {
      specText += `\n${category} :\n`;
      Object.entries(details).forEach(([key, value]) => {
        specText += `- ${key} : ${value}\n`;
      });
    });
    
    if (imageUrl && imageUrl !== 'N/A') {
      await sock.sendMessage(m.chat, { image: { url: imageUrl }, caption: specText }, { quoted: m });
    } else {
      m.reply(specText);
    }
  };
  
  
  const __hmDefault = handler;
  const pluginConfig = {
    name: 'gsmarena2',
    alias: ['gsmspek2', 'hpspek2'],
    category: 'tools',
    description: 'Talash spesifikasi HP GSM Arena (varian Abdul MD).',
    usage: '.gsmarena2 <naam hp>',
    example: '.gsmarena2 <nama hp>',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

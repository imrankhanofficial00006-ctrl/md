// cr: Abdul MD
// tools/cekrek — ek file: metadata + code feature (gabungan se engine7/plugins/tools/cekrek.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cekrek",
  "command": [
    "cekrek",
    "cekrekening"
  ],
  "category": "tools",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/cekrek", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekrek.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "cekrek",
    alias: ["cekrekening"],
    category: "tools",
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
  
  async function handler(m, { text, prefix, command }) {
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      throw `Misaal:\n${usedPrefix + command} Dana|0855xxxxx`
    }
  
    let [bank, number] = text.split('|')
  
    if (!bank || !number) {
      throw `Format ghalat hai!\n\nMisaal:\n${usedPrefix + command} Dana|0855xxxx`
    }
  
    try {
      let { data } = await axios.get('https://api.nexray.eu.cc/information/check-rekening', {
        params: {
          number: number.trim(),
          bank: bank.trim()
        }
      })
  
      let result = data.result || {}
  
      let teks = `❏ Check karein Rekening
  
  ❏ Bank : ${bank}
  ❏ Number : ${number}
  ❏ Status : ${result.success ? 'Valid' : 'Valid nahi hai'}
  ❏ Paigham : ${result.error?.message || result.message || '-'}
  
  ❏ Response Time : ${data.response_time || '-'}`
  
      m.reply(teks)
  
    } catch (e) {
      console.error(e)
      m.reply('Nakaam kar raha hai pengecekan rekening.')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

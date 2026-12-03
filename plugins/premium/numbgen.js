// cr: Abdul MD
// premium/numbgen — ek file: metadata + code feature (gabungan se engine7/plugins/premium/numbgen.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "numbgen",
  "command": [
    "numbgen"
  ],
  "category": "premium",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/numbgen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/numbgen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /*
 Feature : Luban SMS ( Virtual Number Free)
 Type : Plugins ESM 
 Source Scrape : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
   */
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "numbgen",
    alias: [],
    category: "premium",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    let [negara, nomor] = text.split('|').map(v => v?.trim())
  
    if (!text) {
      return m.reply(`Misaal:\n${usedPrefix + command} russia\n${usedPrefix + command} russia|79654138229`)
    }
  
    const headers = {
      'user-agent': 'NB Android/1.0.0',
      'accept-encoding': 'gzip',
      system: 'Android',
      time: `${Date.now()}`,
      type: '2'
    }
  
    const atom = (text) => {
      const map = {
        minute: 1, minutes: 1,
        hour: 60, hours: 60,
        day: 1440, days: 1440,
        week: 10080, weeks: 10080
      }
      const [val, unit] = text.split(' ')
      return parseInt(val) * (map[unit] || 999999)
    }
  
    if (negara && !nomor) {
      try {
        const res = await axios.get(`https://lubansms.com/v2/api/freeCountries?language=en`, { headers })
        const country = res.data?.msg?.find(c => c.name.toLowerCase() === negara.toLowerCase())
  
        if (!country) throw `Country ${negara} nahi mila`
        if (!country.online) throw `Country ${negara} ho raha offline`
  
        const result = await axios.get(`https://lubansms.com/v2/api/freeNumbers?countries=${negara}`, { headers })
        const list = result.data?.msg?.filter(n => !n.is_archive) || []
  
        if (!list.length) throw `Nakaam lein number`
  
        const sorted = list.sort((a, b) => atom(a.data_humans) - atom(b.data_humans))
        const top = sorted.slice(0, 5)
  
        let rows = top.map(n => ({
          title: n.full_number,
          description: n.data_humans,
          id: `${usedPrefix + command} ${negara}|${n.full_number}`
        }))
  
        await conn.sendMessage(m.chat, {
          text: `LUBAN NUMBERS\nCountry: ${negara.toUpperCase()}\nTotal: ${list.length}`,
  
          footer: 'Abdul MD',
  
          nativeFlow: [
            {
              text: 'Chunein Number',
              sections: [
                {
                  title: 'List Number',
                  rows
                }
              ]
            }
          ]
  
        }, { quoted: m })
  
      } catch (e) {
        m.reply(typeof e === 'string' ? e : 'Failed lein Number')
      }
    }
  
    if (negara && nomor) {
      try {
        nomor = nomor.replace(/\D/g, '')
        const url = `https://lubansms.com/v2/api/freeMessage?countries=${negara}&number=${nomor}`
        const { data } = await axios.get(url, { headers })
  
        if (data.code !== 0 || !Array.isArray(data.msg)) throw 'Abhi maujood nahi hai Message'
  
        const pesan = data.msg
          .map(m => `Se: ${m.in_number || '-'}\nTeks: ${m.text}\n${m.data_humans}`)
          .join('\n\n')
  
        m.reply(`Paigham ke liye ${nomor} (${negara.toUpperCase()})\n\n${pesan}`)
      } catch (e) {
        m.reply(typeof e === 'string' ? e : 'Failed check karein Message')
      }
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

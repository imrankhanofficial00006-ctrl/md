// cr: Abdul MD
// random/randomname — ek file: metadata + code feature (gabungan se engine7/plugins/random/randomname.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "randomname",
  "command": [
    "randomname"
  ],
  "category": "fun",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/random").split('\\').join('/')
module.exports = __hm.plugin("random/randomname", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/randomname.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /**
   * CR Ponta Sensei
   * CH https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
   * WEB https://codeteam.my.id
  **/
  
  const fetch = __hmDef(require("node-fetch"));
  const cheerio = __hmNs(require("cheerio"));
  
  const ALL_CATEGORIES = [
    'afr','alb','ara','arm','aze','bas','bel','ben','bos','bre','bul','cat','chi','cro','cze','aur','dut','eng','est','fin','fre',
    'fri','gal','geo','ger','gre','hau','haw','heb','hun','ice','igb','ind','ins','iri','ita','jap','kaz','khm','kor','lat','lim',
    'lth','mac','mly','mao','ame','nep','nor','per','pol','por','rmn','rus','sco','ser','slk','sln','spa','swa','swe','tha','tur',
    'ukr','urd','vie','wel','yor','zul','myth','celm','egym','grem','neam','scam','romm','anci','enga','cela','gmca','grea','scaa',
    'roma','litk','bibl','indm','hist','lite','popu','theo','whim','fairy','goth','hb','hippy','kk','rap','trans','witch','wrest',
    'fntsy','fntsg','fntsm','fntso','fntsr','fntss','fntst','fntsx'
  ]
  
  async function generateRandomName({
    gender = 'both',
    number = 2,
    surnameType = 'none', // none | random | custom
    customSurname = '',
    usage = []
  } = {}) {
    const BASE_URL = 'https://www.behindthename.com/random/random.php'
    const params = new URLSearchParams({
      gender,
      number: number.toString(),
      sets: '1',
      showextra: 'yes',
      norare: 'yes',
      nodiminutives: 'yes',
      all: usage.length === 0 ? 'yes' : ''
    })
    if (surnameType === 'random') {
      params.set('randomsurname', 'yes')
    } else if (surnameType === 'custom' && customSurname) {
      params.set('surname', customSurname)
    }
    if (usage.length > 0) {
      usage.forEach(cat => {
        if (ALL_CATEGORIES.includes(cat)) {
          params.append(`usage_${cat}`, '1')
        }
      })
    }
    const url = `${BASE_URL}?${params.toString()}`
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
    const html = await res.text()
    const $ = cheerio.load(html)
    const names = $('.random-results a').map((i, el) => $(el).text().trim()).get()
    return names
  }
  
  const pluginConfig = {
    name: "randomname",
    alias: [],
    category: "fun",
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
  
  async function handler(m, { text }) {
    if (!text) return m.reply('Format: randomname gender|Word|surname(optional)|Category(optional)\nExample: randomname ladka|3|random|eng,spa')
  
    let [genderRaw, kataRaw, surnameRaw, kategoriRaw] = text.split('|').map(v => v?.trim() || '')
    let gender = 'both'
    if (genderRaw) {
      if (['cowok', 'm', 'male'].includes(genderRaw.toLowerCase())) gender = 'm'
      else if (['cewek', 'f', 'female'].includes(genderRaw.toLowerCase())) gender = 'f'
      else gender = 'both'
    }
    let number = parseInt(kataRaw)
    if (isNaN(number) || number < 1 || number > 4) number = 2
  
    let surnameType = 'none'
    let customSurname = ''
    if (surnameRaw) {
      if (surnameRaw.toLowerCase() === 'random') surnameType = 'random'
      else if (surnameRaw !== '') {
        surnameType = 'custom'
        customSurname = surnameRaw
      }
    }
  
    let usage = []
    if (kategoriRaw) {
      usage = kategoriRaw.toLowerCase().split(',').map(k => k.trim()).filter(k => ALL_CATEGORIES.includes(k))
    }
  
    m.reply('Ho raha talash kar raha naam random, thora intezar karein ya Senpai...')
  
    try {
      let names = await generateRandomName({
        gender,
        number,
        surnameType,
        customSurname,
        usage
      })
      if (!names.length) return m.reply('Nakaam hasil kar raha hai naam random, koshish karein dobara ya Senpai.')
  
      let namaJadi = names.join(' ')
  
      let teks = `*Random Name Generator*\n`
      teks += `• Gender: ${gender === 'm' ? 'Ladka' : gender === 'f' ? 'Ladki' : 'Freely'}\n`
      teks += `• Amount Word: ${number}\n`
      teks += `• Surname: ${surnameType === 'random' ? 'Random' : (customSurname ? customSurname : 'Maujood nahi hai')}\n`
      teks += `• Category: ${usage.length ? usage.join(', ') : 'Tamam'}\n\n`
      teks += `*${namaJadi}*`
  
      m.reply(teks)
    } catch {
      m.reply('Koi error aa gaya hai waqt fetch kar raha hai naam random, koshish karein dobara baad mein ya Senpai.')
    }
  }
  
  handler.register = true
  
  /**
   * CR Ponta Sensei
   * CH https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
   * WEB https://codeteam.my.id
  **/
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

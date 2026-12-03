// cr: Abdul MD
// religi/islami — ek file: metadata + code feature (gabungan se engine3/plugins/religi/islami.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "islami",
  "command": [
    "islami",
    "niatsholat",
    "niatshalat",
    "berdoa",
    "gislam"
  ],
  "category": "islam",
  "desc": "Collection Feature Islami (Asmaul Husna, Niat Namaz, Surah, Doa, Artikel, Golden Quotes)",
  "usage": ".islami <fitur>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/islami", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/islami.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'islami',
      alias: [
          'asmaulhusna', 'niatsholat', 'niatshalat', 'surah', 'doa', 'dua kar raha hai', 
          'gislam'
      ],
      category: 'islam',
      description: 'Collection feature Islami (Asmaul Husna, Niat Namaz, Surah, Doa, Artikel, Golden Quotes)',
      usage: '.islami <feature>',
      isGroup: false,
      isBotAdmin: false,
      isAdmin: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function fetchJson(url) {
      try {
          const response = await axios.get(url)
          return response.data
      } catch (e) {
          throw e
      }
  }
  
  async function handler(m, { sock }) {
      const command = m.command.toLowerCase()
      const text = m.text || ''
  
      try {
          switch (command) {
              case 'asmaulhusna': {
                  let jir = await fetchJson('https://islamic-api-zhirrr.vercel.app/api/asmaulhusna')
                  let ye = jir.data
  
                  let tks = '☪️ *ASMAUL HUSNA*\n\n' + ye.map((item) => {
                      return `Urutan: ${item.index}\nLatin: ${item.latin}\nArab: ${item.arabic}\nTranslation ID: ${item.translation_id}\nTranslation EN: ${item.translation_en}\n`
                  }).join('\n')
                  m.reply(tks)
              }
              break
  
              case 'niatsholat': 
              case 'niatshalat': {
                  let jir = await fetchJson('https://islamic-api-zhirrr.vercel.app/api/niatshalat')
                  let niatSholat = jir
  
                  if (!text) {
                      let daftarNiat = '📋 *LIST NIAT NAMAZ*\n\n' + niatSholat.map((item) => `- ${item.name}`).join('\n')
                      daftarNiat += `\n\n📌 Type karein \`${m.prefix}niatsholat [naam Namaz]\` ke liye dekh raha hai niat\nMisaal: \`${m.prefix}niatsholat Fajr\``
                      m.reply(daftarNiat)
                  } else {
                      let hasil = niatSholat.find((item) => item.name.toLowerCase().includes(text.toLowerCase()))
  
                      if (hasil) {
                          let tks = `🕋 *${hasil.name.toUpperCase()}*\n\n` +
                              `📄 Arab: ${hasil.arabic}\n` +
                              `🔤 Latin: ${hasil.latin}\n` +
                              `🌍 Translation: ${hasil.terjemahan}`
                          m.reply(tks)
                      } else {
                           m.reply('❌ Niat Namaz jo aap talash karein nahi mila. Check karein dobara naam sholatnya!')
                      }
                  }
              }
              break
  
              case 'surah': {
                  if (!text) {
                      m.reply(`⚠️ Type karein number surahnya!\nMisaal: \`${m.prefix}surah 1\` banayein lein ayat-ayat se Al-Fatihah`)
                      return
                  }
  
                  m.reply('🕕 Ho raha loading surah...')
                  let response = await fetchJson(`https://api.siputzx.my.id/api/s/surah?no=${text}`)
                  let data = response.data
                  if (data && data.length > 0) {
                      let surahText = data.map((ayat, index) =>
                          `۝ Ayat ${ayat.no}:\n` +
                          `${ayat.arab}\n` +
                          `${ayat.latin}\n` +
                          `_${ayat.indo}_`
                      ).join('\n\n')
  
                      if (surahText.length > 60000) {
                           m.reply('❌ Surah bohot lamba hai ke liye bheja gaya via text. Meherbani kar ke talash karein ayat spesifik ya surah jo zyada chota.')
                      } else {
                          m.reply(surahText)
                      }
                  } else {
                      m.reply('❌ Nahi mila, check karein dobara number surahnya!')
                  }
              }
              break
  
              case 'doa':
              case 'berdoa': {
                  let jir = await fetchJson('https://doa-doa-api-ahmadramadhan.fly.dev/api')
                  let daftarDoa = jir
  
                  if (!text) {
                      let listDoa = '🤲 *LIST DOA*\n\n' + daftarDoa.map((item) => `- ${item.doa}`).join('\n')
                       listDoa += `\n\n📌 Type karein \`${m.prefix}doa [naam doa]\` ke liye dekh raha hai doa\nMisaal: \`${m.prefix}doa doa pehle sleep\``
                      m.reply(listDoa)
                  } else {
                      let hasil = daftarDoa.find((item) => item.doa.toLowerCase().includes(text.toLowerCase()))
  
                      if (hasil) {
                          let tks = `🤲 *${hasil.doa.toUpperCase()}*\n\n` +
                              `📄 Ayat: ${hasil.ayat}\n` +
                              `🔤 Latin: ${hasil.latin}\n` +
                              `🌍 Matlab: ${hasil.artinya}`
                          m.reply(tks)
                      } else {
                           m.reply('❌ Doa jo aap talash karein nahi mila. Check karein dobara naam doanya!')
                      }
                  }
              }
              break
  
              case 'gislam': {
                  if (!text) return m.reply(`❓ Chahte hain talash karein artikel ke bare mein kya?\nMisaal: \`${m.prefix}gislam Roza\``)
                  
                  try {
                      const response = await fetchJson(`https://artikel-islam.netlify.app/.netlify/functions/api/ms?page=1&s=${text}`)
                      if (response.success) {
                          const articles = response.data.data
                          if (!articles || articles.length === 0) return m.reply('❌ Artikel nahi mila.')
  
                          let message = `📚 *Nateeja Talash: ${text.toUpperCase()}*\nTotal: ${articles.length}\n\n`
                          articles.forEach((article, index) => {
                              message += `${index + 1}. *${article.title}*\n🔗 ${article.url}\n\n`
                          })
                          return m.reply(message)
                      } else {
                          return m.reply('❌ Nakaam fetch kar raha hai data artikel.')
                      }
                  } catch (error) {
                      return m.reply('❌ Koi error aa gaya hai waqt fetch kar raha hai data.')
                  }
              }
              break
          }
      } catch (e) {
          console.error('Religi Plugin Error:', e)
          m.reply('❌ Koi error aa gaya hai par System.')
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

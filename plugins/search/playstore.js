// cr: Abdul MD
// talash/playstore — ek file: metadata + code feature (gabungan se engine7/plugins/talash/playstore.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "playstore",
  "command": [
    "ps"
  ],
  "category": "search",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/playstore", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/playstore.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function PlayStore(search) {
      return new Promise(async (resolve, reject) => {
          try {
              const { data } = await axios.get(`https://play.google.com/store/search?q=${search}&c=apps`)
              const hasil = []
              const $ = cheerio.load(data)
              
              $('.ULeU3b > .VfPpkd-WsjYwc.VfPpkd-WsjYwc-OWXEXe-INsAgc.KC1dQ.Usd1Ac.AaN0Dd.Y8RQXd > .VfPpkd-aGsRMb > .VfPpkd-EScbFb-JIbuQc.TAQqTe > a').each((i, u) => {
                  const linkk = $(u).attr('href')
                  const nama = $(u).find('.j2FCNc > .cXFu1 > .ubGTjb > .DdYX5').text()
                  const developer = $(u).find('.j2FCNc > .cXFu1 > .ubGTjb > .wMUdtb').text()
                  const rate = $(u).find('.j2FCNc > .cXFu1 > .ubGTjb > div').attr('aria-label')
                  const rate2 = $(u).find('.j2FCNc > .cXFu1 > .ubGTjb > div > span.w2kbF').text()
                  const link = `https://play.google.com${linkk}`
  
                  hasil.push({
                      link: link,
                      nama: nama || 'No name',
                      developer: developer || 'No Developer',
                      img: 'https://files.catbox.moe/dklg5y.jpg', 
                      rate: rate || 'No Rate',
                      rate2: rate2 || 'No Rate',
                      link_dev: `https://play.google.com/store/apps/developer?id=${developer.split(" ").join('+')}`
                  })
              })
              
              if (hasil.length === 0) return resolve({ mess: 'Maujood nahi hai Result jo found' })
              
              resolve(hasil.slice(0, Math.max(3, Math.min(5, hasil.length)))) 
          } catch (err) {
              console.error(err)
              reject(err)
          }
      })
  }
  
  const pluginConfig = {
    name: "playstore",
    alias: ["ps"],
    category: "search",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const handler = async (m, { conn, text }) => {
      const search = text.trim()
      if (!search) return m.reply('Daalein query talash!')
      
      try {
          const results = await PlayStore(search)
          if (results.mess) return m.reply(results.mess)
          
          let txt = `*🔎 Nateeja Talash Play Store ke liye "${search}"*\n\n`
          for (let app of results) {
              txt += `▢ *Naam:* ${app.nama}\n`
              txt += `▢ *Developer:* ${app.developer}\n`
              txt += `▢ *Rating:* ${app.rate2} (${app.rate})\n`
              txt += `▢ *Link:* ${app.link}\n`
              txt += `▢ *Developer Link:* ${app.link_dev}\n\n`
          }
          
          await conn.sendMessage(m.chat, { 
              text: txt,
              contextInfo: {
                  externalAdReplyOffOffOff: {
                      title: results[0].nama,
                      body: `Play Store Talash Nateeja - ${search}`,
                      thumbnailUrl: 'https://files.catbox.moe/dklg5y.jpg',
                      sourceUrl: results[0].link,
                      mediaType: 1,
                      renderLargerThumbnail: true
                  }
              }
          })
      } catch (e) {
          m.reply('Koi error aa gaya hai waqt kar raha hai talash')
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

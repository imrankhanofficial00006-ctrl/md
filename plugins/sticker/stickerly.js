// cr: Abdul MD
// sticker/stickerly — ek file: metadata + code feature (gabungan se engine2/plugins/sticker/stickerly.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stly"
  ],
  "category": "sticker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stly (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/stickerly", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stickerly.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const baseURL = 'https://api.sticker.ly/v4'
  if (!global.stickerlySession) global.stickerlySession = {}
  
  let handler = async (m, { conn, args, usedPrefix, command }) => {
    if (!args.length) {
      return m.reply(
        `Contoh:\n` +
        `${usedPrefix + command} blue archive`
      )
    }
  
    const query = args.join(' ')
    try {
      const { data } = await axios.post(
        `${baseURL}/stickerPack/smartSearch`,
        {
          keyword: query,
          enabledKeywordSearch: true,
          filter: {
            extendSearchResult: false,
            sortBy: 'RECOMMENDED',
            languages: ['ALL'],
            minStickerCount: 5,
            searchBy: 'ALL',
            stickerType: 'ALL',
          },
        },
        {
          headers: {
            'user-agent': 'androidapp.stickerly/3.17.0',
            'content-type': 'application/json',
          },
        }
      )
  
      const packs = data?.result?.stickerPacks || []
      if (!packs.length) return m.reply('Nahi maujood hai pack mila.')
  
      global.stickerlySession[m.sender] = packs.slice(0, 10)
  
      let teks = `*StickerLy Talash: ${query}*\n\n`
      packs.slice(0, 10).forEach((p, i) => {
        teks += `${i + 1}. ${p.name}\n`
        teks += `Stiker: ${p.resourceFiles.length}\n\n`
      })
      teks += `Type karein number 1-10 ke liye chunein`
  
      m.reply(teks)
  
    } catch (e) {
      console.log(e)
      m.reply('Nakaam talash kar raha pack.')
    }
  }
  
  handler.before = async function (m, { conn }) {
    if (!/^(10|[1-9])$/.test(m.text)) return
  
    const session = global.stickerlySession?.[m.sender]
    if (!session) return
  
    const pack = session[Number(m.text) - 1]
    if (!pack) return m.reply('Number ghalat hai.')
  
    delete global.stickerlySession[m.sender]
  
    m.reply(`Bhej raha *${pack.name}*...`)
  
    try {
      let match = pack.shareUrl.match(/\/s\/([^\/\?#]+)/)
      if (!match) return m.reply('URL error.')
  
      let { data } = await axios.get(
        `${baseURL}/stickerPack/${match[1]}?needRelation=true`,
        {
          headers: {
            'user-agent': 'androidapp.stickerly/3.17.0',
            'content-type': 'application/json',
          },
        }
      )
  
      let stickers = data.result.stickers || []
      let prefix = data.result.resourceUrlPrefix
  
      if (!stickers.length) return m.reply('Kosong.')
  
      let limit = stickers.slice(0, 30)
  
      let stickerList = limit.map(s => ({
        data: { url: prefix + s.fileName }
      }))
  
      await conn.sendMessage(m.chat, {
        cover: { url: prefix + limit[0].fileName },
        stickers: stickerList,
        name: pack.name,
        publisher: 'Abdul MD',
        description: 'Abdul MD ᴍᴅ ʙy Abdul MD'
      }, { quoted: m })
  
    } catch (e) {
      console.log(e)
      m.reply('Nakaam lein.')
    }
  }
  
  handler.help = ['stickerly']
  handler.tags = ['sticker']
  handler.command = /^(stly|stickerly)$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})

// cr: Abdul MD
// talash/tiktokfoto — ek file: metadata + code feature (gabungan se engine3/plugins/talash/tiktokfoto.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tiktokfoto",
  "command": [
    "tiktokfoto",
    "ttfoto",
    "ttphotosearch",
    "searchtiktokfoto"
  ],
  "category": "search",
  "desc": "search karein Photo TikTok aur bhejein album Image",
  "usage": ".tiktokfoto <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/tiktokfoto", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tiktokfoto.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const crypto = __hmDef(require("crypto"));
  const { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser } = require("../../lib/ext/src/lib/baileys.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'tiktokfoto',
      alias: ['ttfoto', 'ttphotosearch', 'searchtiktokfoto'],
      category: 'search',
      description: 'Talash karein Photo TikTok aur bhejein album tasveer',
      usage: '.tiktokfoto <query>',
      example: '.tiktokfoto cosplay',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  const CUKI_APIKEY = config.APIkey?.cuki || 'cuki-x'
  
  function formatNumber(n) {
      const value = Number(n) || 0
      if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M'
      if (value >= 1000) return (value / 1000).toFixed(1) + 'K'
      return value.toString()
  }
  
  function trimText(text, max = 180) {
      const value = (text || '').replace(/\s+/g, ' ').trim()
      if (!value) return '-'
      if (value.length <= max) return value
      return value.slice(0, max) + '...'
  }
  
  async function fetchTiktokFoto(query) {
      const { data } = await axios.get(`https://api.cuki.biz.id/api/search/tiktokfoto?apikey=${encodeURIComponent(CUKI_APIKEY)}&query=${encodeURIComponent(query)}`, {
          timeout: 30000,
          headers: {
              'x-api-key': CUKI_APIKEY,
              'user-agent': 'Mozilla/5.0'
          }
      })
  
      if (!data?.success || !data?.data?.results?.length) {
          throw new Error(data?.message || 'Photo TikTok nahi mila')
      }
  
      return data.data
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
  
      if (!query) {
          return m.reply(`📸 *TIKTOK PHOTO Talash*\n\n> Misaal:\n\`${m.prefix}tiktokfoto cosplay\``)
      }
  
      m.react('🔍')
  
      try {
          const result = await fetchTiktokFoto(query)
          const post = result.results[0]
          const images = Array.isArray(post?.images) ? post.images.slice(0, 10) : []
  
          if (!post || images.length === 0) {
              m.react('❌')
              return m.reply(`❌ Nahi mila Photo TikTok ke liye: ${query}`)
          }
  
          let caption = '📸 *TIKTOK PHOTO SEARCH*\n\n'
          caption += `🔎 *Query:* ${result.query || query}\n`
          caption += `📌 *Unwan:* ${trimText(post.title || post.description)}\n`
          caption += `👤 *Author:* ${post.author?.nickname || '-'}\n`
          caption += `🌍 *Region:* ${post.region || '-'}\n`
          caption += `🖼️ *Photo:* ${post.image_count || images.length}\n`
          caption += `❤️ *Like:* ${formatNumber(post.stats?.like)}\n`
          caption += `💬 *Comment:* ${formatNumber(post.stats?.comment)}\n`
          caption += `🔁 *Share:* ${formatNumber(post.stats?.share)}\n`
          caption += `🆔 *ID:* ${post.id || '-'}\n\n`
          caption += `📝 ${trimText(post.description || post.title, 220)}`
  
          await m.reply(caption)
  
          const mediaList = []
          for (const url of images) {
              try {
                  const imageRes = await axios.get(url, {
                      responseType: 'arraybuffer',
                      timeout: 20000,
                      headers: {
                          'user-agent': 'Mozilla/5.0'
                      }
                  })
                  const buffer = Buffer.from(imageRes.data)
                  if (buffer.length > 1000) {
                      mediaList.push({ image: buffer })
                  }
              } catch {}
          }
  
          if (mediaList.length === 0) {
              m.react('❌')
              return m.reply('❌ Nakaam loading Photo TikTok')
          }
  
          try {
              const opener = generateWAMessageFromContent(
                  m.chat,
                  {
                      messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                      albumMessage: {
                          expectedImageCount: mediaList.length,
                          expectedVideoCount: 0
                      }
                  },
                  {
                      userJid: jidNormalizedUser(sock.user.id),
                      quoted: m,
                      upload: sock.waUploadToServer
                  }
              )
  
              await sock.relayMessage(opener.key.remoteJid, opener.message, {
                  messageId: opener.key.id
              })
  
              for (const content of mediaList) {
                  const msg = await generateWAMessage(opener.key.remoteJid, content, {
                      upload: sock.waUploadToServer
                  })
  
                  msg.message.messageContextInfo = {
                      messageSecret: crypto.randomBytes(32),
                      messageAssociation: {
                          associationType: 1,
                          parentMessageKey: opener.key
                      }
                  }
  
                  await sock.relayMessage(msg.key.remoteJid, msg.message, {
                      messageId: msg.key.id
                  })
              }
          } catch {
              for (const content of mediaList) {
                  await sock.sendMessage(m.chat, content, { quoted: m })
              }
          }
  
          m.react('✅')
      } catch (error) {
          console.log(error)
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

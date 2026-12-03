// cr: Abdul MD
// tools/bitly — ek file: metadata + code feature (gabungan se engine7/plugins/tools/bitly.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "bitly",
  "command": ["bitly", "shortlink"],
  "category": "tools",
  "desc": "Shorten URL ke sath Bitly",
  "usage": ".bitly <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/bitly", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bitly.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  const pluginConfig = {
      name: 'bitly',
      alias: ['shortlink', 'shorturl'],
      category: 'tools',
      description: 'Shorten URL ke sath Bitly',
      usage: '.bitly <url>',
      example: '.bitly https://google.com',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const url = m.args[0]
      
      if (!url) {
          return m.reply(`🔗 *ʙɪᴛʟʏ sʜᴏʀᴛʟɪɴᴋ*\n\n> URL daalein\n\n\`Misaal: ${m.prefix}bitly https://google.com\``)
      }
      
      if (!url.match(/^https?:\/\//i)) {
          return m.reply(`❌ URL ghalat hai! Zaroori hai started ke sath http:// ya https://`)
      }
      
      m.react('🔗')
      
      try {
          const res = await axios.get(`https://api.nekolabs.web.id/tools/shortlink/bitly?url=${encodeURIComponent(url)}`, {
              timeout: 30000
          })
          
          if (!res.data?.success || !res.data?.result) {
              m.react('❌')
              return m.reply(`❌ Nakaam memperpendek URL`)
          }
          
          const shortUrl = res.data.result
          
          m.react('✅')
          
          await sock.sendMessage(m.chat, {
              text: `🔗 *ʙɪᴛʟʏ sʜᴏʀᴛʟɪɴᴋ*\n\n> *Original:* ${url.substring(0, 50)}${url.length > 50 ? '...' : ''}\n> *Short:* ${shortUrl}`,
              contextInfo: {
                  externalAdReply: {
                      title: 'Bitly Shortlink',
                      body: shortUrl,
                      sourceUrl: shortUrl,
                      mediaType: 1
                  }
              }
          }, { quoted: m })
          
          await sock.sendMessage(m.chat, {
              text: shortUrl,
              interactiveMessage: {
                  body: { text: `🔗 *ʙɪᴛʟʏ sʜᴏʀᴛʟɪɴᴋ*\n\n${shortUrl}` },
                  nativeFlowMessage: {
                      buttons: [
                          {
                              name: 'cta_copy',
                              buttonParamsJson: JSON.stringify({
                                  display_text: '📋 Copy Link',
                                  copy_code: shortUrl
                              })
                          }
                      ]
                  }
              }
          })
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

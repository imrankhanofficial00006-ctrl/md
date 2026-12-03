// cr: Abdul MD
// premium/ytsummarize — ek file: metadata + code feature (gabungan se engine7/plugins/premium/ytsummarize.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ytsummarize",
  "command": [
    "ytsummarize",
    "ytsummary",
    "summarizeyt",
    "ringkasyt"
  ],
  "category": "premium",
  "desc": "Summary video YouTube ke sath AI",
  "usage": ".ytsummarize <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "cooldown": 60,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/ytsummarize", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ytsummarize.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const pluginConfig = {
      name: 'ytsummarize',
      alias: ['ytsummary', 'summarizeyt', 'ringkasyt'],
      category: "premium",
      description: 'Summary video YouTube ke sath AI',
      usage: '.ytsummarize <url>',
      example: '.ytsummarize https://youtu.be/xxxxx',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 3,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const url = m.args[0]
      
      if (!url) {
          return m.reply(`📺 *ʏᴛ sᴜᴍᴍᴀʀɪᴢᴇ*\n\n> URL daalein YouTube\n\n\`Misaal: ${m.prefix}ytsummarize https://youtu.be/xxxxx\``)
      }
      
      if (!url.match(/youtu\.?be/i)) {
          return m.reply(`❌ URL YouTube ghalat hai!`)
      }
      
      m.react('⏳')
      await m.reply(`📺 Meringkas video...\n> _Proses ye requires waqt ±25 detik_`)
      
      try {
          const res = await axios.get(`https://api.nekolabs.web.id/tools/yt-summarizer/v2?url=${encodeURIComponent(url)}&language=id`, {
              timeout: 180000
          })
          
          if (!res.data?.success || !res.data?.result?.content) {
              m.react('❌')
              return m.reply(`❌ Nakaam meringkas video`)
          }
          
          const data = res.data.result
          const content = data.content
          const duration = Math.floor(data.video_duration / 60)
          const thumbnail = data.video_thumbnail_url
          
          m.react('✅')
          
          let caption = `📺 *ʏᴛ sᴜᴍᴍᴀʀɪᴢᴇ*\n\n`
          caption += `> ⏱️ Duration: ${duration} minute\n`
          caption += `> 🆔 Video ID: ${data.video_id}\n\n`
          caption += `${content.substring(0, 3500)}${content.length > 3500 ? '\n\n...(terpotong)' : ''}`
          
          if (thumbnail) {
              await sock.sendMessage(m.chat, {
                  image: { url: thumbnail },
                  caption: caption
              }, { quoted: m })
          } else {
              await m.reply(caption)
          }
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

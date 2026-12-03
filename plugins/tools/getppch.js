// cr: Abdul MD
// tools/getppch — ek file: metadata + code feature (gabungan se engine1/plugins/tools/getppch.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "getppchannel",
  "command": [
    "getppchannel",
    "ppch",
    "ppchannel"
  ],
  "category": "tools",
  "desc": "Get Photo Profile channel/Channel WhatsApp",
  "usage": ".getppch <link/jid channel>",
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
module.exports = __hm.plugin("tools/getppch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getppch.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: ['getppch'],
      alias: ['getppchannel', 'ppch', 'ppchannel'],
      category: 'tools',
      description: 'Get Photo Profile channel/Channel WhatsApp',
      usage: '.getppch <link/jid channel>',
      example: '.getppch https://whatsapp.com/channel/xxx',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const input = m.body?.trim()
  
      if (!input) {
          return m.reply(
              `『 🌸 *ɢᴇᴛ ᴘᴘ ᴄʜᴀɴɴᴇʟ* 🌸 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `✨ *Istemal ka tareeqa:*\n` +
              `\`${m.prefix}getppch <link/jid>\`\n\n` +
              `💫 *Misaal:*\n` +
              `\`${m.prefix}getppch https://whatsapp.com/channel/xxx\`\n` +
              `\`${m.prefix}getppch 120363xxx@newsletter\`\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `> 💖 Ai Ready ambilkan PP channel banayein aap~ 🌸`
          )
      }
  
      let jid = null
      let wasFollowing = false
  
      // Check karein kya input hai link channel
      const linkMatch = input.match(/whatsapp\.com\/channel\/([a-zA-Z0-9_-]+)/)
      if (linkMatch) {
          const inviteCode = linkMatch[1]
          try {
              const info = await sock.newsletterMetadata('invite', inviteCode)
              jid = info?.id || null
          } catch (e) {
              // fallback ke JID parse
          }
      }
  
      // Check karein kya input hai JID seedha
      if (!jid) {
          const jidMatch = input.match(/(\d+@newsletter)/)
          if (jidMatch) jid = jidMatch[1]
      }
  
      if (!jid) {
          return m.reply(
              `『 💔 *Input Nahi Valid~* 』\n\n` +
              `> Istemal karein link channel ya JID jo valid ya~ ✨\n` +
              `> Example link: \`https://whatsapp.com/channel/xxx\`\n` +
              `> Example JID: \`120363xxx@newsletter\`\n\n` +
              `> Ai pyaara aap~ lekin inputnya zaroori hai sahi pehle~ 🌸`
          )
      }
  
      m.react('⭐')
  
      try {
          // Check karein kya ho chuka follow se list
          const followedList = await sock.newsletterFetchAllSubscribe()
          wasFollowing = followedList?.some(c => c.id === jid) || false
  
          // Agar abhi nahi follow, follow pehle
          if (!wasFollowing) await sock.newsletterFollow(jid)
  
          const meta = await sock.newsletterMetadata('jid', jid)
  
          // Unfollow dobara agar pehle wala abhi nahi follow
          if (!wasFollowing) await sock.newsletterUnfollow(jid).catch(() => {})
  
          if (!meta?.picture) throw new Error('PP channel nahi mila~')
  
          const caption =
              `『 🌟 *Abdul MD ᴀɪ* — ɢᴇᴛ ᴘᴘ ᴄʜᴀɴɴᴇʟ 🌟 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `📋 *ɪɴꜰᴏ ᴄʜᴀɴɴᴇʟ*\n` +
              `┌─────────────────\n` +
              `│ 📛 *Naam:* ${meta.name || '-'}\n` +
              `│ 🆔 *JID:* ${meta.id || jid}\n` +
              `│ 👥 *Subscriber:* ${meta.subscribers?.toLocaleString('id-ID') || '-'}\n` +
              `│ ✅ *Verifikasi:* ${meta.verification === 'VERIFIED' ? '✅ Verified' : '❌ Abhi nahi'}\n` +
              `│ 📊 *Status:* ${meta.state || '-'}\n` +
              `└─────────────────\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `🌸 *Abdul MD* ✨\n` +
              `> 「 *推しの子* 」\n` +
              `> Ye PP channel-nya~ 💖⭐`
  
          await sock.sendMessage(
              m.chat,
              { image: { url: meta.picture }, caption },
              { quoted: m }
          )
  
          m.react('✅')
  
      } catch (err) {
          console.error('[GetPPCH] Error:', err)
          m.react('❌')
          m.reply(
              `『 💥 *E R R O R* 』\n\n` +
              `> ${err?.message || err?.toString() || 'Unknown error'}\n\n` +
              `> 💔 Sorry ya~ Ai nakaam baar ye...\n` +
              `> Baad mein dobara koshish karein ya~ 🌸`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})

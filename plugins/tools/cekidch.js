// cr: Abdul MD
// tools/cekidch — ek file: metadata + code feature (gabungan se engine3/plugins/tools/cekidch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "cekidch",
  "command": [
    "channelid",
    "channelinfo"
  ],
  "category": "tools",
  "desc": "check karein ID aur info Complete channel se link",
  "usage": ".cekidch <link channel>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/cekidch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekidch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'cekidch',
      alias: ['idch', 'channelid', 'infoch', 'channelinfo'],
      category: 'tools',
      description: 'Check karein ID aur info Complete channel se link',
      usage: '.cekidch <link channel>',
      example: '.cekidch https://whatsapp.com/channel/xxxxx',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function formatDate(timestamp) {
      if (!timestamp) return '—'
      const d = new Date(typeof timestamp === 'number' && timestamp < 1e12 ? timestamp * 1000 : timestamp)
      const pad = n => String(n).padStart(2, '0')
      return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  
  function formatSubs(count) {
      if (!count || count === 0) return '0'
      if (count >= 1_000_000) return (count / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M'
      if (count >= 1_000) return (count / 1_000).toFixed(1).replace(/\.0$/, '') + 'K'
      return String(count)
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
  
      if (!text) {
          return m.reply(
              `ℹ️ *Maloomat USAGE*\n\n` +
              `Meherbani kar ke daalein link channel WhatsApp jo chahte hain Aap check karein informasinya taur par detail.\n\n` +
              `*USAGE EXAMPLE:*\n` +
              `• \`${m.prefix}cekidch https://whatsapp.com/channel/xxxxx\``
          )
      }
  
      if (!text.includes('https://whatsapp.com/channel/')) {
          return m.reply(`❌ *LINK Nahi VALID*\n\nMake sure karein link jo Aap daalein hai link channel WhatsApp jo sah aur sahi.`)
      }
  
      m.react('🕕')
  
      try {
          const raw = await sock.cekIDSaluran(text)
          // sock.cekIDSaluran hamesha balikin string JSON (dekhein lib/adapter/sockfill.js), mandatory mein-parse pehle.
          const metadata = typeof raw === 'string' ? JSON.parse(raw) : raw

          if (!metadata?.id) {
              m.react('❌')
              return m.reply(`❌ *CHANNEL Nahi Mila*\n\nSorry, System nahi sakta hai find kiya maloomat se channel wo. Shayad link ho chuka Expired ya channel ho chuka delete kiya gaya.`)
          }
  
          const chName = metadata.name || 'Unknown'
          const chId = metadata.id
          const chSubs = metadata.subscribers ?? metadata.subscribers_count ?? 0
          const chDesc = metadata.description || '—'
          const chVerified = metadata.verification === 'VERIFIED' ? '✓ Verified' : 'Unverified'
          const chCreated = formatDate(metadata.creation_time)
          const chPicUrl = metadata.preview === "https://mmg.whatsapp.net" ? "https://files.catbox.moe/lp9tpd.jpg" : metadata.preview
  
          const descPreview = chDesc.length > 120 ? chDesc.slice(0, 120) + '...' : chDesc
  
          const infoText =
              `Neeche diye gaye hai detail maloomat Complete ke bare mein channel jo Aap talash karein:\n\n` +
              `*DETAILS CHANNEL:*\n` +
              `• Naam: *${chName}*\n` +
              `• ID Channel: \`${chId}\`\n` +
              `• Subscriber: *${formatSubs(chSubs)}*\n` +
              `• Status: *${chVerified}*\n` +
              `• Banaya gaya Par: *${chCreated}*\n\n` +
              `*DESKRIPSI:*\n` +
              `${descPreview}`
  
          const buttons = [
              {
                  name: 'cta_copy',
                  buttonParamsJson: JSON.stringify({
                      display_text: '📋 Lein ID Channel ',
                      copy_code: chId
                  })
              },
              {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                      display_text: '🔗 Open karein Channel ',
                      url: text
                  })
              }
          ]
  
          await sock.sendButton(m.chat, chPicUrl, infoText, m, {
              buttons: buttons,
              footer: `© ${config.bot?.name || 'Abdul MD'}`,
          })
  
          m.react('✅')
  
      } catch (error) {
          console.error('[CekIdCh] Error:', error.message)
          m.react('❌')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

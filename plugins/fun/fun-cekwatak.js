// cr: Abdul MD
// fun/fun-cekwatak — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-cekwatak.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "watakcheck"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature watakcheck (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-cekwatak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-cekwatak.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas-fun.js");
  
  const getCleanTag = (jid) => {
    if (!jid) return ''
    return String(jid).split('@')[0].split(':')[0]
  }
  
  const WATAK_LIST = [
    { tipe: 'Sanguinis (Periang & Ceria) ✨', desc: 'Pasand bersosialisasi, ceria, & hamesha toh pusat Attention.' },
    { tipe: 'Koleris (Pemimpin & Tegas) 👑', desc: 'Berjiwa pemimpin, mandiri, ambisius, & brave fetch kar raha hai risk.' },
    { tipe: 'Melankolis (Perasa & Detail) 🎨', desc: 'Pemikir mendalam, perfeksionis, bohat loyal, & perasa smooth.' },
    { tipe: 'Plegmatis (Damai & Chill) 🌿', desc: 'Penyabar, nahi pasand conflict, Listener jo accha, & sukoon.' }
  ]
  
  const getTarget = async (m, text, client) => {
    let targetJid = null
    let targetName = ''
  
    if (m.mentionedJid && m.mentionedJid.length > 0) {
      targetJid = m.mentionedJid[0]
    } else if (m.quoted && m.quoted.sender) {
      targetJid = m.quoted.sender
    } else if (text && text.trim().length > 0) {
      const cleanNum = text.replace(/[^0-9]/g, '')
      if (cleanNum.length >= 7 && cleanNum.length <= 15) {
        targetJid = cleanNum + '@s.whatsapp.net'
      } else {
        targetName = text.trim()
      }
    } else {
      targetJid = m.sender
    }
  
    let cardName = targetName
    let captionTag = targetName
  
    if (targetJid) {
      const cleanTag = getCleanTag(targetJid)
      captionTag = `@${cleanTag}`
  
      if (!cardName) {
        let foundName = null
        try {
          foundName = client.getName ? await client.getName(targetJid) : null
        } catch {}
        if (!foundName && global.db?.data?.users?.[targetJid]?.name) {
          foundName = global.db.data.users[targetJid].name
        }
        if (foundName && foundName !== 'User' && !/^\d+$/.test(foundName)) {
          cardName = foundName
        } else if (targetJid === m.sender && m.pushName) {
          cardName = m.pushName
        } else {
          cardName = `@${cleanTag}`
        }
      }
    }
  
    return { targetJid, targetName: cardName, captionTag: captionTag || cardName }
  }
  
  let handler = async (m, { conn, sock, text }) => {
    const client = conn || sock
    const { targetJid, targetName, captionTag } = await getTarget(m, text, client)
  
    const watak = WATAK_LIST[Math.floor(Math.random() * WATAK_LIST.length)]
    const empati = Math.floor(Math.random() * 50) + 50
  
    let ppUrl = null
    if (targetJid && client?.profilePictureUrl) {
      try { ppUrl = await client.profilePictureUrl(targetJid, 'image').catch(() => null) } catch (_) {}
    }
  
    const cardBuffer = await generateFunCard({
      title: '🧠 ANALISIS CHARACTER ASLI',
      badgeText: `💖 ${empati}% EMPATI`,
      titleBg: '#0284c7',
      badgeBg: '#ffea00',
      name: targetName,
      rate: empati,
      categoryLabel: 'Type Kepribadian',
      categoryValue: watak.tipe,
      descLabel: 'Karakteristik Main',
      descValue: watak.desc,
      footerText: 'Kenali khud & hargai Character kepribadian sesamamu!',
      barColor: '#38bdf8',
      ppUrl
    }).catch(() => null)
  
    const caption = `🧠 *ANALISIS TRAIT & CHARACTER ASLI* 🧠\n\n• 👤 *Subjek:* ${captionTag}\n• 🎭 *Type Kepribadian:* ${watak.tipe}\n• 💖 *Level Empati:* *${empati}%*\n\n📝 *Karakteristik:* _"${watak.desc}"_`
  
    await client?.sendMessage(m.chat, { react: { text: '🧠', key: m.key } }).catch(() => null)
  
    const mentions = targetJid ? [targetJid] : []
    if (cardBuffer) {
      return client.sendMessage(m.chat, {
        image: cardBuffer,
        caption,
        mentions
      }, { quoted: m })
    } else {
      return client.sendMessage(m.chat, {
        text: caption,
        mentions
      }, { quoted: m })
    }
  }
  
  handler.help = ['cekwatak']
  handler.tags = ['fun']
  handler.command = /^(cekwatak|watakcheck)$/i
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})

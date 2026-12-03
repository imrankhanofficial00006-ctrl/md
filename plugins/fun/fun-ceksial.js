// cr: Abdul MD
// fun/fun-ceksial — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-ceksial.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sialcheck"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sialcheck (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-ceksial", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-ceksial.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas-fun.js");
  
  const getCleanTag = (jid) => {
    if (!jid) return ''
    return String(jid).split('@')[0].split(':')[0]
  }
  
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
  
  const getPercentage = () => Math.floor(Math.random() * 101)
  
  const getAnalysis = (pct) => {
    let comment = '', categoryVal = ''
    if (pct > 85) { comment = 'Sial abadi! Buy karein Ice Cream sirf fall ke Floor!'; categoryVal = 'Apes Abadi 😭' }
    else if (pct > 60) { comment = 'Aksar kena sial chota jaise kejatuhan cicak.'; categoryVal = 'Aksar Apes 🫣' }
    else if (pct > 30) { comment = 'Kabhi kabhi sial kabhi kabhi Profit, Alive imbang.'; categoryVal = 'Standard Imbang ☯️' }
    else { comment = 'Luck 100%! Hoki tiada tanding!'; categoryVal = 'Maha Hoki 🍀' }
    return { comment, categoryVal }
  }
  
  let handler = async (m, { conn, sock, text }) => {
    const client = conn || sock
    const { targetJid, targetName, captionTag } = await getTarget(m, text, client)
    const percentage = getPercentage()
    const { comment, categoryVal } = getAnalysis(percentage)
  
    let ppUrl = null
    if (targetJid && client?.profilePictureUrl) {
      try { ppUrl = await client.profilePictureUrl(targetJid, 'image').catch(() => null) } catch (_) {}
    }
  
    const cardBuffer = await generateFunCard({
      title: '💀 Check karein LEVEL KESIALAN',
      badgeText: `⛈️ ${percentage}% SIAL`,
      titleBg: '#475569',
      badgeBg: '#ffea00',
      name: targetName,
      rate: percentage,
      categoryLabel: 'Level Kesialan',
      categoryValue: categoryVal,
      descLabel: 'Note Analisis',
      descValue: comment,
      footerText: 'Bohot-bohot beramal taake dijauhkan se marabahaya!',
      barColor: '#64748b',
      ppUrl
    }).catch(() => null)
  
    const caption = `🎯 *Nateeja CHECK* 🎯\n\n• 👤 *Target:* ${captionTag}\n• 📊 *Percentage:* *${percentage}%*\n• 🏷️ *Status:* ${categoryVal}\n• 💬 *Note:* _"${comment}"_`
  
    await client?.sendMessage(m.chat, { react: { text: '💀', key: m.key } }).catch(() => null)
  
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
  
  handler.help = ['ceksial']
  handler.tags = ['fun']
  handler.command = /^(ceksial|sialcheck)$/i
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})

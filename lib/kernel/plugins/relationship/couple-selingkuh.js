// cr: Abdul MD
import { adapt, getCouple, rpgUser, partnerJid, endCouple, say, tag, fmt, rand, formatRemaining, MS } from '../../lib/engine/plugins.js'
import { jidNumber } from '../../lib/core/system.js'

const COOLDOWN = MS.HOUR
const PENALTY_PCT = 0.2
const PENALTY_MIN = 500

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const c = getCouple(m)
  if (!c) return m.reply('💔 Aap na jomblo, chahte hain selingkuh sama kaun? 😅')

  const target = m.mentionedJid?.[0] || m.quoted?.sender
  if (!target) return m.reply(`Misaal: ${usedPrefix + command} @gebetan`)

  const tNum = jidNumber(target)
  if (tNum === c.meNum || tNum === jidNumber(m.sender)) return m.reply('Selingkuh sama diri khud? 🤨')
  if (tNum === c.pNum || tNum === jidNumber(c.partner)) return m.reply('Wo na pasanganmu khud 😭')
  if (tNum === jidNumber(conn.user?.id)) return m.reply('Bot nahi sakta hai banaya gaya selingkuhan!')

  const { rec } = c
  rec.cd.selingkuh ||= {}
  const now = Date.now()
  const last = rec.cd.selingkuh[c.meNum] || 0
  if (now - last < COOLDOWN)
    return m.reply(`🤫 Sukoon pehle, baad mein ketahuan.\nTry karein dobara mein ${formatRemaining(COOLDOWN - (now - last))}`)
  rec.cd.selingkuh[c.meNum] = now

  // chance ketahuan: 40% + 10% har baar pehle wala lolos (Max 85%); Married zyada peka
  const prior = rec.cheat[c.meNum] || 0
  const chance = Math.min(0.85, 0.4 + prior * 0.1 + (rec.status === 'menikah' ? 0.1 : 0))
  const caught = Math.random() < chance

  if (!caught) {
    rec.cheat[c.meNum] = prior + 1
    const reward = rand(500, 2500)
    rpgUser(m.sender).money += reward
    return say(conn, m,
`😏 *SAFE TERKENDALI*

${tag(m.sender)} chupke se Road sama ${tag(target)}
Pasanganmu nahi pata hai... ke liye waqt ye.

💰 Paise band karein Mouth +${fmt(reward)}
⚠️ Chance ketahuan agla / Next ${Math.round(Math.min(0.85, chance + 0.1) * 100)}%`,
      [m.sender, target])
  }

  // ketahuan: Fine ke Partner + putus (tabungan dibagi dua)
  const me = rpgUser(m.sender)
  const penalty = Math.min(me.money, Math.max(PENALTY_MIN, Math.floor(me.money * PENALTY_PCT)))
  const pJid = await partnerJid(conn, c)
  me.money -= penalty
  rpgUser(pJid).money += penalty

  const partner = c.partner
  const res = endCouple(c.fun, c.meNum)
  global.kdb.fun = c.fun

  say(conn, m,
`🚨 *KETAHUAN SELINGKUH!* 🚨

${tag(m.sender)} kepergok Road sama ${tag(target)}
💔 ${tag(partner)} memutuskan connection!

💸 Fine ${fmt(penalty)} 💰 given ke ${tag(partner)}${res?.refund ? `\n🐷 Tabungan saath ${fmt(res.refund)} 💰 dibagi dua` : ''}`,
    [m.sender, target, partner])
}

handler.help = ['couple-selingkuh']
handler.tags = ['relationship']
handler.command = ['couple-selingkuh']
handler.group = true

export default adapt(handler, { category: 'relationship' })

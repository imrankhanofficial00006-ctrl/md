// cr: Abdul MD
import { adapt, getCouple, rpgUser, partnerJid, say, tag, fmt, formatRemaining, LEVELS, LAMAR_RULES, PENDING_TTL } from '../../lib/engine/plugins.js'

const NEXT = { pacaran: 'tunangan', tunangan: 'Married' }

let handler = async (m, { conn, usedPrefix, command }) => {
  const c = getCouple(m)
  if (!c) return m.reply('💔 Aap abhi nahi ke paas hai Partner.')
  const { rec } = c
  const cmd = String(command).toLowerCase()
  const mentions = [m.sender, c.partner]

  // ── ajukan ──
  if (cmd === 'lamar') {
    const target = NEXT[rec.status]
    if (!target) return m.reply('👑 Aap sab ho chuka Married, level Max!')
    const rule = LAMAR_RULES[target]

    if (rec.love < rule.love)
      return m.reply(`❌ Love Point abhi nahi sirf ke liye ${LEVELS[target].label.toLowerCase()}.\nButuh ${fmt(rule.love)} LP, abhi ${fmt(rec.love)} LP.\nAdd karein ke zariye ${usedPrefix}dateclaim ya ${usedPrefix}dein`)

    const user = rpgUser(m.sender)
    if (user.money < rule.cost)
      return m.reply(`❌ Fee ${LEVELS[target].label.toLowerCase()} ${fmt(rule.cost)} 💰, uangmu ${fmt(user.money)} 💰`)

    rec.lamar = { by: c.meNum, target, at: Date.now() }
    return say(conn, m,
`${LEVELS[target].icon} *LAMARAN ${LEVELS[target].label.toUpperCase()}*

${tag(m.sender)} melamar ${tag(c.partner)}!
Fee ${fmt(rule.cost)} 💰 ditanggung pengaju waqt received.

${usedPrefix}terimalamar  /  ${usedPrefix}tolaklamar
⏱️ Valid hai 1 ghanta`, mentions)
  }

  // ── accept / reject karein ──
  const req = rec.lamar
  if (!req || Date.now() - req.at > PENDING_TTL) {
    rec.lamar = null
    return m.reply('Nahi maujood hai lamaran jo waiting jawabanmu.')
  }
  if (req.by === c.meNum)
    return m.reply(`❌ Lamaran zaroori hai answered pasanganmu.\nRemaining waqt: ${formatRemaining(PENDING_TTL - (Date.now() - req.at))}`)

  if (cmd === 'tolaklamar') {
    rec.lamar = null
    return say(conn, m, `💔 ${tag(m.sender)} rejected lamaran. Sabar ya, koshish karein dobara baad mein.`, mentions)
  }

  // terimalamar
  const target = req.target
  const rule = LAMAR_RULES[target]
  if (rec.status !== rule.from) { rec.lamar = null; return m.reply('Status connection ho chuka changed, lamaran cancelled.') }
  if (rec.love < rule.love) { rec.lamar = null; return m.reply('Love Point ho chuka nahi sirf, lamaran cancelled.') }

  const proposerJid = rec.acct[req.by] || (await partnerJid(conn, c))
  const proposer = rpgUser(proposerJid)
  if (proposer.money < rule.cost) {
    rec.lamar = null
    return say(conn, m, `❌ Paise ${tag(proposerJid)} nahi sirf ke liye Fee ${fmt(rule.cost)} 💰. Lamaran cancel.`, [...mentions, proposerJid])
  }

  proposer.money -= rule.cost
  rec.status = target
  rec.lamar = null
  rpgUser(m.sender).money += rule.bonus
  proposer.money += rule.bonus
  rec.love += 50

  say(conn, m,
`${LEVELS[target].icon} *RESMI ${LEVELS[target].label.toUpperCase()}!*

${tag(m.sender)} ${LEVELS[target].icon} ${tag(proposerJid)}

🎁 Reward +${fmt(rule.bonus)} 💰 ke liye har ek & +50 LP
Daily Bonus abhi x${LEVELS[target].mult}`,
    [m.sender, proposerJid, c.partner])
}

handler.help = ['couple-level lamar', 'couple-level terimalamar', 'couple-level tolaklamar']
handler.tags = ['relationship']
handler.command = ['couple-level', 'lamar', 'terimalamar', 'tolaklamar']
handler.as = 'lamar'
handler.group = true
handler.exp = 0

export default adapt(handler, { category: 'relationship' })

// cr: Abdul MD
// Engine game Options ganda berbasis Button (istemal hota hai .kuis, .math, .tebakbendera)
const { btn } = require('./interactive')
const { sendGame } = require('./richgame')
const { getUser, save, rp } = require('./game')
const { userOf } = require('./utils')

const games = new Map() // `${chat}:${game}` -> Session
const LETTERS = ['A', 'B', 'C', 'D']
const cut = (s, n) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s))
const keyOf = (from, game) => `${from}:${game}`

function active(from, game) {
  const g = games.get(keyOf(from, game))
  if (g && Date.now() > g.endsAt) {
    clearTimeout(g.timer)
    games.delete(keyOf(from, game))
    return null
  }
  return g || null
}

// q: { text, options[], correct, reward, ttl, dobara } title: unwan Card cmd: naam command ke liye Button
async function start(ctx, { game, cmd, title, q }) {
  const { sock, from, prefix, reply } = ctx
  if (active(from, game)) return reply(`Abhi bhi maujood hai Question jo walking. Jawab pehle ke sath Button mein Question pehle wala.`)

  const key = keyOf(from, game)
  const g = {
    q,
    locked: new Set(),
    endsAt: Date.now() + q.ttl * 1000,
    timer: setTimeout(() => {
      if (games.get(key) !== g) return
      games.delete(key)
      sock
        .sendMessage(from, { text: `⏰ *Waqt Khatam!*\nAnswer jo sahi: *${LETTERS[q.correct]}. ${q.options[q.correct]}*` })
        .catch(() => {})
    }, q.ttl * 1000)
  }
  g.timer.unref?.()
  games.set(key, g)

  const body = [
    `${title}`,
    '',
    q.text,
    '',
    ...q.options.map((o, i) => `${LETTERS[i]}. ${o}`),
    '',
    `⏱️ ${q.ttl} second  •  🎁 ${rp(q.reward)}`
  ].join('\n')

  await sendGame(ctx, {
    body,
    buttons: q.options.map((o, i) => btn.reply(`${LETTERS[i]}. ${cut(o, 20)}`, `${prefix}${cmd} jawab ${i}`))
  })
}

async function answer(ctx, { game, cmd, index }) {
  const { sock, msg, from, sender, isGroup, prefix, reply } = ctx
  const key = keyOf(from, game)
  const g = active(from, game)
  if (!g) return reply(`Question ye ho chuka khatam. Shuru karein dobara ke sath ${prefix}${cmd}`)
  if (!Number.isInteger(index) || index < 0 || index >= g.q.options.length) return reply('Options ghalat hai.')

  const who = userOf(sender)
  if (g.locked.has(who)) return reply('Aap ho chuka jawab diya ghalat mein Question ye. Intezar karein Question agla / Next.')

  const right = g.q.options[g.q.correct]
  if (index === g.q.correct) {
    clearTimeout(g.timer)
    games.delete(key)
    const u = getUser(sender)
    u.money += g.q.reward
    u.exp += 200
    save()
    await sock.sendMessage(
      from,
      { text: `✅ *Sahi!* @${who} jawab diya *${LETTERS[g.q.correct]}. ${right}*\n🎁 +${rp(g.q.reward)}  •  Paise: ${rp(u.money)}`, mentions: [sender] },
      { quoted: msg }
    )
    return sendGame(ctx, { body: 'Chahte hain aage barhein main?', buttons: [btn.reply('🔁 Question agla / Next', `${prefix}${g.q.again || cmd}`)] })
  }

  g.locked.add(who)
  if (!isGroup) {
    clearTimeout(g.timer)
    games.delete(key)
    return sendGame(ctx, {
      body: `❌ *Ghalat!*\nAnswer jo sahi: *${LETTERS[g.q.correct]}. ${right}*`,
      buttons: [btn.reply('🔁 Koshish karein dobara', `${prefix}${g.q.again || cmd}`)]
    })
  }
  await sock.sendMessage(from, { text: `❌ @${who} ghalat. Jo doosra abhi bhi sakta hai jawab diya!`, mentions: [sender] }, { quoted: msg })
}

module.exports = { start, answer }

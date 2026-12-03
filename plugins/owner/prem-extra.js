// cr: Abdul MD
const px = require("../../lib/premx.js")
const zp = require("../../lib/adapter/owner.js")
const { getTargets, isBot } = require("../../lib/utils.js")
const { getUser, save } = require("../../lib/db.js")

const tag = (j) => '@' + String(j).split('@')[0].split(':')[0]
const dateId = (t) => new Date(t).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })
const TRIAL_DAYS = 1
const DAILY_MONEY = 5000
const DAILY_LIMIT = 15

module.exports = {
  name: 'prem-extra',
  command: ['premhari', 'tambahprem', 'kurangprem', 'cabutprem', 'listpremhari', 'cekprem', 'premtrial', 'premdaily', 'fiturprem'],
  category: 'owner',
  emoji: '⭐',
  desc: 'Premium temporary: premhari, cekprem, premtrial, premdaily, listpremhari',
  usage: 'premhari @user <din> | cekprem | premtrial | premdaily',
  run: async ({ sock, msg, from, sender, args, command, prefix, isOwner, reply }) => {
    const mention = (text, jids) => sock.sendMessage(from, { text, mentions: jids.map((j) => (j.includes('@') ? j : `${j}@s.whatsapp.net`)) }, { quoted: msg })
    const needOwner = () => reply('❌ Command ye sirf owner.')

    if (command === 'fiturprem') {
      return reply([
        '⭐ *KEUNTUNGAN PREMIUM*', '',
        '▬ Freely pemakaian limit (Feature bhaari nahi cutting limit)',
        `▬ Daily Bonus: ${prefix}premdaily (+${DAILY_LIMIT} limit & Rp${DAILY_MONEY})`,
        `▬ Check karein Period on: ${prefix}cekprem`,
        `▬ Koshish karein Free ${TRIAL_DAYS} hari: ${prefix}premtrial (bohot per user)`, '',
        'Mau upgrade? Hubungi owner.'
      ].join('\n'))
    }

    if (command === 'cekprem') {
      const t = getTargets(msg, args)[0] || sender
      if (t !== sender && !isOwner) return reply('❌ Check karein premium shakhs doosra sirf owner.')
      if (!zp.isPremium(t)) return mention(`${tag(t)} nahi hai user premium.\nTry karein ${prefix}premtrial ya Owner se rabta karein.`, [t])
      const l = px.left(t)
      return mention(`⭐ *STATUS PREMIUM*\n\n▬ User: ${tag(t)}\n▬ Type: ${l === null ? 'Permanen ♾️' : 'Temporary'}${l === null ? '' : `\n▬ Remaining: ${px.fmt(l)}\n▬ Ended: ${dateId(px.st.data.exp[px.id(t)])}`}`, [t])
    }

    if (command === 'premtrial') {
      if (zp.isPremium(sender)) return reply('Aap ho chuka premium, trial nahi required 😄')
      if (px.trialUsed(sender)) return reply('❌ Trial premium sirf sakta hai istemal hota hai bohot per user.')
      px.markTrial(sender)
      px.give(sender, TRIAL_DAYS)
      return reply(`🎁 Trial premium ${TRIAL_DAYS} din on! Check karein ke sath ${prefix}cekprem. Mubarak trying ⭐`)
    }

    if (command === 'premdaily') {
      if (!zp.isPremium(sender) && !isOwner) return reply(`❌ Feature sirf premium. Dekhein ${prefix}fiturprem`)
      const d = px.st.data.daily
      const key = px.id(sender)
      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
      if (d[key] === today) return reply('⏳ Daily Bonus premium ho chuka taken. Back dobara kal ya!')
      d[key] = today
      px.st.save()
      const u = getUser(sender)
      u.money = (u.money || 0) + DAILY_MONEY
      u.limit = (u.limit || 0) + DAILY_LIMIT
      save()
      return reply(`🎁 *DAILY BONUS PREMIUM*\n\n+ Rp${DAILY_MONEY.toLocaleString('id-ID')}\n+ ${DAILY_LIMIT} limit`)
    }

    if (!isOwner) return needOwner()

    if (command === 'listpremhari') {
      const e = Object.entries(px.st.data.exp).sort((a, b) => a[1] - b[1])
      const perm = zp.listPrem().filter((u) => !px.st.data.exp[u])
      if (!e.length && !perm.length) return reply('Abhi nahi maujood hai user premium.')
      const lines = e.map(([u, t], i) => `${i + 1}. ${tag(u)} — ${px.fmt(t - Date.now())}`)
      const text = [`⭐ *PREMIUM TEMPORARY* (${e.length})`, '', ...(lines.length ? lines : ['(kosong)']), '', `♾️ *Permanen:* ${perm.length}`, ...perm.map((u) => `• ${tag(u)}`)].join('\n')
      return mention(text, [...e.map(([u]) => u), ...perm])
    }

    const targets = getTargets(msg, args).filter((j) => !isBot(sock, j))
    if (!targets.length) return reply(`Tag/reply user ya likhein number.\nMisaal: ${prefix}${command} 628123456789${command === 'cabutprem' ? '' : ' 30'}`)

    if (command === 'cabutprem') {
      const done = targets.filter((j) => zp.delPrem(j) | px.clear(j))
      return mention(done.length ? `✅ Premium dicabut: ${done.map(tag).join(', ')}` : 'Nahi user premium.', done)
    }

    const dayArg = [...args].reverse().find((a) => /^\d{1,4}$/.test(a))
    const n = dayArg ? parseInt(dayArg, 10) : null
    if (!n || n < 1) return reply(`Likhein Amount harinya.\nMisaal: ${prefix}${command} @user 30`)

    if (command === 'kurangprem') {
      targets.forEach((j) => px.take(j, n))
      return mention(`✅ Period premium kam kiya gaya ${n} hari: ${targets.map(tag).join(', ')}`, targets)
    }
    const ends = targets.map((j) => px.give(j, n))
    return mention(`⭐ Premium ${n} din given:\n${targets.map((j, i) => `• ${tag(j)} → s/d ${dateId(ends[i])}`).join('\n')}`, targets)
  }
}

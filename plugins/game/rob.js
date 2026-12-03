// cr: Abdul MD
const { getUser, save, rp, rand, duration, cooldown } = require('../../lib/game')
const { getTargets, isBot, userOf, sameUser } = require('../../lib/utils')

const HOUR = 60 * 60 * 1000

module.exports = {
  name: 'rob',
  command: ['rob', 'rampok', 'steal'],
  category: 'game',
  desc: 'Koshish karein steal paise member doosra (cooldown 1 ghanta, berisiko)',
  usage: '@user',
  run: async ({ sock, msg, from, sender, args, prefix, reply }) => {
    const target = getTargets(msg, args).find((j) => !isBot(sock, j))
    if (!target) return reply(`Tag ya reply korbanmu.\nMisaal: ${prefix}rob @user`)
    if (sameUser(target, sender)) return reply('Chahte hain stealing se diri khud? 😅')

    const me = getUser(sender)
    const left = cooldown(me, 'lastRob', HOUR)
    if (left) return reply(`Police abhi bhi berpatroli. Koshish karein dobara mein ${duration(left)}.`)
    if (me.money < 20000) return reply('Aap zaroorat hai Min Rp20.000 mein Wallet ke taur par Capital (istemal hota hai ke liye Fine agar nakaam).')

    const victim = getUser(target)
    if (victim.money < 20000) return reply('Korbannya Poor, dompetnya taqreeban khali. Talash karein target doosra!')

    me.lastRob = Date.now()
    const tag = `@${userOf(target)}`
    if (rand(1, 100) <= 45) {
      const loot = Math.min(Math.floor(victim.money * (rand(5, 25) / 100)), 500000)
      victim.money -= loot
      me.money += loot
      save()
      return sock.sendMessage(from, { text: `🦹 Kamyab! Aap stealing *${rp(loot)}* se ${tag}.`, mentions: [target] }, { quoted: msg })
    }

    const fine = Math.min(Math.floor(me.money * (rand(5, 15) / 100)) + 5000, me.money)
    me.money -= fine
    save()
    await sock.sendMessage(from, { text: `🚓 Aap caught waqt trying stealing se ${tag}! Fine *${rp(fine)}*.`, mentions: [target] }, { quoted: msg })
  }
}

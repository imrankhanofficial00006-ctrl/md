// cr: Abdul MD
const { getUser, save, rp, rand } = require('../../lib/game')
const { btn } = require('../../lib/interactive')
const { sendGame, parseBet } = require('../../lib/richgame')

const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
const colorOf = (n) => (n === 0 ? 'Green' : RED.has(n) ? 'Red' : 'Black')
const ICON = { merah: '🔴', hitam: '⚫', hijau: '🟢' }

module.exports = {
  name: 'roulette',
  command: ['roulette', 'rolet', 'roda'],
  category: 'premium', premium: true,
  desc: 'Roulette: Guess karein Color (x2, Green x14) ya number 0-36 (x36)',
  usage: '<merah|hitam|hijau|number> <taruhan>',
  run: async (ctx) => {
    const { sender, args, prefix, reply } = ctx
    const first = (args[0] || '').toLowerCase()
    const isColor = ['merah', 'Black', 'hijau'].includes(first)
    const isNum = /^\d{1,2}$/.test(first) && Number(first) <= 36
    const rawBet = isColor || isNum ? args[1] : args[0]

    const u = getUser(sender)
    const { bet, error } = parseBet(rawBet, u)
    if (error) return reply(`${error}\nMisaal: ${prefix}roulette Red 5000 ya ${prefix}roulette 17 1000`)

    if (!isColor && !isNum) {
      return sendGame(ctx, {
        body: `🎡 *ROULETTE*\n\nBet: ${rp(bet)}\n🔴 Red / ⚫ Black = x2\n🟢 Green (0) = x14\nNumber 0-36: type karein ${prefix}roulette <number> ${bet} (x36)`,
        buttons: [btn.reply('🔴 Red', `${prefix}roulette Red ${bet}`), btn.reply('⚫ Black', `${prefix}roulette Black ${bet}`), btn.reply('🟢 Green', `${prefix}roulette Green ${bet}`)]
      })
    }

    const n = rand(0, 36)
    const color = colorOf(n)
    let mult = 0
    if (isNum && Number(first) === n) mult = 36
    else if (isColor && first === color) mult = color === 'hijau' ? 14 : 2
    const change = mult ? bet * (mult - 1) : -bet
    u.money += change
    save()

    await sendGame(ctx, {
      body: [
        '🎡 *ROULETTE*',
        '',
        `Ball fall mein: ${ICON[color]} *${n}* (${color})`,
        `Tebakanmu: ${isNum ? first : `${ICON[first]} ${first}`}`,
        '',
        mult ? `🎉 Jeet gaye x${mult}! +${rp(change)}` : `💀 Haar gaye. -${rp(bet)}`,
        `Paise: ${rp(u.money)}`
      ].join('\n'),
      buttons: [
        btn.reply(`🔁 Dobara ${rp(bet)}`, `${prefix}roulette ${bet}`),
        btn.reply('🔴 Red', `${prefix}roulette Red ${bet}`),
        btn.reply('⚫ Black', `${prefix}roulette Black ${bet}`)
      ]
    })
  }
}

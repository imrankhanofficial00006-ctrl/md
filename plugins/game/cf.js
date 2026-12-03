// cr: Abdul MD
const { getUser, save, rp, pick } = require('../../lib/game')
const { btn } = require('../../lib/interactive')
const { sendGame, parseBet } = require('../../lib/richgame')

const SIDES = { kepala: '🙂 Head', ekor: '🪙 Tail' }

module.exports = {
  name: 'cf',
  command: ['cf', 'coinflip', 'lemparkoin'],
  category: 'game',
  desc: 'Guess karein Head/Tail ke sath Bet (jeet gaye x2)',
  usage: '<taruhan>',
  run: async (ctx) => {
    const { sender, args, prefix, reply } = ctx
    const first = (args[0] || '').toLowerCase()
    const picked = SIDES[first] ? first : null
    const rawBet = picked ? args[1] : args[0]

    const u = getUser(sender)
    const { bet, error } = parseBet(rawBet, u)
    if (error) return reply(`${error}\nMisaal: ${prefix}cf 5000`)

    const buttons = [
      btn.reply(SIDES.kepala, `${prefix}cf Head ${bet}`),
      btn.reply(SIDES.ekor, `${prefix}cf Tail ${bet}`)
    ]

    if (!picked) {
      return sendGame(ctx, {
        body: `🪙 *COIN FLIP*\n\nBet: ${rp(bet)}\nWin = x2. Chunein Side Coins!`,
        buttons
      })
    }

    const result = pick(['kepala', 'ekor'])
    const win = result === picked
    u.money += win ? bet : -bet
    save()

    await sendGame(ctx, {
      body: [
        '🪙 *COIN FLIP*',
        '',
        `Pilihanmu : ${SIDES[picked]}`,
        `Nateeja     : ${SIDES[result]}`,
        '',
        win ? `🎉 Jeet gaye! +${rp(bet)}` : `💀 Haar gaye. -${rp(bet)}`,
        `Paise: ${rp(u.money)}`
      ].join('\n'),
      buttons: [btn.reply(`🔁 Dobara ${rp(bet)}`, `${prefix}cf ${bet}`), ...buttons]
    })
  }
}

// cr: Abdul MD
const { getUser, save, rp, pick } = require('../../lib/game')
const { btn } = require('../../lib/interactive')
const { sendGame, parseBet } = require('../../lib/richgame')

const CHOICES = ['batu', 'Scissors', 'kertas']
const ICON = { batu: '✊', gunting: '✌️', kertas: '🖐️' }
const BEATS = { batu: 'Scissors', gunting: 'Paper', kertas: 'Stone' }

module.exports = {
  name: 'rps',
  command: ['rps', 'suitrich'],
  category: 'game',
  desc: 'Stone-Scissors-Paper Opponent bot istemal karein Button (Bet opsional)',
  usage: '[taruhan]',
  run: async (ctx) => {
    const { sender, args, prefix, reply } = ctx
    const first = (args[0] || '').toLowerCase()
    const playing = CHOICES.includes(first)
    const rawBet = playing ? args[1] : args[0]

    const u = getUser(sender)
    const { bet, error } = parseBet(rawBet, u, { optional: true })
    if (error) return reply(error)
    const betArg = bet ? ` ${bet}` : ''

    const choiceButtons = CHOICES.map((c) => btn.reply(`${ICON[c]} ${c[0].toUpperCase()}${c.slice(1)}`, `${prefix}rps ${c}${betArg}`))

    if (!playing) {
      return sendGame(ctx, {
        body: `✊✌️🖐️ *STONE SCISSORS PAPER*\n\nBet: ${bet ? rp(bet) : 'baghair Bet'}\nSelect karein senjatamu!`,
        buttons: choiceButtons
      })
    }

    const mine = first
    const bot = pick(CHOICES)
    let result
    if (mine === bot) result = '🤝 Seri.'
    else if (BEATS[mine] === bot) {
      u.money += bet
      result = bet ? `🎉 Aap jeet gaye! +${rp(bet)}` : '🎉 Aap Win kar gaye!'
    } else {
      u.money -= bet
      result = bet ? `💀 Aap haar gaye. -${rp(bet)}` : '💀 Aap Lose kar gaye.'
    }
    save()

    await sendGame(ctx, {
      body: [
        '✊✌️🖐️ *BATU GUNTING KERTAS*',
        '',
        `Aap : ${ICON[mine]} ${mine}`,
        `Bot  : ${ICON[bot]} ${bot}`,
        '',
        result,
        bet && `Paise: ${rp(u.money)}`
      ]
        .filter((l) => l !== 0 && l !== false && l !== undefined)
        .join('\n'),
      buttons: choiceButtons
    })
  }
}

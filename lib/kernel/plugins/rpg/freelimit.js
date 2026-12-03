// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
    let user = global.kdb.data.users[m.sender]

    if (!user.freelimit) user.freelimit = 0

    const cooldown = 79200000
    const elapsed = Date.now() - user.freelimit
    const remaining = cooldown - elapsed

    if (elapsed > cooldown) {
        user.limit += 20
        user.freelimit = Date.now()

        m.reply(`Kamyab!\n+20 Limit shamil kiya gaya`)
    } else {
        m.reply(`🎌 Meherbani kar ke intezar karein *${clockString(remaining)}* ke liye fetch kar raha hai limit wapis`)
    }
}

handler.help = ['freelimit']
handler.tags = ['rpg']
handler.command = /^(freelimit)$/i
handler.register = true
handler.group = true
export default adapt(handler, { category: 'rpg' })
function clockString(ms) {
  let h = Math.floor(ms / 3600000)
  let m = Math.floor(ms / 60000) % 60
  let s = Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
    }

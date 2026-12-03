// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args }) => {
    let user = global.kdb.data.users[m.sender]
    let e = global.krpg.emoticon

    let count = parseInt(args[0])
    if (isNaN(count)) count = 1

    if (user.potion < count)
        return m.reply(`${e('potion')} Potion aap nahi sirf`)

    if (user.health >= 100)
        return m.reply(`${e('health')} Health aap ho chuka bhara hua`)

    user.potion -= count
    user.health += 20 * count

    if (user.health > 100) user.health = 100

    m.reply(`
${e('health')} *HEAL Kamyab*

${e('potion')} Potion istemal hota hai : ${count}
${e('health')} Health abhi : ${user.health}
`.trim())
}

handler.help = ['rpg-heal']
handler.tags = ['rpg']
handler.command = ['rpg-heal']
handler.group = true

export default adapt(handler, { category: 'rpg' })

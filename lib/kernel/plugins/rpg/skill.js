// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m) => {
  let user = global.kdb.data.users[m.sender]
  if (!user?.rpg) return m.reply('⚠️ Abhi nahi shuru karein RPG.')

  const cooldown = 1000 * 60 * 5 // 5 minute
  user.rpg.skillCooldown = user.rpg.skillCooldown || 0

  if (Date.now() < user.rpg.skillCooldown)
    return m.reply(`⏳ Skill cooldown! Intezar karein ${Math.ceil((user.rpg.skillCooldown - Date.now()) / 60000)} minute dobara.`)

  // Effect skill random
  const efek = Math.random() < 0.5 ? 'heal' : 'gold'
  let hasil = ''

  if (efek === 'heal') {
    user.rpg.hp += 100
    hasil = '❤️ Aap use kar raha hai skill *Regen* aur memulihkan 100 HP!'
  } else {
    let g = Math.floor(Math.random() * 100 + 50)
    user.rpg.gold += g
    hasil = `💰 Aap use kar raha hai skill *Treasure* aur hasil kar raha hai ${g} gold!`
  }

  user.rpg.skillCooldown = Date.now() + cooldown

  m.reply(`🔥 SKILL On!\n${hasil}`)
}

handler.help = ['skill']
handler.tags = ['rpg']
handler.command = /^skill$/i

export default adapt(handler, { category: 'rpg' })

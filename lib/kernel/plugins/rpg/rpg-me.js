// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m,{conn})=>{
let user = global.kdb.data.users[m.sender]
let e = global.krpg.emoticon

let text = `
*${(global.namebot || 'BOT').toUpperCase()} RPG PROFILE* ❀

👤 User : @${m.sender.split('@')[0]}

${e('level')} Level : ${user.level}
${e('exp')} Exp : ${user.exp}

${e('health')} Health : ${user.health}
${e('Stamina')} Stamina : ${user.stamina}

${e('money')} Paise : ${user.money}
${e('bank')} Bank : ${user.bank}

${e('diamond')} Diamond : ${user.diamond}
${e('emerald')} Emerald : ${user.emerald}

${e('limit')} Limit : ${user.limit}
`.trim()

conn.sendMessage(m.chat,{
text,
mentions:[m.sender]
},{quoted:global.kfstatus})
}

handler.help = ['rpg-me']
handler.tags = ['rpg']
handler.command = ['rpg-me']
handler.group = true

export default adapt(handler, { category: 'rpg' })

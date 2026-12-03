// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m,{conn})=>{
let user = global.kdb.data.users[m.sender]

let rank = 'F'

if(user.exp > 5000) rank='E'
if(user.exp > 10000) rank='D'
if(user.exp > 20000) rank='C'
if(user.exp > 40000) rank='B'
if(user.exp > 70000) rank='A'
if(user.exp > 120000) rank='S'

conn.reply(m.chat,`
❀ *ADVENTURER STATUS* ❀

👤 @${m.sender.split('@')[0]}

🏅 Rank : ${rank}
Exp : ${user.exp}
💰 Paise : ${user.money}
❤️ Health : ${user.health}
`,m,{mentions:[m.sender]})
}

handler.help = ['rpg-rank']
handler.tags = ['rpg']
handler.command = ['rpg-rank']
handler.group = true

export default adapt(handler, { category: 'rpg' })

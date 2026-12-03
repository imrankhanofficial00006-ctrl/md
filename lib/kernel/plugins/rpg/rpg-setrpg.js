// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m,{conn,args})=>{
let user = global.kdb.data.users[m.sender]

let type = (args[0]||'').toLowerCase()

if(type !== 'haimiya')
return conn.reply(m.chat,'Use karein:\n.setrpg haimiya',m)

if(user.haimiya)
return conn.reply(m.chat,`Aap ho chuka ban gaya Adventurer ${global.namebot || 'Bot'}`,m)

user.haimiya = true

conn.reply(m.chat,`
*${(global.namebot || 'BOT').toUpperCase()} RPG* ❀

Khush aamdeed Adventurer!

Abhi aap sakta hai berburu monster ke sath:
.huntanya
`,m)
}

handler.help = ['rpg-setrpg']
handler.tags = ['rpg']
handler.command = ['rpg-setrpg']
handler.group = true

export default adapt(handler, { category: 'rpg' })

// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m,{conn})=>{
let user = global.kdb.data.users[m.sender]

if(user.guild)
return conn.reply(m.chat,'Aap pehle hi ban gaya Adventurer Guild',m)

user.guild = true
user.rank = 'F'

conn.reply(m.chat,`
*${(global.namebot || 'BOT').toUpperCase()} ADVENTURER GUILD* ❀

Khush aamdeed Adventurer!

Rank aap abhi : *F*

Istemal karein:
.hunt → berburu monster
.rank → check karein rank
`,m)
}

handler.help = ['rpg-guild']
handler.tags = ['rpg']
handler.command = ['rpg-guild']
handler.group = true

export default adapt(handler, { category: 'rpg' })

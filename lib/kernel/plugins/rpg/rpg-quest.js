// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
let user = global.kdb.data.users[m.sender]
let e = global.krpg.emoticon
if (!user.lastquest) user.lastquest = 0

let cooldown = 86400000
let now = Date.now()

if (now - user.lastquest < cooldown) {
let sisa = cooldown - (now - user.lastquest)
let h = Math.floor(sisa / 3600000)
let mnt = Math.floor(sisa % 3600000 / 60000)

return conn.reply(m.chat,`Quest ho chuka taken\nTry karein dobara ${h} jam ${mnt} minute`,global.kfstatus)
}

let exp = Math.floor(Math.random()*5000)+2000
let money = Math.floor(Math.random()*80000)+20000
let diamond = Math.floor(Math.random()*2)

user.exp += exp
user.money += money
user.diamond += diamond

user.lastquest = now

let text = `
*${(global.namebot || 'BOT').toUpperCase()} RPG QUEST* ❀

🎯 Quest kamyab completed

🎁 Reward

${e('exp')} Exp : +${exp}
${e('money')} Paise : +${money}
${diamond ? `${e('diamond')} Diamond : +${diamond}` : ''}

Quest agla / Next Available kal
`.trim()

conn.sendMessage(m.chat,{
text
},{quoted: global.kfstatus})
}

handler.help = ['rpg-quest']
handler.tags = ['rpg']
handler.command = ['rpg-quest']
handler.group = true

export default adapt(handler, { category: 'rpg' })

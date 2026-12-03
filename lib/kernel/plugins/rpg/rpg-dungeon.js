// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
let user = global.kdb.data.users[m.sender]
let e = global.krpg.emoticon

if (user.health < 80)
return conn.reply(m.chat,'Health Min 80 enter hone ke liye dungeon\nUse karein *.heal*',global.kfstatus)

let boss = pickRandom([
'Dark Oni',
'Shadow Dragon',
'Blood Demon',
'Ancient Golem',
'Night Reaper'
])

let damage = Math.floor(Math.random()*40)+20
let exp = Math.floor(Math.random()*5000)+2000
let money = Math.floor(Math.random()*80000)+20000
let diamond = Math.floor(Math.random()*3)
let mythic = Math.floor(Math.random()*2)
let legendary = Math.floor(Math.random()*1)

user.health -= damage
user.exp += exp
user.money += money
user.diamond += diamond
user.mythic += mythic
user.legendary += legendary
let text = `
*${(global.namebot || 'BOT').toUpperCase()} RPG DUNGEON* ❀

👹 Boss : *${boss}*

Aap kamyab defeat boss!

❤️ Health -${damage}

🎁 Reward

${e('exp')} Exp : +${exp}
${e('money')} Paise : +${money}
${diamond ? `${e('diamond')} Diamond : +${diamond}` : ''}
${mythic ? `🎁 Mythic : +${mythic}` : ''}
${legendary ? `🗃️ Legendary : +${legendary}` : ''}

Dhyaan se dungeon agla / Next zyada strong...
`.trim()

conn.sendMessage(m.chat,{
text
},{quoted: global.kfstatus})
}

handler.help = ['rpg-dungeon']
handler.tags = ['rpg']
handler.command = ['rpg-dungeon']
handler.group = true

export default adapt(handler, { category: 'rpg' })

function pickRandom(list){
return list[Math.floor(Math.random()*list.length)]
}

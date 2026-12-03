// cr: Abdul MD
import { adapt, clockString } from '../../lib/engine/plugins.js'
let handler = async (m,{conn})=>{
let user = global.kdb.data.users[m.sender]

if(!user.guild)
return conn.reply(m.chat,'Aapne abhi nahi join guild\nUse karein *.guild*',m)

let monsters = [
{ name:'Goblin', rank:'F', exp:200, money:1000 },
{ name:'Orc', rank:'E', exp:400, money:2000 },
{ name:'Skeleton Knight', rank:'D', exp:800, money:4000 },
{ name:'Dark Mage', rank:'C', exp:1200, money:6000 },
{ name:'Wyvern', rank:'B', exp:2500, money:12000 },
{ name:'Ancient Dragon', rank:'S', exp:8000, money:40000 }
]

let cooldown = 300000
let now = Date.now()

if(now-user.lasthunt < cooldown){
let sisa = cooldown-(now-user.lasthunt)
return conn.reply(m.chat,`Intezar karein ${clockString(sisa)} ke liye berburu dobara`,m)
}

let monster = monsters[Math.floor(Math.random()*monsters.length)]

let damage = Math.floor(Math.random()*30)+10

user.health -= damage

if(user.health <= 0){
user.health = 100

return conn.reply(m.chat,`
*${(global.namebot || 'BOT').toUpperCase()} RPG* ❀

Aap bertemu *${monster.name}* 🐉

Lekin aap haar gaye...

❤️ Health wapis 100
`,m)
}

user.exp += monster.exp
user.money += monster.money

user.lasthunt = now

conn.reply(m.chat,`
⚔️ *BATTLE Nateeja*

Monster : ${monster.name}
Rank : ${monster.rank}

💰 Paise +${monster.money}
Exp +${monster.exp}

❤️ Health Remaining ${user.health}
`,m)
}

handler.help = ['rpg-hunt']
handler.tags = ['rpg']
handler.command = ['rpg-hunt']
handler.group = true

export default adapt(handler, { category: 'rpg' })

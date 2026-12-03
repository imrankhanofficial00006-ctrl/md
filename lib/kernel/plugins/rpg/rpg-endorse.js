// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command }) => {
let user = global.kdb.data.users[m.sender]

if (command == 'endorse') {
let income = Math.floor(Math.random() * 500000) + 100000
let exp = Math.floor(Math.random() * 300) + 50

let brand = [
'Nike',
'Adidas',
'Samsung',
'Xiaomi',
'Tokopedia',
'Shopee',
'Gojek',
'Grab',
'Indomie',
'Teh Botol'
]

let chosen = brand[Math.floor(Math.random() * brand.length)]

user.money += income
user.exp += exp

conn.reply(m.chat, `❀ ENDORSEMENT DEAL ❀

📢 Aap mila sponsor se ${chosen}

💰 Bayaran : +${income}
Exp : +${exp}

Brand bohat puas ke sath Promo aap!`, global.kfstatus)
}

if (command == 'fyp') {
let followers = Math.floor(Math.random() * 2000) + 500
let money = Math.floor(Math.random() * 300000) + 100000
let exp = Math.floor(Math.random() * 200) + 50

user.money += money
user.exp += exp

conn.reply(m.chat, `❀ CONTENT Dakhil hon FYP ❀

🔥 Content aap viral!

👥 Followers naya : +${followers}

💰 Paise : +${money}
Exp : +${exp}`, global.kfstatus)
}

if (command == 'verified') {
if (user.money < 500000) {
return conn.reply(m.chat, `Ke liye buying centang Blue aap zaroorat hai 500000 paise`, global.kfstatus)
}

user.money -= 500000
user.verified = true

conn.reply(m.chat, `❀ VERIFIED ACCOUNT ❀

Account aap abhi rakhta hai centang Blue ✔️

Abhi aap nazar aa raha hai zyada profesional!`, global.kfstatus)
}
}

handler.help = ['rpg-endorse endorse', 'rpg-endorse fyp', 'rpg-endorse verified']
handler.tags = ['rpg']
handler.command = ['rpg-endorse', 'endorse', 'fyp', 'verified']
handler.as = 'endorse'
handler.limit = true

export default adapt(handler, { category: 'rpg' })

// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args }) => {
let user = global.kdb.data.users[m.sender]

/* ================= COOLDOWN ================= */

let cooldown = 1800000 // 30 minute
let last = user.lastnguli || 0

if (new Date - last < cooldown) {
let sisa = cooldown - (new Date - last)
let menit = Math.floor(sisa / 60000)
let detik = Math.floor((sisa % 60000) / 1000)

return m.reply("⏳ Aap pehle hi working\nWait karein ${minute}m ${second}s dobara")
}

/* ================= JOB LIST ================= */

const jobs = {
ojek:{
name:'Ojek',
tasks:[
'🛵 Mengantarkan nenek-nenek ke pasar',
'🛵 Mengantarkan bocil ghar wapas School',
'🛵 Mengantarkan ladki ghar wapas Work',
'🛵 Mengantarkan gamer FF ke Internet Cafe',
'🛵 Mengantarkan bapak-bapak yang nyasar'
],
events:[
'⭐ Penumpang memberi tip',
'😂 Passenger bhool gaya Pay karein',
'😹 Passenger ngajak selfie',
'💀 Passenger kentut mein Motorcycle',
'🚨 Kena macet parah'
],
exp:15
},

pedagang:{
name:'Pedagang',
tasks:[
'🛒 Menjual gorengan',
'🛒 Selling Drink thanda',
'🛒 Melayani Customer',
'🛒 Membuka diskon besar'
],
events:[
'💰 Dagangan laris',
'😂 Buyer nawar keterlaluan',
'😹 Bocil blur abhi nahi Pay karein',
'⭐ Dapat pelanggan setia'
],
exp:25
},

dokter:{
name:'Dokter',
tasks:[
'💉 Menyembuhkan pasien',
'💉 De raha hai Recipe Medicine',
'💉 Menolong pasien darurat'
],
events:[
'⭐ Pasien berterima kasih',
'😂 Patient dar suntik',
'💀 Pasien pingsan duluan'
],
exp:40
},

petani:{
name:'Petani',
tasks:[
'🌾 Menanam padi',
'🌾 Memanen Corn',
'🌾 Menyiram tanaman'
],
events:[
'🌧️ Hujan deras',
'⭐ Harvest melimpah',
'😂 Dikejar ayam'
],
exp:30
},

montir:{
name:'Montir',
tasks:[
'🔧 Memperbaiki motor',
'🔧 Change kar raha hai oli',
'🔧 Mengganti ban'
],
events:[
'⭐ Pelanggan puas',
'😂 Baut fall entah kahan',
'💀 Tangan kena oli'
],
exp:20
},

kuli:{
name:'Kuli',
tasks:[
'🏋️ Mengangkat semen',
'🏋️ Mengangkat Stone bata',
'🏋️ Membantu proyek'
],
events:[
'⭐ Mandor memberi bonus',
'😂 Taqreeban ketimpa semen',
'💀 Capek banget'
],
exp:50
}
}

/* ================= SELECT KAREIN JOB ================= */

let type = (args[0] || '').toLowerCase()

if (!type) {
let list = Object.keys(jobs).map(v=>'⌬ .kerja '+v).join('\n')

return conn.reply(m.chat,`
${(global.namebot || 'BOT').toUpperCase()} WORK ❀

Chunein Job:

${list}

Misaal:
.kerja ojek
`,m)
}

let job = jobs[type]

if (!job) return m.reply('Job nahi mila')

/* ================= RANDOM ================= */

let task = pickRandom(job.tasks)
let event = pickRandom(job.events)

let money = Math.floor(Math.random()*30000)+10000
let exp = job.exp

/* ================= UPDATE DB ================= */

user.money += money
user.exp += exp
user.lastnguli = new Date * 1

/* ================= RESULT ================= */

let text = `
${(global.namebot || 'BOT').toUpperCase()} WORK ❀

👷 Job : ${job.name}

📋 Task :
${task}

🎲 Kejadian :
${event}

💹 Paise : +${money}
Exp : +${exp}
`.trim()

conn.sendMessage(m.chat,{
text
},{quoted:m})
}

handler.help = ['rpg-kerja']
handler.tags = ['rpg']
handler.command = ['rpg-kerja']
handler.group = true

export default adapt(handler, { category: 'rpg' })

function pickRandom(list){
return list[Math.floor(Math.random()*list.length)]
}

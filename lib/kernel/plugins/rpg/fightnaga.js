// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, usedPrefix, participants }) => {
conn.level = global.kdb.data.users[m.sender]
  conn.fightnaga = conn.fightnaga ? conn.fightnaga : {}
  const delay = time => new Promise(res=>setTimeout(res,time));

  if (typeof conn.fightnaga[m.sender] != "undefined" && conn.fightnaga[m.sender] == true) return m.reply(`*Nahi sakta hai kar raha hai battle ⚔️ kyunke Arena jo aap miliki istemal hota hai ke liye fight pet mu yg doosra.*`)

  let users = participants.map(u => u.id)
  var lawan
    lawan = users[Math.floor(users.length * Math.random())]
  while (typeof global.kdb.data.users[lawan] == "undefined" || lawan == m.sender){
    lawan = users[Math.floor(users.length * Math.random())]
  }

  let lamaPertarungan = Acakin(8,20)

  m.reply(`*Pet Aap* (🐉Dragon ${global.kdb.data.users[m.sender].naga}) ⚔️menantang 🐉naganya *${conn.getName(lawan)}* (🐉Dragon ${global.kdb.data.users[lawan].naga}) dobara berkelahi.\n\nWait karein ${lamaPertarungan} minute dobara aur dekhein kaun yg jeet gaye🎮.`)

  conn.fightnaga[m.sender] = true

  await delay(1000 * 60 * lamaPertarungan)

  let alasanKalah = ['Naikin lagi levelnya😐','Cupu','Kam hebat','Ampas Petnya','Pet gembel']
  let alasanMenang = ['Hebat','Pro','Ganas Pet','Legend Pet','Bohot Pro','Rajin Ngasi Makan Pet']

  let kesempatan = []
  let i, unggul
  for (i=0;i<global.kdb.data.users[m.sender].naga;i++) kesempatan.push(m.sender)
  for (i=0;i<global.kdb.data.users[lawan].naga;i++) kesempatan.push(lawan)

  let pointPemain = 0
  let pointLawan = 0
  for (i=0;i<10;i++){
    unggul = Acakin(0,kesempatan.length-1)
    if (kesempatan[unggul] == m.sender) pointPemain += 1
    else pointLawan += 1
  }

  if (pointPemain > pointLawan){
    let hadiah = (pointPemain - pointLawan) * 20000
    global.kdb.data.users[m.sender].money += hadiah
    global.kdb.data.users[m.sender].tiketcoin += 1
    m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\n*Pet🐉Aap* (Dragon ${global.kdb.data.users[m.sender].naga}) Jeet gaye melawan 🐉naganya *${conn.getName(lawan)}* (Dragon ${global.kdb.data.users[lawan].naga}) kyunke Dragon🐉aap ${alasanMenang[Acakin(0,alasanMenang.length-1)]}\n\nReward Rp. ${hadiah.toLocaleString()}\n+1 Tiketcoin`)
  }else if (pointPemain < pointLawan){
    let denda = (pointLawan - pointPemain) * 100000
    global.kdb.data.users[m.sender].money -= denda
    global.kdb.data.users[m.sender].tiketcoin += 1
    m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\n*Pet🐉Aap* (Dragon ${global.kdb.data.users[m.sender].naga}) Haar gaye melawan 🐉naganya *${conn.getName(lawan)}* (Dragon ${global.kdb.data.users[lawan].naga}) kyunke pet aap ${alasanKalah[Acakin(0,alasanKalah.length-1)]}\n\nMoney aap kam ho gaya Rp. ${denda.toLocaleString()}\n+1 Tiketcoin`)
  }else {
    m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\nResult imbang bhai, ga mila kya kya 😂`)
  }

  delete conn.fightnaga[m.sender]
}
handler.help = ['fightnaga']
handler.tags = ['rpg']
handler.command = /^(fightnaga)$/i
handler.limit = true
handler.group = true

export default adapt(handler, { category: 'rpg' })
function Acakin(min,max){
  min = Math.ceil(min)
  max = Math.floor(max)
  return Math.floor(Math.random()*(max-min+1)) + min
}

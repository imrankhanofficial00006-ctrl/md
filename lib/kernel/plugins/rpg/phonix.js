// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, usedPrefix, participants }) => {
conn.level = global.kdb.data.users[m.sender]
  conn.fightnaga = conn.fightnaga ? conn.fightnaga : {}
  const delay = time => new Promise(res=>setTimeout(res,time));

  if (typeof conn.fightnaga[m.sender] != "undefined" && conn.fightnaga[m.sender] == true) return m.reply(`*Nahi Sakta hai Kar raha hai Battle Kyunke Arena Jo Aap Miliki Istemal hota hai Ke liye Battle Pet Aap Jo Doosra.*`)

  let users = participants.map(u => u.id)
  var lawan
    lawan = users[Math.floor(users.length * Math.random())]
  while (typeof global.kdb.data.users[lawan] == "undefined" || lawan == m.sender){
    lawan = users[Math.floor(users.length * Math.random())]
  }

  let lamaPertarungan = Acakin(8,20)

  m.reply(`*Pet Aap* (Phonix ${global.kdb.data.users[m.sender].phonix}) Menantang Phonixnya *${conn.getName(lawan)}* (Phonix ${global.kdb.data.users[lawan].phonix}) Dobara Berkelahi.\n\nWait karein ${lamaPertarungan} Minute Dobara Aur Dekhein Kaun Jo Jeet gaye`)

  conn.fightnaga[m.sender] = true

  await delay(1000 * 60 * lamaPertarungan)

  let alasanKalah = ['Naikin Lagi Levelnya','Cupu','Kam Hebat','Ampas Petnya','Pet Gembel']
  let alasanMenang = ['Hebat','Pro','Ganas Pet','Legend Pet','Bohot Pro','Rajin Ngasi Makan Pet']

  let kesempatan = []
  for (let i = 0; i <global.kdb.data.users[m.sender].phonix;i++) kesempatan.push(m.sender)
  for (let i = 0; i <global.kdb.data.users[lawan].phonix;i++) kesempatan.push(lawan)

  let pointPemain = 0
  let pointLawan = 0
  for (let i = 0; i <10;i++){
    let unggul = Acakin(0,kesempatan.length-1)
    if (kesempatan[unggul] == m.sender) pointPemain += 1
    else pointLawan += 1
  }

  if (pointPemain > pointLawan){
    let hadiah = (pointPemain - pointLawan) * 20000
    global.kdb.data.users[m.sender].money += hadiah
    global.kdb.data.users[m.sender].tiketcoin += 1
    m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\n*Pet Aap* (Phonix ${global.kdb.data.users[m.sender].phonix}) Jeet gaye Melawan Phonixnya *${conn.getName(lawan)}* (Phonix ${global.kdb.data.users[lawan].phonix}) Kyunke Phonix Aap ${alasanMenang[Acakin(0,alasanMenang.length-1)]}\n\nReward Rp. ${hadiah.toLocaleString()}`)
  }else if (pointPemain < pointLawan){
    let denda = (pointLawan - pointPemain) * 10000
    global.kdb.data.users[m.sender].money -= denda
    global.kdb.data.users[m.sender].tiketcoin += 1
    m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\n*Pet Aap* (Phonix ${global.kdb.data.users[m.sender].phonix}) Haar gaye Melawan Phonixnya *${conn.getName(lawan)}* (Phonix ${global.kdb.data.users[lawan].phonix}) Kyunke Pet Aap ${alasanKalah[Acakin(0,alasanKalah.length-1)]}\n\nMoney Aap Kam ho gaya Rp. ${denda.toLocaleString()}`)
  }else {
    m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\nResult Imbang Bhai, Ga Mila Kya Kya`)
  }

  delete conn.fightnaga[m.sender]
}
handler.help = ['phonix']
handler.tags = ['rpg']
handler.command = ['phonix']
handler.limit = true
handler.group = true

export default adapt(handler, { category: 'rpg' })
function Acakin(min,max){
  min = Math.ceil(min)
  max = Math.floor(max)
  return Math.floor(Math.random()*(max-min+1)) + min
}

// cr: Abdul MD
// rpg/phonix — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/phonix.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fightphonix",
  "command": [
    "fightphonix"
  ],
  "category": "rpg",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/phonix", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/phonix.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "fightphonix",
    alias: [],
    category: "rpg",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, prefix, participants }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
  
  conn.level = global.db.data.users[m.sender]
    conn.fightnaga = conn.fightnaga ? conn.fightnaga : {}
    const delay = time => new Promise(res=>setTimeout(res,time));
  
    if (typeof conn.fightnaga[m.sender] != "undefined" && conn.fightnaga[m.sender] == true) return m.reply(`*Nahi Sakta hai Kar raha hai Battle Kyunke Arena Jo Aap Miliki Istemal hota hai Ke liye Battle Pet Aap Jo Doosra.*`)
  
    let users = participants.map(u => u.id)
    var lawan
  	lawan = users[Math.floor(users.length * Math.random())]
    while (typeof global.db.data.users[lawan] == "undefined" || lawan == m.sender){
      lawan = users[Math.floor(users.length * Math.random())]
    }
  
    let lamaPertarungan = Acakin(8,20)
  
    m.reply(`*Pet Aap* (Phonix ${global.db.data.users[m.sender].phonix}) Menantang Phonixnya *${conn.getName(lawan)}* (Phonix ${global.db.data.users[lawan].phonix}) Dobara Berkelahi.\n\nWait karein ${lamaPertarungan} Minute Dobara Aur Dekhein Kaun Jo Jeet gaye`)
  
    conn.fightnaga[m.sender] = true
  
    await delay(1000 * 60 * lamaPertarungan)
  
    let alasanKalah = ['Naikin Lagi Levelnya','Cupu','Kam Hebat','Ampas Petnya','Pet Gembel']
    let alasanMenang = ['Hebat','Pro','Ganas Pet','Legend Pet','Bohot Pro','Rajin Ngasi Makan Pet']
  
    let kesempatan = []
    for (let i = 0; i <global.db.data.users[m.sender].phonix;i++) kesempatan.push(m.sender)
    for (let i = 0; i <global.db.data.users[lawan].phonix;i++) kesempatan.push(lawan)
  
    let pointPemain = 0
    let pointLawan = 0
    for (let i = 0; i <10;i++){
      let unggul = Acakin(0,kesempatan.length-1)
      if (kesempatan[unggul] == m.sender) pointPemain += 1
      else pointLawan += 1
    }
  
    if (pointPemain > pointLawan){
      let hadiah = (pointPemain - pointLawan) * 20000
      global.db.data.users[m.sender].money += hadiah
      global.db.data.users[m.sender].tiketcoin += 1
      m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\n*Pet Aap* (Phonix ${global.db.data.users[m.sender].phonix}) Jeet gaye Melawan Phonixnya *${conn.getName(lawan)}* (Phonix ${global.db.data.users[lawan].phonix}) Kyunke Phonix Aap ${alasanMenang[Acakin(0,alasanMenang.length-1)]}\n\nReward Rp. ${hadiah.toLocaleString()}`)
    }else if (pointPemain < pointLawan){
      let denda = (pointLawan - pointPemain) * 10000
      global.db.data.users[m.sender].money -= denda
      global.db.data.users[m.sender].tiketcoin += 1
      m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\n*Pet Aap* (Phonix ${global.db.data.users[m.sender].phonix}) Haar gaye Melawan Phonixnya *${conn.getName(lawan)}* (Phonix ${global.db.data.users[lawan].phonix}) Kyunke Pet Aap ${alasanKalah[Acakin(0,alasanKalah.length-1)]}\n\nMoney Aap Kam ho gaya Rp. ${denda.toLocaleString()}`)
    }else {
      m.reply(`*${conn.getName(m.sender)}* [${pointPemain * 10}] - [${pointLawan * 10}] *${conn.getName(lawan)}*\n\nResult Imbang Bhai, Ga Mila Kya Kya`)
    }
  
    delete conn.fightnaga[m.sender]
  }
  
  function Acakin(min,max){
    min = Math.ceil(min)
    max = Math.floor(max)
    return Math.floor(Math.random()*(max-min+1)) + min
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

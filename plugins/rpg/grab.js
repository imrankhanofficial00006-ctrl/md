// cr: Abdul MD
// rpg/grab — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/grab.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "Taxi",
  "command": [
    "taksi",
    "grab",
    "megrab"
  ],
  "category": "rpg",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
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
module.exports = __hm.plugin("rpg/grab", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/grab.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "taksi",
    alias: ["grab", "megrab"],
    category: "rpg",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { 
  sock, prefix
  }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
  
      let user = global.db.data.users[m.sender]
      let __timers = (new Date - user.lastgrab)
      let _timers = (10800000 - __timers)
      let timers = clockString(_timers)
      let name = await conn.getName(m.sender)
      
      if (user.stamina < 20) return m.reply(`Stamina aap nahi sirf\nplease fill karein Stamina aap ke sath *${usedPrefix}eat8`)
      if (user.lastgrab > 10800000) throw m.reply(`Aap abhi bhi kelelahan\nPlease intezar karein ${timers} dobara`)
      
      let rndm1 = `${Math.floor(Math.random() * 5)}`
  		let rndm2 = `${Math.floor(Math.random() * 10)}`
  		let rndm3 = `${Math.floor(Math.random() * 7)}`
  		let rndm4 = `${Math.floor(Math.random() * 4)}`
  		let rndm5 = `${Math.floor(Math.random() * 200)}`
  		let rndm6 = `${Math.floor(Math.random() * 200)}`
  		let rndm7 = `${Math.floor(Math.random() * 20)}`
  		let rndm8 = `${Math.floor(Math.random() * 100)}`
  		let rndm9 = `${Math.floor(Math.random() * 100)}`
  .trim()
  
  let ran1 = (rndm1 * 10)
  let ran2 = (rndm2 * 10)
  let ran3 = (rndm3 * 10)
  let ran4 = (rndm4 * 10)
  let ran5 = (rndm5 * 10)
  let ran6 = (rndm6 * 10)
  let ran7 = (rndm7 * 10)
  let ran8 = (rndm8 * 10)
  let ran9 = (rndm9 * 10)
  
  let hmsil1 = `${ran1}`
  let hmsil2 = `${ran2}`
  let hmsil3 = `${ran3}`
  let hmsil4 = `${ran4}`
  let hmsil5 = `${ran5}`
  let hmsil6 = `${ran6}`
  let hmsil7 = `${ran7}`
  let hmsil8 = `${ran8}`
  let hmsil9 = `${ran9}`
  
  let jln = `
  ⬛⬛⬛⬛⬛⬛⬛⬛🚶⬛
  ⬛⬜⬜⬜⬛⬜⬜⬜⬛⬛
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  🏘️🏘️🏘️🏘️🌳🌳🏘️ 🌳🌳🌳
  
  ✔️ ${name} Wait....
  `
  
  let jln2 = `
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  ⬛⬜⬜⬜⬛⬜⬜⬜⬛🚶
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  🏘️🏘️🏘️🏘️🌳🌳🏘️ 🌳🌳🌳
  
  ➕ ${name} Find kiya Area....
 `
  
  let jln3 = `
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  ⬛⬜⬜⬛⬛⬜⬜⬜⬛⬛
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  🏘️🏘️🏘️🏘️🌳🌳🏘️ 🌳🌳🚶
  
  ➕ ${name} Shuru karein Megrab....
  `
  
  let jln4 = `
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  ⬛⬜⬜⬛⬛⬜⬜⬜⬛⬛
  ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
  🏘️🏘️🏘️🏘️🌳🌳🏘️ 🚶
  
  ➕ ${name}
 💹 Received Salary....
 `
  
  let hsl = `
  *《 Nateeja grab ${name} 》*
  
   *💎 = [ ${hmsil1} ] Diamond*
   *⛓️ = [ ${hmsil2} ] Iron*
   *🪙 = [ ${hmsil3} ] Gold*
   *💚 = [ ${hmsil4} ] Emerald*
   *🪨 = [ ${hmsil5} ] Rock*
   *🌕 = [ ${hmsil6} ] Clay*
   *🕳️ = [ ${hmsil7} ] Coal*
   *🌑 = [ ${hmsil8} ] Sand*
   *✉️ = [ ${hmsil9} ] Exp*
 
 Stamina aap kam ho gaya -20
 `
  
  user.diamond += hmsil1
  		user.iron += hmsil2
  		user.gold += hmsil3
  		user.emerald += hmsil4
  		user.rock += hmsil5
  		user.clay += hmsil6
  		user.coal += hmsil7
  		user.sand += hmsil8
  		user.exp += hmsil9
  		user.stamina -= 20
  	
  setTimeout(() => {
                       conn.reply(m.chat, hsl, m)
                       }, 27000) 
                 
                       setTimeout(() => {
                       conn.reply(m.chat, jln4, null)
                        }, 25000)
                  
                       setTimeout(() => {
                       conn.reply(m.chat, jln3, null)
                       }, 20000) 
                          
                       setTimeout(() => {
                       conn.reply(m.chat, jln2, null)
                       }, 15000) 
                      
                       setTimeout(() => {
                       conn.reply(m.chat, jln, null)
                       }, 10000) 
                       
                       setTimeout(() => {
                       conn.reply(m.chat, `🔍 ${name} Talash kar raha Area grab.....`, null)
                       }, 0) 
    user.lastgrab = new Date * 1
  }
  
  function clockString(ms) {
    let d = isNaN(ms) ? '--' : Math.floor(ms / 86400000)
    let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24
    let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
    let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60
    return ['\n' + d, ' *Days ☀️*\n ', h, ' *Hours 🕐*\n ', m, ' *Minute ⏰*\n ', s, ' *Second ⏱️* '].map(v => v.toString().padStart(2, 0)).join('')
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// fun/cekperfoma — ek file: metadata + code feature (gabungan se engine7/plugins/fun/cekperfoma.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cekperforma",
  "command": [
    "cekperforma",
    "performa",
    "cekperf"
  ],
  "category": "fun",
  "desc": "check karein performa taur par random (bercanda)",
  "usage": ".cekperforma <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/cekperfoma", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekperfoma.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'cekperforma',
      alias: ['performa', 'cekperf'],
      category: 'fun',
      description: 'Check karein performa taur par random (bercanda)',
      usage: '.cekperforma <naam>',
      example: '.cekperforma Budi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const nama = m.text?.trim() || m.pushName || 'Aap'
  
      const durasi = Math.floor(Math.random() * 30) + 1 // minute
      const stamina = Math.floor(Math.random() * 100) + 1
      const skill = Math.floor(Math.random() * 100) + 1
  
      const efekList = [
          'getar dikit 😭',
          'mode chill 😌',
          'agresif 🔥',
          'auto aim 🗿',
          'combo fast ⚡',
          'delay dikit 😅',
          'full fokus 😎',
          'mode barbar 💀'
      ]
  
      const roastList = [
          'baru mulai udah selesai 🗿',
          'speedrun any% 😭',
          'kayak Ad sirf bentar 😅',
          'loading purana, complete jaldi 🗿',
          'timing nya... ya gitu lah 😭'
      ]
  
      const pujianList = [
          'tahan lama boss 🔥',
          'pro player 😎',
          'nahi maujood hai Opponent 💀',
          'legendary performa 😭',
          'full combo tanpa miss 🗿'
      ]
  
      const efek = efekList[Math.floor(Math.random() * efekList.length)]
  
      let komentar = ''
      if (durasi <= 5) {
          komentar = roastList[Math.floor(Math.random() * roastList.length)]
      } else if (durasi >= 20) {
          komentar = pujianList[Math.floor(Math.random() * pujianList.length)]
      } else {
          komentar = 'Standard Safe 👍'
      }
  
      // 🔥 BAR VISUAL
      const bar = '⚡' + '═'.repeat(Math.floor(durasi / 2)) + '🔥'
  
      let txt = `⚡ *Check karein PERFORMA*\n\n`
      txt += `> 👤 Naam: *${nama}*\n`
      txt += `> ⏱️ Duration: *${durasi} minute*\n`
      txt += `> 🔋 Stamina: *${stamina}%*\n`
      txt += `> 🎯 Skill: *${skill}%*\n`
      txt += `> 💫 Effect: *${efek}*\n`
      txt += `> ${bar}\n\n`
      txt += `> 💬 ${komentar}`
  
      await m.reply(txt)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

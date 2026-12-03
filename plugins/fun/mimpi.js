// cr: Abdul MD
// fun/Dream — ek file: metadata + code feature (gabungan se engine3/plugins/fun/Dream.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Dream",
  "command": [
    "mimpi",
    "dream",
    "dreamworld"
  ],
  "category": "fun",
  "desc": "Jelajahi World mimpimu ki bunyad par Name",
  "usage": ".mimpi <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/mimpi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mimpi.js'
  const __hmExports = {};
  /**
 * Dream / Dream World - Fun dream interpretation generator
 * Ported by Abdul MD
 */
  
  const pluginConfig = {
      name: 'mimpi',
      alias: ['dream', 'dreamworld'],
      category: 'fun',
      description: 'Jelajahi World mimpimu ki bunyad par naam',
      usage: '.mimpi <naam>',
      example: '.mimpi abdul',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 1,
      isEnabled: true
  }
  
  const DREAM_LEVELS = ['Lucid ✨', 'Mystic 🌟', 'Ethereal 💫', 'Divine 🌙', 'Legendary 🎇']
  const DREAM_QUALITIES = ['Peaceful 😌', 'Adventure 🚀', 'Mystical 🔮', 'Prophecy 📖', 'Epic 🗺️']
  
  const ELEMENTS = [
      '🌊 Lautan Kristal Bercahaya',
      '🌈 Rainbow Mengambang',
      '🌺 Park Melayang',
      '⭐ Konstelasi Alive',
      '🌙 Month Kembar',
      '🏰 Castle Cloud',
      '🌋 Mountain Prism',
      '🎭 Theater Bayangan'
  ]
  
  const EVENTS = [
      '🦋 Kupu-kupu membawa pesan rahasia',
      '🎭 Mask dance khud',
      '🌊 Rain Shooting Star sea',
      '🎪 Parade makhluk ajaib',
      '🌺 Flower gaa raha hai Song kuno',
      '🎨 Painting ban gaya Alive',
      '🎵 Music nazar aa raha hai ke taur par Color',
      '⚡ Petir membentuk tangga ke langit'
  ]
  
  const ENCOUNTERS = [
      '🐉 Naga Pelangi Bijaksana',
      '🧙‍♂️ Penyihir Star',
      '🦊 Fox Spirit Nau Tail',
      '🧝‍♀️ Peri Pembawa Dream',
      '🦁 Lion Crystal',
      '🐋 Whale Fly Mistis',
      '🦅 Bird Phoenix Time',
      '🐢 Turtle Pembawa World',
      '🦄 Unicorn Dimensi'
  ]
  
  const POWERS = [
      '✨ Mengendalikan Waktu',
      '🌊 Baat kar raha hai ke sath Elemen',
      '🎭 Shapeshifting',
      '🌈 Manipulasi Realitas',
      '👁️ Penglihatan Period Samne',
      '🎪 Teleportasi Dimensi',
      '🌙 Penyembuhan Spiritual',
      '⚡ Energi Kosmik'
  ]
  
  const MESSAGES = [
      'Perjalananmu akan membawa perubahan besar',
      'Secret kuno hoga terungkap waqt ke andar paas',
      'Power tersembunyi hoga foran bangkit',
      'Destiny naya menanti mein horizon',
      'Connection spiritual hoga menguat',
      'Transformasi bada hoga Occurred',
      'Pencerahan hoga aaya se direction nahi terduga',
      'Misi penting akan segera dimulai'
  ]
  
  function generateDream(seed) {
      const seedNum = Array.from(seed).reduce((acc, char) => acc + char.charCodeAt(0), 0)
      
      const pick = (arr) => arr[seedNum % arr.length]
      const pickMulti = (arr, count) => {
          const shuffled = [...arr].sort(() => Math.random() - 0.5)
          return shuffled.slice(0, count)
      }
      
      return {
          level: pick(DREAM_LEVELS),
          quality: pick(DREAM_QUALITIES),
          elements: pickMulti(ELEMENTS, 3),
          events: pickMulti(EVENTS, 2),
          encounters: pickMulti(ENCOUNTERS, 2),
          powers: pickMulti(POWERS, 2),
          message: pick(MESSAGES)
      }
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      let name = args.join(' ') || m.pushName || m.sender.split('@')[0]
      
      await m.react('🌙')
      await m.reply('🌙 *Memasuki Nature Dream...*')
      await new Promise(r => setTimeout(r, 1500))
      
      const dream = generateDream(name)
      
      let txt = `╭═══❯ *🌙 DREAM WORLD* ❮═══\n`
      txt += `│ 👤 *Explorer:* ${name}\n`
      txt += `│ ⭐ *Level:* ${dream.level}\n`
      txt += `│ 💫 *Quality:* ${dream.quality}\n`
      txt += `│ 🌈 *Elements:*\n`
      for (const el of dream.elements) {
          txt += `│ ├ ${el}\n`
      }
      txt += `│ 🎪 *Events:*\n`
      for (const ev of dream.events) {
          txt += `│ ├ ${ev}\n`
      }
      txt += `│ 🌟 *Encounters:*\n`
      for (const enc of dream.encounters) {
          txt += `│ ├ ${enc}\n`
      }
      txt += `│ 💫 *Powers:*\n`
      for (const pow of dream.powers) {
          txt += `│ ├ ${pow}\n`
      }
      txt += `│ 🔮 *Paigham:*\n`
      txt += `│ ${dream.message}\n`
      txt += `╰════════════════════`
      
      await m.reply(txt)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})

// cr: Abdul MD
// .wordle — Guess Word 5 Letter mein 6 trial. Box: 🟩 exact, 🟨 maujood hai mein Position doosra, ⬛ nahi maujood hai
const { getUser, save, rp, pick } = require('../../lib/game')
const { userOf } = require('../../lib/utils')
const WORDS = 'api,Apple,atlas,Pig,Meatball,Grilled,wake up,help karein,batik,sahi,bening,bada,bumbu,Chili,candi,pyaar,damai,Kitchen,flat,thanda,doyan,Gold,gagah,Salt,andhera,gigih,gulai,hadir,smooth,Rain,ikhlas,impor,khoobsurat,Road,Guava,wada,Orange,kabar,hairan,Elder Sibling,Ship,karya,dein,Garden,chota,Coffee,Chair,lancar,Sky,Bhook lagi hai,weak,lemak,luwes,Honey,eat,night,Sweet,cook,Eye,drink,Car,Motorcycle,Season,Fate,real,Medicine,Fence,Market,Umbrella,slow,Door,Tree,Poetry,hardworking,busy,rapat,Taste,yaad aati hai,Bread,House,sabar,Snow,chill,Cow,Rice Field,healthy,Ant,senja,quiet,Letter,tahan,tamat,Soil,mota,Dost,sleep,Mouse,Hat,likhein,ubin,Air,Snake,ke liye,Face,warga,Color,yaqeen,Era'.split(',').filter((w) => w.length === 5)
const games = new Map()
module.exports = {
  name: 'wordle', command: ['wordle', 'tebakkata5'], category: 'game', emoji: '🟩', desc: 'Guess Word 5 Letter mein 6 trial (Reward paise)', usage: '[tebakan] | Surrender',
  run: async ({ sender, args, prefix, reply }) => {
    const me = userOf(sender)
    const g = games.get(me)
    const w = (args[0] || '').toLowerCase()
    if (!g || Date.now() > g.exp) {
      if (w && w !== 'mulai') { games.delete(me) }
      const word = pick(WORDS)
      games.set(me, { word, tries: [], exp: Date.now() + 15 * 60e3 })
      return reply(`🟩 *WORDLE*\n\nMain soch raha hai Word *5 Letter*. Aap ke paas hai *6* trial.\n\n🟩 Letter & Position exact\n🟨 Letter maujood hai, Position ghalat\n⬛ Letter nahi maujood hai\n\n➥ Guess karein ke sath: ${prefix}wordle <kata>\n➥ Surrender: ${prefix}wordle Surrender`)
    }
    if (w === 'menyerah') { games.delete(me); return reply(`🏳️ Word abhi thori der pehle: *${g.word.toUpperCase()}*`) }
    if (!/^[a-z]{5}$/.test(w)) return reply(`Tebakan zaroori hai 5 Letter. Misaal: ${prefix}wordle House`)
    const res = Array(5).fill('⬛'); const left = [...g.word]
    for (let i = 0; i < 5; i++) if (w[i] === g.word[i]) { res[i] = '🟩'; left[i] = null }
    for (let i = 0; i < 5; i++) if (res[i] === '⬛') { const k = left.indexOf(w[i]); if (k >= 0) { res[i] = '🟨'; left[k] = null } }
    g.tries.push({ w, r: res.join('') })
    const board = g.tries.map((t) => `${t.r}  ${t.w.toUpperCase()}`).join('\n')
    if (w === g.word) {
      games.delete(me)
      const prize = 4000 * (7 - g.tries.length), u = getUser(sender); u.money += prize; u.exp += 800; save()
      return reply(`🟩 *WORDLE — Jeet gaye!*\n\n${board}\n\n🎉 Sahi mein ${g.tries.length} trial!\n▬ *Reward:* ${rp(prize)}\n▬ *EXP:* +800`)
    }
    if (g.tries.length >= 6) { games.delete(me); return reply(`🟥 *WORDLE — Haar gaye*\n\n${board}\n\nWord jo sahi: *${g.word.toUpperCase()}*`) }
    await reply(`🟩 *WORDLE* (${g.tries.length}/6)\n\n${board}\n\n_Sisa trial: ${6 - g.tries.length}_`)
  }
}

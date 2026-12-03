// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'proai',
  command: ['proai', 'aiexpert'],
  category: 'premium',
  emoji: '🧠',
  desc: 'Premium Pro AI Assistant — tafseeli aur smart Roman Urdu jawab',
  usage: '<sawal>',
  run: async ({ sender, isOwner, text, prefix, reply }) => {
    const ref = require('../../lib/referral.js')
    const isPrem = isOwner || ref.getInfo(sender).isPremium
    if (!isPrem) {
      const info = ref.getInfo(sender)
      return reply([
        '╭───「 💎 *SIRF PREMIUM USERS KE LIYE* 」───╮',
        '│ Ye khas feature sirf *Abdul MD Premium* users ke liye hai!',
        `│ 📊 Aap ke Valid Referrals: *${info.validCount} / ${info.minRefs}*`,
        `│ 🎁 *${info.minRefs} doston* ko refer karein (2 din connected) aur Free Premium unlock karein!`,
        `│ ▸ Apna code: *${prefix || '.'}ref*`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    }
    const q = (text || '').trim()
    if (!q) return reply(`Sawal likhein.\nMisaal: *${prefix || '.'}proai Freelancing kaise shuru karein?*`)
    try {
      const r = await axios.post('https://gen.pollinations.ai/v1/chat/completions', {
        model: 'openai',
        messages: [
          { role: 'system', content: 'Aap Abdul MD Pro AI hain. Tafseeli, smart aur practical jawab Roman Urdu mein dein.' },
          { role: 'user', content: q }
        ]
      }, { timeout: 25000 })
      const ans = r.data?.choices?.[0]?.message?.content?.trim()
      if (!ans) throw new Error('Jawab nahi mila')
      return reply(`╭───「 🧠 *ABDUL MD PRO AI* 」───╮\n\n${ans}\n\n╰──────────────────────────────╯`)
    } catch (e) {
      return reply('❌ Pro AI se jawab lene mein masla aa gaya, thori der baad dobara koshish karein.')
    }
  }
}

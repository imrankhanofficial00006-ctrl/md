// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'aicode',
  command: ['aicode', 'codepro'],
  category: 'premium',
  emoji: '💻',
  desc: 'Premium AI Code Generator — JS, Python, HTML/CSS code foran likhwayein',
  usage: '<coding_task>',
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
    if (!q) return reply(`Coding task likhein.\nMisaal: *${prefix || '.'}aicode Python mein calculator banao*`)
    try {
      const r = await axios.post('https://gen.pollinations.ai/v1/chat/completions', {
        model: 'openai',
        messages: [
          { role: 'system', content: 'You are an expert senior software engineer. Return clean, working code with brief Roman Urdu explanation.' },
          { role: 'user', content: q }
        ]
      }, { timeout: 25000 })
      const ans = r.data?.choices?.[0]?.message?.content?.trim()
      if (!ans) throw new Error('No output')
      return reply(`╭───「 💻 *ABDUL MD CODE PRO* 」───╮\n\n${ans}\n\n╰────────────────────────────────╯`)
    } catch (e) {
      return reply('❌ Code generate karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}

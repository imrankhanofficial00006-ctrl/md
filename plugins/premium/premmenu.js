// cr: Abdul MD
'use strict'
const ref = require('../../lib/referral.js')

module.exports = {
  name: 'premmenu',
  command: ['premmenu', 'vipmenu', 'vip'],
  category: 'premium',
  emoji: '👑',
  desc: 'Tamam exclusive Abdul MD Premium commands ki mukammal list dekhein',
  usage: '',
  run: async ({ sender, isOwner, prefix, reply }) => {
    const p = prefix || '.'
    const info = ref.getInfo(sender)
    const st = isOwner ? '👑 Owner' : info.isPremium ? '💎 Active' : `🔒 Locked (${info.validCount}/${info.minRefs} valid refs)`
    return reply([
      '╭───「 👑 *ABDUL MD — PREMIUM VIP MENU* 」───╮',
      `│ ▸ *Status:* ${st}`,
      '├───────────────────────────────────────────┤',
      '│ *👁️ PRIVACY & VIEW-ONCE (VIP):*',
      `│ • *${p}autoview on/off* — Auto View-Once to (You) Chat`,
      '│',
      '│ *🤖 AI & PRODUCTIVITY (VIP):*',
      `│ • *${p}proai <sawal>* — Smart Pro AI Assistant`,
      `│ • *${p}aicode <task>* — AI Code Generator & Fixer`,
      `│ • *${p}aiimg* / *${p}fluximg* — AI Image Generator`,
      `│ • *${p}aivid* — AI Text/Image to Video`,
      `│ • *${p}ytsummarize <url>* — YouTube AI Summary`,
      `│ • *${p}gpt2image* / *${p}talkingphoto* — AI Media`,
      '│',
      '│ *🛠️ PREMIUM PRO TOOLS (VIP):*',
      `│ • *${p}hd* / *${p}remini* / *${p}upscale* — HD Photo Enhancer`,
      `│ • *${p}removebg* / *${p}rmbg* — AI Background Remover`,
      `│ • *${p}ssweb <url>* — Live Website HD Screenshot`,
      `│ • *${p}ocr* — Image to Text Reader`,
      `│ • *${p}siminfo* / *${p}cnicinfo* — SIM & CNIC Lookup`,
      `│ • *${p}tempmail* — Disposable Temporary Email`,
      `│ • *${p}transkrip* / *${p}videotranscribe* — Audio/Video to Text`,
      `│ • *${p}noisereducer* — Audio Noise Remover`,
      `│ • *${p}imgtopdf* / *${p}pdf2img* — PDF Converter Suite`,
      `│ • *${p}enc* / *${p}clonesite* / *${p}ipwho* — Dev & Net Tools`,
      `│ • *${p}qrpro* / *${p}shorturl* / *${p}ttspro* — Utility Pro`,
      `│ • *${p}cvgen* / *${p}proposalpro* / *${p}vipnote* — Business Pro`,
      '│',
      '│ *🎮 PREMIUM VIP GAMES (12 GAMES):*',
      `│ • *${p}chess* — Interactive AI Chess`,
      `│ • *${p}balap* / *${p}racing* — Turbo Race HTML Game`,
      `│ • *${p}carhtml* / *${p}spacehtml* — Arcade HTML Games`,
      `│ • *${p}angrybirds* / *${p}breakout* — Action Mini Games`,
      `│ • *${p}minecraft* / *${p}fisht* — Survival & Fishing`,
      `│ • *${p}mafia* / *${p}bs* (Battleship) — Strategy Games`,
      `│ • *${p}roulette* / *${p}crash* — VIP Casino Games`,
      '│',
      '│ *💎 VIP ACCESS & REFERRAL:*',
      `│ • *${p}vipcard* — Exclusive VIP HTML Member Card`,
      `│ • *${p}ref* / *${p}redeem* / *${p}connectwa* / *${p}menu premium*`,
      '╰───────────────────────────────────────────╯'
    ].join('\n'))
  }
}

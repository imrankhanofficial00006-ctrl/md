// cr: Abdul MD
module.exports = {
  name: 'tutorial', command: ['faq', 'carapakai'], category: 'info', emoji: '🎓', desc: 'Guide singkat use karta hai bot', usage: '',
  run: async ({ prefix, reply }) => reply([
    '🎓 *PANDUAN SINGKAT*', '',
    '*1. Dekhein Feature*', `➥ ${prefix}menu → list category`, `➥ ${prefix}allmenu → sab command`, `➥ ${prefix}carifitur <kata> → talash karein command`, `➥ ${prefix}cmd <command> → detail & example`, '',
    '*2. Main & collect karein Money*', `➥ ${prefix}daily • ${prefix}hourly • ${prefix}weekly • ${prefix}work`, `➥ ${prefix}profile → level, balance, rank`, '',
    '*3. Download karein media*', `➥ ${prefix}play <unwan> • ${prefix}tiktok <link> • ${prefix}ig <link>`, '',
    '*4. Button nahi Road?*', '➥ Message par reply karein bot ke sath Number/Word par Button', '',
    '*5. Change karein Display*', `➥ ${prefix}setmenu (Type menu, owner)`
  ].join('\n'))
}

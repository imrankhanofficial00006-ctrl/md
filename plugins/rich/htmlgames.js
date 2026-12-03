// cr: Abdul MD
'use strict'

module.exports = {
  name: 'htmlgames',
  command: ['htmlgames', 'richgames', 'htmlgame', 'htmlapps', 'htmltools'],
  category: 'rich',
  emoji: '✨',
  plain: true,
  desc: 'Abdul MD ke tamam 21 interactive HTML Tools aur 11 HTML Games ki list dekhein',
  usage: '',
  run: async ({ prefix, reply }) => {
    const p = prefix || '.'
    return reply([
      '╭───「 ✨ *ABDUL MD — HTML APPS & GAMES* 」───╮',
      '│ *🛠️ USEFUL HTML TOOLS (21 APPS):*',
      `│ 📊 *${p}dashboard* • 💎 *${p}premhtml*`,
      `│ ⌨️ *${p}typinghtml* • 🖌️ *${p}drawhtml* • 🎹 *${p}pianohtml*`,
      `│ 🧠 *${p}quizhtml* • 🧾 *${p}invoicehtml* • 📏 *${p}unithtml*`,
      `│ ⚖️ *${p}bmihtml* • 🕌 *${p}zakathtml* • 💳 *${p}emihtml*`,
      `│ 🍅 *${p}pomohtml* • 🔐 *${p}passhtml* • 📝 *${p}noteshtml*`,
      `│ 🎂 *${p}agehtml* • 🎨 *${p}colorhtml* • 🧾 *${p}billhtml*`,
      `│ 🔬 *${p}scihtml* • 🧮 *${p}calchtml* • 📿 *${p}tasbeehhtml*`,
      `│ ⏱️ *${p}stopwatch* • 🎲 *${p}dicehtml*`,
      '│',
      '│ *🎮 INTERACTIVE HTML GAMES (11 GAMES):*',
      `│ 🐍 *${p}snakehtml* • 🔢 *${p}g2048* • 🚀 *${p}spacehtml*`,
      `│ 🧱 *${p}brickhtml* • 🃏 *${p}memoryhtml* • ❌ *${p}ttthtml*`,
      `│ 🐦 *${p}flappyhtml* • 🔨 *${p}whackhtml* • 🏎️ *${p}carhtml*`,
      `│ ✊ *${p}rpshtml* • 🎡 *${p}spinwheel*`,
      '╰────────────────────────────────────────────╯'
    ].join('\n'))
  }
}

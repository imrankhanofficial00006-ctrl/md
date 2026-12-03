// cr: Abdul MD
const pad = (n) => String(n).padStart(2, '0')
const add = (h, m, mins) => { const t = (h * 60 + m + mins + 1440 * 3) % 1440; return `${pad(Math.floor(t / 60))}:${pad(t % 60)}` }
module.exports = {
  name: 'tidur', command: ['tidur', 'sleepcalc', 'jamtidur'], category: 'tools', emoji: '😴', desc: 'Calculate karein ghanta sleep/wake up ideal (siklus 90 minute)', usage: 'wake up <ghanta> | sleep <ghanta> | abhi',
  run: async ({ args, prefix, reply }) => {
    const mode = (args[0] || '').toLowerCase()
    const t = (args[1] || '').match(/^(\d{1,2})[:.](\d{2})$/)
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }))
    if (mode === 'sekarang') {
      const list = [3, 4, 5, 6].map((c) => `${add(now.getHours(), now.getMinutes(), 15 + c * 90)} (${c} siklus • ${c * 1.5} ghanta)`)
      return reply(`😴 *SLEEP Abhi*\n\nAgar sleep abhi (±15 minute ke liye terlelap), wake up idealnya:\n${list.map((l) => `➥ ${l}`).join('\n')}`)
    }
    if (!['bangun', 'tidur'].includes(mode) || !t) return reply(`Format:\n${prefix}sleep wake up 06:00 → kab zaroori hai sleep\n${prefix}sleep sleep 22:30 → kab wake up\n${prefix}sleep abhi`)
    const h = +t[1], m = +t[2]
    if (h > 23 || m > 59) return reply('Ghanta ghalat hai.')
    if (mode === 'bangun') return reply(`😴 *Ghanta SLEEP IDEAL*\n\nAgar wake up *${pad(h)}:${pad(m)}*, tidurlah par:\n${[6, 5, 4, 3].map((c) => `➥ ${add(h, m, -(c * 90) - 15)} (${c} siklus • ${c * 1.5} jam)`).join('\n')}\n_Sudah Included ±15 minute ke liye terlelap._`)
    await reply(`😴 *Ghanta WAKE UP IDEAL*\n\nAgar sleep *${pad(h)}:${pad(m)}*, bangunlah par:\n${[3, 4, 5, 6].map((c) => `➥ ${add(h, m, 15 + c * 90)} (${c} siklus • ${c * 1.5} jam)`).join('\n')}`)
  }
}

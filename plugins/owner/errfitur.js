// cr: Abdul MD
// Owner: dekhein error aakhri se feature nateeja port (plugin_baruuu). Dicatat automatic ki taraf se lib/haimiya.js
module.exports = {
  name: 'errfitur',
  command: ['errfitur', 'errlog'],
  category: 'owner',
  desc: 'Dekhein 10 error aakhri feature Abdul MD (penyebab feature nakaam / nahi bhej raha)',
  usage: '[clear]',
  owner: true,
  run: async ({ text, reply }) => {
    const list = global.haimiyaErrors || []
    if (/^clear$/i.test((text || '').trim())) { list.length = 0; return reply('Note error dikosongkan.') }
    if (!list.length) return reply('Abhi nahi maujood hai error Recorded. Koshish karein feature jo bermasalah pehle, phir type karein command ye dobara.')
    const out = list.slice(-10).reverse().map((e, i) => {
      const t = new Date(e.t).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })
      return `${i + 1}. [${t}] .${e.cmd}\n   ${e.msg}${e.at ? '\n   @ ' + e.at.slice(0, 140) : ''}`
    })
    return reply(`🔧 *Error aakhri feature Abdul MD*\n\n${out.join('\n\n')}`)
  }
}

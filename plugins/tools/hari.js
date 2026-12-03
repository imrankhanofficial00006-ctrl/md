// cr: Abdul MD
const DAYS = ['Minggu', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sabtu']
const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon']
const MONTHS = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']
const ANCHOR = Date.UTC(1945, 7, 17) // 17 August 1945 = Friday Legi

function weton(y, m, d) {
  const t = Date.UTC(y, m - 1, d)
  const days = Math.round((t - ANCHOR) / 86400000)
  return { hari: DAYS[new Date(t).getUTCDay()], pasaran: PASARAN[((days % 5) + 5) % 5] }
}

module.exports = {
  weton,
  name: 'hari',
  command: ['hari', 'weton', 'cekhari'],
  category: 'tools',
  desc: 'Check karein din & pasaran Jawa se ek tareekh',
  usage: '[tgl-bln-tahun]',
  run: async ({ args, prefix, reply }) => {
    let y, m, d
    const input = args.join(' ').trim()
    if (!input) {
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }))
      ;[y, m, d] = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    } else {
      const mt = input.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})$/)
      if (!mt) return reply(`Format: ${prefix}din <tgl-bln-saal>\nMisaal: ${prefix}din 17-08-1945`)
      ;[d, m, y] = [Number(mt[1]), Number(mt[2]), Number(mt[3])]
      const probe = new Date(Date.UTC(y, m - 1, d))
      if (y < 1600 || y > 2500 || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return reply('Tareekh ghalat hai.')
    }
    const w = weton(y, m, d)
    await reply(`📅 *${d} ${MONTHS[m - 1]} ${y}*\n\n▬ *Din:* ${w.hari}\n▬ *Pasaran:* ${w.pasaran}\n▬ *Weton:* ${w.hari} ${w.pasaran}`)
  }
}

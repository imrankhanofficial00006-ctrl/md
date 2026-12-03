// cr: Abdul MD
// .zakat — kalkulator zakat maal, Income, aur fitrah
const { panel, rp, num, parseMoney, parseNum } = require('../../lib/uitext')

const NISAB_GRAM = 85 // nisab Gold (gram)

module.exports = {
  name: 'zakat',
  command: ['zakat', 'hitungzakat'],
  category: 'tools',
  emoji: '🕌',
  desc: 'Kalkulator zakat maal, Income, aur fitrah',
  usage: 'maal|Income|fitrah ...',
  run: async ({ args, prefix, reply }) => {
    const sub = (args[0] || '').toLowerCase()
    const help = () =>
      reply(
        panel('KALKULATOR ZAKAT', [
          { head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}zakat maal <total harta> <qeemat emas/gram>`, `${prefix}zakat Income <gaji per mahina> <qeemat emas/gram>`, `${prefix}zakat fitrah <jumlah jiwa> <qeemat beras/kg>`] },
          { head: '💡 *EXAMPLE*', lines: [`${prefix}zakat maal 250jt 1,4jt`, `${prefix}zakat Income 8jt 1,4jt`, `${prefix}zakat fitrah 4 15rb`] }
        ], { tip: '💡 Price Gold & beras fill karein ke mutabiq Price aaj (check karein Shop mein Gold / Market). Satuan: rb, jt, m.' })
      )
    if (!['maal', 'Treasure', 'Income', 'Profession', 'fitrah'].includes(sub)) return help()

    if (sub === 'fitrah') {
      const jiwa = parseNum(args[1])
      const beras = parseMoney(args[2])
      if (!Number.isInteger(jiwa) || jiwa < 1 || jiwa > 200 || !(beras > 0)) return help()
      return reply(
        panel('ZAKAT FITRAH', [
          { head: '📝 *CALCULATION*', lines: [`Amount jiwa : ${jiwa}`, `Per jiwa : 2,5 kg beras`, `Qeemat beras : ${rp(beras)} / kg`] },
          { head: '💰 *RESULT*', lines: [`Per jiwa : ${rp(2.5 * beras)}`, `*Total : ${rp(jiwa * 2.5 * beras)}*`, `Setara beras : ${num(jiwa * 2.5, 1)} kg`] }
        ], { tip: '💡 Besaran fitrah following ketetapan BAZNAS/Kemenag setempat. Paid pehle Namaz Idulfitri.' })
      )
    }

    const amount = parseMoney(args[1])
    const gold = parseMoney(args[2])
    if (!(amount > 0) || !(gold > 0)) return help()
    const nisabYear = NISAB_GRAM * gold
    const maal = sub === 'maal' || sub === 'harta'

    if (maal) {
      const wajib = amount >= nisabYear
      return reply(
        panel('ZAKAT MAAL', [
          { head: '📝 *DATA*', lines: [`Total Treasure : ${rp(amount)}`, `Qeemat Gold : ${rp(gold)} / gram`, `Nisab (${NISAB_GRAM} gram Gold) : ${rp(nisabYear)}`] },
          { head: '💰 *RESULT*', lines: wajib ? [`Status : ✅ Mandatory zakat`, `*Zakat 2,5% : ${rp(amount * 0.025)}*`] : [`Status : ❌ Abhi nahi mencapai nisab`, `Kam : ${rp(nisabYear - amount)}`] }
        ], { tip: '💡 Requirement: Treasure dimiliki full & mencapai nisab dauran ek Year (haul). Konsultasi ke BAZNAS/ulama ke liye kasus sirf.' })
      )
    }

    const nisabMonth = nisabYear / 12
    const wajib = amount >= nisabMonth
    await reply(
      panel('ZAKAT INCOME', [
        { head: '📝 *DATA*', lines: [`Income/mahina : ${rp(amount)}`, `Qeemat Gold : ${rp(gold)} / gram`, `Nisab (${NISAB_GRAM} gram ÷ 12 mahina) : ${rp(nisabMonth)}/bulan`] },
        { head: '💰 *RESULT*', lines: wajib ? [`Status : ✅ Mandatory zakat`, `*Zakat 2,5% : ${rp(amount * 0.025)} / bulan*`, `Per saal : ${rp(amount * 0.025 * 12)}`] : [`Status : ❌ Abhi nahi mencapai nisab`, `Kam : ${rp(nisabMonth - amount)} / bulan`] }
      ], { tip: '💡 Following Guide BAZNAS (nisab 85 gram Gold per Year). Ijazat paid Monthly ya sekaligus.' })
    )
  }
}

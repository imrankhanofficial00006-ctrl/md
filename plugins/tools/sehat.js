// cr: Abdul MD
// Kalkulator Health General: Needs air, bhaari ideal, zona detak Heart (nahi hai pengganti suggestion Doctor)
const { panel, num, parseNum } = require('../../lib/uitext')
const n1 = (v) => Number(v).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

module.exports = {
  name: 'sehat',
  command: ['airminum', 'beratideal', 'zonajantung'],
  category: 'tools',
  emoji: '💧',
  desc: 'Needs Drinking Water, bhaari Body ideal, zona detak Heart',
  usage: '<angka...>',
  run: async ({ command, args, prefix, reply }) => {
    const bad = (ex) => reply(`Format ghalat hai.\nMisaal: ${prefix}${command} ${ex}`)
    const note = '💡 Perkiraan General, nahi pengganti suggestion Doctor/ahli gizi.'

    if (command === 'airminum') {
      const kg = parseNum(args[0])
      if (kg === null || kg < 10 || kg > 300) return bad('60 (bhaari Body kg; add karein "Active" agar bohot Sports)')
      const aktif = args.slice(1).some((x) => /^(aktif|olahraga)$/i.test(x))
      const lo = kg * 30 + (aktif ? 500 : 0)
      const hi = kg * 35 + (aktif ? 500 : 0)
      return reply(panel('NEEDS DRINKING WATER', [{ head: '💧 *RESULT*', lines: [`Bhaari Body : ${num(kg, 1)} kg${aktif ? ' (Active/Sports +500 ml)' : ''}`, `Needs per din : *${num(lo, 0)} – ${num(hi, 0)} ml*`, `Setara : ${num(lo / 1000, 1)} – ${num(hi / 1000, 1)} liter`, `Ya ±${Math.round(lo / 250)} – ${Math.round(hi / 250)} Glass (250 ml)`] }], { tip: `${note} Basic calculate karein: 30–35 ml per kg bhaari Body.` }))
    }

    if (command === 'beratideal') {
      const cm = parseNum(args[0])
      const g = (args[1] || '').toLowerCase()
      if (cm === null || cm < 100 || cm > 230 || !['pria', 'ladka', 'laki', 'aurat', 'ladki', 'perempuan'].includes(g)) return bad('170 mard (ooncha cm, mard/aurat)')
      const pria = ['pria', 'ladka', 'laki'].includes(g)
      const broca = (cm - 100) * (pria ? 0.9 : 0.85)
      const m2 = (cm / 100) ** 2
      return reply(panel('BHAARI BODY IDEAL', [{ head: '⚖️ *RESULT*', lines: [`Ooncha : ${num(cm, 0)} cm (${pria ? 'mard' : 'aurat'})`, `Formula Broca : *${n1(broca)} kg*`, `Rentang IMT normal Asia-Pasifik (18,5–22,9) : *${n1(18.5 * m2)} – ${n1(22.9 * m2)} kg*`, `Rentang IMT normal WHO (18,5–24,9) : ${n1(18.5 * m2)} – ${n1(24.9 * m2)} kg`] }], { tip: note }))
    }

    // zonajantung
    const age = parseNum(args[0])
    if (age === null || !Number.isInteger(age) || age < 5 || age > 100) return bad('30 (Age mein Year)')
    const max = 220 - age
    const tanaka = Math.round(208 - 0.7 * age)
    const z = (a, b) => `${Math.round(max * a)} – ${Math.round(max * b)} bpm`
    return reply(panel('ZONA DETAK HEART', [
      { head: '❤️ *DETAK MAX*', lines: [`Formula 220 − Age : *${max} bpm*`, `Formula Tanaka : ${tanaka} bpm`] },
      { head: '🏃 *ZONA PRACTICE*', lines: [`Zona 1 pemanasan (50–60%) : ${z(0.5, 0.6)}`, `Zona 2 pembakaran lemak (60–70%) : ${z(0.6, 0.7)}`, `Zona 3 aerobik (70–80%) : ${z(0.7, 0.8)}`, `Zona 4 anaerobik (80–90%) : ${z(0.8, 0.9)}`, `Zona 5 Max (90–100%) : ${z(0.9, 1)}`] }
    ], { tip: note }))
  }
}

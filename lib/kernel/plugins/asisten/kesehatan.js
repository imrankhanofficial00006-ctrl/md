// cr: Abdul MD
// Kalkulator Health General: bmi, air, tdee, detak, sleep. Sirf perkiraan, nahi hai suggestion medis.
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const num = (s) => { const n = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : NaN }
const FOOT = '\n\n_Perkiraan General, nahi pengganti suggestion Doctor/ahli gizi._'
const hhmm = (min) => { min = ((min % 1440) + 1440) % 1440; return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0') }
const ACT = { 1: ['Jarang bergerak', 1.2], 2: ['Olahraga ringan 1-3x/minggu', 1.375], 3: ['Olahraga sedang 3-5x/minggu', 1.55], 4: ['Olahraga berat 6-7x/minggu', 1.725], 5: ['Sangat aktif / kerja fisik', 1.9] }

const spec = {
  name: 'kesehatan', as: 'bmi', alias: ['bmi', 'air', 'tdee', 'detak', 'tidur', 'kalori'], category: 'asisten', noLimit: true, cmds: ['kesehatan'],
  desc: 'Health: bmi, Needs air, tdee, zona detak Heart, ghanta sleep ideal',
  run: async ({ command, args, prefix, reply }) => {
    const bad = (u) => reply(`✕ Format ghalat hai.\nMisaal: ${prefix}${u}`)
    if (command === 'bmi') {
      const w = num(args[0]), h = num(args[1])
      if (!(w >= 10 && w <= 400) || !(h >= 80 && h <= 250)) return bad('bmi 60 170 (bhaari kg, ooncha cm)')
      const v = w / Math.pow(h / 100, 2), cat = v < 18.5 ? 'Bhaari kam' : v < 25 ? 'Normal' : v < 30 ? 'Bhaari berlebih' : 'Obesitas'
      const lo = 18.5 * Math.pow(h / 100, 2), hi = 24.9 * Math.pow(h / 100, 2)
      return reply(`${B('BMI')}\nBMI aap : *${v.toFixed(1)}* (${cat})\nBhaari ideal (BMI normal): ${lo.toFixed(1)} - ${hi.toFixed(1)} kg\n_Kategori WHO. Muscle solid sakta hai bana raha BMI ooncha baghair pros lemak._${FOOT}`)
    }
    if (command === 'air') {
      const w = num(args[0]); if (!(w >= 10 && w <= 300)) return bad('air 60 (bhaari kg)')
      return reply(`${B('NEEDS AIR')}\nBerat ${w} kg → taqreeban *${(w * 0.033).toFixed(1)} liter*/din (±${Math.round(w * 0.033 * 1000 / 250)} Glass 250 ml)\n_Tambah waqt Weather garam, Sports, ya sick demam._${FOOT}`)
    }
    if (command === 'tdee' || command === 'kalori') {
      const sx = (args[0] || '').toLowerCase()[0], age = num(args[1]), w = num(args[2]), h = num(args[3]), ac = ACT[parseInt(args[4], 10) || 2]
      if (!['l', 'p'].includes(sx) || !(age >= 15 && age <= 90) || !(w >= 30 && w <= 300) || !(h >= 120 && h <= 230))
        return bad('tdee l 25 65 170 3 (l/p, Age, bhaari kg, ooncha cm, Activity 1-5)\n1 kam hi moving • 2 halka • 3 ho raha • 4 bhaari • 5 bohot Active')
      const bmr = 10 * w + 6.25 * h - 5 * age + (sx === 'l' ? 5 : -161), tdee = bmr * ac[1]
      return reply(`${B('NEEDS ENERGY')} (Mifflin-St Jeor)\n┣ ${B('BMR')} : ${Math.round(bmr)} kkal/din\n┣ ${B('Activity')} : ${ac[0]}\n┗ ${B('TDEE')} : *${Math.round(tdee)} kkal/din*\n\nKe liye menjaga bhaari Body konsumsi taqreeban number TDEE. Change target sebaiknya bertahap aur dikonsultasikan ke sath ahli gizi.${FOOT}`)
    }
    if (command === 'detak') {
      const a = num(args[0]); if (!(a >= 5 && a <= 100)) return bad('detak 25 (Age)')
      const mx = 220 - a, z = (lo, hi) => `${Math.round(mx * lo)}-${Math.round(mx * hi)} bpm`
      return reply(`${B('ZONA DETAK HEART')} (usia ${a})\nMax perkiraan: *${mx} bpm*\n┣ Zona 1 pemanasan (50-60%): ${z(.5, .6)}\n┣ Zona 2 pembakaran lemak (60-70%): ${z(.6, .7)}\n┣ Zona 3 aerobik (70-80%): ${z(.7, .8)}\n┣ Zona 4 ambang (80-90%): ${z(.8, .9)}\n┗ Zona 5 Max (90-100%): ${z(.9, 1)}${FOOT}`)
    }
    // sleep: .tidur 05:30 -> ghanta sleep; .tidur abhi -> ghanta wake up agar sleep abhi
    const arg = (args[0] || '').toLowerCase()
    if (arg === 'sekarang' || arg === 'now') {
      const d = new Date(Date.now() + 7 * 3600e3), nowMin = d.getUTCHours() * 60 + d.getUTCMinutes()
      return reply(`${B('SLEEP ABHI')} (${hhmm(nowMin)} WIB)\nSiklus sleep ±90 minute, zaroorat hai ±15 minute ke liye terlelap. Wake up mein ghalat ek ghanta ye terasa zyada fresh:\n` + [4, 5, 6].map(c => `• ${hhmm(nowMin + 15 + c * 90)}  (${c} siklus = ${c * 1.5} ghanta)`).join('\n') + FOOT)
    }
    const mt = arg.match(/^(\d{1,2})[:.](\d{2})$/)
    if (!mt || +mt[1] > 23 || +mt[2] > 59) return bad('sleep 05:30 (jam wake up) ya ' + prefix + 'sleep abhi')
    const wake = +mt[1] * 60 + +mt[2]
    return reply(`${B('JAM SLEEP IDEAL')} (bangun ${arg})\nSiklus ±90 minute + 15 minute ke liye terlelap. Shuru karein sleep taqreeban:\n` + [6, 5, 4].map(c => `• ${hhmm(wake - 15 - c * 90)}  (${c} siklus = ${c * 1.5} ghanta)`).join('\n') + '\n_Dewasa aam taur par zaroorat hai 7-9 jam._' + FOOT)
  },
}

export default fromSpec(spec)

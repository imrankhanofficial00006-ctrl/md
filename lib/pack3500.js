// cr: Abdul MD
// lib/pack3500.js — Fast Shared Engine for Abdul MD 3500+ Expansion Pack (Shayari, Study, Lifestyle, Tools, Fun, Games, Islam, AI, RPG)
'use strict'

const crypto = require('crypto')
const axios = require('axios')

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const fmtBox = (title, bodyLines, footer = '') => [
  `╭───「 ${title} 」───╮`,
  ...bodyLines.map((l) => `│ ${l}`),
  ...(footer ? ['├────────────────────────────────────┤', `│ ${footer}`] : []),
  '╰────────────────────────────────────╯'
].join('\n')

function hashScore(seed, salt, min = 0, max = 100) {
  const h = crypto.createHash('md5').update(String(seed || 'user') + ':' + salt).digest()
  const n = h.readUInt32BE(0)
  return min + (n % (max - min + 1))
}

function numsFrom(args) {
  return (args || []).map((a) => parseFloat(String(a).replace(/,/g, ''))).filter((n) => Number.isFinite(n))
}

function runListCard(title, items, footer) {
  const chosen = Array.isArray(items) ? pick(items) : String(items)
  const lines = String(chosen).split('\n')
  return fmtBox(title, lines, footer)
}

function runGuideCard(title, sections, footer = '✦ Abdul MD Knowledge Hub') {
  const lines = Array.isArray(sections) ? sections : String(sections).split('\n')
  return fmtBox(title, lines, footer)
}

// ---------- LIVE CALCULATORS (Study, Math, Physics, Finance, Fitness) ----------
function runCalc(kind, args, text, prefix, cmd) {
  const p = prefix || '.'
  const n = numsFrom(args)
  const raw = (text || '').trim()
  const need = (u) => `⚠️ Sahi values likhein.\n*Misaal:* \`${p}${cmd} ${u}\``

  switch (kind) {
    case 'ohm': {
      if (n.length < 2) return need('12 4  (Voltage V, Resistance Ω)')
      const [v, r] = n
      if (r === 0) return '❌ Resistance 0 nahi ho sakti.'
      const i = v / r, pw = v * i
      return fmtBox('⚡ *OHM LAW CALCULATOR*', [`Voltage (V): ${v} V`, `Resistance (R): ${r} Ω`, `Current (I = V/R): *${i.toFixed(4)} A*`, `Power (P = V×I): *${pw.toFixed(4)} W*`])
    }
    case 'speed': {
      if (n.length < 2) return need('120 2  (Distance km, Time hr)')
      const [d, t] = n; if (t <= 0) return '❌ Time > 0 hona chahiye.'
      return fmtBox('🚗 *SPEED CALCULATOR*', [`Distance: ${d} km`, `Time: ${t} hr`, `Speed: *${(d / t).toFixed(2)} km/h* (${((d / t) / 3.6).toFixed(2)} m/s)`])
    }
    case 'force': {
      if (n.length < 2) return need('10 9.8  (Mass kg, Accel m/s²)')
      return fmtBox('⚙️ *FORCE (F = m×a)*', [`Mass: ${n[0]} kg`, `Acceleration: ${n[1]} m/s²`, `Force: *${(n[0] * n[1]).toFixed(3)} N*`])
    }
    case 'work': {
      if (n.length < 2) return need('50 10  (Force N, Distance m)')
      return fmtBox('🛠️ *WORK DONE (W = F×d)*', [`Force: ${n[0]} N`, `Distance: ${n[1]} m`, `Work: *${(n[0] * n[1]).toFixed(2)} Joules*`])
    }
    case 'power': {
      if (n.length < 2) return need('500 10  (Work J, Time s)')
      if (n[1] <= 0) return '❌ Time > 0 hona chahiye.'
      return fmtBox('🔋 *POWER (P = W/t)*', [`Work: ${n[0]} J`, `Time: ${n[1]} s`, `Power: *${(n[0] / n[1]).toFixed(2)} Watts*`])
    }
    case 'density': {
      if (n.length < 2) return need('100 25  (Mass g, Volume cm³)')
      if (n[1] <= 0) return '❌ Volume > 0 hona chahiye.'
      return fmtBox('🧪 *DENSITY (ρ = m/V)*', [`Mass: ${n[0]}`, `Volume: ${n[1]}`, `Density: *${(n[0] / n[1]).toFixed(4)}*`])
    }
    case 'pressure': {
      if (n.length < 2) return need('200 4  (Force N, Area m²)')
      if (n[1] <= 0) return '❌ Area > 0 hona chahiye.'
      return fmtBox('🌡️ *PRESSURE (P = F/A)*', [`Force: ${n[0]} N`, `Area: ${n[1]} m²`, `Pressure: *${(n[0] / n[1]).toFixed(3)} Pa*`])
    }
    case 'ke': {
      if (n.length < 2) return need('5 10  (Mass kg, Velocity m/s)')
      return fmtBox('🚀 *KINETIC ENERGY (½mv²)*', [`Mass: ${n[0]} kg`, `Velocity: ${n[1]} m/s`, `KE: *${(0.5 * n[0] * n[1] * n[1]).toFixed(2)} J*`])
    }
    case 'pe': {
      if (n.length < 2) return need('10 5  (Mass kg, Height m)')
      const g = n[2] || 9.81
      return fmtBox('🏔️ *POTENTIAL ENERGY (mgh)*', [`Mass: ${n[0]} kg`, `Height: ${n[1]} m`, `g: ${g} m/s²`, `PE: *${(n[0] * g * n[1]).toFixed(2)} J*`])
    }
    case 'temp': {
      if (n.length < 1) return need('37 c  (ya 98.6 f / 300 k)')
      const v = n[0], u = (args[1] || 'c').toLowerCase()
      const c = u.startsWith('f') ? (v - 32) * 5 / 9 : u.startsWith('k') ? v - 273.15 : v
      return fmtBox('🌡️ *TEMPERATURE CONVERTER*', [`Celsius: *${c.toFixed(2)} °C*`, `Fahrenheit: *${(c * 9 / 5 + 32).toFixed(2)} °F*`, `Kelvin: *${(c + 273.15).toFixed(2)} K*`])
    }
    case 'areacircle': {
      if (n.length < 1) return need('7  (Radius)')
      const r = n[0]
      return fmtBox('⭕ *CIRCLE CALCULATOR*', [`Radius: ${r}`, `Area (πr²): *${(Math.PI * r * r).toFixed(3)}*`, `Circumference (2πr): *${(2 * Math.PI * r).toFixed(3)}*`])
    }
    case 'areatriangle': {
      if (n.length < 2) return need('10 6  (Base, Height)')
      return fmtBox('🔺 *TRIANGLE AREA*', [`Base: ${n[0]}`, `Height: ${n[1]}`, `Area: *${(0.5 * n[0] * n[1]).toFixed(3)}*`])
    }
    case 'arearect': {
      if (n.length < 2) return need('12 8  (Length, Width)')
      return fmtBox('📐 *RECTANGLE CALCULATOR*', [`Length: ${n[0]}`, `Width: ${n[1]}`, `Area: *${(n[0] * n[1]).toFixed(2)}*`, `Perimeter: *${(2 * (n[0] + n[1])).toFixed(2)}*`])
    }
    case 'volcube': {
      if (n.length < 1) return need('5  (Side length)')
      const s = n[0]
      return fmtBox('🧊 *CUBE CALCULATOR*', [`Side: ${s}`, `Volume (a³): *${(s ** 3).toFixed(2)}*`, `Surface Area (6a²): *${(6 * s * s).toFixed(2)}*`])
    }
    case 'volsphere': {
      if (n.length < 1) return need('5  (Radius)')
      const r = n[0]
      return fmtBox('🌐 *SPHERE CALCULATOR*', [`Radius: ${r}`, `Volume: *${((4 / 3) * Math.PI * r ** 3).toFixed(3)}*`, `Surface Area: *${(4 * Math.PI * r * r).toFixed(3)}*`])
    }
    case 'volcyl': {
      if (n.length < 2) return need('4 10  (Radius, Height)')
      const [r, h] = n
      return fmtBox('🥫 *CYLINDER CALCULATOR*', [`Radius: ${r}, Height: ${h}`, `Volume (πr²h): *${(Math.PI * r * r * h).toFixed(3)}*`, `Surface Area: *${(2 * Math.PI * r * (r + h)).toFixed(3)}*`])
    }
    case 'pythagoras': {
      if (n.length < 2) return need('3 4  (Side a, Side b)')
      return fmtBox('📐 *PYTHAGORAS (a² + b² = c²)*', [`a = ${n[0]}, b = ${n[1]}`, `Hypotenuse (c) = *${Math.hypot(n[0], n[1]).toFixed(4)}*`])
    }
    case 'quadratic': {
      if (n.length < 3) return need('1 -5 6  (a b c for ax²+bx+c=0)')
      const [a, b, c] = n
      if (a === 0) return '❌ a = 0 nahi ho sakta.'
      const d = b * b - 4 * a * c
      if (d < 0) {
        const re = (-b / (2 * a)).toFixed(3), im = (Math.sqrt(-d) / (2 * a)).toFixed(3)
        return fmtBox('📈 *QUADRATIC SOLVER*', [`Equation: ${a}x² + ${b}x + ${c} = 0`, `Discriminant: ${d} (Complex)`, `x₁ = *${re} + ${im}i*`, `x₂ = *${re} - ${im}i*`])
      }
      const x1 = ((-b + Math.sqrt(d)) / (2 * a)).toFixed(4), x2 = ((-b - Math.sqrt(d)) / (2 * a)).toFixed(4)
      return fmtBox('📈 *QUADRATIC SOLVER*', [`Equation: ${a}x² + ${b}x + ${c} = 0`, `Discriminant: ${d}`, `x₁ = *${x1}*`, `x₂ = *${x2}*`])
    }
    case 'factorial': {
      if (n.length < 1 || n[0] < 0 || n[0] > 170) return need('10 (0 se 170 nahi integer)')
      const k = Math.floor(n[0]); let f = 1n; for (let i = 2n; i <= BigInt(k); i++) f *= i
      return fmtBox('❗ *FACTORIAL CALCULATOR*', [`${k}! = *${f.toString().slice(0, 350)}*`])
    }
    case 'fibonacci': {
      const k = Math.min(40, Math.max(1, Math.floor(n[0] || 10)))
      const seq = [0, 1]; while (seq.length < k) seq.push(seq[seq.length - 1] + seq[seq.length - 2])
      return fmtBox('🌀 *FIBONACCI SEQUENCE*', [`First ${k} terms:`, seq.slice(0, k).join(', ')])
    }
    case 'primecheck': {
      if (n.length < 1) return need('97')
      const x = Math.floor(n[0])
      let isP = x >= 2
      for (let i = 2; i * i <= x && isP; i++) if (x % i === 0) isP = false
      return fmtBox('🔢 *PRIME CHECKER*', [`Number: *${x}*`, `Result: ${isP ? '✅ Prime Number hai!' : '❌ Prime Number nahi hai.'}`])
    }
    case 'gcdlcm': {
      if (n.length < 2) return need('24 36')
      const a = Math.abs(Math.floor(n[0])), b = Math.abs(Math.floor(n[1]))
      const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y))
      const g = gcd(a, b) || 1
      return fmtBox('➗ *GCD & LCM CALCULATOR*', [`Numbers: ${a}, ${b}`, `GCD (HCF): *${g}*`, `LCM: *${(a * b) / g}*`])
    }
    case 'percent': {
      if (n.length < 2) return need('25 800  (25% of 800)')
      return fmtBox('📊 *PERCENTAGE CALCULATOR*', [`${n[0]}% of ${n[1]} = *${((n[0] / 100) * n[1]).toFixed(2)}*`, `${n[0]} out of ${n[1]} = *${((n[0] / (n[1] || 1)) * 100).toFixed(2)}%*`])
    }
    case 'compound': {
      if (n.length < 3) return need('10000 10 5  (Principal, Rate%, Years)')
      const [P, r, t] = n; const A = P * Math.pow(1 + r / 100, t)
      return fmtBox('💰 *COMPOUND INTEREST*', [`Principal: ${P}`, `Rate: ${r}% | Years: ${t}`, `Final Amount: *${A.toFixed(2)}*`, `Total Interest: *${(A - P).toFixed(2)}*`])
    }
    case 'simpleint': {
      if (n.length < 3) return need('10000 10 3  (Principal, Rate%, Years)')
      const [P, r, t] = n; const si = (P * r * t) / 100
      return fmtBox('💵 *SIMPLE INTEREST*', [`Principal: ${P}`, `Interest: *${si.toFixed(2)}*`, `Total Payable: *${(P + si).toFixed(2)}*`])
    }
    case 'tip': {
      if (n.length < 1) return need('2500 10 4  (Bill, Tip%, People)')
      const bill = n[0], tipP = n[1] ?? 10, ppl = Math.max(1, Math.floor(n[2] || 1))
      const tip = bill * (tipP / 100), tot = bill + tip
      return fmtBox('🧾 *BILL & TIP SPLIT*', [`Bill: ${bill} | Tip (${tipP}%): ${tip.toFixed(2)}`, `Total: *${tot.toFixed(2)}*`, `Per Person (${ppl}): *${(tot / ppl).toFixed(2)}*`])
    }
    case 'age': {
      if (!raw) return need('2004-05-15  (YYYY-MM-DD)')
      const dob = new Date(raw); if (isNaN(dob.getTime())) return need('2004-05-15')
      const diff = Date.now() - dob.getTime()
      const yrs = Math.floor(diff / (365.25 * 86400000))
      const days = Math.floor(diff / 86400000)
      return fmtBox('🎂 *AGE CALCULATOR*', [`DOB: ${dob.toISOString().slice(0, 10)}`, `Age: *${yrs} saal*`, `Total Days Lived: *${days.toLocaleString()} din*`])
    }
    case 'gpa': {
      if (!n.length) return need('3.7 3.3 4.0 3.0  (Subject GPAs)')
      const avg = n.reduce((a, b) => a + b, 0) / n.length
      return fmtBox('🎓 *GPA / CGPA CALCULATOR*', [`Subjects: ${n.length}`, `Average GPA: *${avg.toFixed(2)} / 4.00*`, `Grade Status: ${avg >= 3.5 ? '🌟 Dean List / Excellent' : avg >= 3.0 ? '✅ Good' : '📘 Keep Improving'}`])
    }
    case 'unitlen': {
      if (n.length < 1) return need('5 km  (m / km / cm / inch / ft / mile)')
      const v = n[0], u = (args[1] || 'm').toLowerCase()
      const toM = { m: 1, km: 1000, cm: 0.01, mm: 0.001, inch: 0.0254, in: 0.0254, ft: 0.3048, mile: 1609.34 }
      const m = v * (toM[u] || 1)
      return fmtBox('📏 *LENGTH CONVERTER*', [`Meters: *${m.toFixed(4)} m*`, `Kilometers: *${(m / 1000).toFixed(5)} km*`, `Feet: *${(m / 0.3048).toFixed(3)} ft*`, `Inches: *${(m / 0.0254).toFixed(2)} in*`, `Miles: *${(m / 1609.34).toFixed(5)} mi*`])
    }
    case 'unitmass': {
      if (n.length < 1) return need('70 kg  (kg / g / lb / oz)')
      const v = n[0], u = (args[1] || 'kg').toLowerCase()
      const toKg = { kg: 1, g: 0.001, lb: 0.453592, lbs: 0.453592, oz: 0.0283495 }
      const kg = v * (toKg[u] || 1)
      return fmtBox('⚖️ *MASS / WEIGHT CONVERTER*', [`Kilograms: *${kg.toFixed(3)} kg*`, `Grams: *${(kg * 1000).toFixed(1)} g*`, `Pounds: *${(kg / 0.453592).toFixed(3)} lb*`, `Ounces: *${(kg / 0.0283495).toFixed(2)} oz*`])
    }
    case 'unitdata': {
      if (n.length < 1) return need('2 gb  (kb / mb / gb / tb)')
      const v = n[0], u = (args[1] || 'mb').toLowerCase()
      const toMB = { kb: 1 / 1024, mb: 1, gb: 1024, tb: 1024 * 1024 }
      const mb = v * (toMB[u] || 1)
      return fmtBox('💾 *DATA SIZE CONVERTER*', [`KB: *${(mb * 1024).toFixed(2)} KB*`, `MB: *${mb.toFixed(2)} MB*`, `GB: *${(mb / 1024).toFixed(4)} GB*`, `TB: *${(mb / (1024 * 1024)).toFixed(6)} TB*`])
    }
    case 'hex2dec': return !raw ? need('FF') : fmtBox('🔢 *HEX → DECIMAL*', [`Hex: ${raw.toUpperCase()}`, `Decimal: *${parseInt(raw, 16)}*`])
    case 'dec2hex': return n.length < 1 ? need('255') : fmtBox('🔢 *DECIMAL → HEX*', [`Decimal: ${Math.floor(n[0])}`, `Hex: *0x${Math.floor(n[0]).toString(16).toUpperCase()}*`])
    case 'bin2dec': return !raw ? need('101101') : fmtBox('💻 *BINARY → DECIMAL*', [`Binary: ${raw}`, `Decimal: *${parseInt(raw, 2)}*`])
    case 'dec2bin': return n.length < 1 ? need('45') : fmtBox('💻 *DECIMAL → BINARY*', [`Decimal: ${Math.floor(n[0])}`, `Binary: *${Math.floor(n[0]).toString(2)}*`])
    case 'oct2dec': return !raw ? need('755') : fmtBox('🔢 *OCTAL → DECIMAL*', [`Octal: ${raw}`, `Decimal: *${parseInt(raw, 8)}*`])
    case 'roman': {
      if (n.length < 1 || n[0] < 1 || n[0] > 3999) return need('2026  (1–3999)')
      let num = Math.floor(n[0]), res = ''
      const vals = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]
      for (const [v, s] of vals) while (num >= v) { res += s; num -= v }
      return fmtBox('🏛️ *ROMAN NUMERALS*', [`Number: ${Math.floor(n[0])}`, `Roman: *${res}*`])
    }
    case 'wordcount': {
      if (!raw) return need('Apna text yahan likhein')
      const words = raw.split(/\s+/).filter(Boolean).length
      const lines = raw.split(/\n/).length
      return fmtBox('📝 *WORD & CHAR COUNTER*', [`Words: *${words}*`, `Characters: *${raw.length}*`, `No Spaces: *${raw.replace(/\s/g, '').length}*`, `Lines: *${lines}*`])
    }
    case 'bmr': {
      if (n.length < 3) return need('70 175 22 m  (Weight kg, Height cm, Age, m/f)')
      const [w, h, a] = n; const isF = (args[3] || 'm').toLowerCase().startsWith('f')
      const bmr = 10 * w + 6.25 * h - 5 * a + (isF ? -161 : 5)
      return fmtBox('🔥 *BMR CALCULATOR*', [`Weight: ${w} kg | Height: ${h} cm | Age: ${a}`, `Daily Resting BMR: *${Math.round(bmr)} kcal/day*`, `Sedentary TDEE: *${Math.round(bmr * 1.2)} kcal/day*`, `Active TDEE: *${Math.round(bmr * 1.55)} kcal/day*`])
    }
    case 'water': {
      if (n.length < 1) return need('70  (Weight in kg)')
      const liters = (n[0] * 0.033).toFixed(2)
      return fmtBox('💧 *DAILY WATER INTAKE*', [`Weight: ${n[0]} kg`, `Recommended Water: *${liters} Liters/day* (~${Math.ceil(liters * 4)} glasses)`])
    }
    case 'idealweight': {
      if (n.length < 1) return need('175 m  (Height cm, m/f)')
      const h = n[0], isF = (args[1] || 'm').toLowerCase().startsWith('f')
      const inchesOver5ft = Math.max(0, (h / 2.54) - 60)
      const ideal = (isF ? 45.5 : 50) + 2.3 * inchesOver5ft
      return fmtBox('⚖️ *IDEAL BODY WEIGHT*', [`Height: ${h} cm`, `Ideal Weight: *${ideal.toFixed(1)} kg* (Range: ${(ideal - 4).toFixed(1)} – ${(ideal + 4).toFixed(1)} kg)`])
    }
    case 'macros': {
      const cal = n[0] || 2000
      return fmtBox('🥗 *DAILY MACRO SPLIT*', [`Calories: *${cal} kcal*`, `Protein (30%): *${Math.round((cal * 0.3) / 4)} g*`, `Carbs (45%): *${Math.round((cal * 0.45) / 4)} g*`, `Healthy Fats (25%): *${Math.round((cal * 0.25) / 9)} g*`])
    }
    case 'sleepcycle': {
      const wake = (args[0] || '07:00').split(':').map(Number)
      const h = wake[0] || 7, m = wake[1] || 0
      const base = h * 60 + m
      const fmtT = (mins) => { const x = ((mins % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` }
      return fmtBox('😴 *SLEEP CYCLE PLANNER*', [`Wake-up target: *${fmtT(base)}*`, `6 cycles (9h): *${fmtT(base - 555)}*`, `5 cycles (7.5h — Best): *${fmtT(base - 465)}*`, `4 cycles (6h): *${fmtT(base - 375)}*`])
    }
    case 'emi': {
      if (n.length < 3) return need('500000 12 24  (Loan, Annual Rate%, Months)')
      const [P, ann, m] = n, r = ann / 12 / 100
      const emi = r === 0 ? P / m : (P * r * Math.pow(1 + r, m)) / (Math.pow(1 + r, m) - 1)
      return fmtBox('🏦 *LOAN EMI CALCULATOR*', [`Loan: ${P} | Rate: ${ann}% | Months: ${m}`, `Monthly EMI: *${emi.toFixed(2)}*`, `Total Payable: *${(emi * m).toFixed(2)}*`, `Total Interest: *${(emi * m - P).toFixed(2)}*`])
    }
    case 'profit': {
      if (n.length < 2) return need('1200 1800  (Cost Price, Selling Price)')
      const [cp, sp] = n, prof = sp - cp
      return fmtBox('📈 *PROFIT & MARGIN*', [`Cost: ${cp} | Selling: ${sp}`, `${prof >= 0 ? 'Profit' : 'Loss'}: *${prof.toFixed(2)}*`, `Profit Margin: *${((prof / (sp || 1)) * 100).toFixed(2)}%*`, `Markup: *${((prof / (cp || 1)) * 100).toFixed(2)}%*`])
    }
    case 'roi': {
      if (n.length < 2) return need('50000 75000  (Invested, Returned)')
      const roi = ((n[1] - n[0]) / (n[0] || 1)) * 100
      return fmtBox('💹 *ROI CALCULATOR*', [`Invested: ${n[0]}`, `Returned: ${n[1]}`, `Net Gain: *${(n[1] - n[0]).toFixed(2)}*`, `ROI: *${roi.toFixed(2)}%*`])
    }
    case 'breakeven': {
      if (n.length < 3) return need('100000 500 300  (FixedCost, PricePerUnit, VarCostPerUnit)')
      const margin = n[1] - n[2]; if (margin <= 0) return '❌ Selling price variable cost se zyada honi chahiye.'
      return fmtBox('⚖️ *BREAK-EVEN POINT*', [`Fixed Cost: ${n[0]}`, `Margin/Unit: ${margin}`, `Units Needed: *${Math.ceil(n[0] / margin)} units*`])
    }
    case 'vat': {
      if (n.length < 1) return need('10000 18  (Amount, Tax%)')
      const amt = n[0], rate = n[1] ?? 18, tax = amt * (rate / 100)
      return fmtBox('🧾 *TAX / GST CALCULATOR*', [`Base Amount: ${amt}`, `GST (${rate}%): *${tax.toFixed(2)}*`, `Grand Total: *${(amt + tax).toFixed(2)}*`])
    }
    case 'zakat': {
      if (n.length < 1) return need('500000  (Total Eligible Savings PKR)')
      const z = n[0] * 0.025
      return fmtBox('🕌 *ZAKAT CALCULATOR (2.5%)*', [`Total Savings: *Rs. ${n[0].toLocaleString()}*`, `Zakat Payable (2.5%): *Rs. ${Math.round(z).toLocaleString()}*`, '_Note: Nisab (Chandi 52.5 tola / Sona 7.5 tola) ke mutabiq check karein._'])
    }
    default:
      return fmtBox('🧮 *CALCULATOR*', ['Sahi values daalein aur dobara try karein.'])
  }
}

// ---------- LIVE STRING / DEV / CRYPTO TOOLS ----------
const MORSE = { A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.',' ':'/' }
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

function runTool(kind, args, text, prefix, cmd) {
  const p = prefix || '.'
  const t = (text || '').trim()
  const need = (u) => `⚠️ Input dein.\n*Misaal:* \`${p}${cmd} ${u}\``

  switch (kind) {
    case 'slugify': return !t ? need('Abdul MD Bot 2026!') : `🔗 *Slug:* \`${t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}\``
    case 'camelcase': return !t ? need('hello world bot') : `🐫 *camelCase:* \`${t.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase())}\``
    case 'snakecase': return !t ? need('Hello World Bot') : `🐍 *snake_case:* \`${t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}\``
    case 'kebabcase': return !t ? need('Hello World Bot') : `🍢 *kebab-case:* \`${t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}\``
    case 'titlecase': return !t ? need('abdul md whatsapp bot') : `✨ *Title Case:* ${t.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())}`
    case 'swapcase': return !t ? need('Abdul MD') : `🔄 *SwapCase:* ${[...t].map((c) => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('')}`
    case 'reversewords': return !t ? need('Pakistan Zindabad') : `🔁 *Reversed Words:* ${t.split(/\s+/).reverse().join(' ')}`
    case 'sortlines': return !t ? need('mango, apple, banana') : `📶 *Sorted:*\n${t.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).sort((a, b) => a.localeCompare(b)).join('\n')}`
    case 'dedupelines': return !t ? need('a, b, a, c, b') : `🧹 *Unique Items:*\n${[...new Set(t.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean))].join('\n')}`
    case 'countvowels': {
      if (!t) return need('Abdul MD Bot')
      const v = (t.match(/[aeiou]/gi) || []).length, c = (t.match(/[bcdfghjklmnpqrstvwxyz]/gi) || []).length
      return fmtBox('🔤 *VOWEL & CONSONANT COUNT*', [`Vowels: *${v}*`, `Consonants: *${c}*`, `Digits: *${(t.match(/\d/g) || []).length}*`])
    }
    case 'extracturls': {
      if (!t) return need('Visit https://example.com')
      const found = t.match(/https?:\/\/[^\s]+/gi) || []
      return found.length ? `🔗 *Extracted URLs (${found.length}):*\n${found.join('\n')}` : '❌ Koi URL nahi mila.'
    }
    case 'extractemails': {
      if (!t) return need('Contact info@abdulmd.com')
      const found = t.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []
      return found.length ? `📧 *Extracted Emails (${found.length}):*\n${found.join('\n')}` : '❌ Koi email nahi mila.'
    }
    case 'extractnums': {
      if (!t) return need('Order 450 items for Rs 9200')
      const found = t.match(/-?\d+(\.\d+)?/g) || []
      return found.length ? `🔢 *Extracted Numbers:* ${found.join(', ')}` : '❌ Koi number nahi mila.'
    }
    case 'jsonpretty': {
      if (!t) return need('{"bot":"Abdul MD","ok":true}')
      try { return '```json\n' + JSON.stringify(JSON.parse(t), null, 2) + '\n```' } catch (e) { return '❌ Invalid JSON: ' + e.message }
    }
    case 'jsonmini': {
      if (!t) return need('{ "a": 1, "b": 2 }')
      try { return '`' + JSON.stringify(JSON.parse(t)) + '`' } catch (e) { return '❌ Invalid JSON: ' + e.message }
    }
    case 'urlencode': return !t ? need('hello world & test') : `🌐 *URL Encoded:*\n\`${encodeURIComponent(t)}\``
    case 'urldecode': {
      if (!t) return need('hello%20world')
      try { return `🌐 *URL Decoded:*\n${decodeURIComponent(t)}` } catch { return '❌ Invalid URL encoding.' }
    }
    case 'htmlencode': return !t ? need('<b>Hello</b>') : `🏷️ *HTML Escaped:*\n\`${t.replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]))}\``
    case 'htmldecode': return !t ? need('&lt;b&gt;Hi&lt;/b&gt;') : `🏷️ *HTML Decoded:*\n${t.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'")}`
    case 'rot13': return !t ? need('Hello Abdul MD') : `🔐 *ROT13:* ${t.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26))}`
    case 'caesar': {
      if (!t) return need('3 Hello World')
      const shift = parseInt(args[0], 10) || 3
      const msg = isNaN(parseInt(args[0], 10)) ? t : args.slice(1).join(' ')
      const out = msg.replace(/[a-zA-Z]/g, (c) => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + shift + 260) % 26) + b) })
      return `🛡️ *Caesar (+${shift}):* ${out}`
    }
    case 'morseenc': return !t ? need('SOS ABDUL') : `📡 *Morse:* \`${t.toUpperCase().split('').map((c) => MORSE[c] || c).join(' ')}\``
    case 'morsedec': return !t ? need('... --- ...') : `📡 *Decoded:* ${t.split(/\s+/).map((c) => MORSE_REV[c] || '?').join('')}`
    case 'uuid': return `🆔 *UUID v4:*\n\`${crypto.randomUUID()}\``
    case 'nanoid': return `🔑 *NanoID (16):*\n\`${crypto.randomBytes(12).toString('base64url').slice(0, 16)}\``
    case 'passstrength': {
      if (!t) return need('MyP@ssw0rd2026!')
      let sc = 0; if (t.length >= 8) sc += 25; if (t.length >= 12) sc += 15; if (/[a-z]/.test(t)) sc += 15; if (/[A-Z]/.test(t)) sc += 15; if (/\d/.test(t)) sc += 15; if (/[^A-Za-z0-9]/.test(t)) sc += 15
      const lbl = sc >= 85 ? '🟢 Very Strong' : sc >= 60 ? '🟡 Medium' : '🔴 Weak'
      return fmtBox('🔐 *PASSWORD STRENGTH*', [`Length: ${t.length} chars`, `Score: *${sc}/100*`, `Rating: *${lbl}*`])
    }
    case 'passgen2': {
      const len = Math.min(48, Math.max(8, parseInt(args[0], 10) || 16))
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*?'
      let out = ''; for (let i = 0; i < len; i++) out += chars[crypto.randomInt(chars.length)]
      return `🔐 *Strong Password (${len} chars):*\n\`${out}\``
    }
    case 'ipvalidate': {
      if (!t) return need('192.168.1.1')
      const ok = /^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$/.test(t)
      return `🌐 *IPv4 Check:* \`${t}\` → ${ok ? '✅ Valid IPv4' : '❌ Invalid IPv4'}`
    }
    case 'cidr': {
      if (!t.includes('/')) return need('192.168.1.0/24')
      const [ip, bitsStr] = t.split('/'); const bits = parseInt(bitsStr, 10)
      if (isNaN(bits) || bits < 0 || bits > 32) return '❌ Prefix 0 se 32 ke darmiyan hona chahiye.'
      const total = Math.pow(2, 32 - bits), usable = bits <= 30 ? total - 2 : total
      return fmtBox('🌐 *CIDR SUBNET INFO*', [`Network: ${ip}/${bits}`, `Total IPs: *${total.toLocaleString()}*`, `Usable Hosts: *${usable.toLocaleString()}*`])
    }
    case 'epochnow': {
      const now = Date.now()
      return fmtBox('⏱️ *UNIX EPOCH NOW*', [`Seconds: \`${Math.floor(now / 1000)}\``, `Milliseconds: \`${now}\``, `ISO UTC: ${new Date(now).toISOString()}`])
    }
    case 'epoch2date': {
      if (!t) return need('1735689600')
      const ms = t.length <= 10 ? Number(t) * 1000 : Number(t)
      const d = new Date(ms); if (isNaN(d.getTime())) return '❌ Invalid timestamp.'
      return fmtBox('📅 *EPOCH → DATE*', [`UTC: ${d.toUTCString()}`, `PKT (UTC+5): ${d.toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`])
    }
    case 'date2epoch': {
      const d = t ? new Date(t) : new Date(); if (isNaN(d.getTime())) return need('2026-12-31')
      return fmtBox('⏱️ *DATE → EPOCH*', [`Date: ${d.toISOString()}`, `Epoch (sec): \`${Math.floor(d.getTime() / 1000)}\``])
    }
    case 'daysbetween': {
      if (args.length < 2) return need('2026-01-01 2026-12-31')
      const d1 = new Date(args[0]), d2 = new Date(args[1])
      if (isNaN(d1) || isNaN(d2)) return need('2026-01-01 2026-12-31')
      const days = Math.abs(Math.round((d2 - d1) / 86400000))
      return fmtBox('📆 *DAYS BETWEEN DATES*', [`From: ${args[0]} → To: ${args[1]}`, `Difference: *${days} days* (${(days / 7).toFixed(1)} weeks)`])
    }
    case 'leapyear': {
      const y = parseInt(args[0], 10) || new Date().getFullYear()
      const ok = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0)
      return `📅 *${y}* → ${ok ? '✅ Leap Year hai (366 din)!' : '❌ Normal Year hai (365 din).'}`
    }
    case 'dayofweek': {
      const d = t ? new Date(t) : new Date(); if (isNaN(d)) return need('2026-08-14')
      return `📅 *${d.toISOString().slice(0, 10)}* → *${d.toLocaleDateString('en-US', { weekday: 'long' })}*`
    }
    case 'hexcolor': {
      const hex = '#' + crypto.randomBytes(3).toString('hex').toUpperCase()
      const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16)
      return fmtBox('🎨 *RANDOM COLOR*', [`HEX: \`${hex}\``, `RGB: \`rgb(${r}, ${g}, ${b})\``])
    }
    case 'rgb2hex': {
      const n = numsFrom(args); if (n.length < 3) return need('255 128 0')
      const hex = '#' + n.slice(0, 3).map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase()
      return `🎨 *RGB → HEX:* \`${hex}\``
    }
    case 'hex2rgb': {
      const c = t.replace('#', ''); if (!/^[0-9a-f]{6}$/i.test(c)) return need('#FF8800')
      return `🎨 *HEX → RGB:* \`rgb(${parseInt(c.slice(0,2),16)}, ${parseInt(c.slice(2,4),16)}, ${parseInt(c.slice(4,6),16)})\``
    }
    case 'lorem': {
      const count = Math.min(5, Math.max(1, parseInt(args[0], 10) || 2))
      const p1 = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'
      return Array(count).fill(p1).join('\n\n')
    }
    case 'csv2json': {
      if (!t.includes('\n')) return need('name,age\nAli,22\nSara,20')
      const lines = t.split('\n').map((l) => l.trim()).filter(Boolean)
      const hdr = lines[0].split(',').map((s) => s.trim())
      const rows = lines.slice(1).map((l) => { const cols = l.split(','); return Object.fromEntries(hdr.map((h, i) => [h, (cols[i] || '').trim()])) })
      return '```json\n' + JSON.stringify(rows, null, 2) + '\n```'
    }
    case 'palindrome': {
      if (!t) return need('madam')
      const clean = t.toLowerCase().replace(/[^a-z0-9]/g, '')
      const ok = clean === [...clean].reverse().join('')
      return `🔁 *"${t}"* → ${ok ? '✅ Palindrome hai!' : '❌ Palindrome nahi hai.'}`
    }
    case 'anagram': {
      if (args.length < 2) return need('listen silent')
      const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '').split('').sort().join('')
      const ok = norm(args[0]) === norm(args[1])
      return `🔤 *"${args[0]}" & "${args[1]}"* → ${ok ? '✅ Anagrams hain!' : '❌ Anagrams nahi hain.'}`
    }
    default:
      return fmtBox('🧰 *TOOL*', ['Input dein aur dobara try karein.'])
  }
}

// ---------- INTERACTIVE FUN METERS & MINI-GAMES ----------
function runFun(kind, args, text, sender) {
  const target = (text || '').trim() || 'Aap'
  switch (kind) {
    case 'roll20': return `🎲 *D20 Dice Roll:* **${crypto.randomInt(1, 21)}** / 20`
    case 'roll100': return `🎲 *D100 Roll:* **${crypto.randomInt(1, 101)}** / 100`
    case 'flip3': return `🪙 *3 Coin Flips:* ${[0,1,2].map(() => crypto.randomInt(2) ? 'Heads 🟡' : 'Tails ⚪').join(' | ')}`
    case 'magicball': {
      const ans = ['✅ Bilkul Haan!', '🌟 100% Confirm!', '🤔 Shayad, waqt batayega.', '⏳ Abhi intezar karein.', '❌ Nahi, bilkul nahi.', '🔥 Bohat jaldi acha hoga!', '⚠️ Thora soch samajh kar faisla karein.', '💎 Haan, qismat aap ke sath hai!']
      return fmtBox('🎱 *MAGIC 8-BALL*', [`Sawal: ${text || 'Kya hoga?'}`, `Jawab: *${pick(ans)}*`])
    }
    case 'love': {
      const parts = (text || '').split(/\+|&|,|\band\b/i).map((s) => s.trim()).filter(Boolean)
      const a = parts[0] || 'Aap', b = parts[1] || 'Crush'
      const pct = hashScore(a.toLowerCase() + b.toLowerCase(), 'love', 10, 100)
      const bar = '❤️'.repeat(Math.round(pct / 20)) + '🤍'.repeat(5 - Math.round(pct / 20))
      return fmtBox('💘 *LOVE PERCENTAGE*', [`${a} ❤️ ${b}`, `Score: *${pct}%* ${bar}`, pct > 80 ? '🔥 Soulmates!' : pct > 50 ? '💞 Cute Couple!' : '😅 Dosti zyada achi hai!'])
    }
    case 'ship': {
      const parts = (text || '').split(/\s+/).filter(Boolean)
      const a = parts[0] || 'Ali', b = parts[1] || 'Zara'
      const ship = a.slice(0, Math.ceil(a.length / 2)) + b.slice(Math.floor(b.length / 2))
      return fmtBox('💞 *COUPLE SHIP NAME*', [`${a} + ${b}`, `Ship Name: *${ship}* ✨`])
    }
    case 'meter': {
      const label = args.__label || 'Vibe'
      const pct = hashScore(target + sender, label, 5, 100)
      const bar = '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10))
      return fmtBox(`📊 *${label.toUpperCase()} METER*`, [`Target: *${target}*`, `Result: *${pct}%* [${bar}]`])
    }
    case 'slot': {
      const sym = ['🍒', '🍋', '🍇', '🍉', '🔔', '💎', '7️⃣']
      const r = [pick(sym), pick(sym), pick(sym)]
      const win = r[0] === r[1] && r[1] === r[2] ? '🎉 *JACKPOT! 3 MATCH!*' : (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) ? '✨ *Mini Win! 2 Match!*' : '😅 *Dobara Try Karein!*'
      return fmtBox('🎰 *SLOT SPIN*', [`[ ${r.join(' | ')} ]`, win])
    }
    case 'dicewar': {
      const u = crypto.randomInt(1, 7), bot = crypto.randomInt(1, 7)
      const res = u > bot ? '🏆 *Aap Jeet Gaye!*' : u < bot ? '🤖 *Bot Jeet Gaya!*' : '🤝 *Draw Ho Gaya!*'
      return fmtBox('🎲 *DICE WAR*', [`Aap ka Dice: *${u}*`, `Bot ka Dice: *${bot}*`, res])
    }
    case 'wheel': {
      const prizes = ['💎 +500 Bonus', '🎁 Mystery Gift', '👑 VIP Luck', '🍀 Double XP', '😅 Khali Haath', '🔥 Jackpot Spin', '🪙 +200 Coins']
      return fmtBox('🎡 *LUCKY WHEEL*', [`Wheel ruka: *${pick(prizes)}*`])
    }
    case 'scratch': {
      const p = pick(['🏆 GOLD TICKET!', '💎 SILVER PRIZE!', '🎟️ Free Try!', '😅 Better Luck Next Time!', '🌟 BONUS STARS!'])
      return fmtBox('🎫 *SCRATCH CARD*', [`Scratch Result: *${p}*`])
    }
    case 'treasure': {
      const p = pick(['👑 Royal Crown Mila!', '💰 1,000 Gold Coins!', '🗡️ Legendary Sword!', '💣 Booby Trap! Khali!', '💎 Rare Diamond!'])
      return fmtBox('🧰 *TREASURE BOX*', [`Box khola: *${p}*`])
    }
    case 'door': {
      const d = args[0] || pick(['1', '2', '3'])
      const out = pick(['🌟 Secret Paradise!', '💰 Khazana Mil Gaya!', '👻 Bhoot Nikal Aaya!', '🐉 Dragon Ki Gufa!', '🎉 Party Room!'])
      return fmtBox('🚪 *MYSTERY DOOR*', [`Aap ne Door #${d} khola:`, `*${out}*`])
    }
    case 'mathrush': {
      const a = crypto.randomInt(12, 95), b = crypto.randomInt(5, 45), op = pick(['+', '-', '×'])
      const ans = op === '+' ? a + b : op === '-' ? a - b : a * b
      return fmtBox('⚡ *MATH RUSH*', [`Solve fast: *${a} ${op} ${b} = ?*`, `_(Hidden Answer: ||${ans}||)_`])
    }
    case 'scramble': {
      const words = ['PAKISTAN', 'WHATSAPP', 'JAVASCRIPT', 'LAHORE', 'KARACHI', 'CRICKET', 'BIRYANI', 'INTERNET', 'COMPUTER', 'KEYBOARD', 'FOOTBALL', 'UNIVERSE', 'GALAXY', 'DIAMOND']
      const w = pick(words), scr = w.split('').sort(() => Math.random() - 0.5).join('')
      return fmtBox('🔤 *WORD SCRAMBLE*', [`Unscramble karein: *${scr}*`, `_(Hint: ${w[0]}...${w[w.length - 1]}, ${w.length} letters)_`])
    }
    default:
      return fmtBox('🎉 *FUN*', [target])
  }
}

// ---------- AI PROMPT RUNNER (Pollinations Free API + Safe Fallback) ----------
async function runAi(roleTitle, systemPrompt, userText, prefix, cmd) {
  const q = (userText || '').trim()
  if (!q) return `⚠️ Topic ya sawal likhein.\n*Misaal:* \`${prefix || '.'}${cmd} Pakistan tourism\``
  try {
    const r = await axios.post('https://gen.pollinations.ai/v1/chat/completions', {
      model: 'openai',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: q }
      ]
    }, { timeout: 25000 })
    const ans = r.data?.choices?.[0]?.message?.content?.trim()
    if (ans) return `╭───「 ${roleTitle} 」───╮\n\n${ans}\n\n╰──────────────────────────────╯`
  } catch {}
  return `⚠️ *${roleTitle}* server abhi busy hai, 5 second baad dobara try karein.`
}

module.exports = { pick, fmtBox, runListCard, runGuideCard, runCalc, runTool, runFun, runAi }

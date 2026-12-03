// cr: Abdul MD
// RPG inti: inventory, shop, khareedein, bechein, heal, eat, cook, craft, claim, bank/atm, rank, wagera.
const kit = require("../../lib/kit.js")
const { panel } = require("../../lib/uitext.js")
const { getTargets, userOf } = require("../../lib/utils.js")
const R = require("../../lib/adapter/rpg.js")
const { P, amt, give, bad, emo, rp, fmtN } = R

const RPG_CD = { claim: 86400000, hunt: 300000, mining: 300000, nebang: 300000, fishing: 300000, dungeon: 600000, petualang: 900000, nguli: 240000, mulung: 180000, warnet: 600000, warteg: 600000, berdagang: 1200000, berkebun: 1800000, merampok: 1800000, korupsi: 3600000 }
const bank = (c) => { const p = P(c.sender); R.regen(p); return { p, u: R.wallet(c.sender) } }
const ITEM_ALIAS = { kayu: 'wood', batu: 'rock', besi: 'iron', tali: 'string', emas: 'gold', sampah: 'trash', umpan: 'bait', fertilizer: 'Fertilizer', crate: 'common' }
const norm = (s) => { s = String(s || '').toLowerCase(); return ITEM_ALIAS[s] || s }

const specs = {
  inventory: { desc: 'Dekhein status, paise, item, Tool & Chest RPG aap', run: async (c) => {
    const { p, u } = bank(c)
    const items = Object.entries(p.items).filter(([k]) => !R.TOOLS[k])
    const sec = [
      { head: '🧍 *STATUS*', lines: [`${emo('health')} Health : ${p.health}/100 ${R.bar(p.health)}`, `${emo('Stamina')} Stamina : ${p.stamina}/100 ${R.bar(p.stamina)}`, `${emo('exp')} Exp : ${fmtN(u.exp)}`, `${emo('money')} Paise : ${rp(u.money)}`, `${emo('bank')} Bank : ${rp(u.bank)}  (ATM Lv.${p.atm})`] },
      { head: '⚒️ *TOOL*', lines: Object.keys(R.TOOLS).map((t) => `${emo(t)} ${t} : ${amt(p, t) ? `${p.dur[t] ?? R.TOOLS[t]}/${R.TOOLS[t]}` : '—'}`) },
      { head: '📦 *ITEM*', lines: items.length ? items.map(([k, n]) => `${emo(k)} ${k} : ${fmtN(n)}`) : ['(kosong) — mulai dengan .mining, .nebang, .fishing'] }
    ]
    return panel('RPG INVENTORY', sec, { tip: '.shop ke liye belanja • .sell sell karne ke liye • .craft banane ke liye Tool' })
  } },
  shop: { desc: 'Shop RPG: list qeemat Tool, Chest & Material', run: async (c) => panel('RPG SHOP', [
    { head: '🛒 *TOOL & ITEM*', lines: ['potion', 'sword', 'pickaxe', 'axe', 'fishingrod', 'armor', 'bait', 'pupuk'].map((k) => `${emo(k)} ${k} : ${rp(R.BUY[k])}`) },
    { head: '🎁 *CHEST (open karein ke sath .bukapeti)*', lines: ['common', 'uncommon', 'mythic', 'legendary'].map((k) => `${emo(k)} ${k} crate : ${rp(R.BUY[k])}`) }
  ], { tip: `Khareedein: ${c.prefix}khareedein <item> [Amount] • example ${c.prefix}khareedein potion 5` }) },
  buy: { desc: 'Khareedein item se Shop RPG', usage: '<item> [Amount]', example: 'potion 5', args: true, run: async (c) => {
    const item = norm(c.args[0]); const n = Math.max(1, Math.min(999, parseInt(c.args[1]) || 1))
    if (!(item in R.BUY)) throw bad(`Item nahi maujood hai Shop mein. Dekhein ${c.prefix}shop`)
    const u = R.wallet(c.sender); const cost = R.BUY[item] * n
    if (u.money < cost) throw bad(`Paise kam. Zaroorat hai ${rp(cost)}, aap ke paas hai ${rp(u.money)}.`)
    R.addMoney(c.sender, -cost); const p = P(c.sender)
    if (R.TOOLS[item]) { if (amt(p, item)) throw bad(`Aap ho chuka ke paas hai ${item}.`); give(p, item, 1); p.dur[item] = R.TOOLS[item]; R.addMoney(c.sender, cost - R.BUY[item]); R.st.save(); return `✅ Buying ${emo(item)} ${item} seharga ${rp(R.BUY[item])}` }
    give(p, item, n); R.st.save()
    return `✅ Buying ${emo(item)} ${item} x${n}\n💸 -${rp(cost)}`
  } },
  sell: { desc: 'Bechein nateeja tambang, Fish, Livestock, Fruit, wagera', usage: '<item|sab> [Amount]', example: 'Fish 5', run: async (c) => {
    const p = P(c.sender)
    const a0 = norm(c.args[0])
    if (!a0) return panel('RPG SELL', [{ head: '💰 *PRICE SELL KAREIN*', lines: Object.entries(R.SELL).map(([k, v]) => `${emo(k)} ${k} : ${rp(v)}`) }], { tip: `Misaal: ${c.prefix}bechein Fish 5 • ${c.prefix}bechein sab (bechein sab nateeja buruan)` })
    if (a0 === 'semua') {
      let tot = 0; const out = []
      for (const k of Object.keys(R.SELL)) { const n = amt(p, k); if (n && !['diamond', 'emerald', 'gold'].includes(k)) { tot += n * R.SELL[k]; out.push(`${emo(k)} ${k} x${n}`); give(p, k, -n) } }
      if (!tot) throw bad('Maujood nahi hai jo sell ho sakta hai (diamond/emerald/Gold zaroori sold manual).')
      R.addMoney(c.sender, tot); R.st.save()
      return panel('SELL KAREIN TAMAM', [{ head: '📦 *TERJUAL*', lines: out }, { head: '💰 *TOTAL*', lines: [`+${rp(tot)}`] }])
    }
    if (!(a0 in R.SELL)) throw bad('Item nahi kar sakte sold.')
    const n = c.args[1] === 'semua' ? amt(p, a0) : Math.max(1, parseInt(c.args[1]) || 1)
    if (amt(p, a0) < n || !n) throw bad(`${a0} aap nahi sirf (ke paas hai ${amt(p, a0)}).`)
    give(p, a0, -n); const tot = R.SELL[a0] * n; R.addMoney(c.sender, tot); R.st.save()
    return `✅ Selling ${emo(a0)} ${a0} x${n}\n💰 +${rp(tot)}`
  } },
  heal: { desc: 'Pulihkan health ke sath potion', usage: '[jumlah]', run: async (c) => {
    const p = P(c.sender); const n = Math.max(1, parseInt(c.args[0]) || 1)
    if (p.health >= 100) throw bad('Health Aap pehle hi full.')
    if (amt(p, 'potion') < n) throw bad(`Potion kam (ke paas hai ${amt(p, 'potion')}). Khareedein: ${c.prefix}khareedein potion`)
    const use = Math.min(n, Math.ceil((100 - p.health) / 40))
    give(p, 'potion', -use); p.health = Math.min(100, p.health + 40 * use); p.stamina = Math.min(100, p.stamina + 5 * use); R.st.save()
    return `🥤 Use karta hai ${use} potion\n❤️ Health abhi ${p.health}/100`
  } },
  makan: { desc: 'Eat ke liye memulihkan Stamina (ayamgoreng, ayambakar, rendang, steak, ikanbakar)', usage: '<makanan> [Amount]', example: 'rendang 2', run: async (c) => {
    const p = P(c.sender); R.regen(p)
    const f = norm(c.args[0])
    if (!f) return panel('MENU FOOD', [{ head: '🍽️ *FOOD*', lines: Object.entries(R.FOOD).map(([k, v]) => `${emo(k)} ${k} : Stamina +${v} (aap ke paas hai ${amt(p, k)})`) }], { tip: `Cook pehle: ${c.prefix}cook <makanan> • phir ${c.prefix}eat <makanan>` })
    if (!(f in R.FOOD)) throw bad('Food nahi known.')
    const n = Math.max(1, parseInt(c.args[1]) || 1)
    if (p.stamina >= 100) throw bad('Stamina Aap pehle hi full.')
    if (amt(p, f) < n) throw bad(`${f} aap kam. Cook ke sath ${c.prefix}cook ${f}`)
    give(p, f, -n); p.stamina = Math.min(100, p.stamina + R.FOOD[f] * n); R.st.save()
    return `${emo(f)} Eating ${f} x${n}\n🔋 Stamina ${p.stamina}/100`
  } },
  masak: { desc: 'Cook Material (Chicken/Cow/Fish) toh Food penambah Stamina', usage: '<makanan> [Amount]', example: 'ayamgoreng 2', run: async (c) => {
    const f = norm(c.args[0]); const p = P(c.sender)
    if (!f) return panel('RECIPE COOK', [{ head: '👩‍🍳 *RECIPE*', lines: Object.entries(R.COOK).map(([k, r]) => `${emo(k)} ${k} ← ${Object.entries(r).map(([i, n]) => `${n} ${i}`).join(', ')}`) }])
    const r = R.COOK[f]; if (!r) throw bad('Recipe maujood nahi hai.')
    const n = Math.max(1, Math.min(50, parseInt(c.args[1]) || 1))
    for (const [i, q] of Object.entries(r)) if (amt(p, i) < q * n) throw bad(`Material kam: zaroorat hai ${q * n} ${i}, aap ke paas hai ${amt(p, i)}.`)
    for (const [i, q] of Object.entries(r)) give(p, i, -q * n)
    give(p, f, n); R.st.save()
    return `👩‍🍳 Kamyab cooking ${emo(f)} ${f} x${n}`
  } },
  craft: { desc: 'Banayein Tool se Material (pickaxe, sword, axe, fishingrod, armor)', usage: '<alat>', example: 'pickaxe', run: async (c) => {
    const t = norm(c.args[0]); const p = P(c.sender)
    if (!t) return panel('LIST CRAFT', [{ head: '🔨 *RECIPE*', lines: Object.entries(R.RECIPE).map(([k, r]) => `${emo(k)} ${k} ← ${Object.entries(r).map(([i, n]) => `${n} ${i}`).join(', ')}`) }], { tip: `Misaal: ${c.prefix}craft sword` })
    const r = R.RECIPE[t]; if (!r) throw bad('Recipe maujood nahi hai.')
    if (amt(p, t)) throw bad(`Aap ho chuka ke paas hai ${t}.`)
    const lack = Object.entries(r).filter(([i, n]) => amt(p, i) < n).map(([i, n]) => `${n - amt(p, i)} ${i}`)
    if (lack.length) throw bad(`Material kam: ${lack.join(', ')}`)
    for (const [i, n] of Object.entries(r)) give(p, i, -n)
    give(p, t, 1); p.dur[t] = R.TOOLS[t]; R.st.save()
    return `🔨 Kamyab bana raha ${emo(t)} ${t}!`
  } },
  bukapeti: { desc: 'Kholein Chest (common/uncommon/mythic/legendary) ke liye Reward Random', usage: '<jenis> [Amount]', example: 'mythic 2', run: async (c) => {
    const k = norm(c.args[0]); const p = P(c.sender)
    const L = R.CRATE_LOOT[k]; if (!L) throw bad('Type Chest: common, uncommon, mythic, legendary')
    const n = Math.max(1, Math.min(20, parseInt(c.args[1]) || 1))
    if (amt(p, k) < n) throw bad(`Chest ${k} aap kam (ke paas hai ${amt(p, k)}).`)
    give(p, k, -n); let money = 0; const got = {}
    for (let i = 0; i < n; i++) { money += R.rnd(...L.money); for (const [it, [a, b]] of Object.entries(L.items)) { const q = R.rnd(a, b); if (q) got[it] = (got[it] || 0) + q } }
    R.addMoney(c.sender, money); for (const [it, q] of Object.entries(got)) give(p, it, q); R.st.save()
    return panel('OPEN KAREIN CHEST', [{ head: `${emo(k)} *${k} x${n}*`, lines: [`${emo('money')} ${rp(money)}`, ...Object.entries(got).map(([it, q]) => `${emo(it)} ${it} x${q}`)] }])
  } },
  claim: { desc: 'Daily Reward RPG (paise, exp, limit)', run: async (c) => {
    const p = P(c.sender); const left = R.cool(p, 'claim', 86400000)
    if (left) throw bad(`Daily Reward ho chuka taken. Koshish karein dobara ${R.dur(left)} dobara.`)
    const money = R.rnd(20000, 70000); const exp = R.rnd(1000, 6000); const lim = R.rnd(1, 5)
    const u = R.wallet(c.sender); u.money += money; u.exp += exp; u.limit += lim; require("../../lib/db.js").save(); R.st.save()
    return panel('DAILY REWARD', [{ head: '🎁 *AAPKO MILA*', lines: [`${emo('money')} ${rp(money)}`, `${emo('exp')} ${fmtN(exp)} exp`, `🎫 ${lim} limit`] }], { tip: 'Aaya dobara kal!' })
  } },
  atm: { desc: 'Dekhein rekening bank RPG & capacity ATM', run: async (c) => {
    const { p, u } = bank(c)
    return panel('ATM & BANK', [{ head: '🏦 *REKENING*', lines: [`Balance bank : ${rp(u.bank)}`, `Capacity : ${rp(R.bankCap(p))}`, `Level ATM : ${p.atm}`, `Paise tunai : ${rp(u.money)}`] }], { tip: `${c.prefix}upgradeatm ke liye add kar raha capacity • ${c.prefix}dep / ${c.prefix}wd ke liye deposit karein/withdraw karein` })
  } },
  upgradeatm: { desc: 'Upgrade karein level ATM agar capacity bank membesar', run: async (c) => {
    const p = P(c.sender); const cost = 500000 * (p.atm + 1) ** 2
    if (p.atm >= 10) throw bad('ATM ho chuka level Max (10).')
    if (R.wallet(c.sender).money < cost) throw bad(`Fee upgrade ${rp(cost)} — paise tunai aap kam.`)
    R.addMoney(c.sender, -cost); p.atm++; R.st.save()
    return `🏧 ATM up level par ${p.atm}!\nCapacity bank abhi ${rp(R.bankCap(p))}`
  } },
  bagiuang: { desc: 'Share karein paise tunai ke dost (mention/reply)', usage: '@user <jumlah>', example: '@user 5000', args: true, group: true, run: async (c) => {
    const [t] = getTargets(c.msg, c.args); const n = parseInt(c.args.find((a) => /^\d+$/.test(a) && a.length < 12))
    if (!t) throw bad('Tag ya reply log jo chahte hain diya gaya Money.'); if (!n || n < 1) throw bad('Amount valid nahi hai.')
    if (userOf(t) === userOf(c.sender)) throw bad('Nahi kar sakte ke diri khud.')
    if (R.wallet(c.sender).money < n) throw bad('Money Aap nahi sirf.')
    R.addMoney(c.sender, -n); R.addMoney(t, n)
    await c.sock.sendMessage(c.from, { text: `💸 @${userOf(c.sender)} de raha hai @${userOf(t)} ${rp(n)}\nAccha bohot aap din ye ✨`, mentions: [c.sender, t] }, { quoted: c.msg })
    return null
  } },
  cooldown: { desc: 'Dekhein cooldown sab Activity RPG', run: async (c) => {
    const p = P(c.sender); const L = Object.entries(RPG_CD)
    return panel('COOLDOWN RPG', [{ head: '⏱️ *STATUS*', lines: L.map(([k, ms]) => { const left = (p.cd[k] || 0) + ms - Date.now(); return `${left > 0 ? '⏳' : '✅'} ${k} : ${left > 0 ? R.dur(left) : 'Ready'}` }) }])
  } },
  rank: { desc: 'Rank terkaya & Most exp (data RPG)', run: async (c) => {
    const users = require("../../lib/db.js")
    const all = Object.keys(R.st.data.users).map((id) => ({ id, u: users.getUser(id) }))
    const top = all.sort((a, b) => b.u.money + b.u.bank - (a.u.money + a.u.bank)).slice(0, 10)
    const medal = ['🥇', '🥈', '🥉']
    return panel('RANK RPG', [{ head: '🏆 *TOP 10 KEKAYAAN*', lines: top.map((x, i) => `${medal[i] || `${i + 1}.`} ${x.u.name || x.id} — ${rp(x.u.money + x.u.bank)} • ${fmtN(x.u.exp)} exp`) }])
  } },
  merpg: { desc: 'Summary tez Condition RPG aap', run: async (c) => {
    const { p, u } = bank(c)
    return `🧍 *${u.name || 'Aap'}*\n❤️ ${p.health}/100 ${R.bar(p.health)}\n🔋 ${p.stamina}/100 ${R.bar(p.stamina)}\n💰 ${rp(u.money)} • 🏦 ${rp(u.bank)}\n✨ ${fmtN(u.exp)} exp`
  } },
  listbuah: { desc: 'List Fruit mein Garden & bechne ki qeematnya', run: async (c) => {
    const p = P(c.sender); const f = ['apel', 'Mango', 'Orange', 'Banana', 'anggur']
    return panel('FRUITS', [{ head: '🍎 *HARVEST AAP*', lines: f.map((k) => `${emo(k)} ${k} : ${amt(p, k)} (bechein ${rp(R.SELL[k])}/buah)`) }], { tip: `Tanam: ${c.prefix}berkebun` })
  } }
}
module.exports = kit.multi({ name: 'rpg-core', category: 'rpg', emoji: '⚔️', desc: 'System RPG: inventory, Shop, craft, cook, bank', specs, alias: { inv: 'inventory', eat: 'eat', cook: 'cook', bank: 'atm', fruits: 'listbuah', peti: 'bukapeti' } })
module.exports.RPG_CD = RPG_CD

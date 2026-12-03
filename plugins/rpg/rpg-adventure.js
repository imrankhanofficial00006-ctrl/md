// cr: Abdul MD
// RPG Activity: mining, nebang, fishing, hunt, dungeon, petualang, nguli, mulung, Internet Cafe, warteg, berdagang, berkebun, quest, guild, robbing, corruption, judi, casino
const kit = require("../../lib/kit.js")
const { panel } = require("../../lib/uitext.js")
const { getTargets, userOf } = require("../../lib/utils.js")
const R = require("../../lib/adapter/rpg.js")
const { RPG_CD } = require("./rpg-core.js")
const { P, amt, give, bad, emo, rp, rnd, pick, fmtN } = R

const begin = (c, key) => { const p = P(c.sender); R.regen(p); const left = R.cool(p, key, RPG_CD[key]); if (left) throw bad(`Abhi bhi thaka hua. Intezar karein ${R.dur(left)} dobara ke liye .${key}`); return p }
// nateeja: {paise, exp, items:{}} → given & diformat
function award(c, p, { money = 0, exp = 0, items = {} }) {
  if (money) R.addMoney(c.sender, money); if (exp) R.addExp(c.sender, exp)
  const out = []
  for (const [k, n] of Object.entries(items)) if (n > 0) { give(p, k, n); out.push(`${emo(k)} ${k} +${fmtN(n)}`) }
  p.rpgExp += exp; R.st.save()
  return [...(money ? [`${emo('money')} ${rp(money)}`] : []), ...(exp ? [`${emo('exp')} +${fmtN(exp)} exp`] : []), ...out]
}
const rollItems = (table) => Object.fromEntries(Object.entries(table).map(([k, [a, b]]) => [k, rnd(a, b)]))
const MONSTERS = [['Goblin', 'F', 1000, 200], ['Orc', 'E', 2000, 400], ['Skeleton Knight', 'D', 4000, 800], ['Dark Mage', 'C', 6000, 1200], ['Wyvern', 'B', 12000, 2500], ['Ancient Dragon', 'S', 40000, 8000]]
const BOSS = ['Dark Oni', 'Shadow Dragon', 'Blood Demon', 'Ancient Golem', 'Night Reaper']

const specs = {
  mining: { desc: 'Menambang Stone, Iron, Gold & Gem (zaroorat hai pickaxe, Stamina 20)', run: async (c) => {
    const p = begin(c, 'mining'); R.needStamina(p, 20)
    const wear = R.useTool(p, 'pickaxe', 4)
    const items = rollItems({ rock: [3, 12], iron: [0, 6], string: [0, 8], trash: [0, 6], gold: [0, 1], emerald: [0, 1], diamond: [0, 1] })
    if (Math.random() < 0.08) items.common = 1; if (Math.random() < 0.02) items.mythic = 1
    return panel('MINING', [{ head: '⛏️ *RESULT TAMBANG*', lines: award(c, p, { exp: rnd(300, 900), items }) }, { head: '🔋 *CONDITION*', lines: [`Stamina ${p.stamina}/100${wear}`] }])
  } },
  nebang: { desc: 'Menebang Tree talash karein Wood (zaroorat hai axe, Stamina 15)', run: async (c) => {
    const p = begin(c, 'nebang'); R.needStamina(p, 15); const wear = R.useTool(p, 'axe', 4)
    return panel('MENEBANG', [{ head: '🪓 *RESULT*', lines: award(c, p, { exp: rnd(200, 600), items: rollItems({ wood: [6, 20], string: [0, 4], trash: [0, 3] }) }) }, { head: '🔋 *CONDITION*', lines: [`Stamina ${p.stamina}/100${wear}`] }])
  }, },
  fishing: { desc: 'Memancing Fish (zaroorat hai fishingrod + bait, Stamina 10)', run: async (c) => {
    const p = begin(c, 'fishing'); R.needStamina(p, 10)
    if (amt(p, 'bait') < 1) throw bad(`Zaroorat hai bait. Khareedein: ${c.prefix}khareedein bait 10`)
    const wear = R.useTool(p, 'fishingrod', 3); give(p, 'bait', -1)
    const fish = pick(['ikan', 'lele', 'nila', 'bawal', 'Shrimp', 'Crab', 'Fish', 'lele', 'trash', 'paus'])
    const n = fish === 'paus' ? 1 : rnd(1, 4)
    return panel('MEMANCING', [{ head: '🎣 *TANGKAPAN*', lines: award(c, p, { exp: rnd(200, 500), items: { [fish]: n } }) }, { head: '🔋 *CONDITION*', lines: [`Stamina ${p.stamina}/100${wear}`] }])
  } },
  hunt: { desc: 'Berburu monster ke liye paise & exp (zaroorat hai sword disarankan)', run: async (c) => {
    const p = begin(c, 'hunt'); R.needHealth(p, 25); R.needStamina(p, 15)
    const m = pick(MONSTERS); const hp = R.hurt(p, rnd(10, 40) + (amt(p, 'sword') ? -5 : 5)); const wear = amt(p, 'sword') ? R.useTool(p, 'sword', 3) : ''
    if (hp.dead) { R.st.save(); return `💀 Aap defeated *${m[0]}* (${m[1]})\n❤️ Health dipulihkan ke ${p.health}. Istemal karein .heal & koshish karein dobara.` }
    const mult = amt(p, 'sword') ? 1.3 : 1
    return panel('BATTLE RESULT', [{ head: `🐉 *${m[0]}* (Rank ${m[1]})`, lines: award(c, p, { money: Math.round(m[2] * mult), exp: Math.round(m[3] * mult) }) }, { head: '❤️ *CONDITION*', lines: [`Health ${p.health}/100 (-${hp.dmg})${wear}`] }])
  } },
  dungeon: { desc: 'Dakhil hon dungeon melawan boss — Reward bada (health min. 70)', run: async (c) => {
    const p = P(c.sender); R.needHealth(p, 70); const p2 = begin(c, 'dungeon'); R.needStamina(p2, 25)
    const boss = pick(BOSS); const hp = R.hurt(p, rnd(20, 60))
    if (hp.dead) { R.st.save(); return `💀 *${boss}* bohot zyada strong... Aap terpental bahir niklein dungeon.\n❤️ Health ${p.health}` }
    const items = { diamond: rnd(0, 3), emerald: rnd(0, 3), gold: rnd(0, 4) }; if (Math.random() < 0.35) items.mythic = 1; if (Math.random() < 0.08) items.legendary = 1
    return panel('DUNGEON', [{ head: `👹 *${boss} dikalahkan!*`, lines: award(c, p, { money: rnd(20000, 100000), exp: rnd(2000, 7000), items }) }, { head: '❤️ *CONDITION*', lines: [`Health ${p.health}/100 (-${hp.dmg})`] }], { tip: 'Dungeon agla / Next zyada strong…' })
  } },
  petualang: { desc: 'Berpetualang jagah par Random: sakta hai Profit, sakta hai Loss', run: async (c) => {
    const p = begin(c, 'petualang'); R.needStamina(p, 20); R.needHealth(p, 20)
    const spots = ['Hutan Terlarang', 'Cave Crystal', 'Beach Berhantu', 'Mountain Snow', 'Reruntuhan Kuno', 'Kota Terapung']
    const spot = pick(spots); const hp = R.hurt(p, rnd(5, 30)); const good = Math.random() < 0.8 && !hp.dead
    if (!good) { const lost = Math.min(R.wallet(c.sender).money, rnd(2000, 10000)); R.addMoney(c.sender, -lost); R.st.save(); return `🏞️ Di *${spot}* aap disergap bandit!\n💸 -${rp(lost)}\n❤️ Health ${p.health}/100` }
    return panel('ADVENTURE', [{ head: `🏞️ *${spot}*`, lines: award(c, p, { money: rnd(5000, 30000), exp: rnd(500, 2500), items: rollItems({ iron: [0, 3], gold: [0, 1], trash: [0, 3], potion: [0, 1] }) }) }, { head: '❤️ *CONDITION*', lines: [`Health ${p.health}/100 (-${hp.dmg})`] }])
  } },
  nguli: { desc: 'Toh kuli Building — Salary chota baghair risk', run: async (c) => { const p = begin(c, 'nguli'); R.needStamina(p, 10); return panel('KULI BUILDING', [{ head: '👷 *SALARY*', lines: award(c, p, { money: rnd(3000, 9000), exp: rnd(100, 400) }) }]) } },
  mulung: { desc: 'Memulung Item bekas phir bechein', run: async (c) => { const p = begin(c, 'mulung'); R.needStamina(p, 5); return panel('MEMULUNG', [{ head: '♻️ *RESULT*', lines: award(c, p, { exp: rnd(50, 200), items: rollItems({ trash: [3, 15], string: [0, 3], iron: [0, 1] }) }) }], { tip: `Bechein ke sath ${c.prefix}bechein sab` }) } },
  warnet: { desc: 'Jaga Internet Cafe — pendapatan stabil', run: async (c) => { const p = begin(c, 'Internet Cafe'); R.needStamina(p, 10); return panel('JAGA INTERNET CAFE', [{ head: '🖥️ *PENDAPATAN*', lines: award(c, p, { money: rnd(6000, 18000), exp: rnd(200, 600) }) }]) } },
  warteg: { desc: 'Kholein warteg — Profit zyada bada agar ke paas hai Material Dish', run: async (c) => {
    const p = begin(c, 'warteg'); R.needStamina(p, 10)
    const foods = Object.keys(R.FOOD).filter((f) => amt(p, f)); let bonus = 0
    for (const f of foods.slice(0, 2)) { give(p, f, -1); bonus += 8000 }
    return panel('WARTEG', [{ head: '🍛 *RESULT JUALAN*', lines: award(c, p, { money: rnd(5000, 15000) + bonus, exp: rnd(200, 500) }) }], { tip: bonus ? 'Bonus se Dish mein Stock!' : `Save karein Dish (${c.prefix}cook) ke liye bonus` })
  } },
  berdagang: { desc: 'Berdagang deliver City (Capital 5.000, Profit/Loss Random)', run: async (c) => {
    const p = begin(c, 'berdagang'); if (R.wallet(c.sender).money < 5000) throw bad('Capital Min Rp5.000.')
    const city = pick(['Jakarta', 'Surabaya', 'Medan', 'Makassar', 'Bandung']); const profit = rnd(-4000, 18000)
    R.addMoney(c.sender, profit); R.addExp(c.sender, 300); R.st.save()
    return `🧳 Berdagang ke *${city}*\n${profit >= 0 ? `📈 Profit ${rp(profit)}` : `📉 Loss ${rp(-profit)}`}`
  } },
  berkebun: { desc: 'Berkebun Fruit (zaroorat hai 1 Fertilizer) — Harvest 30 minute bohot', run: async (c) => {
    const p = begin(c, 'berkebun'); if (amt(p, 'Fertilizer') < 1) { delete p.cd.berkebun; throw bad(`Zaroorat hai Fertilizer. Khareedein: ${c.prefix}khareedein Fertilizer 3`) }
    give(p, 'Fertilizer', -1)
    const items = rollItems({ apel: [3, 15], mangga: [3, 15], jeruk: [3, 15], pisang: [3, 15], anggur: [3, 15] })
    return panel('BERKEBUN', [{ head: '🌳 *HARVEST*', lines: award(c, p, { exp: rnd(200, 600), items }) }], { tip: `Bechein Fruit: ${c.prefix}bechein sab` })
  } },
  quest: { desc: 'Lein Daily Quest RPG & klaim hadiahnya', usage: '[klaim]', run: async (c) => {
    const p = P(c.sender); const day = new Date().toISOString().slice(0, 10)
    if (!p.quest || p.quest.day !== day) { const k = pick([['wood', 20, 'Kumpulkan 20 kayu'], ['rock', 25, 'Kumpulkan 25 batu'], ['iron', 10, 'Kumpulkan 10 besi'], ['ikan', 5, 'Kumpulkan 5 ikan']]); p.quest = { day, item: k[0], n: k[1], text: k[2], done: false }; R.st.save() }
    const q = p.quest
    if (c.args[0] === 'klaim') {
      if (q.done) throw bad('Mission aaj ho chuka diklaim.'); if (amt(p, q.item) < q.n) throw bad(`Abhi nahi sirf: ${amt(p, q.item)}/${q.n} ${q.item}`)
      give(p, q.item, -q.n); q.done = true; R.addMoney(c.sender, 30000); R.addExp(c.sender, 2500); give(p, 'common', 1); R.st.save()
      return `🎉 Mission khatam!\n💰 ${rp(30000)} • ✨ 2.500 exp • 📦 1 common crate`
    }
    return panel('DAILY QUEST', [{ head: '📜 *MISSION*', lines: [q.text, `Progres : ${Math.min(amt(p, q.item), q.n)}/${q.n} ${q.item}`, `Status : ${q.done ? '✅ ho chuka diklaim' : '⏳ abhi nahi'}`] }], { tip: `Klaim: ${c.prefix}quest klaim` })
  } },
  guild: { desc: 'Guild petualang: banayein, join karein, bahir niklein, dekhein member', usage: '[banayein <naam>|join karein <naam>|bahir niklein|info]', example: 'ke liye Dragon Api', run: async (c) => {
    const p = P(c.sender); const G = R.st.data.guilds; const sub = (c.args[0] || 'info').toLowerCase(); const name = c.args.slice(1).join(' ').slice(0, 24)
    if (sub === 'buat') { if (p.guild) throw bad('Aap pehle hi ke paas hai guild.'); if (!name) throw bad('Name guild?'); if (G[name.toLowerCase()]) throw bad('Name ho chuka used.'); if (R.wallet(c.sender).money < 50000) throw bad('Fee pendirian Rp50.000.'); R.addMoney(c.sender, -50000); G[name.toLowerCase()] = { name, owner: userOf(c.sender), members: [userOf(c.sender)] }; p.guild = name.toLowerCase(); R.st.save(); return `🏰 Guild *${name}* stand!` }
    if (sub === 'gabung') { if (p.guild) throw bad('Exit pehle se guild abhi.'); const g = G[name.toLowerCase()]; if (!g) throw bad('Guild nahi mila.'); g.members.push(userOf(c.sender)); p.guild = name.toLowerCase(); R.st.save(); return `🏰 Join ho gaya ke guild *${g.name}*` }
    if (sub === 'keluar') { const g = G[p.guild]; if (!g) throw bad('Aap nahi ke paas hai guild.'); g.members = g.members.filter((m) => m !== userOf(c.sender)); if (!g.members.length) delete G[p.guild]; p.guild = null; R.st.save(); return '👋 Aap exit se guild.' }
    const g = G[p.guild]
    if (!g) return panel('GUILD', [{ head: '🏰 *LIST GUILD*', lines: Object.values(G).length ? Object.values(G).map((x) => `${x.name} — ${x.members.length} Member`) : ['(belum ada)'] }], { tip: `${c.prefix}guild banayein <naam> • ${c.prefix}guild join karein <naam>` })
    return panel('GUILD AAP', [{ head: `🏰 *${g.name}*`, lines: [`Founder : ${g.owner}`, `Member : ${g.members.length}`, ...g.members.slice(0, 15).map((m) => `• ${m}`)] }])
  } },
  merampok: { desc: 'Robbing paise tunai shakhs (mention/reply) — sakta hai nakaam & kena Fine', usage: '@user', args: true, group: true, run: async (c) => {
    const [t] = getTargets(c.msg, c.args); if (!t) throw bad('Tag ya reply target.'); if (userOf(t) === userOf(c.sender)) throw bad('Nahi kar sakte robbing diri khud.')
    const p = begin(c, 'robbing'); const v = R.wallet(t); const me = R.wallet(c.sender)
    if (v.money < 20000) throw bad('Target bohot zyada Poor ke liye robbed.')
    if (Math.random() < 0.45) { const fine = Math.min(me.money, rnd(5000, 20000)); R.addMoney(c.sender, -fine); R.st.save(); return `🚓 Aap ketahuan! Fine ${rp(fine)}.` }
    const take = Math.min(Math.floor(v.money * rnd(5, 20) / 100), 150000); R.addMoney(t, -take); R.addMoney(c.sender, take); R.st.save()
    await c.sock.sendMessage(c.from, { text: `🥷 @${userOf(c.sender)} robbing @${userOf(t)} aur le kar ja raha hai blur ${rp(take)}!`, mentions: [c.sender, t] }, { quoted: c.msg }); return null
  } },
  korupsi: { desc: 'Corruption dana bansos — bada lekin risk caught ooncha (Fine bada)', run: async (c) => {
    const p = begin(c, 'corruption')
    if (Math.random() < 0.55) { const fine = Math.min(R.wallet(c.sender).money, rnd(30000, 120000)); R.addMoney(c.sender, -fine); R.st.save(); return `🚔 KPK menangkapmu! Fine ${rp(fine)}.` }
    const g = rnd(60000, 200000); R.addMoney(c.sender, g); R.st.save(); return `🕴️ Safe terkendali… aap mengantongi ${rp(g)}.`
  } },
  judi: { desc: 'Bet simple: Guess karein number 1-10 (Pay karein x8 agar exact)', usage: '<taruhan> <number 1-10>', example: '5000 7', args: true, run: async (c) => {
    const bet = parseInt(c.args[0]); const g = parseInt(c.args[1]); const u = R.wallet(c.sender)
    if (!bet || bet < 500) throw bad('Bet Min Rp500.'); if (!(g >= 1 && g <= 10)) throw bad('Guess karein Number 1-10.'); if (u.money < bet) throw bad('Cash kam.')
    const n = rnd(1, 10)
    if (n === g) { R.addMoney(c.sender, bet * 7); return `🎯 Number *${n}* — EXACT! Jeet gaye ${rp(bet * 8)}` }
    R.addMoney(c.sender, -bet); return `🎲 Number *${n}* — tebakanmu ${g}. Haar gaye ${rp(bet)}.`
  } },
  casino: { desc: 'Casino: Opponent bandar ke sath number 1-100 (jeet gaye agar zyada bada)', usage: '<taruhan>', example: '10000', args: true, run: async (c) => {
    const bet = parseInt(c.args[0]); const u = R.wallet(c.sender)
    if (!bet || bet < 1000) throw bad('Bet Min Rp1.000.'); if (u.money < bet) throw bad('Cash kam.')
    const me = rnd(1, 100); const bd = rnd(1, 100)
    const res = me > bd ? bet : me === bd ? 0 : -bet; R.addMoney(c.sender, res)
    return panel('CASINO', [{ head: '🎰 *RESULT*', lines: [`Aap : ${me}`, `Bandar : ${bd}`, res > 0 ? `✅ Jeet gaye ${rp(res)}` : res < 0 ? `❌ Haar gaye ${rp(bet)}` : '🤝 Seri'] }])
  } }
}
module.exports = kit.multi({ name: 'rpg-adventure', category: 'rpg', emoji: '🗡️', desc: 'Activity RPG: tambang, berburu, dungeon, guild, quest, judi', specs, alias: { menebang: 'nebang', adventure: 'petualang', csn: 'casino', bet: 'judi' } })

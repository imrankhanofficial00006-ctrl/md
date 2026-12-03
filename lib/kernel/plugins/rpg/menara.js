// cr: Abdul MD
// TOWER (Tower): up Floor ke liye Floor, Enemy makin strong, boss har 10 Floor.
// .menara status & Floor tertinggimu
// .naiklantai Opponent monster Floor agla / Next (pause 30 dtk, zaroorat hai HP >= 30)
// .menaratop rank Floor Highest Hafta Ye
// Reward Weekly (automatic paid waqt hafta change ho gaya): #1 100.000 • #2 50.000 • #3 25.000
// Haar gaye = Floor nahi up aur HP Remaining 10. Pulihkan ke sath .heal.
import { gameStore, save, rupiah, rpgUser, combatStats, simulateFight, weekKey, addMoney, persist, rememberSock, num } from '../../lib/group/sosial.js'

const BOSSES = ['Raja Goblin', 'Golem Stone', 'Queen Spider', 'Ksatria Kegelapan', 'Dragon Api', 'Lich Abadi', 'Titan Es', 'Demon Ravine', 'Hydra Swamp', 'Penjaga Menara']
const MOBS = ['Slime', 'Goblin', 'Kelelawar Cave', 'Wolf', 'Skeleton', 'Orc', 'Ghost', 'Troll', 'Golem Chota', 'Wraith']
const PRIZE = [100_000, 50_000, 25_000]
const COOLDOWN = 30_000
const cd = new Map()

function monsterAt(f) {
    const boss = f % 10 === 0
    const name = boss ? BOSSES[(f / 10 - 1) % BOSSES.length] : MOBS[(f - 1) % MOBS.length]
    const scale = boss ? 2.4 : 1
    return {
        name: boss ? `👑 ${name}` : name, boss,
        hp: Math.round((40 + f * 16 + Math.pow(f, 1.4)) * scale),
        atk: Math.round((7 + f * 1.8) * (boss ? 1.5 : 1)),
        def: Math.round(f * 0.6)
    }
}

// Pay karein Reward hafta phir (bohot sirf)
async function settle(sock) {
    const t = gameStore().tower
    const now = weekKey()
    t.paid ||= {}
    for (const wk of Object.keys(t.weeks || {})) {
        if (wk >= now || t.paid[wk]) continue
        const top = Object.entries(t.weeks[wk]).sort((a, b) => b[1].floor - a[1].floor || a[1].at - b[1].at).slice(0, 3)
        for (let i = 0; i < top.length; i++) await addMoney(sock, top[i][1].jid, top[i][1].name, PRIZE[i]).catch(() => null)
        t.paid[wk] = top.map(([id, v], i) => `${id}:${v.floor}:${PRIZE[i]}`)
        save()
    }
}

let handler = async (m, { sock, command, prefix, jid, reply }) => {
    rememberSock(sock)
    command = { tower: 'Tower', climb: 'naiklantai', towertop: 'menaratop' }[command] || command
    await settle(sock)
    const t = gameStore().tower
    t.users ||= {}; t.weeks ||= {}
    const { pn, user } = await rpgUser(sock, m)
    const id = num(pn)
    const me = (t.users[id] ||= { floor: 0, best: 0, wins: 0, deaths: 0 })

    if (command === 'menaratop') {
        const wk = weekKey()
        const top = Object.entries(t.weeks[wk] || {}).sort((a, b) => b[1].floor - a[1].floor || a[1].at - b[1].at).slice(0, 10)
        if (!top.length) return reply(`Abhi nahi maujood hai jo climbing hafta ye (${wk}). Shuru karein: ${prefix}naiklantai`)
        const medal = ['🥇', '🥈', '🥉']
        return reply(`🗼 *Rank TOWER* — ${wk}\n\n${top.map(([k, v], i) => `${medal[i] || `${i + 1}.`} ${v.name} — Floor *${v.floor}*`).join('\n')}\n\n🎁 Reward end hafta: ${PRIZE.map(rupiah).join(' / ')}`)
    }

    const stats = combatStats(user)
    if (command === 'menara') {
        const nx = monsterAt(me.floor + 1)
        return reply(`╭─▣「 *TOWER* 」▣─╮\n┃ 👤 ${user.name}\n┃ 🏢 Floor : ${me.floor}\n┃ 🏆 Best : ${me.best}\n┃ ⚔️ Jeet gaye/Haar gaye: ${me.wins}/${me.deaths}\n┃ ❤️ HP       : ${user.health}/${user.maxhealth || 100}\n┃ 🗡️ ATK ${stats.atk} • 🛡️ DEF ${stats.def}\n╰─────────────➤\nFloor agla / Next: *${me.floor + 1}* — ${nx.name} (HP ${nx.hp}, ATK ${nx.atk})${nx.boss ? '\n⚠️ _Lantai BOSS!_' : ''}\n\nMaju: ${prefix}naiklantai  •  Rank: ${prefix}menaratop`)
    }

    // naiklantai
    if (user.health < 30) return reply(`❤️ HP aap ${user.health}. Min 30 ke liye up.\nPulihkan pehle ke sath ${prefix}heal`)
    const wait = COOLDOWN - (Date.now() - (cd.get(id) || 0))
    if (wait > 0) return reply(`⏳ Set karein Breath pehle ${Math.ceil(wait / 1000)} second.`)
    cd.set(id, Date.now())

    const f = me.floor + 1
    const mon = monsterAt(f)
    const r = simulateFight(user.health, stats, mon)

    if (!r.win) {
        user.health = 10; me.deaths++; persist(); save()
        return reply(`💀 *Haar gaye* mein Floor ${f} melawan ${mon.name}!\nHP Remaining 10. Perkuat diri (level/Sword/armor) phir koshish karein dobara.`)
    }

    user.health = Math.max(1, r.hpLeft)
    me.floor = f; me.best = Math.max(me.best, f); me.wins++
    const money = Math.round(200 + f * 120 + (mon.boss ? f * 400 : 0))
    const exp = Math.round(50 + f * 30)
    user.money = (Number(user.money) || 0) + money
    user.exp = (Number(user.exp) || 0) + exp
    let extra = ''
    if (mon.boss) {
        const dia = 1 + Math.floor(f / 20), pot = 2
        user.diamond = (Number(user.diamond) || 0) + dia
        user.potion = (Number(user.potion) || 0) + pot
        extra = `\n💎 Diamond +${dia}\n🧪 Potion +${pot}`
    }
    const wk = weekKey()
    const w = ((t.weeks[wk] ||= {})[id] ||= { floor: 0, name: user.name, jid: pn, at: Date.now() })
    if (f > w.floor) { w.floor = f; w.name = user.name; w.at = Date.now() }
    persist(); save()

    return reply(`${mon.boss ? '👑 *BOSS DEFEATED!*' : '✅ *WIN!*'}\n🏢 Floor *${f}* — ${mon.name}\n⚔️ ${r.rounds} Round • ❤️ HP Remaining ${user.health}\n\n💰 +${rupiah(money)}\n✨ EXP +${exp}${extra}\n\n_Lanjut: ${prefix}naiklantai_`)
}

handler.command = ['menara', 'climb', 'menaratop', 'naiklantai', 'tower', 'towertop']
handler.help = ['menara', 'Tower naiklantai', 'menara menaratop']
handler.tags = ['rpg']
handler.group = true

export default handler

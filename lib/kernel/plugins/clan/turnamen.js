// cr: Abdul MD
// .turnamen -> Board rank Tournament clan hafta ye + Reward + Remaining waqt
// .turnamen History -> Champion periode-periode pehle wala
// .turnamen khatam -> (owner) band karein periode abhi aur share karein Reward
// Score clan = (war jeet gaye x 100) + exp clan jo up dauran periode. Reward automatic ke Sab member clan Champion 1-3.
import { toPN } from '../../lib/engine/plugins.js'
import { X, turnamenPeringkat, turnamenInfo, turnamenTick, clanOf } from '../../lib/rpg/extra.js'
import { rewardText, fiturFmt as fmt } from '../../lib/engine/features.js'
import { formatWib } from '../../lib/core/system.js'

let handler = async (m, { sock, text = '', reply, sender, isOwner }) => {
    const c = X().turnamen
    if (!c.on) return reply('Tournament clan ho raha turned OFF.')
    const sub = text.trim().toLowerCase()
    const info = turnamenInfo()

    if (sub === 'riwayat') {
        if (!info.hist.length) return reply('Abhi nahi maujood hai Tournament jo khatam.')
        const baris = info.hist.map((h) => `📅 ${formatWib(h.tgl)}\n` + (h.top.length ? h.top.map((t, i) => `   ${['🥇', '🥈', '🥉'][i] || i + 1} ${t.nama} (${fmt(t.skor)})`).join('\n') : ' (maujood nahi hai Winner)'))
        return reply(`📜 *HISTORY TOURNAMENT CLAN*\n\n${baris.join('\n\n')}`)
    }

    if (sub === 'selesai') {
        if (!isOwner) return reply(global.mess.owner)
        await turnamenTick(true)
        return reply('✅ Periode closed, Reward shared, periode naya started.')
    }

    const rank = turnamenPeringkat()
    const jid = await toPN(sock, sender)
    const mine = clanOf(jid)
    const sisa = Math.max(0, info.berikutnya - Date.now())
    const hari = Math.floor(sisa / 864e5), jam = Math.floor(sisa / 36e5) % 24, mnt = Math.floor(sisa / 6e4) % 60

    const papan = rank.length
        ? rank.slice(0, 10).map((r, i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${r.emblem} *${r.nama}* — ${fmt(r.skor)} Points (${r.menang}W, +${fmt(r.exp)} exp)${mine?.id === r.id ? ' ⬅️ clanmu' : ''}`).join('\n')
        : '_Belum maujood hai clan jo mencetak Score. Start karein war ke sath *.clanwar*!_'
    const posisi = mine ? rank.findIndex((r) => r.id === mine.id) : -2

    await reply([
        '🏆 *TURNAMEN CLAN MINGGUAN*',
        `Berakhir: ${formatWib(info.berikutnya)} WIB (${hari}h ${jam}j ${mnt}m dobara)`,
        '',
        papan,
        '',
        mine ? (posisi >= 0 ? `Clanmu (*${mine.name}*) rank *${posisi + 1}*.` : `Clanmu (*${mine.name}*) abhi nahi ke paas hai Score${(mine.members?.length || 0) < c.minAnggota ? ` — zaroorat hai Min ${c.minAnggota} Member` : ''}.`) : 'Aapne abhi nahi ke paas hai clan. Join karein pehle ke sath *.clanjoin*.',
        '',
        '🎁 *Reward per Member clan*',
        ...c.hadiah.map((h, i) => `${['🥇', '🥈', '🥉'][i] || i + 1} ${rewardText(h)}`),
        '',
        `Score = war jeet gaye × ${c.skorPerMenang} + exp clan jo up. History: *.turnamen History*`
    ].join('\n'))
}

handler.help = ['turnamen', 'turnamen riwayat']
handler.tags = ['clan']
handler.command = ['turnamen']
export default handler

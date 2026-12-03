// cr: Abdul MD
// Clan & clan war. Sab qawaneen (Fee, bobot Power, Reward, cooldown) maujood hai mein config.js -> clan
//   .clan banayein <naam>   .clan join karein <naam>   .clan bahir niklein   .clan info [naam]   .clan list   .clan top
//   .clan Donate <jumlah>   .clan kick @user
//   .clan war <naam clan>   .clan accept .clan reject karein
import { adapt } from '../../lib/engine/plugins.js'
import {
    fiturCfg,
    fiturFmt,
    prefixOf,
    startFitur,
    clanKey,
    getClan,
    allClans,
    clanOfUser,
    clanBuat,
    clanGabung,
    clanKeluar,
    clanKick,
    clanDonasi,
    clanPower,
    memberPower,
    clanTantang,
    clanTerima,
    clanTolak,
    giveReward,
    rewardText
} from '../../lib/engine/features.js'

startFitur()

const tag = (j) => `@${String(j).split('@')[0]}`

let handler = async (m, { conn, args, text }) => {
    const c = fiturCfg().clan
    if (!c.on) return m.reply('Feature clan ho raha turned OFF.')
    const p = prefixOf()
    const sub = (args[0] || '').toLowerCase()
    const rest = args.slice(1).join(' ').trim()
    const send = (t, mentions = []) => conn.sendMessage(m.chat, { text: t, mentions }, { quoted: m })

    if (!sub) {
        return send([
            `⚔️ *${(global.namebot || 'BOT').toUpperCase()} CLAN* ⚔️`, '',
            `${p}clan banayein <naam> (Fee ${fiturFmt(c.biayaBuat)})`, `${p}clan join karein <naam>`, `${p}clan bahir niklein`, `${p}clan info [naam]`,
            `${p}clan list  |  ${p}clan top`, `${p}clan Donate <jumlah>`, `${p}clan kick @user (Leader)`,
            `${p}clan war <naam clan> (Leader)`, `${p}clan accept / ${p}clan reject karein (Leader jo ditantang)`, '',
            `Jeet gaye war: ${rewardText(c.menang)} ke liye har Participant.${c.wajibGuild ? `\nRequirement: ho chuka shamil hon ${p}guild.` : ''}`
        ].join('\n'))
    }

    if (sub === 'buat') {
        const r = clanBuat(m.sender, rest)
        return m.reply(r.ok ? `✅ Clan *${rest}* kamyab banaya gaya. Aap ketuanya!\nInvite dost: ${p}clan join karein ${rest}` : `❌ ${r.msg}`)
    }
    if (sub === 'gabung') {
        const r = clanGabung(m.sender, rest)
        return m.reply(r.ok ? `✅ Aap join ho gaya ke clan *${r.nama}*.` : `❌ ${r.msg}`)
    }
    if (sub === 'keluar') {
        const r = clanKeluar(m.sender)
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        return m.reply(`👋 Aap bahir niklein se clan *${r.nama}*.${r.bubar ? '\nClan bubar kyunki maujood nahi hai Member.' : ''}`)
    }
    if (sub === 'kick') {
        const target = m.mentionedJid?.[0] || m.quoted?.sender
        if (!target) return m.reply(`Misaal: ${p}clan kick @user`)
        const r = clanKick(m.sender, target)
        return r.ok ? send(`🚪 ${tag(target)} nikala gaya se clan *${r.nama}*.`, [target]) : m.reply(`❌ ${r.msg}`)
    }
    if (sub === 'donasi') {
        const r = clanDonasi(m.sender, args[1])
        return m.reply(r.ok ? `💝 Donate dakhil hon ke kas clan *${r.nama}*. Kas abhi ${fiturFmt(r.kas)}.` : `❌ ${r.msg}`)
    }

    if (sub === 'info') {
        const cl = rest ? { key: clanKey(rest), ...(getClan(clanKey(rest)) || {}) } : clanOfUser(m.sender)
        if (!cl || !cl.nama) return m.reply(rest ? 'Clan nahi mila.' : `Aap abhi nahi ke paas hai clan. Banayein ke sath ${p}clan banayein <naam>`)
        const pw = clanPower(cl.key)
        const mem = [...cl.anggota].sort((a, b) => memberPower(b) - memberPower(a))
        return send([
            `🏰 *CLAN ${cl.nama.toUpperCase()}*`, '',
            `👑 Leader : ${tag(cl.ketua)}`, `👥 Member : ${cl.anggota.length}/${c.maxAnggota}`, `💰 Kas : ${fiturFmt(cl.kas)}`,
            `🏆 Jeet gaye : ${cl.menang} | Haar gaye : ${cl.kalah}`, `⚡ Power war (top ${c.pesertaWar}) : ${fiturFmt(pw.total)}`, '',
            ...mem.map((j, i) => `${i + 1}. ${tag(j)} • ⚡${fiturFmt(memberPower(j))}${j === cl.ketua ? ' 👑' : ''}`)
        ].join('\n'), cl.anggota)
    }

    if (sub === 'list' || sub === 'top') {
        const list = allClans().sort((a, b) => b.menang - a.menang || clanPower(b.key).total - clanPower(a.key).total).slice(0, 15)
        if (!list.length) return m.reply('Abhi nahi maujood hai clan.')
        return send(`🏰 *List CLAN*\n\n` + list.map((x, i) => `${i + 1}. *${x.nama}* • 👥${x.anggota.length} • 🏆${x.menang}W/${x.kalah}L • ⚡${fiturFmt(clanPower(x.key).total)}`).join('\n'))
    }

    if (sub === 'war') {
        const r = clanTantang(m.sender, rest, m.chat)
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        const me = clanOfUser(m.sender)
        return send(`⚔️ *CHALLENGE WAR*\nClan *${me.nama}* menantang clan *${r.lawan.nama}*!\n\n${tag(r.ketuaLawan)} type karein *${p}clan accept* ya *${p}clan reject karein* mein ${r.menit} minute.`, [r.ketuaLawan])
    }
    if (sub === 'tolak') {
        const r = clanTolak(m.sender)
        return m.reply(r.ok ? `🛡️ Challenge se clan *${r.dari}* rejected.` : `❌ ${r.msg}`)
    }
    if (sub === 'terima') {
        const r = clanTerima(m.sender)
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        const W = r.pemenang, L = r.kalah
        const mentions = [...W.peserta, ...L.peserta]
        return conn.sendMessage(r.chat || m.chat, {
            text: [
                `⚔️ *Nateeja CLAN WAR* ⚔️`, '',
                `🏆 Winner : *${W.nama}* (⚡${fiturFmt(W.power)})`,
                `💀 Haar gaye : *${L.nama}* (⚡${fiturFmt(L.power)})`, '',
                `Participant ${W.nama}: ${W.peserta.map(tag).join(' ')}`, `→ ${rewardText(c.menang)} / orang`, '',
                `Participant ${L.nama}: ${L.peserta.map(tag).join(' ')}`, `→ ${rewardText(c.kalah)} / orang`,
                r.rampas ? `\n💰 Kas ${L.nama} dirampas ${fiturFmt(r.rampas)} → ${W.nama}` : ''
            ].join('\n').trim(), mentions
        })
    }

    return m.reply(`Sub-command nahi known. Type karein ${p}clan ke liye madad.`)
}

handler.help = ['rpg-clan']
handler.tags = ['rpg']
handler.command = ['rpg-clan']
handler.group = true

export default adapt(handler, { category: 'rpg' })

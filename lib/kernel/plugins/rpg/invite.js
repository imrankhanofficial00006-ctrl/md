// cr: Abdul MD
// Referral
//   .invite -> code undanganmu + aadad-o-shumar
//   .kodeinvite CODE -> istemal karein code dost, aap sab berdua sakta hai Reward (bohot seumur Alive)
import { adapt } from '../../lib/engine/plugins.js'
import { cfg, store, kodeUser, beri, boostReward, happy, fiturFmt as fmt } from '../../lib/engine/features.js'

const teks = (r) => Object.entries(r).filter(([, v]) => v).map(([k, v]) => `${{ limit: '🎫', money: '💹', exp: '' }[k] || k} ${fmt(v)}`).join(' ')

let handler = async (m, { conn, command, args, usedPrefix }) => {
    const c = cfg('referral')
    if (!c.on) return m.reply('Feature referral ho raha turned OFF.')
    const user = global.kdb.data.users[m.sender]
    const k = store()

    // ───── istemal karein code ─────
    if (/^(kodeinvite|pakaikode|redeeminvite|referral)$/i.test(command)) {
        const kode = String(args[0] || '').trim().toUpperCase()
        if (!kode) return m.reply(`Format: *${usedPrefix}kodeinvite CODE*\nMisaal: ${usedPrefix}kodeinvite AB12CD\n\n Request karein code temanmu ke zariye *${usedPrefix}invite*`)
        if (user.refBy) return m.reply('Aap ho chuka kabhi use karta hai code Invitation.')
        const pemilik = k.refCodes[kode]
        if (!pemilik) return m.reply('Code nahi mila.')
        if (pemilik === m.sender) return m.reply('🍡 Nahi sakta hai use karta hai code khud ya~')
        const teman = global.kdb.data.users[pemilik]
        if (!teman) return m.reply('Owner code nahi mila.')
        // cegah aapas mein invite (A inviting B, phir B use karta hai code A)
        if (teman.refBy === m.sender) return m.reply('🍡 Owner code wo ho chuka aap invite, nahi sakta hai aapas mein use karta hai.')
        if ((teman.refCount || 0) >= c.maxUndangan) return m.reply('Code ye ho chuka mencapai limit Invitation.')

        user.refBy = pemilik
        user.refTime = Date.now()
        teman.refCount = (teman.refCount || 0) + 1
        teman.refList = [...(teman.refList || []), m.sender].slice(-100)

        const untukKamu = beri(user, c.hadiahTeman)
        const untukTeman = beri(teman, c.hadiahPengundang)
        let ms = ''
        const hadiahMs = c.milestone?.[teman.refCount]
        if (hadiahMs) {
            const got = beri(teman, hadiahMs, { boost: false })
            ms = `\n🎉 Milestone ${teman.refCount} undangan: ${got.join(', ')}`
        }
        global.kdb.haimiya = k

        await conn.sendMessage(pemilik, {
            text: `🍋 *UNDANGANMU Kamyab!* 🍋\n\n${user.name || m.sender.split('@')[0]} use karta hai kodemu.\n${untukTeman.join(' • ')}\n🍰 Total Invitation: ${teman.refCount}${ms}`
        }).catch(() => null)

        const hp = happy()
        return m.reply(`*CODE Kamyab Istemal hota hai*\n\n Reward untukmu:\n${untukKamu.join(' • ')}\n${hp.aktif ? `\n Jam Khush x${hp.mult} shamil hon calculated!` : ''}`.trim())
    }

    // ───── dekhein code khud ─────
    const kode = kodeUser(m.sender)
    const hp = happy()
    const h1 = boostReward(c.hadiahPengundang), h2 = boostReward(c.hadiahTeman)
    const milestone = Object.entries(c.milestone || {}).map(([n, r]) => `   ${(user.refCount || 0) >= Number(n) ? '✅' : '🤍'} ${n} undangan: ${teks(r)}`).join('\n')

    await m.reply([
        '*UNDANG TEMAN*',
        '',
        `Kodemu: *${kode}*`,
        `Total Invitation: *${user.refCount || 0}/${c.maxUndangan}*`,
        user.refBy ? 'Aap invited ki taraf se koi shakhs' : '',
        '',
        `Istemal ka tareeqa: suruh temanmu type karein\n*${usedPrefix}kodeinvite ${kode}*`,
        '',
        `🎁 Aap sakta hai: ${teks(h1)}`,
        `🎁 Temanmu sakta hai: ${teks(h2)}`,
        '',
        'Bonus milestone:',
        milestone,
        hp.aktif ? `\n Ghanta Khush x${hp.mult} on, Reward dikali ${hp.mult}!` : ''
    ].filter((v) => v !== '' || true).join('\n').replace(/\n{3,}/g, '\n\n'))
}

handler.help = ['invite', 'invite kodeinvite KODE']
handler.tags = ['rpg']
handler.command = ['invite', 'invite', 'kodeinvite', 'pakaikode', 'redeeminvite', 'referral']
handler.exp = 0

export default adapt(handler, { category: 'economy' })

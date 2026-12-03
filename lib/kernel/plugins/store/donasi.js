// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import QRCode from 'qrcode'
import { storeReply, cfg, gwUsable, ACTIVE, rp, quick, pick, row, copyBtn, sendBtn, allocTotal, createGatewayInvoice, merchantDB } from '../../lib/store/merchant.js'
import { toPN } from '../../lib/engine/plugins.js'
import { QRIS, qrisReady, toDynamic } from '../../lib/store/shop.js'
import { MIN_NOMINAL, NOTE_MAX, QUICK_AMOUNTS, parseNominal, homeBtn, donations } from '../../lib/store/donate.js'

// ===== .donasi [nominal] [paigham] =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const db = merchantDB()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    // Baghair gateway (khali / url / token error) Donate Fixed Road ke zariye QRIS statis, sirf sirf nahi Detected automatic.
    if (!gwUsable() && !qrisReady()) {
        return reply(isOwner ? 'Donate abhi available nahi hai. Fill karein global.merchantGw (automatic) ya global.qrisStatic mein config.js.' : 'Donate abhi available nahi hai is waqt.')
    }

    const [nomRaw, ...noteParts] = body.split(/\s+/)
    if (!nomRaw) {
        return send({
            text:
                `💝 *DONATE*\n\nSupport ${c.storeName} ke zariye QRIS GoPay. Nominal freely.\n\n` +
                `Chunein nominal ke zariye Button, ya type karein:\n` +
                `${p}Donate <nominal> [paigham]\n` +
                `Misaal:\n• ${p}Donate 10k Donate banayein developer accha\n• ${p}Donate 1jt\n\n` +
                `Paigham ijazat filled ya dikosongkan (Max ${NOTE_MAX} Letter). Paigham show mein Receipt aur notif Donate.`,
            buttons: [
                pick('💝 Select karein Nominal', [{ title: 'Nominal Donate', rows: QUICK_AMOUNTS.map(n => row(rp(n), `${p}Donate ${n}`)) }]),
                quick('🏆 List Donatur', `${p}donatur`),
                homeBtn(p)
            ]
        })
    }

    const nominal = parseNominal(nomRaw)
    if (!nominal) return send({ text: `Nominal ghalat hai.\nMisaal: ${p}Donate 10000 ya ${p}Donate 10k ya ${p}Donate 1jt`, buttons: [quick('💝 Select karein Nominal', `${p}Donate`)] })
    if (nominal < MIN_NOMINAL) return send({ text: `Min Donate ${rp(MIN_NOMINAL)}.`, buttons: [quick('💝 Select karein Nominal', `${p}Donate`)] })
    if (nominal > c.donateMax) return send({ text: `Max Donate ${rp(c.donateMax)} per Transaction.`, buttons: [quick('💝 Select karein Nominal', `${p}Donate`)] })

    // mode manual: QRIS statis ke sath nominal filled, baghair pelacakan Payment
    const manualDonation = async () => {
        if (!qrisReady()) return reply(isOwner ? 'Gateway error aur QRIS statis abhi nahi valid. Fix karein global.merchantGw ya fill karein global.qrisStatic mein config.js.' : 'Donate abhi available nahi hai is waqt.')
        const image = await QRCode.toBuffer(toDynamic(QRIS, nominal), { width: 600, margin: 3, errorCorrectionLevel: 'M' })
        const note = noteParts.join(' ').slice(0, NOTE_MAX)
        return send({
            image,
            text:
                `╭─▣「 *DONATE* 」▣─╮\n` +
                `┃ 💝 Nominal : ${rp(nominal)}\n` +
                `┃ 💳 *Total Pay karein : ${rp(nominal)}*\n` +
                `╰─────────────➤\n` +
                (note ? `\n💬 "${note}"\n` : '') +
                `\nScan QR upar ke zariye e-wallet / m-banking (QRIS) aur Pay karein *${rp(nominal)}*.\n` +
                `Shukriya bohot upar dukunganmu! 🙏`,
            buttons: [copyBtn('📋 Copy karein Nominal', nominal), homeBtn(p)]
        })
    }
    if (!gwUsable()) return manualDonation()

    const buyer = await toPN(sock, m.sender)
    const running = donations().find(d => d.buyer === buyer && ACTIVE.has(d.status))
    if (running) {
        return send({
            text: `Aap abhi bhi ke paas hai Donate *${running.id}* (${rp(running.total)}) jo abhi nahi paid.\nComplete karein ya cancel karein pehle.`,
            buttons: [quick('🔄 Check karein Payment', `${p}cekdonasi ${running.id}`), quick('🚫 Cancel karein', `${p}bataldonasi`)]
        })
    }

    const alloc = allocTotal(nominal)
    if (!alloc) return reply('Ho raha busy, koshish karein dobara kuch minute dobara ya.')

    let inv
    try {
        inv = await createGatewayInvoice(alloc.total)
    } catch (e) {
        console.error('[donate] create nakaam, istemal karein mode manual:', e?.message || e)
        return manualDonation()
    }

    db.seq += 1
    const id = `DON-${String(db.seq).padStart(4, '0')}`
    db.donations[id] = {
        id, price: nominal, unique: alloc.unique, total: alloc.total,
        buyer, name: m.pushName || '', chat: m.chat, note: noteParts.join(' ').slice(0, NOTE_MAX),
        status: 'pending', createdAt: Date.now(), gw: inv.gw
    }
    saveDB(global.kdb)
    const don = db.donations[id]

    return send({
        image: inv.image,
        text:
            `╭─▣「 *DONATE ${id}* 」▣─╮\n` +
            `┃ 💝 Nominal : ${rp(nominal)}\n` +
            (alloc.unique ? `┃ 🔢 Code unique : ${alloc.unique}\n` : '') +
            `┃ 💳 *Total Pay karein : ${rp(alloc.total)}*\n` +
            `┃ ⏳ Valid hai : ${c.ttlMin} minute\n` +
            `╰─────────────➤\n` +
            (don.note ? `\n💬 "${don.note}"\n` : '') +
            `\nScan QR upar ke zariye GoPay / e-wallet / m-banking (QRIS) aur Pay karein *exact ${rp(alloc.total)}*.\n` +
            `Donate Detected *automatic*, zaroorat nahi bhejein proof. Shukriya! 🙏`,
        buttons: [
            quick('🔄 Check karein Payment', `${p}cekdonasi ${id}`),
            copyBtn('📋 Copy karein Nominal', alloc.total),
            quick('🚫 Cancel karein', `${p}bataldonasi`)
        ]
    })
}

handler.command = ['donasi']
handler.tags = ['store']
handler.help = ['donasi']

export default handler

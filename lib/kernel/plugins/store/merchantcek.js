// cr: Abdul MD
import { storeReply, cfg, gwReady, gateway, scrub, ACTIVE, rp, wib, quick, sendBtn, pollNow, merchantState, storeDB, merchantDB } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { homeBtn } from '../../lib/store/order.js'

// ===== .merchantcek (owner) — diagnosa gateway =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const d = storeDB()
    autoSeed()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
    if (!gwReady()) return send({ text: 'Gateway abhi nahi dikonfigurasi, bot use karta hai mode manual (global.qrisStatic + proof Pay karein). Fill karein global.merchantGw (url & token) mein config.js agar chahte hain automatic.', buttons: [homeBtn(p)] })
    const again = [quick('🔄 Check karein Dobara', `${p}merchantcek`), quick('📅 Summary', `${p}summary`), homeBtn(p)]
    try {
        const { httpStatus, data } = await gateway('/api/gopay/status', {
            query: { amount: 1, created_at: new Date().toISOString(), debug: 1 }
        })
        if (httpStatus === 401) {
            return send({ text: '❌ Token rejected gateway (401).\n\nSamakan token Bot mein ke sath INTERNAL_TOKEN mein Vercel. Ke baad change env mein Vercel, mandatory redeploy. Ke baad change token Bot mein, restart bot.', buttons: again })
        }
        if (data.status === 'ERROR') return send({ text: `❌ Gateway Alive, lekin GoBiz bermasalah:\n${scrub(data.error || '-')}\n\nCheck karein GOPAY_EMAIL / GOPAY_PASSWORD mein Vercel, ya login repeat: node scripts/login-otp.mjs`, buttons: again })

        await pollNow() // sekalian menentukan mode feed
        const st = merchantState()
        const pend = Object.values(d.orders).filter(o => o.gw && ACTIVE.has(o.status)).length +
            Object.values(global.kdb?.sewa?.orders || {}).filter(o => o.gw && ACTIVE.has(o.status)).length +
            Object.values(merchantDB().donations).filter(o => ACTIVE.has(o.status)).length
        const feedLine = st.feedMode === 'feed'
            ? `🔔 Notification paise dakhil hon: on (WhatsApp${global.tgSock ? ' + Telegram' : ''})`
            : st.feedMode === 'legacy'
                ? '⚠️ Gateway ke paas abhi nahi hai endpoint /api/gopay/transactions, toh Notification Money enter karein bahar order abhi Active nahi hai. Deploy repeat gateway ke sath file Latest.'
                : '🔔 Notification Money enter karein: waiting check karein pehla'
        // Session GoBiz se /api/gopay/health-gobiz (gateway purana baghair endpoint ye: Row dilewati)
        let sesiLine = ''
        try {
            const h = await gateway('/api/gopay/health-gobiz')
            const hd = h.data
            if (hd?.state) {
                const label = {
                    ready: '✅ Ready',
                    refreshable: '🔄 token hoga updated automatic',
                    login_required: '❌ zaroorat login repeat',
                    cooling_down: `⏳ login ditahan ${hd.cooldown?.seconds_left || 0} second`,
                    misconfigured: '⚠️ Config kam'
                }[hd.state] || hd.state
                sesiLine = `🔑 Session GoBiz: ${label}${hd.token?.expires_at ? ` (token s/d ${wib(hd.token.expires_at)} WIB)` : ''}\n` +
                    (hd.advice || []).map(a => `   ↳ ${scrub(a)}`).join('\n') + ((hd.advice || []).length ? '\n' : '')
            }
        } catch { /* abaikan */ }
        const recent = (data.recent || []).map(t => `• ${rp(t.amount ?? 0)} — ${t.status || '?'} — ${t.time ? wib(t.time) : '-'}`).join('\n') || '-'
        return send({
            text: `✅ *Gateway OK*\n\n🔐 Token valid, login GoBiz on\n${sesiLine}${feedLine}\n📨 Telegram owner: ${global.tgSock ? 'bot menyala' : 'bot Telegram nahi menyala'}\n⏳ Waiting Payment: ${pend}\n⏱️ Check karein har ${c.pollSec} second (idle ${c.idlePollSec} second), order valid hai ${c.ttlMin} minute\n\n*Transaction Latest*\n${recent}`,
            buttons: again
        })
    } catch (e) {
        return send({ text: `❌ Gateway nahi sakta hai contacted:\n${scrub(e?.message || e)}`, buttons: again })
    }
}

handler.command = ['merchantcek']
handler.tags = ['store']
handler.help = ['merchantcek']
handler.owner = true

export default handler

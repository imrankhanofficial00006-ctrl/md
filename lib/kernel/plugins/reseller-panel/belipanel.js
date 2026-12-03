// cr: Abdul MD
import { recordZan, recordAction, hasPurchased, panelDB } from '../../lib/panel/log.js'

const cfg = () => {
    const c = global.belipanel || global.kurezapanel || {}
    return {
        url: String(c.url || process.env.BELIPANEL_URL || process.env.KUREZAPANEL_URL || 'https://zanspiwptero.shoppanel.my.id').replace(/\/+$/, ''),
        apiKey: String(c.apiKey || process.env.BELIPANEL_API_KEY || process.env.KUREZAPANEL_API_KEY || ''),
        panelUrl: String(c.panelUrl || ''),
        timeoutMs: Number(c.timeoutMs) || 30_000
    }
}

// ───────── HTTP ─────────
async function api(method, path, { body, query } = {}) {
    const { url, apiKey, timeoutMs } = cfg()
    if (!apiKey || /YOUR_API_KEY/i.test(apiKey)) {
        throw 'API key abhi fill nahi hua. Fill karein `global.belipanel.apiKey` mein config.js (format sk_live_...).'
    }

    const qs = query ? '?' + new URLSearchParams(query).toString() : ''
    let res
    try {
        res = await fetch(`${url}/api/v1/${path}${qs}`, {
            method,
            headers: {
                Authorization: `Bearer ${apiKey}`,
                Accept: 'application/json',
                ...(body ? { 'Content-Type': 'application/json' } : {})
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(timeoutMs)
        })
    } catch (e) {
        throw e?.name === 'TimeoutError' ? 'Server panel bohot der ho gayi merespon, thori der baad dobara try karein.' : `Nakaam contacting server panel: ${e?.cause?.code || e?.message || e}`
    }

    const raw = await res.text()
    let json
    try { json = JSON.parse(raw) } catch { json = { raw } }

    if (!res.ok) {
        const msg = json?.message || json?.error || json?.raw?.slice(0, 200) || `HTTP ${res.status}`
        throw `Rejected server (${res.status}): ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`
    }
    if (json?.success === false || json?.status === false) {
        throw `Nakaam: ${json.message || json.error || 'Request nahi Success'}`
    }
    return json
}

// ───────── format ─────────
const rp = (n) => (Number.isFinite(Number(n)) ? 'Rp' + Number(n).toLocaleString('id-ID') : String(n ?? '-'))
const pick = (o, ...keys) => { for (const k of keys) if (o?.[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; return undefined }
const unwrap = (j) => j?.data ?? j?.result ?? j
const asList = (j) => {
    const d = unwrap(j)
    if (Array.isArray(d)) return d
    for (const k of ['products', 'orders', 'items', 'list', 'data']) if (Array.isArray(d?.[k])) return d[k]
    return []
}

// field `product` se server sakta hai berupa OBJECT ({ name, type, memory, ... }); mat pahunch gaya tercetak "[object Object]"
const prodName = (v) => {
    if (v && typeof v === 'object') return String(v.name ?? v.productId ?? v.id ?? v.title ?? '') || undefined
    return v === undefined || v === null || v === '' ? undefined : String(v)
}
const productOfOrder = (x) => prodName(pick(x, 'product', 'productName', 'productId'))
const numOf = (jid) => String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const ownsOrder = (invoice, sender) => {
    const z = panelDB().zan[String(invoice)]
    return !!z?.by && !!numOf(sender) && numOf(z.by) === numOf(sender)
}

const HIDE = new Set(['password', 'apikey', 'api_key', 'token', 'secret'])
// cetak object kya maujoodgi (baghair asumsi naam field) taake sab data se server Fixed nazar aa raha hai
function dump(obj, indent = '') {
    if (obj === null || obj === undefined) return ''
    if (typeof obj !== 'object') return `${indent}${obj}`
    const lines = []
    for (const [k, v] of Object.entries(obj)) {
        if (v === null || v === undefined || v === '') continue
        if (typeof v === 'object') {
            lines.push(`${indent}${k}:`)
            lines.push(dump(v, indent + '  '))
        } else {
            lines.push(`${indent}${k}: ${HIDE.has(k.toLowerCase()) && indent ? '••••' : v}`)
        }
    }
    return lines.join('\n')
}

function payInfo(d) {
    const lines = []
    const invoice = pick(d, 'invoice', 'invoiceId', 'orderId', 'trxId', 'id')
    const total = pick(d, 'total', 'totalPayment', 'amount', 'price', 'grossAmount')
    const status = pick(d, 'status', 'paymentStatus')
    const expire = pick(d, 'expiredAt', 'expiresAt', 'expired', 'expiry')
    const payUrl = pick(d, 'paymentUrl', 'payment_url', 'checkoutUrl', 'checkout_url', 'url', 'link')
    if (invoice) lines.push(`🧾 Invoice : *${invoice}*`)
    if (total !== undefined) lines.push(`💰 Total   : *${rp(total)}*`)
    if (status) lines.push(`📌 Status  : ${status}`)
    if (expire) lines.push(`⏳ Expired : ${expire}`)
    if (payUrl) lines.push(`🔗 Pay karein : ${payUrl}`)
    return { text: lines.join('\n'), invoice, qr: pick(d, 'qrUrl', 'qr_url', 'qrImage', 'qrisUrl', 'qris_url', 'qrCode', 'qr') }
}

const HELP = (p, bought = false, isOwner = false) =>
    `*ABDUL MD PTERODACTYL*\n\n` +
    `${p}belipanel Product\n` +
    `${p}belipanel order <idproduk> <username> <password> <email> [voucher=CODE]\n` +
    `${p}belipanel voucher <kode> <idproduk>\n` +
    `${p}belipanel Pay karein <invoice>\n` +
    `${p}belipanel detail <invoice>\n` +
    `${p}belipanel orders\n` +
    (bought ? `${p}belipanel garansi\n` : '') +
    (isOwner ? `${p}belipanel cekserver <serverId> [panelUrl]\n` : '') +
    `${p}belipanel renew <serverId> [panelUrl]\n` +
    `${p}belipanel cekrenew <trxId>\n\n` +
    `_Misaal: ${p}belipanel order public-1GB budi Rahasia123! budi@gmail.com_`

// ───────── note local (database/store.json -> panel.zan) ─────────
// Sab order/perpanjangan jo ke zariye bot save hota hai local (baghair password), toh History nahi depend par server panel.
const statusOf = (d) => pick(d, 'status', 'paymentStatus')
const totalOf = (d) => pick(d, 'total', 'totalPayment', 'amount', 'price', 'grossAmount')
const keep = (type, d, extra = {}) => {
    try {
        const info = payInfo(d)
        const invoice = extra.invoice || info.invoice
        if (!invoice) return
        // owner order = jo pehla membuatnya; check karein/dekhein ki taraf se shakhs doosra nahi ijazat fetch kar raha hai alih
        if (panelDB().zan[String(invoice)]?.by) { delete extra.by; delete extra.chat }
        recordZan({ type, invoice, total: totalOf(d), status: statusOf(d), raw: d, ...extra })
    } catch (e) { console.error('[ BELIPANEL ] nakaam catat:', e?.message || e) }
}

// ───────── Button ─────────
const quick = (text, id) => ({ type: 'reply', text, id })
const copy = (text, code) => ({ type: 'copy', text, code: String(code) })
const listBtn = (text, rows, title = 'Menu') => ({ type: 'list', text, sections: [{ title, rows }] })
// list Options bohot: dipecah per 10 Row taake sab item Fixed appeared (nahi hai sirf 10 pehla)
const listSections = (text, groups) => ({
    type: 'list', text,
    sections: groups.flatMap(({ title, rows }) => {
        const out = []
        for (let i = 0; i < rows.length; i += 10) {
            const n = Math.ceil(rows.length / 10)
            out.push({ title: (n > 1 ? `${title} (${Math.floor(i / 10) + 1}/${n})` : title).slice(0, 24), rows: rows.slice(i, i + 10) })
        }
        return out
    })
})

// Product -> { id, name, qeemat, stock, desc, group }; group = id baghair segmen Size peeche ("public-v2-7GB" -> "public-v2")
const productOf = (x) => {
    const id = String(pick(x, 'productId', 'id', 'slug', 'code') ?? '')
    const dash = id.lastIndexOf('-')
    return {
        id, name: String(pick(x, 'name', 'title') || id),
        price: pick(x, 'price', 'Price'), stock: pick(x, 'stock', 'Stock'), desc: pick(x, 'description', 'desc', 'Description'),
        group: (dash > 0 ? id.slice(0, dash) : 'baqi').toLowerCase()
    }
}
const byGroupPrice = (a, b) => a.group.localeCompare(b.group) || (Number(a.price) || 0) - (Number(b.price) || 0) || a.name.localeCompare(b.name, undefined, { numeric: true })
const groupTitle = (g) => g.toUpperCase()
const productLine = (x, i) => `${i + 1}. *${x.name}*\n   ID    : ${x.id}\n   Qeemat : ${rp(x.price)}${x.stock !== undefined ? `\n Stock : ${x.stock}` : ''}${x.desc ? `\n   Info  : ${String(x.desc).slice(0, 120)}` : ''}`

// bhejein paigham bertombol; agar nakaam (ya Device nahi supporting), bhejein text + list perintahnya
async function sendBtn(sock, m, jid, body, buttons, image) {
    const base = { text: body, footer: global.namebot || 'Abdul MD Pterodactyl', buttons }
    const attempts = image ? [{ ...base, image }, base] : [base]
    for (const o of attempts) {
        try { return await sock.sendButtons(jid || m.chat, o, { quoted: m }) } catch {}
    }
    let extra = ''
    try {
        const { buttonsToText } = await import('../../lib/platform/wa.js')
        extra = buttonsToText(buttons)
    } catch {}
    return sock.sendMessage(jid || m.chat, { text: extra ? `${body}\n\n${extra}` : body }, { quoted: m })
}

// ───────── handler ─────────
let handler = async (m, { sock, text, command, prefix, reply, jid, isOwner }) => {
    const p = prefix || '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    // dipanggil `.belipanel Product ...` -> ctx.command = 'Product'; dipanggil `.belipanel` sirf -> madad
    const sub = command === 'belipanel' ? '' : command

    // garansi sirf ke liye jo ho chuka kabhi buying
    const bought = hasPurchased(m.sender, jid)

    if (!sub) {
        const z = `${p}belipanel`
        return sendBtn(sock, m, jid,
            `*ABDUL MD PTERODACTYL*\n\nSelect karein menu neeche. Menu jo zaroorat hai data (order, Pay karein, detail, wagera.) hoga show kar raha hai format pengisiannya.`,
            [
                listBtn('📋 Select karein Menu', [
                    { title: '🛍 List Product', description: 'Dekhein Product aur qeemat', id: `${z} Product` },
                    { title: '🧾 Order Naya', description: 'Format banayein order panel', id: `${z} order` },
                    { title: '💳 Check karein Payment', description: 'Status invoice order', id: `${z} Pay karein` },
                    { title: '📄 Detail Order', description: 'Data panel baad paid', id: `${z} detail` },
                    { title: '📚 Sab Order', description: 'History order', id: `${z} orders` },
                    ...(bought ? [{ title: '🛡 Link Garansi', description: 'Link klaim garansi', id: `${z} garansi` }] : []),
                    ...(isOwner ? [{ title: '🖥 Check karein Server', description: 'Status server panel', id: `${z} cekserver` }] : []),
                    { title: '🔁 Perpanjang', description: 'Banayein Bill renew', id: `${z} renew` },
                    { title: '🔎 Check karein Perpanjangan', description: 'Status Pay karein renew', id: `${z} cekrenew` },
                    { title: '🎟 Check karein Voucher', description: 'Check karein code Discount', id: `${z} voucher` }
                ], 'Abdul MD'),
                quick('🛍 Product', `${z} Product`),
                quick('📚 Order Saya', `${z} orders`)
            ])
    }

    try {
        switch (sub) {
            case 'produk': {
                const items = asList(await api('GET', 'products')).map(productOf).filter(x => x.id).sort(byGroupPrice)
                if (!items.length) return reply('Abhi nahi maujood hai Product.')

                const groups = [...new Set(items.map(x => x.group))]
                const wanted = args.join(' ').toLowerCase()
                const tg = sock.platform === 'telegram'

                // Telegram: Button dibatasi, toh Product dikelompokkan per category (tap category -> list produknya)
                if (tg) {
                    const send = (body, rows) => sock.sendMessage(jid || m.chat, { text: body, _markup: { inline_keyboard: rows } }, { quoted: m })
                    const mine = wanted && groups.includes(wanted) ? items.filter(x => x.group === wanted) : null

                    if (!mine) {
                        const rows = groups.map(g => {
                            const gi = items.filter(x => x.group === g)
                            return [{ text: `${groupTitle(g)} (${gi.length})`, callback_data: `${p}belipanel Product ${g}` }]
                        })
                        rows.push([{ text: '📚 Order Main', callback_data: `${p}belipanel orders` }])
                        return send(`*PRODUCT PANEL*\n\n${items.length} Product mein ${groups.length} category. Chunein category:`, rows)
                    }

                    const rows = mine.map(x => [{ text: `${x.name} - ${rp(x.price)}`.slice(0, 56), callback_data: `${p}belipanel paigham ${x.id}` }])
                    rows.push([{ text: '◀ Sab Category', callback_data: `${p}belipanel Product` }, { text: '📚 Order Main', callback_data: `${p}belipanel orders` }])
                    return send(`*PRODUK ${groupTitle(wanted)}* (${mine.length})\n\n${mine.map(productLine).join('\n\n')}\n\nPress karein Product neeche ke liye mila format order.`, rows)
                }

                // WhatsApp: sab Product appeared mein list Options, dipecah per category & per 10 Row
                const shown = wanted && groups.includes(wanted) ? items.filter(x => x.group === wanted) : items
                const body = `*PRODUCT PANEL*\n\n${shown.map(productLine).join('\n\n')}\n\nSelect karein Product mein Button ke liye mila format order.`
                const choices = [...new Set(shown.map(x => x.group))].map(g => ({
                    title: groupTitle(g),
                    rows: shown.filter(x => x.group === g).map(x => ({ title: x.name.slice(0, 24), description: x.price !== undefined ? rp(x.price) : '', id: `${p}belipanel paigham ${x.id}` }))
                }))
                return sendBtn(sock, m, jid, body, [listSections('🛒 Select karein Product', choices), quick('📚 Order Saya', `${p}belipanel orders`)])
            }

            case 'pesan': {
                const id = args.join(' ')
                if (!id) return reply(`Format: ${p}belipanel paigham <idproduk>\nDekhein id Product: ${p}belipanel Product`)
                const tpl = `${p}belipanel order ${id} username password email@gmail.com`
                return sendBtn(sock, m, jid,
                    `*ORDER ${id}*\n\nPress karein *Copy karein Format*, phir badlein:\n• username → naam Account panel\n• password → Min 8 Character\n• email → email Buyer\n\n${tpl}`,
                    [copy('📋 Copy karein Format', tpl), quick('🛍 Product Doosra', `${p}belipanel Product`)])
            }

            case 'order': {
                // id Product ijazat loading spasi (mis. "python-Python 6GB"): 3 Word aakhri = username, password, email
                // voucher opsional ke zariye token `voucher=CODE` (ya `v=CODE`) kahan sirf baad id Product
                const vArg = args.find(a => /^(?:voucher|v)=.+$/i.test(a))
                const voucherCode = vArg ? vArg.split('=').slice(1).join('=').trim().toUpperCase() : ''
                const oargs = vArg ? args.filter(a => a !== vArg) : args
                const [email, password, username] = oargs.slice(-3).reverse()
                const productId = oargs.slice(0, -3).join(' ')
                if (!productId || !username || !password || !email) {
                    return reply(`Format:\n${p}belipanel order <idproduk> <username> <password> <email> [voucher=CODE]\n\nMisaal:\n${p}belipanel order public-1GB budi Rahasia123! budi@gmail.com\n${p}belipanel order public-1GB budi Rahasia123! budi@gmail.com voucher=DISKON50\n\nDekhein id Product: ${p}belipanel Product`)
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply('Format email ghalat hai.')
                if (password.length < 8) return reply('Password Min 8 Character.')

                // anti-spam: Max 3 order abhi nahi paid per user mein 1 ghanta (owner freely)
                if (!isOwner) {
                    const pending = Object.values(panelDB().zan).filter(z => z.type === 'order' && !z.paid && numOf(z.by) === numOf(m.sender) && Date.now() - z.createdAt < 3600_000)
                    if (pending.length >= 3) return reply('Aap abhi bhi ke paas hai 3 order jo abhi nahi paid. Pay karein ya intezar karein 1 ghanta pehle bana raha order naya.')
                }
                const res = await api('POST', 'create-order', { body: { productId, username, password, email, ...(voucherCode ? { voucherCode } : {}) } })
                const d = unwrap(res)
                const info = payInfo(d)
                keep('order', d, { invoice: info.invoice, productId, username, email, by: m.sender, chat: m.chat, status: statusOf(d) || 'pending' })
                const body = `✅ *ORDER Banaya gaya*\n\n${info.text || dump(d)}\n\nProduct : ${productId}\nUsername : ${username}\nEmail    : ${email}${voucherCode ? `\nVoucher  : ${voucherCode}` : ''}\n\nCheck karein Pay karein: ${p}belipanel Pay karein ${info.invoice || '<invoice>'}\n_Sebaiknya delete karein paigham jo contains password abhi thori der pehle._`

                const buttons = info.invoice
                    ? [quick('💳 Check karein Payment', `${p}belipanel Pay karein ${info.invoice}`), copy('📋 Copy karein Invoice', info.invoice), quick('📄 Detail Order', `${p}belipanel detail ${info.invoice}`)]
                    : [quick('📚 Order Saya', `${p}belipanel orders`)]
                const qr = String(info.qr || '')
                const image = /^https?:\/\//.test(qr) ? qr : /^data:image\/\w+;base64,/.test(qr) ? Buffer.from(qr.split(',')[1], 'base64') : undefined
                return sendBtn(sock, m, jid, body, buttons, image)
            }

            case 'voucher': {
                const [code, ...rest] = args
                const productId = rest.join(' ')
                if (!code || !productId) {
                    return reply(`Format: ${p}belipanel voucher <kode> <idproduk>\nMisaal: ${p}belipanel voucher DISKON50 public-1GB\n\nDekhein id Product: ${p}belipanel Product`)
                }
                const d = unwrap(await api('POST', 'check-voucher', { body: { code: code.toUpperCase(), productId } }))
                const tpl = `${p}belipanel order ${productId} username password email@gmail.com voucher=${code.toUpperCase()}`
                return sendBtn(sock, m, jid,
                    `🎟 *Check karein VOUCHER*\n\nCode : ${code.toUpperCase()}\nProduct : ${productId}\n\n${dump(d) || 'Voucher valid.'}\n\nUse karein waqt order:\n${tpl}`,
                    [copy('📋 Copy karein Format Order', tpl), quick('🛍 Product', `${p}belipanel Product`)])
            }

            case 'bayar': {
                if (!args[0]) return reply(`Format: ${p}belipanel Pay karein <invoice>\nMisaal: ${p}belipanel Pay karein INV-171829-PUBLIC-1GB`)
                const d = unwrap(await api('GET', `check-payment/${encodeURIComponent(args[0])}`))
                keep('order', d, { invoice: args[0] })
                return sendBtn(sock, m, jid, `*STATUS PAYMENT*\n\n${payInfo(d).text || dump(d)}`,
                    [quick('🔄 Check karein Dobara', `${p}belipanel Pay karein ${args[0]}`), quick('📄 Detail Order', `${p}belipanel detail ${args[0]}`)])
            }

            case 'detail': {
                if (!args[0]) return reply(`Format: ${p}belipanel detail <invoice>`)
                if (!isOwner && !ownsOrder(args[0], m.sender)) return reply('Order nahi mila ya nahi hai ka aap. Check karein list order aap ke sath ' + p + 'belipanel orders')
                const d = unwrap(await api('GET', `order-detail/${encodeURIComponent(args[0])}`))
                keep('order', d, {
                    invoice: args[0], productId: productOfOrder(d), username: pick(d, 'username', 'user'),
                    email: pick(d, 'email'), serverId: pick(d, 'serverId', 'server_id')
                })
                return reply(`*DETAIL ORDER*\n\n${dump(d)}`)
            }

            case 'orders': {
                const all = asList(await api('GET', 'orders'))
                // API returning Sab order Shop; Buyer normal sirf ijazat dekh raha hai order miliknya khud
                const list = isOwner ? all : all.filter(x => ownsOrder(pick(x, 'invoice', 'invoiceId', 'orderId', 'id'), m.sender))
                if (!list.length) return reply(isOwner ? 'Abhi maujood nahi hai order.' : 'Aapne abhi nahi ke paas hai order. Start karein ke sath ' + p + 'belipanel Product')
                for (const x of list) {
                    keep('order', x, {
                        invoice: pick(x, 'invoice', 'invoiceId', 'orderId', 'id'), productId: productOfOrder(x),
                        username: pick(x, 'username', 'user'), email: pick(x, 'email')
                    })
                }
                const rows = list.slice(0, 30).map((x, i) => {
                    const inv = pick(x, 'invoice', 'invoiceId', 'orderId', 'id')
                    const st = pick(x, 'status', 'paymentStatus')
                    const pr = productOfOrder(x)
                    const tot = pick(x, 'total', 'amount', 'price')
                    return `${i + 1}. ${inv}${pr ? ` — ${pr}` : ''}${tot !== undefined ? ` — ${rp(tot)}` : ''}${st ? ` [${st}]` : ''}`
                })
                // WhatsApp: 30 order Latest sab kuch dakhil hon list Options; Telegram: 10 Latest (Button inline)
                const choices = list.slice(0, sock.platform === 'telegram' ? 10 : 30).map(x => {
                    const inv = pick(x, 'invoice', 'invoiceId', 'orderId', 'id')
                    return { title: String(inv).slice(0, 24), description: [productOfOrder(x), pick(x, 'status', 'paymentStatus')].filter(Boolean).join(' · '), id: `${p}belipanel detail ${inv}` }
                })
                return sendBtn(sock, m, jid, `*List ORDER* (${list.length})\n\n${rows.join('\n')}${list.length > 30 ? `\n\n_menampilkan 30 Latest se ${list.length}_` : ''}`,
                    [listSections('📄 Details dekhein', [{ title: 'Order Latest', rows: choices }]), quick('🛍 Product', `${p}belipanel Product`)])
            }

            case 'garansi': {
                if (!bought) return reply('Link garansi sirf Available ke liye jo ho chuka kabhi buying.')
                const d = unwrap(await api('GET', 'warranty-link'))
                const link = typeof d === 'string' ? d : pick(d, 'link', 'url', 'warrantyLink')
                return reply(`*LINK GARANSI*\n\n${link || dump(d)}`)
            }

            case 'cekserver': {
                if (!isOwner) return reply(global.mess?.owner || 'Ye Feature sirf Owner ke liye hai.')
                const [serverId, panelArg] = args
                const panelUrl = panelArg || cfg().panelUrl
                if (!serverId) return reply(`Format: ${p}belipanel cekserver <serverId> [panelUrl]\nMisaal: ${p}belipanel cekserver 123 https://panel.misaal.com`)
                if (!panelUrl) return reply('Sertakan panelUrl, ya fill karein `global.belipanel.panelUrl` mein config.js.')
                const d = unwrap(await api('GET', `check-server/${encodeURIComponent(serverId)}`, { query: { panelUrl } }))
                recordAction({ action: 'zan_cekserver', server: 0, target: serverId, by: String(m.sender || '').split('@')[0], byRole: 'bot', ok: true, data: { panelUrl, result: d } })
                return reply(`*INFO SERVER ${serverId}*\n\n${dump(d)}`)
            }

            case 'renew': {
                const [serverId, panelArg] = args
                const panelUrl = panelArg || cfg().panelUrl
                if (!/^\d+$/.test(serverId || '')) return reply(`Format: ${p}belipanel renew <serverId> [panelUrl]\nMisaal: ${p}belipanel renew 123 https://panel.misaal.com`)
                if (!panelUrl) return reply('Sertakan panelUrl, ya fill karein `global.belipanel.panelUrl` mein config.js.')
                const d = unwrap(await api('POST', 'create-renewal', { body: { serverId: Number(serverId), panelUrl } }))
                const info = payInfo(d)
                keep('renew', d, { invoice: info.invoice, serverId, panelUrl, by: m.sender, chat: m.chat, status: statusOf(d) || 'pending' })
                const body = `🔁 *PERPANJANGAN Banaya gaya*\n\n${info.text || dump(d)}\n\nServer: ${serverId}\nCheck karein Pay karein: ${p}belipanel cekrenew ${info.invoice || '<trxId>'}`
                const qr = String(info.qr || '')
                return sendBtn(sock, m, jid, body,
                    info.invoice ? [quick('🔄 Check karein Perpanjangan', `${p}belipanel cekrenew ${info.invoice}`), copy('📋 Copy karein ID', info.invoice)] : [quick('📚 Order Saya', `${p}belipanel orders`)],
                    /^https?:\/\//.test(qr) ? qr : undefined)
            }

            case 'cekrenew': {
                if (!args[0]) return reply(`Format: ${p}belipanel cekrenew <trxId>\nMisaal: ${p}belipanel cekrenew TRX-RENEW-123456`)
                const d = unwrap(await api('GET', `check-renewal-payment/${encodeURIComponent(args[0])}`))
                keep('renew', d, { invoice: args[0] })
                return sendBtn(sock, m, jid, `*STATUS PERPANJANGAN*\n\n${payInfo(d).text || dump(d)}`, [quick('🔄 Check karein Dobara', `${p}belipanel cekrenew ${args[0]}`)])
            }

            default:
                return reply(HELP(p, bought, isOwner))
        }
    } catch (e) {
        return reply(typeof e === 'string' ? `⚠️ ${e}` : `⚠️ Occurred error: ${e?.message || e}`)
    }
}

handler.command = [
  'belipanel', 'Message', 'Product', 'order', 'Pay karein', 'detail', 'orders', 'garansi', 'cekserver',
  'renew', 'cekrenew', 'voucher'
]
handler.help = ['belipanel']
handler.tags = ['reseller-panel']
// handler.owner delete kiya gaya: feature ye Public ke liye Buyer (cekserver Fixed checked owner mein mein handler)

export default handler

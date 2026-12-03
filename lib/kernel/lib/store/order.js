// cr: Abdul MD
// Logika Shop ke liye order.

import { saveDB } from '../core/system.js'
import { storeReply, sendThumb } from './merchant.js'
import { toPN } from '../engine/plugins.js'
import {
    cfg, gwReady, gateway, scrub, ACTIVE, STATUS, rp, tagOf, wib, quick, pick, row,
    sendBtn, createStoreOrder, pollNow, merchantState, storeDB, merchantDB, available, stockLabel
} from './merchant.js'
import { catOf, deliveryLabel, autoSeed } from './catalog.js'

export const MIN_PRICE = 1000
export const PICKER_MAX = 10 // Limit Row list Options WhatsApp
export const dayKey = (ts) => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
export const homeBtn = (p) => quick('🏠 Menu Shop', `${p}store`)

// ───────── order terpadu: Shop (INV), Rent bot (SWA), Donate (DON) ─────────
// Sab kuch use karta hai ek gateway GoBiz aur ek poller (lib/store/merchant.js), toh check karein / cancel / History bhi ek Door.
export const KINDS = {
    INV: { get: () => storeDB().orders, emoji: (o) => catOf(storeDB().products[o.code]).emoji, label: (o) => o.name },
    SWA: { get: () => global.kdb?.sewa?.orders || {}, emoji: () => '🍡', label: (o) => `Rent ${o.planName}` },
    DON: { get: () => merchantDB().donations, emoji: () => '🍥', label: () => 'Donate' }
}
export const entriesOf = (buyer) =>
    Object.entries(KINDS).flatMap(([kind, k]) =>
        Object.values(k.get()).filter(o => !buyer || o.buyer === buyer).map(o => ({ kind, o, emoji: k.emoji(o), label: k.label(o) })))
export const findEntry = (id) => {
    const kind = String(id).slice(0, 3)
    const o = KINDS[kind]?.get()[id]
    return o ? { kind, o, emoji: KINDS[kind].emoji(o), label: KINDS[kind].label(o) } : null
}
// "12", "inv-12", "swa 3", "DON-0004" -> id Complete (Number sirf dianggap order Shop)
export const parseOrderId = (raw) => {
    const m = String(raw || '').match(/(inv|swa|don)?[-\s]*(\d+)/i)
    return m ? `${(m[1] || 'INV').toUpperCase()}-${m[2].padStart(4, '0')}` : null
}

// ───────── Display ─────────
export function productPicker(p) {
    const list = Object.values(storeDB().products)
    const ready = list.filter(pr => available(pr) > 0)
    const text = list.length
        ? `🛍️ *KATALOG ${cfg().storeName.toUpperCase()}*\n\n` +
          list.map(pr => `${catOf(pr).emoji} *${pr.name}*\n   💰 ${rp(pr.price)}  |  📦 ${stockLabel(pr)}`).join('\n\n') +
          `\n\nTap *Select karein Product* buy karne ke liye.` +
          (ready.length > PICKER_MAX ? `\nProduct baqi: ${p}order <kode>` : '')
        : 'Katalog abhi bhi empty hai.'
    const buttons = ready.length
        ? [pick('🛍️ Select karein Product', [{
            title: 'Product Available',
            rows: ready.slice(0, PICKER_MAX).map(pr => row(`${catOf(pr).emoji} ${pr.name}`.slice(0, 24), `${p}order ${pr.code}`, `${rp(pr.price)} • Stock ${stockLabel(pr)}`))
        }]), homeBtn(p)]
        : [homeBtn(p)]
    return { text, buttons }
}

// ───────── Command ─────────



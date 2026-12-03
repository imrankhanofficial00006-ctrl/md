// cr: Abdul MD
/**
 * Receipt Payment ke liye Transaction jo Success.
 * 1) Created seedha Bot mein (lib/store/Receipt-image.js, use karta hai @napi-rs/canvas + font mein lib/store/fonts).
 * 2) Agar Failed, request karein ke gateway (POST /api/maker/Receipt) ke zariye Function gateway() jo sent pemanggil.
 * Is File sengaja nahi mengimpor merchant.js taake maujood nahi hai import melingkar.
 */

// City se QRIS statis (tag 60), used agar global.merchantGw.storeCity empty
export function qrisCity() {
    try {
        const q = String(global.qrisStatic || '').replace(/[\r\n]+/g, '').trim()
        let i = 0
        while (i + 4 <= q.length) {
            const tag = q.slice(i, i + 2)
            const len = parseInt(q.slice(i + 2, i + 4), 10)
            if (Number.isNaN(len) || i + 4 + len > q.length) break
            if (tag === '60') return q.slice(i + 4, i + 4 + len)
            i += 4 + len
        }
    } catch { /* abaikan */ }
    return ''
}

/** Image banayein Receipt (Buffer PNG). Melempar error agar tamam Method Failed. */
export async function renderStruk(payload, gateway) {
    let localErr = null
    try {
        const { generateStrukImage } = await import('./struk-image.js')
        const png = await generateStrukImage(payload)
        if (png?.length) return png
        localErr = new Error('Result empty')
    } catch (e) {
        localErr = e
    }

    if (typeof gateway === 'function') {
        try {
            const r = await gateway('/api/maker/struk', { method: 'POST', body: payload, timeout: 20_000 })
            if (r.ok && r.data?.base64) return Buffer.from(r.data.base64, 'base64')
            throw new Error(r.data?.error || `HTTP ${r.httpStatus}`)
        } catch (e) {
            throw new Error(`Receipt local Failed (${localErr?.message || localErr}); Receipt gateway Failed (${e?.message || e})`)
        }
    }
    throw localErr
}

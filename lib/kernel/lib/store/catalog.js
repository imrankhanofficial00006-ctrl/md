// cr: Abdul MD
// Katalog Shop: Category aur Product.

import { saveDB } from '../core/system.js'
import { storeDB, activeOrdersOf, cfg } from './merchant.js'

// ───────── Category ─────────
export const CATS = {
    script: { emoji: '🍓', name: 'Script Bot', desc: 'Script bot WhatsApp Ready use karein' },
    web:    { emoji: '🍅', name: 'Source Code Website', desc: 'Source code website Ready deploy' },
    jasa:   { emoji: '🍋', name: 'Jasa Custom', desc: 'Creation & Fix ke mutabiq request' },
    lain:   { emoji: '✨', name: 'Lainnya', desc: 'Product doosra' }
}

export const catKey = (pr) => (CATS[pr?.cat] ? pr.cat : 'doosra')
export const catOf = (pr) => CATS[catKey(pr)]

/** Method Product sent ke Buyer ke baad lunas. */
export function deliveryLabel(pr) {
    if (Array.isArray(pr?.stock)) return '⚡ Automatic (se Stock)'
    if (pr?.file || pr?.url || pr?.deliver) return '⚡ Automatic (seedha sent)'
    return '👤 Processed owner'
}

// ───────── Product example ─────────
// Price sirf example start, change karein ke sath .editproduk. Fill karein pengiriman automatic configured ke sath .setkirim.
export const DEFAULT_PRODUCTS = [
    { code: 'sc-haimiya', cat: 'script', name: 'Script Bot Abdul MD', price: 150000, desc: 'Script bot WhatsApp multi device, Feature Complete (RPG, download, sticker, AI, Group, store).' },
    { code: 'sc-selfbot', cat: 'script', name: 'Script Selfbot WhatsApp', price: 75000, desc: 'Script selfbot halka ke liye Account Private.' },
    { code: 'sc-rpg', cat: 'script', name: 'Script Bot RPG', price: 100000, desc: 'Script bot fokus Feature RPG, Economy, aur clan.' },
    { code: 'web-api', cat: 'web', name: 'Source Website REST API', price: 100000, desc: 'Source code website dokumentasi REST API (login, docs endpoint, Profile, changelog).' },
    { code: 'web-toko', cat: 'web', name: 'Source Website Toko Digital', price: 85000, desc: 'Source code website Shop Product digital ke sath katalog aur checkout.' },
    { code: 'web-porto', cat: 'web', name: 'Source Website Portofolio', price: 50000, desc: 'Source code website portofolio ek Page, responsif.' },
    { code: 'jasa-bot', cat: 'jasa', name: 'Jasa Pembuatan Bot', price: 200000, desc: 'Bot WhatsApp ke mutabiq kebutuhanmu. Detail dibahas ke zariye chat ke baad order.' },
    { code: 'jasa-web', cat: 'jasa', name: 'Jasa Pembuatan Website', price: 250000, desc: 'Website ke mutabiq kebutuhanmu. Detail dibahas ke zariye chat ke baad order.' },
    { code: 'jasa-recode', cat: 'jasa', name: 'Jasa Recode & Fix Script', price: 50000, desc: 'Fix error, penyesuaian Feature, ya move base script.' }
]

/** Add karein Product example jo abhi maujood nahi hai. Returning Amount jo added. */
export function seedProducts() {
    const d = storeDB()
    // Agar katalog ho chuka configured ke zariye config.js (global.storeProducts), config itulah Source produknya:
    // Product example nahi added dobara taake Product jo ho chuka deleted se config nahi appeared wapas.
    if (hasConfigProducts()) {
        d.seeded = true
        applyConfigProducts(true)
        return 0
    }
    let n = 0
    for (const def of DEFAULT_PRODUCTS) {
        if (d.products[def.code]) continue
        d.products[def.code] = { stock: null, ...def, src: 'seed', createdAt: Date.now() }
        n++
    }
    d.seeded = true
    if (n) saveDB(global.kdb)
    applyConfigProducts(true)
    return n
}

/** Fill karein katalog example automatic ek baar, sirf agar katalog abhi bhi empty hai. Phir terapkan global.storeProducts se config.js. */
export function autoSeed() {
    const d = storeDB()
    if (!d.seeded && !Object.keys(d.products).length) seedProducts()
    else d.seeded = true
    applyConfigProducts()
}

// ───────── Product se config.js ─────────
// global.storeProducts = { code: { name, price, desc, cat, demo, deliver, file, url } }
// url = link script (GitHub, Drive, MediaFire, link seedha, wagera) → taken automatic, banaya gaya ZIP, sent ke baad lunas
// file = Name file mein lib/store/script/ jo sent automatic ke taur par Document ke baad lunas
// Score mein config.js Win upar data Saved (Included Result .editproduk) har bot start / config changed.
// Sirf field jo filled jo changed; Stock nahi kabhi disentuh ke liye Product jo pehle se maujood hai.
const hasConfigProducts = () => !!global.storeProducts && typeof global.storeProducts === 'object' && Object.keys(global.storeProducts).length > 0
const DEFAULT_CODES = new Set(DEFAULT_PRODUCTS.map(x => x.code))
const CONFIG_FIELDS = ['name', 'price', 'desc', 'cat', 'demo', 'deliver', 'file', 'url']
const CONFIG_MIN_PRICE = 1000
let appliedSig = null

/** Terapkan global.storeProducts ke katalog. Returning Amount Product jo processed. */
export function applyConfigProducts(force = false) {
    const conf = global.storeProducts
    const sig = JSON.stringify(conf || {})
    if (!force && sig === appliedSig) return 0
    appliedSig = sig
    if (!conf || typeof conf !== 'object') return 0

    const d = storeDB()
    let n = 0
    for (const [codeRaw, def] of Object.entries(conf)) {
        const code = String(codeRaw).toLowerCase()
        if (!/^[a-z0-9-]+$/.test(code) || !def || typeof def !== 'object') {
            console.warn(`[STORE] global.storeProducts: code "${codeRaw}" dilewati (code zaroori Letter chota/Number/-)`)
            continue
        }

        let pr = d.products[code]
        if (!pr) {
            // Product naya ke zariye config mandatory ke paas hai Name aur Price
            if (!def.name || !(Number(def.price) >= CONFIG_MIN_PRICE)) {
                console.warn(`[STORE] global.storeProducts: Product naya "${code}" zaroorat hai name aur price (min ${CONFIG_MIN_PRICE})`)
                continue
            }
            pr = d.products[code] = { code, stock: Array.isArray(def.stock) ? [...def.stock] : null, src: 'config', createdAt: Date.now() }
        }

        if (!def.url && pr.src === 'config') delete pr.url // url deleted se config → shamil hon missing
        for (const f of CONFIG_FIELDS) {
            const v = def[f]
            if (v === undefined || v === null || v === '') continue
            if (f === 'price') {
                const price = Math.round(Number(v))
                if (!Number.isFinite(price) || price < CONFIG_MIN_PRICE) {
                    console.warn(`[STORE] global.storeProducts: Price "${code}" valid nahi hai (min ${CONFIG_MIN_PRICE}), dilewati`)
                    continue
                }
                pr.price = price
            } else if (f === 'cat') {
                if (CATS[v]) pr.cat = v
                else console.warn(`[STORE] global.storeProducts: Category "${v}" ke liye "${code}" maujood nahi hai (${Object.keys(CATS).join('/')})`)
            } else {
                pr[f] = String(v)
            }
        }
        n++
    }

    // Delete karein Product default/config jo ho chuka maujood nahi hai mein config.js (mis. sc-rpg).
    // Product jo added manual ke zariye .addproduk nahi disentuh, aur Product ke sath order Active ditahan pehle.
    let pruned = 0
    for (const [code, pr] of Object.entries(d.products)) {
        if (Object.prototype.hasOwnProperty.call(conf, code)) continue
        const managed = pr.src === 'config' || pr.src === 'seed' || (pr.src === undefined && DEFAULT_CODES.has(code))
        if (!managed) continue
        // Order 'pending' jo ho chuka ke zariye time limit Pay karein dianggap basi (poller gateway sakta sirf nahi Road,
        // toh statusnya nahi kabhi toh expired aur Product nahi kabhi Deleted). Tandai expired, mat toh penghalang.
        const c = cfg()
        const limit = (Number(c.ttlMin) + Number(c.graceMin)) * 60_000
        let live = 0
        for (const o of activeOrdersOf(code)) {
            if (o.createdAt && Date.now() - o.createdAt > limit) { o.status = 'expired'; continue }
            live++
        }
        if (live) {
            console.log(`[STORE] Product \"${code}\" ho chuka maujood nahi hai mein config.js lekin abhi bhi ke paas hai ${live} order Active, ditahan pehle`)
            continue
        }
        delete d.products[code]
        pruned++
        console.log(`[STORE] Product "${code}" deleted kyunki ho chuka maujood nahi hai mein global.storeProducts`)
    }
    if (n || pruned) saveDB(global.kdb)
    return n
}

export const productsOf = (key) => Object.values(storeDB().products).filter(pr => catKey(pr) === key)

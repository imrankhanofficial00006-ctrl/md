// cr: Abdul MD
// Logika Shop ke liye Products List aur Purchase.

import { saveDB } from '../core/system.js'
import { storeReply, sendThumb } from './merchant.js'
import { listRentals } from '../core/data.js'
import { cfg, gwReady, merchantDB, ACTIVE, rp, quick, pick, row, sendBtn, storeDB, available, stockLabel } from './merchant.js'
import { CATS, catKey, catOf, deliveryLabel, productsOf, seedProducts, autoSeed } from './catalog.js'

export const PICKER_MAX = 10
export const homeBtn = (p) => quick('🏠 Menu Shop', `${p}store`)
export const ownerNumber = () => String((global.owners || [])[0] || '').replace(/\D/g, '')

// ───────── Display ─────────
export function menuView(p, isOwner) {
    const c = cfg()
    const all = Object.values(storeDB().products)
    const catRows = Object.entries(CATS)
        .map(([key, cat]) => ({ key, cat, n: productsOf(key).length }))
        .filter(x => x.n > 0)
        .map(x => row(`${x.cat.emoji} ${x.cat.name}`.slice(0, 24), `${p}Category ${x.key}`, `${x.n} Product • ${x.cat.desc}`.slice(0, 72)))

    // WhatsApp membatasi 10 Row per list Options, toh dibagi dua Button:
    // Category (Max 7 Row) aur layanan + order main + owner (Max 9 Row).
    const catSections = [{ title: 'Category Product', rows: [...catRows, row('Search karein Product', `${p}caritoko`, 'Search karein Product ke sath Word key')] }]
    const moreSections = [
        {
            title: 'Layanan',
            rows: [
                row('Rent Bot', `${p}Rent`, 'Package Rent bot ke liye Group'),
                row('Donate', `${p}Donate`, 'Donate ke zariye QRIS GoPay')
            ]
        },
        {
            title: 'Order Saya',
            rows: [
                row('🧾 Check karein Order', `${p}cekorder`, 'Check karein status Payment'),
                row('📜 History', `${p}riwayatorder`, 'History pembelianmu'),
                row('🚫 Cancel karein Order', `${p}batalbayar`, 'Cancel karein order jo abhi pay nahi hua')
            ]
        }
    ]
    if (isOwner) {
        moreSections.push({
            title: 'Owner',
            rows: [
                row('📊 Omset', `${p}omset`, 'Rekap Sale, Rent, aur Donate'),
                row('📋 Waiting Pay karein', `${p}orderaktif`, 'Order jo abhi pay nahi hua'),
                row('🩺 Check karein Gateway', `${p}merchantcek`, 'Token, login GoBiz, Transaction Latest'),
                row('📈 Status Shop', `${p}tokostat`, 'Summary otomatisasi Shop, Rent, aur gateway'),
                row('📖 Guide Owner', `${p}tokopanduan`, 'Method kelola Product & pengiriman automatic')
            ]
        })
    }

    const lines = Object.entries(CATS)
        .map(([key, cat]) => ({ cat, n: productsOf(key).length }))
        .filter(x => x.n > 0)
        .map(x => `┃ ${x.cat.emoji} ${x.cat.name} (${x.n})`)

    const buttons = [pick('Select karein Category', catSections), pick('Menu Baqi', moreSections)]
    const wa = ownerNumber()
    buttons.push(wa ? { type: 'url', text: '💬 Chat Owner', url: `https://wa.me/${wa}` } : quick('Tamam Product', `${p}order`))

    return {
        text:
            `\n` +
            `╭─▣「 *${c.storeName.toUpperCase()}* 」▣─╮\n` +
            (lines.length ? lines.join('\n') + '\n' : '┃ Katalog abhi bhi empty hai\n') +
            `┃ Rent Bot\n┃ Donate\n` +
            `╰─────────────➤\n\n` +
            `Pay karein QRIS GoPay\n⚡ Confirm automatic\n📦 Product seedha sent\n\n` +
            `_${all.length} Product Available. Select karein Category ke zariye Button neeche._`,
        buttons
    }
}

export function categoryView(p, key) {
    const cat = CATS[key]
    const list = productsOf(key)
    const ready = list.filter(pr => available(pr) > 0)
    const text =
        `${cat.emoji} *${cat.name.toUpperCase()}*\n_${cat.desc}_\n\n` +
        list.map(pr =>
            `${cat.emoji} *${pr.name}*\n   💰 ${rp(pr.price)}  |  📦 ${stockLabel(pr)}\n   🚚 ${deliveryLabel(pr)}`
        ).join('\n\n') +
        `\n\nTap *Select karein Product* buy karne ke liye.` +
        (ready.length > PICKER_MAX ? `\nProduct baqi: ${p}order <kode>` : '')
    const buttons = []
    if (ready.length) {
        buttons.push(pick('Select karein Product', [{
            title: `${cat.emoji} ${cat.name}`.slice(0, 24),
            rows: ready.slice(0, PICKER_MAX).map(pr => row(pr.name.slice(0, 24), `${p}order ${pr.code}`, `${rp(pr.price)} • Stock ${stockLabel(pr)}`))
        }]))
    }
    buttons.push(homeBtn(p))
    return { text, buttons }
}

export const GUIDE = (p) =>
    `📖 *GUIDE OWNER SHOP*\n\n` +
    `*Add karein Product*\n${p}addproduk code|Name|Price|Description\n\n` +
    `*Set karein Category*\n${p}setkat code|script/web/jasa/doosra\n\n` +
    `*Pengiriman automatic (script, source code, wagera)*\n${p}setkirim code|link ya Text\nFill karein ye sent ke har Buyer waise lunas. Delete karein ke sath ${p}setkirim code|-\n\n` +
    `*Item different per Buyer (Account, key)*\n${p}addstok code item (ek item per Row)\n\n` +
    `*Link demo*\n${p}setdemo code|https://... (delete karein ke sath -)\n\n` +
    `*Change karein / delete karein*\n${p}editproduk code|Name/Price/Description|score\n${p}delproduk code\n\n` +
    `*Katalog example*\n${p}isitoko → add karein Product example jo abhi maujood nahi hai\n\n` +
    `*Pantau*\n${p}tokostat  |  ${p}omset  |  ${p}orderaktif  |  ${p}merchantcek\n\n` +
    `*Report & Tool gateway*\n${p}summary [guzra kal|YYYY-MM-DD] → pemasukan Daily se GoBiz\n${p}Transaction [minute] → Money enter karein Latest\n${p}qrcard nominal [Note] → Card QRIS ke liye menagih manual\n${p}strukpdf ID → Receipt order lunas mein PDF\n\n` +
    `*Rent bot*\nPackage configured mein config.js (global.sewaPlans). Pay karein QRIS GoPay automatic Active waise lunas. Kelola: ${p}pesanansewa, ${p}listsewa, ${p}addsewa, ${p}delsewa\n\n` +
    `Product baghair .setkirim aur baghair Stock processed manual: owner dikabari waqt Payment enter karein.`

// ───────── Command ─────────



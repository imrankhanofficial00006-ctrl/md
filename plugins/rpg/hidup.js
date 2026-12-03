// cr: Abdul MD
const sv = require('../../lib/survival')
const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')

const NAME = (k) => sv.ITEMS[k].nama
const effect = (it) => [it.lapar && `Bhook lagi hai ${it.lapar > 0 ? '+' : ''}${it.lapar}`, it.haus && `Pyaas lagi hai ${it.haus > 0 ? '+' : ''}${it.haus}`, it.energi && `taqat +${it.energi}`, it.hp && `HP +${it.hp}`].filter(Boolean).join(', ')

function card(sender, name = '') {
  const { u, v } = sv.status(sender)
  const lines = [
    `*CONDITION BERTAHAN ALIVE*${name ? ' - ' + name : ''}`,
    '',
    `HP     ${sv.bar(v.hp)}`,
    `Taqat ${sv.bar(v.energi)}`,
    `Bhook lagi hai ${sv.bar(v.lapar)}`,
    `Pyaas lagi hai ${sv.bar(v.haus)}`,
    '',
    `Balance  : ${rp(u.money || 0)}`,
    `Limit  : ${u.limit || 0}`
  ]
  if (v.down) lines.push('', 'STATUS: PINGSAN - use karein rs ke liye ghar sick.')
  else if (v.lapar < 25 || v.haus < 25) lines.push('', 'Warning: aap taqreeban kelaparan/kehausan, HP hoga down.')
  return lines.join('\n')
}

module.exports = {
  name: 'hidup',
  command: ['hidup', 'vital', 'kondisi', 'warung', 'makan', 'minum', 'obat', 'tasku', 'tidurlelap', 'rs'],
  category: 'rpg',
  desc: 'Mode bertahan Alive: check karein Condition, khareedein & konsumsi Food, sleep, Hospital. Har feature bot use karta hai taqat, balance, aur limit.',
  usage: '.hidup | .warung [khareedein <barang> [Amount]] | .makan <barang|gratis> | .minum <barang> | .obat | .tasku | .tidurlelap | .rs',
  run: async (ctx) => {
    const { sender, command, args, prefix, msg, reply } = ctx
    const p = prefix
    const name = msg.pushName || ''
    switch (command) {
      case 'hidup': case 'vital': case 'kondisi':
        return reply(card(sender, name) + `\n\nFee feature: har command use karta hai taqat + balance (+ limit ke liye feature bhaari). Premium Discount 50%.\nFill karein repeat: ${p}warung, ${p}tidurlelap, ${p}kerja, ${p}daily.`)

      case 'warung': {
        if ((args[0] || '').toLowerCase() === 'beli') {
          const key = (args[1] || '').toLowerCase(); const qty = Math.max(1, Math.min(20, parseInt(args[2], 10) || 1))
          if (!sv.ITEMS[key]) return reply(`Item nahi maujood hai. Dekhein list: ${p}Shop`)
          const r = sv.buy(sender, key, qty)
          if (!r.ok) return reply(`Balance kaafi nahi hai. Zaroorat hai ${rp(r.total)}.`)
          return reply(`Khareedein ${qty} ${NAME(key)} seharga ${rp(r.total)}.\nPakai: ${p}${sv.ITEMS[key].hp ? 'Medicine' : sv.ITEMS[key].haus > 0 && !sv.ITEMS[key].lapar ? 'drink' : 'eat'} ${key}`)
        }
        const list = Object.entries(sv.ITEMS).map(([k, it]) => `- ${k} (${it.nama}) ${rp(it.harga)} : ${effect(it)}`)
        return reply(`*WARUNG*\n\n${list.join('\n')}\n\nBeli: ${p}Shop khareedein <kode> [Amount]\nFree har 6 ghanta: ${p}eat Free`)
      }

      case 'makan': case 'minum': case 'obat': {
        let key = (args[0] || '').toLowerCase()
        if (command === 'obat' && !key) key = 'Medicine'
        if (!key) return reply(`Misaal: ${p}${command} ${command === 'minum' ? 'air' : command === 'obat' ? 'Medicine' : 'Rice'}\nItem bought pehle mein ${p}Shop. Check karein fill karein Bag: ${p}tasku`)
        if (key === 'gratis') {
          const r = sv.freeMeal(sender)
          if (!r.ok) return reply(`Jatah Free khatam. Koshish karein dobara ${r.wait} minute dobara.`)
          return reply(`Sakta hai jatah eat & drink Free se Shop.\n\n${sv.bar(r.v.lapar).replace(/^/, 'Bhook lagi hai ')}\n${sv.bar(r.v.haus).replace(/^/, 'Pyaas lagi hai ')}`)
        }
        // Food RPG (rendang, steak, wagera.) ditangani rpg-core: naam command .makan istemal hota hai saath
        if (command === 'makan' && !sv.ITEMS[key]) return require('./rpg-core').run(ctx)
        if (!sv.ITEMS[key]) return reply(`Item nahi known. Dekhein ${p}Shop`)
        const qty = Math.max(1, Math.min(10, parseInt(args[1], 10) || 1))
        const r = sv.eat(sender, key, qty)
        if (!r.ok) return reply(`Aap nahi ke paas hai ${NAME(key)} (x${qty}). Khareedein: ${p}Shop khareedein ${key}`)
        return reply(`Use karta hai ${qty} ${NAME(key)}.\n\n${card(sender)}`)
      }

      case 'tasku': {
        const { u } = sv.status(sender)
        const ent = Object.entries(u.inv || {})
        if (!ent.length) return reply(`Tasmu khali. Belanja di ${p}warung.`)
        return reply(`*TASKU*\n\n${ent.map(([k, n]) => `- ${NAME(k)} x${n} (${effect(sv.ITEMS[k])})`).join('\n')}`)
      }

      case 'tidurlelap': {
        const r = sv.sleep(sender)
        if (!r.ok) return reply(r.hungry ? `Nahi sakta hai sleep nyenyak waqt Bhook lagi hai/Pyaas lagi hai. Eat & drink pehle (${p}warung).` : `Abhi nahi neend aa rahi hai. Sakta hai sleep dobara ${r.wait} minute dobara.`)
        return reply(`Sleep nyenyak. Taqat +${Math.round(r.gain)}, HP +10 (Bhook lagi hai & Pyaas lagi hai kam ho gaya thora).\n\n${card(sender)}`)
      }

      case 'rs': {
        const r = sv.hospital(sender)
        if (r.notNeeded) return reply('Aap nahi zaroorat hai ghar sick (HP abhi bhi healthy).')
        if (r.poor) return reply('Fee Hospital Rp5.000, saldomu kam. Intezar karein sadar khud (Max 20 minute) ya talash karein paise pehle.')
        return reply(`Dirawat ghar mein sick (Rp5.000).\n\n${card(sender)}`)
      }
    }
  }
}

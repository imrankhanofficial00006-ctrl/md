// cr: Abdul MD
module.exports = {
  name: 'calc',
  command: ['calc', 'hitung', 'kalkulator'],
  category: 'tools',
  desc: 'Kalkulator (+ - * / % ^ aur kurung)',
  usage: '<ekspresi>',
  run: async ({ text, prefix, reply }) => {
    if (!text) return reply(`Misaal: ${prefix}calc (12+8)*3/4`)

    const expr = text
      .replace(/[x×]/gi, '*')
      .replace(/[:÷]/g, '/')
      .replace(/\^/g, '**')
      .replace(/,/g, '.')

    // sirf number, operator, dot, aur kurung jo ijazat ke zariye
    if (expr.length > 100 || !/^[\d+\-*/%().\s]+$/.test(expr)) {
      return reply('Ekspresi ghalat hai. Sirf number aur operator + - * / % ^ ( ) jo diperbolehkan.')
    }

    let value
    try {
      value = Function(`"use strict"; return (${expr})`)()
    } catch {
      return reply('Ekspresi ghalat hai.')
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) return reply('Nateeja ghalat hai.')

    await reply(`${text} = *${Number(value.toFixed(10)).toLocaleString('id-ID', { maximumFractionDigits: 10 })}*`)
  }
}

// cr: Abdul MD
// Encode / decode: base64, hex, biner, url, rot13, caesar, back
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const caesar = (t, k) => t.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + k) % 26 + 26) % 26 + b) })
const M = {
  base64: { enc: t => Buffer.from(t, 'utf8').toString('base64'), dec: t => { const s = t.replace(/\s/g, ''); if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(s)) throw new Error('nahi hai base64'); return Buffer.from(s, 'base64').toString('utf8') } },
  hex: { enc: t => Buffer.from(t, 'utf8').toString('hex'), dec: t => { const s = t.replace(/\s|0x/g, ''); if (!/^([0-9a-f]{2})+$/i.test(s)) throw new Error('nahi hai hex'); return Buffer.from(s, 'hex').toString('utf8') } },
  biner: { enc: t => [...Buffer.from(t, 'utf8')].map(b => b.toString(2).padStart(8, '0')).join(' '), dec: t => { const p = t.trim().split(/\s+/); if (!p.every(x => /^[01]{8}$/.test(x))) throw new Error('nahi hai biner 8-bit'); return Buffer.from(p.map(x => parseInt(x, 2))).toString('utf8') } },
  url: { enc: t => encodeURIComponent(t), dec: t => decodeURIComponent(t) },
  rot13: { enc: t => caesar(t, 13), dec: t => caesar(t, 13) },
  balik: { enc: t => [...t].reverse().join(''), dec: t => [...t].reverse().join('') },
}
const spec = {
  name: 'sandi', alias: ['encode', 'decode', 'enkripsi', 'dekripsi'], category: 'asisten', noLimit: true, cmds: ['sandi'],
  desc: 'Encode/decode text: base64, hex, biner, url, rot13, caesar, back',
  run: async ({ m, args, command, prefix, reply }) => {
    const mode = ['decode', 'dekripsi'].includes(command) ? 'dec' : 'enc'
    let method = (args[0] || '').toLowerCase(); const rest = args.slice(1).join(' ') || K.quotedText(m)
    const help = `☾ ${B('PASSWORD')}\n${prefix}encode base64 Salam\n${prefix}decode base64 aGFsbw==\n\n${B('Method')} : base64, hex, biner, url, rot13, back, caesar<n> (mis. caesar3)\n_Bisa reply kar raha hai paigham ke taur par text._`
    if (!method || !rest) return reply(help)
    if (rest.length > 3000) return reply('✕ Text bohot lamba hai (Max 3000 Character).')
    let out; const cm = method.match(/^caesar(-?\d{1,2})?$/)
    if (cm) { const k = cm[1] ? parseInt(cm[1], 10) : 3; out = caesar(rest, mode === 'enc' ? k : -k); method = `caesar (swipe karein ${k})` }
    else if (M[method]) { try { out = M[method][mode](rest) } catch (e) { return reply(`✕ Nakaam ${mode === 'dec' ? 'decode' : 'encode'}: ${e.message || 'input valid nahi hai'}.`) } }
    else return reply(help)
    return reply(`☾ ${B(mode === 'enc' ? 'ENCODE' : 'DECODE')} — ${method.toUpperCase()}\n\n${out}`)
  },
}

export default fromSpec(spec)

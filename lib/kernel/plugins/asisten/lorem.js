// cr: Abdul MD
import { fromSpec } from '../../lib/platform/wa.js'
const LAT = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ')
const IND = 'App ye created ke liye helping User complete kar raha hai Job ke sath fast aur asaan har Feature dirancang simple lekin Fixed Complete is liye tim sakta working zyada efisien data Saved Safe aur sakta diakses kab sirf ke zariye berbagai Device desain jo saaf create kar raha hai Display nyaman dekha gaya Report dihasilkan automatic agar keputusan sakta taken taur par exact Customer mila EXP Best se start tak end'.split(' ')
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const sentence = (w) => { const s = Array.from({ length: 7 + Math.floor(Math.random() * 9) }, () => pick(w)); s[0] = s[0][0].toUpperCase() + s[0].slice(1); return s.join(' ') + '.' }
const spec = {
  name: 'lorem', alias: [], category: 'asisten', noLimit: true, cmds: ['lorem'],
  desc: 'Text dummy Lorem Ipsum (add karein "id" ke liye Version Indonesia), 1–5 Paragraph',
  run: async ({ args, reply }) => {
    const a = args.map(x => x.toLowerCase()), id = a.includes('id') || a.includes('indo')
    const n = Math.min(5, Math.max(1, parseInt(a.find(x => /^\d+$/.test(x)), 10) || 1)), w = id ? IND : LAT
    return reply(Array.from({ length: n }, (_, i) => { const s = Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => sentence(w)); if (!id && i === 0) s[0] = 'Lorem ipsum dolor sit amet, ' + s[0][0].toLowerCase() + s[0].slice(1); return s.join(' ') }).join('\n\n'))
  },
}

export default fromSpec(spec)

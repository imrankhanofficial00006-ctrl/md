// cr: Abdul MD
// Sosial & fun: jadian (shoot/accept/reject karein/putus/pasanganku), check karein handsome/khoobsurat, quotes, dimanakah, number, wagera
const kit = require('../../lib/kit')
const { panel } = require('../../lib/uitext')
const { getTargets, userOf } = require('../../lib/utils')
const { open } = require('../../lib/jstore')
const { getUser, save } = require('../../lib/db')

const st = open('relationship', { users: {} })
const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const pick = (l) => l[Math.floor(Math.random() * l.length)]
const R = (jid) => { const id = userOf(jid); return (st.data.users[id] ||= { pasangan: '', pending: '', dari: '', sejak: 0, exp: 0 }) }
const tag = (j) => `@${userOf(j)}`
const days = (t) => Math.max(0, Math.floor((Date.now() - t) / 86400000))
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
const dayKey = () => new Date().toISOString().slice(0, 10)

const send = (c, text, mentions) => c.sock.sendMessage(c.from, { text, mentions }, { quoted: c.msg })

const TEMBAK_EXP = 600000
const meter = (kind, c) => {
  const pct = hash(`${userOf(c.sender)}|${kind}|${dayKey()}`) % 101
  const L = {
    ganteng: [['Cermin aja nangis liat muka lo 😭', 'Sabar ya bro, jangan ngaca siang bolong'], ['Ganteng tipis-tipis, kayak sinyal di gunung 📶', 'Dari jauh keren, dari deket ngagetin'], ['Bisa lah kalau gelap dikit dan pakai filter 😅', 'Lumayan, nilai plus di kepribadian'], ['Bikin cewek lupa password IG-nya 😎', 'Auto jadi FYP cewek-cewek TikTok'], ['COWOK TERGANTENG SEALAM SEMESTA!! 😎🔥', 'Kalau nongol, cermin nyalamin dulu']],
    cantik: [['Kamera depan lagi error kayaknya 😭', 'Sabar ya, yang penting hati'], ['Manis kalau diliat dari samping 😅', 'Cantik natural, tanpa filter berasa'], ['Senyum dikit, banyak yang naksir 😊', 'Glowing walau tanpa skincare'], ['Bikin cowok lupa chat mantannya 💘', 'Cantiknya bikin sinyal naik'], ['CEWEK TERCANTIK SEJAGAT RAYA!! 👑✨', 'Bidadari jatuh dari mana nih?']]
  }[kind]
  const tier = L[Math.min(4, Math.floor(pct / 20.01))]
  return `📊 *Level ${kind} aap din ye*\n${'█'.repeat(Math.round(pct / 10))}${'░'.repeat(10 - Math.round(pct / 10))} *${pct}%*\n\n${pick(tier)}`
}

const BUCIN = ['Aku bukan orang sempurna, tapi aku bisa jadi sempurna buat kamu.', 'Aap wo kayak Coffee, banayein mushkil sleep lekin banayein ketagihan.', 'Pyaar wo nahi Question kaun jo sab se purana, lekin kaun jo sab se bertahan.', 'Agar aap toh Issue, main rela nahi ke paas hai solution.', 'Day-hariku colored jab se maujood hai aap, sisanya sirf Gray-Gray.', 'Nahi zaroorat toh Star, sirf toh Reason main muskurahat har roz.', 'Main nahi zaroorat hai Google, kyunki tamam jo main search karein maujood hai mein aap.', 'Kamu itu seperti WiFi: tanpamu aku kehilangan koneksi dengan dunia.']
const SADBOY = ['Yang paling sakit bukan ditinggal pergi, tapi dibiarkan berharap.', 'Kabhi kabhi chup nahi berarti bilkul theek sirf, sirf thaka hua explaining.', 'Main kabhi toh Reason senyummu, abhi sirf toh Story mein Period lalumu.', 'Mat bohot zyada accha par log jo nahi kabhi menghargai.', 'Ikhlas wo nahi bhool gaya, lekin stop umeed hai.', 'Yaad aati hai wo bhaari, apalagi agar jo dirindukan ho chuka nahi peduli.', 'Malam ini sepi, seperti hatiku yang kau tinggal pergi.']

const specs = {
  tembak: { desc: 'Nembak koi shakhs toh Partner (mention/reply). Wo reply karein ke sath .terima / .tolak', usage: '@user', example: '@user', args: true, group: true, run: async (c) => {
    const [t] = getTargets(c.msg, c.args); if (!t) throw bad('Tag ya reply log jo chahte hain shot.')
    if (userOf(t) === userOf(c.sender)) throw bad('Period nembak diri khud 😅')
    const me = R(c.sender); const he = R(t)
    if (me.pasangan) throw bad(`Aap abhi bhi berpacaran ke sath ${tag(me.pasangan)}. Putus pehle (.putus).`)
    if (he.pasangan) throw bad(`${tag(t)} ho chuka ke paas hai Partner.`)
    if (he.pending && Date.now() - he.pendingAt < TEMBAK_EXP) throw bad(`${tag(t)} ho raha waiting jawab shakhs doosra.`)
    he.pending = userOf(c.sender); he.pendingAt = Date.now(); st.save()
    await send(c, `💘 *PERNYATAAN PYAAR* 💘\n\n${tag(c.sender)} shooting ${tag(t)}!\n\nReply karein ke sath:\n✅ ${c.prefix}terima\n❌ ${c.prefix}reject karein\n\n_(valid hai 10 minute)_`, [c.sender, t]); return null
  } },
  terima: { desc: 'Accept tembakan pyaar jo dakhil hon', run: async (c) => {
    // .terima / .tolak <kode order> ka Shop (plugins/store/Product.js) sharing naam ke sath jadian: serahkan Shop mein agar argumen = code order jo maujood hai
    if (!c.isGroup) throw bad('Ye Feature sirf use ho sakta hai Group mein.')
    const me = R(c.sender)
    if (!me.pending || Date.now() - (me.pendingAt || 0) > TEMBAK_EXP) throw bad('Maujood nahi hai jo menembakmu (ya ho chuka Expired).')
    const from = `${me.pending}@s.whatsapp.net`; const he = R(from)
    if (he.pasangan) { me.pending = ''; st.save(); throw bad('Wo ke paas pehle se hai Partner doosra 😬') }
    me.pasangan = userOf(from); he.pasangan = userOf(c.sender); me.sejak = he.sejak = Date.now(); me.pending = ''; st.save()
    await send(c, `🎉 *MUBARAK, AAP SAB OFFICIAL JADIAN!* 🎉\n\n💑 ${tag(from)} ❤️ ${tag(c.sender)}\n📅 ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}\n\nUmeed hai langgeng ya 💞`, [from, c.sender]); return null
  } },
  tolak: { desc: 'Reject karein tembakan pyaar jo dakhil hon', run: async (c) => {
    // .terima / .tolak <kode order> ka Shop (plugins/store/Product.js) sharing naam ke sath jadian: serahkan Shop mein agar argumen = code order jo maujood hai
    if (!c.isGroup) throw bad('Ye Feature sirf use ho sakta hai Group mein.')
    const me = R(c.sender)
    if (!me.pending) throw bad('Maujood nahi hai jo menembakmu.')
    const from = `${me.pending}@s.whatsapp.net`; me.pending = ''; st.save()
    await send(c, `💔 ${tag(c.sender)} rejected pyaar ${tag(from)}.\n${pick(['Sabar ya, masih banyak ikan di laut 🐟', 'Fixed himmmat, Soulmate nahi kahan 🌱', 'Tenang, cinta sejati pasti datang 💫'])}`, [from, c.sender]); return null
  } },
  putus: { desc: 'Putuskan connection Dating', group: true, run: async (c) => {
    const me = R(c.sender); if (!me.pasangan) throw bad('Aapne abhi nahi ke paas hai Partner.')
    const partner = `${me.pasangan}@s.whatsapp.net`; const he = R(partner); const d = days(me.sejak)
    me.pasangan = ''; me.sejak = 0; if (he.pasangan === userOf(c.sender)) { he.pasangan = ''; he.sejak = 0 }; st.save()
    await send(c, `💔 *AAP SAB OFFICIAL PUTUS!*\n\n${tag(c.sender)} ✖️ ${tag(partner)}\nConnection bertahan ${d} din.\n${pick(['Semoga kalian menemukan kebahagiaan masing-masing.', 'Tamam maujood hai masanya, Fixed himmmat ya.', 'Mungkin ini memang yang terbaik.'])}`, [c.sender, partner]); return null
  } },
  pasanganku: { desc: 'Check karein status Dating aap (ya shakhs jo mein-mention)', usage: '[@user]', group: true, optional: true, run: async (c) => {
    const [t] = getTargets(c.msg, c.args); const who = t || c.sender; const me = R(who)
    if (!me.pasangan) { await send(c, `💔 ${tag(who)} abhi bhi jomblo.\nTry karein shoot koi shakhs: ${c.prefix}shoot @user`, [who]); return null }
    const p = `${me.pasangan}@s.whatsapp.net`; const d = days(me.sejak)
    await send(c, `💞 *STATUS CONNECTION*\n\n${tag(who)} ❤️ ${tag(p)}\n📅 Jadian jab se ${new Date(me.sejak).toLocaleDateString('id-ID', { dateStyle: 'long' })}\n⏳ Ho chuka *${d} din*${d >= 365 ? ' 🎊 se zyada setahun!' : d >= 100 ? ' 🎉' : ''}`, [who, p]); return null
  } },
  gantengcek: { desc: 'Check karein level kegantengan aap din ye', run: async (c) => meter('handsome', c) },
  cantikcek: { desc: 'Check karein level kecantikan aap din ye', run: async (c) => meter('khoobsurat', c) },
  quotebucin: { desc: 'Quotes bucin Random', run: async () => `💘 ${pick(BUCIN)}` },
  sadboy: { desc: 'Quotes udas Random', run: async () => `🥀 ${pick(SADBOY)}` },
  dimanakah: { desc: 'Ask "dimanakah ...?" answered Random', usage: '<pertanyaan>', example: 'dimanakah jodohku', args: true, run: async (c) => `❓ *Sawal:* dimanakah ${c.text}\n💬 *Jawab:* ${pick(['di neraka', 'mein Jannat', 'di mars', 'beech mein Sea', 'di dadamu', 'di hatimu >///<', 'neeche Mattress', 'di dalam mimpi'])}` },
  carabalikan: { desc: 'Method balikan sama Ex', run: async () => pick(['Badut paling setia yang masih berharap dia balik lagi padahal udah punya yang baru 🤡', 'Sirf move on, baad mein wo jo nyariin 😌', 'Mulai dari upgrade diri, bukan upgrade kuota buat stalking 📱']) },
  angka: { desc: 'Guess karein number 0-9, sahi sakta hai bonus exp', usage: '<0-9>', example: '5', args: true, run: async (c) => {
    if (!/^[0-9]$/.test(c.args[0])) throw bad('Enter karein Number 0 pahunch gaya 9.')
    const bot = String(Math.floor(Math.random() * 10)); const ok = bot === c.args[0]; const bonus = ok ? 100 + Math.floor(Math.random() * 200) : 1 + Math.floor(Math.random() * 99)
    getUser(c.sender).exp += bonus; save()
    return `🎲 *GUESS KAREIN Number*\n\n🎯 Aap : *${c.args[0]}*\n🤖 Bot : *${bot}*\n\n${ok ? '✅ SAHI!' : '❌ Galat'}  +${bonus} exp`
  } }
}
module.exports = kit.multi({ name: 'haimiya-social', category: 'fun', emoji: '💘', desc: 'Jadian (shoot/accept/putus), check karein handsome/khoobsurat, quotes bucin & udas', specs, alias: { pacarku: 'pasanganku', jadian: 'shoot' } })

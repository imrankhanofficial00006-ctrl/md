// cr: Abdul MD
// .setvercel <token> [teamId] -> save karein token Vercel milikmu khud (chat Private)
// .setvercel                   -> dekhein status      .setvercel delete karein -> delete karein token milikmu
// .setvercel global <token> [teamId] -> (owner) tabdeel karein token default mein config.js
import { updateConfigBlock } from '../../lib/core/file.js'
import { getOwn, setOwn, delOwn, resolve, mask, secretGuard, wipeMessage } from '../../lib/core/usercreds.js'

let handler = async (m, { sock, text, prefix, command, reply, sender, isOwner }) => {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const cmd = `${prefix}${command}`

    if (!args.length) {
        const own = getOwn(sender, 'vercel')
        const now = resolve('vercel')
        const sumber = now.source === 'user' ? 'token milikmu' : now.source === 'config' ? 'default bot (config.js)' : 'abhi maujood nahi hai'
        return reply(
            `▲ *VERCEL TOKEN*\n\n` +
            `• Token aap : \`${own ? mask(own.token) : 'abhi set nahi hua'}\`\n` +
            `• Team ID    : ${own?.teamId || '-'}\n` +
            `• Jo istemal hota hai : ${sumber}\n\n` +
            `Save karein: *${cmd} <token> [teamId]*\nDelete karein : *${cmd} delete karein*\n` +
            `_Lakukan chat mein Private. Teamid sirf filled agar deploy ke Team._`
        )
    }

    if (/^(hapus|delete|del|reset)$/i.test(args[0])) {
        return reply(delOwn(sender, 'vercel') ? '🗑️ Token Vercel milikmu deleted.' : 'Aapne abhi nahi save kar raha hai token Vercel.')
    }

    if (/^(global|config)$/i.test(args[0])) {
        if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
        if (!args[1]) return reply(`Misaal: *${cmd} global <token> [teamId]*`)
        if (!(await secretGuard(sock, m, reply, prefix))) return
        global.vercel = { ...(global.vercel || {}), token: args[1], teamId: args[2] || '' }
        const saved = updateConfigBlock('vercel', { token: args[1], teamId: args[2] || '' })
        await wipeMessage(sock, m)
        return reply(saved ? '✅ Token Vercel default (config.js) updated.' : '✅ Token default Active mein memory, lekin Failed! Save nahi ho saka ke config.js.')
    }

    if (!(await secretGuard(sock, m, reply, prefix))) return
    const [token, teamId] = args
    if (token.length < 20 || !/^[\w-]+$/.test(token)) return reply('Token nahi nazar aa raha hai valid. Banayein token mein vercel.com/account/tokens')
    const st = setOwn(sender, 'vercel', { token, teamId: teamId || '' })
    await wipeMessage(sock, m)
    return reply(`✅ *Token Vercel ${st === 'diganti' ? 'change kiya ja sakta hai ke sath naya wala' : 'Saved'}* aur istemal hota hai ke liye akunmu sirf. Nahi zaroorat hai set repeat dobara.

Koshish karein: ${prefix}vercel listvercel
_Pesan contains token ho chuka koshish karein delete kiya gaya; agar abhi bhi maujood hai, delete karein manual._`)
}

handler.command = ['setvercel']
handler.help = ['setvercel <token> [teamId]']
handler.tags = ['vercel']

export default handler

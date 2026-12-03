// cr: Abdul MD
// .setdo <token> -> save karein token DigitalOcean milikmu khud (chat Private)
// .setdo                -> dekhein status      .setdo delete karein -> delete karein token milikmu
// .setdo global <token> -> (owner) tabdeel karein token default mein config.js
import { applyConfigChanges } from '../../lib/core/file.js'
import { getOwn, setOwn, delOwn, resolve, mask, secretGuard, wipeMessage } from '../../lib/core/usercreds.js'

let handler = async (m, { sock, text, prefix, command, reply, sender, isOwner }) => {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const cmd = `${prefix}${command}`

    if (!args.length) {
        const own = getOwn(sender, 'digitalocean')
        const now = resolve('digitalocean')
        const sumber = now.source === 'user' ? 'token milikmu' : now.source === 'config' ? 'default bot (config.js)' : 'abhi maujood nahi hai'
        return reply(
            `☾ *DIGITALOCEAN TOKEN*\n\n` +
            `• Token aap : \`${own ? mask(own.token) : 'abhi set nahi hua'}\`\n` +
            `• Jo istemal hota hai : ${sumber}\n\n` +
            `Save karein: *${cmd} <token>*\nDelete karein : *${cmd} delete karein*\n` +
            `_Lakukan chat mein Private. VPS banaya gaya mein Account DigitalOcean milikmu (Fee ditanggung akunmu)._`
        )
    }

    if (/^(hapus|delete|del|reset)$/i.test(args[0])) {
        return reply(delOwn(sender, 'digitalocean') ? '🗑️ Token DigitalOcean milikmu deleted.' : 'Aapne abhi nahi save kar raha hai token DigitalOcean.')
    }

    if (/^(global|config)$/i.test(args[0])) {
        if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
        if (!args[1]) return reply(`Misaal: *${cmd} global <token>*`)
        if (!(await secretGuard(sock, m, reply, prefix))) return
        global.kdigitalocean = { ...(global.kdigitalocean || {}), token: args[1] }
        const saved = applyConfigChanges([{ op: 'nested', path: 'digitalocean.token', value: args[1] }]).ok
        await wipeMessage(sock, m)
        return reply(saved ? '✅ Token DigitalOcean default (config.js) updated.' : '✅ Token default Active mein memory, lekin Failed! Save nahi ho saka ke config.js.')
    }

    if (!(await secretGuard(sock, m, reply, prefix))) return
    const token = args[0]
    if (token.length < 20 || !/^[\w-]+$/.test(token)) return reply('Token nahi nazar aa raha hai valid. Banayein token (Read & Write) mein cloud.digitalocean.com/account/api/tokens')
    const st = setOwn(sender, 'digitalocean', { token })
    await wipeMessage(sock, m)
    return reply(`✅ *Token DigitalOcean ${st === 'diganti' ? 'change kiya ja sakta hai ke sath naya wala' : 'Saved'}* aur istemal hota hai ke liye akunmu sirf. Nahi zaroorat hai set repeat dobara.

Koshish karein: ${prefix}listvps
_Pesan contains token ho chuka koshish karein delete kiya gaya; agar abhi bhi maujood hai, delete karein manual._`)
}

handler.command = ['setdo']
handler.help = ['setdo <token>']
handler.tags = ['vps']

export default handler

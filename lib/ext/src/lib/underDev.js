// cr: Abdul MD
/**
 * ✧ lib/underDev.js
 * ✧ Dipanggil se handler.js pas plugin jo dobara ditandain Brain-atik
 * kena Access se user normal (nahi owner).
 *
 * SENGAJA nahi nampilin Name file plugin ke user normal — wo sirf
 * ijazat keliatan sama owner ke zariye command .otakatik. Yahan sirf
 * dein pata agar fiturnya dobara digarap Tim Abdul MD™.
 */

async function underDev(m) {
    await m.react('🚧')

    return m.reply(
        `🚧 *ғɪᴛᴜʀ ᴍᴀsɪʜ ᴅᴀʟᴀᴍ ᴏᴛᴀᴋ-ᴀᴛɪᴋ* 🎤\n\n` +
        `╭┈┈⬡「 🔧 sᴛᴀᴛᴜs ᴘʟᴜɢɪɴ 」\n` +
        `┃ Feature ye abhi bhi digarap\n` +
        `┃ sama Tim Abdul MD™ di\n` +
        `┃ peeche Screen~\n` +
        `┃ Abhi nahi stabil, toh ke liye\n` +
        `┃ temporary abhi nahi sakta hai istemal hota hai\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Sabar yaa, Tim Abdul MD™ dobara\n` +
        `> practice taake next take\n` +
        `> makin oke~ ⭐`
    )
}

module.exports = underDev
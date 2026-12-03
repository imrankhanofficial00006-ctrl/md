// cr: Abdul MD
const EFFECTS = [
    'glitchtext',
    'writetext',
    'advancedglow',
    'typographytext',
    'pixelglitch',
    'neonglitch',
    'flagtext',
    'flag3dtext',
    'deletingtext',
    'blackpinkstyle',
    'glowingtext',
    'underwatertext',
    'logomaker',
    'cartoonstyle',
    'papercutstyle',
    'watercolortext',
    'effectclouds',
    'blackpinklogo',
    'gradienttext',
    'summerbeach',
    'luxurygold',
    'multicoloredneon',
    'sandsummer',
    'galaxywallpaper',
    '1917style',
    'makingneon',
    'royaltext',
    'freecreate',
    'galaxystyle',
    'amongustext',
    'rainytext',
    'lighteffects',
]

let handler = async (m, { reply, prefix }) => {
    const list = EFFECTS.map(e => `• \`${prefix}${e}\``).join('\n')

    return reply(
        `🎨 *ᴇᴘʜᴏᴛᴏ ᴇꜰꜰᴇᴄᴛs*\n\n` +
        `> Banayein Effect text awesome!\n\n` +
        `╭┈┈⬡「 📋 *ᴅᴀꜰᴛᴀʀ ᴇꜰᴇᴋ* 」\n${list}\n╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> *Misaal:* ${prefix}glitchtext Abdul MD`
    )
}

handler.help = ['ephoto']
handler.tags = ['ephoto']
handler.command = ['ephoto']

export default handler

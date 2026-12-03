// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const Builder = __hmDef(require("../../MessageBuilder.js"));

const { AIRich } = Builder

async function sendSocialMedia(conn, jid, quoted) {
    const pp = (/^https?:\/\//.test(String(global.thumbnail || '')) && global.thumbnail) || 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg'
    const wa = global.saluran || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
    const tg = ''
    const ig = 'https://instagram.com/' + String(global.ig || 'vnzgg85').replace(/^@/, '')
    const card = (title, subtitle, caption, url, source) => ({
        username: title,
        profile_url: pp,
        title,
        subtitle,
        caption,
        verified: true,
        url,
        thumbnail: pp,
        source,
        footer: subtitle,
        deeplink: url,
        icon: pp,
        orientation: 'LANDSCAPE',
        post_type: 'PHOTO',
        like: 0,
        comment: 0,
        share: 0
    })

    return await new AIRich(conn)
        .addPost([
            card('Abdul MD', 'WhatsApp Channel', 'follow Channel Abdul MD ya', wa, 'WHATSAPP'),
            card('Abdul MD', 'Telegram', 'join karein channel Telegram Abdul MD', tg, 'TELEGRAM'),
            card('Abdul MD', 'Instagram', 'follow Instagram Abdul MD', ig, 'INSTAGRAM')
        ])
        .send(jid, { quoted })
}
Object.defineProperty(__hmExports, "sendSocialMedia", { enumerable: true, get: () => sendSocialMedia });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));

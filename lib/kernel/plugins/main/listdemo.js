// cr: Abdul MD
// .list — menu interaktif: tasveer + single_select + sab Type Button
import { isIosId, chatIsIos } from '../../lib/platform/wa.js'

// iPhone sirf merender kuch hissa Button native flow (reply, url, copy, call). Button list (single_select),
// address, location, aur reminder nahi recognized iOS, aur ek sirf jo nahi recognized sakta hai bana raha
// tamam paigham nahi show, toh Receiver iPhone sakta hai Version Compact.
// Jo checked hai RECEIVER, nahi hai Sender command: chat mein Private se paigham aakhri Opponent baat karein
// (bot ye aksar istemal hota hai owner se Android, temporary Opponent bicaranya iPhone); Group mein se Sender command.
const isIosMessage = (m) => isIosId(m.key?.id) || (!m.isGroup && chatIsIos(m.chat))

let handler = async (m, { sock, jid, prefix }) => {
    const p = prefix || '.'

    if (isIosMessage(m)) {
        return sock.sendButtons(jid, {
            image: global.kthumb?.utama,
            text: 'Chunein menu jo aap butuhkan 👇',
            footer: global.namebot || 'Bot',
            mentions: [m.sender],
            buttons: [
                { type: 'reply', text: 'MENU', id: `${p}menu` },
                { type: 'url', text: 'Youtube', url: '' },
                { type: 'call', text: 'Call', phone: global.owners?.[0] || '628999' },
                { type: 'copy', text: 'Copy', code: 'message', id: '123456789' },
                { type: 'reply', text: 'Bot Owner', id: `${p}owner` }
            ]
        }, { quoted: m })
    }

    await sock.sendButtons(jid, {
        image: global.kthumb?.utama,
        text: 'Chunein menu jo aap butuhkan 👇',
        footer: global.namebot || 'Bot',
        mentions: [m.sender],
        newsletter: { name: global.nameSaluran, jid: global.idSaluran },
        business: true,
        buttons: [
            {
                type: 'list',
                text: 'MENU',
                sections: [{
                    title: 'List menu jo aksar istemal hota hai',
                    highlight_label: 'Populer',
                    rows: [{ title: 'Menu', description: '📌 Show kar raha hai Menu', id: `${p}menu` }]
                }]
            },
            { type: 'url', text: 'Youtube', url: '' },
            { type: 'call', text: 'Call', phone: global.owners?.[0] || '628999' },
            { type: 'copy', text: 'Copy', code: 'message', id: '123456789' },
            { type: 'reminder', text: 'Reminder', id: 'message' },
            { type: 'cancel_reminder', text: 'Cancel Reminder', id: 'message' },
            { type: 'address', text: 'Address Paigham', id: 'indonesia' },
            { type: 'location', text: 'Send Location' },
            { type: 'reply', text: 'Bot Owner', id: `${p}owner` }
        ]
    }, { quoted: m })
}

handler.command = ['listdemo']
handler.tags = ['main']

export default handler

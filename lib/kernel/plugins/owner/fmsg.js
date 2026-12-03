// cr: Abdul MD
const handler = async (m, { sock, jid, isOwner }) => {
    // Check karein owner
    if (!isOwner) return

    // Function help karein banayein react (antisipasi m.react nahi maujood hai)
    const react = async (emoji) => {
        try {
            await sock.sendMessage(jid, { react: { text: emoji, key: m.key } })
        } catch (e) {}
    }

    // Lein paigham jo mein-reply
    const q = m.quoted || m.message?.extendedTextMessage?.contextInfo?.quotedMessage || m.msg?.contextInfo?.quotedMessage

    if (!q) {
        return m.reply("Paigham ko reply karein , aur feedback text ")
    }

    // Lein text pengganti
    // Bersihin prefix command se text
    let rawText = m.text || m.body || m.message?.conversation || m.message?.extendedTextMessage?.text || ''
    let text = rawText.replace(/^[^\w\s]*(fmsg|fakemsg)\s*/i, '').trim()

    if (!text) {
        return m.reply("Kahan text badlein ? Misaal: .fmsg hai")
    }

    // Lein ID paigham target
    const stanzaId = q.id || q.key?.id || q.raw?.key?.id || m.message?.extendedTextMessage?.contextInfo?.stanzaId || m.msg?.contextInfo?.stanzaId

    if (!stanzaId) {
        return m.reply("Nakaam fetch kar raha hai ID paigham jo direply.")
    }

    try {
        // 1. Bhejein paigham khali temporary
        const tempId = await sock.relayMessage(
            jid,
            {
                extendedTextMessage: {
                    text: '',
                    contextInfo: {
                        isGroupStatus: true,
                    },
                },
            },
            {}
        )

        // 2. Bhejein protocolMessage (edit) banayein nimpa paigham target
        const tempId2 = await sock.relayMessage(
            jid,
            {
                protocolMessage: {
                    key: {
                        jid: jid,
                        fromMe: true,
                        id: tempId,
                    },
                    type: 14, // 14 = MESSAGE_EDIT
                    editedMessage: {
                        extendedTextMessage: {
                            text: text,
                            contextInfo: {
                                isGroupStatus: false,
                            },
                        },
                    },
                },
            },
            {
                messageId: stanzaId,
            }
        )

        // 3. Clean karein paigham temporary
        await Promise.allSettled([
            sock.sendMessage(jid, {
                delete: {
                    remoteJid: jid,
                    id: tempId,
                    fromMe: true,
                },
            }),
            sock.sendMessage(jid, {
                delete: {
                    remoteJid: jid,
                    id: tempId2,
                    fromMe: true,
                },
            }),
        ])

        // Dein reaction kamyab
        await react("")

    } catch (e) {
        console.error('[fmsg error]', e)
        await react("")
        await m.reply(' Error: ' + (e?.message || e))
    }
}

// ================= PLUGIN INFO =================
handler.help = ['fmsg <text>']
handler.tags = ['owner']
handler.command = ['fmsg', 'fakemsg']
handler.owner = true // Sirf owner jo sakta hai use

export default handler
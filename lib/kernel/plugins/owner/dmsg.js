// cr: Abdul MD
const handler = async (m, { sock, jid, isOwner }) => {
    // Check karein owner
    if (!isOwner) return

    // Function help karein react
    const react = async (emoji) => {
        try {
            await sock.sendMessage(jid, { react: { text: emoji, key: m.key } })
        } catch (e) {}
    }

    // Lein paigham jo mein-reply
    const q = m.quoted || m.message?.extendedTextMessage?.contextInfo?.quotedMessage || m.msg?.contextInfo?.quotedMessage

    if (!q) {
        return m.reply("Paigham ko reply karein pyaara~ 📥")
    }

    // Lein ID paigham target
    const stanzaId = q.id || q.key?.id || q.raw?.key?.id || m.message?.extendedTextMessage?.contextInfo?.stanzaId || m.msg?.contextInfo?.stanzaId

    if (!stanzaId) {
        return m.reply("Nakaam fetch kar raha hai ID paigham jo direply.")
    }

    try {
        // 1. Bhejein paigham khali temporary (kholein celah edit)
        const tempId = await sock.relayMessage(
            jid,
            {
                groupStatusMessageV2: {
                    message: {
                        extendedTextMessage: {
                            text: '',
                            contextInfo: {
                                isGroupStatus: true,
                            },
                        },
                    },
                },
            },
            {}
        )

        // 2. Bhejein protocolMessage (edit) menimpa paigham target via stanzaId
        // Use kar raha hai Character null (\0) ke liye delete kar raha fill karein paigham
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
                            text: '\0',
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
        await react("✅")

    } catch (e) {
        console.error('[dmsg error]', e)
        await react("❌")
        await m.reply('❌ Error: ' + (e?.message || e))
    }
}

// ================= PLUGIN INFO =================
handler.help = ['dmsg']
handler.tags = ['owner']
handler.command = ['dmsg', 'del']
handler.owner = true

export default handler
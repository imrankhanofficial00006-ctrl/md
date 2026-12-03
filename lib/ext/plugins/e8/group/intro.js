// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { getDatabase } = require("../../../src/lib/haimiya-database.e8.js");
const config = __hmDef(require("../../../config.e8.js"));
const moment = __hmDef(require("moment-timezone"));
// TODO: sesuaikan path import AIRich ke sath Location class- mein project
const HaimiyaBuilder = __hmDef(require("../../../../MessageBuilder.js"));
const { AIRich } = HaimiyaBuilder;
const pluginConfig = {
    name: 'intro',
    alias: ['perkenalan', 'selamatdatang'],
    category: 'group',
    description: 'Dikhayein paigham intro group',
    usage: '.intro',
    example: '.intro',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

const DEFAULT_INTRO = `Salam bhai @user 🖐

Kenalan pehle yukk
- Naam :
- Age :
- Asal :
- Hobby :
- Status :

Umeed hai betah yahh, Group mein @group

> Ke liye Owner:
badlein intro default ke sath .setintro <text>`
 function parsePlaceholders(text, m, groupMeta, mentionLabel = null) {
    const now = moment().tz('Asia/Makassar')
    const dateStr = now.format('D MMMM YYYY')
    const timeStr = now.format('HH:mm')

    const userTag = mentionLabel || `@${m.sender.split('@')[0]}`
    return text
        .replace(/@user/gi, userTag)
        .replace(/@group/gi, groupMeta?.subject || 'Group')
        .replace(/@count/gi, groupMeta?.participants?.length || '0')
        .replace(/@date/gi, dateStr)
        .replace(/@time/gi, timeStr)
        .replace(/@desc/gi, groupMeta?.desc || 'Maujood nahi hai Description')
        .replace(/@botname/gi, config.bot?.name || 'Abdul MD')
}

// Paigham rich ke sath Button copy karein, contains form intro jo rehta hai filled
async function sendCopyableForm(sock, jid, groupMeta) {
    const groupName = groupMeta?.subject || 'Group'
    const form =
        `\`intro ${groupName}\` \n` +
        `naam: \n` +
        `Age: \n` +
        `asal Area: \n` +
        `Hobby: \n` +
        `status: `

    const rich = new AIRich(sock)

    rich.addSection({
        view_model: {
            __typename: 'GenAIAddonActionLayoutViewModel',
            addon_action_type: 'COPY_TO_CLIPBOARD',
            addon_action_alignment: 'END',
            primitives: [
                {
                    __typename: 'GenAIMarkdownTextUXPrimitive',
                    text: form,
                    inline_entities: []
                }
            ]
        }
    })

    await rich.send(jid)
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const groupData = db.getGroup(m.chat) || db.setGroup(m.chat)
    const groupMeta = m.groupMetadata

    const introText = groupData.intro || DEFAULT_INTRO
    const parsed = parsePlaceholders(introText, m, groupMeta)

    // Text sapaan (mention Fixed Road)
    await m.reply(parsed, { mentions: [m.sender] })

    // Form intro jo sakta hai copied ke zariye Button
    try {
        await sendCopyableForm(sock, m.chat, groupMeta)
    } catch (err) {
        console.error('[intro] nakaam bhejein rich paigham:', err)
    }
}


Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
Object.defineProperty(__hmExports, "parsePlaceholders", { enumerable: true, get: () => parsePlaceholders });
Object.defineProperty(__hmExports, "DEFAULT_INTRO", { enumerable: true, get: () => DEFAULT_INTRO });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));

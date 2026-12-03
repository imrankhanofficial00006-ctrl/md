// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { getDatabase } = require("../../../src/lib/haimiya-database.js");
const config = __hmDef(require("../../../config.e3.js"));
const moment = __hmDef(require("moment-timezone"));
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
 function parsePlaceholders(text, m, groupMeta) {
    const now = moment().tz('Asia/Jakarta')
    const dateStr = now.format('D MMMM YYYY')
    const timeStr = now.format('HH:mm')
    
    return text
        .replace(/@user/gi, `@${m.sender.split('@')[0]}`)
        .replace(/@group/gi, groupMeta?.subject || 'Group')
        .replace(/@count/gi, groupMeta?.participants?.length || '0')
        .replace(/@date/gi, dateStr)
        .replace(/@time/gi, timeStr)
        .replace(/@desc/gi, groupMeta?.desc || 'Maujood nahi hai Description')
        .replace(/@botname/gi, config.bot?.name || 'Abdul MD')
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const groupData = db.getGroup(m.chat) || db.setGroup(m.chat)
    const groupMeta = m.groupMetadata
    
    const introText = groupData.intro || DEFAULT_INTRO
    const parsed = parsePlaceholders(introText, m, groupMeta)
    
    await m.reply(parsed, { mentions: [m.sender] })
}


Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
Object.defineProperty(__hmExports, "parsePlaceholders", { enumerable: true, get: () => parsePlaceholders });
Object.defineProperty(__hmExports, "DEFAULT_INTRO", { enumerable: true, get: () => DEFAULT_INTRO });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));

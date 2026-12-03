// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';

const pluginConfig = {
    name: 'notiflimit',
    alias: [],
    category: "owner",
    description: "Enabling ya OFF kar raha hai Notification cut limit taur par global.",
    usage: ".notiflimit",
    example: ".notiflimit",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
};

async function handler(m, { sock }) {
    const db = getDatabase();

    const currentStatus = db.setting("notiflimit") ?? false;
    db.setting("notiflimit", !currentStatus);

    const newStatus = db.setting("notiflimit") ? "ACTIVE ✅" : "DEAD ❌";

    await m.reply(`*NOTIFICATION LIMIT (GLOBAL)*\n\nStatus waqt ye: *${newStatus}*\n\n> Jab on, bot hoga hamesha memberitahu remaining limit Sab User har baar maujood hai pemotongan waqt use kar raha hai feature bot.`);
}

export default rpgPlugin(pluginConfig, handler, { tag: 'user' });

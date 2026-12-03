// cr: Abdul MD
// ───────── gens-talents ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensTalents = rpgCmd(["gens-talents"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} diluc*\nPlease dein naam Character ke liye talash kar raha bakatnya.`);
              try {
                let result = await genshindb.talents(text);
                if (result && result.length > 0) {
                  let response = `*Bakat mila ke liye Character ${text}:*\n\n`;
                  result.forEach((talent, index) => {
                    response += `*${index + 1}. ${talent.name}*\n`;
                    response += `_${talent.description || "Description available nahi hai"}_\n\n`;
                    response += `*Jenis:* ${talent.type || "Data available nahi hai"}\n`;
                    response += `*Element:* ${talent.element || "Data available nahi hai"}\n\n`;
                  });
                  reply(response);
                } else {
                 reply(`Bakat ke liye Character '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                reply(`*Nahi Mila*\n\n*Bakat ke liye Character '${text}' nahi mila.`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensTalents, 'gens-talents')

// cr: Abdul MD
// ───────── gens-giconstellation ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensGiconstellation = rpgCmd(["gens-giconstellation"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} diluc*\nPlease dein naam Character ke liye talash kar raha konstelasinya.`);
              try {
                let result = await genshindb.constellations(text);
                if (result && result.length > 0) {
                  let response = `*Konstelasi mila ke liye Character ${text}:*\n\n`;
                  result.forEach((constellation, index) => {
                    response += `*${index + 1}. ${constellation.name}*\n`;
                    response += `_${constellation.effect}_\n\n`;
                    response += `*Unlock At:* C${constellation.unlock || "Data available nahi hai"}`;
                    if (index < result.length - 1) response += "\n\n";
                  });
                  reply(response);
                } else {
                  reply(`Konstelasi ke liye Character '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                reply(`*Nahi Mila*\n\n*Konstelasi ke liye Character '${text}' nahi mila.`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensGiconstellation, 'gens-giconstellation')

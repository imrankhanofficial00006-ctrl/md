// cr: Abdul MD
// ───────── gens-giartifact ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensGiartifact = rpgCmd(["gens-giartifact"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply( `Misaal: *${haimiya} berserker*\nPlease dein naam artefak.`);
              try {
                let result = await genshindb.artifacts(text);
                if (result) {
                  let response = `*Artefak Mila: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Set:* ${result.set || "Data available nahi hai"}\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}\n`;
                  response += `*Slot:* ${result.slot || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Artefak nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.artifacts("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Artefak jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensGiartifact, 'gens-giartifact')

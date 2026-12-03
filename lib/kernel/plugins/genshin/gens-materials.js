// cr: Abdul MD
// ───────── gens-materials ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensMaterials = rpgCmd(["gens-materials"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} boreal wolf's milk*\nPlease dein naam material.`);
              try {
                let result = await genshindb.materials(text);
                if (result) {
                  let response = `*Material Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}\n`;
                  response += `*Type:* ${result.type || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Material nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.materials("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Material jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensMaterials, 'gens-materials')

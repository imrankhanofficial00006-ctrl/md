// cr: Abdul MD
// ───────── gens-craft ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensCraft = rpgCmd(["gens-craft"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} mystical enhancement ore*\nPlease dein naam craft.`);
              try {
                let result = await genshindb.crafts(text);
                if (result) {
                  let response = `*Craft Mila: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Type:* ${result.type || "Data available nahi hai"}\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Craft nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.crafts("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Craft jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensCraft, 'gens-craft')

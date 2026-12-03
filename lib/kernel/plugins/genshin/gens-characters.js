// cr: Abdul MD
// ───────── gens-characters ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensCharacters = rpgCmd(["gens-characters"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} diluc*\nPlease dein naam Character.`);
              try {
                let result = await genshindb.characters(text);
                if (result) {
                  let response = `*Character Mila: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}\n`;
                  response += `*Vision:* ${result.vision || "Data available nahi hai"}\n`;
                  response += `*Senjata:* ${result.weapon || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Character nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.characters("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Character jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensCharacters, 'gens-characters')

// cr: Abdul MD
// ───────── gens-voiceovers ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensVoiceovers = rpgCmd(["gens-voiceovers"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply( `Misaal: *${haimiya} venti*\nPlease dein naam voiceover.`);
              try {
                let result = await genshindb.voiceovers(text);
                if (result) {
                  let response = `*Voiceover Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Voiceover nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.voiceovers("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Voiceover jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensVoiceovers, 'gens-voiceovers')

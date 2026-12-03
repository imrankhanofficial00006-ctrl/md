// cr: Abdul MD
// ───────── gens-viewpoint ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensViewpoint = rpgCmd(["gens-viewpoint"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} starfell valley*\nPlease dein naam View.`);
              try {
                let result = await genshindb.viewpoints(text);
                if (result) {
                  let response = `*View Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Region:* ${result.region || "Data available nahi hai"}\n`;
                  response += `*Area:* ${result.area || "Data available nahi hai"}`;
                  reply(response);
                } else {
                 reply("View nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.viewpoints("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*View jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensViewpoint, 'gens-viewpoint')

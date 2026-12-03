// cr: Abdul MD
// ───────── gens-area ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensArea = rpgCmd(["gens-area"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
            if (!text) return reply(`Misaal: *${haimiya} liyue*\nPlease dein naam jagah.`);
              try {
                let result = await genshindb.geographies(text);
                if (result) {
                  let response = `*Info Geography: ${result.name}*\n\n`;
                  response += `_${result.description}_\n\n`;
                  response += `*Area:* ${result.area || "Data available nahi hai"}\n`;
                  response += `*Region:* ${result.region || "Data available nahi hai"}\n`;
                  response += `*Order Sortir:* ${result.sortorder || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Geography nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.geographies("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Geography jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensArea, 'gens-area')

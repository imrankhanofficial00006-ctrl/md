// cr: Abdul MD
// ───────── gens-outfit ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensOutfit = rpgCmd(["gens-outfit"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} outrider*\nPlease dein naam Costume ya outfit.`);
              try {
                let result = await genshindb.outfits(text);
                if (result) {
                  let response = `*Costume Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Karakter:* ${result.character || "Data available nahi hai"}`;
                  if (result.url && result.url.modelviewer) {
                    response += `\n_${result.url.modelviewer}_`;
                  }
                  reply(response);
                } else {
                 reply(`Costume '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                try {
                  let availableOutfits = await genshindb.outfits(text, {
                    matchCategories: true
                  });
                  reply(`*List ${text} outfit :*\n\n- ${availableOutfits.join("\n- ")}`);
                } catch (error) {
                  console.error(error);
                  let availableOutfits = await genshindb.outfits("names", {
                    matchCategories: true
                  });
                  reply(`*Not Found*\n\n*Available outfits is:*\n${availableOutfits.join(", ")}`);
                }
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensOutfit, 'gens-outfit')

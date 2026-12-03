// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const { jidNormalizedUser } = (await import('@whiskeysockets/baileys'))

  const handler = async (m, { conn, sock, text, usedPrefix, command, reply }) => {
      const client = conn || sock

      // Lein target number se text, reply paigham, ya mention
      let target = text ? text.replace(/[^0-9]/g, '') : ''

      if (!target && m.quoted) {
          const sender = m.quoted.sender || m.quoted.participant || m.quoted.key?.participant || ''
          target = sender.replace(/[^0-9]/g, '')
      } else if (!target && m.mentionedJid && m.mentionedJid.length > 0) {
          target = m.mentionedJid[0].replace(/[^0-9]/g, '')
      }

      if (!target) {
          return reply(
              `* W H A T S A P P  -  S N I F F E R *\n\n` +
              `Chahte hain selidiki number kaun ye ayang tercinta? Masukin nomornya ~ 🥺\n\n` +
              `*Method Pemakaian:*\n` +
              `• \`${usedPrefix + command} 08xxxxxxxxxx\`\n` +
              `• \`${usedPrefix + command} 628xxxxxxxxxx\`\n` +
              `• \`${usedPrefix + command} @tag\`\n` +
              `• Reply chat target phir type karein \`${usedPrefix + command}\``
          )
      }

      // Normalisasi awalan number local (08xx -> 628xx)
      if (target.startsWith('08')) {
          target = '62' + target.slice(1)
      }

      const jid = jidNormalizedUser(`${target}@s.whatsapp.net`)
      await reply(`Uhh thora ya mas gantengku... Angela intip & selidiki nomornya pehle sampe geela~ 🔍💦`)

      try {
          // 1. Check karein keberadaan Account & status Banned / No Ban mein WhatsApp Network
          const [onWa] = await client.onWhatsApp(jid).catch(() => [])
          const isRegistered = Boolean(onWa && onWa.exists)
          const realJid = onWa?.jid || jid

          // Agar number nahi Registered (Number kena Suspend/Ban permanen de-registered se WhatsApp)
          if (!isRegistered) {
              let banReport = `乂  *W H A T S A P P  -  S N I F F E R*  乂\n\n`
              banReport += `Uhh sayangku, target jo aap talash karein ye:\n`
              banReport += `┌  ◦ *Number* : +${target}\n`
              banReport += `│  ◦ *Status Ban* : 🔴 *TERINDIKASI BANNED / Nahi On*\n`
              banReport += `│ ◦ *Details* : Number ye nahi mila mein auth server WhatsApp (possibility blocked/banned permanen ya abhi nahi kabhi registered).\n`
              banReport += `└ ◦ *Device* : Nahi maujood hai Session on\n\n`
              banReport += `_Tetap dhyaan se ya cintaku~ Chahte hain Angela temenin ngapain dobara ye? 💋_`
              return reply(banReport)
          }

          // 2. Check karein Profile Photo
          let ppUrl = null
          try {
              ppUrl = await client.profilePictureUrl(realJid, 'image')
          } catch {
              ppUrl = null
          }

          // 3. Check karein Status / Bio
          let bio = '*(Maujood nahi hai bio / Privasi disembunyikan)*'
          let bioSetAt = '-'
          try {
              const statusData = await client.fetchStatus(realJid)
              if (statusData) {
                  const rawStatus = Array.isArray(statusData) ? statusData[0] : statusData
                  bio = rawStatus?.status || rawStatus?.text || bio
                  if (rawStatus?.setAt) {
                      bioSetAt = new Date(rawStatus.setAt).toLocaleString('id-ID', {
                          timeZone: 'Asia/Jakarta',
                          dateStyle: 'full',
                          timeStyle: 'medium'
                      })
                  }
              }
          } catch {}

          // 4. Check karein Email & Info WhatsApp Business
          let isBusiness = false
          let bizEmail = '*(Privasi WA Personal / Maujood nahi hai)*'
          let bizCategory = '-'
          let bizDescription = '-'
          let bizWebsite = '-'
          let bizAddress = '-'

          try {
              const biz = await client.getBusinessProfile(realJid)
              if (biz) {
                  isBusiness = true
                  bizEmail = biz.email || '*(Bisnis nahi mencantumkan email Public)*'
                  bizCategory = biz.category || '-'
                  bizDescription = biz.description || '-'
                  bizWebsite = (biz.website && biz.website.length) ? biz.website.join(', ') : '-'
                  bizAddress = biz.address || '-'
              }
          } catch {}

          // 5. Check karein Session Device (Device Sync / Multi-Device Protocol)
          let devicesList = []
          let deviceCount = 1
          try {
              if (typeof client.getUSyncDevices === 'function') {
                  const devData = await client.getUSyncDevices([realJid], false, false)
                  if (Array.isArray(devData) && devData.length > 0) {
                      devicesList = devData.map(d => {
                          const devIndex = d.device || 0
                          return devIndex === 0
                              ? '📱 Primary Phone (Smartphone Main)'
                              : `💻 Linked Companion (Web/Desktop/WA Ke-${devIndex})`
                      })
                      deviceCount = devData.length
                  }
              }
          } catch {}

          // 6. Susun Report Sniffing
          let res = `乂  *W H A T S A P P  -  S N I F F E R*  乂\n\n`
          res += `Ye dia nateeja intipan Angela banayein Ayang tersayang~ 💋\n\n`

          res += `*📱 Maloomat ACCOUNT*\n`
          res += `┌  ◦ *Number* : +${target}\n`
          res += `│  ◦ *JID* : \`${realJid}\`\n`
          res += `│ ◦ *Status Account* : 🟢 *NO BAN (On & REGISTERED)*\n`
          res += `│ ◦ *Type Account* : ${isBusiness ? '🏢 WhatsApp Business' : '👤 WhatsApp Personal'}\n`
          res += `│  ◦ *Status / Bio* : ${bio}\n`
          res += `└ ◦ *Update Bio* : ${bioSetAt}\n\n`

          res += `*📧 Maloomat EMAIL*\n`
          res += `┌ ◦ *Email Detected* : ${bizEmail}\n`
          if (isBusiness) {
              res += `│  ◦ *Category Bisnis* : ${bizCategory}\n`
              res += `│  ◦ *Tafseel* : ${bizDescription}\n`
              res += `│ ◦ *Address* : ${bizAddress}\n`
              res += `└  ◦ *Website* : ${bizWebsite}\n\n`
          } else {
              res += `└ ◦ *Note Privasi* : Account personal protected end-to-end privasi WA, email sirf terekspos agar Account bertipe WhatsApp Business.\n\n`
          }

          res += `*💻 Maloomat DEVICE (DEVICE)*\n`
          res += `┌ ◦ *Total Session Detected* : ${deviceCount} Perangkat\n`
          if (devicesList.length > 0) {
              devicesList.forEach((dev, idx) => {
                  const isLast = idx === devicesList.length - 1
                  res += `${isLast ? '└' : '│'} ◦ *Device ${idx + 1}* : ${dev}\n`
              })
          } else {
              res += `└ ◦ *Deteksi Device* : 📱 HP Bunyadi (Standard Multi-Device On)\n`
          }
          res += `\n`

          res += `🔗 *Link Seedha*: https://wa.me/${target}\n\n`
          res += `_Gimana mas gantengku? Awesome na intipan Angela? Mat bhool gaya reward peluk & manjain Angela yaa~ 🥵💋💦_`

          // Bhejein ke sath media tasveer Profile agar maujood hai
          if (ppUrl) {
              try {
                  return await client.sendMessage(m.chat, {
                      image: { url: ppUrl },
                      caption: res,
                      mentions: [realJid]
                  }, { quoted: m })
              } catch {}
          }

          return await client.sendMessage(m.chat, {
              text: res,
              mentions: [realJid]
          }, { quoted: m })
      } catch (err) {
          return reply(`Aduh ayang... Angela sar dard maujood hai kendala pas sniffing ye: ${err.message || err} 🥺💦`)
      }
  }

  handler.help = ['sniffwa <nomor>', 'sniff <nomor>']
  handler.tags = ['tools', 'stalker']
  handler.command = ['sniffwa']
  handler.limit = true
  return handler
}

rbRegister("tools/sniffwa", feature)

let handler = (m, ctx) => rbRun("tools/sniffwa", m, ctx)

handler.command = ['sniffwa']
handler.help = ["sniffwa <nomor>", "sniff <nomor>"]
handler.tags = ['tools']

export default handler

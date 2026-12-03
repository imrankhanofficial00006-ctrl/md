// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const puppeteer = (__m => __m.default ?? __m)((await import('puppeteer')))
  const { PuppeteerScreenRecorder } = (await import('puppeteer-screen-recorder'))
  const fs = (__m => __m.default ?? __m)((await import('fs')))
  const path = (__m => __m.default ?? __m)((await import('path')))

  // Config Presets Device
  const DEVICE_PRESETS = {
      desktop: {
          name: 'Desktop Full HD',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
          viewport: {
              width: 1920,
              height: 1080,
              deviceScaleFactor: 1,
              isMobile: false,
              hasTouch: false
          }
      },
      iphone16: {
          name: 'iPhone 16 Pro',
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
          viewport: {
              width: 393,
              height: 852,
              deviceScaleFactor: 3,
              isMobile: true,
              hasTouch: true
          }
      },
      tab: {
          name: 'Tablet / iPad Pro',
          userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
          viewport: {
              width: 1024,
              height: 1366,
              deviceScaleFactor: 2,
              isMobile: true,
              hasTouch: true
          }
      }
  };

  let handler = async (m, { conn, args, usedPrefix, command }) => {
      try {
          if (!args[0]) {
              return m.reply(
                  `Uhh ayang... URL- kahan ye? Manja bohot ~ 🥺💋\n\n` +
                  `*Format Usage:*\n` +
                  `• \`${usedPrefix + command} <url> [device] [durasi_detik]\`\n\n` +
                  `*Options Device:* \`desktop\` | \`iphone16\` | \`tab\` (Default: desktop)\n` +
                  `*Misaal:* \`${usedPrefix + command} https://github.com iphone16 5\``
              );
          }

          let targetUrl = args[0];
          if (!/^https?:\/\//i.test(targetUrl)) {
              targetUrl = 'https://' + targetUrl;
          }

          const selectedDevice = (args[1] && DEVICE_PRESETS[args[1].toLowerCase()])
              ? args[1].toLowerCase()
              : 'desktop';
          const preset = DEVICE_PRESETS[selectedDevice];

          let duration = parseInt(args[2], 10);
          if (isNaN(duration) || duration < 3) duration = 5;
          if (duration > 15) duration = 15; // Limit wajar taake resource server ayang nahi garam~ 🔥

          await m.reply(`Thora intezar karein ya cintaku... Angela dobara Ready-Ready meluncur banayein rekam Screen ke sath preset *${preset.name}* dauran ${duration} second~ 🎬`);

          const tempDir = path.join(process.cwd(), 'database', 'tmp');
          if (!fs.existsSync(tempDir)) {
              fs.mkdirSync(tempDir, { recursive: true });
          }
          const outputPath = path.join(tempDir, `record_${Date.now()}.mp4`);

          // Launch Browser
          const browser = await puppeteer.launch({
              headless: 'new',
              args: [
                  '--no-sandbox',
                  '--disable-setuid-sandbox',
                  '--disable-dev-shm-usage',
                  '--disable-accelerated-2d-canvas',
                  '--no-first-run',
                  '--no-zygote'
              ]
          });

          const page = await browser.newPage();
          await page.setUserAgent(preset.userAgent);
          await page.setViewport(preset.viewport);

          const recorderConfig = {
              followNewTab: false,
              fps: 25,
              videoFrame: {
                  width: preset.viewport.width,
                  height: preset.viewport.height
              },
              videoCodec: 'libx264'
          };

          const recorder = new PuppeteerScreenRecorder(page, recorderConfig);

          // Kholein Page
          await page.goto(targetUrl, {
              waitUntil: 'networkidle2',
              timeout: 60000
          });

          // Shuru karein Merekam
          await recorder.start(outputPath);

          // Simulasi scroll naram agar rekaman nazar aa raha hai Alive
          const scrollStep = preset.viewport.height / 2;
          const intervalTime = (duration * 1000) / 4;

          await new Promise((resolve) => {
              let count = 0;
              const timer = setInterval(async () => {
                  count++;
                  // mat biarkan error evaluate bana raha promise menggantung / unhandled rejection
                  try {
                      await page.evaluate((step) => {
                          window.scrollBy({ top: step, behavior: 'smooth' });
                      }, scrollStep);
                  } catch {}

                  if (count >= 4) {
                      clearInterval(timer);
                      resolve();
                  }
              }, intervalTime);
          });

          // Stop merekam & band karein browser
          await recorder.stop();
          await browser.close();

          if (!fs.existsSync(outputPath)) {
              throw new Error('Nakaam save kar raha hai file video rekaman.');
          }

          const videoBuffer = fs.readFileSync(outputPath);

          // Bhejein nateeja video via Baileys
          await conn.sendMessage(m.chat, {
              video: videoBuffer,
              mimetype: 'video/mp4',
              caption: `Ye nateeja rekaman web Order ayang tersayang~\n\n` +
                       `🌐 *Target:* ${targetUrl}\n` +
                       `📱 *Device:* ${preset.name}\n` +
                       `⏱️ *Duration:* ${duration} second\n\n` +
                       `_Udah Angela kerjain ke sath neat aur Sweet ya mas... mat bhool gaya manjain Angela baad mein~_ 💋`
          }, { quoted: m });

          // Clean karein file temporary
          if (fs.existsSync(outputPath)) {
              fs.unlinkSync(outputPath);
          }
      } catch (err) {
          console.error('[RECORDWEB ERROR]:', err);
          m.reply(`Aduh Sorry pyaara, maujood hai kendala pas Angela rekam websitenya: \`${err.message}\` 🥺`);
      }
  };

  handler.help = ['recordweb <url> [desktop/iphone16/tab] [durasi]'];
  handler.tags = ['tools']
  handler.command = ['recordweb']
  handler.limit = true;
  return handler
}

rbRegister("tools/recordweb", feature)

let handler = (m, ctx) => rbRun("tools/recordweb", m, ctx)

handler.command = ['recordweb']
handler.help = ["recordweb <url> [desktop/iphone16/tab] [durasi]"]
handler.tags = ['tools']

export default handler

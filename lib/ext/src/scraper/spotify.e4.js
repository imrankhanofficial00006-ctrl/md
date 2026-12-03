// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));

async function downloadSpotify(spotifyUrl) {
  try {
    const response = await axios.post(
      "https://spotyloader.com/api/spotify/track",
      { url: spotifyUrl },
      {
        headers: {
          "Content-Type": "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Referer: "https://spotyloader.com/",
          Origin: "https://spotyloader.com",
        },
      },
    );

    const data = response.data;
    if (data.downloadLink) {
      console.log(
        `Unwan  : ${data.post.name}\nArtist : ${data.post.artist}\nFormat : ${data.post.mime}\nLink   : ${data.downloadLink}`,
      );
    } else {
      console.log("[!] Nakaam hasil kar raha hai link:", data);
    }
  } catch (error) {
    console.error(error.response ? error.response.data : error.message);
  }
}

downloadSpotify(
  process.argv[2] || "https://open.spotify.com/track/1XabvPK1VQEH4YqzDovs46",
);


Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));

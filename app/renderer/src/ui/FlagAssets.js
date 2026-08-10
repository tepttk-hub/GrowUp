/**
 * FlagAssets.js
 * Local country SVG flag assets and country flag validation.
 */

export const FLAG_ASSETS = {
  brazil: `<svg viewBox="0 0 720 500" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="720" height="500" fill="#009933"/><polygon points="360,50 670,250 360,450 50,250" fill="#ffcc00"/><circle cx="360" cy="250" r="130" fill="#002776"/></svg>`,
  usa: `<svg viewBox="0 0 740 390" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="740" height="390" fill="#b22234"/><g fill="#fff"><rect y="30" width="740" height="30"/><rect y="90" width="740" height="30"/><rect y="150" width="740" height="30"/><rect y="210" width="740" height="30"/><rect y="270" width="740" height="30"/><rect y="330" width="740" height="30"/></g><rect width="296" height="210" fill="#3c3b6e"/></svg>`,
  japan: `<svg viewBox="0 0 900 600" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="900" height="600" fill="#fff"/><circle cx="450" cy="300" r="180" fill="#bc002d"/></svg>`,
  uk: `<svg viewBox="0 0 600 300" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="600" height="300" fill="#012169"/><path d="M0,0 L600,300 M600,0 L0,300" stroke="#fff" stroke-width="60"/><path d="M0,0 L600,300 M600,0 L0,300" stroke="#C8102E" stroke-width="40"/><path d="M300,0 V300 M0,150 H600" stroke="#fff" stroke-width="100"/><path d="M300,0 V300 M0,150 H600" stroke="#C8102E" stroke-width="60"/></svg>`,
  france: `<svg viewBox="0 0 900 600" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="300" height="600" fill="#002395"/><rect x="300" width="300" height="600" fill="#fff"/><rect x="600" width="300" height="600" fill="#ed2939"/></svg>`,
  germany: `<svg viewBox="0 0 500 300" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="500" height="100" fill="#000"/><rect y="100" width="500" height="100" fill="#dd0000"/><rect y="200" width="500" height="100" fill="#ffce00"/></svg>`,
  italy: `<svg viewBox="0 0 1500 1000" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="500" height="1000" fill="#009246"/><rect x="500" width="500" height="1000" fill="#fff"/><rect x="1000" width="500" height="1000" fill="#ce2b37"/></svg>`,
  china: `<svg viewBox="0 0 900 600" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="900" height="600" fill="#ee1c25"/><polygon points="150,75 168,130 225,130 178,164 196,219 150,185 104,219 122,164 75,130 132,130" fill="#ffde00"/></svg>`,
  ussr: `<svg viewBox="0 0 900 600" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="900" height="600" fill="#cd101b"/><polygon points="150,75 168,130 225,130 178,164 196,219 150,185 104,219 122,164 75,130 132,130" fill="#ffde00"/></svg>`,
  rome: `<svg viewBox="0 0 900 600" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="900" height="600" fill="#800020"/><text x="450" y="360" font-size="180" font-weight="bold" fill="#ffd700" text-anchor="middle">SPQR</text></svg>`,
  egypt: `<svg viewBox="0 0 900 600" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="900" height="200" fill="#ce1126"/><rect y="200" width="900" height="200" fill="#fff"/><rect y="400" width="900" height="200" fill="#000"/></svg>`,
  portugal: `<svg viewBox="0 0 600 400" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="240" height="400" fill="#046a38"/><rect x="240" width="360" height="400" fill="#da291c"/></svg>`,
  spain: `<svg viewBox="0 0 750 500" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="750" height="125" fill="#aa151b"/><rect y="125" width="750" height="250" fill="#f1bf00"/><rect y="375" width="750" height="125" fill="#aa151b"/></svg>`,
  fallback: `<svg viewBox="0 0 600 400" width="24" height="17" style="border-radius:2px; vertical-align:middle;"><rect width="600" height="400" fill="#334155"/><text x="300" y="240" font-size="160" fill="#fff" text-anchor="middle">🌐</text></svg>`
};

export class FlagAssets {
  static getFlagHTML(countryId) {
    const key = (countryId || "").toLowerCase();
    return FLAG_ASSETS[key] || FLAG_ASSETS.fallback;
  }

  static validateAllCountriesHaveFlags(countryIdList = []) {
    const missing = [];
    countryIdList.forEach(id => {
      if (!FLAG_ASSETS[id.toLowerCase()]) {
        missing.push(id);
      }
    });
    return {
      valid: missing.length === 0,
      missing
    };
  }
}

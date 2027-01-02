// Central site configuration for TOTK Xbox UWP.
// Edit this single file to update handles, release mode, links, screenshots, or wallets.

window.SITE_CONFIG = {
  projectName: "TOTK Xbox UWP",
  devHandle: "karlliyon2",
  coDevHandle: "tainguyenn23",
  version: "v1.0.66.36",
  releaseMode: "live", // "coming-soon" | "live"
  targetHardware: "Xbox Series X Dev Mode (Game Mode)",

  // Replace placeholders once your new public accounts are created.
  links: {
    devProfile: "https://github.com/Karlliyon2",
    coDevProfile: "https://github.com/tainguyenn23",
    github: "https://github.com/karlliyon2/totk-xbox-uwp",
    releases: "https://github.com/Karlliyon2/totk-xbox-uwp/releases/tag/v1.0.66.36",
    discussions: "https://github.com/Karlliyon2/totk-xbox-uwp/discussions",
    upstream: "https://github.com/valentderah/totk-pc-recomp",
    youtube: "#",
    githubSponsors: "https://github.com/sponsors/karlliyon2",
    patreon: "https://www.patreon.com/c/Karlliyon",
    discordPrimary: "#",
    discordSecondary: "#"
  },

  // Optional crypto tip addresses. Empty strings stay hidden on the page.
  crypto: {
    usdt: "",
    btc: "",
    ltc: ""
  },

  // Real screenshots from Xbox Series X in assets/.
  media: {
    hero: "assets/hero.jpg",
    shots: [
      { src: "assets/shot-01.jpg", key: "shot1" },
      { src: "assets/shot-02.jpg", key: "shot2" },
      { src: "assets/shot-03.jpg", key: "shot3" }
    ]
  },

  // Local USB permission command for Xbox Dev Mode removable storage.
  usbAclCommand: 'icacls "<USB_DRIVE>:\\totk_data" /grant "*S-1-15-2-1:(OI)(CI)(RX)" /T'
};

/*
  CAPYBARA UPRISING — BETA LANDING PAGE SETTINGS
  ------------------------------------------------
  This is the only file you need to edit after the page is built.
  Leave a setting as "" (empty) until you have the link.
*/

window.CAPY_CONFIG = {

  /* 1) DISCORD INVITE LINK
        Paste your official Discord invite here when it exists, for example:
        "https://discord.gg/abc123"
        While it is empty, the page shows "Discord invite coming soon". */
  discordInviteUrl: "https://discord.gg/KxeKZYaRFT",

  /* 2) TRAILER / VSL
        The official trailer is embedded from Wistia in index.html.
        Media ID: i05w03er8k
        The existing poster image stays as the thumbnail before play.
        trailerUrl is only a fallback if the Wistia player is removed. */
  trailerUrl: "",

  /* 3) WHERE SIGN UPS GO
        Leave as "" and the page uses the built in Vercel function (/api/signup),
        which saves each sign up to your Google Sheet. Setup steps are in
        MUSE-INSTRUCTIONS.md.
        You can also paste a full URL here (Formspree, Google Apps Script, etc.)
        to override that. */
  formEndpoint: "",

};

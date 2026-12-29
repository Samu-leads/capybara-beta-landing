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
        Paste your finished trailer link here. It can be:
          - a YouTube link        "https://youtu.be/XXXXXXXX"
          - a YouTube Shorts link "https://youtube.com/shorts/XXXXXXXX"
          - a Vimeo link          "https://vimeo.com/123456789"
          - a direct video file   "assets/trailer.mp4"
        While it is empty, the big video box shows the poster and
        "Trailer dropping soon". Clicking play then points people to the form. */
  trailerUrl: "",

  /* 3) WHERE SIGN UPS GO
        Leave as "" and the page uses the built in Vercel function (/api/signup),
        which saves each sign up to your Google Sheet. Setup steps are in
        MUSE-INSTRUCTIONS.md.
        You can also paste a full URL here (Formspree, Google Apps Script, etc.)
        to override that. */
  formEndpoint: "",

};

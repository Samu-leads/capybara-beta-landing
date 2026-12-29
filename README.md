# Capybara Uprising Beta Landing Page

A one page sign up site that turns visitors into founding beta testers for Capybara Uprising.

**To look at it locally:** double-click `VIEW-PAGE.command`. It opens the page in your browser. Keep the Terminal window open while you look; press Ctrl+C (or close the window) when you are done.

**To put it live:** follow `MUSE-INSTRUCTIONS.md` in this repo. It walks through Vercel hosting, connecting the form to a Google Sheet, the privacy policy and final checks.

---

## What is on the page

1. **Hero and trailer slot:** headline, "Claim your beta spot" button, a big video box with a play button, and a note that there are **only 200 beta spots** and the **demo drops in February**. That video box is the place for your trailer / VSL.
2. **Stats strip:** 30+ characters, 3 maps, February demo, 200 beta spots only.
3. **Beta perks:** nine cards: play first for free (free access to the February demo), create characters, shape the final game, win free copies + best discounts, beta only skins, name in the credits, an exclusive beta community with first news of everything, vote on changes, and lifetime Capybara discounts (merchandise, books and anything else that comes out with the Capybara name).
4. **How it works:** three simple steps, with the 200 spot limit and February demo repeated. This is also where the scroll popup appears (see below).
5. **Characters panel:** artwork from the game: Giant bosses (Engineer King Tyranus towering over sharks), Pikehorn Wardens, Capybara Tank, Shark Troopers.
6. **The form:** two quick steps, then a thank you screen with the Discord link slot. A "Limited to 200 beta testers • Demo drops in February" strip sits at the top of the form card.
7. **FAQ:** answers common worries, including "How many beta testers will there be?" (only 200).
8. **Final call to action** and footer, with a link to `privacy.html`.
9. **Privacy Policy page:** `privacy.html`, linked from the footer and under the form.

### Sign up popup

A popup appears **once per visit** (it never appears again in the same browser tab after it has been shown or dismissed, and never after someone has signed up):

- **When the "Three steps to founding status" section scrolls into view:** *"Before you keep scrolling… claim your free beta testing spot."* It reminds them there are only 200 spots and the demo drops in February. The button scrolls straight to the form itself and puts the cursor in the name box.
- **Straight after the trailer finishes:** *"Enjoyed the trailer? Your turn."* Then the same free spot call to action. For YouTube and Vimeo links the page listens for the video ending; for a direct `.mp4` file it listens for the video's own "ended" event.
- It closes with the X, "No thanks, I'll keep scrolling", clicking the dark background, or pressing Escape. If someone clicks a "Join the beta" or "Claim" button first, the scroll popup will not interrupt them, because they are already on their way to the form.

### Buttons scroll straight to the form

Every "Join the beta", "Claim your beta spot", "Claim my spot", "I'm in. Save my spot" and "Pitch your character" button jumps directly to the form card (`#beta-form`), not the top of the purple section. On a phone that means the first field (name) is immediately on screen.

### No dashes or hyphens in the copy

The visible copy uses plain sentences with no em dashes or en dashes and no hyphenated words ("beta only", "sign up", "free copy"), so it reads like a person wrote it. Keep that style if you edit text.

---

## The file you edit for content: `config.js`

| Setting | What to put there | What shows while it is empty |
|---|---|---|
| `discordInviteUrl` | Your Discord invite link, e.g. `https://discord.gg/abc123` | On the thank you screen: a "Discord invite coming soon" button and a note that the link is on its way. |
| `trailerUrl` | Your trailer / VSL link: YouTube, YouTube Shorts, Vimeo, or a file like `assets/trailer.mp4` | The poster image and a play button; clicking play says "Trailer dropping soon. Join the beta crew and we'll send it to you first!" Once a real trailer is in, the sign up popup opens automatically when the video ends. |
| `formEndpoint` | Leave empty to use the built in Vercel function `/api/signup` (recommended). Or paste a Formspree / Google Apps Script / other URL that accepts a JSON POST. | On your computer the form saves in the browser only (preview mode). On Vercel, sign ups go through `/api/signup` to your Google Sheet. |

After saving `config.js`, refresh the page or redeploy on Vercel to see the change.

You can also replace `assets/img/poster.jpg` (1080 x 608) if you want a different trailer cover.

---

## How the form works

- **Step 1:** name, email, "Where did you find out about us?" (TikTok, YouTube, YouTube Shorts, Instagram, Facebook, X, Discord, Reddit, friend/family, Google, somewhere else). It also tells them this claims one of only 200 founding spots.
- **Step 2:** phone number (optional, with a "Skip phone for now" link so people never get stuck on it). The copy mentions the February demo.
- **Success screen:** "You're in, [name]!", reminds them they are one of just 200 testers, then the Discord card. Once `discordInviteUrl` is filled in, this becomes a working "Join the official Discord" button.
- A hidden honeypot field catches bots. Errors show in plain English next to the field.
- **Note on the 200 limit:** the "200" is shown as a fixed promise across the page and popup. The page does not count live sign ups or close the form by itself when 200 are reached. If you want it to stop taking sign ups automatically at 200, that needs a small check in the backend later.

### Where sign ups go

The site is built for **Vercel**:

1. The static page is served by Vercel.
2. When someone submits the form, `script.js` sends a JSON POST to `/api/signup` (the file `api/signup.js`).
3. `api/signup.js` validates the data and forwards it to a Google Apps Script Web App URL stored in the Vercel Environment Variable `GOOGLE_SHEET_WEBHOOK_URL`.
4. The Apps Script (`google-sheets-apps-script.gs`) adds a row to the `Signups` tab of your Google Sheet and sets **Contacted** to `No`, with a blank **Notes** column.

Full setup steps are in `MUSE-INSTRUCTIONS.md`. No secrets or Google credentials are stored in this repository.

> **Preview mode:** when you open the page from your own computer, the form does not send anything anywhere. It shows a small "Preview mode" note after sign up so you can test it safely. That note disappears on the hosted Vercel site.

---

## Publishing it

Follow `MUSE-INSTRUCTIONS.md` step by step:

1. Import this repo into Vercel (static site, no build step).
2. Create the Google Sheet and deploy the Apps Script, then add `GOOGLE_SHEET_WEBHOOK_URL` in Vercel and redeploy.
3. Fill in the contact email on `privacy.html` and check the policy wording.
4. Add the Discord link and trailer link in `config.js` when ready.
5. Test the live form and check the row in the Google Sheet.

---

## Files in this folder

```
index.html                       the landing page
privacy.html                     the privacy policy page
styles.css                       colours, fonts, layout and mobile styles
script.js                        form steps, validation, trailer player, popups, Discord slot
config.js                        the three content settings you edit
api/signup.js                    Vercel function that sends sign ups to Google Sheets
google-sheets-apps-script.gs     the script to paste into your Google Sheet
vercel.json                      cache and security headers for Vercel
package.json                     Node version for Vercel
robots.txt                       allows search engines to index the page
MUSE-INSTRUCTIONS.md             full handover steps for Muse
VIEW-PAGE.command                double click to open the page locally
assets/img/                      game artwork + trailer poster
assets/fonts/                    Lilita One + Nunito, stored locally so it loads fast
assets/favicon.svg               capybara face icon
```

All artwork is from your own game and Battle Shorts covers (cropped so the old cover text is gone). Fonts are free Google Fonts (Open Font License), stored locally.

The popup wording is in `script.js` (look for `POPUP_COPY`). The "200 spots" and "February demo" wording appears in `index.html`. Ask if you want any of it reworded.

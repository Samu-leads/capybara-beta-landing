# Muse Handover: Capybara Uprising Beta Landing Page

Repo: `https://github.com/Samu-leads/capybara-beta-landing`

This is the beta tester sign up page for Capybara Uprising. It is a plain static site (HTML, CSS, vanilla JavaScript, local fonts and images) with one Vercel Serverless Function at `api/signup.js`. There is no build step and no framework.

The page and form are finished. What is left for you (Muse):

1. **Deploy it on Vercel** so it is live on a public link.
2. **Connect the form to a Google Sheet** so every sign up is saved and can be tracked (including who has been contacted).
3. **Finish the privacy policy page** (replace the contact email placeholder and confirm the wording).
4. **Run the test checklist** at the end.

---

## 1. What is already built

| File | What it does |
|---|---|
| `index.html` | The full landing page. |
| `privacy.html` | Privacy policy page, already linked from the footer and under the form. |
| `styles.css` | All design, responsive layout and animations. |
| `script.js` | Multi step form, validation, trailer player, sign up popups, Discord link slot. |
| `config.js` | The three content settings: `discordInviteUrl`, `trailerUrl`, `formEndpoint`. |
| `api/signup.js` | Vercel function. Accepts the form POST at `/api/signup`, validates it and forwards it to Google Sheets. |
| `google-sheets-apps-script.gs` | Code to paste into the Google Sheet Apps Script editor. |
| `vercel.json` | Security headers and long cache headers for fonts and images. |
| `package.json` | Sets Node 22 for the Serverless Function. No dependencies. |
| `robots.txt` | Allows search engines to index the site. |

Key behaviour you should not break:

- **Only 200 beta spots** and **demo drops in February** are repeated throughout the copy.
- **All "Join the beta" and "Claim" buttons scroll directly to the form card** (`#beta-form`).
- **Scroll popup:** appears once per visit when the "Three steps to founding status" section scrolls into view, with "Before you keep scrolling… claim your free beta testing spot."
- **Trailer popup:** appears automatically when a configured trailer finishes (works for YouTube, Vimeo and direct `.mp4` files).
- **No em dashes, en dashes or hyphenated words** in the visible copy. Keep that style if you edit any text.
- **Local preview mode:** when opened from `localhost` or `file://`, the form saves to `localStorage` only and shows a "Preview mode" note. On Vercel it posts to `/api/signup`.

---

## 2. Deploy to Vercel

1. Go to `https://vercel.com/new` and import the GitHub repo `Samu-leads/capybara-beta-landing`.
   - If the repo is not listed, connect Samuel's GitHub account in Vercel settings first.
2. Project settings:
   - **Framework Preset:** Other
   - **Root Directory:** `./` (leave as the repo root)
   - **Build Command:** leave empty (Override off)
   - **Output Directory:** leave empty
   - **Install Command:** leave empty
3. **Environment Variables** (add now or after the Sheet is ready, then redeploy):
   - Name: `GOOGLE_SHEET_WEBHOOK_URL`
   - Value: the Google Apps Script **Web app URL** (ends in `/exec`) from section 3 below.
   - Apply to: Production and Preview.
4. Click **Deploy**. No build is needed; the site is live in seconds.
5. Open the live URL and check the page loads, images show and the fonts look right.
6. Optional: add a custom domain in Vercel (Project > Settings > Domains). If you do, also update the `og:image` meta tag in `index.html` to an absolute URL, for example `https://yourdomain.com/assets/img/poster.jpg`, so social link previews work everywhere. Vercel handles HTTPS automatically.

### Do not commit secrets

There are no secrets in this repo. Keep `GOOGLE_SHEET_WEBHOOK_URL` only in Vercel's Environment Variables (and your own password manager if needed). Never put it in `config.js` or any tracked file.

---

## 3. Connect the form to a Google Sheet

The flow is:

```
Landing page form
  -> POST /api/signup        (Vercel Serverless Function: api/signup.js)
  -> POST GOOGLE_SHEET_WEBHOOK_URL  (Google Apps Script Web App)
  -> Google Sheet > "Signups" tab
```

Using the Vercel function avoids browser CORS problems and keeps the Sheet URL out of the public page.

### 3a. Create the Google Sheet

1. Open `https://sheets.new` and name the file **Capybara Uprising Beta Signups**.
2. Rename the first tab to **Signups** (the script uses this name; it will also create the tab if missing).
3. You do not need to type headers yourself; the script adds these headers on the first sign up:
   `Timestamp | Name | Email | Phone | Source | Contacted | Notes`
4. Set the Sheet timezone to the UK if you want timestamps in UK time: **File > Settings > Time zone**.

### 3b. Add the Apps Script

1. In the Sheet, open **Extensions > Apps Script**.
2. Delete the placeholder code and paste the entire contents of `google-sheets-apps-script.gs` from this repo.
3. Save the project as **Capybara Beta Signups**.
4. Click **Deploy > New deployment**.
   - Select type: **Web app**
   - Description: `Capybara Uprising beta sign ups`
   - Execute as: **Me**
   - Who has access: **Anyone** (this is required so Vercel can send rows; the URL is not published in the page).
5. Click **Deploy**, approve the authorization prompts, and copy the **Web app URL**. It ends with `/exec`.

### 3c. Add the URL to Vercel

1. In Vercel, open the project > **Settings > Environment Variables**.
2. Add `GOOGLE_SHEET_WEBHOOK_URL` with the Web app URL (Production and Preview).
3. Go to **Deployments**, open the latest deployment menu and choose **Redeploy** so the function picks up the new variable.

### 3d. What each row records

The Apps Script adds:

- **Timestamp**: date and time the sign up arrived.
- **Name**, **Email**, **Phone** (empty if the person skipped it), **Source** (where they found out about us).
- **Contacted**: starts as `No`, with a Yes/No dropdown in column F. Change it to `Yes` once that tester has been contacted. This is how the team sees who has been contacted.
- **Notes**: blank column for follow up notes, for example when they were contacted or what they replied.

To track contacted people easily, select row 1 and use **Data > Create filter**. You can also add conditional formatting to column F.

### 3e. Test the connection

From your computer:

```bash
curl -X POST "https://YOUR-PROJECT.vercel.app/api/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Tester","email":"test@example.com","phone":"","source":"YouTube"}'
```

Expected response: `{"ok":true}` and a new row in the **Signups** tab. Delete that test row afterwards.

Then test from the live page itself: fill in the real form, check the success screen appears, and check a real row appears in the Sheet.

If the API returns `503` with "Sign up service is not configured yet", the env variable is missing or you have not redeployed since adding it. If it returns `502`, open the Apps Script editor > **Executions** to read the error, and confirm the Web App was deployed with access set to **Anyone** and the deployment is the latest version.

### Optional alternative: direct endpoint

If you prefer not to use `/api/signup`, you can paste a Formspree URL or a Google Apps Script Web App URL into `formEndpoint` in `config.js`. When the URL contains `script.google.com`, `script.js` automatically sends the body as plain text JSON to avoid CORS preflight. The Vercel proxy route above is still recommended because it keeps the Sheet URL private.

### Importing existing sign ups (optional)

If you already have beta sign ups collected somewhere else, add them to the Sheet below the header row and set **Contacted** to `No` (or `Yes` if already contacted). Keep the same column order.

---

## 4. Privacy policy page

`privacy.html` is already built and linked from:

- the **footer** of the landing page ("Privacy Policy"),
- under the form: "Read our **Privacy Policy**",
- the **footer** of `privacy.html` itself.

What you need to do:

1. Replace both occurrences of `[ADD CONTACT EMAIL]` in `privacy.html` with the real contact email for data requests.
2. Read through the wording and make sure it matches how the team actually handles data (Google Sheet, Vercel hosting, Discord only if they join, no tracking cookies currently).
3. The page says the main Capybara Uprising website will have its own privacy policy and this page will link to it. When the main site gets one, add that link or point the footer's Privacy Policy link to the main site policy instead. If both exist, keep this beta page policy for the sign up data and link between the two.
4. If you add analytics later (for example Vercel Analytics), update the Cookies and analytics section.

---

## 5. Finish the content settings (when available)

Edit `config.js` when these are ready, or ask Samuel:

- `discordInviteUrl`: paste the official Discord invite link. Until then the success screen shows "Discord invite coming soon".
- `trailerUrl`: paste the finished trailer link (YouTube, YouTube Shorts, Vimeo or direct `.mp4`). Until then the video box shows the poster and "Trailer dropping soon". Once set, the play button plays the trailer and the sign up popup opens when the video ends.

No secret belongs in `config.js`.

---

## 6. Test checklist before saying it is done

Run these on the live Vercel URL, on desktop and on a phone (or narrow browser window):

1. **Page loads:** no console errors, all images show, fonts load, layout does not scroll sideways.
2. **Join buttons:** header "Join the beta", hero "Claim your beta spot", the banner "Claim my spot", how it works button, "Pitch your character" and the final button all land with the form card at the top of the screen with the name field visible.
3. **Scroll popup:** scroll down; when "Three steps to founding status" enters the screen, the "Before you keep scrolling…" popup appears. The button lands on the form and puts the cursor in the name box. Dismiss it and check it does not appear again in the same tab.
4. **Trailer:** if a trailer is set, click play and check the popup appears when the video ends (test on YouTube, and on direct video if used).
5. **Form validation:** submitting empty step 1 shows errors; invalid email shows an error; short phone number shows an error; "Skip phone for now" still works.
6. **Real submission:** fill the form on the live site, see the success screen, and confirm the row appears in the Google Sheet with **Contacted** = No. Then delete the test row.
7. **Discord:** if `discordInviteUrl` is filled, the success screen button opens the Discord invite in a new tab. If empty, it is a disabled "Discord invite coming soon" button.
8. **Privacy:** footer and form links open `privacy.html`; no placeholder email remains.
9. **Speed and quality:** run Lighthouse in Chrome DevTools on the live URL (expect strong scores; 100 for accessibility, best practices and SEO at the time of handover). Check the `/api/signup` POST returns only after the row is saved.
10. **No dashes:** any new visible copy should avoid em dashes, en dashes and hyphenated compound words, matching the current style.

Optional API checks:

```bash
# should return 404/503 style JSON error on wrong method:
curl -i "https://YOUR-PROJECT.vercel.app/api/signup"

# invalid email should return 400 {"ok":false,"error":"Please add a valid email address"}
curl -i -X POST "https://YOUR-PROJECT.vercel.app/api/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"bad","source":"YouTube"}'
```

---

## 7. Notes and possible follow ups

- **The 200 spot limit is not enforced automatically.** The page says the crew is capped at 200, but the form does not stop accepting sign ups after 200 rows. If you want it enforced, add a count check in the backend (for example, return the row count from the Apps Script on a GET request and have `/api/signup` refuse new rows once the count is 200 or more), or manage it manually in the Sheet. Tell Samuel before changing the form's behaviour.
- **Spam:** there is a hidden honeypot field in the form. The API also checks lengths, email format, phone format and allowed sources. If spam ever gets through, add Cloudflare Turnstile (or Vercel Firewall rate limiting) and verify the token inside `api/signup.js`.
- **Speed:** assets are already small and local, fonts are preloaded, the poster image is preloaded with `fetchpriority="high"`, other images are lazy loaded, and `vercel.json` sets long cache headers for fonts and images. Keep it that way when adding anything new.
- **Contacted tracking:** the team updates the **Contacted** and **Notes** columns directly in the Google Sheet. No extra system is needed.
- **Custom domain:** after adding one in Vercel, re-test the form end to end and update `og:image` in `index.html` to the full URL.
- **Do not rename** `api/signup.js` or the form's `/api/signup` fetch path unless you update both together.

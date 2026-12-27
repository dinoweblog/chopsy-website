# Chopsy website

Marketing site for [Chopsy](https://play.google.com/store/apps/details?id=com.chopsy.app),
the bill-splitting app. Live at **https://chopsy.co.in**.

Plain static HTML + CSS + a few lines of JS. No framework, no build step
other than joining the HTML parts.

## Structure

| Path | What |
|---|---|
| `src/*.html` | Home page sections (head + hero, features, feature rows, gallery + FAQ + footer) |
| `src/legal/` | **Privacy policy** (`privacy.html`) and **account deletion** (`delete-account.html`) content, plus their page `layout.html` |
| `public/` | What gets deployed: `index.html`, `privacy/`, `delete-account/` (all built), `css/`, `js/`, `img/`, `fonts/` |
| `public/img/screens/` | Raw app screens (from the app repo, `store/screenshots/raw/`) |
| `public/img/store/` | Play Store screenshots (from the app repo, `store/screenshots/`) |
| `public/_headers` | Cache and security headers for Cloudflare Pages |
| `build.sh` | Builds the home page and the legal pages (`build-legal.cjs`) |
| `check.js` | Checks files, anchors, alt texts, tag balance and key policy text |

## Privacy policy and account deletion

These pages are linked from Google Play (App content → Privacy policy, and
Data safety → account deletion URL) and from the app's login screen, so their
addresses must not change: `https://chopsy.co.in/privacy` and
`https://chopsy.co.in/delete-account`.

To change the policy: edit `src/legal/privacy.html`, update the
"Last updated" date at the top, run `sh build.sh && node check.js`, deploy.
If the change is significant, mention it in the app (see section 9 of the policy).

## Develop

```bash
sh build.sh
cd public && python3 -m http.server 8765   # http://localhost:8765
node check.js
```

## Deploy

Hosted on Cloudflare Pages (project `chopsy-website`):

```bash
sh build.sh && node check.js
npx wrangler pages deploy public --project-name chopsy-website --branch main
```

`chopsy.co.in` itself is served by the `chopsy-link` Worker in the app repo
(`cloudflare/link-worker`). It handles only `/pay` and
`/.well-known/assetlinks.json`, and forwards every other path (including
`/privacy` and `/delete-account`) to this Pages site.

## Updating screenshots

Copy new images from the app repo and re-compress:

```bash
APP=../chopsy
sips -s format jpeg -s formatOptions 82 -Z 1200 $APP/store/screenshots/raw/home.png --out public/img/screens/home.jpg
sips -s format jpeg -s formatOptions 80 -Z 1100 $APP/store/screenshots/1-home.png --out public/img/store/1-home.jpg
```

## Credits

Font: Plus Jakarta Sans (SIL Open Font License 1.1, self-hosted in public/fonts). Google Play and the Google
Play logo are trademarks of Google LLC.

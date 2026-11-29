# Google Play Store Release Guide — Notes (`com.suichanwa.notesapp`)

## 1. Generate a Release Upload Keystore (One-Time)

Run outside the repository (never commit your keystore):

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore ~/notesapp-upload-key.keystore \
  -alias notesapp-key \
  -keyalg RSA -keysize 2048 -validity 10000
```

## 2. Configure Signing Credentials (`~/.gradle/gradle.properties`)

Add to `~/.gradle/gradle.properties` (kept outside git):

```properties
MYAPP_UPLOAD_STORE_FILE=/Users/suiseika/notesapp-upload-key.keystore
MYAPP_UPLOAD_KEY_ALIAS=notesapp-key
MYAPP_UPLOAD_STORE_PASSWORD=YOUR_STORE_PASSWORD
MYAPP_UPLOAD_KEY_PASSWORD=YOUR_KEY_PASSWORD
```

## 3. Build Signed Play Store Bundle (`.aab`)

```bash
npm run android:aab
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

## 4. Host Privacy Policy (Free via GitHub Pages)

1. Push repo to GitHub (`suichanwa/notesapp`).
2. Repo Settings -> Pages -> Source: `Deploy from a branch` -> `master` -> `/docs`.
3. Privacy Policy URL: `https://suichanwa.github.io/notesapp/privacy-policy.html`.

## 5. Play Console Listing Copy

- **App Name:** `Notes`
- **Short Description (78 chars):** `Fast offline notes, checklists, calendar & PIN-locked vault with 5 dark themes`
- **Category:** Productivity
- **Full Description:**
  Write, organize, and protect your ideas with a fast, distraction-free offline notes and to-do workspace.

  **Features:**
  - Rich text formatting: Bold, Italic, Underline, Strikethrough, Headings, Bullet Lists, Quotes, Alignment, Text Colors & Card Tints
  - Interactive checklists inside notes, synced automatically to the To-Dos tab
  - Calendar view with month/year jump and per-day note organization
  - PIN-protected Locked Vault for private notes
  - Grid & List layouts, Pin to top, Saved bookmarks, Archive, and instant search
  - 5 customizable color themes (Orange, Grey, Green, Blue, Yellow) in Dark & Light modes
  - 100% offline — no account required, no ads, no tracking

## 6. Play Console Declarations

- **Data Safety:** Does your app collect or share any of the required user data types? -> **No**
- **Ads:** Contains ads -> **No**
- **App Access:** All functionality available without special access (Vault PIN is created by the user locally)
- **Content Rating:** Everyone / PEGI 3
- **Target Audience:** General audience (13+ / Everyone)
- **Closed Testing (Personal Account):** Add 12 opted-in testers on Closed Testing track for 14 continuous days before Production release.

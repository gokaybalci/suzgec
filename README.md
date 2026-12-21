# Süzgeç

Firefox extension for schools: blocks any page whose URL matches a blocked address or whose text contains a blocked keyword, and shows a warning page instead. Settings are behind an IT/teacher password.

## Try it

1. `python build.py`, then Firefox → `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → pick `dist/suzgec.xpi`.
2. `about:addons` → Süzgeç → **Preferences**. First visit asks you to set the admin password.
3. Press **Temel listeyi ekle**, then **Kaydet**. Search for "kumarhane" and the result page gets blocked.

Tests: `node test.js`

## Settings

- **Okul adı**: shown on top of the "Engellendi" page.
- **Engellenen kelimeyi göster**: off by default. When on, the blocked page shows which keyword or address caused the block.
- **Temel listeyi ekle**: adds the shared base list ([temel-liste.csv](temel-liste.csv): adult content, swearing, gambling, drugs, self-harm, a few sites) that ships inside the add-on.
- **Filtre dosyası içe aktar**: `.csv` or `.txt`, added to the lists (duplicates skipped); press **Kaydet** to keep them. See [ornek-filtre.csv](ornek-filtre.csv):
  - one entry per line, `tür;değer` or `tür,değer`; types are `kelime`/`keyword` and `url`/`adres`/`site`
  - a line with no type is a keyword, so a plain `.txt` word list works as is
  - lines starting with `#` and a `tür;değer` header row are ignored; unknown lines are reported and skipped
  - UTF-8 and Excel's Turkish encoding (Windows-1254) both work

The blocked page suggests 10 random Turkish Wikipedia articles (space, animals, nature). The list is in `blocked.js`.

## Deploying to student machines

Süzgeç is a public add-on on addons.mozilla.org. Any school can install it; the enterprise policy below is what stops students from disabling or removing it.

1. Get the signed `suzgec.xpi` from addons.mozilla.org (release Firefox only installs signed add-ons).
2. Build the lab policy. It combines [temel-liste.csv](temel-liste.csv) with your school's extras in [filtre-listesi.csv](filtre-listesi.csv); the lists and school name travel inside the policy, so no PC needs setting up by hand:

   ```sh
   node make-policy.js "Okul Adı"
   ```

   This writes [deploy/policies.json](deploy/policies.json). It force-installs the add-on (also in private windows) and uBlock Origin; other add-ons stay allowed, blocks `about:config`, dev tools, Troubleshoot Mode, private windows, proxy changes and DNS over HTTPS, clears history, cookies and sessions when Firefox closes, turns off saved passwords, Firefox accounts and page translation, and passes the lists to Süzgeç through the policy's `3rdparty` section. Policy lists are added to whatever a PC has in its own settings.
3. Put the signed `suzgec.xpi`, `deploy/policies.json`, `deploy/install.sh`, `deploy/anasayfa.html`, `deploy/oneriler.js`, `deploy/duvar/` and `deploy/font/` (the locked Firefox homepage: Bing search with strict SafeSearch, 10 random picks from 194 Wikipedia articles, a random freely licensed wallpaper, school name in the corner) in the shared folder, then on each Pardus PC run as root: `sh "/path/to/shared/install.sh"`. It copies the add-on and policy to the local disk, so the filter works even when the share is not mounted.

Step-by-step guide in Turkish for the lab: [KURULUM.md](KURULUM.md).

Only Firefox is filtered. If the PCs have other browsers (Chromium, etc.), remove them or block them separately.

Blocking `about:debugging` / dev tools matters: from there anyone can read or edit the extension's storage, keyword list included.

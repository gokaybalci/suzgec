# Süzgeç

Firefox extension for schools: blocks any page whose URL matches a blocked address or whose text contains a blocked keyword, and shows a warning page instead. Settings are behind an IT/teacher password.

## Try it

1. `python build.py`, then Firefox → `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → pick `dist/suzgec-test.xpi`. (The real `suzgec.xpi` is policy-only, so Firefox refuses it outside a school policy.)
2. `about:addons` → Süzgeç → **Preferences**. First visit asks you to set the admin password.
3. Default keyword is `kangal`. Search for it and the result page gets blocked.

Tests: `node test.js`

## Settings

- **Okul adı**: shown on top of the "Engellendi" page.
- **Engellenen kelimeyi göster**: off by default. When on, the blocked page shows which keyword or address caused the block.
- **Filtre dosyası içe aktar**: `.csv` or `.txt`, added to the lists (duplicates skipped); press **Kaydet** to keep them. See [ornek-filtre.csv](ornek-filtre.csv):
  - one entry per line, `tür;değer` or `tür,değer`; types are `kelime`/`keyword` and `url`/`adres`/`site`
  - a line with no type is a keyword, so a plain `.txt` word list works as is
  - lines starting with `#` and a `tür;değer` header row are ignored; unknown lines are reported and skipped
  - UTF-8 and Excel's Turkish encoding (Windows-1254) both work

The blocked page suggests 10 random Turkish Wikipedia articles (space, animals, nature). The list is in `blocked.js`.

## Deploying to student machines

Süzgeç is an **Enterprise add-on** (`admin_install_only: true` in the manifest): Firefox installs it only through enterprise policy, so students cannot install, disable or remove it.

1. Submit it on addons.mozilla.org through the **Enterprise** channel to get it signed (release Firefox only installs signed add-ons). Mozilla may ask for the source code; it must be sent within 14 days ([policy](https://extensionworkshop.com/documentation/publish/add-on-policies-for-enterprise/)).
2. Force-install the signed `.xpi` with an enterprise policy (`policies.json` or Windows GPO):

```json
{
  "policies": {
    "ExtensionSettings": {
      "suzgec@okul.local": {
        "installation_mode": "force_installed",
        "install_url": "file:///C:/path/to/suzgec.xpi"
      }
    },
    "BlockAboutConfig": true,
    "DisableDeveloperTools": true
  }
}
```

### Pardus lab with a shared folder (ortak klasör)

1. Put the signed `suzgec.xpi` in the shared folder.
2. Make sure every PC mounts it at the **same local path**. Firefox cannot open `smb://` links, only local paths. Then set that path in `install_url` in [deploy/policies.json](deploy/policies.json); the example uses `/mnt/ortak`.
3. On each PC, copy the file as root (`firefox-esr` is Pardus's Firefox; if a PC has plain `firefox`, use `/etc/firefox/policies/` instead):

   ```sh
   sudo mkdir -p /usr/lib/firefox-esr/distribution
   sudo cp /mnt/ortak/policies.json /usr/lib/firefox-esr/distribution/policies.json
   ```

4. Restart Firefox and open `about:policies`: it should list ExtensionSettings as active. Then check that Süzgeç appears in `about:addons`.

Updating: replace `suzgec.xpi` in the shared folder with a newer signed version (higher `version` in the manifest).

Blocking `about:debugging` / dev tools matters: from there anyone can read or edit the extension's storage, keyword list included.

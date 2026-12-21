// Builds deploy/policies.json for the lab from a filter list.
// Usage: node make-policy.js ["Okul adı"] [liste.csv ...]   (default lists: temel-liste.csv filtre-listesi.csv)
// e.g.   node make-policy.js "Atatürk İlkokulu"
// deploy/install.sh copies suzgec.xpi to this path on each PC, so the share need not be mounted at startup.
const XPI_URL = 'file:///usr/local/share/suzgec/suzgec.xpi';
const HOME_URL = 'file:///usr/local/share/suzgec/anasayfa.html';
const fs = require('fs');
const path = require('path');
const { parseFilterFile } = require('./match.js');

const [schoolName = '', ...files] = process.argv.slice(2);
const lists = files.length ? files : ['temel-liste.csv', 'filtre-listesi.csv'].map(f => path.join(__dirname, f));

const keywords = [], urls = [];
for (const csv of lists) {
  const buf = fs.readFileSync(csv);
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch { text = new TextDecoder('windows-1254').decode(buf); } // Excel on Turkish Windows
  const parsed = parseFilterFile(text);
  if (parsed.skipped.length) console.warn(csv, 'atlanan satırlar:', parsed.skipped);
  for (const k of parsed.keywords) if (!keywords.includes(k)) keywords.push(k);
  for (const u of parsed.urls) if (!urls.includes(u)) urls.push(u);
}

// Plain domains ("pornhub.com") become WebsiteFilter patterns; words like "omegle" stay add-on only.
const siteBlock = urls.filter(u => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u)).map(u => `*://*.${u}/*`);

const id = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8')).browser_specific_settings.gecko.id;
const policy = {
  policies: {
    ExtensionSettings: {
      [id]: {
        installation_mode: 'force_installed',
        install_url: XPI_URL,
        private_browsing: true, // otherwise a private window skips the filter
      },
      // uBlock Origin: ad and malware blocking, installed and updated from Mozilla; students can't remove it.
      'uBlock0@raymondhill.net': {
        installation_mode: 'force_installed',
        install_url: 'https://addons.mozilla.org/firefox/downloads/latest/ublock-origin/latest.xpi',
      },
    },
    '3rdparty': { Extensions: { [id]: { keywords, urls, schoolName, showTerm: false } } },
    // Lab homepage (deploy/anasayfa.html): Bing search + Wikipedia ideas, school name in the URL.
    Homepage: {
      URL: HOME_URL + (schoolName ? '?okul=' + encodeURIComponent(schoolName) : ''),
      Locked: true,
      StartPage: 'homepage',
    },
    // Firefox's own URL block for the plain domains in the list: still blocks if the add-on ever stops.
    WebsiteFilter: { Block: siteBlock },
    // Close ways around the filter.
    DisableSafeMode: true, // Troubleshoot Mode turns all add-ons off
    DisablePrivateBrowsing: true,
    Proxy: { Mode: 'system', Locked: true }, // keep the lab's network settings, students can't change them
    DNSOverHTTPS: { Enabled: false, Locked: true }, // DNS goes through the lab gateway, not Firefox's own servers
    // Shared PCs: nothing of one student is left for the next one when Firefox closes. Locked so it stays on.
    SanitizeOnShutdown: { Cache: true, Cookies: true, Downloads: true, FormData: true, History: true, Sessions: true, Locked: true },
    PasswordManagerEnabled: false,
    DisableFirefoxAccounts: true,
    TranslateEnabled: false, // no Firefox page translation
    BlockAboutConfig: true,
    DisableDeveloperTools: true,
  },
};

const out = path.join(__dirname, 'deploy', 'policies.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(policy, null, 2) + '\n');
console.log(`${out}: ${keywords.length} kelime, ${urls.length} adres`);

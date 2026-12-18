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

const id = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8')).browser_specific_settings.gecko.id;
const policy = {
  policies: {
    ExtensionSettings: {
      [id]: {
        installation_mode: 'force_installed',
        install_url: XPI_URL,
        private_browsing: true, // otherwise a private window skips the filter
      },
    },
    '3rdparty': { Extensions: { [id]: { keywords, urls, schoolName, showTerm: false } } },
    // Lab homepage (deploy/anasayfa.html): Bing search + Wikipedia ideas, school name in the URL.
    Homepage: {
      URL: HOME_URL + (schoolName ? '?okul=' + encodeURIComponent(schoolName) : ''),
      Locked: true,
      StartPage: 'homepage',
    },
    BlockAboutConfig: true,
    DisableDeveloperTools: true,
  },
};

const out = path.join(__dirname, 'deploy', 'policies.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(policy, null, 2) + '\n');
console.log(`${out}: ${keywords.length} kelime, ${urls.length} adres`);

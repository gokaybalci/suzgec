// Builds deploy/policies.json for the lab from a filter list.
// Usage: node make-policy.js <filtre.csv> ["Okul adı"]
// e.g.   node make-policy.js filtre-listesi.csv "Atatürk İlkokulu"
// deploy/install.sh copies suzgec.xpi to this path on each PC, so the share need not be mounted at startup.
const XPI_URL = 'file:///usr/local/share/suzgec/suzgec.xpi';
const fs = require('fs');
const path = require('path');
const { parseFilterFile } = require('./match.js');

const [csv, schoolName = ''] = process.argv.slice(2);
if (!csv) {
  console.error('Kullanım: node make-policy.js <filtre.csv> ["Okul adı"]');
  process.exit(1);
}

const buf = fs.readFileSync(csv);
let text;
try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); }
catch { text = new TextDecoder('windows-1254').decode(buf); } // Excel on Turkish Windows
const { keywords, urls, skipped } = parseFilterFile(text);
if (skipped.length) console.warn('Atlanan satırlar:', skipped);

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
    BlockAboutConfig: true,
    DisableDeveloperTools: true,
  },
};

const out = path.join(__dirname, 'deploy', 'policies.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(policy, null, 2) + '\n');
console.log(`${out}: ${keywords.length} kelime, ${urls.length} adres`);

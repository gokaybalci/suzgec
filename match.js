// Shared by content.js, options.html and test.js.
const DEFAULTS = { keywords: ['kangal'], urls: [], schoolName: '', showTerm: false };

// Turkish lowercasing keeps ı and i apart ("sıkış" ≠ "sikiş"), but turns English "INSTAGRAM" into "ınstagram".
// So text is lowercased both ways and a term matches if either way contains it.
// shortcut: all-caps Turkish ("SIKIŞ") also matches "sikiş" the English way; rare, fix with per-word language detection if it bites.
const norm = s => s.toLocaleLowerCase('tr');

// Keyword must start a word: Turkish adds suffixes ("kumar" → "kumarhane" still matches)
// but bad words also hide mid-word ("eksiktir" ⊃ "siktir", "tamamına" ⊃ "amına").
function atWordStart(hay, needle) {
  for (let i = hay.indexOf(needle); i !== -1; i = hay.indexOf(needle, i + 1))
    if (i === 0 || !/[\p{L}\p{N}]/u.test(hay[i - 1])) return true;
  return false;
}
const hasKeyword = (s, k) => atWordStart(norm(s), norm(k)) || atWordStart(s.toLowerCase(), k.toLowerCase());
const hasUrl = (s, x) => norm(s).includes(norm(x)) || s.toLowerCase().includes(x.toLowerCase());

// Returns { type: 'url' | 'keyword', term } for the first hit, or null.
function findBlocked(url, text, cfg) {
  let term = cfg.urls.find(x => x && hasUrl(url, x));
  if (term) return { type: 'url', term };
  term = cfg.keywords.find(k => k && hasKeyword(text, k));
  return term ? { type: 'keyword', term } : null;
}

// Lab PCs get lists and school name from the enterprise policy ("3rdparty" in policies.json, read via
// storage.managed), so no PC needs setting up by hand. Policy lists are added to this PC's own lists.
async function getConfig() {
  const local = await browser.storage.local.get(DEFAULTS);
  let m = {};
  try { m = await browser.storage.managed.get(); } catch (e) { /* no policy for this add-on */ }
  return {
    keywords: [...local.keywords, ...(m.keywords || [])],
    urls: [...local.urls, ...(m.urls || [])],
    schoolName: m.schoolName || local.schoolName,
    showTerm: m.showTerm ?? local.showTerm,
    managedCount: (m.keywords || []).length + (m.urls || []).length,
  };
}

// Filter file: one entry per line. "url,tiktok.com" / "kelime,kangal" (comma or semicolon, as Excel writes it);
// a line without a type is a keyword. "#" starts a comment.
// shortcut: no full CSV quoting (a comma inside a quoted value breaks it); use a CSV library if lists need that.
const URL_TYPES = ['url', 'adres', 'site'];
const KEYWORD_TYPES = ['kelime', 'keyword', 'anahtar kelime'];
const HEADER_TYPES = ['tür', 'tur', 'type'];

function parseFilterFile(text) {
  const out = { keywords: [], urls: [], skipped: [] };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^([^,;]*)[,;](.*)$/);
    if (!m) { out.keywords.push(line.replace(/^"|"$/g, '')); continue; }
    const type = norm(m[1].replace(/"/g, '').trim());
    const value = m[2].trim().replace(/^"|"$/g, '').trim();
    if (HEADER_TYPES.includes(type)) continue;
    if (value && URL_TYPES.includes(type)) out.urls.push(value);
    else if (value && KEYWORD_TYPES.includes(type)) out.keywords.push(value);
    else out.skipped.push(line);
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { findBlocked, parseFilterFile, DEFAULTS };

// Shared by content.js, options.html and test.js.
const DEFAULTS = { keywords: ['kangal'], urls: [], schoolName: '', showTerm: false };

// Turkish lowercasing, then ı→i so "INSTAGRAM" (→ "ınstagram") still matches "instagram".
const norm = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i');

// Returns { type: 'url' | 'keyword', term } for the first hit, or null.
// shortcut: plain substring match, so "kangal" also hits "kangallar"; switch to word boundaries if false positives annoy.
function findBlocked(url, text, cfg) {
  const u = norm(url), t = norm(text);
  let term = cfg.urls.find(x => x && u.includes(norm(x)));
  if (term) return { type: 'url', term };
  term = cfg.keywords.find(k => k && t.includes(norm(k)));
  return term ? { type: 'keyword', term } : null;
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

// Run: node test.js
const assert = require('assert');
const { findBlocked, parseFilterFile } = require('./match.js');

const cfg = { keywords: ['kangal', 'instagram'], urls: ['tiktok.com'] };
assert.deepEqual(findBlocked('https://a.com', 'Sivas KANGAL köpeği', cfg), { type: 'keyword', term: 'kangal' });
assert.deepEqual(findBlocked('https://a.com', 'INSTAGRAM hesabı', cfg), { type: 'keyword', term: 'instagram' }); // Turkish I → ı
assert.deepEqual(findBlocked('https://www.TikTok.com/x', '', cfg), { type: 'url', term: 'tiktok.com' });
assert.equal(findBlocked('https://a.com', 'temiz sayfa', cfg), null);
assert.equal(findBlocked('https://a.com', 'Gaz sıkıştırılır.', { keywords: ['sikiş', 'siktir'], urls: [] }), null); // ı ≠ i
assert.equal(findBlocked('https://a.com', 'Helyum eksiktir, tamamına bak.', { keywords: ['siktir', 'amına koy', 'amına'], urls: [] }), null); // mid-word
assert.deepEqual(findBlocked('https://a.com', 'Yeni kumarhane açıldı', { keywords: ['kumar'], urls: [] }), { type: 'keyword', term: 'kumar' }); // suffix ok
assert.deepEqual(findBlocked('https://a.com', '"Siktir" dedi', { keywords: ['siktir'], urls: [] }), { type: 'keyword', term: 'siktir' }); // after punctuation
assert.deepEqual(findBlocked('https://a.com', 'İSTANBUL', { keywords: ['istanbul'], urls: [] }), { type: 'keyword', term: 'istanbul' });
assert.equal(findBlocked('https://a.com', 'kangal', { keywords: [''], urls: [''] }), null); // empty entries ignored

const parsed = parseFilterFile([
  'tür;değer',            // header, ignored
  '# yorum',
  'kelime,kangal',
  'KELİME;"kumar"',       // Excel style: semicolon, quotes, upper case
  'url,tiktok.com',
  'Adres;instagram.com',
  'sadece kelime',        // no type → keyword
  'renk,mavi',            // unknown type → skipped
  'url,',                 // empty value → skipped
  '',
].join('\r\n'));
assert.deepEqual(parsed.keywords, ['kangal', 'kumar', 'sadece kelime']);
assert.deepEqual(parsed.urls, ['tiktok.com', 'instagram.com']);
assert.deepEqual(parsed.skipped, ['renk,mavi', 'url,']);
console.log('ok');

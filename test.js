// Run: node test.js
const assert = require('assert');
const { findBlocked, parseFilterFile } = require('./match.js');

const cfg = { keywords: ['kangal', 'instagram'], urls: ['tiktok.com'] };
assert.deepEqual(findBlocked('https://a.com', 'Sivas KANGAL köpeği', cfg), { type: 'keyword', term: 'kangal' });
assert.deepEqual(findBlocked('https://a.com', 'INSTAGRAM hesabı', cfg), { type: 'keyword', term: 'instagram' }); // Turkish I → ı
assert.deepEqual(findBlocked('https://www.TikTok.com/x', '', cfg), { type: 'url', term: 'tiktok.com' });
assert.equal(findBlocked('https://a.com', 'temiz sayfa', cfg), null);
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

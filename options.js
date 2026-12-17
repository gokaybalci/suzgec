const $ = id => document.getElementById(id);
const say = t => { $('msg').textContent = t; };
const lines = id => $(id).value.split('\n').map(s => s.trim()).filter(Boolean);

// shortcut: salted SHA-256, not a slow KDF; fine against shoulder-surfing students, switch to PBKDF2 if the hash could leak.
async function hash(pw, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function setPassword(pw) {
  const salt = crypto.randomUUID();
  await browser.storage.local.set({ salt, pwHash: await hash(pw, salt) });
}

const s = await browser.storage.local.get({ ...DEFAULTS, pwHash: null, salt: null });
if (!s.pwHash) {
  $('login-title').textContent = 'İlk kurulum: yönetici şifresi belirleyin (en az 6 karakter)';
  $('pw').autocomplete = 'new-password';
  $('pw').minLength = 6;
}

$('login').onsubmit = async e => {
  e.preventDefault();
  const pw = $('pw').value;
  if (!s.pwHash) await setPassword(pw);
  else if (await hash(pw, s.salt) !== s.pwHash) {
    $('pw').value = '';
    // Slow down guessing.
    $('login').querySelector('button').disabled = true;
    setTimeout(() => { $('login').querySelector('button').disabled = false; }, 2000);
    return say('Yanlış şifre.');
  }
  $('keywords').value = s.keywords.join('\n');
  $('urls').value = s.urls.join('\n');
  $('school').value = s.schoolName;
  $('showTerm').checked = s.showTerm;
  $('login').hidden = true;
  $('settings').hidden = false;
  const { managedCount } = await getConfig();
  say(managedCount ? `Okul politikasından ${managedCount} kelime/adres de uygulanıyor (burada görünmez, policies.json'dan değiştirilir).` : '');
};

// Excel on Turkish Windows saves CSV as Windows-1254, not UTF-8.
function decode(buf) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch { return new TextDecoder('windows-1254').decode(buf); }
}

// Adds a filter file's entries to the text boxes (no duplicates); nothing is stored until Kaydet.
function addEntries(text) {
  const { keywords, urls, skipped } = parseFilterFile(text);
  const add = (id, items) => {
    const have = lines(id), before = have.length;
    for (const x of items) if (!have.includes(x)) have.push(x);
    $(id).value = have.join('\n');
    return have.length - before;
  };
  const k = add('keywords', keywords), u = add('urls', urls);
  say(`${k} kelime ve ${u} adres eklendi.` +
      (skipped.length ? ` Anlaşılamayan ${skipped.length} satır atlandı: ${skipped.slice(0, 3).join(' | ')}` : '') +
      ' Kalıcı olması için Kaydet\'e basın.');
}

$('import').onchange = async () => {
  const file = $('import').files[0];
  if (!file) return;
  addEntries(decode(await file.arrayBuffer()));
  $('import').value = '';
};

// temel-liste.csv ships inside the add-on.
$('base').onclick = async () => addEntries(await (await fetch('temel-liste.csv')).text());

$('settings').onsubmit = async e => {
  e.preventDefault();
  await browser.storage.local.set({
    keywords: lines('keywords'), urls: lines('urls'),
    schoolName: $('school').value.trim(), showTerm: $('showTerm').checked,
  });
  if ($('newpw').value) { await setPassword($('newpw').value); $('newpw').value = ''; }
  say('Kaydedildi. Açık sekmeler yenilendiğinde geçerli olur.');
};

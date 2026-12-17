// Turkish Wikipedia articles, titles checked to exist on 2026-12-17.
const IDEAS = [
  ['🪐', 'Güneş Sistemi'], ['🦕', 'Dinozor'], ['🌱', 'Fotosentez'], ['🌈', 'Gökkuşağı'],
  ['🌕', 'Ay'], ['🌋', 'Yanardağ'], ['💫', 'Satürn'], ['🦋', 'Kelebek'],
  ['🏜️', 'Mısır piramitleri'], ['🔴', 'Mars'], ['🐧', 'Penguen'], ['🐝', 'Bal arısı'],
  ['🐙', 'Ahtapot'], ['🛰️', 'Uluslararası Uzay İstasyonu'], ['❄️', 'Kutup ayısı'],
  ['🦒', 'Zürafa'], ['🐋', 'Balina'],
];

// Pick 10 different ones at random.
const picks = [...IDEAS].sort(() => Math.random() - 0.5).slice(0, 10);
const list = document.getElementById('ideas');
for (const [emoji, title] of picks) {
  const a = document.createElement('a');
  a.href = 'https://tr.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_'));
  a.innerHTML = '<span class="emoji" aria-hidden="true"></span>';
  a.firstChild.textContent = emoji;
  a.append(title);
  const li = document.createElement('li');
  li.append(a);
  list.append(li);
}

// The term only arrives in the URL when "show term" is on (see content.js).
const params = new URLSearchParams(location.search);
const term = params.get('term');
if (term) {
  const p = document.getElementById('term');
  p.append(params.get('type') === 'url' ? 'Engellenen adres: ' : 'Engellenen kelime: ');
  const span = document.createElement('span');
  span.className = 'term';
  span.textContent = term;
  p.append(span);
  p.hidden = false;
}

browser.storage.local.get({ schoolName: '' }).then(({ schoolName }) => {
  if (!schoolName) return;
  const p = document.getElementById('school');
  p.textContent = schoolName;
  p.hidden = false;
  document.title = 'Engellendi – ' + schoolName;
});

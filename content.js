const root = document.documentElement;
// Fail closed: page stays invisible until it has been checked. (opacity, not visibility: innerText skips hidden text.)
if (root) root.style.opacity = '0';

browser.storage.local.get(DEFAULTS).then(cfg => {
  const check = () => {
    const text = document.title + '\n' + (document.body ? document.body.innerText : '');
    const hit = findBlocked(location.href, text, cfg);
    if (!hit) return false;
    // Only put the term in the URL when admins chose to show it, so it stays out of history otherwise.
    const query = cfg.showTerm ? '?' + new URLSearchParams(hit) : '';
    location.replace(browser.runtime.getURL('blocked.html') + query);
    return true;
  };

  const start = () => {
    if (check()) return;
    if (root) root.style.opacity = '';
    // Re-check content loaded later (infinite scroll, search-as-you-type), at most every 500 ms.
    let timer = null;
    new MutationObserver(() => {
      if (!timer) timer = setTimeout(() => { timer = null; check(); }, 500);
    }).observe(document.body || root, { childList: true, subtree: true, characterData: true });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
});

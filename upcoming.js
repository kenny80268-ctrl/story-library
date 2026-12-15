// This preference stays in this browser. It never changes progress or the passport.
(() => {
  'use strict';
  const panel = document.getElementById('upcoming');
  const id = panel?.dataset.preview;
  if (!id) return;
  const wish = document.getElementById('nextWish');
  const status = document.getElementById('nextStatus');
  const when = panel.querySelector('time');
  const prefix = 'story-shelf-wish-v1:';
  const key = prefix + id;

  function selected(book) {
    try { return localStorage.getItem(prefix + book) === '1'; }
    catch { return false; }
  }
  function showWish() {
    const saved = selected(id);
    wish.setAttribute('aria-pressed', String(saved));
    wish.querySelector('span').textContent = saved ? '已加入想看' : '我想看！';
    status.textContent = saved ? '再按一次可取消' : '';
  }
  wish.addEventListener('click', () => {
    try {
      if (selected(id)) localStorage.removeItem(key);
      else localStorage.setItem(key, '1');
      showWish();
    } catch {
      status.textContent = '這台裝置暫時無法儲存';
    }
  });

  function refresh() {
    let listed = false;
    for (const card of document.querySelectorAll('#books [data-book]')) {
      const book = card.dataset.book;
      if (book === id) listed = true;
      const badge = card.querySelector('.wish-mark');
      if (!selected(book)) {
        badge?.remove();
      } else if (!badge) {
        const mark = document.createElement('span');
        mark.className = 'wish-mark';
        mark.textContent = '♥ 想看';
        card.querySelector('.genre')?.append(mark);
      }
    }
    panel.hidden = listed;
    if (listed) return;
    const release = new Date(when.dateTime + 'T00:00:00+08:00');
    const day = new Intl.DateTimeFormat('zh-TW', {
      timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric'
    }).format(release);
    const label = day + '（' + '日一二三四五六'[new Date(when.dateTime).getUTCDay()] + '）';
    // An old offline copy must not promise an already past release date.
    const past = Date.now() >= release.getTime() + 86400000;
    when.textContent = past ? label + '預告・連線查看更新' : '預計 ' + label + '上架';
    showWish();
  }
  const cover = document.getElementById('nextCover');
  function checkCover() {
    if (cover.complete && !cover.naturalWidth) panel.classList.add('no-cover');
  }
  cover.addEventListener('error', checkCover);
  checkCover();
  window.addEventListener('shelf-ready', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', e => {
    if (e.key === null || e.key.startsWith(prefix)) refresh();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  refresh();
})();

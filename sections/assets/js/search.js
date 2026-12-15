/* 全站本地搜索：输入即匹配 search-index.js，无需后端、不花钱。 */
(() => {
  'use strict';
  const input = document.getElementById('siteSearch');
  const panel = document.getElementById('searchResults');
  if (!input || !panel || !window.SITE_SEARCH) return;

  const data = window.SITE_SEARCH;
  let timer = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => (
      {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]
    ));
  }

  function render(q) {
    q = q.trim().toLowerCase();
    if (!q) { panel.hidden = true; panel.innerHTML = ''; return; }

    const terms = q.split(/\s+/).filter(Boolean);
    const hits = data.filter(item => {
      const hay = (item.t + ' ' + item.k + ' ' + item.d).toLowerCase();
      return terms.every(term => hay.includes(term));
    });

    if (!hits.length) {
      panel.innerHTML = '<div class="ns-empty">未找到相关内容，试试更短的关键词。</div>';
    } else {
      panel.innerHTML = hits.slice(0, 12).map(item =>
        '<a href="' + esc(item.u) + '">' + esc(item.t) +
        '<span class="ns-meta">' + esc(item.d) + '</span></a>'
      ).join('');
    }
    panel.hidden = false;
  }

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => render(input.value), 120);
  });
  input.addEventListener('focus', () => { if (input.value.trim()) render(input.value); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape') { panel.hidden = true; input.blur(); } });

  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-search')) panel.hidden = true;
  });

  /* Ctrl + K / command + K 聚焦搜索框 */
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
})();

/* 当前栏目导航高亮：按当前文件名给对应导航链接加属性（样式由 site.css 提供） */
(() => {
  'use strict';
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const nav = document.querySelector('nav[aria-label="页面栏目"]');
  if (!nav) return;
  [...nav.querySelectorAll('a')].forEach(a => {
    const target = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (target === page) a.setAttribute('aria-current', 'page');
  });
})();

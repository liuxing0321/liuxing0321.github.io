/* 全站本地搜索：输入即匹配 search-index.js，无需后端、不花钱。
   注意：导航（含搜索框）由 site.js 异步注入，这里必须等元素出现后再初始化。 */
(() => {
  'use strict';

  /* 等异步注入的节点就绪：先看一次，没有就用 MutationObserver 盯着，最多等 4 秒 */
  function whenReady(pick, fn) {
    const first = pick();
    if (first) { fn(first); return; }
    let done = false;
    const run = () => {
      if (done) return;
      const el = pick();
      if (!el) return;
      done = true;
      observer.disconnect();
      clearTimeout(timer);
      fn(el);
    };
    const observer = new MutationObserver(run);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    const timer = setTimeout(() => { observer.disconnect(); done = true; }, 4000);
    document.addEventListener('DOMContentLoaded', run, { once: true });
  }

  whenReady(
    () => {
      const input = document.getElementById('siteSearch');
      const panel = document.getElementById('searchResults');
      return (input && panel && window.SITE_SEARCH) ? { input, panel } : null;
    },
    ({ input, panel }) => {
      const data = window.SITE_SEARCH;
      let timer = null;

      function esc(s) {
        return String(s).replace(/[&<>"']/g, c => (
          {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]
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
    }
  );

  /* 当前栏目导航高亮：按当前文件名给对应导航链接加属性（样式由 site.css 提供） */
  whenReady(
    () => document.querySelector('nav[aria-label="页面栏目"]'),
    nav => {
      const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      [...nav.querySelectorAll('a')].forEach(a => {
        const target = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (target === page) a.setAttribute('aria-current', 'page');
      });
    }
  );
})();

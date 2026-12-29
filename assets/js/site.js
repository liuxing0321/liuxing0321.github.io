/* 内容请编辑 sections/ 下的独立文件。 */
(() => {
  'use strict';
  const slots = [...document.querySelectorAll('[data-include]')];
  function followHash() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  async function load(slot) {
    slot.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(new URL(slot.dataset.include, document.baseURI), { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      slot.innerHTML = await response.text();
      slot.removeAttribute('aria-busy');
      return true;
    } catch (error) {
      slot.removeAttribute('aria-busy');
      const box = document.createElement('div');
      box.className = 'load-error'; box.setAttribute('role', 'alert');
      const message = document.createElement('p');
      message.textContent = location.protocol === 'file:'
        ? '请通过 GitHub Pages 或本地 HTTP 服务打开本版本；直接双击 HTML 时浏览器可能禁止读取独立栏目文件。'
        : `栏目加载失败：${slot.dataset.include}。请检查该文件是否已上传，或稍后重试。`;
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = '重试';
      retry.addEventListener('click', async () => { if (await load(slot)) followHash(); });
      box.append(message, retry); slot.replaceChildren(box);
      console.warn('Section load failed:', slot.dataset.include, error);
      return false;
    }
  }
  Promise.all(slots.map(load)).then(followHash).then(fitSidebar);

  /* 人物栏含底部长段附记后比常见笔记本视口高：放不下时取消吸顶，避免底部文字被裁 */
  function fitSidebar() {
    const slot = document.querySelector('[data-include="sections/profile.html"]');
    if (!slot) return;
    const wide = window.matchMedia('(min-width: 861px)').matches;
    const limit = window.innerHeight - 96 - 24;
    slot.classList.toggle('is-static', wide && slot.offsetHeight > limit);
  }
  let fitRaf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(fitRaf);
    fitRaf = requestAnimationFrame(fitSidebar);
  });
  window.addEventListener('hashchange', followHash);

  /* 论文档案：原地手风琴展开（栏目异步注入，用事件委托；可同时展开多篇） */
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('.pp-toggle');
    if (!btn) return;
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  });

  /* 标签页切换：教学课程（学期）与团队年级（栏目为异步注入，故用事件委托） */
  const TAB_SETS = [
    { root: '.tc-terms', tab: '.tc-sem', panel: '.tc-sem-panel' },
    { root: '.ad-terms', tab: '.ad-sem', panel: '.ad-sem-panel' }
  ];
  function findTabSet(el) {
    if (!(el instanceof Element)) return null;
    for (const set of TAB_SETS) {
      const root = el.closest(set.root);
      if (root) return { set, root };
    }
    return null;
  }
  function activateTab(tab, focus) {
    const found = findTabSet(tab);
    if (!found) return;
    const { set, root } = found;
    const i = tab.getAttribute('data-i');
    root.querySelectorAll(set.tab).forEach((b) => {
      const on = b === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    root.querySelectorAll(set.panel).forEach((p) => {
      p.classList.toggle('is-active', p.getAttribute('data-i') === i);
    });
  }
  document.addEventListener('click', (event) => {
    const found = findTabSet(event.target);
    if (!found) return;
    const tab = event.target.closest(found.set.tab);
    if (tab) activateTab(tab, false);
  });
  document.addEventListener('keydown', (event) => {
    const found = findTabSet(event.target);
    if (!found) return;
    const tab = event.target.closest(found.set.tab);
    if (!tab) return;
    const { set, root } = found;
    const tabs = [...root.querySelectorAll(set.tab)];
    const idx = tabs.indexOf(tab);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (idx + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (idx - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    activateTab(tabs[next], true);
  });
})();

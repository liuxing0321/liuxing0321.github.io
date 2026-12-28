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
  Promise.all(slots.map(load)).then(followHash);
  window.addEventListener('hashchange', followHash);

  /* 教学课程：学期标签页切换（栏目为异步注入，故用事件委托） */
  function activateTerm(tab, focus) {
    const root = tab.closest('.tc-terms');
    if (!root) return;
    const i = tab.getAttribute('data-i');
    root.querySelectorAll('.tc-sem').forEach((b) => {
      const on = b === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    root.querySelectorAll('.tc-sem-panel').forEach((p) => {
      p.classList.toggle('is-active', p.getAttribute('data-i') === i);
    });
  }
  document.addEventListener('click', (event) => {
    const tab = event.target.closest('.tc-sem');
    if (tab) activateTerm(tab, false);
  });
  document.addEventListener('keydown', (event) => {
    const tab = event.target.closest('.tc-sem');
    if (!tab) return;
    const tabs = [...tab.closest('.tc-sems').querySelectorAll('.tc-sem')];
    const idx = tabs.indexOf(tab);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (idx + 1) % tabs.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (idx - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    activateTerm(tabs[next], true);
  });
})();

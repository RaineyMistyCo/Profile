(World => {
  'use strict';
  World.createContent = (root, onClose) => {
    const sheet = root.querySelector('[data-profile-sheet]');
    const heading = sheet.querySelector('[data-sheet-title]');
    const body = sheet.querySelector('[data-sheet-body]');
    const library = root.querySelector('[data-profile-library]');
    const cache = new Map();
    let request = 0, returnFocus = null;
    const fallback = id => {
      const section = library.querySelector(`section[id="${id}"]`);
      const copy = section.cloneNode(true);
      const title = copy.querySelector('h2').textContent;
      copy.querySelector('h2').remove();
      return { id, title, html: copy.innerHTML };
    };
    async function load(id) {
      if (!cache.has(id)) cache.set(id, (async () => {
        if (location.protocol !== 'file:') {
          try {
            const response = await fetch(`content/${World.topics[id].file}.json?v=world-1`, { cache: 'no-store' });
            if (response.ok) return await response.json();
          } catch { /* Direct local files and offline browsing retain the published HTML content. */ }
        }
        return fallback(id);
      })());
      return cache.get(id);
    }
    function close(restoreFocus = true) {
      request++;
      sheet.hidden = true;
      onClose();
      if (restoreFocus && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    }
    sheet.querySelector('[data-sheet-close]').addEventListener('click', () => close());
    window.addEventListener('keydown', event => { if (event.key === 'Escape' && !sheet.hidden) close(); });
    return {
      close,
      async show(id, trigger) {
        if (!World.topics[id]) return;
        const token = ++request;
        returnFocus = trigger || document.activeElement;
        sheet.hidden = false;
        sheet.querySelector('[data-sheet-eyebrow]').textContent = 'PERSONAL ARCHIVE';
        heading.textContent = World.topics[id].label;
        body.textContent = '正在展开档案…';
        World.animatePanel?.(sheet);
        heading.focus({ preventScroll: true });
        const content = await load(id);
        if (token !== request) return;
        heading.textContent = content.title;
        const template = document.createElement('template');
        template.innerHTML = content.html;
        template.content.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        body.replaceChildren(template.content);
      }
    };
  };
})(window.ProfileWorld);

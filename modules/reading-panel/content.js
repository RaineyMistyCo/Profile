(World => {
  'use strict';
  // Both the atlas and the street read the same published archive.
  World.createArchive = (root, { localOnly = false } = {}) => {
    const library = root.querySelector('[data-profile-library]');
    const cache = new Map();
    const fallback = id => {
      const section = library.querySelector(`section[id="${id}"]`);
      const copy = section.cloneNode(true);
      const title = copy.querySelector('h2').textContent;
      copy.querySelector('h2').remove();
      return { id, title, html: copy.innerHTML };
    };
    async function load(id) {
      if (!cache.has(id)) cache.set(id, (async () => {
        if (!localOnly && location.protocol !== 'file:') {
          try {
            const response = await fetch(`content/${World.topics[id].file}.json?v=world-3`, { cache: 'no-store' });
            if (response.ok) return await response.json();
          } catch { /* Direct local files and offline browsing retain the published HTML content. */ }
        }
        return fallback(id);
      })());
      return cache.get(id);
    }
    // Only omit empty fields in the reading copy. Keep the editable snapshot intact.
    function prepareReadingCopy(fragment) {
      fragment.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      fragment.querySelectorAll('dd:empty').forEach(node => {
        if (node.previousElementSibling?.matches('dt')) node.previousElementSibling.remove();
        node.remove();
      });
      fragment.querySelectorAll('dl').forEach(list => {
        if (!list.children.length) list.remove();
      });
      fragment.querySelectorAll('table').forEach(table => {
        const rows = [...table.tBodies[0].rows];
        for (let i = table.rows[0].cells.length - 1; i >= 0; i--) {
          if (rows.every(row => !row.cells[i]?.hasChildNodes())) {
            for (const row of table.rows) row.cells[i]?.remove();
          }
        }
        if (!table.rows[0].cells.length) {
          const note = document.createElement('p');
          note.textContent = '成就记录待补充。';
          table.replaceWith(note);
        }
      });
    }

    return { load, prepareReadingCopy };
  };

  World.createContent = (root, onClose, { localOnly = false } = {}) => {
    const sheet = root.querySelector('[data-profile-sheet]');
    const heading = sheet.querySelector('[data-sheet-title]');
    const body = sheet.querySelector('[data-sheet-body]');
    const links = [...root.querySelectorAll('.topic-nav a')];
    const eyebrow = sheet.querySelector('[data-sheet-eyebrow]');
    const { load, prepareReadingCopy } = World.createArchive(root, { localOnly });
    let request = 0, returnFocus = null;
    function updateNavigation(id) {
      const index = links.findIndex(link => link.hash === '#' + id);
      const number = i => String(i).padStart(2, '0');
      eyebrow.textContent = `Personal archive  ·  ${number(index + 1)} / ${number(links.length)}`;
      for (const [selector, offset] of [['[data-previous]', -1], ['[data-next]', 1]]) {
        const target = links[(index + offset + links.length) % links.length];
        const link = sheet.querySelector(selector);
        link.href = target.hash;
        link.querySelector('span').textContent = target.querySelector('small').textContent;
      }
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
        if (!sheet.contains(trigger)) returnFocus = trigger || document.activeElement;
        updateNavigation(id);
        sheet.hidden = false;
        sheet.querySelector('.sheet-scroll').scrollTop = 0;
        heading.textContent = World.topics[id].label;
        body.textContent = '正在展开档案…';
        World.animatePanel?.(sheet);
        heading.focus({ preventScroll: true });
        const content = await load(id);
        if (token !== request) return;
        const [title, subtitle] = content.title.split(' · ');
        heading.textContent = title;
        if (subtitle) {
          const description = document.createElement('span');
          description.textContent = subtitle;
          heading.append(description);
        }
        const template = document.createElement('template');
        template.innerHTML = content.html;
        prepareReadingCopy(template.content);
        body.replaceChildren(template.content);
      }
    };
  };
})(window.ProfileWorld);

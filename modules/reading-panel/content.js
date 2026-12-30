(World => {
  'use strict';
  // The route map and the offline copy share one archive.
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

})(window.ProfileWorld);

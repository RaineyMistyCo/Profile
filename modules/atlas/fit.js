// The drawing surface is the measured area *below* the header.
// All dimensions and the sequence of layout densities live in canvas.js.
(World => {
  'use strict';
  const height = el => el.getBoundingClientRect().height;

  World.fitAtlas = atlas => {
    const find = selector => atlas.querySelector(selector);
    const heading = find('.atlas-heading');
    const spread = find('.atlas-spread');
    const entries = find('.atlas-entries');
    const reading = find('.atlas-reading');
    const links = find('.atlas-links');
    const pager = find('.atlas-pages');
    const [prev, next] = pager.querySelectorAll('button');
    const status = pager.querySelector('output');
    let current = 0;
    let starts = [];
    let groups = [];
    let parts = [];
    let original;

    function show(first, end) {
      for (const group of groups) {
        group.hidden = true;
      }
      parts.forEach(({ group, node }, i) => {
        node.hidden = i < first || i >= end;
        if (!node.hidden) group.hidden = false;
      });
    }

    function turn(index) {
      current = index;
      show(starts[index], starts[index + 1] ?? parts.length);
      status.value = (index + 1) + ' / ' + starts.length;
      prev.disabled = !index;
      next.disabled = index === starts.length - 1;
    }

    prev.onclick = () => turn(current - 1);
    next.onclick = () => turn(current + 1);

    function reset() {
      pager.hidden = true;
      if (parts.length) show(0, parts.length);
      if (original) reading.replaceChildren(...original);
      original = null;
      parts = [];
      groups = [];
      starts = [];
      current = 0;
      spread.style.removeProperty('min-height');
    }

    // When a table or definition list cannot fit, turn its rows into individual
    // records. Repeat labels so a reader on a later page still has context.
    function records() {
      original = [...reading.childNodes];
      const rows = [];
      for (const node of original) {
        if (!node.textContent.trim() || node.matches?.('button:disabled')) continue;
        const table = node.querySelector?.('table');
        if (table) {
          const headings = [...table.querySelectorAll('th')];
          if (table.caption) {
            const title = document.createElement('p');
            title.textContent = table.caption.textContent;
            rows.push(title);
          }
          for (const row of table.tBodies[0].rows) {
            for (const cell of row.cells) {
              if (!cell.textContent.trim()) continue;
              const p = document.createElement('p');
              const label = headings[cell.cellIndex]?.textContent;
              if (label) p.append(label + '　');
              p.append(...cell.cloneNode(true).childNodes);
              rows.push(p);
            }
          }
        } else if (node.matches?.('dl, ul, ol')) {
          for (const entry of node.querySelectorAll('dd, li')) {
            const p = document.createElement('p');
            if (entry.matches('dd')) p.append(entry.previousElementSibling.textContent + '　');
            p.append(...entry.cloneNode(true).childNodes);
            rows.push(p);
          }
        } else {
          const p = document.createElement('div');
          p.append(node.cloneNode(true));
          rows.push(p);
        }
      }
      reading.replaceChildren(...rows);
    }

    // Split a long block at a text boundary. Range preserves inline links.
    function split(node, limit) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      range.selectNodeContents(node);
      const bottom = spread.getBoundingClientRect().top + limit;
      let cut;
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        let lo = 0, hi = text.length;
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          range.setEnd(text, mid);
          if (range.getBoundingClientRect().bottom <= bottom) lo = mid;
          else hi = mid - 1;
        }
        if (lo < text.length) {
          if (lo && /[\uD800-\uDBFF]/.test(text.data[lo - 1])) lo--;
          cut = [text, lo];
          break;
        }
      }
      if (!cut) return;
      range.selectNodeContents(node);
      range.setStart(...cut);
      if (range.toString().length === node.textContent.length) return;
      const rest = node.cloneNode(false);
      rest.append(range.extractContents());
      node.after(rest);
      return rest;
    }

    function paginate(budget, page) {
      groups = [entries, reading, links].filter(group => !group.hidden);
      if (!reading.hidden) records();
      parts = groups.flatMap(group => [...group.children].map(node => ({ group, node })));
      if (!parts.length) return;
      pager.hidden = false;
      status.value = '1 / 1';
      let first = 0;
      starts = [0];
      for (let i = 0; i < parts.length; i++) {
        show(first, i + 1);
        if (height(spread) <= budget) continue;
        if (i > first) {
          first = i;
          starts.push(first);
          show(i, i + 1);
        }
        if (parts[i].group === reading && height(spread) > budget) {
          const gap = parseFloat(getComputedStyle(spread).rowGap);
          const rest = split(parts[i].node, budget - height(pager) - gap - 4);
          if (rest) parts.splice(i + 1, 0, { group: reading, node: rest });
        }
      }
      spread.style.minHeight = budget + 'px';
      turn(Math.min(page, starts.length - 1));
    }

    function layout(page = current) {
      if (atlas.hidden) return;
      reset();
      const w = atlas.clientWidth;
      const h = atlas.clientHeight;
      if (!w || !h) return;
      for (let level = 0; level < 3; level++) {
        const plan = World.geometry.atlas.compose(w, h, level);
        const { inset, stacked, gap, sheet, minDisc, diameter, frame, variables } = plan;
        atlas.toggleAttribute('data-inset', inset);
        atlas.toggleAttribute('data-stack', stacked);
        atlas.toggleAttribute('data-inline', plan.inline);
        atlas.toggleAttribute('data-grid', entries.childElementCount >= plan.gridAt);
        atlas.style.setProperty('--disc', Math.floor(diameter) + 'px');
        atlas.style.setProperty('--frame', frame);
        for (const [key, value] of Object.entries(variables)) {
          atlas.style.setProperty('--' + key, value + 'px');
        }
        const top = Math.max(height(heading), inset ? diameter * frame : 0);
        const remaining = sheet - Math.ceil(top) - gap * (stacked ? 2 : 1);
        const budget = Math.floor(remaining - (stacked ? minDisc * frame : 0));
        if (height(spread) > budget) {
          if (level < 2) continue;
          paginate(budget, page);
        }
        if (stacked) {
          const disc = Math.min(diameter, (remaining - height(spread)) / frame);
          atlas.style.setProperty('--disc', Math.floor(disc) + 'px');
        }
        break;
      }
    }

    // Observe a fixed-size parent. Child measurements never feed back into it.
    const observer = new ResizeObserver(() => layout());
    observer.observe(atlas);
    document.fonts.ready.then(() => layout());
    return { reset, layout, get page() { return current; } };
  };
})(window.ProfileWorld);

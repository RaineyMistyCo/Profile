(World => {
  'use strict';
  const pages = World.atlasPages;
  const geometry = World.geometry.atlas;
  const number = i => String(i + 1).padStart(2, '0');
  const label = page => page.title || World.topics[page.topic].label.split(' · ')[0];
  const text = (tag, value) => {
    const el = document.createElement(tag);
    el.textContent = value;
    return el;
  };
  function link(id, value) {
    const el = text('a', value);
    el.href = '#' + id;
    el.dataset.to = id;
    return el;
  }

  function dial(svg) {
    svg.append(World.node('circle', { cx: 500, cy: 500, r: 500 }));
    for (let i = 0; i < geometry.ticks; i++) {
      const cardinal = i % (geometry.ticks / 4) === 0;
      const diagonal = i % (geometry.ticks / 8) === 0;
      svg.append(World.node('line', {
        x1: 500, x2: 500, y1: cardinal ? 11 : -7, y2: diagonal ? -29 : -13,
        transform: 'rotate(' + (360 * i / geometry.ticks) + ' 500 500)',
        'stroke-width': cardinal ? 2 : 1.2
      }));
    }
  }

  function draw(windowEl, art) {
    if (windowEl.dataset.art === art) return;
    windowEl.dataset.art = art;
    const { src, alt, crop, targets } = geometry.illustrations[art];
    const picture = windowEl.querySelector('.atlas-picture');
    const image = new Image();
    image.alt = alt;
    image.onload = () => {
      if (crop) {
        const [x, y, width, height] = crop;
        image.style.width = image.naturalWidth / width * 100 + '%';
        image.style.height = image.naturalHeight / height * 100 + '%';
        image.style.left = -x / width * 100 + '%';
        image.style.top = -y / height * 100 + '%';
      }
      image.classList.add('loaded');
    };
    picture.replaceChildren(image);
    image.src = src;
    const map = windowEl.querySelector('.atlas-targets');
    map.replaceChildren();
    for (const [id, path] of Object.entries(targets)) {
      const anchor = World.node('a', {
        href: '#' + id, 'data-to': id, 'aria-label': label(pages[id])
      });
      anchor.append(World.node('path', { d: path }));
      map.append(anchor);
    }
  }

  World.mountAtlas = root => {
    const atlas = root.querySelector('[data-atlas]');
    const heading = atlas.querySelector('h1');
    const subtitle = atlas.querySelector('.atlas-subtitle');
    const back = atlas.querySelector('.atlas-back');
    const entries = atlas.querySelector('.atlas-entries');
    const links = atlas.querySelector('.atlas-links');
    const reading = atlas.querySelector('.atlas-reading');
    const figure = atlas.querySelector('.atlas-window');
    const archive = World.createArchive(root);
    const originalTitle = root.title;
    let current, version = 0;

    for (const [name, value] of Object.entries(geometry.page)) {
      root.body.style.setProperty('--' + name, value);
    }
    dial(figure.querySelector('.atlas-dial'));
    function highlight(id) {
      for (const el of atlas.querySelectorAll('[data-to]')) {
        el.classList.toggle('is-pointed', el.dataset.to === id);
      }
    }
    for (const type of ['pointerover', 'focusin']) {
      atlas.addEventListener(type, event => {
        if (event.pointerType !== 'touch') highlight(event.target.closest('[data-to]')?.dataset.to);
      });
    }
    atlas.addEventListener('pointerleave', () => highlight());
    atlas.addEventListener('focusout', () => highlight());

    async function render() {
      let hash = location.hash.slice(1);
      try { hash = decodeURIComponent(hash); } catch { hash = ''; }
      const section = root.getElementById(hash)?.closest('.profile-library section');
      const id = Object.hasOwn(pages, hash) ? hash : section?.id || 'home';
      const page = pages[id];
      const previous = current;
      current = id;
      const token = ++version;
      const home = id === 'home';
      const title = label(page);
      const art = page.art || pages[page.parent].art || 'world';
      atlas.dataset.page = id;
      root.title = home ? originalTitle : title + ' — Rainey Misty';
      back.hidden = home;
      if (!home) {
        back.href = '#' + page.parent;
        back.textContent = '←　返回' + ({home:'全景', academy:'学院', pittsburgh:'匹兹堡大学', workshop:'工作室'})[page.parent];
      }
      if (home) heading.replaceChildren('Rainey ', text('em', 'Misty'));
      else heading.textContent = title;
      heading.append(text('span', '.'));
      subtitle.textContent = page.subtitle || World.topics[page.topic].label.split(' · ')[1];
      if (page.translation) subtitle.append(text('small', page.translation));
      entries.replaceChildren();
      entries.hidden = !page.entries;
      for (const [i, [target, name, description]] of (page.entries || []).entries()) {
        const row = link(target, '');
        const caption = text('span', name);
        caption.append(text('small', description));
        if (page.art) row.append(text('b', number(i)));
        row.append(caption);
        entries.append(row);
      }
      links.hidden = !page.links;
      links.replaceChildren(...(page.links || []).map(([target, name]) => link(target, name)));
      reading.hidden = !page.topic && !page.note;
      reading.textContent = page.note || '';
      highlight();
      draw(figure, art);
      if (previous) {
        const origin = pages[previous].parent === id && atlas.querySelector('.atlas-copy [data-to="' + previous + '"]');
        (origin || heading).focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
      if (!page.topic) return;
      const content = await archive.load(page.topic);
      if (version !== token) return;
      const template = document.createElement('template');
      template.innerHTML = content.html;
      const article = template.content.getElementById(hash);
      archive.prepareReadingCopy(template.content);
      reading.replaceChildren(template.content);
      if (article) article.scrollIntoView({ block: 'nearest' });
    }

    root.querySelector('.world-section').hidden = true;
    root.querySelector('[data-profile-library]').hidden = true;
    root.body.classList.add('is-atlas');
    atlas.hidden = false;
    window.addEventListener('hashchange', render);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !back.hidden) back.click();
    });
    render();
  };
})(window.ProfileWorld);

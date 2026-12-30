(World => {
  'use strict';
  const pages = World.atlasPages;
  const geometry = World.geometry.atlas;
  const number = i => String(i + 1).padStart(2, '0');
  const label = page => page.name;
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
    const overview = link('home', '星球全景');
    const route = text('nav', '');
    route.className = 'atlas-route';
    route.setAttribute('aria-label', '行径');
    back.replaceWith(route);
    route.append(back, overview);
    const onward = link('home', '');
    onward.className = 'tour-onward';
    route.append(onward);
    const intro = text('nav', '');
    intro.className = 'atlas-intro';
    intro.setAttribute('aria-label', '个人资料');
    const identity = text('div', '');
    const actions = text('div', '');
    identity.append(link('biography', 'Tingxu Chen'), link('pittsburgh', '匹兹堡大学 · 计算机科学'));
    actions.append(link('opportunities', '求职与合作'), link('documents', '简历'), link('social-links', '联系我'));
    intro.append(identity, actions);
    subtitle.after(intro);

    for (const [name, value] of Object.entries(geometry.page)) {
      root.body.style.setProperty('--' + name, value);
    }
    dial(figure.querySelector('.atlas-dial'));
    const fit = World.fitAtlas(atlas);
    const map = World.mountMap(atlas, visit, tour => {
      history.replaceState({ ...history.state, atlas: current, tour, page: fit.page, focus: 'map' }, '');
      render();
    });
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

    function item(entry) {
      const [id, name] = Array.isArray(entry) ? entry : [entry];
      const a = link(id, name || pages[id].name);
      a.dataset.to = id;
      return a;
    }

    // A future illustration can be enabled one scene at a time with page.art.
    function picture(page) {
      const targets = figure.querySelector('.atlas-targets');
      const holder = figure.querySelector('.atlas-picture');
      targets.replaceChildren();
      targets.style.display = page.art ? '' : 'none';
      holder.classList.toggle('letterpress', !page.art);
      delete figure.dataset.art;
      if (page.art) return draw(figure, page.art);
      const title = text('strong', page.object);
      const places = text('div', '');
      // If there is no directory, the plate offers three ways out of the scene.
      const nearby = !page.entries.length;
      const stops = nearby ? [...World.routes.exits[current].keys()].slice(0, 3) : page.entries;
      for (const id of stops) {
        const a = item(id);
        if (!nearby && page !== pages.home && page.entries.length <= 6 && !pages[id].article) {
          a.textContent = pages[id].object;
          a.setAttribute('aria-label', a.textContent + ' · ' + pages[id].name);
        }
        places.append(a);
      }
      holder.replaceChildren(title);
      if (stops.length && stops.length <= 6) holder.append(places);
      else holder.append(text('small', page.name));
    }

    function row(id, i) {
      const target = pages[id];
      const a = item(id);
      const caption = text('span', id === 'workshop' ? 'Workshop' : target.title);
      if (current === 'documents') caption.textContent = target.name;
      else caption.append(text('small', target.article ? target.object : target.name));
      a.replaceChildren(text('b', number(i)), caption);
      return a;
    }

    function address() {
      let id = location.hash.slice(1);
      try { id = decodeURIComponent(id); } catch { return 'workshop'; }
      return Object.hasOwn(pages, id) ? id : 'workshop';
    }

    async function render() {
      const id = address();
      const page = pages[id];
      const state = history.state?.atlas === id ? history.state : { atlas: id };
      const from = state.from;
      const exit = from || page.parent;
      const token = ++version;
      fit.reset();
      current = id;
      map.arrive(id, state.tour);
      atlas.dataset.page = id;
      root.title = id === 'workshop' ? originalTitle : page.title + ' — Rainey Misty';
      back.hidden = !exit || (!from && exit === 'home');
      if (exit) {
        back.href = '#' + exit;
        back.textContent = (from ? '← 返回' : '去') + pages[exit].name;
      }
      const trip = World.routes.tours[state.tour];
      const index = trip?.stops.indexOf(id) ?? -1;
      onward.hidden = index < 0;
      if (index >= 0) {
        const next = trip.stops[(index + 1) % trip.stops.length];
        onward.href = '#' + next;
        onward.dataset.to = next;
        onward.textContent = '下一站 → ' + pages[next].name;
        onward.title = trip.name + ' · ' + trip.cues[index];
      } else {
        onward.removeAttribute('data-to');
      }
      overview.hidden = id === 'home' || from === 'home' || !onward.hidden;
      intro.hidden = id !== 'workshop';
      heading.replaceChildren(page.title);
      if (page.title === 'Rainey Misty') heading.replaceChildren('Rainey ', text('em', 'Misty'));
      heading.append(text('span', '.'));
      subtitle.textContent = page.subtitle || page.name;
      entries.replaceChildren(...page.entries.map(row));
      entries.hidden = !page.entries.length;
      // Keep the directory and authored link labels. Every remaining directed
      // exit gets a real scene link, including doors back to the last location.
      const shown = new Set(page.entries);
      if (!overview.hidden) shown.add('home');
      if (!onward.hidden) shown.add(onward.dataset.to);
      const shortcuts = [];
      for (const entry of [...page.links, ...World.routes.exits[id].keys()]) {
        const dest = Array.isArray(entry) ? entry[0] : entry;
        if (shown.has(dest)) continue;
        shown.add(dest);
        shortcuts.push(entry);
      }
      links.replaceChildren(...shortcuts.map(item));
      links.hidden = !shortcuts.length;
      picture(page);
      highlight();
      reading.replaceChildren();
      reading.hidden = true;
      heading.focus({ preventScroll: true });

      if (page.topic) {
        fit.layout();
        const result = await archive.load(page.topic);
        if (token !== version) return;
        fit.reset();
        const template = root.createElement('template');
        template.innerHTML = result.html;
        if (page.article) {
          const article = template.content.getElementById(page.article);
          article?.querySelector('h3')?.remove();
          template.content.replaceChildren(...(article ? [...article.childNodes] : []));
        }
        archive.prepareReadingCopy(template.content);
        reading.append(template.content);
      }
      if (!reading.textContent.trim() && !page.entries.length && !page.art) {
        reading.textContent = page.name + ' · 内容待补充';
      }
      reading.hidden = !reading.textContent.trim();
      fit.layout(state.page ?? 0);
      if (state.focus != null) {
        const trigger = state.focus === 'map' ? map.open : atlas.querySelectorAll('a')[state.focus];
        trigger?.focus({ preventScroll: true });
      }
    }

    // Store the incoming door on each visit, including repeated visits to the same place.
    history.scrollRestoration = 'manual';
    function goBack() {
      if (back.hidden) {
        if (!overview.hidden) overview.click();
        return;
      }
      if (history.state?.atlas === current && history.state.from) {
        history.back();
      } else {
        history.replaceState({ atlas: pages[current].parent }, '', back.href);
        render();
      }
    }
    function visit(dest, trigger, tour = null) {
      const state = history.state?.atlas === current ? history.state : { atlas: current };
      const focus = trigger === map.open ? 'map' : [...atlas.querySelectorAll('a')].indexOf(trigger);
      history.replaceState({ ...state, focus, page: fit.page }, '');
      history.pushState({ atlas: dest, from: current, tour }, '', '#' + dest);
      render();
    }
    atlas.addEventListener('click', event => {
      const a = event.target.closest('a[href^="#"]');
      if (!a || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      const dest = a.getAttribute('href').slice(1);
      if (!Object.hasOwn(pages, dest)) return;
      event.preventDefault();
      if (a === back) return goBack();
      visit(dest, a, dest === onward.dataset.to ? history.state.tour : null);
    });

    root.querySelector('.world-section').hidden = true;
    root.querySelector('[data-profile-library]').hidden = true;
    root.body.classList.add('is-atlas');
    atlas.hidden = false;
    window.addEventListener('popstate', render);
    window.addEventListener('hashchange', () => {
      if (current !== address()) render();
    });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.repeat && !event.defaultPrevented && !map.close()) goBack();
    });
    render();
  };
})(window.ProfileWorld);

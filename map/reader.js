// Map stations use the same one-screen typesetting as the rest of Profile.
// Leave the live eye mounted so the return trip preserves its position and discoveries.
(World => {
  'use strict';
  const atlas = document.querySelector('[data-atlas]');
  const page = atlas.querySelector('.atlas');
  const eye = atlas.querySelector('.observation');
  const library = document.querySelector('[data-profile-library]');
  const title = page.querySelector('h1');
  const entries = page.querySelector('.atlas-entries');
  const reading = page.querySelector('.atlas-reading');
  const links = page.querySelector('.atlas-links');
  const back = atlas.querySelector('.station-back');
  const onward = atlas.querySelector('.tour-onward');
  const overview = atlas.querySelector('.to-eye');
  const places = World.atlasPages;
  const archive = World.createArchive(document);
  const fit = World.fitAtlas(page);
  const originTitle = document.title;
  let version = 0;
  let current = 'home';
  const map = World.mountMap(atlas, visit, tour => {
    history.replaceState({...history.state, tour}, '');
    updateTour(tour);
    map.arrive(current, tour);
  });
  World.exploring = () => current === 'home' && !atlas.inert;
  library.hidden = true;
  document.body.classList.add('active');
  history.scrollRestoration = 'manual';

  function updateTour(tour) {
    const trip = World.routes.tours[tour];
    const index = trip?.stops.indexOf(current) ?? -1;
    onward.hidden = index < 0;
    if (index >= 0) {
      const next = trip.stops[(index + 1) % trip.stops.length];
      onward.href = '#' + next;
      onward.textContent = '下一站 → ' + places[next].name;
      onward.title = trip.cues[index];
    }
  }
  function visit(id, trigger, tour = null) {
    history.replaceState({...history.state, atlas:current, page:fit.page,
      focus:trigger === map.open ? 'map' : trigger?.dataset.to}, '');
    history.pushState({atlas:id, from:current, tour}, '', '#' + id);
    render();
  }
  function anchor(id, text = places[id].name) {
    const link = document.createElement('a');
    link.href = '#' + id;
    link.dataset.to = id;
    link.textContent = text;
    return link;
  }
  async function render() {
    const token = ++version;
    const hash = location.hash.slice(1);
    current = Object.hasOwn(places,hash) ? hash : 'home';
    const record = places[current];
    const state = history.state?.atlas === current ? history.state : {};
    const home = current === 'home';
    map.arrive(current, state.tour);
    atlas.dataset.page = current;
    atlas.querySelector('.atlas-route').hidden = home;
    page.hidden = home;
    eye.inert = !home;
    back.hidden = home;
    back.href = '#' + (state.from || record.parent || 'home');
    overview.hidden = home || back.hash === '#home';
    document.title = home ? originTitle : record.name + ' · Rainey Misty';
    updateTour(state.tour);
    fit.reset();
    if (home) {
      if (hash === 'map') map.show();
      else if (token > 1) eye.querySelector('main').focus({preventScroll:true});
      return;
    }
    title.textContent = record.name;
    page.querySelector('.atlas-subtitle').textContent = record.subtitle || record.title;
    entries.replaceChildren(...record.entries.map(id=>anchor(id)));
    entries.hidden = !entries.childElementCount;
    const names = new Map(record.links.filter(Array.isArray));
    const nearby = [...World.routes.exits[current].keys()]
      .filter(id=>!record.entries.includes(id) && id !== 'home');
    links.replaceChildren(...nearby.map(id=>anchor(id,names.get(id))));
    links.hidden = !links.childElementCount;
    reading.replaceChildren();
    reading.hidden = true;
    title.focus({preventScroll:true});
    if (record.topic) {
      const result = await archive.load(record.topic);
      if (token !== version) return;
      const template = document.createElement('template');
      template.innerHTML = result.html;
      if (record.article) {
        const article = template.content.getElementById(record.article);
        article?.querySelector('h3')?.remove();
        template.content.replaceChildren(...(article ? [...article.childNodes] : []));
      }
      archive.prepareReadingCopy(template.content);
      reading.append(template.content);
      reading.hidden = !reading.textContent.trim();
    }
    fit.layout(state.page ?? 0);
    if (state.focus === 'map') map.open.focus({preventScroll:true});
    else if (state.focus) [...page.querySelectorAll('[data-to]')]
      .find(a=>a.dataset.to===state.focus)?.focus({preventScroll:true});
  }
  function previous() {
    if (history.state?.atlas === current && history.state.from) history.back();
    else visit(back.hash.slice(1),back);
  }
  atlas.addEventListener('click', e=>{
    const a=e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const id=a.hash.slice(1);
    if (!Object.hasOwn(places,id)) return;
    e.preventDefault();
    if (a===back) previous();
    else visit(id,a,a===onward ? history.state.tour : null);
  });
  window.addEventListener('keydown', e=>{
    if(e.key!=='Escape'||e.repeat)return;
    if(map.close())e.stopImmediatePropagation();
    else if(current!=='home'){e.stopImmediatePropagation();previous();}
  });
  window.addEventListener('popstate',render);
  window.addEventListener('hashchange',()=>{
    if (current!==location.hash.slice(1))render();
  });
  render();
})(window.ProfileWorld);

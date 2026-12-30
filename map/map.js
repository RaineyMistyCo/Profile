// Open the map in the current frame. Picking a station is one real visit,
// even if the previewed walk would have taken several stops.
(World => {
  'use strict';
  const { districts, ids, exits, tours, path } = World.routes;
  const chart = World.geometry.atlas.chart;
  const name = id => World.atlasPages[id].name;
  const districtOf = id => districts.findIndex(d => d.stations.includes(id));
  const colors = ['#52683d', '#a33e19', '#8b6225', '#226655', '#854d6b', '#255a7b'];
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) {
    const element = document.createElement(tag);
    element.className = cls;
    if (text) element.textContent = text;
    return element;
  }
  function svg(tag, attrs) {
    const element = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    return element;
  }

  World.mountMap = (atlas, visit, setTour) => {
    const open = el('button', 'map-open', '行径地图');
    open.type = 'button';
    open.setAttribute('aria-expanded', 'false');
    open.setAttribute('aria-controls', 'route-map');
    atlas.querySelector('.atlas-route').append(open);
    const map = el('section', 'route-map');
    map.id = 'route-map';
    map.setAttribute('aria-label', '行径地图');
    map.hidden = true;
    atlas.after(map);
    map.innerHTML = `
      <header class="map-bar">
        <h2>行径地图</h2>
        <select aria-label="选择路线" class="map-mode">
          <option value="near">从这里出发</option>
          <option value="incoming">通往这里</option>
          <option value="all">全部连线</option>
        </select>
        <select class="map-jump" aria-label="直达任意地点"><option value="">直达地点</option></select>
        <button type="button" class="map-close">合上 ×</button>
      </header>
      <nav class="map-tabs" aria-label="切换地图区域"></nav>
      <div class="map-field">
        <svg class="map-tracks" aria-hidden="true"></svg>
        <nav class="map-stations" aria-label="点选地点直接前往"></nav>
      </div>
      <footer class="map-key">
        <div class="map-preview" aria-live="polite"></div>
        <button type="button" class="map-next"></button>
      </footer>`;
    const get = selector => map.querySelector(selector);
    const mode = get('.map-mode');
    const jump = get('.map-jump');
    const close = get('.map-close');
    const next = get('.map-next');
    const tabs = get('.map-tabs');
    const field = get('.map-field');
    const preview = get('.map-preview');
    const tracks = get('.map-tracks');
    const buttons = new Map();
    let current, zone, focus, following, nextId;
    const selectedTour = () => tours[mode.value];

    function hide(restore) {
      map.hidden = true;
      atlas.inert = false;
      open.setAttribute('aria-expanded', 'false');
      if (restore) {
        if (location.hash === '#map') history.replaceState(history.state, '', '#home');
        const target = current === 'home' ? atlas.querySelector('main') : open;
        target.focus({ preventScroll: true });
      }
    }
    function travel(id, guided = false) {
      if (!id) return;
      hide(id === current);
      if (id !== current) visit(id, open, guided ? mode.value : null);
      else if (guided) setTour(mode.value);
    }
    function station(id, row, i) {
      const button = el('a', 'station');
      button.href = '#' + id;
      button.dataset.stop = id;
      const number = el('span', 'stop-dot');
      number.setAttribute('aria-hidden', 'true');
      button.append(number, el('span', 'stop-name', name(id)));
      if (row >= 0) button.style.setProperty('--zone', colors[row]);
      if (!i) button.classList.add('landmark');
      button.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        travel(id, !!selectedTour()?.stops.includes(id));
      });
      buttons.set(id, button);
      get('.map-stations').append(button);
    }
    station('home', -1, 0);
    jump.add(new Option(name('home'), 'home'));
    for (const [index, district] of districts.entries()) {
      const group = el('optgroup', '');
      group.label = district.name;
      const tab = el('button', '', district.name);
      tab.onclick = () => { zone = index; mode.value = 'all'; following = null; focus = null; draw(); };
      tabs.append(tab);
      district.stations.forEach((id, i) => {
        group.append(new Option(name(id), id));
        station(id, index, i);
      });
      jump.append(group);
    }
    for (const [i, trip] of tours.entries()) mode.add(new Option(trip.name, i));
    jump.onchange = () => travel(jump.value);
    mode.onchange = () => {
      focus = null;
      following = selectedTour() ? mode.value : null;
      zone = districtOf(current);
      draw();
    };
    close.onclick = () => {
      hide(true);
      const tour = selectedTour()?.stops.includes(current) ? mode.value : null;
      if (tour !== (history.state?.tour ?? null)) setTour(tour);
    };
    next.onclick = () => travel(nextId, !!selectedTour());
    function show() {
      map.hidden = false;
      atlas.inert = true;
      open.setAttribute('aria-expanded', 'true');
      jump.value = '';
      mode.value = following ?? 'near';
      zone = districtOf(current);
      focus = null;
      draw();
      close.focus({ preventScroll: true });
    }
    open.onclick = show;
    function inspect(id) {
      if (focus === id || selectedTour() || tabs.offsetHeight) return;
      focus = id;
      draw();
    }
    field.addEventListener('pointerover', event => {
      if (event.pointerType === 'mouse') inspect(event.target.closest('[data-stop]')?.dataset.stop);
    });
    field.addEventListener('pointerleave', () => inspect(null));
    field.addEventListener('focusin', event => inspect(event.target.closest('[data-stop]')?.dataset.stop));
    field.addEventListener('focusout', () => inspect(null));

    // Equal vertical steps leave room for every label, even at the poles.
    function dial(w, h) {
      const r = chart.radius(w, h);
      const points = { home: [w/2, h/2] };
      const stops = districts.flatMap(d => d.stations);
      const side = Math.ceil(stops.length / 2);
      stageRing(w, h, r, side, stops);
      stops.forEach((id, i) => {
        const left = i >= side;
        const row = left ? stops.length - i - 1 : i;
        const dy = r * ((2*row + 1) / side - 1);
        const dx = Math.sqrt(r*r - dy*dy);
        points[id] = [w/2 + (left ? -dx : dx), h/2 + dy];
        buttons.get(id).classList.toggle('west', left);
      });
      return points;
    }

    const bezel = svg('svg', {class:'map-bezel', 'aria-hidden':'true'});
    tracks.before(bezel);
    let lastSize;
    function stageRing(w, h, r, side, stops) {
      const key = [w,h].join('x');
      if (key === lastSize) return;
      lastSize = key;
      const ring = svg('g', {transform:'translate('+w/2+' '+h/2+')'});
      for (let i = 0; i < chart.ticks; i++) {
        ring.append(svg('line', {x1:0,y1:r-6,x2:0,y2:r-(i%5?9:14),
          stroke:'#9f9a85','stroke-width':.85,transform:'rotate('+i*360/chart.ticks+')'}));
      }
      let i = 0;
      const angle = n => n <= side ? Math.acos(1 - 2*n/side) : Math.PI + Math.acos(1 - 2*(n-side)/(stops.length-side));
      const at = a => [r*Math.sin(a), -r*Math.cos(a)].join(' ');
      for (const [k,d] of districts.entries()) {
        const start = angle(i) + .016;
        i += d.stations.length;
        const end = angle(i) - .016;
        ring.append(svg('path',{d:'M'+at(start)+' A'+r+' '+r+' 0 0 1 '+at(end),
          stroke:colors[k], 'stroke-width':2.5, fill:'none'}));
      }
      bezel.replaceChildren(ring);
    }

    function draw() {
      if (map.hidden) return;
      const compact = tabs.offsetHeight > 0;
      if (compact) focus = null;
      const trip = selectedTour();
      const index = trip?.stops.indexOf(current);
      const inward = mode.value === 'incoming';
      let route = trip?.stops || [];
      if (!trip && focus && focus !== current) route = inward ? path(focus, current) : path(current, focus);
      mode.querySelector('[value="all"]').textContent = compact ? '区域连线' : '全部连线';
      [...tabs.children].forEach((tab, i) => tab.setAttribute('aria-pressed', mode.value === 'all' && i === Math.max(0, zone)));
      const outgoing = exits[current];
      const incoming = ids.filter(id => exits[id].has(current));
      const spoke = inward || mode.value === 'near';
      const visible = trip ? route : spoke ? [current, ...(inward ? incoming : outgoing.keys())]
        : districts[Math.max(0, zone)].stations;
      const stage = get('.map-stations');
      for (const [id, btn] of buttons) {
        btn.hidden = compact && !visible.includes(id);
        btn.classList.toggle('here', id === current);
        btn.classList.toggle('visiting', route.includes(id));
        btn.classList.toggle('outgoing', !route.length && !inward && outgoing.has(id));
        btn.classList.toggle('incoming', !route.length && incoming.includes(id));
        if (id === current) btn.setAttribute('aria-current', 'location');
        else btn.removeAttribute('aria-current');
        btn.firstChild.textContent = trip && route.includes(id) ? route.indexOf(id) + 1 : '';
      }

      if (trip) {
        nextId = route[(index + 1) % route.length];
        const cue = index < 0 ? '从' + name(nextId) + '开始' : trip.cues[index];
        preview.textContent = name(current) + '　·　' + cue;
        next.textContent = (index < 0 ? '起点' : '下一站') + ' → ' + name(nextId);
      } else if (route.length) {
        preview.textContent = route.map(name).join(' → ');
      } else {
        preview.replaceChildren(el('strong', '', name(current)), el('span', 'key-out', '去路 ' + outgoing.size),
          el('span', 'key-in', '来路 ' + incoming.length));
      }
      next.hidden = !trip;
      const w = stage.clientWidth, h = stage.clientHeight;
      const points = compact ? chart.smallSheet(w, h, visible, spoke, !!trip) : dial(w,h);
      for (const [id, [x, y]] of Object.entries(points)) {
        const btn = buttons.get(id);
        btn.style.left = x + 'px';
        btn.style.top = y + 'px';
      }
      drawRoads(points, route, !!trip, compact, w, h);
    }

    function drawRoads(points, route, loop, compact, w, h) {
      const defs = svg('defs', {});
      const layers = {};
      for (const kind of ['faint', 'web', 'in', 'out', 'trip']) {
        const marker = svg('marker', {id:'point-' + kind, markerWidth:8, markerHeight:8,
          refX:7, refY:4, orient:'auto-start-reverse', markerUnits:'userSpaceOnUse'});
        marker.append(svg('path', {d:'M0 0 L8 4 L0 8 L2 4Z', class:kind}));
        defs.append(marker);
        layers[kind] = svg('g', {class:kind});
      }
      function trace(a, b, kind, both = false) {
        const [x,y] = points[a], [u,v] = points[b];
        const dx = u-x, dy = v-y;
        const sameRow = Math.abs(dy) < 40;
        const bend = (sameRow ? -1 : Math.sign(dy)) * Math.min(24, Math.hypot(dx, dy) * .12);
        const pull = a === 'home' || b === 'home' ? 0 : .14;
        const cx = compact ? (x+u)/2 + (sameRow ? 0 : bend)
          : (x+u)/2 + (w-x-u)*pull + dy*.13;
        const cy = compact ? (y+v)/2 + (sameRow ? bend : 0)
          : (y+v)/2 + (h-y-v)*pull - dx*.13;
        const trim = (id,x,y) => {
          const k = (compact ? 8 : id === 'home' ? 40 : kind === 'trip' ? 14 : 10) / Math.hypot(cx-x, cy-y);
          return (x+(cx-x)*k) + ' ' + (y+(cy-y)*k);
        };
        const arrow = 'url(#point-' + kind + ')';
        const edge = svg('path', {d:'M'+trim(a,x,y)+' Q'+cx+' '+cy+' '+trim(b,u,v)});
        if (kind !== 'faint') {
          edge.setAttribute('marker-end',arrow);
          if (both) edge.setAttribute('marker-start',arrow);
        }
        layers[kind].append(edge);
      }
      for (const a of ids) {
        for (const b of exits[a].keys()) {
          if (!points[a] || !points[b]) continue;
          if (route.length) {
            if (!compact && districtOf(a) === districtOf(b)) trace(a,b,'faint');
          } else if (mode.value === 'incoming') {
            if (b === current) trace(a,b,'in');
          } else if (a === current) {
            trace(a,b,'out',exits[b].has(a));
          } else if (b === current) {
            if (!exits[b].has(a)) trace(a,b,'in');
          } else if (mode.value === 'all') trace(a,b,'web');
          else if (!compact && districtOf(a) === districtOf(b)) trace(a,b,'faint');
        }
      }
      route.forEach((id,i) => {
        if (i || loop) trace(route[(i+route.length-1)%route.length],id,'trip');
      });
      tracks.replaceChildren(defs, ...Object.values(layers));
    }
    new ResizeObserver(draw).observe(field);
    return {
      open, show,
      close() {
        if (map.hidden) return false;
        hide(true);
        return true;
      },
      arrive(id, tour) {
        hide(false);
        current = id;
        following = tour ?? null;
      }
    };
  };
})(window.ProfileWorld);

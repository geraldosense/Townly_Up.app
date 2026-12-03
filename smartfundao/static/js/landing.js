/* Página de apresentação (só no computador) — a mesma animação do modelo «GoRide», com o Townly Up.
 *
 *  1. Abertura da app por cima de tudo; ao fim de 1,7 s fecha-se sobre o ecrã do telemóvel e desaparece.
 *  2. A cidade em papel desenha-se a partir do telemóvel (anel que se abre).
 *  3. O telemóvel é uma «lupa»: o ecrã mostra a rua que está por baixo, 1,45× maior e com as cores da app,
 *     com as equipas da Câmara a circular pelas ruas (a mesma frota que anda na cidade de papel).
 *  4. Na app: escolher o tipo de problema → manter premido para enviar → «A enviar» → a equipa mais próxima
 *     vem até ao marcador (visível também no papel, com o percurso) → «Em tratamento» → «Resolvida» → recomeça.
 *  5. Tocar na cidade de papel comunica um problema ali: aparece a marca e uma equipa vai resolvê-lo.
 *  Tudo para quando a página não está visível; com «reduzir movimento» nada se desloca.
 */
(function () {
  const root = document.getElementById('hero');
  if (!root || !root.classList.contains('tu-lp')) return;
  const desktop = matchMedia('(min-width: 992px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);

  // ------------------------------------------------------------------ Configuração (como no modelo)
  const CITY = {
    spacing: 46, spacingLarge: 58, angle: -12, avenueEvery: 4, centerY: 0.55,
    districts: [                                   // freguesias reais do concelho, escritas em grande no papel
      { name: 'Valverde', x: 0.55, y: 0.26 }, { name: 'Donas', x: 0.87, y: 0.2 },
      { name: 'Fundão', x: 0.66, y: 0.56 }, { name: 'Aldeia de Joanes', x: 0.9, y: 0.66 },
      { name: 'Alcaria', x: 0.5, y: 0.84 }, { name: 'Souto da Casa', x: 0.8, y: 0.93 },
    ],
    parks: [{ x: 0.6, y: 0.4 }, { x: 0.84, y: 0.82 }, { x: 0.44, y: 0.62 }, { x: 0.74, y: 0.12 }],
  };
  const LENS = { zoom: 1.45, pinY: 0.31 };
  const CARS = { count: 12, cruise: 0.9, dispatch: 2.4, minutesPerBlock: 0.45, nearby: 6 };
  const KINDS = [
    { id: 'obras', team: 'Obras municipais', label: 'Buraco' },
    { id: 'limpeza', team: 'Higiene urbana', label: 'Lixo' },
    { id: 'luz', team: 'Iluminação pública', label: 'Iluminação' },
  ];
  const SPLASH = { hold: 1.7, shrink: 0.9, fade: 0.45 };
  const START = still ? 0 : SPLASH.hold + SPLASH.shrink * 0.6;      // quando entram o texto e a cidade
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  root.style.setProperty('--lp-start', START + 's');

  // ------------------------------------------------------------------ Veículos (vistos de cima, frente à direita)
  function vehicle(kind, length) {
    const ink = '#14161B';
    if (kind === 'limpeza') {
      return `<svg class="lp-veh" viewBox="0 0 56 24" width="${length * 1.15}" height="${length * 0.49}">
        <rect x="1" y="2" width="38" height="20" rx="3" fill="#1f8a4c" stroke="${ink}" stroke-opacity=".25"/>
        <path d="M8 4v16M15 4v16M22 4v16M29 4v16" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
        <rect x="40" y="3" width="15" height="18" rx="4" fill="#fff" stroke="${ink}" stroke-opacity=".2"/>
        <path d="M48 5.5h3c1.6 0 2.6 2.9 2.6 6.5s-1 6.5-2.6 6.5h-3c.6-2 .9-4.2.9-6.5s-.3-4.5-.9-6.5Z" fill="${ink}"/>
        <rect x="53" y="4" width="2" height="3" rx="1" fill="#ffd34d"/><rect x="53" y="17" width="2" height="3" rx="1" fill="#ffd34d"/></svg>`;
    }
    const body = kind === 'luz' ? '#2f6fd6' : '#ffffff';
    const stripe = kind === 'luz' ? '#ffffff' : '#ef7d22';
    return `<svg class="lp-veh" viewBox="0 0 46 24" width="${length}" height="${length * 0.52}">
      <rect x="1" y="2" width="44" height="20" rx="6" fill="${body}" stroke="${ink}" stroke-opacity=".22"/>
      <path d="M31 5h4.5c2.6 0 4.5 2.9 4.5 7s-1.9 7-4.5 7H31c.9-2.1 1.4-4.5 1.4-7S31.9 7.1 31 5Z" fill="${ink}"/>
      <rect x="6" y="9" width="22" height="6" rx="2" fill="${stripe}"/>
      ${kind === 'luz' ? '<path d="M7 7h20M7 17h20" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>' : '<rect x="18" y="4" width="5" height="3" rx="1" fill="#ffb020"/><rect x="18" y="17" width="5" height="3" rx="1" fill="#ffb020"/>'}
      <rect x="43" y="4.5" width="2" height="3.5" rx="1" fill="#ffd34d"/><rect x="43" y="16" width="2" height="3.5" rx="1" fill="#ffd34d"/></svg>`;
  }
  document.querySelectorAll('[data-vehicle]').forEach(el => { el.innerHTML = vehicle(el.dataset.vehicle, +el.dataset.length || 30); });

  // ------------------------------------------------------------------ Lojas ainda não publicadas
  document.addEventListener('click', e => {
    const soon = e.target.closest('[data-lp-soon]');
    if (!soon) return;
    e.preventDefault();
    if (window.Townly && Townly.toast) Townly.toast(`Brevemente na ${soon.dataset.lpSoon}. A app Townly Up está a chegar às lojas.`);
  });

  // ------------------------------------------------------------------ Abertura (splash)
  const splash = $('lp-splash');
  function runSplash() {
    if (!splash) return;
    if (still || !desktop.matches || !splash.animate) { splash.remove(); return; }
    document.documentElement.classList.add('lp-splashing');
    setTimeout(async () => {
      const screen = $('lp-screen').getBoundingClientRect();
      const W = innerWidth, H = innerHeight;
      try {
        if (screen.width && screen.bottom < H + 20) {
          const inset = [screen.top, W - screen.right, H - screen.bottom, screen.left].map(v => Math.round(v) + 'px').join(' ');
          $('lp-splash-in').animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.42)', opacity: 0 }],
            { duration: SPLASH.shrink * 700, easing: EASE, fill: 'forwards' });
          await splash.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' },
                                { clipPath: `inset(${inset} round ${Math.round(screen.width * 0.13)}px)` }],
            { duration: SPLASH.shrink * 1000, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).finished;
        }
        await splash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SPLASH.fade * 1000, easing: 'ease-out', fill: 'forwards' }).finished;
      } catch (err) { /* sem animações: segue */ }
      splash.remove();
      document.documentElement.classList.remove('lp-splashing');
    }, SPLASH.hold * 1000);
  }

  // ------------------------------------------------------------------ Texto: AO VIVO, frase que roda
  function countUp(el, to, ms) {
    if (still) { el.textContent = to; return; }
    const t0 = performance.now(), from = 0;
    const tick = now => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  function roll(el, text) {                     // a palavra antiga sobe e sai, a nova entra por baixo
    const old = el.firstElementChild;
    if (old && old.textContent === text) return;
    const next = document.createElement('span');
    next.textContent = text;
    if (still || !old) { el.replaceChildren(next); return; }
    next.className = 'is-in'; el.append(next);
    old.className = 'is-out'; setTimeout(() => old.remove(), 460);
  }
  const count = $('lp-count'), place = $('lp-place');
  const places = place ? JSON.parse(place.dataset.places || '[]') : [];
  setTimeout(() => count && countUp(count, places[0] ? places[0].n : +count.textContent, 900), START * 1000);
  if (places.length > 1 && !still) {
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      k = (k + 1) % places.length;
      roll(place, places[k].txt); countUp(count, places[k].n, 900);
    }, 3200);
  }
  const phrase = $('lp-phrase');
  function showPhrase(text) {                   // palavra a palavra, a sair de um desfoque suave
    const words = text.split(' ').map((w, i) => {
      const s = document.createElement('span');
      s.className = 'lp-word is-in'; s.style.setProperty('--i', i); s.textContent = w;
      return s;
    });
    const old = [...phrase.children];
    old.forEach((w, i) => { w.className = 'lp-word is-out'; w.style.setProperty('--i', i); });
    setTimeout(() => phrase.replaceChildren(...words), old.length ? 420 + old.length * 50 : 0);
  }
  if (phrase && !still) {
    const list = phrase.dataset.phrases.split('|');
    let i = 0;
    setTimeout(function next() {
      if (!document.hidden) { i = (i + 1) % list.length; showPhrase(list[i]); }
      setTimeout(next, 2800);
    }, (START + 1.4 + 2.8) * 1000);
  }

  // ------------------------------------------------------------------ A cidade (grelha rodada)
  const stage = $('lp-stage');
  const tone = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
  const range = r => Array.from({ length: r * 2 + 1 }, (_, k) => k - r);
  const same = (a, b) => a.i === b.i && a.j === b.j;
  const STEPS = [{ i: 1, j: 0 }, { i: -1, j: 0 }, { i: 0, j: 1 }, { i: 0, j: -1 }];
  function walk(a, b) {
    const out = [], c = { ...a };
    while (c.i !== b.i) { c.i += Math.sign(b.i - c.i); out.push({ ...c }); }
    while (c.j !== b.j) { c.j += Math.sign(b.j - c.j); out.push({ ...c }); }
    return out;
  }

  function createCity(width, height, spacing) {
    const a = CITY.angle * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const center = { x: width / 2, y: height * CITY.centerY };
    const reach = Math.ceil(Math.hypot(width, height) / spacing / 2) + 2;
    const toWorld = (i, j) => ({ x: center.x + i * spacing * cos - j * spacing * sin, y: center.y + i * spacing * sin + j * spacing * cos });
    const nearestNode = (x, y) => {
      const dx = x - center.x, dy = y - center.y;
      return { i: Math.round((dx * cos + dy * sin) / spacing), j: Math.round((-dx * sin + dy * cos) / spacing) };
    };
    const inside = (n, m = spacing) => { const p = toWorld(n.i, n.j); return p.x > -m && p.x < width + m && p.y > -m && p.y < height + m; };
    const districtAt = (x, y) => CITY.districts.reduce((best, d) =>
      Math.hypot(d.x * width - x, d.y * height - y) < Math.hypot(best.x * width - x, best.y * height - y) ? d : best).name;
    return { width, height, spacing, center, reach, toWorld, nearestNode, inside, districtAt };
  }

  // O mesmo desenho duas vezes: o papel (página) e o mapa da app (dentro do telemóvel)
  function planSVG(city, app, river, parks) {
    const { width: W, height: H, spacing: s, center: c, reach } = city;
    const far = reach * s, lines = range(reach), gap = s * (app ? 0.1 : 0.09);
    const rot = `translate(${c.x} ${c.y}) rotate(${CITY.angle})`;
    const rad = CITY.angle * Math.PI / 180;
    let out = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">`;
    if (!app) out += '<defs><pattern id="lp-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r=".9" class="lp-ink-fill" fill-opacity=".16"/></pattern></defs>';
    if (app) out += `<rect width="${W}" height="${H}" fill="var(--lp-mapBlock)"/>`;
    out += `<g transform="${rot}">`;
    if (!app) {
      lines.forEach(i => lines.forEach(j => {
        const shade = tone(i, j);
        const cx = c.x + (i + 0.5) * s * Math.cos(rad) - (j + 0.5) * s * Math.sin(rad);
        const cy = c.y + (i + 0.5) * s * Math.sin(rad) + (j + 0.5) * s * Math.cos(rad);
        if (shade > 0.28 && cx > -s && cx < W + s && cy > -s && cy < H + s) {
          out += `<rect x="${i * s + gap}" y="${j * s + gap}" width="${s - gap * 2}" height="${s - gap * 2}" rx="2" fill="var(--lp-paperBlock)" fill-opacity="${(0.35 + shade * 0.65).toFixed(2)}"/>`;
        }
      }));
    }
    parks.forEach(p => {
      out += `<rect x="${p.i * s + gap}" y="${p.j * s + gap}" width="${s * 2 - gap * 2}" height="${s - gap * 2}" rx="${app ? s * 0.12 : 3}" fill="var(${app ? '--lp-mapPark' : '--lp-paperPark'})"/>`;
      if (!app) out += `<rect x="${p.i * s + gap}" y="${p.j * s + gap}" width="${s * 2 - gap * 2}" height="${s - gap * 2}" rx="3" fill="url(#lp-dots)"/>`;
    });
    out += `</g><path d="${river}" stroke-width="${s * 0.8}" stroke-linecap="round" stroke="var(${app ? '--lp-mapWater' : '--lp-paperWater'})"/>`;
    out += `<g transform="${rot}">`;
    lines.forEach(k => {
      const avenue = k % CITY.avenueEvery === 0;
      const w = app ? (avenue ? s * 0.32 : s * 0.2) : (avenue ? s * 0.2 : 1);
      const paint = app ? 'var(--lp-mapRoad)' : avenue ? 'var(--lp-paperRoad)' : 'var(--lp-ink)';
      const op = app || avenue ? 1 : 0.07;
      out += `<line x1="${k * s}" x2="${k * s}" y1="${-far}" y2="${far}" stroke-width="${w}" stroke="${paint}" stroke-opacity="${op}"/>`;
      out += `<line x1="${-far}" x2="${far}" y1="${k * s}" y2="${k * s}" stroke-width="${w}" stroke="${paint}" stroke-opacity="${op}"/>`;
    });
    out += '</g>';
    if (app) CITY.districts.forEach(d => {
      out += `<text x="${d.x * W}" y="${d.y * H}" text-anchor="middle" fill="var(--lp-ink)" fill-opacity=".5" font-size="${s * 0.2}" font-weight="600" letter-spacing=".04em">${d.name.toUpperCase()}</text>`;
    });
    return out + '</svg>';
  }

  // ------------------------------------------------------------------ A frota (equipas da Câmara)
  function createFleet(city) {
    const cars = [];
    const randomNode = () => {
      for (let k = 0; k < 80; k++) {
        const n = { i: Math.floor(Math.random() * city.reach * 2) - city.reach, j: Math.floor(Math.random() * city.reach * 2) - city.reach };
        if (city.inside(n, -city.spacing)) return n;
      }
      return { i: 0, j: 0 };
    };
    const roam = car => {
      const back = { i: car.from.i - car.to.i, j: car.from.j - car.to.j };
      const opts = STEPS.filter(st => !(st.i === back.i && st.j === back.j))
        .map(st => ({ i: car.to.i + st.i, j: car.to.j + st.j })).filter(n => city.inside(n, -city.spacing * 0.5));
      return opts.length ? opts[Math.floor(Math.random() * opts.length)] : { ...car.from };
    };
    for (let k = 0; k < CARS.count; k++) {
      const from = randomNode(), st = STEPS[Math.floor(Math.random() * 4)];
      cars.push({ kind: KINDS[k % KINDS.length].id, from, to: { i: from.i + st.i, j: from.j + st.j }, t: Math.random(), heading: 0, queue: [], job: null });
    }
    const position = car => {
      const a = city.toWorld(car.from.i, car.from.j), b = city.toWorld(car.to.i, car.to.j);
      return { x: a.x + (b.x - a.x) * car.t, y: a.y + (b.y - a.y) * car.t };
    };
    const distance = (car, n) => 1 - car.t + Math.abs(n.i - car.to.i) + Math.abs(n.j - car.to.j);
    const nearest = (n, kind) => {
      let best = { index: -1, blocks: Infinity };
      cars.forEach((car, index) => {
        if (car.job || (kind && car.kind !== kind)) return;
        const b = distance(car, n);
        if (b < best.blocks) best = { index, blocks: b };
      });
      return best;
    };
    const countNear = (n, b) => cars.filter(car => !car.job && distance(car, n) <= b).length;
    function dispatch(n, kind, onArrive) {
      let { index } = nearest(n, kind);
      if (index < 0) index = nearest(n).index;
      if (index < 0) return null;
      const car = cars[index];
      car.queue = walk(car.to, n);
      car.job = { target: n, left: distance(car, n), total: distance(car, n), arrived: false, onArrive };
      return car;
    }
    function finish(car) {                         // reduzir movimento: a equipa aparece logo no local
      car.from = { ...car.job.target }; car.to = { ...car.job.target }; car.t = 0; car.queue = [];
      car.job.left = 0;
      arrive(car);
    }
    function arrive(car) {
      if (car.job.arrived) return;
      car.job.arrived = true;
      const fn = car.job.onArrive; if (fn) setTimeout(fn, 0);
    }
    function release(car) { if (car) { car.job = null; car.queue = []; } }
    const route = car => (car && car.job && !car.job.arrived)
      ? [position(car), ...[car.to, ...car.queue].map(n => city.toWorld(n.i, n.j))] : [];
    function step(dt) {
      cars.forEach(car => {
        if (car.job && car.job.arrived) return;
        let move = (car.job ? CARS.dispatch : CARS.cruise) * dt;
        while (move > 0) {
          const rem = 1 - car.t;
          if (move < rem) { car.t += move; move = 0; }
          else {
            move -= rem; car.from = car.to; car.t = 0;
            const next = car.queue.shift();
            if (next) car.to = next;
            else if (car.job) { car.to = { ...car.from }; arrive(car); move = 0; }
            else car.to = roam(car);
          }
        }
        const a = city.toWorld(car.from.i, car.from.j), b = city.toWorld(car.to.i, car.to.j);
        if (!same(car.from, car.to)) {
          const target = Math.atan2(b.y - a.y, b.x - a.x);
          const turn = Math.atan2(Math.sin(target - car.heading), Math.cos(target - car.heading));
          car.heading += turn * Math.min(1, dt * 10);
        }
        if (car.job) car.job.left = car.job.arrived ? 0 : distance(car, car.job.target);
      });
    }
    return { cars, position, nearest, countNear, dispatch, finish, release, route, step };
  }

  // ------------------------------------------------------------------ Montagem
  let city = null, fleet = null, river = '', parks = [];
  const lensCars = [], pageCars = [];
  const box = { width: 0, height: 0, left: 0, top: 0 };
  const spot = $('lp-spot'), screen = $('lp-screen'), appmap = $('lp-appmap');
  const pageRoutes = $('lp-page-routes'), lensRoutes = $('lp-lens-routes'), pageLayer = $('lp-page-layer');
  const districtEls = {};
  const paths = new Map();                          // percurso de cada equipa, no papel e na lupa
  const jobs = [];                                   // problemas comunicados ao tocar no papel

  function offsetIn(el, ancestor) {                  // posição sem transformações (a queda do telemóvel não conta)
    let x = 0, y = 0;
    while (el && el !== ancestor) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x, y };
  }
  function measure() {
    if (!screen) return;
    const o = offsetIn(screen, stage);
    box.width = screen.offsetWidth; box.height = screen.offsetHeight; box.left = o.x; box.top = o.y;
  }

  function build() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const spacing = W >= 1800 ? CITY.spacingLarge : CITY.spacing;
    city = createCity(W, H, spacing);
    river = `M ${W * 0.36} ${H * 1.04} C ${W * 0.5} ${H * 0.74}, ${W * 0.6} ${H * 0.66}, ${W * 0.74} ${H * 0.5} S ${W * 0.93} ${H * 0.12}, ${W * 1.04} ${H * 0.02}`;
    parks = CITY.parks.map(p => city.nearestNode(p.x * W, p.y * H));
    $('lp-paper').innerHTML = planSVG(city, false, river, parks);
    appmap.innerHTML = planSVG(city, true, river, parks);
    const dist = $('lp-districts');
    dist.replaceChildren(...CITY.districts.map(d => {
      const s = document.createElement('span');
      s.className = 'lp-district'; s.textContent = d.name;
      s.style.left = d.x * 100 + '%'; s.style.top = d.y * 100 + '%';
      districtEls[d.name] = s;
      return s;
    }));
    [pageRoutes, lensRoutes].forEach(svg => { svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren(); });
    pageRoutes.setAttribute('width', W); pageRoutes.setAttribute('height', H);
    paths.clear();
    fleet = createFleet(city);
    const lensBox = $('lp-lens-cars');
    lensBox.replaceChildren(); pageCars.forEach(el => el.remove());
    lensCars.length = 0; pageCars.length = 0;
    fleet.cars.forEach(car => {
      const l = document.createElement('div'); l.className = 'lp-car'; l.innerHTML = vehicle(car.kind, 24); lensBox.append(l); lensCars.push(l);
      const p = document.createElement('div'); p.className = 'lp-car is-page'; p.innerHTML = vehicle(car.kind, 26); pageLayer.append(p); pageCars.push(p);
    });
    jobs.splice(0).forEach(j => j.el.remove());
    measure();
  }

  // ------------------------------------------------------------------ A app no telemóvel: os ecrãs verdadeiros, passo a passo
  const scr = $('lp-screen'), finger = $('lp-finger'), shotsBox = $('lp-shots');
  const shots = Object.fromEntries([...shotsBox.querySelectorAll('img')].map(i => [i.dataset.shot, i]));
  const TARGETS = JSON.parse(shotsBox.dataset.targets || '{}');
  const GUIDE = [
    ['Escolha o tipo', 'Toque na categoria e no subtipo do problema.'],
    ['Fotografe', 'A câmara da app regista o local exato da fotografia.'],
    ['Confirme e envie', 'Fotografia, descrição e local num só ecrã.'],
    ['Enviada à Câmara', 'Recebe logo um número de referência.'],
    ['Acompanhe', 'Um alerta a cada mudança de estado.'],
    ['Resolvida', 'Veja o resultado e avalie a resolução.'],
  ];
  const demo = { run: 0, car: null };
  let visible = true;

  // Espera que só conta enquanto a página está à vista; pára se a demonstração for reiniciada
  const wait = (ms, id) => new Promise((ok, stop) => {
    let left = ms, t = performance.now();
    const tick = () => {
      if (id !== demo.run) return stop(new Error('saltou'));
      const now = performance.now();
      if (!document.hidden && visible) left -= now - t;
      t = now;
      if (left <= 0) ok(); else setTimeout(tick, 40);
    };
    setTimeout(tick, 40);
  });
  async function until(test, max, id) {
    let spent = 0;
    while (!test() && spent < max) { await wait(120, id); spent += 120; }
  }
  function guide(i) {
    $('lp-guide-n').textContent = `${i + 1}/6`;
    $('lp-guide-t').textContent = GUIDE[i][0];
    $('lp-guide-d').textContent = GUIDE[i][1];
    $('lp-guide-dots').querySelectorAll('button').forEach((b, k) => b.classList.toggle('is-on', k === i));
    const g = $('lp-guide'); g.classList.remove('is-new'); void g.offsetWidth; g.classList.add('is-new');
  }
  function show(name, slide) {                       // troca de ecrã: desliza entre passos, funde dentro do mesmo passo
    Object.values(shots).forEach(img => {
      const on = img.dataset.shot === name;
      img.classList.toggle('is-slide', on && !!slide);
      img.classList.toggle('is-on', on);
    });
  }
  async function tap(name, id) {                     // um dedo vai até ao botão (posição real no ecrã) e toca
    const t = TARGETS[name];
    if (!t) return;
    const x = shotsBox.offsetLeft + t.x * shotsBox.offsetWidth, y = shotsBox.offsetTop + t.y * shotsBox.offsetHeight;
    if (!finger.classList.contains('is-show')) {
      finger.style.transition = 'none';
      finger.style.transform = `translate(${x + 40}px, ${y + 60}px)`;
      void finger.offsetWidth; finger.style.transition = '';
    }
    finger.style.transform = `translate(${x}px, ${y}px)`;
    finger.classList.add('is-show');
    await wait(620, id);
    finger.classList.add('is-tap');
    await wait(300, id);
    finger.classList.remove('is-tap');
  }
  const hideFinger = () => finger.classList.remove('is-show', 'is-tap');
  function push(msg) {
    $('lp-push-msg').textContent = msg;
    $('lp-push').classList.add('is-on');
  }
  const pinNode = () => city && city.nearestNode(box.left + box.width / 2, box.top + box.height * LENS.pinY);

  function resetDemo() {
    if (fleet && demo.car) fleet.release(demo.car);
    demo.car = null;
    hideFinger();
    $('lp-push').classList.remove('is-on');
  }

  const STEPS_DEMO = [
    async id => {                                    // 1 · tipo de problema
      guide(0); show('s1', true);
      await wait(1100, id); await tap('s1', id);
      show('s2'); await wait(900, id); await tap('s2', id);
    },
    async id => {                                    // 2 · fotografia (câmara da app, com GPS)
      guide(1); show('s3', true); await wait(700, id);
      await tap('s3', id);
      hideFinger(); show('s4'); await wait(1300, id);
      await tap('s4', id);
      $('lp-flash').classList.remove('is-run'); void $('lp-flash').offsetWidth; $('lp-flash').classList.add('is-run');
      show('s5'); await wait(800, id);
      await tap('s5', id);
    },
    async id => {                                    // 3 · confirmar e enviar
      guide(2); show('s6', true); hideFinger();
      await wait(1600, id); await tap('s6', id);
    },
    async id => {                                    // 4 · enviada: número de referência
      guide(3); show('s7', true); hideFinger();
      await wait(2000, id); await tap('s7', id);
    },
    async id => {                                    // 5 · acompanhar: a equipa da Câmara desloca-se mesmo, pela cidade
      guide(4); show('s8', true); hideFinger();
      let arrived = false;
      const node = pinNode();
      if (fleet && node) {
        demo.car = fleet.dispatch(node, 'obras', () => { arrived = true; });
        if (demo.car && still) fleet.finish(demo.car);
      }
      await wait(1200, id);
      push('A sua ocorrência passou a «Em análise».');
      await wait(1600, id);
      $('lp-push').classList.remove('is-on');
      await until(() => arrived || !demo.car, 4500, id);
      show('s9'); push('A sua ocorrência passou a «Em tratamento».');
      await wait(2000, id);
      $('lp-push').classList.remove('is-on');
      show('s10'); await wait(1800, id);
    },
    async id => {                                    // 6 · resolvida: resultado e avaliação
      guide(5); show('s11', true);
      push('A sua ocorrência passou a «Resolvida».');
      await wait(1900, id);
      $('lp-push').classList.remove('is-on');
      show('s12'); await wait(900, id);
      await tap('s12', id);
      show('s13'); await wait(1600, id);
      resetDemo();
    },
  ];
  async function play(from) {
    const id = ++demo.run;
    resetDemo();
    try { for (let i = from; ; i = (i + 1) % STEPS_DEMO.length) { await STEPS_DEMO[i](id); } } catch (e) { /* reiniciada */ }
  }
  $('lp-guide-dots').querySelectorAll('button').forEach(b => b.addEventListener('click', () => play(+b.dataset.go)));

  // ------------------------------------------------------------------ Tocar no papel: comunicar ali
  const cursor = $('lp-cursor'), copy = $('lp-copy');
  const onPhone = t => t instanceof Element && !!t.closest('.lp-phone-spot');
  const onCopy = (x, y) => {
    const r = copy.getBoundingClientRect(), m = 32;
    return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  };
  let kindTurn = 0;
  stage.addEventListener('click', e => {
    if (!city || onPhone(e.target) || onCopy(e.clientX, e.clientY) || jobs.length >= 3) return;
    const r = stage.getBoundingClientRect();
    const node = city.nearestNode(e.clientX - r.left, e.clientY - r.top);
    if (jobs.some(j => same(j.node, node))) return;
    const kind = KINDS[kindTurn++ % KINDS.length];
    const p = city.toWorld(node.i, node.j);
    const el = document.createElement('div');
    el.className = 'lp-report';
    el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    const name = city.districtAt(p.x, p.y);
    el.innerHTML = `<span class="lp-report-flag"><span class="lp-report-ico"></span><b></b><small></small></span><span class="lp-report-stem"></span><span class="lp-report-dot"></span>`;
    el.querySelector('b').textContent = `${kind.label} · ${name}`;
    el.querySelector('small').textContent = 'Comunicado';
    pageLayer.append(el);
    const job = { node, el, car: null };
    jobs.push(job);
    setTimeout(() => {
      job.car = fleet && fleet.dispatch(node, kind.id, () => {
        el.classList.add('is-done');
        el.querySelector('small').textContent = 'Resolvido';
        setTimeout(() => {
          el.classList.add('is-gone');
          setTimeout(() => { el.remove(); fleet.release(job.car); jobs.splice(jobs.indexOf(job), 1); }, 400);
        }, 2200);
      });
      if (job.car) { el.querySelector('small').textContent = 'Equipa a caminho'; if (still) fleet.finish(job.car); }
    }, 500);
  });
  stage.addEventListener('pointermove', e => {
    if (!city) return;
    const free = e.pointerType === 'mouse' && !onPhone(e.target) && !onCopy(e.clientX, e.clientY) && jobs.length < 3;
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    cursor.style.opacity = free ? '1' : '0';
    stage.style.cursor = free ? 'crosshair' : '';
    if (free) cursor.lastChild.textContent = `Comunicar em ${city.districtAt(x, y)}`;
  });
  stage.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });

  // ------------------------------------------------------------------ Um ciclo para tudo o que se move
  const pathFrom = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  function routePath(svg, key, cls) {
    let p = paths.get(svg.id + key);
    if (!p) {
      p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('class', cls); svg.append(p); paths.set(svg.id + key, p);
    }
    return p;
  }
  let lastDistrict = '';
  let frame = 0, last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (fleet && box.width) {
      if (!still) fleet.step(dt);
      const pinPt = { x: box.width / 2, y: box.height * LENS.pinY };
      const focus = { x: box.left + pinPt.x, y: box.top + pinPt.y };
      const toScreen = p => ({ x: (p.x - focus.x) * LENS.zoom + pinPt.x, y: (p.y - focus.y) * LENS.zoom + pinPt.y });
      appmap.style.transform = `translate(${pinPt.x - focus.x * LENS.zoom}px, ${pinPt.y - focus.y * LENS.zoom}px) scale(${LENS.zoom})`;
      fleet.cars.forEach((car, i) => {
        const pos = fleet.position(car), seen = toScreen(pos);
        lensCars[i].style.transform = `translate(${seen.x}px, ${seen.y}px) rotate(${car.heading}rad)`;
        const pc = pageCars[i];
        pc.classList.toggle('is-on', !!car.job);
        if (car.job) pc.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${car.heading}rad)`;
        const pts = fleet.route(car);
        routePath(pageRoutes, i, 'lp-route').setAttribute('d', pts.length > 1 ? pathFrom(pts) : '');
        routePath(lensRoutes, i, 'lp-route is-lens').setAttribute('d', pts.length > 1 ? pathFrom(pts.map(toScreen)) : '');
      });
      // A freguesia por baixo do marcador
      const district = city.districtAt(focus.x, focus.y);
      if (district !== lastDistrict) {
        Object.entries(districtEls).forEach(([n, el]) => el.classList.toggle('is-on', n === district));
        lastDistrict = district;
      }
    }
    frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  }
  function sync() {
    const go = visible && !document.hidden;
    if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
  }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }).observe(stage);
  document.addEventListener('visibilitychange', sync);

  // Novo tamanho do painel: nova cidade (as equipas voltam às ruas)
  let size = { w: 0, h: 0 };
  new ResizeObserver(([en]) => {
    if (!desktop.matches) return;
    const { width, height } = en.contentRect;
    if (width === size.w && Math.abs(height - size.h) < 140 && city) { measure(); return; }
    size = { w: width, h: height };
    build();
  }).observe(stage);
  new ResizeObserver(measure).observe(spot);
  if (document.fonts) document.fonts.ready.then(measure);

  if (desktop.matches) {
    runSplash(); build(); sync();
    setTimeout(() => play(0), (still ? 0 : SPLASH.hold + SPLASH.shrink + SPLASH.fade) * 1000);
  }
  else if (splash) splash.remove();
})();

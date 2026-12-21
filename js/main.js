/* Constructora Decaedro · interacciones */
(() => {
  const WA = '522295026279';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Paquetes: barra de m² ---------- */
  const range = document.getElementById('m2');
  const out = document.getElementById('m2-out');
  const packs = [...document.querySelectorAll('.pack')];

  packs.forEach((pack) => {
    const link = pack.querySelector('.pack-go');
    const name = pack.querySelector('.pack-name').textContent;
    const area = pack.querySelector('.pack-area').textContent;
    const price = pack.querySelector('.pack-price').textContent;
    link.href = waLink(`Hola, me interesa el ${name} (${area}, ${price}). ¿Me dan más información?`);
    link.target = '_blank';
    link.rel = 'noopener';
  });

  function syncRange() {
    if (!range) return;
    const v = Number(range.value);
    out.value = v;
    out.textContent = v;
    const pct = ((v - range.min) / (range.max - range.min)) * 100;
    range.style.setProperty('--fill', pct + '%');
    const match = packs.find((p) => v <= Number(p.dataset.max)) || packs[packs.length - 1];
    packs.forEach((p) => {
      const on = p === match;
      p.classList.toggle('is-match', on);
      if (on) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
    });
    range.setAttribute('aria-valuetext', `${v} metros cuadrados, ${match.querySelector('.pack-name').textContent}`);
  }
  if (range) {
    range.addEventListener('input', syncRange);
    syncRange();
  }

  /* ---------- Obras: filtros ---------- */
  const chips = [...document.querySelectorAll('.chip')];
  const items = [...document.querySelectorAll('.gallery li')];
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    items.forEach((li) => {
      const show = f === 'todo' || li.dataset.kind === f;
      const was = !li.hidden;
      li.hidden = !show;
      if (show && !was && !reduce) {
        li.classList.remove('is-entering');
        void li.offsetWidth;
        li.classList.add('is-entering');
      }
    });
  }));

  /* ---------- Obras: visor ---------- */
  const viewer = document.getElementById('viewer');
  const vImg = document.getElementById('viewer-img');
  const vCap = document.getElementById('viewer-cap');
  const vClose = document.getElementById('viewer-close');
  let opener = null;
  document.querySelectorAll('.shot').forEach((btn) => btn.addEventListener('click', () => {
    const img = btn.querySelector('img');
    opener = btn;
    vImg.src = img.currentSrc || img.src;
    vImg.alt = img.alt;
    vCap.textContent = btn.parentElement.querySelector('span')?.textContent || '';
    if (typeof viewer.showModal === 'function') viewer.showModal();
    vClose.focus();
  }));
  const closeViewer = () => { if (viewer.open) viewer.close(); };
  vClose.addEventListener('click', closeViewer);
  viewer.addEventListener('click', (e) => { if (e.target === viewer) closeViewer(); });
  viewer.addEventListener('close', () => { if (opener) opener.focus(); });

  /* ---------- Contacto: formulario a WhatsApp ---------- */
  const form = document.getElementById('brief');
  if (form) {
    const name = form.elements.nombre;
    const err = document.getElementById('e-nombre');
    const clearErr = () => { name.removeAttribute('aria-invalid'); name.removeAttribute('aria-describedby'); err.hidden = true; };
    name.addEventListener('input', () => { if (name.value.trim()) clearErr(); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!name.value.trim()) {
        name.setAttribute('aria-invalid', 'true');
        name.setAttribute('aria-describedby', 'e-nombre');
        err.hidden = false;
        name.focus();
        return;
      }
      clearErr();
      const m2 = form.elements.m2.value.trim();
      const sel = form.elements.paquete;
      const paquete = sel.value ? sel.options[sel.selectedIndex].text : '';
      const idea = form.elements.mensaje.value.trim();
      const lines = [`Hola, soy ${name.value.trim()}. Quiero cotizar un proyecto arquitectónico.`];
      if (m2) lines.push(`Metros cuadrados aproximados: ${m2} m²`);
      if (paquete) lines.push(`Paquete: ${paquete}`);
      if (idea) lines.push(`Mi idea: ${idea}`);
      const url = waLink(lines.join('\n'));
      const win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;
    });
  }

  /* ---------- Botón flotante: se oculta donde ya hay botones de WhatsApp ---------- */
  const fab = document.querySelector('.wa-float');
  const hero = document.querySelector('.hero');
  const contact = document.getElementById('contacto');
  const packsSec = document.getElementById('paquetes');
  if (fab && 'IntersectionObserver' in window) {
    const seen = new Map();
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((en) => seen.set(en.target, en.isIntersecting));
      fab.classList.toggle('is-hidden', [...seen.values()].some(Boolean));
    }, { threshold: 0.15 });
    io2.observe(hero);
    io2.observe(contact);
    io2.observe(packsSec);
  }

  /* ---------- Barra fija: fondo al bajar y sección en la que vas ---------- */
  const bar = document.querySelector('nav.top');
  const navLinks = [...document.querySelectorAll('nav.top a[href^="#"]:not([data-ts-home])')];
  const navTargets = navLinks.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  let ticking = false;
  function syncBar() {
    ticking = false;
    bar.classList.toggle('is-scrolled', window.scrollY > 8);
    const line = window.innerHeight * 0.35;
    let current = -1;
    navTargets.forEach((sec, i) => {
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) current = i;
    });
    navLinks.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  if (bar) {
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(syncBar); } }, { passive: true });
    window.addEventListener('resize', syncBar);
    syncBar();
  }

  /* ---------- Fotos que se descubren en facetas (una vez, al llegar a ellas) ---------- */
  const facetEls = [
    ...document.querySelectorAll('.delivery .pane'),
    ...document.querySelectorAll('.about-shape img'),
    ...document.querySelectorAll('.gallery li:nth-child(-n+4) .shot img'),
  ];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (facetEls.length && !calm && 'IntersectionObserver' in window) {
    const delays = { pane: [0, 120], shot: [0, 90, 150, 200] };
    let pi = 0, si = 0;
    facetEls.forEach((el) => {
      el.setAttribute('data-facet', '');
      const oneCol = window.matchMedia('(max-width: 600px)').matches;
      if (el.classList.contains('pane')) { if (!oneCol) el.style.setProperty('--d', delays.pane[pi] + 'ms'); pi++; }
      else if (el.closest('.gallery')) el.style.setProperty('--d', delays.shot[si++] + 'ms');
      el.addEventListener('animationend', (e) => {
        if (e.target !== el) return;
        el.removeAttribute('data-facet'); el.classList.remove('is-in'); el.style.removeProperty('--d');
      });
    });
    document.documentElement.classList.add('reveal-ready');
    const imgOf = (el) => (el.tagName === 'IMG' ? el : el.querySelector('img'));
    // Una foto tapada por completo no avisa cuando llegas a ella: vigilamos lo que la rodea
    const triggerOf = (el) => (el.classList.contains('pane') ? el.closest('.delivery') : el.parentElement);
    const groups = new Map();
    facetEls.forEach((el) => { const t = triggerOf(el); if (!groups.has(t)) groups.set(t, []); groups.get(t).push(el); });
    const reveal = (el) => {
      const img = imgOf(el);
      const go = () => el.classList.add('is-in');
      if (!img || img.complete) go();
      else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true }); }
    };
    // Pedimos cada foto un poco antes de llegar (tapada, el navegador no la descarga solo)
    const preload = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { groups.get(en.target).forEach((el) => { const img = imgOf(el); if (img) img.loading = 'eager'; }); preload.unobserve(en.target); } });
    }, { rootMargin: '800px 0px' });
    // Cada foto se descubre cuando su orilla de arriba entra al 85 % de la pantalla
    let pending = facetEls.slice(), queued = false;
    const check = () => {
      queued = false;
      const line = window.innerHeight * 0.85;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < line && r.bottom > 0) { reveal(el); return false; }
        return true;
      });
      if (!pending.length) window.removeEventListener('scroll', onScroll);
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    groups.forEach((_, t) => preload.observe(t));
    check();
  }
})();

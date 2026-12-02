// Gala de l'IUT 2027 · Nuit étoilée
'use strict';

// Début de la soirée, heure de Paris.
const GALA_DEBUT = new Date('2027-02-12T20:00:00+01:00');
const LIEU = { coords: [50.6416, 3.1049], nom: 'Salle des fêtes du Fort', detail: 'Métro 2 · arrêt Fort de Mons' };

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// Fond : « La Nuit étoilée » de Van Gogh se révèle au fil du défilement (--p de 0 à 1).
(function scrollPainting() {
  const root = document.documentElement;
  let pending = false;
  function update() {
    pending = false;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / (max * 0.6)));
    root.style.setProperty('--p', p.toFixed(3));
  }
  window.addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ---------------------------------------------------------------------------
// Ciel étoilé : étoiles qui scintillent, quelques étoiles filantes.
(function sky() {
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let shooting = null;
  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(380, Math.round((w * h) / 4800));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.3 + 0.2,
      gold: Math.random() < 0.18,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
    }));
  }

  let last = 0;
  function draw(t) {
    if (!reduceMotion && t - last < 33) { requestAnimationFrame(draw); return; } // ~30 images/s
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = reduceMotion ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(s.phase + (t / 1000) * s.speed));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.gold ? `rgba(241, 213, 144, ${a})` : `rgba(238, 240, 249, ${a * 0.85})`;
      ctx.fill();
    }
    if (!reduceMotion) {
      if (!shooting && Math.random() < 0.004) {
        shooting = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.35, vx: 7 + Math.random() * 4, vy: 2.5 + Math.random() * 2, life: 0 };
      }
      if (shooting) {
        const s = shooting;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
        grad.addColorStop(0, 'rgba(255, 246, 214, 0.95)');
        grad.addColorStop(1, 'rgba(255, 246, 214, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
        ctx.stroke();
        s.x += s.vx;
        s.y += s.vy;
        s.life++;
        if (s.life > 70 || s.x > w + 100 || s.y > h + 100) shooting = null;
      }
      requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (reduceMotion) draw(0);
  });
  requestAnimationFrame(draw);
})();

// ---------------------------------------------------------------------------
// Compte à rebours
(function countdown() {
  const el = document.getElementById('countdown');
  const units = {
    jours: el.querySelector('[data-unit="jours"]'),
    heures: el.querySelector('[data-unit="heures"]'),
    minutes: el.querySelector('[data-unit="minutes"]'),
    secondes: el.querySelector('[data-unit="secondes"]'),
  };
  function tick() {
    const diff = GALA_DEBUT.getTime() - Date.now();
    if (diff <= 0) {
      el.classList.add('done');
      el.textContent = Date.now() < GALA_DEBUT.getTime() + 7 * 3600 * 1000 ? 'C’est ce soir !' : 'Merci pour cette nuit étoilée ✦';
      return;
    }
    const s = Math.floor(diff / 1000);
    units.jours.textContent = String(Math.floor(s / 86400));
    units.heures.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
    units.minutes.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    units.secondes.textContent = String(s % 60).padStart(2, '0');
    setTimeout(tick, 1000);
  }
  tick();
})();

// ---------------------------------------------------------------------------
// Billetterie : voir « Billetterie AssoConnect » en bas du fichier.

// ---------------------------------------------------------------------------
// Navigation : fond au défilement, menu mobile
(function nav() {
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav-toggle');
  const links = document.getElementById('nav-links');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    links.classList.toggle('open', open);
  });
  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      toggle.setAttribute('aria-expanded', 'false');
      links.classList.remove('open');
    }
  });
})();

// ---------------------------------------------------------------------------
// Apparition des blocs au défilement
(function reveal() {
  const items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  items.forEach((el) => io.observe(el));
})();

// ---------------------------------------------------------------------------
// Carte (Leaflet, fond sombre)
function initCarte() {
  if (!window.L || initCarte.done) return;
  initCarte.done = true;
  const map = L.map('map', { center: LIEU.coords, zoom: 12, scrollWheelZoom: false });
  // Tuiles OpenStreetMap, assombries par un filtre CSS (.map-sombre).
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
    className: 'map-sombre',
  }).addTo(map);
  const data = window.GALA_CARTE;
  if (data) {
    L.polyline(data.ligne1, { color: '#f2c500', weight: 4, opacity: 0.85 }).addTo(map);
    L.polyline(data.ligne2, { color: '#e3423a', weight: 4, opacity: 0.85 }).addTo(map);
    const iutIcon = L.divIcon({ className: '', html: '<div class="iut-pin"></div>', iconSize: [12, 12], iconAnchor: [6, 6] });
    for (const site of data.iut) L.marker(site.coords, { icon: iutIcon, title: site.nom }).addTo(map).bindPopup(site.nom);
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = () => {
      const div = L.DomUtil.create('div', 'map-legend');
      div.innerHTML =
        '<div><i style="background:#f2c500"></i>Métro ligne 1</div>' +
        '<div><i style="background:#e3423a"></i>Métro ligne 2</div>' +
        '<div><i class="round" style="background:#d9b25f"></i>Lieu du Gala</div>' +
        '<div><i class="round" style="background:#eef0f9"></i>IUT de Lille</div>';
      return div;
    };
    legend.addTo(map);
  }
  const icon = L.divIcon({ className: '', html: '<div class="gala-pin"></div>', iconSize: [22, 22], iconAnchor: [11, 11] });
  L.marker(LIEU.coords, { icon, title: LIEU.nom }).addTo(map).bindPopup(`<strong>${LIEU.nom}</strong><br>${LIEU.detail}`).openPopup();
}
(function carteDifferee() {
  const el = document.getElementById('map');
  if (!el) return;
  const start = () => (window.L ? initCarte() : window.addEventListener('load', initCarte, { once: true }));
  if (!('IntersectionObserver' in window)) return start();
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
  }, { rootMargin: '400px' });
  io.observe(el);
})();

// ---------------------------------------------------------------------------
// Billetterie AssoConnect : formulaire de choix des billets, dans une fenêtre superposée.
// (Page « choice » plutôt que la page de présentation : pas de contacts, carte ni partage.)
(function billetterie() {
  const modal = document.getElementById('resa');
  const corps = document.getElementById('resa-corps');
  if (!modal) return;
  const SRC = 'https://gala-iut-lille.assoconnect.com/collect/choice/790024-f-gala-de-l-iut-2027?iframe=1';
  const ORIGINS = ['https://gala-iut-lille.assoconnect.com', 'https://pay.assoconnect.com'];
  let iframe = null;
  let dernierFocus = null;

  // Le formulaire est affiché réduit (--resa-k) ; sur la 1re étape on masque son titre et son bouton « Retour ».
  const ROGNAGE = 104;
  let cadre = null;
  let hauteur = 760;
  let rognage = ROGNAGE;
  const echelle = () => parseFloat(getComputedStyle(modal).getPropertyValue('--resa-k')) || 1;
  function ajuster() {
    if (!iframe) return;
    const k = echelle();
    iframe.style.width = (100 / k) + '%';
    iframe.style.height = hauteur + 'px';
    iframe.style.top = (-rognage * k) + 'px';
    cadre.style.height = Math.max(240, (hauteur - rognage) * k) + 'px';
  }
  function charger() {
    if (iframe) return;
    cadre = document.createElement('div');
    cadre.className = 'resa-cadre';
    iframe = document.createElement('iframe');
    iframe.src = SRC;
    iframe.title = "Billetterie du Gala de l'IUT 2027";
    iframe.setAttribute('allow', 'payment');
    let chargements = 0;
    iframe.addEventListener('load', () => {
      chargements += 1;
      const p = corps.querySelector('.resa-chargement');
      if (p) p.remove();
      // Étapes suivantes (coordonnées, paiement) : affichage complet
      if (chargements > 1) rognage = 0;
      ajuster();
      corps.scrollTop = 0;
    });
    cadre.appendChild(iframe);
    corps.appendChild(cadre);
    ajuster();
  }
  window.addEventListener('message', (event) => {
    if (iframe && ORIGINS.includes(event.origin) && event.data && event.data.action === 'iframe.height') {
      hauteur = Number(event.data.height) || hauteur;
      ajuster();
    }
  });
  window.addEventListener('resize', ajuster);

  function ouvrir(e) {
    if (e) e.preventDefault();
    dernierFocus = document.activeElement;
    charger();
    modal.hidden = false;
    document.body.classList.add('resa-ouverte');
    modal.querySelector('.resa-fermer').focus();
    if (location.hash !== '#reserver') history.replaceState(null, '', '#reserver');
  }
  function fermer() {
    modal.hidden = true;
    document.body.classList.remove('resa-ouverte');
    if (location.hash === '#reserver') history.replaceState(null, '', location.pathname + location.search);
    if (dernierFocus) dernierFocus.focus();
  }

  document.querySelectorAll('[data-billetterie]').forEach((el) => el.addEventListener('click', ouvrir));
  modal.querySelectorAll('[data-fermer]').forEach((el) => el.addEventListener('click', fermer));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) fermer(); });
  if (location.hash === '#reserver') ouvrir();
})();

// ---------------------------------------------------------------------------
// Offres limitées dans le temps (ex. paiement en 2 fois) : masquées après la date indiquée.
document.querySelectorAll('[data-jusqua]').forEach((el) => {
  const fin = Date.parse(el.dataset.jusqua);
  if (!Number.isNaN(fin) && Date.now() > fin) el.classList.add('expire');
});

// Vorlage Leistungsseite (src/lib/vorlage.ts): Einblenden beim Scrollen, Bild-Zoom wie auf der Social-Media-Seite,
// Kreise auf dem Handy als 2×2-Auswahl. Ohne JavaScript ist alles sichtbar; „Bewegung reduzieren“ schaltet Animationen ab.
(() => {
  const seite = document.querySelector('.tf-v');
  if (!seite) return;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Kreise: Handy = Auswahl mit Buttons -------------------------------------------------------
  const handy = matchMedia('(max-width: 767px)');
  seite.querySelectorAll('[data-tf-kreise]').forEach((liste) => {
    const eintraege = [...liste.querySelectorAll('.tf-v-kreise__eintrag')];
    let knoepfe = [];
    const waehle = (n) => eintraege.forEach((e, i) => {
      const an = i === n;
      e.querySelector('.tf-v-kreise__kreis').classList.toggle('tf-aktiv', an);
      e.querySelector('.tf-v-kreise__text').classList.toggle('tf-aktiv', an);
      knoepfe[i]?.setAttribute('aria-expanded', String(an));
    });
    const an = () => {
      liste.classList.add('tf-auswahl');
      knoepfe = eintraege.map((e, i) => {
        const h = e.querySelector('.tf-v-kreise__kreis');
        const t = e.querySelector('.tf-v-kreise__text');
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-controls', t.id);
        b.append(...h.childNodes);
        h.append(b);
        b.addEventListener('click', () => waehle(i));
        return b;
      });
      waehle(0);
    };
    const aus = () => {
      liste.classList.remove('tf-auswahl');
      knoepfe.forEach((b) => { const h = b.parentNode; h.append(...b.childNodes); b.remove(); });
      knoepfe = [];
      eintraege.forEach((e) => e.querySelectorAll('.tf-aktiv').forEach((x) => x.classList.remove('tf-aktiv')));
    };
    const pruefe = () => (handy.matches ? knoepfe.length || an() : knoepfe.length && aus());
    pruefe();
    handy.addEventListener('change', pruefe);
  });

  if (ruhig || !('IntersectionObserver' in window)) return;

  // --- Einblenden ----------------------------------------------------------------------------------
  seite.classList.add('tf-v-anim');
  const ziele = seite.querySelectorAll('[data-tf-einblenden], .tf-v-kreise__eintrag, .tf-v-preise li');
  const io = new IntersectionObserver((eintraege) => eintraege.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const nr = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.transitionDelay = `${Math.min(nr, 4) * 120}ms`;
    el.classList.add('tf-v-da');
    io.unobserve(el);
  }), { rootMargin: '0px 0px -10% 0px' });
  ziele.forEach((el) => {
    // Was beim Laden schon sichtbar ist, nicht erst ausblenden
    if (el.getBoundingClientRect().top < innerHeight * 0.9) el.classList.add('tf-v-da');
    else io.observe(el);
  });

  // --- Bild-Zoom: kleiner beim Hereinscrollen, volle Größe in der Mitte -----------------------------
  const bilder = [...seite.querySelectorAll('[data-tf-zoom]')];
  if (!bilder.length) return;
  let geplant = false;
  const zoom = () => {
    geplant = false;
    bilder.forEach((b) => {
      const r = b.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height); // 0 = unten herein, 1 = oben hinaus
      if (p < 0 || p > 1) return;
      const s = p < 0.2 ? 0.85 : p < 0.5 ? 0.85 + (p - 0.2) / 0.3 * 0.15 : 1;
      b.style.setProperty('--zoom', s.toFixed(3));
    });
  };
  addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(zoom); } }, { passive: true });
  zoom();
})();

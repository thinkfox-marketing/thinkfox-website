// Vorlage Leistungsseite (src/lib/vorlage.ts): Einblenden beim Scrollen, Ablauf-Linie (Bild-Zoom und Projekt-Stapel: nur CSS),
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

  // --- Einblenden: eine Bewegung pro Gruppe, ungleichmäßiger Versatz (Kowalski: nicht wie ein Metronom) ------
  seite.classList.add('tf-v-anim');
  const VERSATZ = [0, 90, 160, 210, 250];
  const ziele = seite.querySelectorAll('[data-tf-einblenden], .tf-v-kreise__eintrag, .tf-v-preise li, .tf-v-ablauf__schritt');
  const io = new IntersectionObserver((eintraege) => eintraege.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const nr = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.transitionDelay = `${VERSATZ[Math.min(nr, VERSATZ.length - 1)]}ms`;
    el.classList.add('tf-v-da');
    el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
    io.unobserve(el);
  }), { rootMargin: '0px 0px -10% 0px' });
  ziele.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.9) el.classList.add('tf-v-da');
    else io.observe(el);
  });

  // --- Ablauf: Linie füllt sich bis zur Bildschirmmitte, erreichte Nummern werden gefüllt ----------------
  const wege = [...seite.querySelectorAll('.tf-v-ablauf__weg')].map((weg) => ({
    linie: weg.querySelector('.tf-v-ablauf__linie'),
    fuellung: weg.querySelector('.tf-v-ablauf__fuellung'),
    schritte: [...weg.querySelectorAll('.tf-v-ablauf__schritt')],
  }));
  if (!wege.length) return;
  let geplant = false;
  const fuellen = () => {
    geplant = false;
    const mitte = innerHeight * 0.55;
    wege.forEach(({ linie, fuellung, schritte }) => {
      const r = linie.getBoundingClientRect();
      const anteil = Math.min(1, Math.max(0, (mitte - r.top) / r.height));
      fuellung.style.transform = `scaleY(${anteil.toFixed(3)})`;
      schritte.forEach((s) => {
        const nr = s.querySelector('.tf-v-ablauf__nr').getBoundingClientRect();
        s.classList.toggle('tf-v-erreicht', nr.top + nr.height / 2 <= mitte);
      });
    });
  };
  addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(fuellen); } }, { passive: true });
  addEventListener('resize', fuellen, { passive: true });
  fuellen();
})();

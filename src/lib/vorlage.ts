// Vorlage Leistungsseite: eigenes, schlankes Markup (kein Elementor), Gestaltung 1:1 wie die Social-Media-Seite
// (/mehr-aufmerksamkeit-und-reichweite-mit-social-media/). Maße und Farben siehe public/css/vorlage.css.
// Reihenfolge: Kopf → Leistungen als Kreise → Abschnitte (Text + Bild), nach dem ersten „Aktuelle Kunden & Projekte“
// → Ablauf → Kosten → Google-Bewertungen → FAQ. Hintergründe wechseln Weiß/Hellblau, Übergänge als Schräge.
// Animationen: src/scripts/vorlage.js (Einblenden beim Scrollen, Bild-Zoom wie im Original; nicht bei „Bewegung reduzieren“).
import { markdown } from './markdown';
import { wpImg } from './media';
import { allPosts, pageFiles, type Blog, type Projekt } from './wp';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PFEIL = '<svg class="tf-v-knopf__symbol" aria-hidden="true" viewBox="0 0 512 512"><path d="M256 8c137 0 248 111 248 248S393 504 256 504 8 393 8 256 119 8 256 8zM140 300h116v70.9c0 10.7 13 16.1 20.5 8.5l114.3-114.9c4.7-4.7 4.7-12.2 0-16.9l-114.3-115c-7.6-7.6-20.5-2.2-20.5 8.5V212H140c-6.6 0-12 5.4-12 12v64c0 6.6 5.4 12 12 12z"/></svg>';
const knopf = (text: string, link: string, rahmen = false) =>
  `<a class="tf-v-knopf${rahmen ? ' tf-v-knopf--rahmen' : ''}" href="${esc(link)}">${PFEIL}<span>${esc(text)}</span></a>`;
// Pfeil nach unten unter den Kreisen (Font Awesome „long-arrow-alt-down“ wie im Original)
const PFEIL_UNTEN = '<svg class="tf-v-kreise__pfeil" aria-hidden="true" viewBox="0 0 256 512"><path d="M168 345.941V44c0-6.627-5.373-12-12-12h-56c-6.627 0-12 5.373-12 12v301.941H41.941c-21.382 0-32.09 25.851-16.971 40.971l86.059 86.059c9.373 9.373 24.569 9.373 33.941 0l86.059-86.059c15.119-15.119 4.411-40.971-16.971-40.971H168z"/></svg>';
const STERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const sterne = (n: number, label = true) =>
  `<span class="tf-v-sterne"${label ? ` role="img" aria-label="${String(n).replace('.', ',')} von 5 Sternen"` : ' aria-hidden="true"'}>${STERN.repeat(Math.round(n))}</span>`;

const ohneP = async (t: string) => (await markdown(t)).trim().replace(/^<p>([\s\S]*)<\/p>$/, '$1');

type Farbe = 'weiss' | 'hell';
/** Band mit Schräge oben in der Farbe des vorigen Bands (wie die Elementor-Formtrenner „tilt“) */
const band = (farbe: Farbe | 'dunkel', vorher: Farbe, inhalt: string, extra = '', label = '') =>
  `<section class="tf-v-band tf-v-band--${farbe} tf-v-band--nach-${vorher}${extra}"${label ? ` aria-labelledby="${label}"` : ''}>
    <div class="tf-v-band__innen">${inhalt}</div>
  </section>`;

// ------------------------------------------------------------------ Google-Bewertungen (Daten aus dem Widget der Social-Media-Seite)
interface Bewertung { name: string; bild: string; text: string; sterne: number }
function bewertungen(): { gesamt: string; anzahl: number; sterne: number; liste: Bewertung[] } | null {
  const seite = Object.entries(pageFiles).find(([k]) => k.endsWith('/mehr-aufmerksamkeit-und-reichweite-mit-social-media.json'))?.[1].default.main ?? '';
  const kopf = seite.match(/<div class="ti-header[\s\S]*?ti-large-logo/)?.[0] ?? '';
  const anzahl = Number(kopf.match(/Basierend auf <strong>(\d+) Bewertungen/)?.[1] ?? 0);
  if (!anzahl) return null;
  const items = seite.split('class="ti-review-item').slice(1).map((h) => ({
    name: (h.match(/<div class="ti-name">\s*([\s\S]*?)\s*<\/div>/)?.[1] ?? '').trim(),
    bild: h.match(/<div class="ti-profile-img">\s*<img[^>]*src="([^"]+)"/)?.[1] ?? '',
    text: (h.match(/<!-- R-CONTENT -->([\s\S]*?)<!-- R-CONTENT -->/)?.[1] ?? '').trim(),
    sterne: (h.match(/<span class="ti-stars">([\s\S]*?)<\/span>/)?.[1].match(/star\/f\.svg/g) ?? []).length,
  })).filter((b) => b.name && b.text);
  const st = (kopf.match(/star\/f\.svg/g) ?? []).length + (kopf.match(/star\/h\.svg/g) ?? []).length / 2;
  return { gesamt: (kopf.match(/ti-rating-large">\s*([^<]+?)\s*</)?.[1] ?? 'Ausgezeichnet'), anzahl, sterne: st || 5, liste: items };
}

function bewertungenHtml(): string {
  const b = bewertungen();
  if (!b) return '';
  const karten = b.liste.map((x, i) => `<li class="tf-v-bew__karte">
        <div class="tf-v-bew__kopf">
          <img class="tf-v-bew__bild" src="${esc(x.bild)}" alt="" width="40" height="40" loading="lazy" decoding="async">
          <span class="tf-v-bew__name">${x.name}</span>
          <img class="tf-v-bew__g" src="https://cdn.trustindex.io/assets/platform/Google/icon.svg" alt="Google" width="20" height="20" loading="lazy" decoding="async">
        </div>
        ${sterne(x.sterne)}
        <div class="tf-v-bew__text" id="tf-v-bew-${i}">${x.text}</div>
      </li>`).join('\n      ');
  return `<div class="tf-v-zweier tf-v-zweier--bew" data-tf-einblenden>
      <h2 id="tf-v-bew-titel" class="tf-v-h2">Das sagen unsere Kunden</h2>
      <p class="tf-v-text"><strong>Echte Stimmen von echten Projekten:</strong> Das sagen unsere Kundinnen und Kunden in ihren Google-Rezensionen über die Zusammenarbeit mit thinkfox marketing.</p>
    </div>
    <div class="tf-v-bew" data-tf-einblenden>
      <div class="tf-v-bew__gesamt">
        <strong class="tf-v-bew__urteil">${esc(b.gesamt)}</strong>
        ${sterne(b.sterne)}
        <span>Basierend auf <strong>${b.anzahl} Bewertungen</strong></span>
        <img src="https://cdn.trustindex.io/assets/platform/Google/logo.svg" alt="Google" width="110" height="35" loading="lazy" decoding="async">
      </div>
      <div class="tf-v-bew__reihe" role="region" aria-label="Google-Bewertungen" tabindex="0">
        <ul class="tf-v-bew__liste" role="list">
      ${karten}
        </ul>
      </div>
    </div>`;
}

// ------------------------------------------------------------------ Seite
export async function vorlageSeite(p: Blog, cta: { titel: string; text: string; button: string; link: string }): Promise<string> {
  const d = p.data;
  const k = d.kreise!;
  const projekte = new Map((await allPosts()).filter((x) => x.collection === 'projekte' && x.data.bild).map((x) => [x.id, x as Projekt]));

  // 1 Kopf (weiß): Text links, Bild rechts
  const kopf = `<header class="tf-v-kopf">
    <div class="tf-v-kopf__innen">
      <div class="tf-v-kopf__text">
        ${d.dachzeile ? `<p class="tf-v-dach">${esc(d.dachzeile)}</p>` : ''}
        <h1 class="tf-v-h1">${esc(d.title)}</h1>
        ${d.einleitung ? `<div class="tf-v-einleitung">${await markdown(d.einleitung)}</div>` : ''}
        <p class="tf-v-knopfzeile">${knopf(cta.button, cta.link)}</p>
      </div>
      ${d.bild ? `<div class="tf-v-kopf__bild">${wpImg(d.bild, { size: 'large', alt: d.bildAlt, fetchpriority: 'high', cls: '' })}</div>` : ''}
    </div>
  </header>`;

  // 2 Leistungen als Kreise: links zwei versetzte Spalten (1, 2 | 3, 4), rechts Überschrift, Text, Button
  const kreis = async (e: { name: string; text: string; link?: string }, i: number) => `<li class="tf-v-kreise__eintrag">
          <h3 class="tf-v-kreise__kreis" id="tf-v-kreis-${i + 1}"><span>${esc(e.name)}</span></h3>
          ${PFEIL_UNTEN}
          <div class="tf-v-kreise__text" id="tf-v-kreis-text-${i + 1}"><p>${await ohneP(e.text)}</p>${e.link ? `<p class="tf-v-kreise__mehr"><a href="${esc(e.link)}">Mehr zu ${esc(e.name)}</a></p>` : ''}</div>
        </li>`;
  const kreiseHtml = `<div class="tf-v-kreise-raster">
      <div class="tf-v-kreise-raster__kopf" data-tf-einblenden>
        <h2 id="tf-v-kreise-titel" class="tf-v-h2">${esc(k.titel).replace(/\n/g, '<br>')}</h2>
        ${k.text ? `<div class="tf-v-text">${await markdown(k.text)}</div>` : ''}
        <p class="tf-v-knopfzeile">${knopf(cta.button, cta.link)}</p>
      </div>
      <ul class="tf-v-kreise" role="list" data-tf-kreise>
        ${(await Promise.all(k.eintraege.map(kreis))).join('')}
      </ul>
    </div>`;

  // 3 Abschnitt: Text links (Dachzeile, H2, Text, Button), Bild rechts mit Zoom beim Scrollen
  const abschnitt = async (a: Blog['data']['abschnitte'][number], i: number) => `<div class="tf-v-zeile">
      <div class="tf-v-zeile__text" data-tf-einblenden>
        ${a.dachzeile ? `<p class="tf-v-dach tf-v-dach--klein">${esc(a.dachzeile)}</p>` : ''}
        <h2 class="tf-v-h2" id="tf-v-abschnitt-${i + 1}">${esc(a.titel)}</h2>
        <div class="tf-v-text">${await markdown(a.text)}</div>
        <p class="tf-v-knopfzeile">${knopf(cta.button, cta.link)}</p>
      </div>
      <div class="tf-v-zeile__bild" data-tf-zoom>${wpImg(a.bild, { size: 'large', alt: a.bildAlt, cls: '' })}</div>
    </div>`;

  // Projekte wie auf der Websites-Seite: Titel in weißen Kästen (leicht gedreht), Kacheln als wischbare Reihe
  const refs = d.referenzen.map((id) => projekte.get(id)).filter(Boolean) as Projekt[];
  const projekteHtml = refs.length >= 2 ? `<div class="tf-v-projekte">
      <h2 id="tf-v-projekte-titel" class="tf-v-projekte__titel"><span>Aktuelle</span><span>Kunden &amp;</span><span>Projekte.</span></h2>
      <div class="tf-v-projekte__reihe" role="region" aria-labelledby="tf-v-projekte-titel" tabindex="0">
        <ul class="tf-v-projekte__liste" role="list">${refs.map((x) => `<li><a class="tf-v-kachel" href="/${x.id}/">
          <span class="tf-v-kachel__bild" aria-hidden="true">${wpImg(x.data.bild, { size: 'large', alt: '', cls: '', sizes: '(min-width: 1025px) 340px, 78vw' })}</span>
          <span class="tf-v-kachel__titel">${esc(x.data.title)}</span></a></li>`).join('')}</ul>
      </div>
    </div>` : '';

  // Ablauf: vier lila Kreise wie auf der Websites-Seite (gleiche Anordnung wie die Leistungs-Kreise)
  const ab = d.ablauf;
  const ablaufHtml = ab ? `<div class="tf-v-kreise-raster tf-v-kreise-raster--ablauf">
      <div class="tf-v-kreise-raster__kopf" data-tf-einblenden>
        <h2 id="tf-v-ablauf-titel" class="tf-v-h2">${esc(ab.titel)}</h2>
        ${ab.text ? `<div class="tf-v-text">${await markdown(ab.text)}</div>` : ''}
        <p class="tf-v-knopfzeile">${knopf(cta.button, cta.link)}</p>
      </div>
      <ol class="tf-v-kreise tf-v-kreise--lila" role="list">
        ${(await Promise.all(ab.schritte.map(async (s, i) => `<li class="tf-v-kreise__eintrag">
          <h3 class="tf-v-kreise__kreis"><span>${i + 1}. ${esc(s.titel)}</span></h3>
          ${PFEIL_UNTEN}
          <div class="tf-v-kreise__text"><p>${await ohneP(s.text)}</p></div>
        </li>`))).join('')}
      </ol>
    </div>` : '';

  // Kosten: wie ein Abschnitt, rechts statt Bild die Preise als Kacheln
  const ko = d.kosten;
  const kostenHtml = ko ? `<div class="tf-v-zeile tf-v-zeile--kosten">
      <div class="tf-v-zeile__text" data-tf-einblenden>
        ${ko.dachzeile ? `<p class="tf-v-dach tf-v-dach--klein">${esc(ko.dachzeile)}</p>` : ''}
        <h2 class="tf-v-h2" id="tf-v-kosten-titel">${esc(ko.titel)}</h2>
        ${ko.text ? `<div class="tf-v-text">${await markdown(ko.text)}</div>` : ''}
        ${ko.hinweis || ko.link ? `<p class="tf-v-kosten__fuss">${esc(ko.hinweis)}${ko.link ? ` <a href="${esc(ko.link)}">${esc(ko.linkText)}</a>` : ''}</p>` : ''}
      </div>
      <ul class="tf-v-preise" role="list" data-tf-einblenden>${ko.preise.map((x) => `<li><span class="tf-v-preise__was">${esc(x.was)}</span><strong class="tf-v-preise__preis">${esc(x.preis)}</strong>${x.hinweis ? `<span class="tf-v-preise__hinweis">${esc(x.hinweis)}</span>` : ''}</li>`).join('')}</ul>
    </div>` : '';

  // FAQ (Dunkellila): Fragen links als Rahmen-Pillen, rechts „Klartext“ mit Text und Button
  const faqText = d.faq?.text ? await markdown(d.faq.text) : '';
  const fragen = d.faq?.fragen ?? [];
  const faqHtml = fragen.length ? `<div class="tf-v-faq">
      <div class="tf-v-faq__fragen" data-tf-einblenden>
        ${(await Promise.all(fragen.map(async (f) => `<details class="tf-v-faq__eintrag"><summary class="tf-v-faq__frage"><span class="tf-v-faq__symbol" aria-hidden="true"></span><span>${esc(f.frage)}</span></summary><div class="tf-v-faq__antwort">${await markdown(f.antwort)}</div></details>`))).join('\n        ')}
      </div>
      <div class="tf-v-faq__kopf" data-tf-einblenden>
        <h2 id="tf-v-faq-titel" class="tf-v-h2">${esc(d.faq?.titel || 'Klartext: Deine Fragen, unsere Antworten.').replace(/: /, ':<br>')}</h2>
        ${faqText ? `<div class="tf-v-text">${faqText}</div>` : ''}
        <p class="tf-v-knopfzeile">${knopf(cta.button, cta.link, true)}</p>
      </div>
    </div>` : '';

  // Bänder zusammensetzen, Farben abwechselnd ab Hellblau
  const baender: { html: string; label: string; extra?: string }[] = [
    { html: kreiseHtml, label: 'tf-v-kreise-titel', extra: ' tf-v-band--kreise' },
  ];
  const abschnitte = await Promise.all(d.abschnitte.map(abschnitt));
  abschnitte.forEach((h, i) => {
    baender.push({ html: h, label: `tf-v-abschnitt-${i + 1}`, extra: ' tf-v-band--zeile' });
    if (i === 0 && projekteHtml) baender.push({ html: projekteHtml, label: 'tf-v-projekte-titel', extra: ' tf-v-band--projekte' });
  });
  if (!abschnitte.length && projekteHtml) baender.push({ html: projekteHtml, label: 'tf-v-projekte-titel', extra: ' tf-v-band--projekte' });
  if (ablaufHtml) baender.push({ html: ablaufHtml, label: 'tf-v-ablauf-titel', extra: ' tf-v-band--kreise' });
  if (kostenHtml) baender.push({ html: kostenHtml, label: 'tf-v-kosten-titel', extra: ' tf-v-band--zeile' });
  const bew = bewertungenHtml();
  if (bew) {
    // Bewertungen stehen wie auf der Social-Media-Seite auf Hellblau (gerade Position). Fiele das Band auf Weiß,
    // rückt es eine Stelle vor das vorige Band.
    const b = { html: bew, label: 'tf-v-bew-titel', extra: ' tf-v-band--bew' };
    if (baender.length % 2 && baender.length > 1) baender.splice(baender.length - 1, 0, b);
    else baender.push(b);
  }

  let vorher: Farbe = 'weiss';
  const teile = baender.map((b, i) => {
    const farbe: Farbe = i % 2 ? 'weiss' : 'hell';
    const h = band(farbe, vorher, b.html, b.extra, b.label);
    vorher = farbe;
    return h;
  });
  if (faqHtml) teile.push(band('dunkel', vorher, faqHtml, ' tf-v-band--faq', 'tf-v-faq-titel'));

  return `<article class="tf-v">
  ${kopf}
  ${teile.join('\n  ')}
</article>`;
}

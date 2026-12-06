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

const ohneP = async (t: string) => (await markdown(t)).trim().replace(/^<p>([\s\S]*)<\/p>$/, '$1');

type Farbe = 'weiss' | 'hell';
/** Band mit Schräge oben in der Farbe des vorigen Bands (wie die Elementor-Formtrenner „tilt“) */
const band = (farbe: Farbe | 'dunkel', vorher: Farbe, inhalt: string, extra = '', label = '') =>
  `<section class="tf-v-band tf-v-band--${farbe} tf-v-band--nach-${vorher}${extra}"${label ? ` aria-labelledby="${label}"` : ''}>
    <div class="tf-v-band__innen">${inhalt}</div>
  </section>`;

// ------------------------------------------------------------------ Google-Bewertungen
// Überall gleich wie auf der Social-Media-Seite: dasselbe statische Trustindex-Markup (Bewertungen, Gesamtnote,
// Pfeile und „Weiterlesen“ über src/lib/bewertungen.ts, src/scripts/bewertungen.js, ergaenzungen.css).
function bewertungenWidget(): string {
  const seite = Object.entries(pageFiles).find(([k]) => k.endsWith('/mehr-aufmerksamkeit-und-reichweite-mit-social-media.json'))?.[1].default.main ?? '';
  return seite.match(/<pre class="ti-widget">[\s\S]*?<\/pre>/)?.[0] ?? '';
}

function bewertungenHtml(): string {
  const w = bewertungenWidget();
  if (!w) return '';
  return `<div class="tf-v-zweier tf-v-zweier--bew" data-tf-einblenden>
      <h2 id="tf-v-bew-titel" class="tf-v-h2">Das sagen unsere Kunden</h2>
      <p class="tf-v-text"><strong>Echte Stimmen von echten Projekten:</strong> Das sagen unsere Kundinnen und Kunden in ihren Google-Rezensionen über die Zusammenarbeit mit thinkfox marketing.</p>
    </div>
    <div class="tf-v-bew" data-tf-einblenden>${w}</div>`;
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

  // Projekte als Stapel: große Karten (Text links, Bild rechts) schieben sich beim Scrollen übereinander (CSS sticky)
  const refs = (d.referenzen.map((id) => projekte.get(id)).filter(Boolean) as Projekt[]).slice(0, 4);
  const kurz = (t: string, n = 190) => (t.length > n ? `${t.slice(0, t.lastIndexOf(' ', n))} …` : t);
  const projekteHtml = refs.length >= 2 ? `<div class="tf-v-projekte">
      <h2 id="tf-v-projekte-titel" class="tf-v-projekte__titel"><span>Aktuelle</span><span>Kunden &amp;</span><span>Projekte.</span></h2>
      <ol class="tf-v-stapel" role="list">${refs.map((x, i) => `
        <li class="tf-v-stapel__karte" style="--i:${i}">
          <div class="tf-v-stapel__text">
            <p class="tf-v-dach tf-v-dach--klein">Projekt ${i + 1} von ${refs.length}</p>
            <h3 class="tf-v-stapel__titel"><a href="/${x.id}/">${esc(x.data.title)}</a></h3>
            ${x.data.auszug ? `<p class="tf-v-stapel__auszug">${esc(kurz(x.data.auszug))}</p>` : ''}
            <p class="tf-v-stapel__mehr" aria-hidden="true">${PFEIL}<span>Zum Projekt</span></p>
          </div>
          <div class="tf-v-stapel__bild">${wpImg(x.data.bild, { size: 'large', alt: '', cls: '', sizes: '(min-width: 1025px) 560px, 90vw' })}</div>
        </li>`).join('')}
      </ol>
    </div>` : '';

  // Ablauf als Linie: Überschrift links (bleibt stehen), rechts die Schritte an einer Linie, die sich beim Scrollen füllt
  const ab = d.ablauf;
  const ablaufHtml = ab ? `<div class="tf-v-ablauf">
      <div class="tf-v-ablauf__kopf" data-tf-einblenden>
        <h2 id="tf-v-ablauf-titel" class="tf-v-h2">${esc(ab.titel)}</h2>
        ${ab.text ? `<div class="tf-v-text">${await markdown(ab.text)}</div>` : ''}
        <p class="tf-v-knopfzeile">${knopf(cta.button, cta.link)}</p>
      </div>
      <div class="tf-v-ablauf__weg">
        <span class="tf-v-ablauf__linie" aria-hidden="true"><span class="tf-v-ablauf__fuellung"></span></span>
        <ol class="tf-v-ablauf__schritte" role="list">
        ${(await Promise.all(ab.schritte.map(async (s, i) => `<li class="tf-v-ablauf__schritt">
          <span class="tf-v-ablauf__nr" aria-hidden="true">${i + 1}</span>
          <h3 class="tf-v-ablauf__titel"><span class="tf-v-sr">Schritt ${i + 1}: </span>${esc(s.titel)}</h3>
          <div class="tf-v-ablauf__text"><p>${await ohneP(s.text)}</p></div>
        </li>`))).join('')}
        </ol>
      </div>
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
      <ul class="tf-v-preise" role="list">${ko.preise.map((x) => `<li><span class="tf-v-preise__was">${esc(x.was)}</span><strong class="tf-v-preise__preis">${esc(x.preis)}</strong>${x.hinweis ? `<span class="tf-v-preise__hinweis">${esc(x.hinweis)}</span>` : ''}</li>`).join('')}</ul>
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
  if (ablaufHtml) baender.push({ html: ablaufHtml, label: 'tf-v-ablauf-titel', extra: ' tf-v-band--ablauf' });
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

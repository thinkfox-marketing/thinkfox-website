import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const seo = z
  .object({
    titel: z.string().optional(),
    beschreibung: z.string().optional(),
    fokusKeyword: z.string().optional(),
    lesedauer: z.string().optional(),
    // true = nicht in Suchmaschinen (noindex), nicht in Sitemap und llms.txt – z. B. überholte Meldungen
    noindex: z.boolean().optional(),
  })
  .default({});

const common = {
  title: z.string(),
  date: z.coerce.date(),
  modified: z.coerce.date().optional(),
  kategorien: z.array(z.string()).default([]),
  schlagworte: z.array(z.string()).default([]),
  // Projekt-Slider, in denen der Beitrag erscheint
  platzierung: z.array(z.enum(['startseite', 'website', 'content-produktion'])).default([]),
  bild: z.string().optional(),
  bildAlt: z.string().default(''),
  auszug: z.string().default(''),
  // Teaser unter dem Titel im einheitlichen Layout (sonst SEO-Beschreibung)
  einleitung: z.string().optional(),
  seo,
  entwurf: z.boolean().default(false),
  // Nur importierte WordPress-Beiträge: Originalinhalt liegt in src/legacy/posts/<slug>.html
  wpId: z.number().optional(),
  template: z.string().optional(),
  legacy: z.boolean().default(false),
};

const medium = z.discriminatedUnion('typ', [
  z.object({ typ: z.literal('bild'), bild: z.string(), alt: z.string().default('') }),
  z.object({ typ: z.literal('video'), youtube: z.string() }),
  z.object({ typ: z.literal('galerie'), bilder: z.array(z.object({ bild: z.string(), alt: z.string().default('') })) }),
]);

const projekte = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projekte' }),
  schema: z.object({
    ...common,
    kunde: z.string().optional(),
    veroeffentlichung: z.string().optional(),
    leistungen: z.array(z.string()).default([]),
    projektLink: z.object({ text: z.string(), url: z.string() }).optional(),
    medien: z.array(medium).default([]),
    // Einheitliches Projekt-Layout (src/lib/beitrag.ts): Steckbrief + Case Study (Markdown)
    branche: z.string().optional(),
    aufgabe: z.string().optional(),
    loesung: z.string().optional(),
    ergebnis: z.string().optional(),
    kundenstimme: z.object({ zitat: z.string(), name: z.string(), funktion: z.string().optional() }).optional(),
    // Kopfbereich: Beitragsbild oder (reine Videoprojekte) das erste Video aus „Bilder & Videos“
    kopf: z.enum(['bild', 'video']).default('bild'),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    ...common,
    autor: z.string().optional(),
    // „leistung“: Aufbau wie die Leistungsseiten (Dachzeile, große Überschrift, Button, Bild rechts), ohne Datum
    layout: z.enum(['blog', 'leistung']).default('blog'),
    dachzeile: z.string().optional(),
    // nur layout: leistung – Projekte (Slugs) für „Aktuelle Kunden & Projekte“; leer = alle im Text verlinkten Projekte
    referenzen: z.array(z.string()).default([]),
    // nur layout: leistung – Kopf: Showreel (Hochformat) statt Bild, oder zweites Bild als Collage
    kopfVideo: z.boolean().default(false),
    // nur layout: leistung – Leistungen als Kreise wie auf der Startseite (lila Band, 2–4 Kreise mit Text darunter)
    kreise: z
      .object({
        titel: z.string(),
        text: z.string().default(''),
        eintraege: z.array(z.object({ name: z.string(), text: z.string(), link: z.string().optional() })).min(2).max(4),
      })
      .optional(),
    // nur layout: leistung – Preisorientierung („Was kostet …?“) als Kacheln, Hinweis und Link zum Ratgeber
    kosten: z
      .object({
        titel: z.string(),
        text: z.string().default(''),
        preise: z.array(z.object({ was: z.string(), preis: z.string(), hinweis: z.string().default('') })).default([]),
        hinweis: z.string().default(''),
        link: z.string().optional(),
        linkText: z.string().default('Mehr zu den Kosten'),
      })
      .optional(),
    // nur layout: leistung – Ansprechpartner im Abschluss (ohne Angabe: Standard aus src/lib/beitrag.ts)
    ansprechpartner: z
      .object({ name: z.string(), rolle: z.string().default(''), bild: z.string().optional(), telefon: z.string().optional() })
      .optional(),
    faq: z
      .object({
        titel: z.string().default(''),
        fragen: z.array(z.object({ frage: z.string(), antwort: z.string() })).default([]),
      })
      .optional(),
    cta: z
      .object({
        text: z.string(),
        button: z.string(),
        link: z.string(),
      })
      .optional(),
  }),
});

// Kundenlogos im Header-Bereich der Startseite (Referenzen)
const referenzen = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/referenzen' }),
  schema: z.object({
    name: z.string(),
    logo: z.string(),
    link: z.string().optional(),
    reihenfolge: z.number().default(0),
  }),
});

export const collections = { projekte, blog, referenzen };

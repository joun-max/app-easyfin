// ─────────────────────────────────────────────────────────────────────────────
// Social-Media-Profilsuche Stufe 2 — REINE LOGIK (kein Netz, kein Modell).
//
// Auftrag Martin 21.08.2026: „nächste stufe der automatischen profilsuche
// starten". Stufe 1 öffnet vorbefüllte Suchseiten, die der Vermittler selbst
// durchsieht; Stufe 2 sucht selbst und legt geprüfte Vorschläge vor.
//
// GRUNDREGEL (an einem echten Fehlversuch gelernt, 21.08.2026): Die
// Modellantwort selbst ist KEINE Quelle. Im Test nannte das Modell im Fliesstext
// „xing.com/profile/Martin_Petter", die tatsächlich gefundene Seite war
// „…/Martin_Petter3" — und ein früherer Lauf ohne Suche erfand ein Profil, das
// es gar nicht gibt. Verwertet werden deshalb ausschliesslich die URLs aus den
// SUCHBELEGEN (groundingChunks), und jede davon muss den Namen im Belegtitel
// tragen. Alles andere fliegt raus.
//
// Diese Datei enthält nur das Regelwerk (Suchanfragen, Bewertung, Auswahl) —
// das Netz (Gemini, Redirect-Auflösung) liegt in pages/api/kunden/profile-suchen.js.
// ─────────────────────────────────────────────────────────────────────────────
import { parseSocialUrl, plattformDef } from './social.js';

/** Wegwerf-/Privatanbieter — deren Domain verrät keine Firma. */
const FREEMAIL = new Set([
  'gmail.com',
  'googlemail.com',
  'web.de',
  'gmx.de',
  'gmx.net',
  'gmx.at',
  'gmx.ch',
  't-online.de',
  'outlook.com',
  'outlook.de',
  'hotmail.com',
  'hotmail.de',
  'live.de',
  'live.com',
  'yahoo.com',
  'yahoo.de',
  'icloud.com',
  'me.com',
  'aol.com',
  'aol.de',
  'freenet.de',
  'posteo.de',
  'mailbox.org',
  'proton.me',
  'protonmail.com',
  'arcor.de',
  'online.de',
  'unitybox.de',
  'vodafone.de',
  'magenta.de'
]);

/**
 * Firmen-Hinweis aus der E-Mail-Domain — oft das stärkste Signal überhaupt.
 * Gelernt an Martins eigener Akte (21.08.2026): weder Firma noch Beruf gepflegt,
 * Ort veraltet — aber martin.petter@kredithaus24.com stand in den Kontakten.
 * Bei Freemail-Adressen gibt es bewusst nichts zurück.
 */
export function firmaAusEmail(email) {
  const domain =
    String(email ?? '')
      .toLowerCase()
      .split('@')[1] ?? '';
  if (!domain || FREEMAIL.has(domain)) return '';
  const kern = domain.split('.')[0];

  return kern.length > 2 ? kern : '';
}

/**
 * Meta-Verbund (Martin 21.08.2026: „facebook instagram und whatsapp hängen
 * miteinander doch zusammen dann ist es vielleicht leichter"):
 *
 *   · WHATSAPP braucht keine Suche — die Mobilnummer des Kunden IST der
 *     Zugang (wa.me). Der Vorschlag ist deterministisch und nur zum Öffnen;
 *     verknüpft wird er nicht, der Kanal steckt bereits in der Kontaktleiste.
 *   · INSTAGRAM ↔ FACEBOOK: dieselbe Firma, oft derselbe Handle. Die
 *     Verknüpfung der Konten ist privat (Meta Accounts Center), öffentlich
 *     nicht abfragbar — deshalb ehrlicherweise ein KANDIDAT zum Prüfen, kein
 *     belegter Treffer.
 *
 * @param {Array<{plattform:string, url:string, handle:string}>} verknuepfte
 * @param {Array<{['@type']?:string, value?:string}>} kontakte user_profile.contacts
 * @returns {Array} Vorschläge im Format von vorschlaegeAusBelegen (+ nurOeffnen)
 */
export function verbundKandidaten(verknuepfte, kontakte) {
  const liste = Array.isArray(verknuepfte) ? verknuepfte : [];
  const raus = [];

  const mobil = (Array.isArray(kontakte) ? kontakte : []).find(
    (k) => k?.['@type'] === 'MOBILE' && String(k?.value ?? '').trim()
  );
  if (mobil) {
    const ziffern = String(mobil.value)
      .replace(/[^0-9]/g, '')
      .replace(/^00/, '');
    const nummer = ziffern.startsWith('49') ? ziffern : ziffern.replace(/^0/, '49');
    if (nummer.length >= 10) {
      raus.push({
        plattform: 'whatsapp',
        label: 'WhatsApp',
        badge: 'WA',
        icon: 'tabler:brand-whatsapp',
        farbe: '#25D366',
        url: `https://wa.me/${nummer}`,
        handle: `+${nummer}`,
        sicherheit: 'hoch',
        signale: ['mobilnummer'],
        beleg: 'aus der Mobilnummer des Kunden — Chat direkt öffnen',
        nurOeffnen: true
      });
    }
  }

  const hat = (plattform) => liste.some((v) => v?.plattform === plattform);
  const handleTauglich = (h) => /^[a-z0-9._]{3,30}$/i.test(String(h ?? ''));
  for (const v of liste) {
    if (v?.plattform === 'instagram' && !hat('facebook') && handleTauglich(v.handle)) {
      raus.push({
        plattform: 'facebook',
        label: 'Facebook',
        url: `https://www.facebook.com/${encodeURIComponent(v.handle)}`,
        handle: v.handle,
        sicherheit: 'kandidat',
        signale: ['meta-verbund'],
        beleg: `gleicher Handle wie Instagram (@${v.handle}) — Meta-Verbund, bitte prüfen`
      });
    }
    if (v?.plattform === 'facebook' && !hat('instagram') && handleTauglich(v.handle)) {
      raus.push({
        plattform: 'instagram',
        label: 'Instagram',
        url: `https://www.instagram.com/${encodeURIComponent(v.handle)}/`,
        handle: v.handle,
        sicherheit: 'kandidat',
        signale: ['meta-verbund'],
        beleg: `gleicher Handle wie Facebook (${v.handle}) — Meta-Verbund, bitte prüfen`
      });
    }
  }

  return raus;
}

/** Kandidaten, die nie als Personenprofil taugen (Marken-/Sammelseiten). */
const UNBRAUCHBAR =
  /\/(login|signup|help|about|legal|privacy|jobs|directory|dir\/|pages\/category)/i;

/**
 * Vergleichsform eines Namens: klein, ohne Umlaut-Eigenheiten, ohne Satzzeichen.
 * Bewusst dieselbe Idee wie utils/sucheRelevanz.js — hier lokal gehalten, damit
 * die Datei importfrei bleibt (Assertions laden sie ohne Bundler).
 */
export function normalName(wert) {
  return String(wert ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Suchanfragen für eine Person — je Plattform eine site:-Suche plus eine
 * Sammelanfrage. Ohne Nachnamen (oder Firmennamen) gibt es keine Suche: ein
 * Vorname allein trifft die halbe Republik.
 *
 * @param {{vorname?:string, nachname?:string, firmenname?:string, ort?:string, arbeitgeber?:string}} person
 * @returns {string[]}
 */
export function sucheAnfragen(person) {
  const name =
    [person?.vorname, person?.nachname].filter(Boolean).join(' ').trim() ||
    String(person?.firmenname ?? '').trim();
  if (!name || normalName(name).split(' ').filter(Boolean).length < 2) return [];

  const ort = String(person?.ort ?? '').trim();
  const firma = String(person?.arbeitgeber ?? person?.firmenname ?? '').trim();
  const zusatz = [firma, ort].filter(Boolean).join(' ');

  // Je Plattform die reine Namens-Suche PLUS eine Kontext-Variante. Nur mit
  // Kontext zu suchen war zu eng: ein veralteter Akten-Ort („Ahaus" statt
  // Rodgau, Martins eigene Akte) blockte sonst jede Plattform-Suche.
  const raus = [
    `site:linkedin.com/in "${name}"`,
    `site:xing.com/profile "${name}"`,
    `site:instagram.com "${name}"`,
    `site:facebook.com "${name}"`,
    `site:x.com "${name}"`,
    `"${name}"${zusatz ? ` ${zusatz}` : ''} LinkedIn XING Instagram Facebook Profil`
  ];
  if (firma) {
    raus.push(`site:linkedin.com/in "${name}" ${firma}`);
    raus.push(`"${firma}" Facebook Instagram LinkedIn`);
  }
  if (ort) raus.push(`"${name}" ${ort}`);

  return raus;
}

/**
 * Belegtext eines Treffers bewerten.
 *
 * `hoch`   Name UND ein zweites hartes Signal (Ort oder Firma) im Beleg.
 * `mittel` Name vollständig im Beleg, aber kein zweites Signal.
 * `keine`  Name nicht im Beleg → der Treffer wird verworfen, nicht angezeigt.
 *
 * Namensgleichheit allein reicht bewusst NICHT für „hoch": „Martin Petter" gibt
 * es siebenfach allein auf LinkedIn (Recherche 21.08.2026).
 *
 * @returns {{stufe:'hoch'|'mittel'|'keine', signale:string[]}}
 */
export function belegBewerten(belegText, person) {
  const heu = normalName(belegText);
  const vor = normalName(person?.vorname);
  const nach = normalName(person?.nachname);
  const firma = normalName(person?.arbeitgeber ?? person?.firmenname);
  const ort = normalName(person?.ort);

  const signale = [];
  const nameDa = nach && heu.includes(nach) && (!vor || heu.includes(vor));
  if (nameDa) signale.push('name');
  if (firma && firma.length > 2 && heu.includes(firma)) signale.push('firma');
  if (ort && ort.length > 2 && heu.includes(ort)) signale.push('ort');

  if (!nameDa) {
    // Keine Person, aber die FIRMA im Beleg: als Firmenseite anbieten statt
    // verwerfen — facebook.com/kredithaus24 trägt nun einmal keinen
    // Personennamen und war trotzdem der richtige Treffer.
    if (signale.includes('firma')) return { stufe: 'firma', signale };

    return { stufe: 'keine', signale };
  }

  return { stufe: signale.length > 1 ? 'hoch' : 'mittel', signale };
}

/**
 * Belegtext für die Anzeige säubern.
 *
 * Der gestützte Satz kommt aus der Modellantwort und ist Markdown — im Test
 * stand dort „* **XING:** [https://…](https://…)". Ungefiltert ist das in der
 * Kundenakte unlesbar.
 */
export function belegTextSaeubern(wert) {
  return (
    String(wert ?? '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // Markdown-Link → nur der Text
      // URLs ZUERST: der Unterstrich in „…/Omid_Mirani" ist Teil der Adresse —
      // würde er vorher zum Leerzeichen, bliebe der Namensrest als Textmüll stehen.
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/[*_`#>]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s·—-]+|[\s·—-]+$/g, '')
      .slice(0, 180)
      .trim()
  );
}

/**
 * Suchbelege → geprüfte Vorschläge.
 *
 * @param {Array<{url:string, titel?:string, auszug?:string}>} belege  aufgelöste Beleg-Quellen
 * @param {object} person
 * @param {string[]} [schonVerknuepft]  bereits am Kunden hängende Profil-URLs
 * @returns {Array<{plattform:string, url:string, handle:string, sicherheit:string,
 *                  signale:string[], beleg:string}>}
 */
export function vorschlaegeAusBelegen(belege, person, schonVerknuepft = []) {
  const bekannt = new Set((schonVerknuepft ?? []).map((u) => String(u ?? '').trim()));
  const gesehen = new Set();
  const raus = [];

  for (const beleg of Array.isArray(belege) ? belege : []) {
    const rohUrl = String(beleg?.url ?? '');
    if (UNBRAUCHBAR.test(rohUrl)) continue;

    const p = parseSocialUrl(rohUrl);
    // „sonstige" sind Fundstellen wie die eigene Website — kein Social-Profil.
    if (!p || p.plattform === 'sonstige') continue;
    if (bekannt.has(p.url) || gesehen.has(p.url)) continue;

    // BEWERTET wird nur, was hart ist: der Suchmaschinen-Titel und das Handle
    // aus der aufgelösten URL. Der Modell-Auszug fliegt hier bewusst raus —
    // er wiederholt die Suchanfrage samt Namen und stufte damit fremde
    // Profile als „hoch" ein (Martins Lauf 21.08.2026: drei falsche
    // Facebook-Treffer, darunter ein norwegisches Video).
    const { stufe, signale } = belegBewerten(`${beleg?.titel ?? ''} ${p.handle}`, person);
    if (stufe === 'keine') continue;

    gesehen.add(p.url);
    raus.push({
      plattform: p.plattform,
      label: plattformDef(p.plattform)?.label ?? p.plattform,
      url: p.url,
      handle: p.handle,
      sicherheit: stufe,
      signale,
      // Angezeigt wird nur der Suchmaschinen-Titel — der Modellsatz („Ergebnis:
      // Keine…") war als Beleg irreführend.
      beleg: belegTextSaeubern(beleg?.titel) || 'Suchtreffer ohne Beschreibung'
    });
  }

  // Sichere zuerst; innerhalb gleicher Stufe die Reihenfolge der Suche behalten.
  const rang = { hoch: 0, mittel: 1, firma: 2 };

  return raus.sort((a, b) => (rang[a.sicherheit] ?? 9) - (rang[b.sicherheit] ?? 9));
}

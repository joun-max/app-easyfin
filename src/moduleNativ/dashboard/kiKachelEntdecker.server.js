// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · KI-Kacheln — der Automatismus (NUR aus API-Routen importieren).
//
// Martins Auftrag 17.08.2026 (verbatim): „ich möchte, dass wir einen
// Automatismus der Ertragspositionserweiterungskachelanzeigen erzeugen. wenn
// dir oder Bibi eine neue Option auffällt Geschäft mit den vorhandenen Daten zu
// machen, so dürfen automatisiert neue Kacheln laufend erzeugt werden, mit dem
// hinweis, dass diese geschäftsoptionen per AI generiert sind."
//
// ── Der Lauf in fünf Schritten ───────────────────────────────────────────────
//   1. Bestand laden (dieselbe gebündelte Abfrage wie das Kachelbrett).
//   2. VERDICHTEN statt weiterreichen: aus den Vorgängen wird ein
//      Kennzahlen-PROFIL (Spannweiten, Mediane, Häufigkeiten). Was die KI
//      sieht, ist die Form des Bestands — nie ein einzelner Kunde, kein Name,
//      keine Adresse, kein Geburtsdatum.
//   3. Die KI schlägt Kacheln als DEKLARATIVE Regeln vor (Feldlexikon +
//      Operatoren). Kein Code, nirgends.
//   4. PROBELAUF gegen den echten Bestand. Ein Vorschlag ohne Treffer wird
//      verworfen — eine Kachel, die dauerhaft 0 zeigt, ist kein Geschäft,
//      sondern Rauschen.
//   5. Speichern, gekennzeichnet als KI-erzeugt.
//
// ⚑ DECKEL. Je Lauf höchstens MAX_NEU neue Kacheln, je Mandant höchstens
//   MAX_AKTIV aktive. Ohne Deckel wüchse das Brett bei täglichem Lauf ins
//   Unbrauchbare — und jeder Lauf kostet KI-Kontingent.
//
// ⚑ VERWORFENE BLEIBEN VERWORFEN. Was der Berater ablehnt, wird nicht gelöscht,
//   sondern auf `status: 'verworfen'` gesetzt und dem nächsten Lauf als
//   „schon dagewesen" vorgelegt. Sonst schlüge die KI dieselbe Idee jeden Tag
//   erneut vor.
// ─────────────────────────────────────────────────────────────────────────────
import { kiAufruf } from '@/server/bibiKi';
import KiKachelModell from '@/server/modelle/KiKachel';
import { verbinde } from '@/server/suiteDb';

import { KACHEL_KATALOG } from './kachelKatalog';
import { ladeAlleCaseVoll } from './dashboardDaten.server';
import { FELD_LEXIKON, bestandsProfil, kennzahlenAusFall } from './kiKachelFelder';
import { GRENZEN, OPERATOREN, gleicheRegel, pruefeVorschlag, werteRegelAus } from './kiKachelRegel';

/** Höchstens so viele neue Kacheln je Lauf. */
export const MAX_NEU = 3;

/** Höchstens so viele aktive KI-Kacheln je Mandant. */
export const MAX_AKTIV = 12;

/** So viele Vorgänge fließen in das Profil (Deckel des Bestandsladers gilt zusätzlich). */
export const MAX_FAELLE = 400;

/** Antwortform, die das Modell einhalten MUSS (json_schema). */
const ANTWORT_SCHEMA = {
  type: 'object',
  properties: {
    kacheln: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titel: { type: 'string' },
          unterschrift: { type: 'string' },
          begruendung: { type: 'string' },
          zeichen: { type: 'string' },
          bedingungen: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                feld: { type: 'string' },
                operator: { type: 'string' },
                wert: { type: ['string', 'number', 'null'] },
                bis: { type: ['number', 'null'] }
              },
              required: ['feld', 'operator'],
              additionalProperties: false
            }
          },
          ertrag: {
            type: 'object',
            properties: {
              basis: { type: 'string' },
              faktor: { type: 'number' },
              pauschale: { type: 'number' },
              deckel: { type: 'number' }
            },
            required: ['faktor'],
            additionalProperties: false
          }
        },
        required: ['titel', 'unterschrift', 'begruendung', 'bedingungen', 'ertrag'],
        additionalProperties: false
      }
    }
  },
  required: ['kacheln'],
  additionalProperties: false
};

const SYSTEM_TEXT = [
  'Du bist Bibi, die Analystin einer deutschen Baufinanzierungs-Vermittlung.',
  'Deine Aufgabe: im Bestand eines Vermittlers Geschäftsoptionen finden, die noch keine Kachel abbildet.',
  '',
  'HARTE REGELN:',
  '- Du schreibst KEINEN Code. Du lieferst ausschließlich deklarative Bedingungen.',
  '- Du darfst NUR die Felder aus dem übergebenen Feldlexikon verwenden. Erfundene Felder werden verworfen.',
  '- Jede Bedingung braucht einen Operator, der zur Feldart passt.',
  '- Eine Kachel = EINE Geschäftsoption. Alle Bedingungen sind UND-verknüpft.',
  '- Schlage nur vor, was im gezeigten Bestandsprofil tatsächlich Masse hat. Eine Kachel, die auf niemanden zutrifft, ist wertlos.',
  '- Wiederhole keine der bereits vorhandenen Kacheln, auch nicht unter anderem Namen.',
  '- Der Ertrag ist eine realistische Vermittlerprovision, nicht das Finanzierungsvolumen.',
  '- ertrag.basis ist ENTWEDER ein Feldname aus dem Lexikon ODER ein leerer String.',
  '  Für einen festen Betrag je Treffer: basis="" und pauschale=<EUR>. Schreibe niemals',
  '  ein Wort wie "pauschale" in basis — das ist kein Feld.',
  '',
  'Titel: höchstens ' + GRENZEN.titelMax + ' Zeichen, deutsch, konkret (kein Marketing).',
  'Unterschrift: höchstens ' +
    GRENZEN.unterschriftMax +
    ' Zeichen — sagt dem Berater, was er TUN soll.',
  'Begründung: warum diese Option im Bestand steckt, mit Bezug auf die gezeigten Zahlen.'
].join('\n');

/** Lexikon in der knappen Form, die in den Prompt geht. */
function lexikonFuerPrompt() {
  return FELD_LEXIKON.map((f) => ({
    feld: f.feld,
    art: f.art,
    einheit: f.einheit ?? '',
    beschreibung: f.beschreibung,
    erlaubteOperatoren: OPERATOREN[f.art] ?? []
  }));
}

/**
 * Alle Kacheln, die es schon gibt — fester Katalog UND gespeicherte KI-Kacheln
 * (auch verworfene). Geht als „nicht noch einmal" in den Prompt.
 */
function vorhandeneBeschreiben(kiKacheln) {
  const fest = KACHEL_KATALOG.map((k) => `${k.titel} — ${k.unterschrift}`);
  const ki = (kiKacheln ?? []).map(
    (k) =>
      `${k.titel} — ${k.unterschrift}${k.status === 'verworfen' ? ' [vom Berater abgelehnt]' : ''}`
  );

  return [...fest, ...ki];
}

/**
 * Einen Entdeckungslauf ausführen.
 *
 * @param {{orgId:string, orgOid:object, konto?:object, weitereOrgIds?:string[],
 *          quelle?:string, maxNeu?:number}} opt
 * @returns {Promise<{ok:boolean, status?:number, fehler?:string, neu:Array,
 *                    geprueft:number, abgelehnt:Array, faelle:number}>}
 */
export async function fuehreEntdeckungAus({
  orgId,
  orgOid,
  konto,
  weitereOrgIds = [],
  quelle = 'manuell',
  maxNeu = MAX_NEU
}) {
  const jetzt = new Date();
  await verbinde();

  // ── Bestand + bereits bekannte Kacheln ─────────────────────────────────────
  const [bestand, bekannte] = await Promise.all([
    ladeAlleCaseVoll(orgId, { limit: MAX_FAELLE, konto, weitereOrgIds }),
    KiKachelModell.find({ orgId: orgOid }).lean()
  ]);

  const aktive = bekannte.filter((k) => k.status === 'aktiv');
  if (aktive.length >= MAX_AKTIV) {
    return {
      ok: true,
      neu: [],
      geprueft: 0,
      abgelehnt: [],
      faelle: bestand.faelle.length,
      hinweis: `Es sind bereits ${aktive.length} KI-Kacheln aktiv (Höchstzahl ${MAX_AKTIV}). Verwirf eine, um Platz zu schaffen.`
    };
  }

  if (!bestand.faelle.length) {
    return {
      ok: true,
      neu: [],
      geprueft: 0,
      abgelehnt: [],
      faelle: 0,
      hinweis: 'Kein Vorgang im Zugriff — ohne Bestand gibt es nichts zu entdecken.'
    };
  }

  // ── Profil bilden (hier verlässt KEIN Personendatum das Haus) ───────────────
  const kennzahlen = [];
  for (const fall of bestand.faelle) {
    try {
      kennzahlen.push(kennzahlenAusFall(fall, jetzt));
    } catch {
      // Ein Fall, dessen Kennzahlen nicht bildbar sind, fehlt im Profil —
      // das verzerrt weniger, als ihn mit Nullen aufzufüllen.
    }
  }
  const profil = bestandsProfil(kennzahlen);

  const inhalt = JSON.stringify(
    {
      auftrag:
        'Finde bis zu ' +
        maxNeu +
        ' neue Geschäftsoptionen im Bestand, die keine der vorhandenen Kacheln abbildet.',
      bestandsgroesse: bestand.faelle.length,
      feldlexikon: lexikonFuerPrompt(),
      bestandsprofil: profil,
      vorhandeneKacheln: vorhandeneBeschreiben(bekannte),
      grenzen: {
        bedingungenJeKachel: `${GRENZEN.bedingungenMin}–${GRENZEN.bedingungenMax}`,
        faktorMax: GRENZEN.faktorMax,
        pauschaleMaxEUR: GRENZEN.pauschaleMax,
        deckelMaxEUR: GRENZEN.deckelMax
      }
    },
    null,
    1
  );

  const antwort = await kiAufruf({
    aufgabe: 'ki-kachel-entdeckung',
    // 'stark': die Aufgabe ist eine Analyse mit fachlichem Urteil, keine
    // Massen-Extraktion — hier ist das schwächere Modell falsch gespart.
    stufe: 'stark',
    system: SYSTEM_TEXT,
    inhalt,
    schema: ANTWORT_SCHEMA,
    effort: 'medium',
    maxTokens: 4000,
    orgId
  });

  if (!antwort.ok) {
    return {
      ok: false,
      status: antwort.status,
      fehler: antwort.fehler,
      neu: [],
      faelle: bestand.faelle.length
    };
  }

  // ── Vorschläge prüfen, probelaufen lassen, speichern ───────────────────────
  const vorschlaege = Array.isArray(antwort.daten?.kacheln) ? antwort.daten.kacheln : [];
  const vorhandeneKeys = bekannte.map((k) => String(k.key));
  const katalogKeys = KACHEL_KATALOG.map((k) => k.key);
  const neu = [];
  const abgelehnt = [];

  for (const vorschlag of vorschlaege) {
    if (neu.length >= maxNeu) break;
    if (aktive.length + neu.length >= MAX_AKTIV) break;

    const geprueft = pruefeVorschlag(vorschlag, {
      vorhandeneKeys: [...vorhandeneKeys, ...katalogKeys, ...neu.map((n) => n.key)]
    });
    if (!geprueft.ok) {
      abgelehnt.push({ titel: String(vorschlag?.titel ?? '—'), grund: geprueft.grund });
      continue;
    }

    // Dieselbe Chance unter neuem Namen? Der Vergleich läuft über die Menge der
    // geprüften Felder, nicht über den Titel — Titel lassen sich beliebig neu
    // formulieren, die Bedingungen nicht.
    const dublette = [...bekannte, ...neu].find((k) => gleicheRegel(k, geprueft.regel));
    if (dublette) {
      abgelehnt.push({
        titel: geprueft.regel.titel,
        grund: `Prüft dieselben Felder wie „${dublette.titel}"`
      });
      continue;
    }

    // PROBELAUF gegen den echten Bestand.
    const lauf = werteRegelAus(geprueft.regel, bestand.faelle, jetzt);
    if (!lauf.anzahl) {
      abgelehnt.push({
        titel: geprueft.regel.titel,
        grund: 'Kein Treffer im Bestand — Kachel würde dauerhaft 0 zeigen'
      });
      continue;
    }

    neu.push({
      ...geprueft.regel,
      probelauf: {
        anzahl: lauf.anzahl,
        ertrag: lauf.ertrag,
        faelleGeprueft: bestand.faelle.length,
        gelaufenAm: jetzt
      }
    });
  }

  if (neu.length) {
    await KiKachelModell.insertMany(
      neu.map((k) => ({
        ...k,
        orgId: orgOid,
        status: 'aktiv',
        kiGeneriert: true,
        modell: String(antwort.modell ?? ''),
        quelle
      })),
      // Ein Schlüsselkonflikt (gleichzeitiger Lauf im zweiten Browser) darf den
      // ganzen Lauf nicht verwerfen — die übrigen Kacheln entstehen trotzdem.
      { ordered: false }
    ).catch((e) => {
      console.warn('[kiKachelEntdecker] Teilweise nicht gespeichert:', e?.message);
    });
  }

  return {
    ok: true,
    neu,
    geprueft: vorschlaege.length,
    abgelehnt,
    faelle: bestand.faelle.length,
    modell: String(antwort.modell ?? '')
  };
}

/**
 * Aktive KI-Kacheln eines Mandanten samt frisch gerechneten Zahlen.
 *
 * Die gespeicherten `probelauf`-Werte sind der Stand vom Erzeugen; das
 * Dashboard braucht den HEUTIGEN. Gerechnet wird deshalb über denselben
 * Bestand, den auch die festen Kacheln benutzen.
 *
 * @param {{orgOid:object, faelle:Array<object>, jetzt?:Date}} opt
 */
export async function aktiveKiKachelnMitZahlen({ orgOid, faelle, jetzt = new Date() }) {
  await verbinde();
  const kacheln = await KiKachelModell.find({ orgId: orgOid, status: 'aktiv' })
    .sort({ createdAt: 1 })
    .lean();

  return kacheln.map((k) => {
    const lauf = werteRegelAus(k, faelle, jetzt);

    return {
      key: String(k.key),
      titel: String(k.titel),
      unterschrift: String(k.unterschrift ?? ''),
      zeichen: String(k.zeichen ?? '✨'),
      begruendung: String(k.begruendung ?? ''),
      quelle: 'ki',
      kiGeneriert: true,
      anzahl: lauf.anzahl,
      ertrag: lauf.ertrag,
      dringlichkeit: '',
      beispiele: lauf.treffer.slice(0, 3).map((t) => ({
        titel: t.vorgangsnummer ? `Vorgang ${t.vorgangsnummer}` : '',
        kunde: t.kunde,
        ertrag: t.ertrag
      })),
      erzeugtAm: k.createdAt ? new Date(k.createdAt).toISOString() : '',
      modell: String(k.modell ?? '')
    };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// EasyFin → Europace-Kundenangaben (Baufinanzierung v2) — Port des Export-Teils
// von easyhypo/lib/ep2/mapping.ts.
//
// Doku: https://docs.api.europace.de/baufinanzierung/vorgaenge/kundenangaben-api/
// Die API folgt dem Tolerant-Reader-Pattern: unbekannte Felder werden ignoriert,
// daher wird bestmöglich gemappt und Unbekanntes weggelassen.
//
// Im Antragsturbo wird der Body AUSSCHLIESSLICH als Dry-run-Basis gebraucht
// (Regel-Anwendung + Snapshot). Der Import-Teil (mapKundenangabenToVorschau)
// des Originals ist hier bewusst nicht portiert — er gehört zur EP2-Import-
// strecke, nicht zum Antragsturbo.
// ─────────────────────────────────────────────────────────────────────────────

function clean(o) {
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (v === undefined || v === null || v === '' || (typeof v === 'number' && Number.isNaN(v))) {
      delete o[k];
    } else if (typeof v === 'object' && !Array.isArray(v)) {
      clean(v);
      if (Object.keys(v).length === 0) delete o[k];
    }
  }

  return o;
}

// EasyKredit → Antragsteller-/Kinder-/Finanzform (flacher Bag kreditDaten).
// Endung bewusst ausgeschrieben: so lässt sich die Datei auch direkt in Node
// laden (Assertions-Scripts), nicht nur über den Next-Bundler.
import { kreditVorgangAnreichern } from './kreditDatenBruecke.js';

/**
 * Familienstand → EP2.
 *
 * Die Schlüssel decken BEIDE Quellen ab: den Baufi-Antragsteller und den
 * EasyKredit-Katalog FAMILIENSTAND (moduleNativ/easykredit/konstanten.js Z. 20).
 * Vorher fehlten drei von dessen sieben Werten — „getrennt lebend" traf den
 * Schlüssel „getrennt" nicht, die beiden Partnerschaftsformen fehlten ganz, und
 * alle drei landeten still auf `undefined`.
 */
const FAMILIENSTAND_HIN = {
  ledig: 'LEDIG',
  verheiratet: 'VERHEIRATET',
  geschieden: 'GESCHIEDEN',
  verwitwet: 'VERWITWET',
  getrennt: 'GETRENNT_LEBEND',
  'getrennt lebend': 'GETRENNT_LEBEND',
  'eheähnliche lebensgemeinschaft': 'EHEAEHNLICHE_LEBENSGEMEINSCHAFT',
  'eingetragene lebenspartnerschaft': 'EINGETRAGENE_LEBENSPARTNERSCHAFT'
};

/** Familienstand tolerant nachschlagen (Groß-/Kleinschreibung, Leerraum). */
function familienstandHin(wert) {
  const k = String(wert ?? '')
    .trim()
    .toLowerCase();

  return k ? FAMILIENSTAND_HIN[k] : undefined;
}

function beschaeftigungTyp(art) {
  const a = (art ?? '').toLowerCase();
  if (!a) return undefined;
  // 'arbeitslos' MUSS vor 'arbeiter' stehen — sonst würde „Arbeitsloser" über
  // die Teilzeichenkette als ARBEITER durchgehen.
  if (a.includes('arbeitslos')) return 'ARBEITSLOSER';
  if (a.includes('beamt')) return 'BEAMTER';
  if (a.includes('selbst')) return 'SELBSTSTAENDIGER';
  if (a.includes('freiberuf')) return 'FREIBERUFLER';
  if (a.includes('rentner') || a.includes('pension')) return 'RENTNER';
  if (a.includes('arbeitslos')) return 'ARBEITSLOSER';
  if (a.includes('hausfrau') || a.includes('hausmann')) return 'HAUSFRAU';
  if (a.includes('arbeiter')) return 'ARBEITER';

  return 'ANGESTELLTER';
}

/** Telefonnummer in Vorwahl/Nummer aufteilen (EP2-Modell), bestmöglich. */
function telefon(tel) {
  const t = (tel ?? '').replace(/[^\d+ /-]/g, '').trim();
  if (!t) return undefined;
  const m = t.match(/^(\+49\s?\d{2,5}|0\d{2,5})[\s/-]+(.+)$/);
  if (m) return { vorwahl: m[1].replace(/\s/g, ''), nummer: m[2].replace(/[\s/-]/g, '') };
  const nur = t.replace(/[\s/-]/g, '');
  if (nur.startsWith('01') && nur.length >= 10)
    return { vorwahl: nur.slice(0, 4), nummer: nur.slice(4) };
  if (nur.startsWith('0') && nur.length >= 9)
    return { vorwahl: nur.slice(0, 4), nummer: nur.slice(4) };

  return { nummer: nur };
}

function kundeAusAntragsteller(a) {
  const beschTyp = beschaeftigungTyp(a.beschaeftigungsart);
  const beschaeftigung = beschTyp
    ? clean({
        '@type': beschTyp,
        beruf: a.beruf,
        ...(beschTyp === 'ANGESTELLTER' || beschTyp === 'ARBEITER' || beschTyp === 'BEAMTER'
          ? {
              beschaeftigungsverhaeltnis: clean({
                // inDeutschland aus der Akte (Pro „Arbeitgeber in Deutschland");
                // ohne Angabe wie bisher true.
                arbeitgeber: a.arbeitgeberName
                  ? { name: a.arbeitgeberName, inDeutschland: a.arbeitgeberInDeutschland !== false }
                  : undefined,
                beschaeftigtSeit: a.arbeitgeberSeit || undefined
              })
            }
          : {}),
        ...(beschTyp === 'SELBSTSTAENDIGER' || beschTyp === 'FREIBERUFLER'
          ? {
              selbststaendigSeit: a.selbststaendigSeit || undefined,
              firma: a.firma ? { name: a.firma } : undefined
            }
          : {})
      })
    : undefined;

  return clean({
    externeKundenId: a.kundeId ? String(a.kundeId) : undefined,
    personendaten: {
      person: { vorname: a.vorname, nachname: a.nachname },
      geburtsdatum: a.geburtsdatum || undefined,
      staatsangehoerigkeit: a.staatsangehoerigkeit || undefined,
      familienstand: familienstandHin(a.familienstand)
    },
    wohnsituation: {
      anschrift: clean({ strasse: a.strasse, hausnummer: a.hausnr, plz: a.plz, ort: a.ort }),
      wohnhaftSeit: a.wohnhaftSeit || undefined
    },
    finanzielles: clean({
      beschaeftigung,
      einkommenNetto: a.nettoeinkommen ?? undefined
    }),
    kontakt: clean({ email: a.email || undefined, telefonnummer: telefon(a.telefon) })
  });
}

const OBJEKTART_HIN = [
  [/eigentumswohnung|etw|wohnung/i, 'EIGENTUMSWOHNUNG'],
  [/mehrfamilien/i, 'MEHRFAMILIENHAUS'],
  [/doppelhaus/i, 'DOPPELHAUSHAELFTE'],
  [/reihen/i, 'REIHENHAUS'],
  [/zweifamilien/i, 'ZWEIFAMILIENHAUS'],
  [/grundst/i, 'GRUNDSTUECK']
];

function immobilieZuFinanzierungsobjekt(im) {
  if (!im) return undefined;
  let typ = 'EINFAMILIENHAUS';
  for (const [rx, t] of OBJEKTART_HIN) {
    if (rx.test(String(im.objektart ?? ''))) {
      typ = t;
      break;
    }
  }
  const nutzungsart =
    im.nutzung === 'vermietet'
      ? clean({ '@type': 'VERMIETET', mieteinnahmenKaltMonatlich: im.mieteinnahmen || undefined })
      : im.nutzung === 'beides'
        ? clean({
            '@type': 'TEILVERMIETET',
            mieteinnahmenKaltMonatlich: im.mieteinnahmen || undefined
          })
        : { '@type': 'EIGENGENUTZT' };

  return clean({
    immobilie: {
      adresse: clean({ strasse: im.strasse, hausnummer: im.hausnr, plz: im.plz, ort: im.ort }),
      typ: {
        '@type': typ,
        gebaeude: clean({
          baujahr: im.baujahr ?? undefined,
          nutzung: { wohnen: clean({ gesamtflaeche: im.flaeche ?? undefined, nutzungsart }) }
        })
      }
    }
  });
}

function bestehendeDarlehen(darlehen) {
  return darlehen.map((d) =>
    clean({
      '@type': 'ANNUITAETENDARLEHEN',
      darlehensgeber: d.geber ? { name: d.geber } : undefined,
      restschuld: d.restschuldAbloese ?? d.restschuldAktuell ?? undefined,
      sollZins: d.sollzins ?? undefined,
      rateMonatlich: d.rate ?? undefined,
      zinsbindungEndetAm: d.bindEnd || undefined,
      grundschuld: d.grundschuld ?? undefined
    })
  );
}

function finanzierungszweck(full, objekt) {
  const kaufpreis = objekt?.kaufpreis ?? objekt?.marktwert;
  const darlehen = full?.darlehen ?? [];
  switch (String(full?.zweck)) {
    case 'Neubau':
      return clean({ '@type': 'NEUBAU', herstellungskosten: kaufpreis });
    case 'Anschlussfinanzierung':
    case 'Umschuldung':
      return clean({
        '@type': 'ANSCHLUSSFINANZIERUNG',
        bestehendeDarlehen: bestehendeDarlehen(darlehen)
      });
    case 'Modernisierung':
    case 'Modernisieren':
      return clean({ '@type': 'MODERNISIERUNG_UMBAU_ANBAU' });
    case 'Kapitalbeschaffung':
      return clean({ '@type': 'KAPITALBESCHAFFUNG' });
    default:
      return clean({ '@type': 'KAUF', kaufpreis });
  }
}

/** Zahl aus EasyKredit-kreditDaten (Mixed) bestmöglich extrahieren. */
function kreditZahl(kd, keys) {
  if (!kd) return undefined;
  for (const k of keys) {
    const v = kd[k];
    const n =
      typeof v === 'string' ? Number(v.replace(/[.\s€]/g, '').replace(',', '.')) : Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }

  return undefined;
}

/**
 * Datenkontext des EP2-Accounts — identische Semantik wie lib/ep2/client.ts:
 * live → 'ECHT_GESCHAEFT', sonst 'TEST_MODUS'.
 * Im Antragsturbo wird der Dry-run-Account bewusst auf 'test' fixiert.
 */
export function datenKontext(account) {
  return account?.environment === 'live' ? 'ECHT_GESCHAEFT' : 'TEST_MODUS';
}

/**
 * Vollständiger Export-Body für POST/PUT /kundenangaben.
 *
 * @param {object} full    Voll-Aggregat des Vorgangs
 * @param {{name?:string, partnerId?:string, environment?:string}} account
 */
export function mapCaseToKundenangaben(fallRoh, account) {
  // EasyKredit hält Person/Kinder/Finanzen flach in kreditDaten statt in den
  // Collections, aus denen dieses Mapping liest. kreditVorgangAnreichern()
  // übersetzt das einmalig — ohne diesen Schritt ging ein Ratenkredit-Vorgang
  // mit leerem Haushalt und ohne Betrag nach EP2.
  const full =
    fallRoh?.modul === 'kredit' ? kreditVorgangAnreichern(fallRoh) : (fallRoh ?? undefined);

  const antragsteller = (full?.antragsteller ?? []).slice(0, 2);
  const kinder = full?.kinder ?? [];
  const immobilien = full?.immobilien ?? [];
  const objekt = immobilien.find((i) => i.typ === 'wunsch') ?? immobilien[0];
  const kreditDaten = full?.kreditDaten;

  const haushalt = clean({
    kunden: antragsteller.map(kundeAusAntragsteller),
    kinder: kinder.length
      ? kinder.map((k) =>
          clean({
            name: k.name,
            geburtsdatum: k.geburtsdatum || undefined,
            kindergeldWirdBezogen: k.kindergeld
          })
        )
      : undefined,
    finanzielleSituation: clean({
      vermoegen:
        (full?.bankguthaben ?? 0) > 0
          ? { summeBankUndSparguthaben: { guthaben: full.bankguthaben } }
          : undefined
    })
  });

  const zweck = finanzierungszweck(full, objekt);
  // Kreditbetrag: das Formular speichert ihn als `kreditsumme` (FinanzBedarf.jsx
  // Z. 106) — dieser Name fehlte in der Suchliste unten, weshalb der Betrag EP2
  // nie erreichte. Fällt er aus, greift der Gesamtbedarf (abzulösende Kredite +
  // sonstiger Bedarf); erst danach die historischen Feldnamen.
  const wunsch = full?.finanzierungswunsch;
  const wunschbetrag =
    full?.modul === 'kredit'
      ? (wunsch?.kreditbetrag ??
        wunsch?.gesamtbedarf ??
        kreditZahl(kreditDaten, [
          'kreditsumme',
          'finanzierungsbedarf',
          'wunschbetrag',
          'kreditbetrag',
          'betrag',
          'darlehensbetrag'
        ]))
      : undefined;

  const finanzierungsbedarf = clean({
    finanzierungszweck: zweck,
    finanzierungsbausteine: wunschbetrag
      ? [
          clean({
            '@type': 'ANNUITAETENDARLEHEN',
            darlehensbetrag: wunschbetrag,
            // Laufzeit bzw. Wunschrate aus dem Finanzbedarf — das Formular führt
            // je nach Vorgabe genau eines der beiden Felder.
            ...(wunsch?.laufzeitMonate ? { laufzeitInMonaten: wunsch.laufzeitMonate } : {}),
            ...(wunsch?.rateWunsch ? { rateMonatlich: wunsch.rateWunsch } : {})
          })
        ]
      : undefined
  });

  return clean({
    importMetadaten: clean({
      datenkontext: datenKontext(account),
      externeVorgangsId: full?.vorgangsnummer,
      importquelle: 'EasyFin Suite',
      betreuung: account?.partnerId
        ? { kundenbetreuer: account.partnerId, bearbeiter: account.partnerId }
        : undefined
    }),
    kundenangaben: {
      haushalte: [haushalt],
      finanzierungsobjekt: immobilieZuFinanzierungsobjekt(objekt),
      finanzierungsbedarf
    }
  });
}

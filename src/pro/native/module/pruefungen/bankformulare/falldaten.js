// ─────────────────────────────────────────────────────────────────────────────
// Bankformulare (Welle 1) — der gemeinsame WORTSCHATZ aller Zuordnungen.
//
// Jedes beschreibbare Bankformular (public/formulare/banken/<id>.pdf) hat eine
// Zuordnungsdatei (<id>.json), die PDF-Feldnamen auf Schlüssel dieses
// Wortschatzes abbildet — z. B. „Name_AS1" → `at1.nachname`. Es gibt EINE
// Lesestelle für alle Formulare; sie stützt sich auf die bestehenden, geprüften
// Mappings (sparkassenSelbstauskunft, sparkassenQuellen, bestandsImmobilien),
// damit Selbstauskunft, Vermögen und Verbindlichkeiten überall dieselben Werte
// tragen.
//
// GRUNDREGEL: nichts raten. Fehlt eine Angabe, ist der Schlüssel leer und die
// Befüllung meldet ihn als Lücke (mit dem Klartext aus WORTSCHATZ).
//
// Zahlen bleiben hier ROH (Number). Formatiert wird erst bei der Befüllung nach
// der Vorgabe in der Zuordnung (euro, euroGanz, zahl, prozent, datum).
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../../feldWerkzeuge';
import { datumDe } from '../../dokumente-abschluss/selbstauskunftDaten';
import { verbindlichkeitsZeilen } from '../sparkassenAnlagen';
import { finanzierungsobjekt, FO_WORTSCHATZ } from './finanzierungsobjekt';
import {
  AT1,
  AT2,
  bestandsImmobilien,
  institutKlartext,
  objektEigentuemer,
  sparkassenQuellen,
  sparkassenSelbstauskunft
} from '../sparkassenFormular';

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());
const zahl = (v) => {
  const n = Number(String(v ?? '').replace(',', '.'));

  return Number.isFinite(n) && n !== 0 ? n : '';
};
const ausFeldern = (obj, felder) => {
  for (const f of felder) {
    const w = obj?.[f];
    if (w !== undefined && w !== null && String(w).trim() !== '') return w;
  }

  return '';
};
const istJa = (v) => v === true || ['ja', 'true', '1', 'j'].includes(txt(v).toLowerCase());
const heute = () =>
  new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

/**
 * Klartext je Schlüssel — Grundlage für Lückenmeldungen und die Anleitung der
 * Zuordnungsdateien. `[]` kennzeichnet Listen; ihre Zeilenfelder stehen mit
 * Punkt dahinter (z. B. `objekt.einheiten[].mieter`).
 */
export const WORTSCHATZ = {
  heute: 'Tagesdatum (TT.MM.JJJJ)',
  ortDatum: 'Ort (Wohnort AT1), Datum',
  'anzahl.antragsteller': 'Anzahl Antragsteller (1/2)',
  ...Object.fromEntries(
    [1, 2].flatMap((n) =>
      Object.entries({
        anrede: 'Anrede (Herr/Frau)',
        vorname: 'Vorname',
        nachname: 'Nachname',
        name: 'Name „Nachname, Vorname"',
        vollname: 'Name „Vorname Nachname"',
        geburtsdatum: 'Geburtsdatum',
        geburtsname: 'Geburtsname',
        geburtsort: 'Geburtsort',
        staatsangehoerigkeit: 'Staatsangehörigkeit',
        strasse: 'Straße und Hausnummer',
        plz: 'PLZ',
        ort: 'Wohnort',
        plzOrt: 'PLZ und Ort',
        anschrift: 'Anschrift einzeilig',
        wohnhaftSeit: 'wohnhaft seit',
        telefon: 'Telefon',
        email: 'E-Mail',
        familienstand: 'Familienstand (ledig/verheiratet/…)',
        gueterstand: 'Güterstand',
        berufsstellung: 'Berufsstellung',
        beruf: 'ausgeübter Beruf',
        arbeitgeber: 'Arbeitgeber',
        arbeitgeberOrt: 'Arbeitgeber Ort',
        beschaeftigtSeit: 'beschäftigt seit',
        befristet: 'befristet (Ja/Nein)',
        nettoMonat: 'Nettoeinkommen monatlich',
        nebeneinkommen: 'Nebeneinkünfte monatlich (anrechenbar)',
        rente: 'Rente/Pension monatlich (statt Gehalt)',
        steuerId: 'Steuer-ID',
        kinderAnzahl: 'Anzahl Kinder im Haushalt'
      }).map(([k, v]) => [`at${n}.${k}`, `AT${n}: ${v}`])
    )
  ),
  'haushalt.kindergeld': 'Kindergeld monatlich',
  'haushalt.mieteinnahmen': 'Mieteinnahmen (kalt) monatlich, alle Objekte',
  'haushalt.einnahmenSumme': 'Summe monatlicher Einnahmen',
  'haushalt.lebenshaltung': 'Lebenshaltungskosten monatlich',
  'haushalt.warmmiete': 'Warmmiete monatlich',
  'haushalt.ratenkredite': 'Raten Konsumkredite monatlich',
  'haushalt.leasing': 'Leasing/Kfz-Kredite monatlich',
  'haushalt.immoRaten': 'Raten Immobiliendarlehen monatlich',
  'haushalt.bausparRaten': 'Raten Bauspardarlehen monatlich',
  'haushalt.unterhalt': 'Unterhaltszahlungen monatlich',
  'haushalt.pkv': 'Private Krankenversicherung monatlich',
  'haushalt.versicherungen': 'Sonstige Versicherungen monatlich',
  'haushalt.ausgabenSumme': 'Summe monatlicher Ausgaben',
  'haushalt.frei': 'Freies Einkommen monatlich',
  'konto.institut': 'Hauptbankverbindung (Institut)',
  'konto.iban': 'Hauptbankverbindung (IBAN)',
  'kinder[]': 'Kinder',
  'kinder[].name': 'Kind: Name',
  'kinder[].geburtsdatum': 'Kind: Geburtsdatum',
  'vermoegen[]': 'Vermögenspositionen (Guthaben, Bauspar, Depot, LV, Sonstiges)',
  'vermoegen[].art': 'Vermögen: Art',
  'vermoegen[].institut': 'Vermögen: Institut/Gesellschaft',
  'vermoegen[].vertragsnummer': 'Vermögen: Konto-/Vertragsnummer',
  'vermoegen[].betrag': 'Vermögen: Guthaben/Wert/Rückkaufswert',
  'vermoegen[].bausparsumme': 'Vermögen: Bausparsumme',
  'vermoegen[].beitrag': 'Vermögen: monatl. Sparrate/Beitrag',
  'vermoegen[].beginn': 'Vermögen: Vertragsbeginn',
  'vermoegen[].zuteilung': 'Vermögen: Zuteilung',
  'vermoegen[].inhaber': 'Vermögen: Inhaber',
  'summe.vermoegen': 'Summe aller Vermögenspositionen',
  'summe.guthaben': 'Summe Bank-/Bausparguthaben und Depots',
  'absicherung[]': 'Lebens-/Risikoversicherungen',
  'absicherung[].art': 'Absicherung: Art',
  'absicherung[].gesellschaft': 'Absicherung: Gesellschaft',
  'absicherung[].summe': 'Absicherung: Versicherungssumme',
  'absicherung[].beitrag': 'Absicherung: monatl. Beitrag',
  'verbindlichkeiten[]': 'Alle Verbindlichkeiten (Immobiliendarlehen zuerst, dann Kredite)',
  'verbindlichkeiten[].kreditnehmer': 'Verbindlichkeit: Kreditnehmer',
  'verbindlichkeiten[].glaeubiger': 'Verbindlichkeit: Kreditgeber',
  'verbindlichkeiten[].art': 'Verbindlichkeit: Art',
  'verbindlichkeiten[].zweck': 'Verbindlichkeit: Verwendungszweck',
  'verbindlichkeiten[].betrag': 'Verbindlichkeit: ursprünglicher Betrag/Limit',
  'verbindlichkeiten[].restschuld': 'Verbindlichkeit: Restschuld',
  'verbindlichkeiten[].zins': 'Verbindlichkeit: Sollzins %',
  'verbindlichkeiten[].tilgung': 'Verbindlichkeit: Tilgung %',
  'verbindlichkeiten[].zinsbindungBis': 'Verbindlichkeit: Zinsbindung bis',
  'verbindlichkeiten[].laufzeitEnde': 'Verbindlichkeit: Laufzeitende',
  'verbindlichkeiten[].rate': 'Verbindlichkeit: monatliche Rate',
  'verbindlichkeiten[].sicherheiten': 'Verbindlichkeit: Sicherheiten',
  'verbindlichkeiten[].immobilie': 'Verbindlichkeit: zugehöriges Objekt (Anschrift)',
  'summe.restschuld': 'Summe Restschulden',
  'summe.raten': 'Summe monatlicher Raten',
  'immobilien[]': 'Alle Bestandsimmobilien',
  objekt: 'Das Objekt des Formulars (bei Formularen „je Objekt")',
  ...Object.fromEntries(
    Object.entries({
      anschrift: 'Anschrift einzeilig',
      strasse: 'Straße und Hausnummer',
      plz: 'PLZ',
      ort: 'Ort',
      plzOrt: 'PLZ und Ort',
      art: 'Objektart',
      eigentuemer: 'Eigentümer',
      baujahr: 'Baujahr',
      marktwert: 'Verkehrswert/Marktwert',
      wohnflaeche: 'Wohnfläche m²',
      grundflaeche: 'Grundstücksfläche m²',
      nutzung: 'Nutzung (eigengenutzt/vermietet/teilvermietet)',
      eigengenutzt: 'eigengenutzt (Ja/Nein)',
      vermietet: 'vermietet (Ja/Nein)',
      mieteMonat: 'Nettokaltmiete monatlich (Objekt gesamt)',
      mieteJahr: 'Nettokaltmiete jährlich',
      nebenkostenMonat: 'NK-Vorauszahlung monatlich (Summe Einheiten)',
      gewerblichMonat: 'davon gewerbliche Miete monatlich',
      wohnMonat: 'davon Wohnungsmiete monatlich',
      einheitenAnzahl: 'Anzahl Einheiten',
      flaecheSumme: 'Summe Mietfläche der Einheiten',
      restschuld: 'Restschuld der Objektdarlehen',
      darlehensgeber: 'Darlehensgeber der Objektdarlehen',
      rate: 'Monatsrate der Objektdarlehen',
      'einheiten[]': 'Mieteinheiten des Objekts',
      'einheiten[].nr': 'Einheit: Nr.',
      'einheiten[].bezeichnung': 'Einheit: Bezeichnung/Nutzung',
      'einheiten[].lage': 'Einheit: Lage/Stockwerk',
      'einheiten[].mieter': 'Einheit: Mieter (oder „Leerstand")',
      'einheiten[].flaeche': 'Einheit: Fläche m²',
      'einheiten[].seit': 'Einheit: Mietbeginn',
      'einheiten[].bis': 'Einheit: befristet bis',
      'einheiten[].kaltmiete': 'Einheit: Nettokaltmiete monatlich',
      'einheiten[].nebenkosten': 'Einheit: NK-Vorauszahlung monatlich',
      'einheiten[].warmmiete': 'Einheit: Warmmiete monatlich',
      'einheiten[].kaltmieteJahr': 'Einheit: Nettokaltmiete jährlich',
      'einheiten[].proQm': 'Einheit: Miete je m²',
      'einheiten[].wohnung': 'Einheit: Wohnnutzung (Ja/Nein)',
      'einheiten[].gewerblich': 'Einheit: gewerblich (Ja/Nein)',
      'einheiten[].leer': 'Einheit: Leerstand (Ja/Nein)',
      'einheiten[].stellplatz': 'Einheit: mit Stellplatz (Ja/Nein)',
      'einheiten[].moebliert': 'Einheit: möbliert (Ja/Nein)'
    }).map(([k, v]) => [`objekt.${k}`, `Objekt: ${v}`])
  )
};

// Finanzierungsobjekt (Kaufobjekt, Reiter „Immobilie") inkl. EasyFin-Zusatzfelder.
Object.assign(WORTSCHATZ, FO_WORTSCHATZ);

// Zeilenschlüssel der Liste `immobilien` = die Objektfelder (ohne Einheiten).
Object.entries(WORTSCHATZ)
  .filter(([k]) => k.startsWith('objekt.') && !k.includes('einheiten['))
  .forEach(([k, v]) => {
    WORTSCHATZ[`immobilien[].${k.slice(7)}`] = v.replace('Objekt:', 'Immobilie:');
  });

// ── Antragsteller ───────────────────────────────────────────────────────────

const FAMILIENSTAND_KLAR = {
  LEDIG: 'ledig',
  VERHEIRATET: 'verheiratet',
  VERWITWET: 'verwitwet',
  GESCHIEDEN: 'geschieden',
  GETRENNT_LEBEND: 'getrennt lebend',
  LEBENSGEMEINSCHAFT: 'Lebensgemeinschaft',
  EINGETRAGENE_LEBENSPARTNERSCHAFT: 'eingetragene Lebenspartnerschaft'
};

function antragsteller(daten, basis, nr, spk) {
  const g = (rest) => txt(liesPfad(daten, `${basis}.${rest}`));
  const w = spk.werte;
  const vorname = w[`VORNAME${nr}`] ?? '';
  const nachname = w[`NAME${nr}`] ?? '';
  const strasse = w[`STRNR${nr}`] ?? '';
  const plz = w[`PLZ${nr}`] ?? '';
  const ort = w[`LKZ${nr}`] ?? '';
  const rente = zahl(w[`EINNAHMEN_RENTE${nr}`]);
  const gehalt = zahl(w[`EINNAHMEN_GEHALT${nr}`]);

  return {
    anrede: w[`ANREDE${nr}HERRFRAU`] ?? '',
    vorname,
    nachname,
    name: [nachname, vorname].filter(Boolean).join(', '),
    vollname: [vorname, nachname].filter(Boolean).join(' '),
    geburtsdatum: w[`GEBDATUM${nr}`] ?? '',
    geburtsname: g('personData.birthName') || g('personData.person.birthName'),
    geburtsort: g('personData.birthPlace') || g('personData.placeOfBirth'),
    staatsangehoerigkeit: w[`STAATSANG${nr}`] ?? '',
    strasse,
    plz,
    ort,
    plzOrt: [plz, ort].filter(Boolean).join(' '),
    anschrift: [strasse, [plz, ort].filter(Boolean).join(' ')].filter(Boolean).join(', '),
    wohnhaftSeit: datumDe(g('livingSituation.livingSince') || g('livingSituation.since')),
    telefon: w[`TELE${nr}`] ?? '',
    email: g('contactInfo.email') || g('contactInfo.emailAddress'),
    familienstand:
      FAMILIENSTAND_KLAR[g('personData.maritalStatus.@type').toUpperCase()] ??
      (w[`FAMSTAND${nr}`] || ''),
    gueterstand: w[`GUETERSTAND${nr}`] ?? '',
    berufsstellung: w[`BERUFSTELL${nr}`] ?? '',
    beruf: w[`BERUF${nr}`] ?? '',
    arbeitgeber: w[`ARBEITGEBER${nr}`] ?? '',
    arbeitgeberOrt:
      g('financialData.occupation.employmentType.employer.address.ort') ||
      g('financialData.occupation.employer.address.ort'),
    beschaeftigtSeit: w[`ARBEITGEBERSEIT${nr}`] ?? '',
    befristet: w[`ARBEITBEFR${nr}`] ?? '',
    nettoMonat: gehalt || rente,
    nebeneinkommen: zahl(w[`EINNAHMEN_ANDERE${nr}`]),
    rente,
    steuerId: g('personData.taxId') || g('personData.steuerId'),
    kinderAnzahl: nr === 1 ? spk.listen.KINDER.length || '' : ''
  };
}

// ── Objekte und Einheiten ───────────────────────────────────────────────────

const GEWERBLICH = /gewerb|büro|buero|laden|praxis|lager|halle|gastro/i;

/** Einheiten eines Objekts — beide Namensschemata, Zahlen roh. */
export function einheitenVon(objekt) {
  const erfasst = Array.isArray(objekt?.einheiten) ? objekt.einheiten : [];
  if (erfasst.length) {
    return erfasst.map((e, i) => {
      const leer = istJa(e?.leerstand) || txt(e?.status) === 'leer';
      const nr = txt(ausFeldern(e, ['einheitNr', 'nr', 'nummer', 'einheit'])) || String(i + 1);
      const nutzung = txt(ausFeldern(e, ['bezeichnung', 'nutzung', 'nutzungsart', 'art']));
      const kalt = leer
        ? ''
        : zahl(ausFeldern(e, ['sollMieteMonat', 'kaltmiete', 'nettokaltmiete', 'miete']));
      const nk = leer
        ? ''
        : zahl(ausFeldern(e, ['sollNkVorauszahlungMonat', 'nk', 'nebenkosten', 'vorauszahlung']));
      const flaeche = zahl(ausFeldern(e, ['wohnflaeche', 'flaeche', 'mietflaeche']));
      const gewerblich = GEWERBLICH.test(nutzung);

      return {
        nr,
        bezeichnung: nutzung || `Einheit ${nr}`,
        lage: txt(ausFeldern(e, ['lage', 'geschoss', 'etage', 'stockwerk'])),
        mieter: leer ? 'Leerstand' : txt(ausFeldern(e, ['mieterName', 'mieter', 'name'])),
        flaeche,
        seit: datumDe(ausFeldern(e, ['mietbeginn', 'seit', 'beginn'])),
        bis: datumDe(ausFeldern(e, ['befristetBis', 'mietendeBefristet', 'zeitmieteBis'])),
        kaltmiete: kalt,
        nebenkosten: nk,
        warmmiete: kalt || nk ? (Number(kalt) || 0) + (Number(nk) || 0) : '',
        kaltmieteJahr: kalt ? kalt * 12 : '',
        proQm: kalt && flaeche ? Math.round((kalt / flaeche) * 100) / 100 : '',
        wohnung: !gewerblich,
        gewerblich,
        leer,
        stellplatz: istJa(e?.stellplatz),
        moebliert: istJa(e?.moebliert)
      };
    });
  }

  const miete = Number(objekt?.mieteinnahmen) || 0;
  if (!miete) return [];

  // Ohne Einheitenliste: EINE Zeile mit der Gesamtmiete, Mieter bleibt leer.
  return [
    {
      nr: '1',
      bezeichnung: txt(objekt?.objektart),
      lage: '',
      mieter: '',
      flaeche: zahl(objekt?.wohnflaeche),
      seit: '',
      bis: '',
      kaltmiete: miete,
      nebenkosten: '',
      warmmiete: '',
      kaltmieteJahr: miete * 12,
      proQm: zahl(objekt?.wohnflaeche) ? Math.round((miete / objekt.wohnflaeche) * 100) / 100 : '',
      wohnung: true,
      gewerblich: false,
      leer: false,
      stellplatz: false,
      moebliert: false,
      ausGesamtmiete: true
    }
  ];
}

function objektDaten(daten, objekt, darlehen) {
  const strasse = [txt(objekt?.str), txt(objekt?.nr)].filter(Boolean).join(' ');
  const plz = txt(objekt?.plz);
  const ort = txt(objekt?.ort);
  const einheiten = einheitenVon(objekt);
  const summe = (feld, filter = () => true) =>
    einheiten.filter(filter).reduce((s, e) => s + (Number(e[feld]) || 0), 0);
  const mieteMonat = einheiten.length ? summe('kaltmiete') : Number(objekt?.mieteinnahmen) || 0;
  const eigene = darlehen.filter((d) => d?.immoId && d.immoId === objekt?.id);
  const restschuld = eigene.reduce(
    (s, d) => s + (Number(ausFeldern(d, ['restschuldAktuell', 'restschuld'])) || 0),
    0
  );
  const vermietet = mieteMonat > 0;
  const leer = einheiten.filter((e) => e.leer).length;

  return {
    id: objekt?.id,
    anschrift: [strasse, [plz, ort].filter(Boolean).join(' ')].filter(Boolean).join(', '),
    strasse,
    plz,
    ort,
    plzOrt: [plz, ort].filter(Boolean).join(' '),
    art: txt(objekt?.objektart),
    eigentuemer: objektEigentuemer(daten, objekt),
    baujahr: txt(objekt?.baujahr),
    marktwert: zahl(objekt?.marktwert),
    wohnflaeche: zahl(objekt?.wohnflaeche),
    grundflaeche: zahl(objekt?.grundflaeche),
    nutzung: !vermietet ? 'eigengenutzt' : leer || einheiten.length > 1 ? 'vermietet' : 'vermietet',
    eigengenutzt: !vermietet,
    vermietet,
    mieteMonat: zahl(mieteMonat),
    mieteJahr: zahl(mieteMonat * 12),
    nebenkostenMonat: zahl(summe('nebenkosten')),
    gewerblichMonat: zahl(summe('kaltmiete', (e) => e.gewerblich)),
    wohnMonat: zahl(summe('kaltmiete', (e) => !e.gewerblich)),
    einheitenAnzahl: einheiten.length || '',
    flaecheSumme: zahl(summe('flaeche')),
    restschuld: zahl(restschuld),
    darlehensgeber: eigene
      .map((d) => institutKlartext(ausFeldern(d, ['geber', 'glaeubiger', 'bank', 'institut'])))
      .filter(Boolean)
      .join(' / '),
    rate: zahl(eigene.reduce((s, d) => s + (Number(d?.rate) || 0), 0)),
    einheiten
  };
}

// ── Vermögen / Absicherung / Verbindlichkeiten ──────────────────────────────

function vermoegenZeilen(quellen, at1Name) {
  const zeilen = [];
  const nimm = (art, pos, betragFeld, extra = {}) => {
    const betrag = Number(pos?.[betragFeld]) || 0;
    if (betrag <= 0) return;
    zeilen.push({
      art,
      institut: institutKlartext(
        txt(
          ausFeldern(pos, [
            'institut',
            'bank',
            'gesellschaft',
            'gv',
            'firma',
            'bezeichnung',
            'beschr',
            'name'
          ])
        )
      ),
      vertragsnummer: txt(
        ausFeldern(pos, ['iban', 'kontonummer', 'vertragsnummer', 'depotnummer', 'nummer', 'vsn'])
      ),
      betrag,
      bausparsumme: '',
      beitrag: '',
      beginn: '',
      zuteilung: '',
      inhaber: txt(ausFeldern(pos, ['inhaber'])) || at1Name,
      ...extra
    });
  };
  (quellen.bankKonten ?? []).forEach((k) => nimm('Bankguthaben', k, 'saldo'));
  (quellen.bausparVertraege ?? []).forEach((b) =>
    nimm('Bausparguthaben', b, 'stand', {
      bausparsumme: zahl(ausFeldern(b, ['summe', 'bausparsumme', 'bsSumme'])),
      beitrag: zahl(ausFeldern(b, ['beitrag', 'sparrate'])),
      beginn: datumDe(ausFeldern(b, ['beginn', 'vertragsbeginn'])),
      zuteilung: datumDe(ausFeldern(b, ['zuteilung', 'zuteilungsdatum']))
    })
  );
  (quellen.depotVermoegen ?? []).forEach((d) => nimm('Wertpapiere/Fonds', d, 'marktwert'));
  (quellen.lvVertraege ?? []).forEach((l) =>
    nimm('Lebens-/Rentenversicherung', l, 'rkw', {
      beitrag: zahl(ausFeldern(l, ['beitrag', 'rate'])),
      beginn: datumDe(ausFeldern(l, ['beginn', 'vertragsbeginn']))
    })
  );
  (quellen.sachwertVermoegen ?? []).forEach((s) => nimm('Sonstige Vermögenswerte', s, 'marktwert'));

  return zeilen;
}

// ── Hauptfunktion ───────────────────────────────────────────────────────────

/**
 * Alle Falldaten im Wortschatz der Bankformulare.
 *
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {object} Baum: at1, at2, haushalt, konto, kinder[], vermoegen[],
 *   absicherung[], verbindlichkeiten[], immobilien[], summe, heute, ortDatum
 */
export function falldaten(daten) {
  const spk = sparkassenSelbstauskunft(daten);
  const w = spk.werte;
  const quellen = sparkassenQuellen(daten);
  const at2Da = !!liesPfad(daten, `${AT2}.personData`);
  const at1 = antragsteller(daten, AT1, 1, spk);
  const at2 = at2Da ? antragsteller(daten, AT2, 2, spk) : {};

  const immobilien = bestandsImmobilien(daten).map((o) =>
    objektDaten(daten, o, quellen.immoDarlehen ?? [])
  );
  const vermoegen = vermoegenZeilen(quellen, at1.name);
  const verbindlichkeiten = verbindlichkeitsZeilen(daten, quellen).map((z) => {
    const objekt = z.immoId ? immobilien.find((o) => o.id === z.immoId) : null;

    return {
      kreditnehmer: z.kreditnehmer,
      glaeubiger: z.geber,
      art: z.herkunft === 'darlehen' ? 'Immobiliendarlehen' : z.zweck,
      zweck: z.zweck,
      betrag: zahl(z.limit),
      restschuld: zahl(z.restschuld),
      zins: zahl(z.zins),
      tilgung: zahl(z.tilgung),
      zinsbindungBis: z.zinsbindung,
      laufzeitEnde: z.laufzeitende,
      rate: zahl(z.rate),
      sicherheiten: z.sicherheiten,
      immobilie: objekt?.anschrift ?? ''
    };
  });
  const absicherung = (spk.listen.ABSICHERUNG ?? []).map((a) => ({
    art: a.PRODUKT2,
    gesellschaft: a.GESELLSCHAFT2,
    summe: zahl(a.VERSSUMME2),
    beitrag: zahl(a.MTLBEITRAG2)
  }));
  const kinder = (spk.listen.KINDER ?? []).map((k) => ({
    name: k.NAMEVORNAME,
    geburtsdatum: k.GEBDATUM
  }));

  const n = (k) => zahl(w[k]);
  const summeAus = (liste, feld) => zahl(liste.reduce((s, e) => s + (Number(e[feld]) || 0), 0));

  return {
    fo: finanzierungsobjekt(daten),
    heute: heute(),
    ortDatum: [at1.ort, heute()].filter(Boolean).join(', '),
    anzahl: { antragsteller: at2Da ? '2' : '1' },
    at1,
    at2,
    haushalt: {
      kindergeld: n('EINNAHMEN_KINDERGELD3'),
      mieteinnahmen: n('EINNAHMEN_MIETE3'),
      einnahmenSumme: n('EINNAHMEN_GESAMT'),
      lebenshaltung: n('AUSGABEN_LEBHALTKOSTEN3'),
      warmmiete: n('AUSGABEN_WARMMIETE3'),
      ratenkredite: n('AUSGABEN_RATENKREDIT3'),
      leasing: n('AUSGABEN_AUTOKREDIT3'),
      immoRaten: n('AUSGABEN_IMMODARLEHEN3'),
      bausparRaten: n('AUSGABEN_BAUSPARDARLEHEN3'),
      unterhalt: n('AUSGABEN_UNTERHALT3'),
      pkv: zahl(
        (Number(w.AUSGABEN_PKV1) || 0) +
          (Number(w.AUSGABEN_PKV2) || 0) +
          (Number(w.AUSGABEN_PKV3) || 0)
      ),
      versicherungen: zahl(
        (Number(w.AUSGABEN_VERSICHERUNGEN1) || 0) +
          (Number(w.AUSGABEN_VERSICHERUNGEN2) || 0) +
          (Number(w.AUSGABEN_VERSICHERUNGEN3) || 0)
      ),
      ausgabenSumme: n('AUSGABEN_GESAMT'),
      frei: n('FREIESEINKOMMEN')
    },
    konto: { institut: w.HAUPTKONTOVERB1 ?? '', iban: w.KONTONR1 ?? '' },
    kinder,
    vermoegen,
    absicherung,
    verbindlichkeiten,
    immobilien,
    summe: {
      vermoegen: summeAus(vermoegen, 'betrag'),
      guthaben: summeAus(
        vermoegen.filter(
          (v) => v.art !== 'Lebens-/Rentenversicherung' && v.art !== 'Sonstige Vermögenswerte'
        ),
        'betrag'
      ),
      restschuld: summeAus(verbindlichkeiten, 'restschuld'),
      raten: summeAus(verbindlichkeiten, 'rate')
    }
  };
}

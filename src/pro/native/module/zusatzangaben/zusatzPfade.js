// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben · Pfadauflösung
//
// Drei Dinge, die der reine Punkt-Pfad von FeldKatalog nicht kann und die die
// EP2-Struktur trotzdem verlangt:
//
//  1. PLATZHALTER  {hh} = Haushaltsindex, {at} = firstApplicant|secondApplicant.
//     Das Original kannte nur Haushalt 1 und AT1/AT2 fest — genau die Lücke aus
//     der Spezifikation („weitere Antragsteller-Haushalte bekommen die
//     bankindividuellen Abfragen NICHT"). Hier ist jeder Haushalt wählbar.
//
//  2. PROVIDER-ARRAYS  additional_informationProProduct_provider[] und
//     additionalInformationProProductProvider[] sind Arrays, deren Einträge
//     über '@type' unterschieden werden. Schreibsyntax im Katalog:
//         <arrayPfad>#<@type>.<feldPfad>
//     Der Index wird zur Laufzeit gesucht; existiert der Eintrag noch nicht,
//     zeigt der Pfad auf das Ende des Arrays und '@type' wird beim ersten
//     Schreiben mitgesetzt (typSicherung). Damit bleibt der Diskriminator immer
//     gültig — ein Eintrag ohne '@type' wäre für EP2 wertlos.
//
//  3. SPIEGELPFADE  Dasselbe Fachfeld liegt in EP2 mehrfach (Branche: einmal im
//     ING-Provider, einmal als additionalInfo.industry für MHB). Das
//     Bridge-Audit verlangt Konsolidierung auf EIN Feld; hier gewinnt der
//     kanonische Pfad und schreibt seine Spiegel automatisch mit, statt dass
//     sich zwei Bankgruppen gegenseitig überschreiben.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad, istGefuellt } from '../../feldWerkzeuge';

export const AT_SCHLUESSEL = ['firstApplicant', 'secondApplicant'];

/** {hh}/{at} ersetzen. */
export function ersetzePlatzhalter(pfad, kontext = {}) {
  return String(pfad)
    .replace(/\{hh\}/g, String(kontext.hh ?? 0))
    .replace(/\{at\}/g, String(kontext.at ?? 'firstApplicant'));
}

/**
 * Index eines @type-Eintrags im Provider-Array. Fehlt er, wird das Ende des
 * Arrays zurückgegeben (dort entsteht er beim ersten Schreiben).
 */
export function providerIndex(daten, arrayPfad, typ) {
  const liste = liesPfad(daten, arrayPfad);
  if (!Array.isArray(liste)) return 0;
  const index = liste.findIndex((e) => e && e['@type'] === typ);

  return index >= 0 ? index : liste.length;
}

/**
 * Rohpfad (mit {hh}/{at} und optionalem '#<@type>') in einen echten Punkt-Pfad
 * auf applicantData auflösen.
 *
 * @returns {{ pfad: string, typSicherung: {pfad:string, wert:string}|null }}
 */
export function aufloesePfad(daten, roh, kontext = {}) {
  const ersetzt = ersetzePlatzhalter(roh, kontext);
  const raute = ersetzt.indexOf('#');
  if (raute < 0) return { pfad: ersetzt, typSicherung: null };

  const arrayPfad = ersetzt.slice(0, raute);
  const rest = ersetzt.slice(raute + 1);
  const punkt = rest.indexOf('.');
  const typ = punkt < 0 ? rest : rest.slice(0, punkt);
  const feldPfad = punkt < 0 ? '' : rest.slice(punkt + 1);
  const index = providerIndex(daten, arrayPfad, typ);
  const eintragPfad = `${arrayPfad}.${index}`;

  return {
    pfad: feldPfad ? `${eintragPfad}.${feldPfad}` : eintragPfad,
    typSicherung: { pfad: `${eintragPfad}.@type`, wert: typ }
  };
}

/** Rohpfad eines Feldes innerhalb seiner Gruppe (vor der Auflösung). */
export function rohPfad(gruppe, feld) {
  if (feld.absolut) return feld.pfad;
  if (gruppe.providerTyp && gruppe.providerBasis) {
    return `${gruppe.providerBasis}#${gruppe.providerTyp}.${feld.pfad}`;
  }
  if (gruppe.basis) return `${gruppe.basis}.${feld.pfad}`;

  return feld.pfad;
}

/**
 * Alle Felder einer Gruppe aufgelöst — direkt an FeldKatalog übergebbar.
 * Zusätzlich liefert jede Zeile, was beim Commit sonst noch geschrieben werden
 * muss (Spiegel + '@type'-Sicherung).
 *
 * @param {object} gruppe   Katalog-Gruppe
 * @param {object} daten    applicantData
 * @param {{hh:number, at:string}} kontext
 * @param {'felder'|'haushaltFelder'} schluessel
 */
export function aufgeloesteFelder(gruppe, daten, kontext, schluessel = 'felder') {
  const liste = gruppe[schluessel] ?? [];

  return liste.map((feld) => {
    const { pfad, typSicherung } = aufloesePfad(daten, rohPfad(gruppe, feld), kontext);
    const spiegel = (feld.spiegel ?? [])
      .map((s) => aufloesePfad(daten, s, kontext))
      .filter((s) => s.pfad !== pfad);

    return {
      ...feld,
      pfad,
      // Für FeldKatalog irrelevant, für den Commit-Wrapper entscheidend:
      _spiegel: spiegel,
      _typSicherung: typSicherung
    };
  });
}

/**
 * Vollständigkeit einer Gruppe im aktuellen Kontext: wie viele der echten
 * Eingabefelder tragen einen Wert. Offen-Gruppen (status 'offen') zählen nicht
 * mit, sie haben definitionsgemäß keine Felder.
 */
export function gruppenStand(gruppe, daten, kontext) {
  const felder = [
    ...aufgeloesteFelder(gruppe, daten, kontext, 'felder'),
    ...aufgeloesteFelder(gruppe, daten, kontext, 'haushaltFelder')
  ];
  const gefuellt = felder.filter((f) => istGefuellt(liesPfad(daten, f.pfad))).length;

  return { gesamt: felder.length, gefuellt };
}

/**
 * Commit-Wrapper: schreibt den Wert, den '@type'-Diskriminator (falls der
 * Provider-Eintrag neu ist) und alle Spiegelpfade. `aendere` ist die
 * funktionale Setzfunktion der Fallseite (schreibePfad + formDirty), mehrere
 * Aufrufe hintereinander sind deshalb unkritisch.
 */
export function baueCommit(aendere, daten, felderIndex) {
  return (pfad, wert) => {
    const feld = felderIndex.get(pfad);
    if (feld?._typSicherung) {
      const vorhanden = liesPfad(daten, feld._typSicherung.pfad);
      if (vorhanden !== feld._typSicherung.wert) {
        aendere(feld._typSicherung.pfad, feld._typSicherung.wert);
      }
    }
    aendere(pfad, wert);
    (feld?._spiegel ?? []).forEach((s) => {
      if (s.typSicherung) {
        const vorhanden = liesPfad(daten, s.typSicherung.pfad);
        if (vorhanden !== s.typSicherung.wert) aendere(s.typSicherung.pfad, s.typSicherung.wert);
      }
      aendere(s.pfad, wert);
    });
  };
}

/** Anzahl der Haushalte in applicantData (mindestens 1). */
export function haushaltsAnzahl(daten) {
  const liste = daten?.households;

  return Array.isArray(liste) && liste.length > 0 ? liste.length : 1;
}

/** Anzeigename eines Antragstellers, sonst „AT1"/„AT2". */
export function atName(daten, hh, at) {
  const person = liesPfad(daten, `households.${hh}.applicants.${at}.personData.person`);
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(' ').trim();

  return name || (at === 'firstApplicant' ? 'AT1' : 'AT2');
}

/** Ist ein zweiter Antragsteller im Haushalt erfasst? */
export function hatAt2(daten, hh) {
  return Boolean(liesPfad(daten, `households.${hh}.applicants.secondApplicant`));
}

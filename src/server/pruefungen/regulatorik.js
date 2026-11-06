// ─────────────────────────────────────────────────────────────────────────────
// Regulatorik-Prüf-Engine — 1:1-Port von
// easyhypo-cowork/lib/regulierung/regelPruefung.ts (915 Z.).
//
// Reine Funktion OHNE I/O: prüft das Voll-Aggregat eines Vorgangs
// (src/moduleNativ/antragsturbo/caseVoll.server.js + die Nachlade-Collections
// aus ./fallKontext.server.js) deterministisch gegen 14 kredit-relevante
// Regulatorik-Regeln und liefert je Regel einen Befund mit Status, Schwere,
// Begründung, Daten-Belegen und Bank-Dokumentationshinweis. Fehlen Daten, wird
// NIE geraten — der Befund ist dann 'manuell' mit präzisem Was-fehlt.
//
// ⚑ jur. Freigabe offen — alle Regeltexte, Rechtsgrundlagen, Begründungen und
//   Bank-Hinweise sind rechtsnahe Formulierungen und WÖRTLICH aus dem Original
//   übernommen. Sie dürfen im Nachbau nicht umformuliert werden.
//
// Unterschied zum Original (bewusst, dokumentiert):
//   • Katalog-Anbindung: easyhypo löst katalogId/quelleUrl über findeEintraege()
//     aus lib/regulierung/katalog.ts auf, das katalogDaten.json STATISCH
//     importiert. In der Suite liegt derselbe Bestand als Abzug unter
//     src/moduleNativ/bibi/analysen/daten/regulierungKatalog.json und wird per
//     dynamischem import() geladen (moduleNativ/bibi/analysen/regulierung.js).
//     Damit die Engine rein/synchron/testbar bleibt, kommen Katalog-Einträge und
//     Katalog-Stand als OPTIONEN herein (opts.katalogEintraege, opts.katalogStand)
//     — geladen wird sie von ./regulatorikKatalog.server.js.
//   • Typen (BefundStatus/BefundSchwere/RegulatorikAmpel) sind als as-const-Listen
//     exportiert (lib/regulierung/typen.ts hatte nur TS-Typen).
//
// ── Dokumentierte Annahmen (unverändert aus dem Original) ────────────────────
// 1. Neu- vs. Bestandsdarlehen: Darlehen kennt KEIN explizites Neu/Bestand-Flag.
//    Ein Darlehen gilt als NEUAUFNAHME, wenn seine verknüpfte Immobilie
//    (immobilieId) typ === 'wunsch' hat UND es keine Bestandskennzeichen trägt
//    (restschuldAktuell/restschuldAbloese belegt oder monatePast > 0).
// 2. Schema-only-Felder (geburtsdatum, familienstand, probezeitEndeIso) werden
//    tolerant gelesen.
// 3. Fehlendes Case.modul wird als 'baufi' gewertet (Standard-Modul der App).
// 4. Beleihungsauslauf (Regel 9): "nicht abzulösende Restschuld" am Wunschobjekt
//    = Bestandsdarlehen dieses Objekts mit restschuldAktuell, bei denen KEIN
//    restschuldAbloese erfasst ist.
// 5. Befunde ohne Rechtsverstoß, aber mit Konditions-/Risiko-Relevanz
//    (Regel 9 BA > 80 %, Regel 12 Effizienzklasse G/H) erhalten status
//    'erfuellt' + schwere 'warnung' — die Ampel (Compliance-Sicht) bleibt
//    davon bewusst unberührt.
// ─────────────────────────────────────────────────────────────────────────────

/** Befund-Status (Reihenfolge = Anzeigereihenfolge). */
export const BEFUND_STATUS = ['erfuellt', 'verletzt', 'manuell', 'nicht_anwendbar'];

/** Schwere eines Befunds. */
export const BEFUND_SCHWEREN = ['info', 'warnung', 'blocker'];

/** Ampelwerte der Regulatorik-Zusammenfassung. */
export const REGULATORIK_AMPELN = ['gruen', 'gelb', 'rot'];

// ── Hilfen (rein, deterministisch) ───────────────────────────────────────────

/**
 * Tolerantes Zahlen-Parsing. Nur Tausenderpunkte entfernen (Punkt vor genau
 * 3 Ziffern + Wortgrenze), Dezimalpunkt-Strings wie '1200.5' bleiben erhalten —
 * identisch zu zahl() in ./kreditvotum.js.
 */
function zahl(v) {
  const n =
    typeof v === 'string'
      ? Number(
          v
            .replace(/[\s€]/g, '')
            .replace(/\.(?=\d{3}\b)/g, '')
            .replace(',', '.')
        )
      : Number(v);

  return typeof v !== 'boolean' && v !== null && v !== '' && Number.isFinite(n) ? n : undefined;
}

function fmtEur(n) {
  return `${n.toLocaleString('de-DE', { maximumFractionDigits: 2 })} €`;
}

/** Erstes vierstelliges Jahr aus einem Datums-/Jahres-String (ISO oder frei). */
function jahrAus(s) {
  const m = /(\d{4})/.exec(String(s ?? ''));

  return m ? Number(m[1]) : undefined;
}

function modulVon(full) {
  return full?.modul ?? 'baufi'; // Annahme 3
}

/** Natürliche Personen unter den Antragstellern (art 'firma' ausgenommen). */
function personen(full) {
  return (full?.antragsteller ?? []).filter((a) => a.art !== 'firma');
}

/**
 * Beschäftigungs-Gruppe — SPIEGEL von beschGruppe() in
 * easyhypo/lib/antrag/antragsreife.ts (dort modul-privat, nicht exportiert).
 */
function beschGruppe(art) {
  const a = (art ?? '').toLowerCase();
  if (!a) return '';
  if (a.includes('selbst') || a.includes('freiberuf')) return 'selbststaendig';
  if (
    a.includes('rentner') ||
    a.includes('pension') ||
    a.includes('arbeitslos') ||
    a.includes('hausfrau') ||
    a.includes('hausmann')
  ) {
    return 'sonstig';
  }

  return 'angestellt';
}

/**
 * Monatliches Netto eines Antragstellers. Selbständige/Freiberufler erfassen
 * ihr nettoeinkommen als JAHRESWERT (Rohwert wird persistiert, die Basis ergibt
 * sich aus beschaeftigungsart) — daher ÷ 12. nettoeinkommenAvg stammt aus dem
 * Netto-Kalkulator (nur Angestellte) und ist immer ein Monatswert.
 */
function nettoMonat(a) {
  const roh = zahl(a.nettoeinkommen);
  if (roh !== undefined) {
    return beschGruppe(a.beschaeftigungsart) === 'selbststaendig' ? roh / 12 : roh;
  }

  return zahl(a.nettoeinkommenAvg);
}

function wunschObjekt(full) {
  return (full?.immobilien ?? []).find((im) => im.typ === 'wunsch');
}

/** Neuaufnahme-Darlehen gemäß Annahme 1 (Kopf-Kommentar). */
function neueDarlehen(full) {
  const wunschIds = new Set(
    (full?.immobilien ?? []).filter((im) => im.typ === 'wunsch').map((im) => String(im._id))
  );

  return (full?.darlehen ?? []).filter((d) => {
    if (!wunschIds.has(String(d.immobilieId))) return false;
    const bestandsKennzeichen =
      zahl(d.restschuldAktuell) !== undefined ||
      zahl(d.restschuldAbloese) !== undefined ||
      (zahl(d.monatePast) ?? 0) > 0;

    return !bestandsKennzeichen;
  });
}

/** Zahl aus EasyKredit-kreditDaten (Mixed) bestmöglich extrahieren. */
function kreditZahl(kd, keys) {
  if (!kd) return undefined;
  for (const k of keys) {
    const n = zahl(kd[k]);
    if (n !== undefined && n > 0) return n;
  }

  return undefined;
}

/** Dokumentliste gegen Muster prüfen (name + kategorie + dokumentTyp). */
function dokVorhanden(dokumente, rx) {
  return (dokumente ?? []).some((d) =>
    rx.test(`${d.name ?? ''} ${d.kategorie ?? ''} ${d.dokumentTyp ?? ''}`)
  );
}

/**
 * Katalog-Eintrag best effort über die rechtsgrundlage auflösen — Ersatz für
 * findeEintraege({ rechtsgrundlageRegex }) aus lib/regulierung/katalog.ts.
 */
function findeKatalogEintrag(eintraege, regex) {
  if (!regex || !Array.isArray(eintraege)) return undefined;

  return eintraege.find((e) => {
    regex.lastIndex = 0;

    return regex.test(e?.rechtsgrundlage ?? '');
  });
}

// ── Haushaltsrechnung (gemeinsam für Regel 1 + 2) ────────────────────────────

/**
 * Frei verfügbares Einkommen €/Monat.
 * Fehlt EIN Baustein, wird NICHT gerechnet, sondern `fehlend` gefüllt.
 *
 * @returns {{verfuegbar?:number, belege:Array<{feld:string,wert:string}>, fehlend:string[]}}
 */
export function haushaltsrechnung(full) {
  const fehlend = [];
  const pers = personen(full);

  const netto = pers.reduce((s, a) => s + (nettoMonat(a) ?? 0), 0);
  const renten = pers.reduce(
    (s, a) =>
      s +
      (zahl(a.gesetzlicheRente) ?? 0) +
      (zahl(a.privateRente) ?? 0) +
      (zahl(a.sonstigeRente) ?? 0),
    0
  );
  if (netto + renten <= 0) {
    fehlend.push('Nettoeinkommen bzw. Renten der Antragsteller (kein Einkommen erfasst)');
  }

  const mietBrutto = (full?.immobilien ?? [])
    .filter((im) => im.nutzung === 'vermietet' || im.nutzung === 'beides')
    .reduce((s, im) => s + (zahl(im.mieteinnahmen) ?? 0), 0);
  const mietAnsatz = Math.round(mietBrutto * 0.7 * 100) / 100; // banküblicher 70-%-Ansatz

  const lhk = zahl(full?.lebenshaltungskostenMtl);
  if (lhk === undefined || lhk <= 0) {
    fehlend.push('Monatliche Lebenshaltungskosten (Case.lebenshaltungskostenMtl)');
  }

  const verbRate = (full?.verbindlichkeiten ?? [])
    .filter((v) => v.vollstaendigAbloesen !== true)
    .reduce((s, v) => s + (zahl(v.rate) ?? 0), 0);

  // Rate der Neuaufnahme: Darlehen am Wunschobjekt; im Kredit-Modul ersatzweise kreditDaten.
  const neu = neueDarlehen(full);
  let neueRate = neu.reduce((s, d) => s + (zahl(d.rate) ?? 0), 0);
  const modul = modulVon(full);
  if (modul === 'kredit' && neueRate <= 0) {
    neueRate =
      kreditZahl(full?.kreditDaten, ['rate', 'monatsrate', 'wunschrate', 'rateMonatlich']) ?? 0;
    if (neueRate <= 0) fehlend.push('Monatsrate des Ratenkredits (kreditDaten.rate)');
  }
  if (modul === 'baufi') {
    if (neu.length === 0) {
      fehlend.push('Neues Darlehen am Wunschobjekt (kein Neuaufnahme-Darlehen erfasst)');
    } else if (neueRate <= 0) {
      fehlend.push('Monatsrate des neuen Darlehens (Darlehen.rate)');
    }
  }

  const belege = [
    {
      feld: 'antragsteller[].nettoeinkommen (mtl.; Selbständige: Jahreswert ÷ 12)',
      wert: fmtEur(netto)
    },
    { feld: 'antragsteller[].gesetzlicheRente+privateRente+sonstigeRente', wert: fmtEur(renten) },
    { feld: 'immobilien[vermietet].mieteinnahmen × 70 %', wert: fmtEur(mietAnsatz) },
    { feld: 'lebenshaltungskostenMtl', wert: lhk !== undefined ? fmtEur(lhk) : 'nicht erfasst' },
    { feld: 'verbindlichkeiten[].rate (ohne vollstaendigAbloesen)', wert: fmtEur(verbRate) },
    { feld: 'neue darlehen[].rate', wert: neueRate > 0 ? fmtEur(neueRate) : 'nicht erfasst' }
  ];

  if (fehlend.length > 0) return { belege, fehlend };

  const verfuegbar =
    Math.round((netto + renten + mietAnsatz - (lhk ?? 0) - verbRate - neueRate) * 100) / 100;
  belege.push({ feld: 'haushaltsrechnung.verfuegbar', wert: fmtEur(verfuegbar) });

  return { verfuegbar, belege, fehlend };
}

// ── Regel-Liste ──────────────────────────────────────────────────────────────

/** Anwendungsstichtag der CCD II: 20.11.2026. */
export const CCD2_ANWENDUNG_AB_UTC = Date.UTC(2026, 10, 20);

/** Die 14 Prüfregeln mit stabilen regelIds (Reihenfolge = Berichtsreihenfolge). */
export const PRUEF_REGELN = [
  // 1 ── Kreditwürdigkeitsprüfung Verbraucherdarlehen (Haushaltsrechnung)
  {
    regelId: 'kwp-verbraucherdarlehen',
    titel: 'Kreditwürdigkeitsprüfung Verbraucherdarlehen (Haushaltsrechnung)',
    normRefs: ['bgb-505a', 'bgb-505b', 'kredwg-18a'],
    rechtsgrundlage: '§§ 505a, 505b BGB; § 18a KWG',
    katalogSuche: /505a-505d/,
    anwendbar: (full) => ['baufi', 'kredit'].includes(modulVon(full)) && personen(full).length > 0,
    pruefe: (full) => {
      const hh = haushaltsrechnung(full);
      const hinweisFuerBank =
        'Haushaltsrechnung mit allen Einnahme-/Ausgabepositionen als Anlage zum Antrag dokumentieren. ' +
        'Einkommensnachweise (Gehaltsabrechnungen, Rentenbescheide, Mietverträge) beifügen.';
      if (hh.fehlend.length > 0) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung: `Haushaltsrechnung nicht abschließend möglich — es fehlt: ${hh.fehlend.join('; ')}.`,
          belege: hh.belege,
          hinweisFuerBank
        };
      }
      const v = hh.verfuegbar ?? 0;
      if (v >= 0) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung: `Haushaltsrechnung positiv: ${fmtEur(v)}/Monat frei verfügbar — Kapitaldienst aus laufendem Einkommen wahrscheinlich darstellbar.`,
          belege: hh.belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'verletzt',
        schwere: 'blocker',
        begruendung: `Haushaltsrechnung negativ (${fmtEur(v)}/Monat): Die Kreditwürdigkeitsprüfung nach §§ 505a/505b BGB, § 18a KWG dürfte scheitern — ohne zusätzliche Einnahmen oder geringere Belastung ist die Rückzahlung nicht wahrscheinlich.`,
        belege: hh.belege,
        hinweisFuerBank
      };
    }
  },

  // 2 ── Werthaltigkeit des Objekts darf nicht allein tragen
  {
    regelId: 'kwp-werthaltigkeit-nicht-allein',
    titel: 'Kreditwürdigkeit nicht hauptsächlich auf Objektwert stützen',
    normRefs: ['kredwg-18a'],
    rechtsgrundlage: '§ 18a Abs. 4 KWG',
    katalogSuche: /505b/,
    anwendbar: (full) => modulVon(full) === 'baufi' && personen(full).length > 0,
    pruefe: (full) => {
      const hh = haushaltsrechnung(full);
      const hinweisFuerBank =
        'Gegenüber der Bank belegen, dass der Kapitaldienst aus laufendem Einkommen bedient wird (Haushaltsrechnung), nicht aus dem Objektwert. Der Objektwert dient nur als Sicherheit.';
      if (hh.fehlend.length === 0 && (hh.verfuegbar ?? 0) >= 0) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung:
            'Kapitaldienst ist aus laufendem Einkommen darstellbar (Haushaltsrechnung positiv) — die Kreditwürdigkeit stützt sich nicht hauptsächlich auf den Objektwert.',
          belege: hh.belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'manuell',
        schwere: 'warnung',
        begruendung:
          (hh.fehlend.length > 0
            ? `Haushaltsrechnung unvollständig (es fehlt: ${hh.fehlend.join('; ')}). `
            : 'Haushaltsrechnung negativ. ') +
          'Die Kreditwürdigkeit darf nach § 18a Abs. 4 KWG nicht hauptsächlich darauf gestützt werden, dass der Objektwert den Darlehensbetrag übersteigt.',
        belege: hh.belege,
        hinweisFuerBank
      };
    }
  },

  // 3 ── Beschäftigungs-Prognose (Befristung/Probezeit)
  {
    regelId: 'beschaeftigung-prognose',
    titel: 'Beschäftigungs-Prognose: Befristung / Probezeit',
    normRefs: ['bgb-505a'],
    rechtsgrundlage: '§ 505a BGB (zukunftsgerichtete Kreditwürdigkeitsprüfung)',
    katalogSuche: /505a BGB, § 505d/,
    anwendbar: (full) =>
      personen(full).some((a) => beschGruppe(a.beschaeftigungsart) === 'angestellt'),
    pruefe: (full, opts) => {
      const heuteIso = opts.heute.toISOString().slice(0, 10);
      const belege = [];
      const auffaellig = [];
      const unbekannt = [];
      personen(full).forEach((a, i) => {
        if (beschGruppe(a.beschaeftigungsart) !== 'angestellt') return;
        const at = `AT${i + 1} (${a.vorname ?? ''} ${a.nachname ?? ''})`.trim();
        const probezeitEnde = String(a.probezeitEndeIso ?? '');
        if (a.beschaeftigungsStatus === 'befristet') {
          auffaellig.push(`${at}: Arbeitsverhältnis befristet`);
          belege.push({ feld: `antragsteller[${i}].beschaeftigungsStatus`, wert: 'befristet' });
        }
        if (probezeitEnde && probezeitEnde > heuteIso) {
          auffaellig.push(`${at}: Probezeit läuft noch bis ${probezeitEnde}`);
          belege.push({ feld: `antragsteller[${i}].probezeitEndeIso`, wert: probezeitEnde });
        }
        if (!a.beschaeftigungsStatus) {
          unbekannt.push(`${at}: beschaeftigungsStatus (unbefristet/befristet) nicht erfasst`);
        } else if (a.beschaeftigungsStatus === 'unbefristet') {
          belege.push({ feld: `antragsteller[${i}].beschaeftigungsStatus`, wert: 'unbefristet' });
        }
      });
      const hinweisFuerBank =
        'Arbeitsvertrag bzw. Arbeitgeberbescheinigung zur Fortsetzungsprognose beilegen; bei Befristung Verlängerungs-/Entfristungsperspektive schriftlich dokumentieren.';
      if (auffaellig.length > 0) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung: `Zukunftsgerichtete Prognose (§ 505a BGB) manuell bewerten: ${auffaellig.join('; ')}.`,
          belege,
          hinweisFuerBank
        };
      }
      if (unbekannt.length > 0) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung: `Beschäftigungs-Prognose nicht prüfbar — es fehlt: ${unbekannt.join('; ')}.`,
          belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'erfuellt',
        schwere: 'info',
        begruendung:
          'Alle angestellten Antragsteller sind unbefristet beschäftigt, keine laufende Probezeit erfasst.',
        belege,
        hinweisFuerBank
      };
    }
  },

  // 4 ── Kapitaldienstfähigkeit über den Renteneintritt hinaus
  {
    regelId: 'kapitaldienst-rente',
    titel: 'Kapitaldienstfähigkeit bei Laufzeit über den Renteneintritt',
    normRefs: ['bgb-505a', 'eu-eba-gl-2020-06'],
    rechtsgrundlage: '§ 505a BGB; EBA/GL/2020/06 (Kreditvergabe und -überwachung)',
    katalogSuche: /EBA\/GL\/2020\/06/,
    anwendbar: (full) => ['baufi', 'kredit'].includes(modulVon(full)) && personen(full).length > 0,
    pruefe: (full, opts) => {
      const heuteJahr = opts.heute.getUTCFullYear();
      const neu = neueDarlehen(full);
      const belege = [];
      const hinweisFuerBank =
        'Bei Laufzeit über den Renteneintritt hinaus die Kapitaldienstfähigkeit im Ruhestand belegen: Renteninformation/Rentenbescheid und private Vorsorge als Anlage dokumentieren.';

      // Darlehensende-Jahr: startYear+laufzeitJahre, sonst heute+laufzeitJahre, sonst laufzeitende.
      const endJahre = neu
        .map((d) => {
          const lz = zahl(d.laufzeitJahre);
          if (lz !== undefined && lz > 0) return (zahl(d.startYear) ?? heuteJahr) + lz;

          return jahrAus(d.laufzeitende);
        })
        .filter((j) => j !== undefined);
      let endeMax = endJahre.length > 0 ? Math.max(...endJahre) : undefined;
      if (endeMax === undefined && modulVon(full) === 'kredit') {
        const monate = kreditZahl(full?.kreditDaten, ['laufzeitMonate']);
        const lzJahre =
          kreditZahl(full?.kreditDaten, ['laufzeitJahre', 'laufzeit']) ??
          (monate !== undefined ? monate / 12 : undefined);
        if (lzJahre !== undefined) endeMax = heuteJahr + Math.ceil(lzJahre);
      }
      if (endeMax === undefined) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung:
            'Laufzeit der neuen Finanzierung nicht erfasst (Darlehen.laufzeitJahre bzw. laufzeitende) — Renteneintritts-Abgleich nicht möglich.',
          belege,
          hinweisFuerBank
        };
      }
      belege.push({ feld: 'darlehen[neu] Laufzeitende (Jahr)', wert: String(endeMax) });

      // Frühester Renteneintritt: rentenBeginn, sonst Geburtsjahr + 67.
      const eintritte = personen(full)
        .map((a) => {
          const ausRente = jahrAus(a.rentenBeginn);
          if (ausRente !== undefined) return ausRente;
          const geburt = jahrAus(String(a.geburtsdatum ?? ''));

          return geburt !== undefined ? geburt + 67 : undefined;
        })
        .filter((j) => j !== undefined);
      if (eintritte.length === 0) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung:
            'Renteneintritt nicht bestimmbar — es fehlt je Antragsteller rentenBeginn oder geburtsdatum (67. Geburtsjahr als Näherung).',
          belege,
          hinweisFuerBank
        };
      }
      const eintrittMin = Math.min(...eintritte);
      belege.push({
        feld: 'antragsteller[] Renteneintritt (frühestes Jahr)',
        wert: String(eintrittMin)
      });

      if (endeMax <= eintrittMin) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung: `Die neue Finanzierung endet ${endeMax} und damit vor dem frühesten Renteneintritt (${eintrittMin}).`,
          belege,
          hinweisFuerBank
        };
      }
      personen(full).forEach((a, i) => {
        belege.push({
          feld: `antragsteller[${i}].gesetzlicheRente`,
          wert:
            zahl(a.gesetzlicheRente) !== undefined
              ? fmtEur(zahl(a.gesetzlicheRente))
              : 'nicht erfasst'
        });
        belege.push({
          feld: `antragsteller[${i}].privateRente`,
          wert: zahl(a.privateRente) !== undefined ? fmtEur(zahl(a.privateRente)) : 'nicht erfasst'
        });
      });

      return {
        status: 'manuell',
        schwere: 'warnung',
        begruendung: `Darlehen läuft bis ca. ${endeMax}, frühester Renteneintritt ${eintrittMin}: Kapitaldienstfähigkeit im Ruhestand ist zu belegen (erwartete Renteneinkünfte s. Belege).`,
        belege,
        hinweisFuerBank
      };
    }
  },

  // 5 ── GwG: PEP-Selbstauskunft
  {
    regelId: 'gwg-pep',
    titel: 'Geldwäscheprävention: PEP-Status der Antragsteller',
    normRefs: [],
    rechtsgrundlage: '§ 10 Abs. 1, § 1 Abs. 12 GwG (politisch exponierte Personen)',
    katalogSuche: /GwG/,
    anwendbar: (full) => personen(full).length > 0,
    pruefe: (full) => {
      const belege = [];
      const fehlt = [];
      const pepBezug = [];
      personen(full).forEach((a, i) => {
        const at = `AT${i + 1} (${a.vorname ?? ''} ${a.nachname ?? ''})`.trim();
        if (!a.pep) fehlt.push(at);
        else {
          belege.push({ feld: `antragsteller[${i}].pep`, wert: String(a.pep) });
          if (a.pep === 'antragstellerIst' || a.pep === 'nahestehendePerson') {
            pepBezug.push(`${at}: ${a.pep}`);
          }
        }
      });
      const hinweisFuerBank =
        'PEP-Selbstauskunft je Antragsteller dokumentieren und der Bank mit dem Antrag übermitteln. Bei PEP-Bezug die verstärkten Sorgfaltspflichten aktiv ansprechen, um Rückfragen zu verkürzen.';
      if (fehlt.length > 0) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung: `PEP-Selbstauskunft fehlt bei: ${fehlt.join(', ')}.`,
          belege,
          hinweisFuerBank
        };
      }
      if (pepBezug.length > 0) {
        return {
          status: 'manuell',
          schwere: 'warnung',
          begruendung: `PEP-Bezug vorhanden (${pepBezug.join('; ')}): verstärkte Sorgfaltspflichten nach § 10 GwG, Begründung der Geschäftsbeziehung bedarf der Zustimmung der Führungsebene des Verpflichteten.`,
          belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'erfuellt',
        schwere: 'info',
        begruendung: 'Alle Antragsteller haben die PEP-Selbstauskunft mit "kein Bezug" abgegeben.',
        belege,
        hinweisFuerBank
      };
    }
  },

  // 6 ── ESIS-Merkblatt & Beratungsdokumentation
  {
    regelId: 'esis-beratungsdoku',
    titel: 'ESIS-Merkblatt und Beratungsdokumentation',
    normRefs: ['eu-mcd', 'gewo-34i'],
    rechtsgrundlage: 'Art. 14 RL 2014/17/EU (MCD); § 491a BGB; § 34i GewO',
    katalogSuche: /ESIS/,
    anwendbar: (full) => modulVon(full) === 'baufi',
    pruefe: (full, opts) => {
      const esisDa = dokVorhanden(opts.dokumente, /esis|standardisiertes merkblatt/i);
      const beratungDa = dokVorhanden(opts.dokumente, /beratungsprotokoll|beratungsdok/i);
      const belege = [
        {
          feld: 'dokumente: ESIS / standardisiertes Merkblatt',
          wert: esisDa ? 'vorhanden' : 'nicht gefunden'
        },
        {
          feld: 'dokumente: Beratungsprotokoll/-dokumentation',
          wert: beratungDa ? 'vorhanden' : 'nicht gefunden'
        }
      ];
      const hinweisFuerBank =
        'ESIS-Merkblatt und Beratungsdokumentation mit Datum und Unterschrift in der Kundenakte ablegen; die Übergabe vor Vertragsschluss ist gegenüber der Bank nachweisbar zu dokumentieren.';
      if (esisDa && beratungDa) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung:
            'ESIS-Merkblatt und Beratungsdokumentation sind in der Dokumentliste vorhanden.',
          belege,
          hinweisFuerBank
        };
      }
      const fehltListe = [
        ...(esisDa ? [] : ['ESIS-Merkblatt (standardisiertes Merkblatt)']),
        ...(beratungDa ? [] : ['Beratungsprotokoll/-dokumentation'])
      ];

      return {
        status: 'manuell',
        schwere: 'warnung',
        begruendung:
          (opts.dokumente === undefined
            ? 'Keine Dokumentliste übergeben — Prüfung nur manuell möglich. '
            : '') + `Nicht nachgewiesen: ${fehltListe.join(' und ')}.`,
        belege,
        hinweisFuerBank
      };
    }
  },

  // 7 ── Koppelungsverbot
  {
    regelId: 'koppelungsverbot',
    titel: 'Koppelungsverbot bei Immobiliar-Verbraucherdarlehen',
    normRefs: ['bgb-492a'],
    rechtsgrundlage: '§ 492a BGB',
    katalogSuche: /492a/,
    anwendbar: (full) => modulVon(full) === 'baufi',
    pruefe: () => ({
      status: 'manuell',
      schwere: 'info',
      begruendung:
        'Bestätigen, dass keine unzulässigen Koppelungsgeschäfte vorliegen (Darlehen nicht vom Abschluss anderer Finanzprodukte abhängig gemacht, § 492a BGB; zulässige Ausnahmen: z. B. Bauspar-/Riester-Kombinationen).',
      belege: [],
      hinweisFuerBank:
        'Kurzvermerk in der Beratungsdokumentation aufnehmen, dass keine unzulässige Koppelung vorliegt bzw. welche zulässige Ausnahme (§ 492a Abs. 2 BGB) genutzt wird.'
    })
  },

  // 8 ── BelWertV: Kleindarlehensgrenze / Wertermittlung
  {
    regelId: 'belwertv-wertermittlung',
    titel: 'Beleihungswertermittlung (BelWertV, Kleindarlehensgrenze)',
    normRefs: ['belwertv-3', 'belwertv-24'],
    rechtsgrundlage: 'BelWertV, insb. § 24 (Kleindarlehensgrenze 600.000 €)',
    katalogSuche: /BelWertV/,
    anwendbar: (full) => modulVon(full) === 'baufi',
    pruefe: (full) => {
      const summe = neueDarlehen(full).reduce((s, d) => s + (zahl(d.darlehensbetrag) ?? 0), 0);
      const belege = [
        {
          feld: 'darlehen[neu].darlehensbetrag (Summe)',
          wert: summe > 0 ? fmtEur(summe) : 'nicht erfasst'
        }
      ];
      const hinweisFuerBank =
        'Objektunterlagen für die Wertermittlung vollständig einreichen (Fotos, Grundriss, Wohnflächenberechnung, Grundbuchauszug); das beschleunigt die bankinterne Beleihungswertermittlung.';
      if (summe <= 0) {
        return {
          status: 'manuell',
          schwere: 'info',
          begruendung:
            'Darlehensbetrag der neuen Finanzierung nicht erfasst — Zuordnung zur Kleindarlehensgrenze (600.000 €) nicht möglich.',
          belege,
          hinweisFuerBank
        };
      }
      if (summe <= 600000) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung: `Darlehenssumme ${fmtEur(summe)} liegt innerhalb der Kleindarlehensgrenze (600.000 €, § 24 BelWertV) — vereinfachtes Wertermittlungsverfahren möglich.`,
          belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'manuell',
        schwere: 'info',
        begruendung: `Darlehenssumme ${fmtEur(summe)} über der Kleindarlehensgrenze (600.000 €) — die Bank führt eine vollständige Beleihungswertermittlung nach BelWertV durch (ggf. Besichtigung/Gutachten einplanen).`,
        belege,
        hinweisFuerBank
      };
    }
  },

  // 9 ── CRR: Beleihungsauslauf / Risikogewicht
  {
    regelId: 'crr-beleihungsauslauf',
    titel: 'Beleihungsauslauf und CRR-Risikogewicht',
    normRefs: ['eu-crr-konsolidiert', 'eu-crr3'],
    rechtsgrundlage: 'Art. 125 CRR (VO (EU) 575/2013 i. d. F. CRR III)',
    katalogSuche: /124-125 CRR/,
    anwendbar: (full) => modulVon(full) === 'baufi' && wunschObjekt(full) !== undefined,
    pruefe: (full) => {
      const objekt = wunschObjekt(full);
      const wert = Math.max(zahl(objekt.kaufpreis) ?? 0, zahl(objekt.marktwert) ?? 0);
      const hinweisFuerBank =
        'Beleihungsauslauf-Rechnung (Darlehen ÷ Objektwert) dem Antrag beilegen; bei BA ≤ 55/60 % aktiv auf das privilegierte CRR-Risikogewicht und entsprechende Konditionsvorteile verweisen.';
      if (wert <= 0) {
        return {
          status: 'manuell',
          schwere: 'info',
          begruendung:
            'Kaufpreis/Marktwert des Wunschobjekts nicht erfasst — Beleihungsauslauf nicht berechenbar.',
          belege: [],
          hinweisFuerBank
        };
      }
      const neuSumme = neueDarlehen(full).reduce((s, d) => s + (zahl(d.darlehensbetrag) ?? 0), 0);
      // Annahme 4: Bestandsdarlehen am Wunschobjekt ohne erfassten Ablösewert bleiben stehen.
      const bestandRest = (full?.darlehen ?? [])
        .filter((d) => String(d.immobilieId) === String(objekt._id))
        .filter((d) => zahl(d.restschuldAbloese) === undefined)
        .reduce((s, d) => s + (zahl(d.restschuldAktuell) ?? 0), 0);
      const zaehler = neuSumme + bestandRest;
      const belege = [
        { feld: 'darlehen[neu].darlehensbetrag (Summe)', wert: fmtEur(neuSumme) },
        {
          feld: 'darlehen[bestand, nicht abgelöst].restschuldAktuell (Summe)',
          wert: fmtEur(bestandRest)
        },
        { feld: 'max(kaufpreis, marktwert) Wunschobjekt', wert: fmtEur(wert) }
      ];
      if (zaehler <= 0) {
        return {
          status: 'manuell',
          schwere: 'info',
          begruendung:
            'Keine Darlehensbeträge (neu oder bestehend) am Wunschobjekt erfasst — Beleihungsauslauf nicht berechenbar.',
          belege,
          hinweisFuerBank
        };
      }
      const ba = zaehler / wert;
      belege.push({ feld: 'beleihungsauslauf', wert: `${(ba * 100).toFixed(1)} %` });
      if (ba <= 0.55) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung: `Beleihungsauslauf ${(ba * 100).toFixed(1)} % ≤ 55 %: privilegiertes Risikogewicht nach Art. 125 CRR — Konditionsvorteil bei der Bank wahrscheinlich.`,
          belege,
          hinweisFuerBank
        };
      }
      if (ba <= 0.8) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung: `Beleihungsauslauf ${(ba * 100).toFixed(1)} % (55–80 %): marktüblicher Bereich, Standard-Risikogewichtung.`,
          belege,
          hinweisFuerBank
        };
      }

      // Annahme 5: kein Rechtsverstoß — Konditions-/Risikohinweis (erfuellt + warnung).
      return {
        status: 'erfuellt',
        schwere: 'warnung',
        begruendung: `Beleihungsauslauf ${(ba * 100).toFixed(1)} % > 80 %: erhöhtes Risikogewicht nach CRR — Zinsaufschlag wahrscheinlich; mehr Eigenkapital oder Zusatzsicherheiten prüfen.`,
        belege,
        hinweisFuerBank
      };
    }
  },

  // 10 ── § 18 KWG: Unterlagen bei Selbständigen
  {
    regelId: 'selbststaendige-unterlagen',
    titel: 'Offenlegung wirtschaftlicher Verhältnisse bei Selbständigen',
    normRefs: ['kredwg-18'],
    rechtsgrundlage: '§ 18 KWG',
    katalogSuche: /§\s*18\s+KWG/,
    anwendbar: (full) =>
      (full?.antragsteller ?? []).some(
        (a) => beschGruppe(a.beschaeftigungsart) === 'selbststaendig'
      ),
    pruefe: (full, opts) => {
      const gefunden = dokVorhanden(opts.dokumente, /bwa|eür|euer|jahresabschluss|steuerbescheid/i);
      const belege = [
        {
          feld: 'dokumente: BWA/EÜR/Jahresabschluss/Steuerbescheid',
          wert: gefunden ? 'vorhanden' : 'nicht gefunden'
        }
      ];
      const hinweisFuerBank =
        'Für selbständige Antragsteller BWA (aktuell), EÜR bzw. Jahresabschlüsse der letzten zwei Jahre und Steuerbescheide gebündelt einreichen — § 18 KWG verlangt die Offenlegung der wirtschaftlichen Verhältnisse.';
      if (gefunden) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung:
            'Einkommensunterlagen für Selbständige (BWA/EÜR/Jahresabschluss/Steuerbescheid) sind in der Dokumentliste vorhanden.',
          belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'manuell',
        schwere: 'warnung',
        begruendung:
          (opts.dokumente === undefined ? 'Keine Dokumentliste übergeben. ' : '') +
          'Für mindestens einen selbständigen Antragsteller sind keine BWA/EÜR/Jahresabschluss/Steuerbescheid-Unterlagen nachgewiesen.',
        belege,
        hinweisFuerBank
      };
    }
  },

  // 11 ── CCD2-Übergang (Ratenkredit)
  {
    regelId: 'ccd2-uebergang',
    titel: 'CCD2: neue Verbraucherkredit-Richtlinie (Anwendung ab 20.11.2026)',
    normRefs: ['eu-ccd2'],
    rechtsgrundlage: 'RL (EU) 2023/2225 (CCD II)',
    katalogSuche: /2023\/2225/,
    anwendbar: (full) => modulVon(full) === 'kredit',
    pruefe: (_full, opts) => {
      const hinweisFuerBank =
        'Beratungs- und Antragsprozess auf die CCD2-Anforderungen vorbereiten (dokumentierte Kreditwürdigkeitsprüfung auch bei Kleinkrediten, Hinweis auf das Recht auf menschliche Überprüfung automatisierter Entscheidungen).';
      if (opts.heute.getTime() < CCD2_ANWENDUNG_AB_UTC) {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung:
            'Ab 20.11.2026 gilt die CCD2 (RL (EU) 2023/2225): verpflichtende Kreditwürdigkeitsprüfung auch für Kleinkredite/BNPL sowie das Recht auf menschliche Überprüfung automatisierter Kreditentscheidungen — Prozesse jetzt vorbereiten.',
          belege: [{ feld: 'pruefdatum', wert: opts.heute.toISOString().slice(0, 10) }],
          hinweisFuerBank
        };
      }

      return {
        status: 'manuell',
        schwere: 'warnung',
        begruendung:
          'Die CCD2 ist seit 20.11.2026 anzuwenden: dokumentierte Kreditwürdigkeitsprüfung auch für Kleinkredite/BNPL erforderlich — Einhaltung im Prozess manuell bestätigen.',
        belege: [{ feld: 'pruefdatum', wert: opts.heute.toISOString().slice(0, 10) }],
        hinweisFuerBank
      };
    }
  },

  // 12 ── Energieausweis / ESG
  {
    regelId: 'energieausweis-esg',
    titel: 'Energieausweis und ESG-Anforderungen der Banken',
    normRefs: ['eu-eba-gl-2020-06'],
    rechtsgrundlage: 'RL (EU) 2024/1275 (EPBD); EBA/GL/2020/06 (ESG in der Kreditvergabe)',
    katalogSuche: /2024\/1275/,
    anwendbar: (full) => modulVon(full) === 'baufi' && wunschObjekt(full) !== undefined,
    pruefe: (full) => {
      const objekt = wunschObjekt(full);
      const klasse = objekt.energieausweis?.effizienzklasse?.trim().toUpperCase() ?? '';
      const hinweisFuerBank =
        'Energieausweis (mit Effizienzklasse) den Antragsunterlagen beifügen — Banken verlangen ihn zunehmend für die ESG-Bewertung; bei schlechter Klasse Sanierungsfahrplan/Modernisierungsplanung mitliefern.';
      if (!klasse) {
        return {
          status: 'manuell',
          schwere: 'info',
          begruendung:
            'Energieausweis bzw. Effizienzklasse des Wunschobjekts nicht erfasst — Banken fordern zunehmend einen Energieausweis für die ESG-Bewertung des Objekts.',
          belege: [
            { feld: 'immobilie[wunsch].energieausweis.effizienzklasse', wert: 'nicht erfasst' }
          ],
          hinweisFuerBank
        };
      }
      const belege = [{ feld: 'immobilie[wunsch].energieausweis.effizienzklasse', wert: klasse }];
      if (klasse === 'G' || klasse === 'H') {
        // Annahme 5: kein Rechtsverstoß — Konditions-/Risikohinweis (erfuellt + warnung).
        return {
          status: 'erfuellt',
          schwere: 'warnung',
          begruendung: `Effizienzklasse ${klasse}: möglicher Beleihungswert-Abschlag bzw. Zinsaufschlag (ESG-/Transitionsrisiko, EPBD-Mindeststandards) — Modernisierungsoption in die Finanzierung einplanen.`,
          belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'erfuellt',
        schwere: 'info',
        begruendung: `Effizienzklasse ${klasse} erfasst — Energieausweis für die ESG-Bewertung der Bank verfügbar.`,
        belege,
        hinweisFuerBank
      };
    }
  },

  // 13 ── § 1365 BGB: Gesamtvermögensgeschäft / Ehegattenzustimmung
  {
    regelId: 'gueterstand-mithaftung',
    titel: 'Ehegattenzustimmung bei Gesamtvermögensgeschäft (§ 1365 BGB)',
    normRefs: [],
    rechtsgrundlage: '§ 1365 BGB (Verfügung über das Vermögen im Ganzen, Zugewinngemeinschaft)',
    katalogSuche: /1365/,
    anwendbar: (full) => {
      const pers = personen(full);
      if (pers.length !== 1 || (full?.antragsteller ?? []).length !== 1) return false;
      const stand = String(pers[0].familienstand ?? '').toLowerCase();

      return stand === 'verheiratet' || stand === 'lebenspartnerschaft';
    },
    pruefe: (full) => {
      const a = personen(full)[0];
      const belege = [
        { feld: 'antragsteller[0].familienstand', wert: String(a.familienstand ?? '') },
        {
          feld: 'antragsteller[0].guetertrennung',
          wert: a.guetertrennung ? String(a.guetertrennung) : 'nicht erfasst'
        }
      ];
      const hinweisFuerBank =
        'Güterstand gegenüber der Bank offenlegen; bei Zugewinngemeinschaft die Zustimmung des Ehegatten (§ 1365 BGB) frühzeitig einholen bzw. den Ehevertrag über die Gütertrennung vorlegen.';
      if (String(a.guetertrennung ?? '').toLowerCase() === 'ja') {
        return {
          status: 'erfuellt',
          schwere: 'info',
          begruendung:
            'Gütertrennung vereinbart — § 1365 BGB (Gesamtvermögensgeschäft in der Zugewinngemeinschaft) greift nicht.',
          belege,
          hinweisFuerBank
        };
      }

      return {
        status: 'manuell',
        schwere: 'info',
        begruendung:
          'Verheirateter Allein-Antragsteller ohne vereinbarte Gütertrennung: Die Bank verlangt ggf. die Ehegattenzustimmung, wenn das Geschäft das Vermögen im Ganzen betrifft (§ 1365 BGB Gesamtvermögensgeschäft).',
        belege,
        hinweisFuerBank
      };
    }
  },

  // 14 ── Scoring-Transparenz (Art. 22 DSGVO, EuGH C-634/21)
  {
    regelId: 'scoring-transparenz',
    titel: 'Scoring-Transparenz und Recht auf menschliche Überprüfung',
    normRefs: [],
    rechtsgrundlage: 'Art. 22 DSGVO; EuGH C-634/21 (SCHUFA-Scoring)',
    katalogSuche: /C-634\/21/,
    anwendbar: () => true,
    pruefe: () => ({
      status: 'erfuellt',
      schwere: 'info',
      begruendung:
        'Hinweis: Wird der Antrag allein aufgrund eines automatisierten Scores abgelehnt, besteht ein Anspruch auf menschliche Überprüfung und aussagekräftige Information über die involvierte Logik (Art. 22 DSGVO, EuGH C-634/21) — für das Nachfassen bei der Bank nutzbar.',
      belege: [],
      hinweisFuerBank:
        'Bei einer Score-basierten Ablehnung schriftlich eine menschliche Zweitprüfung und die Entscheidungsgründe anfordern — das eröffnet regelmäßig eine zweite Votierung.'
    })
  }
];

/** Stabile Regel-IDs (Reihenfolge = PRUEF_REGELN) — Vertrag für UI und Tests. */
export const REGULATORIK_REGEL_IDS = PRUEF_REGELN.map((r) => r.regelId);

// ── Hauptfunktion ────────────────────────────────────────────────────────────

/**
 * Prüft ein Voll-Aggregat gegen alle 14 Regulatorik-Regeln.
 * Nicht anwendbare Regeln erscheinen als Befund mit status 'nicht_anwendbar'
 * (volle Transparenz im Kreditvotum). Rein & deterministisch bei gesetztem
 * opts.heute.
 *
 * @param {object} full Voll-Aggregat (Case + Antragsteller + Immobilien +
 *   Darlehen + Verbindlichkeiten …)
 * @param {{dokumente?:Array, heute?:Date, katalogEintraege?:Array, katalogStand?:string}} [opts]
 * @returns {{katalogStand:string, erstelltAm:string, befunde:Array,
 *   zusammenfassung:{erfuellt:number, verletzt:number, manuell:number,
 *   nichtAnwendbar:number, ampel:string}}}
 */
export function pruefeRegulatorik(full, opts) {
  const heute = opts?.heute ?? new Date();
  const pruefOpts = { dokumente: opts?.dokumente, heute };
  const katalogEintraege = opts?.katalogEintraege;

  const befunde = PRUEF_REGELN.map((regel) => {
    const eintrag = findeKatalogEintrag(katalogEintraege, regel.katalogSuche);
    const basis = {
      regelId: regel.regelId,
      katalogId: eintrag?.id,
      titel: regel.titel,
      rechtsgrundlage: regel.rechtsgrundlage,
      normRefs: [...regel.normRefs],
      quelleUrl: eintrag?.quelleUrl
    };
    if (!regel.anwendbar(full)) {
      return {
        ...basis,
        status: 'nicht_anwendbar',
        schwere: 'info',
        begruendung: `Für diesen Vorgang nicht anwendbar (Modul '${modulVon(full)}' bzw. Konstellation der Antragsteller/Objekte erfüllt den Anwendungsbereich nicht).`,
        belege: []
      };
    }

    return { ...basis, ...regel.pruefe(full, pruefOpts) };
  });

  const zaehle = (status) => befunde.filter((b) => b.status === status).length;
  const rot = befunde.some((b) => b.status === 'verletzt' && b.schwere === 'blocker');
  const gelb = befunde.some(
    (b) => b.status === 'verletzt' || (b.status === 'manuell' && b.schwere === 'warnung')
  );

  return {
    katalogStand: String(opts?.katalogStand ?? ''),
    erstelltAm: heute.toISOString(),
    befunde,
    zusammenfassung: {
      erfuellt: zaehle('erfuellt'),
      verletzt: zaehle('verletzt'),
      manuell: zaehle('manuell'),
      nichtAnwendbar: zaehle('nicht_anwendbar'),
      ampel: rot ? 'rot' : gelb ? 'gelb' : 'gruen'
    }
  };
}

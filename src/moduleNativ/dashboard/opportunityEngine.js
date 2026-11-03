/**
 * ── Opportunity-Regel-Engine (1:1-Port) ─────────────────────────────────────
 *
 * PORT von C:\dev\easyhypo-cowork\lib\opportunityEngine.ts (303 Z.) — nur die
 * TypeScript-Typen sind entfernt. Regeln, Schwellen und Potenzialformeln sind
 * WÖRTLICH übernommen (gleiches Vorgehen wie bei vertragMeta.js), damit die
 * Beträge in EasyFin und easyhypo identisch bleiben. Bei Änderungen drüben
 * einfach neu portieren.
 *
 * Martins Entscheidung vom 06.08.26: Das Dashboard-Kachelbrett zeigt Ertrag je
 * Chance. In easyfin-app gab es dafür keine Quelle — `zinsAnalyse.js` kennt nur
 * drei Kategorien ohne Euro-Betrag —, deshalb dieser Port.
 *
 * REIN, KEIN I/O: engine() ist eine reine Funktion, `now` wird injiziert.
 * Persistiert wird nur OpportunityState (§6.2 der Spec).
 *
 * ⚑ NICHT ALLE TRIGGER KÖNNEN HEUTE FEUERN. Das Voll-Aggregat der Suite
 *   (src/moduleNativ/antragsturbo/caseVoll.server.js) liefert derzeit
 *   `antragsteller`, `immobilien`, `darlehen` und `kinder`. Alles andere, was
 *   die Engine liest, fehlt dort noch — die betroffenen Regeln laufen dann
 *   über eine leere Liste und schweigen:
 *
 *     grundschulden          → T04, T17
 *     bausparvertraege       → T11
 *     nebenbeschaeftigungen  → T07, T20
 *     konten                 → T16
 *     verbindlichkeiten      → T26
 *     bankguthaben           → T09, T29, T35
 *     signals                → T19, T21, T22
 *
 *   Das ist kein Fehler, sondern der aktuelle Ausbaustand: caseVoll muss um
 *   diese Collections erweitert werden, damit die Kacheln „Sicherheiten",
 *   „Vermögen" und „Cross-Sell" echte Zahlen zeigen. Bis dahin tragen
 *   „Anschlussfinanzierung", „Aufstockung", „Optimierung", „Lebensereignisse",
 *   „Bonität" und „Antragsreife".
 */
// Dateiendung ausgeschrieben: die Assertions laufen mit blankem `node` ohne
// Bundler, der Pfade sonst nicht auflöst. Webpack/Next stört das nicht.
import { antragsreife } from '../antragsturbo/antragsreife.js';

/** Rangfolge der Dringlichkeit (SEV_ORDER im Original). */
export const SEV_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

/** §6.3 Marktzins-Hook (T27/T28). */
export const MARKTZINS_AKTUELL = 4.1;

export const KAT_LABEL = {
  prol: 'Prolongation',
  aufst: 'Aufstockung',
  opt: 'Optimierung',
  kred: 'EasyKredit',
  immo: 'EasyImmo',
  energ: 'Energie/KfW',
  bonit: 'Bonität',
  sich: 'Sicherheiten',
  lebens: 'Lebensereignis',
  vermo: 'Vermögen',
  cross: 'Cross-Sell',
  antrag: 'Antrag',
  // 11.08.: § 489 und Mietanpassung als eigene Kacheln/Kategorien.
  p489: 'Sonderkündigung § 489',
  miete: 'Mietanpassung (EasyAsset)'
};

const eur = (n) => Math.round(n);
const fmt = (n) =>
  new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(Math.round(n));

function monateBis(iso, now) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;

  return (d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth());
}

function jahreSeit(iso, now) {
  const m = monateBis(iso, now);

  return m === null ? null : -m / 12;
}

/** BA-Staffelung §6.3: je niedriger der Beleihungsauslauf, desto attraktiver. */
export function baStufe(ba) {
  if (ba < 30) return { stufe: 'A (Premium, < 30 %)', sev: 'urgent', faktor: 1.6 };
  if (ba < 40) return { stufe: 'B (30–40 %)', sev: 'high', faktor: 1.3 };
  if (ba < 50) return { stufe: 'C (40–50 %)', sev: 'medium', faktor: 1.1 };
  if (ba < 60) return { stufe: 'D (50–60 %)', sev: 'medium', faktor: 1.0 };

  return null;
}

export const RULES = [
  {
    id: 'T01',
    kat: 'prol',
    sev: 'medium',
    titel: 'Forward-Darlehen prüfen',
    desc: 'Zinsbindung endet in 12–36 Monaten – Forward-Konditionen sichern.'
  },
  {
    id: 'T02',
    kat: 'prol',
    sev: 'urgent',
    titel: 'Anschluss-Finanzierung dringend',
    desc: 'Zinsbindung endet in unter 12 Monaten – Anschlussfinanzierung jetzt anstoßen.'
  },
  {
    id: 'T03',
    kat: 'aufst',
    sev: 'medium',
    titel: 'Aufstockung möglich (BA-gestaffelt)',
    desc: 'Niedriger Beleihungsauslauf der Bestandsimmobilie erlaubt Kapitalbeschaffung.'
  },
  {
    id: 'T04',
    kat: 'aufst',
    sev: 'medium',
    titel: 'Konsumkredit auf Bestands-Grundschuld',
    desc: 'Weite Sicherungszweckerklärung – günstige Nachbeleihung statt Konsumkredit.'
  },
  {
    id: 'T05',
    kat: 'aufst',
    sev: 'high',
    titel: 'Erbbaurecht-Refinanzierungsrisiko',
    desc: 'Erbbaurecht endet in unter 10 Jahren – Anschluss/Refi frühzeitig klären.'
  },
  {
    id: 'T07',
    kat: 'energ',
    sev: 'medium',
    titel: 'KfW 270 – Erneuerbare Energien',
    desc: 'PV-/EEG-Einspeisung vorhanden – KfW-270-Finanzierung prüfen.'
  },
  {
    id: 'T08',
    kat: 'energ',
    sev: 'medium',
    titel: 'Modernisierungsstau',
    desc: 'Baujahr vor 1990 ohne Modernisierung – Sanierungsfinanzierung ansprechen.'
  },
  {
    id: 'T09',
    kat: 'vermo',
    sev: 'medium',
    titel: 'Sondertilgungs-Vorschlag',
    desc: 'Hohes Bankguthaben bei laufendem Darlehen – Sondertilgung spart Zinsen.'
  },
  {
    id: 'T10',
    kat: 'vermo',
    sev: 'medium',
    titel: 'Tilgungsersatz: LV wird fällig',
    desc: 'Lebensversicherung als Tilgungsersatz wird in < 5 Jahren fällig.'
  },
  {
    id: 'T11',
    kat: 'vermo',
    sev: 'medium',
    titel: 'Bausparvertrag zuteilungsreif',
    desc: 'Zuteilung in < 24 Monaten – Einsatzplanung (Ablösung/Modernisierung).'
  },
  {
    id: 'T12',
    kat: 'bonit',
    sev: 'high',
    titel: 'Selbständigen-Antragsreife',
    desc: 'Selbständigkeit > 24 Monate – jetzt antragsfähig bei vielen Banken.'
  },
  {
    id: 'T13',
    kat: 'bonit',
    sev: 'medium',
    titel: 'Probezeit beendet – Antragsreife',
    desc: 'Probezeit in den letzten 3 Monaten geendet – Finanzierung jetzt möglich.'
  },
  {
    id: 'T14',
    kat: 'bonit',
    sev: 'medium',
    titel: 'Elternzeit endet – Wiedereinstieg',
    desc: 'Elternzeit endet in < 6 Monaten – Haushaltsrechnung verbessert sich.'
  },
  {
    id: 'T35',
    kat: 'bonit',
    sev: 'high',
    titel: 'Premium-Bonität: Liquidität > 250k',
    desc: 'Bankguthaben (Haushalt) über 250.000 € – Premium-Konditionen verhandeln.'
  },
  {
    id: 'T36',
    kat: 'bonit',
    sev: 'high',
    titel: 'Premium-Bonität: Steuerlast > 100k',
    desc: 'Jährliche Steuerlast (Haushalt) über 100.000 € – Beratungspotenzial Top-Klientel.'
  },
  {
    id: 'T15',
    kat: 'sich',
    sev: 'medium',
    titel: 'Mietabtretung verbessert Konditionen',
    desc: 'Mieteinnahmen > 500 € ohne Mietabtretung – Konditionsverbesserung möglich.'
  },
  {
    id: 'T16',
    kat: 'sich',
    sev: 'low',
    titel: 'Mieteingangskonto unverpfändet',
    desc: 'Mieteingangskonto ohne Verpfändung – Sicherheitenpaket optimierbar.'
  },
  {
    id: 'T17',
    kat: 'sich',
    sev: 'low',
    titel: 'Briefgrundschuld bereinigen',
    desc: 'Briefgrundschuld ohne dokumentierten Briefverbleib – klären/bereinigen.'
  },
  {
    id: 'T18',
    kat: 'lebens',
    sev: 'medium',
    titel: 'Neues Kind – Riester & KfW-Familie',
    desc: 'Geburt in den letzten 90 Tagen – Förderungen und Absicherung prüfen.'
  },
  {
    id: 'T19',
    kat: 'lebens',
    sev: 'low',
    titel: 'Heirat – Steuerklassen-Optimierung',
    desc: 'Familienstands-Wechsel – Steuerklassen und Absicherung optimieren.'
  },
  {
    id: 'T20',
    kat: 'cross',
    sev: 'low',
    soft: true,
    titel: 'EasyBill-Rechnungserstellung',
    desc: 'Selbständige Tätigkeit ohne EasyBill – Rechnungsmodul anbieten.',
    crossTarget: 'EASYBILL'
  },
  {
    id: 'T21',
    kat: 'cross',
    sev: 'medium',
    soft: true,
    titel: 'Vermögensauskunft fehlt',
    desc: 'Keine Vermögensauskunft erstellt – Grundlage für Anlageberatung.',
    crossTarget: 'EASYVERS'
  },
  {
    id: 'T22',
    kat: 'cross',
    sev: 'low',
    soft: true,
    titel: 'EasyImmo-Listing anbieten',
    desc: 'Vermietete Immobilie nicht in EasyImmo gelistet.',
    crossTarget: 'EASYIMMO_LISTING'
  },
  {
    id: 'T23',
    kat: 'cross',
    sev: 'medium',
    soft: true,
    titel: 'EasyMod-Sanierungsplanung',
    desc: 'Modernisierungs-Trigger aktiv – Sanierungsfahrplan über EasyMod.',
    crossTarget: 'EASYMOD'
  },
  {
    id: 'T25',
    kat: 'immo',
    sev: 'medium',
    titel: 'Investment-Immobilie erwerben',
    desc: 'Niedriger BA + ausreichendes Einkommen – Kapitalanlage-Immobilie möglich.'
  },
  {
    id: 'T26',
    kat: 'kred',
    sev: 'medium',
    titel: 'Privatkredite → Immobiliendarlehen',
    desc: 'Teure Konsumkredite können grundschuldbesichert umgeschuldet werden.'
  },
  {
    id: 'T24',
    kat: 'opt',
    sev: 'high',
    titel: 'Ratenreduzierung (Tilgung > 3 %)',
    desc: 'Hohe Tilgung – Rate lässt sich bei Bedarf deutlich reduzieren.'
  },
  {
    id: 'T27',
    kat: 'prol',
    sev: 'high',
    titel: 'Bank-Loss-Window',
    desc: 'Bestandszins deutlich unter Marktzins – Bestandsbank kämpft um Prolongation; früh verhandeln.'
  },
  {
    id: 'T28',
    // Eigene Kategorie 'p489' (Martin 11.08.: „die anschlussfinanzierung für
    // die sonderkündigung nach 10 Jahren … separate kachel") — vorher lief
    // das Signal unter 'prol' in der Anschluss-Kachel mit.
    kat: 'p489',
    sev: 'high',
    titel: '§ 489 BGB – kostenfreie Kündigung',
    desc: 'Mehr als 10 Jahre seit Vollauszahlung – jederzeit mit 6 Monaten Frist kündbar.'
  },
  {
    id: 'T29',
    kat: 'vermo',
    sev: 'medium',
    titel: 'Sondertilgungs-Headroom',
    desc: 'Liquidität und Sondertilgungsrecht vorhanden – Headroom nutzen.'
  },
  {
    id: 'T30',
    kat: 'prol',
    sev: 'medium',
    titel: 'Forward bei Bestandsbank anfragen',
    desc: 'Anschluss-Thema aktiv – Vergleichsangebot der Bestandsbank einholen.'
  },
  {
    id: 'T31',
    // Eigene Kategorie 'miete' (Martin 11.08.: „die Miete nicht angepasst …
    // das ist das ein Easyasset vorgang, das bitte als separate kachel").
    kat: 'miete',
    sev: 'medium',
    titel: 'Mietsteigerungs-Hebel → Refi',
    desc: 'Vermietet, alt, unmodernisiert – Mietanpassung + Refinanzierung kombinieren.'
  },
  {
    id: 'T32',
    kat: 'opt',
    sev: 'high',
    titel: 'Ratenreduzierung (Auslauf < 80 %)',
    desc: 'Beleihungsauslauf unter 80 % – die Bank stimmt einer Ratensenkung erfahrungsgemäß zu.'
  },
  {
    id: 'T33',
    kat: 'miete',
    sev: 'medium',
    titel: 'Mietanpassung ausschöpfen (EasyAsset)',
    desc: 'Vermietetes Bestandsobjekt – Mietanpassungsspielraum (§ 558 BGB) in EasyAsset prüfen.'
  },
  {
    id: 'T37',
    kat: 'antrag',
    sev: 'high',
    titel: 'Antragsreife: EP2-Anfragen erzeugen',
    desc: 'Alle EP2-Pflichtangaben vollständig – Einzelanfragen je Bank können erzeugt werden.'
  }
];

const RULE = Object.fromEntries(RULES.map((r) => [r.id, r]));

/**
 * Alle Chancen eines Vorgangs.
 *
 * @param {object} caseFull Voll-Aggregat (caseVoll.server.js)
 * @param {Date} [now]
 * @returns {Array<object>} Opportunity[]
 */
export function engine(caseFull, now = new Date()) {
  const out = [];
  const c = caseFull ?? {};
  const caseId = String(c._id);
  const ast = c.antragsteller ?? [];
  const kunde = ast.length
    ? ast
        .map((a) => `${a.nachname}`.trim())
        .filter(Boolean)
        .join(' & ') || c.name
    : c.name;
  const vermittler = c.bearbeiter ?? '';
  const signals = c.signals ?? {};
  const darlehen = c.darlehen ?? [];
  const immobilien = c.immobilien ?? [];
  const grundschulden = c.grundschulden ?? [];
  const bankguthaben = c.bankguthaben ?? 0;

  function push(ruleId, entityId, m, opts) {
    const r = RULE[ruleId];
    out.push({
      key: `${ruleId}-${caseId}-${entityId}`,
      ruleId,
      caseId,
      vorgangId: c.vorgangsnummer,
      entityId,
      kat: r.kat,
      sev: opts.sev ?? r.sev,
      soft: r.soft,
      titel: r.titel,
      desc: r.desc,
      empfehlung: opts.empfehlung,
      potential: eur(opts.potential),
      match: m,
      kunde,
      vermittler,
      crossTarget: r.crossTarget
    });
  }

  /* ── Darlehens-Trigger ── */
  let anschlussAktiv = false;
  let modTriggerAktiv = false;
  for (const d of darlehen) {
    const did = String(d._id);
    const mb = monateBis(d.bindEnd, now);
    const rest = d.restschuldAbloese ?? d.restschuld ?? 0;
    if (mb !== null && rest > 0) {
      if (mb >= 12 && mb <= 36) {
        anschlussAktiv = true;
        push(
          'T01',
          did,
          { monateBis: mb, restschuld: rest, geber: d.geber, sollzins: d.sollzins },
          {
            empfehlung: `Forward-Angebot für ${fmt(rest)} € einholen (Bindung endet in ${mb} Mon., ${d.geber ?? 'Bestandsbank'}).`,
            potential: rest * 0.01
          }
        );
      }
      if (mb >= 0 && mb < 12) {
        anschlussAktiv = true;
        push(
          'T02',
          did,
          { monateBis: mb, restschuld: rest, geber: d.geber },
          {
            empfehlung: `Anschlussfinanzierung über ${fmt(rest)} € sofort anstoßen – nur noch ${mb} Mon. Zinsbindung.`,
            potential: rest * 0.012
          }
        );
      }
    }
    // T10 – LV-Collateral fällig < 5 Jahre
    for (const col of d.collaterals ?? []) {
      if ((col.art === 'lv' || col.art === 'LV') && col.faelligkeitIso) {
        const mLV = monateBis(col.faelligkeitIso, now);
        if (mLV !== null && mLV >= 0 && mLV < 60)
          push(
            'T10',
            `${did}-lv`,
            { monateBis: mLV, betrag: col.betrag },
            {
              empfehlung: `LV (${fmt(col.betrag ?? 0)} €) wird in ${Math.round(mLV / 12)} J. fällig – Tilgungsersatz-Strategie planen.`,
              potential: (col.betrag ?? 0) * 0.008
            }
          );
      }
    }
    // T24 – Tilgung > 3 %. Der Satz wird notfalls aus Rate/Zins/Restschuld
    // GERECHNET (Martin 11.08.: „bei optimierung wird nichts ausgewertet") —
    // `tilgungSatzAktuell` ist im Bestand fast nie gepflegt, die drei
    // Rechengrößen dagegen schon.
    const tilgGerechnet =
      rest > 0 && (d.rate ?? 0) > 0 && d.sollzins != null
        ? ((d.rate * 12 - (rest * d.sollzins) / 100) / rest) * 100
        : null;
    const tilgSatz =
      d.tilgungSatzAktuell ?? (tilgGerechnet !== null ? Math.round(tilgGerechnet * 10) / 10 : 0);
    if (tilgSatz > 3 && rest > 0)
      push(
        'T24',
        did,
        {
          tilgung: tilgSatz,
          gerechnet: d.tilgungSatzAktuell == null,
          rate: d.rate,
          restschuld: rest
        },
        {
          empfehlung: `Tilgung ${tilgSatz} %${d.tilgungSatzAktuell == null ? ' (aus Rate/Zins gerechnet)' : ''} – Ratensenkung um bis zu ${fmt((d.rate ?? 0) * 0.3)} €/Mon. möglich.`,
          potential: rest * 0.005
        }
      );
    // T27 – Bestandszins ≪ Marktzins
    if (
      d.sollzins != null &&
      d.sollzins < MARKTZINS_AKTUELL - 1.5 &&
      rest > 0 &&
      mb !== null &&
      mb > 0
    ) {
      const ersparnis = rest * ((MARKTZINS_AKTUELL - d.sollzins) / 100);
      push(
        'T27',
        did,
        {
          sollzins: d.sollzins,
          marktzins: MARKTZINS_AKTUELL,
          restschuld: rest,
          zinsErsparnisEUR: eur(ersparnis)
        },
        {
          empfehlung: `Bestandszins ${d.sollzins} % vs. Markt ${MARKTZINS_AKTUELL} % – Bank-Loss-Window für Verhandlung nutzen (Δ ${fmt(ersparnis)} €/J.).`,
          potential: rest * 0.008
        }
      );
    }
    // T28 – §489 BGB
    if (d.startYear && now.getFullYear() - d.startYear > 10 && rest > 0)
      push(
        'T28',
        did,
        { startYear: d.startYear, jahre: now.getFullYear() - d.startYear, restschuld: rest },
        {
          empfehlung: `Darlehen läuft seit ${d.startYear} (> 10 J.) – kostenfreie Kündigung nach § 489 BGB möglich, Umschuldung über ${fmt(rest)} € prüfen.`,
          potential: rest * 0.01
        }
      );
    // T09/T29 – Sondertilgung bei Liquidität
    if (bankguthaben > 50000 && rest > 0) {
      push(
        'T09',
        did,
        { bankguthaben, restschuld: rest },
        {
          empfehlung: `Sondertilgung aus Guthaben (${fmt(bankguthaben)} €) vorschlagen – Zinsersparnis ca. ${fmt(Math.min(bankguthaben, rest) * ((d.sollzins ?? 3.5) / 100))} €/J.`,
          potential: Math.min(bankguthaben, rest) * 0.004
        }
      );
      if (d.sondertilgungProzent || d.sondertilgungRecht || d.sondertilgung)
        push(
          'T29',
          did,
          { bankguthaben, sondertilgung: d.sondertilgungProzent ?? true },
          {
            empfehlung: 'Sondertilgungsrecht vorhanden – Headroom dieses Jahr ausschöpfen.',
            potential: Math.min(bankguthaben, rest) * 0.003
          }
        );
    }
  }
  // T30 – Forward bei Bestandsbank, wenn Anschluss-Thema aktiv
  if (anschlussAktiv) {
    const d = darlehen.find((x) => monateBis(x.bindEnd, now) !== null);
    push(
      'T30',
      String(d?._id ?? 'case'),
      { geber: d?.geber },
      {
        empfehlung: `Parallel Vergleichsangebot der Bestandsbank (${d?.geber ?? '—'}) einholen.`,
        potential: (d?.restschuldAbloese ?? 0) * 0.002
      }
    );
  }

  /* ── Immobilien-Trigger ── */
  for (const im of immobilien) {
    const iid = String(im._id);
    const restJeImmo = darlehen
      .filter((d) => String(d.immobilieId) === iid)
      .reduce((s, d) => s + (d.restschuldAbloese ?? 0), 0);
    const mw = im.marktwert ?? 0;
    if (im.typ === 'bestand' && mw > 0) {
      const ba = (restJeImmo / mw) * 100;

      // T32 – Ratenreduzierung bei komfortablem Auslauf (Martin 11.08.):
      // unter 80 % Beleihungsauslauf trägt die Sicherheit die Bank —
      // eine Ratensenkung wird erfahrungsgemäß mitgetragen.
      if (restJeImmo > 0 && ba > 0 && ba < 80) {
        const rateJeImmo = darlehen
          .filter((dd) => String(dd.immobilieId) === iid)
          .reduce((s, dd) => s + (dd.rate ?? 0), 0);
        push(
          'T32',
          `${iid}-ratered`,
          { ba: Math.round(ba), restschuld: restJeImmo, rate: rateJeImmo },
          {
            empfehlung: `Beleihungsauslauf ${Math.round(ba)} % – Ratensenkung${
              rateJeImmo > 0 ? ` um bis zu ${fmt(rateJeImmo * 0.3)} €/Mon.` : ''
            } bei der Bank anfragen (Zustimmung wahrscheinlich).`,
            potential: restJeImmo * 0.004
          }
        );
      }

      // T33 – Mietanpassung ausschöpfen (EasyAsset-Vorgang, Martin 11.08.):
      // vermietet, aber ohne erfasste Anpassung/Marktmiete → Spielraum prüfen.
      if (im.nutzung === 'vermietet' && (im.mieteinnahmen ?? 0) > 0 && !im.mieteAngepasstAm) {
        push(
          'T33',
          `${iid}-miete`,
          { mieteinnahmen: im.mieteinnahmen },
          {
            empfehlung: `Ist-Miete ${fmt(im.mieteinnahmen)} €/Mon., keine Anpassung erfasst – Mietanpassungsspielraum (§ 558 BGB, Kappungsgrenze) in EasyAsset durchrechnen.`,
            potential: im.mieteinnahmen * 12 * 0.1
          }
        );
      }

      const st = baStufe(ba);
      if (st) {
        const aufstockBis80 = mw * 0.8 - restJeImmo;
        push(
          'T03',
          iid,
          { ba: Math.round(ba), stufe: st.stufe, aufstockBis80: eur(aufstockBis80) },
          {
            sev: st.sev,
            empfehlung: `BA ${Math.round(ba)} % (${st.stufe}) – Aufstockung bis ${fmt(aufstockBis80)} € (80 % BA) möglich.`,
            potential: aufstockBis80 * 0.01 * st.faktor
          }
        );
        // T25 – Investment bei BA < 60 + Einkommen
        const netto = ast.reduce((s, a) => s + (a.nettoeinkommen ?? 0), 0);
        if (netto >= 4000)
          push(
            'T25',
            iid,
            { ba: Math.round(ba), nettoeinkommen: netto },
            {
              empfehlung: `Eigenkapital-Hebel (BA ${Math.round(ba)} %) + Haushaltsnetto ${fmt(netto)} € – Kapitalanlage-Immobilie vorstellen.`,
              potential: 300000 * 0.01
            }
          );
        // T26 – Privatkredite umschulden
        const verb = c.verbindlichkeiten ?? [];
        const vsum = verb.reduce((s, v) => s + (v.betrag ?? 0), 0);
        if (vsum > 10000)
          push(
            'T26',
            iid,
            { verbindlichkeiten: eur(vsum), ba: Math.round(ba) },
            {
              empfehlung: `${fmt(vsum)} € Konsumkredite grundschuldbesichert umschulden (Zinsvorteil ca. ${fmt(vsum * 0.04)} €/J.).`,
              potential: vsum * 0.015
            }
          );
      }
    }
    if (im.erbbaurecht && im.erbbauEndeIso) {
      const j = monateBis(im.erbbauEndeIso, now);
      if (j !== null && j < 120)
        push(
          'T05',
          iid,
          { monateBis: j },
          {
            empfehlung: `Erbbaurecht endet in ${Math.max(0, Math.round(j / 12))} J. – Verlängerung/Refi jetzt strukturieren.`,
            potential: 2500
          }
        );
    }
    if ((im.baujahr ?? 9999) < 1990 && !im.modernisiert) {
      modTriggerAktiv = true;
      push(
        'T08',
        iid,
        { baujahr: im.baujahr },
        {
          empfehlung: `Baujahr ${im.baujahr}, unmodernisiert – Modernisierungs-/KfW-Finanzierung ansprechen.`,
          potential: 80000 * 0.01
        }
      );
    }
    if (
      (im.mieteinnahmen ?? 0) > 500 &&
      !(c.mietAbtretungen ?? []).some((mA) => String(mA.immobilieId) === iid)
    )
      push(
        'T15',
        iid,
        { mieteinnahmen: im.mieteinnahmen },
        {
          empfehlung: `Mietabtretung (${fmt(im.mieteinnahmen)} €/Mon.) anbieten – verbessert Konditionen.`,
          potential: 800
        }
      );
    if (im.nutzung === 'vermietet' && !signals.inEasyImmo)
      push(
        'T22',
        iid,
        {},
        { empfehlung: 'Objekt in EasyImmo listen (Vermarktung/Bewertung).', potential: 500 }
      );
    if (im.nutzung === 'vermietet' && (im.baujahr ?? 9999) < 1995 && !im.modernisiert)
      push(
        'T31',
        iid,
        { baujahr: im.baujahr, vglMiete: im.bewertung?.vglMieteWohn },
        {
          empfehlung: 'Mietanpassungs-Potenzial prüfen und mit Refinanzierung kombinieren.',
          potential: 1500
        }
      );
  }

  /* ── Grundschuld-Trigger ── */
  for (const gs of grundschulden) {
    const gid = String(gs._id);
    if (gs.szTyp === 'weit' && (gs.betrag ?? 0) > 0)
      push(
        'T04',
        gid,
        { glaeubiger: gs.glaeubigerName, betrag: gs.betrag },
        {
          empfehlung: `Weite SZE bei ${gs.glaeubigerName ?? '—'} (${fmt(gs.betrag)} €) – Nachbeleihung statt Konsumkredit anbieten.`,
          potential: (gs.betrag ?? 0) * 0.005
        }
      );
    if (gs.typ === 'brief' && !gs.briefVerbleib)
      push(
        'T17',
        gid,
        {},
        {
          empfehlung: 'Briefverbleib klären, ggf. Löschung/Umwandlung in Buchgrundschuld.',
          potential: 300
        }
      );
  }

  /* ── Nebenbeschäftigung / Energie ── */
  for (const nb of c.nebenbeschaeftigungen ?? []) {
    if (nb.typ === 'pv_eeg') {
      modTriggerAktiv = true;
      push(
        'T07',
        String(nb._id),
        { kwp: nb.details?.kwpAnlage },
        {
          empfehlung: `PV-Anlage (${nb.details?.kwpAnlage ?? '?'} kWp) – KfW 270 für Erweiterung/Speicher prüfen.`,
          potential: 1200
        }
      );
    }
    if (
      ['selbststaendig', 'gewerbe', 'freiberuflich'].includes(nb.typ) &&
      !signals.rechnungenInEasyBill
    )
      push(
        'T20',
        String(nb._id),
        {},
        { empfehlung: 'EasyBill für Rechnungen der Nebentätigkeit anbieten.', potential: 200 }
      );
  }

  /* ── Antragsteller-Trigger ── */
  for (const a of ast) {
    const aid = String(a._id);
    if (a.beschaeftigungsart === 'selbststaendig' && a.selbststaendigSeit) {
      const jahre = jahreSeit(a.selbststaendigSeit, now);
      if (jahre !== null && jahre * 12 > 24)
        push(
          'T12',
          aid,
          { monate: Math.round(jahre * 12) },
          {
            empfehlung: `Selbständig seit ${Math.round(jahre)} J. – BWA/EÜR einsammeln, jetzt antragsfähig.`,
            potential: 2000
          }
        );
      if (!signals.rechnungenInEasyBill)
        push(
          'T20',
          `${aid}-bill`,
          {},
          {
            empfehlung: 'EasyBill-Rechnungsmodul für die Selbständigkeit anbieten.',
            potential: 200
          }
        );
    }
    if (a.probezeitEndeIso) {
      const m = monateBis(a.probezeitEndeIso, now);
      if (m !== null && m <= 0 && m >= -3)
        push(
          'T13',
          aid,
          { endeVorMonaten: -m },
          {
            empfehlung: 'Probezeit gerade beendet – Finanzierungswunsch reaktivieren.',
            potential: 1500
          }
        );
    }
    if (a.elternzeitEndeIso) {
      const m = monateBis(a.elternzeitEndeIso, now);
      if (m !== null && m >= 0 && m < 6)
        push(
          'T14',
          aid,
          { monateBis: m, einkommenVorElternzeit: a.einkommenVorElternzeit },
          {
            empfehlung: `Elternzeit endet in ${m} Mon. – Haushaltsrechnung mit ${fmt(a.einkommenVorElternzeit ?? 0)} € neu rechnen.`,
            potential: 1200
          }
        );
    }
  }
  // T35/T36 – Paar-Summierung lt. Martins Vorgabe (Haushaltssumme)
  if (bankguthaben > 250000)
    push(
      'T35',
      'haushalt',
      { bankguthaben },
      {
        empfehlung: `Liquidität ${fmt(bankguthaben)} € – Premium-Konditionen & Private-Banking-Ansprache.`,
        potential: bankguthaben * 0.004
      }
    );
  const steuerSumme = ast.reduce((s, a) => s + (a.steuerlastJahr ?? 0), 0);
  if (steuerSumme > 100000)
    push(
      'T36',
      'haushalt',
      { steuerlastJahr: steuerSumme },
      {
        empfehlung: `Steuerlast ${fmt(steuerSumme)} €/J. (Haushalt) – Abschreibungs-Immobilie/Steueroptimierung ansprechen.`,
        potential: 5000
      }
    );

  /* ── Konten / Bauspar ── */
  for (const k of c.konten ?? []) {
    if (k.kontoArt === 'mieteingang' && !k.verpfaendet)
      push(
        'T16',
        String(k._id),
        {},
        {
          empfehlung: 'Mieteingangskonto verpfänden – stärkt das Sicherheitenpaket.',
          potential: 300
        }
      );
  }
  for (const b of c.bausparvertraege ?? []) {
    const m = monateBis(b.zuteilungsreifeIso, now);
    if (m !== null && m >= 0 && m < 24)
      push(
        'T11',
        String(b._id),
        { monateBis: m, betrag: b.betrag, gesellschaft: b.gesellschaft },
        {
          empfehlung: `BSV ${b.gesellschaft} (${fmt(b.betrag ?? 0)} €) zuteilungsreif in ${m} Mon. – Einsatz planen.`,
          potential: (b.betrag ?? 0) * 0.005
        }
      );
  }

  /* ── Lebensereignisse / Signale ── */
  for (const kind of c.kinder ?? []) {
    const m = monateBis(kind.geburtsdatum, now);
    if (m !== null && m <= 0 && m >= -3)
      push(
        'T18',
        String(kind._id),
        {},
        {
          empfehlung:
            'Geburt < 90 Tage – Riester-Zulagen, KfW-Familienförderung, Absicherung prüfen.',
          potential: 900
        }
      );
  }
  if (signals.familienstandWechselLetzte90Tage)
    push(
      'T19',
      'haushalt',
      {},
      { empfehlung: 'Heirat – Steuerklassenwahl und Risikoabsicherung optimieren.', potential: 400 }
    );
  if (!signals.vermoegensauskunftErstellt)
    push(
      'T21',
      'case',
      {},
      {
        empfehlung: 'Vermögensauskunft erstellen – Basis für EasyVers-/Anlageberatung.',
        potential: 600
      }
    );
  if (modTriggerAktiv)
    push(
      'T23',
      'case',
      {},
      {
        empfehlung: 'Sanierungsfahrplan über EasyMod anstoßen (Mod-Trigger aktiv).',
        potential: 800
      }
    );

  /* ── Antragsreife (T37) — antragsreife() ist rein/I/O-frei ── */
  const reife = antragsreife(caseFull);
  if (reife.schwelleErreicht) {
    const wunsch = immobilien.find((im) => im.typ === 'wunsch');
    const restschuldGesamt = darlehen.reduce(
      (s, d) => s + (d.restschuldAbloese ?? d.restschuld ?? 0),
      0
    );
    const volumen = wunsch?.kaufpreis ?? wunsch?.marktwert ?? restschuldGesamt;
    push(
      'T37',
      'case',
      { score: reife.score, zweck: c.zweck },
      {
        empfehlung:
          'Antragsreife 100 % – EP2-Einzelanfragen je Bank planen (Dry-run) und zur Freigabe vorlegen.',
        potential: volumen > 0 ? volumen * 0.01 : 2000
      }
    );
  }

  return out;
}

/**
 * Chancen mehrerer Vorgänge, dringlichste zuerst und bei gleicher Stufe der
 * höhere Ertrag oben — die Sortierung, die das Kachelbrett erwartet.
 *
 * Ein kaputter Einzelfall darf das Dashboard nicht leeren, deshalb wird je Fall
 * gefangen und weitergelaufen.
 *
 * @param {Array<object>} faelle Voll-Aggregate
 * @param {Date} [now]
 * @returns {Array<object>}
 */
export function chancenAusFaellen(faelle, now = new Date()) {
  const alle = [];
  for (const fall of Array.isArray(faelle) ? faelle : []) {
    try {
      alle.push(...engine(fall, now));
    } catch (e) {
      console.error('[opportunityEngine] Fall uebersprungen:', e?.message ?? e);
    }
  }

  return alle.sort(
    (a, b) => SEV_ORDER[a.sev] - SEV_ORDER[b.sev] || (b.potential ?? 0) - (a.potential ?? 0)
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · Bestand-Opportunities — REINE FUNKTIONEN, KEIN I/O.
//
// Herkunft: 1:1 aus views/pages/dashboard/partner/BestandsOpportunities.jsx
// gehoben (Auftrag Martin 12.08.2026, verbatim: „bitte diese opportunities aus
// dem bestand in die meine kachelansicht überführen. und matchen"). Die
// eigenständige Karte ist damit Geschichte — ihre Kategorien sind jetzt
// wählbare Kacheln des Kachelbretts (quelle 'bestandsopp' im kachelKatalog).
// GLEICHE Funktionen = GLEICHE Zahlen: genau das „matchen".
//
// Zwei Datenlagen, bewusst kombiniert (Kommentar der Ursprungsdatei):
//   A) ZINSANALYSE (Server, tagesaktuell) — jüngster Snapshot aus
//      GET /api/bibi/opportunities/aktuell (echte Darlehensrechnung).
//   B) HEURISTIK (Client, sofort) — Vorgangsliste + Kundenstamm.
// Ohne Snapshot gilt die Heuristik; mit Snapshot ersetzt die gerechnete
// Zinsanalyse die grobe Anschluss-Heuristik („Abschluss älter als 5 Jahre").
// ─────────────────────────────────────────────────────────────────────────────
import { STAGES_NACH_ART, stageArt } from '../../utils/stageKatalog.js';

const TAG_MS = 24 * 60 * 60 * 1000;

const ABSCHLUSS_STAGES = STAGES_NACH_ART.abschluss;
const OFFEN_STAGES = STAGES_NACH_ART.offen;

/** Alter in ganzen Tagen; ungültige Daten → null. */
function tage(datum) {
  const t = datum ? new Date(datum).getTime() : NaN;
  if (Number.isNaN(t)) return null;

  return Math.floor((Date.now() - t) / TAG_MS);
}

function name(app) {
  const n = `${app?.firstName || ''} ${app?.lastName || ''}`.trim();

  return n || (app?.caseId ? `Vorgang ${app.caseId}` : 'Ohne Namen');
}

const euro = (n) => `${Math.round(Number(n) || 0).toLocaleString('de-DE')} €`;

/** Kundenschlüssel eines Vorgangs — profileId, sonst normalisierter Name. */
function kundeKeyVon(app) {
  const pid = app?.profileId || app?.customerId;
  if (pid) return `profil-${String(pid)}`;
  const n = `${app?.firstName || ''} ${app?.lastName || ''}`.trim().toLowerCase();

  return n ? `name-${n}` : `fall-${String(app?.id ?? app?._id ?? '')}`;
}

/**
 * Fälle je KUNDE zusammenfassen (Martin 30.08.2026: „wenn ein Kunde als Case
 * doppelt auftaucht nur einmal der Kunde angezeigt werden"): ein Eintrag pro
 * Kunde, Ziel-Link ist der jüngste Fall, `faelleAnzahl` zeigt die Mehrfachlage.
 *
 * @param {Array<object>} apps  Vorgänge EINER Kategorie
 * @param {(a:object)=>string} sekundaerVon  zweite Zeile für den jüngsten Fall
 */
export function jeKunde(apps, sekundaerVon) {
  const karte = new Map();
  const sortiert = [...(apps || [])].sort((a, b) =>
    String(b?.updatedAt ?? b?.createdAt ?? '').localeCompare(
      String(a?.updatedAt ?? a?.createdAt ?? '')
    )
  );
  for (const a of sortiert) {
    const key = kundeKeyVon(a);
    const bekannt = karte.get(key);
    if (!bekannt) {
      karte.set(key, {
        id: a?.id,
        primaer: name(a),
        kundeKey: key,
        sekundaer: sekundaerVon(a),
        faelleAnzahl: 1,
        // Makler-Scope der Plattform (S7, 25.09.2026): die Ablage speichert
        // die Treffer org-weit und verengt erst beim Lesen auf eigene Fälle
        // (advisorId/editor = eigene roleId). Vom jüngsten Fall des Kunden —
        // dem Linkziel —, leer wenn die Quelle die Felder nicht liefert
        // (Kurzliste über die Browser-Sitzung projiziert sie nicht).
        advisorId: String(a?.advisorId ?? ''),
        editor: String(a?.editor ?? ''),
        // Betreuender Vermittler (Martin 29.09.2026) — Anzeigename, den der
        // Rechner aus advisorId/editor des jüngsten Falls auflöst und an den
        // Vorgang hängt; '' wenn die Quelle ihn nicht liefert, nie die Kennung.
        vermittler: String(a?.vermittler ?? '')
      });
    } else {
      bekannt.faelleAnzahl += 1;
    }
  }

  return [...karte.values()].map((e) => ({
    ...e,
    sekundaer:
      e.faelleAnzahl > 1 ? `${e.sekundaer} · ${e.faelleAnzahl} Fälle dieses Kunden` : e.sekundaer
  }));
}

/**
 * Aufmachung der Heuristik-Kategorien (Lage B) — Texte, Icons und Farben
 * WÖRTLICH aus BestandsOpportunities.jsx. Seit 25.09.2026 (S7, Ertrags-
 * potenzial-Ablage) als Konstante herausgezogen, damit kategorieMeta() die
 * Aufmachung ohne Rechenlauf liefern kann: die Ablage speichert nur die
 * Treffer, die Rekonstruktion setzt Titel/Text/Icon aus DIESER Quelle wieder
 * dazu. baueOpportunities() liest weiterhin von hier — eine Definition, keine
 * zweite Wahrheit.
 */
export const HEURISTIK_KATEGORIEN = [
  {
    key: 'anschluss',
    titel: 'Anschlussfinanzierung',
    text: 'Abschluss liegt über 5 Jahre zurück — Zinsbindung und §489-BGB-Fenster prüfen.',
    icon: 'tabler:refresh-dot',
    farbe: 'error'
  },
  {
    key: 'crosssell',
    titel: 'Cross-Sell nach Abschluss',
    text: 'Abschluss in den letzten 12 Monaten — EasyVers, EasyPower und Modernisierung ansprechen.',
    icon: 'tabler:heart-handshake',
    farbe: 'success'
  },
  {
    key: 'reaktivierung',
    titel: 'Reaktivierung',
    text: 'Beratung/Lead ohne Bewegung seit über 30 Tagen — nachfassen.',
    icon: 'tabler:alarm',
    farbe: 'warning'
  },
  {
    key: 'zweitechance',
    titel: 'Zweite Chance',
    text: 'Erfolglose Anträge — bei geänderter Zins- oder Bonitätslage neu bewerten.',
    icon: 'tabler:rotate-rectangle',
    farbe: 'info'
  },
  {
    key: 'ohnevorgang',
    titel: 'Kunden ohne Baufi-Vorgang',
    text: 'Bestandskunden ohne EasyBaufi-Vorgang — Finanzierungsbedarf abfragen.',
    icon: 'icon-park-outline:customer',
    farbe: 'secondary',
    hrefListe: '/customers'
  }
];

/** Aufmachung einer Heuristik-Kategorie nach Schlüssel (intern). */
function heuristikMeta(key) {
  return HEURISTIK_KATEGORIEN.find((k) => k.key === key);
}

/**
 * Heuristik-Kategorien aus Vorgängen + Kunden (Datenlage B).
 * Unverändert aus BestandsOpportunities.jsx — Assertions rechnen dagegen.
 */
export function baueOpportunities(apps, kunden) {
  const abschluesse = (apps || []).filter((a) => ABSCHLUSS_STAGES.includes(a?.stage));
  const anschluss = abschluesse.filter((a) => (tage(a?.createdAt) ?? 0) > 5 * 365);
  const crossSell = abschluesse.filter((a) => {
    const t = tage(a?.createdAt);

    return t !== null && t <= 365;
  });
  const reaktivierung = (apps || []).filter(
    (a) => OFFEN_STAGES.includes(a?.stage) && (tage(a?.createdAt) ?? 0) > 30
  );
  const zweiteChance = (apps || []).filter((a) => stageArt(a?.stage) === 'verloren');

  // Kunden ohne Baufi-Vorgang: über profileId der Vorgänge herausrechnen.
  const mitVorgang = new Set((apps || []).map((a) => a?.profileId).filter(Boolean));
  const ohneVorgang = (kunden || []).filter((k) => {
    const pid = k?.profileId || k?.id || k?._id;

    return pid && !mitVorgang.has(pid);
  });

  return [
    {
      ...heuristikMeta('anschluss'),
      eintraege: jeKunde(
        anschluss,
        (a) =>
          `Fall ${a?.caseId ?? '—'} · Abschluss vor ${Math.round((tage(a?.createdAt) ?? 0) / 365)} J.`
      )
    },
    {
      ...heuristikMeta('crosssell'),
      eintraege: jeKunde(
        crossSell,
        (a) => `Fall ${a?.caseId ?? '—'} · Abschluss vor ${tage(a?.createdAt) ?? '?'} Tagen`
      )
    },
    {
      ...heuristikMeta('reaktivierung'),
      eintraege: jeKunde(
        reaktivierung,
        (a) => `Fall ${a?.caseId ?? '—'} · seit ${tage(a?.createdAt) ?? '?'} Tagen offen`
      )
    },
    {
      ...heuristikMeta('zweitechance'),
      eintraege: jeKunde(zweiteChance, (a) => `Fall ${a?.caseId ?? '—'}`)
    },
    {
      ...heuristikMeta('ohnevorgang'),
      eintraege: ohneVorgang.map((k) => ({
        id: null, // kein Vorgang — Ziel ist die Kundenliste
        primaer:
          `${k?.firstName || k?.userProfile?.firstName || ''} ${k?.lastName || k?.userProfile?.lastName || ''}`.trim() ||
          k?.email ||
          'Ohne Namen',
        sekundaer: k?.email || '',
        // Ohne Vorgang gibt es keinen Fall-Berater (Vertrag 29.09.2026: '').
        vermittler: ''
      }))
    }
  ];
}

/**
 * Kategorienstand der Zinsanalyse. HOCHZÄHLEN, wenn der Lauf neue Kategorien
 * lernt: der Wert wandert mit jedem Lauf in `basis.kategorienVersion` des
 * Snapshots, und das Kachelbrett stößt bei einem ÄLTEREN Snapshot einmalig
 * automatisch einen neuen Lauf an — sonst stünden neue Kacheln so lange auf 0,
 * bis jemand von Hand rechnet (genau so blieben § 489 und Optimierung nach dem
 * Umbau vom 30.08. unsichtbar: „noch nicht umgesetzt", Martin 31.08.).
 * Version 2 = § 489 + Optimierung (30.08.2026).
 */
export const ZINS_KATEGORIEN_VERSION = 2;

/** Reihenfolge und Aufmachung der gerechneten Zinsanalyse-Kategorien (Lage A). */
export const ZINS_KATEGORIEN = [
  {
    key: 'zins_anschluss',
    kategorie: 'anschlussfinanzierung',
    titel: 'Anschlussfinanzierung (Zinsanalyse)',
    text: 'Gerechnet aus den erfassten Bestandsdarlehen: Zinsbindung endet in unter 36 Monaten.',
    icon: 'tabler:calendar-clock',
    farbe: 'error'
  },
  {
    key: 'zins_vorteil',
    kategorie: 'zinsvorteil',
    titel: 'Zinsvorteil-Chancen',
    text: 'Sollzins liegt über der besten aktuellen Marktkondition (ab 0,3 %-Punkten Differenz).',
    icon: 'tabler:trending-down',
    farbe: 'success'
  },
  {
    key: 'zins_volltilgung',
    kategorie: 'volltilgung',
    titel: 'Volltilgung in Sicht',
    text: 'Darlehen ist in unter 12 Monaten getilgt — die frei werdende Rate ist der Anlass.',
    icon: 'tabler:flag-check',
    farbe: 'info'
  },
  // 30.08.: § 489 und Optimierung aus der Zinsanalyse (vorher Opportunity-
  // Engine über die kaum gepflegte easyhypo-Darlehens-Collection → Dauer-0).
  {
    key: 'zins_sonderkuendigung',
    kategorie: 'sonderkuendigung489',
    titel: 'Sonderkündigung § 489',
    text: 'Vollauszahlung liegt über 10 Jahre zurück — jederzeit mit 6 Monaten Frist kündbar.',
    icon: 'tabler:lock-open',
    farbe: 'warning'
  },
  {
    key: 'zins_optimierung',
    kategorie: 'optimierung',
    titel: 'Optimierung',
    text: 'Aktueller Tilgungssatz über 3 % — Rate und Tilgung lassen sich deutlich senken.',
    icon: 'tabler:settings',
    farbe: 'info'
  }
];

/** Zweite Zeile eines Zinsanalyse-Eintrags: das Wichtigste zuerst, dann der Fallbezug. */
export function zinsSekundaer(o) {
  const teile = [];
  if (o?.kategorie === 'anschlussfinanzierung') {
    teile.push(
      o.monateBisZinsbindungsende < 0
        ? `Zinsbindung seit ${Math.abs(o.monateBisZinsbindungsende)} Mon. abgelaufen`
        : `Zinsbindung endet in ${o.monateBisZinsbindungsende} Mon.`
    );
    teile.push(`Restschuld z. Ablösetermin ${euro(o.restschuldAbloese)}`);
  } else if (o?.kategorie === 'zinsvorteil') {
    teile.push(`${o.sollzins} % statt ${o.marktzins} % (${o.marktAnbieter})`);
    teile.push(`${euro(o.ersparnisMonat)}/Monat`);
  } else if (o?.kategorie === 'sonderkuendigung489') {
    teile.push(`Vollauszahlung vor ~${o.jahreSeitBeginn} J. — § 489 BGB, 6 Monate Frist`);
    teile.push(`Restschuld ${euro(o.restschuldAktuell)}`);
    if (o?.ersparnisMonat > 0) teile.push(`${euro(o.ersparnisMonat)}/Monat Zinsvorteil`);
  } else if (o?.kategorie === 'optimierung') {
    teile.push(`Tilgung ${o.tilgungssatz} %`);
    if (o?.senkungMonat > 0) teile.push(`Rate bis ${euro(o.senkungMonat)}/Monat senkbar`);
  } else {
    teile.push(`Laufzeitende in ${o.monateBisLaufzeitende} Mon.`);
    if (o?.freiwerdendeRate > 0) teile.push(`${euro(o.freiwerdendeRate)}/Monat werden frei`);
  }
  if (o?.darlehensgeber) teile.push(o.darlehensgeber);

  return teile.filter(Boolean).join(' · ');
}

/** Zinsanalyse-Kategorien aus dem Snapshot (leer, wenn keiner existiert). */
export function baueZinsKategorien(snapshot) {
  const alle = Array.isArray(snapshot?.opportunities) ? snapshot.opportunities : [];
  if (!alle.length) return [];
  const neu = new Set(snapshot?.neueSchluessel ?? []);

  return ZINS_KATEGORIEN.map((k) => {
    const treffer = alle
      .filter((o) => o?.kategorie === k.kategorie)
      .sort((a, b) => (b?.score ?? 0) - (a?.score ?? 0));

    return {
      ...k,
      gerechnet: true,
      eintraege: treffer.map((o) => ({
        id: o?.fallId,
        // Opportunity-Schlüssel des Snapshots (je DARLEHEN eindeutig, der
        // Fall kann mehrere tragen). Die Ertragspotenzial-Ablage bildet daraus
        // die Chance-Id — ohne ihn fielen zwei Darlehen desselben Falls beim
        // Org-übergreifenden Dedupe auf eine Id zusammen (Befund 26.09.2026).
        schluessel: o?.schluessel,
        // Kennzeichnet die gerechnete Lage A: die Rekonstruktion prüft den
        // Makler-Scope nur bei Plattform-Heuristik-Treffern, nicht hier.
        zinsanalyse: true,
        primaer: `${o?.kunde || 'Ohne Namen'}${neu.has(o?.schluessel) ? ' · NEU' : ''}`,
        // Kundenschlüssel fürs Dedupe der Kachel-Anzeige (Martin 30.08.:
        // „wenn ein Kunde als Case doppelt auftaucht nur einmal der Kunde").
        kundeKey: String(o?.kundeSchluessel || o?.kunde || o?.fallId || ''),
        sekundaer: zinsSekundaer(o),
        // Kundenebene: dasselbe Darlehen wurde aus N Fällen zusammengeführt —
        // >1 verletzt „pro Kunde nur ein Fall pro Objekt" (sichtbarer Hinweis).
        faelleAnzahl: Array.isArray(o?.faelle) ? o.faelle.length : undefined,
        // Strukturfelder für die Zeitachsen-Ansicht (Martin 12.08.: „schön
        // übersichtlich nach monaten jahren wann welche finanzierung ansteht,
        // … keine einfache tabelle") — nur bei der Anschlussfinanzierung belegt.
        monate:
          k.kategorie === 'anschlussfinanzierung' &&
          Number.isFinite(Number(o?.monateBisZinsbindungsende))
            ? Number(o.monateBisZinsbindungsende)
            : null,
        betrag: Number.isFinite(Number(o?.restschuldAbloese)) ? Number(o.restschuldAbloese) : null,
        geber: String(o?.darlehensgeber ?? ''),
        // Betreuender Vermittler des Plattform-Falls (Martin 29.09.2026) —
        // vom Rechner an die Snapshot-Chance gehängt; '' wenn unbekannt.
        vermittler: String(o?.vermittler ?? '')
      }))
    };
  }).filter((k) => k.eintraege.length > 0);
}

/** Monatsnamen kurz — für die Zeitachsen-Beschriftung. */
const MONAT_KURZ = [
  'Jan',
  'Feb',
  'Mär',
  'Apr',
  'Mai',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Okt',
  'Nov',
  'Dez'
];

/**
 * Anschluss-Treffer als ZEITACHSE: Gruppen je Kalendermonat des
 * Zinsbindungsendes (heute + `monate`), abgelaufene Bindungen zuerst.
 * Dringlichkeit steuert die Farbe der Ansicht:
 *   'abgelaufen' (rot) · 'dringend' ≤ 6 Mon. (orange) · 'bald' ≤ 12 Mon.
 *   (blau) · 'spaeter' (grau).
 *
 * @param {Array}  eintraege baueZinsKategorien-Einträge (mit `monate`)
 * @param {number} jetztMs   Bezugszeitpunkt (Tests: fest verdrahtet)
 * @returns {Array<{schluessel:string, label:string, jahr:number|null,
 *                  dringlichkeit:string, summe:number, eintraege:Array}>}
 */
export function anschlussZeitachse(eintraege, jetztMs = Date.now()) {
  const heute = new Date(jetztMs);
  const gruppen = new Map();

  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!Number.isFinite(e?.monate)) continue;
    let schluessel;
    let label;
    let jahr = null;
    let sortierung;
    if (e.monate < 0) {
      schluessel = 'abgelaufen';
      label = 'Zinsbindung abgelaufen';
      sortierung = -1;
    } else {
      const ziel = new Date(heute.getFullYear(), heute.getMonth() + e.monate, 1);
      jahr = ziel.getFullYear();
      schluessel = `${jahr}-${String(ziel.getMonth() + 1).padStart(2, '0')}`;
      label = `${MONAT_KURZ[ziel.getMonth()]} ${jahr}`;
      sortierung = jahr * 12 + ziel.getMonth();
    }
    if (!gruppen.has(schluessel)) {
      gruppen.set(schluessel, { schluessel, label, jahr, sortierung, summe: 0, eintraege: [] });
    }
    const gruppe = gruppen.get(schluessel);
    gruppe.eintraege.push(e);
    gruppe.summe += Number(e.betrag) || 0;
  }

  return [...gruppen.values()]
    .sort((a, b) => a.sortierung - b.sortierung)
    .map((g) => {
      const minMonate = Math.min(...g.eintraege.map((e) => e.monate));

      return {
        schluessel: g.schluessel,
        label: g.label,
        jahr: g.jahr,
        dringlichkeit:
          g.schluessel === 'abgelaufen'
            ? 'abgelaufen'
            : minMonate <= 6
              ? 'dringend'
              : minMonate <= 12
                ? 'bald'
                : 'spaeter',
        summe: g.summe,
        eintraege: g.eintraege
          .slice()
          .sort((a, b) => a.monate - b.monate || (Number(b.betrag) || 0) - (Number(a.betrag) || 0))
      };
    });
}

/**
 * DIE Brücke ins Kachelbrett: eine Karte oppKey → Kategorie, mit exakt der
 * Auflösung, die vorher die Kachelreihe der Bestand-Karte hatte:
 *
 *   anschluss    Zinsanalyse ersetzt Heuristik (sonst dieselbe Chance zweimal
 *                mit unterschiedlichen Zahlen)
 *   volltilgung  nur Zinsanalyse; ohne Treffer leer (0-Kachel, Reihe stabil)
 *   zinsvorteil  nur Zinsanalyse; ohne Treffer leer
 *   übrige       Heuristik (crosssell, reaktivierung, zweitechance, ohnevorgang)
 *
 * fuelleKachel() im kachelKatalog liest daraus anzahl/beispiele; die
 * Trefferlisten-Dialoge bekommen die vollständigen eintraege.
 */
export function bestandsOppKarte(apps, kunden, snapshot) {
  const zins = new Map(baueZinsKategorien(snapshot).map((k) => [k.key, k]));
  const heuristik = new Map(baueOpportunities(apps, kunden).map((k) => [k.key, k]));
  const leereZins = (key) => {
    const def = ZINS_KATEGORIEN.find((z) => z.key === key);

    return def ? { ...def, eintraege: [] } : { eintraege: [] };
  };

  return {
    anschluss: zins.get('zins_anschluss') ?? heuristik.get('anschluss'),
    volltilgung: zins.get('zins_volltilgung') ?? leereZins('zins_volltilgung'),
    zinsvorteil: zins.get('zins_vorteil') ?? leereZins('zins_vorteil'),
    // § 489 und Optimierung gibt es NUR gerechnet (keine Heuristik-Ersatzlage):
    // ohne Snapshot bleiben die Kacheln leer, statt etwas zu erfinden.
    sonderkuendigung: zins.get('zins_sonderkuendigung') ?? leereZins('zins_sonderkuendigung'),
    optimierung: zins.get('zins_optimierung') ?? leereZins('zins_optimierung'),
    crosssell: heuristik.get('crosssell'),
    reaktivierung: heuristik.get('reaktivierung'),
    zweitechance: heuristik.get('zweitechance'),
    ohnevorgang: heuristik.get('ohnevorgang')
  };
}

/**
 * Welche Definition hinter einem oppKey des Kachelbretts steht — dieselbe
 * Auflösung wie in bestandsOppKarte(), nur ohne Daten:
 *   Zinsanalyse (ZINS_KATEGORIEN): anschluss, volltilgung, zinsvorteil,
 *                                  sonderkuendigung, optimierung
 *   Heuristik (HEURISTIK_KATEGORIEN): crosssell, reaktivierung, zweitechance,
 *                                     ohnevorgang
 * `anschluss` gibt es in beiden Lagen; ohne Snapshot greift die Heuristik —
 * dafür `{ gerechnet: false }` übergeben.
 */
const OPP_KEY_ZINS = {
  anschluss: 'zins_anschluss',
  volltilgung: 'zins_volltilgung',
  zinsvorteil: 'zins_vorteil',
  sonderkuendigung: 'zins_sonderkuendigung',
  optimierung: 'zins_optimierung'
};

/**
 * Aufmachung einer Bestand-Chancen-Kategorie zu ihrem oppKey (Kachelkatalog):
 * Titel, Text, Icon, Farbe und — nur bei „Kunden ohne Vorgang" — der Link
 * auf die Kundenliste. Für die Ertragspotenzial-Ablage (S7, 25.09.2026):
 * dort liegen nur die Treffer, die Anzeige setzt die Kategorie hier wieder
 * zusammen. Es sind EXAKT die Definitionen aus ZINS_KATEGORIEN und
 * HEURISTIK_KATEGORIEN — keine eigene Textfassung.
 *
 * @param {string} oppKey  Schlüssel aus bestandsOppKarte()
 * @param {{gerechnet?:boolean}} [opt] false → Heuristik-Fassung, wo es eine gibt
 * @returns {{titel:string, text:string, icon:string, farbe:string,
 *            hrefListe?:string}|null} null bei unbekanntem Schlüssel
 */
export function kategorieMeta(oppKey, opt = {}) {
  const key = String(oppKey ?? '');
  const gerechnet = opt.gerechnet !== false;
  const zinsKey = OPP_KEY_ZINS[key];
  const def =
    zinsKey && (gerechnet || !heuristikMeta(key))
      ? ZINS_KATEGORIEN.find((z) => z.key === zinsKey)
      : heuristikMeta(key);
  if (!def) return null;

  return {
    titel: def.titel,
    text: def.text,
    icon: def.icon,
    farbe: def.farbe,
    ...(def.hrefListe ? { hrefListe: def.hrefListe } : {})
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — reine Rechen- und Formatierlogik.
// 1:1 portiert aus easyimmo-v2.html (Zeilen 656–664, 1247–1330, 1483–1610).
// Keine React-Abhängigkeit → einzeln testbar.
// ─────────────────────────────────────────────────────────────────────────────
import {
  ALLE_COMPLEX,
  ALLE_LABELS,
  ALLE_SKIP,
  GREST,
  GREST_FALLBACK,
  LONGTEXT,
  MARKT_PROVISION,
  WOHN_TYPEN
} from './konstanten';

// ── Formatierer (exakt wie im Original) ──────────────────────────────────────

/** fE: Betrag in € — '—' bei leer/NaN, sonst gerundet mit Tausenderpunkt. */
export function fE(n) {
  return (!n && n !== 0) || isNaN(n) ? '—' : Math.round(n).toLocaleString('de-DE') + ' €';
}

/** fP: Prozentwert — 2 bis 3 Nachkommastellen. */
export function fP(n) {
  return (!n && n !== 0) || isNaN(n)
    ? '—'
    : (+n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + ' %';
}

/** fPct2: genau 2 Nachkommastellen (Provisions-Empfehlung). */
export function fPct2(n) {
  return Number(n || 0).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/** fD: deutsches Datum + HH:MM. */
export function fD(s) {
  if (!s) return '—';
  const d = new Date(s);
  return isNaN(d)
    ? String(s)
    : d.toLocaleDateString('de-DE') +
        ' ' +
        d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

/** dash: leerer Wert → '—'. */
export function dash(s) {
  return s || '—';
}

/** Gesamtkaufpreis: Wohnung/Haus + Stellplätze. */
export function kp(o) {
  return (+o?.kpW || 0) + (+o?.kpS || 0);
}

/** Preis pro m² (0 wenn nicht berechenbar). */
export function preisProM2(o) {
  const k = kp(o);
  return k && o?.fl ? k / o.fl : 0;
}

/** Provisionsbetrag netto: Prozentsatz auf Kaufpreis, ggf. MwSt. herausgerechnet. */
export function provBetragNetto(o, prozent) {
  if (!prozent) return null;
  return (kp(o) * prozent) / 100 / (o?.mwstProv ? 1.19 : 1);
}

/** Adresszeile „Straße Nr., PLZ Ort" (führende/abschließende Kommas entfernt). */
export function adressZeile(o) {
  return (
    (
      `${o?.str || ''} ${o?.hausnr || ''}`.trim() +
      ', ' +
      `${o?.plz || ''} ${o?.stt || ''}`.trim()
    ).replace(/^,\s*|,\s*$/g, '') || ''
  );
}

/** Anzeigetitel eines Objekts (Fallback: Typ + Zimmerzahl). */
export function objektTitel(o) {
  return (
    o?.objekttitel ||
    (o?.typ || o?.objektart || 'Objekt') + (o?.anzZi ? ', ' + o.anzZi + ' Zimmer' : '')
  );
}

/**
 * Marktwert-Abweichung in % gegenüber dem Angebotspreis.
 * ACHTUNG: _mw existiert nur in den Demo-Daten — kein Feld im Mongoose-Model.
 */
export function marktwertAbweichung(o) {
  const mw = o?._mw || null;
  if (!mw) return null;
  return ((kp(o) - mw) / mw) * 100;
}

/** Badge-Text der Angebotskarte: „Fair bewertet" bei |diff| < 5. */
export function angebotsBadge(o) {
  const diff = marktwertAbweichung(o);
  return diff !== null && Math.abs(diff) < 5 ? 'Fair bewertet' : 'Angebot';
}

// ── Provisions-Maximalempfehlung (Halbteilungsgrundsatz §656a–d BGB) ─────────

/**
 * provMax — exakt die Logik des Originals (Zeile 1532).
 * → { inScope, empfMaxKaeufer, seller, buyer, MARKT, konform }
 */
export function provMax(o) {
  const inScope =
    o?.vermarktungsart === 'Kauf' &&
    (WOHN_TYPEN.includes(o?.typ) || ['Wohnung', 'Haus'].includes(o?.objektart)) &&
    !o?.kapitalanlage;
  const seller = +o?.innenProv || 0;
  const buyer = +o?.aussenProv || 0;
  const empfMaxKaeufer = inScope
    ? Math.min(seller || MARKT_PROVISION, MARKT_PROVISION)
    : MARKT_PROVISION;
  const konform = inScope ? buyer <= (seller || buyer) + 0.001 : true;
  return { inScope, empfMaxKaeufer, seller, buyer, MARKT: MARKT_PROVISION, konform };
}

// ── Kalkulation (Kaufnebenkosten · Finanzierung · Rendite) ───────────────────

/** Vorbelegung des Kalkulations-Tabs aus dem Objekt (Original Zeile 1580). */
export function kalkVorbelegung(o) {
  const k = kp(o);
  return {
    kp: k,
    bl: o?.bl || 'Nordrhein-Westfalen',
    notar: 2,
    prov: o?.aussenProv || 3.57,
    ek: Math.round(k * 0.2),
    zins: 3.8,
    tilg: 2,
    miete: o?.vermietet ? Math.round(k * 0.035) : 0
  };
}

/** kalkCompute — exakt die Rechenkette des Originals (Zeile 1594). */
export function kalkBerechnen(e) {
  const kp0 = +e.kp || 0;
  const gPct = GREST[e.bl] || GREST_FALLBACK;
  const grest = (kp0 * gPct) / 100;
  const notar = (kp0 * (+e.notar || 0)) / 100;
  const prov = (kp0 * (+e.prov || 0)) / 100;
  const nk = grest + notar + prov;
  const gesamt = kp0 + nk;
  const ek = +e.ek || 0;
  const darlehen = Math.max(0, gesamt - ek);
  const rate = (darlehen * ((+e.zins || 0) + (+e.tilg || 0))) / 100 / 12;
  const miete = +e.miete || 0;
  const rend = kp0 ? (miete / kp0) * 100 : 0;
  const cash = miete / 12 - rate;
  return { gPct, grest, notar, prov, nk, gesamt, ek, darlehen, rate, miete, rend, cash };
}

/**
 * Finanzierungsbetrag-Vorschlag im Modal „Finanzierung anstoßen".
 * Nutzt bewusst die v1-Kalkulationsfelder gst/gb/not2/ekp aus dem Model.
 */
export function finanzierungsVorschlag(o) {
  const k = kp(o);
  return Math.round(
    k *
      (1 + ((+o?.gst || 5) + (+o?.gb || 0.5) + (+o?.not2 || 1)) / 100) *
      (1 - (+o?.ekp || 10) / 100)
  );
}

// ── KI-Bild (Pollinations, ohne Key) ─────────────────────────────────────────

const KI_TYP_MAP = {
  Etagenwohnung: 'multi-storey apartment building exterior',
  Erdgeschosswohnung: 'apartment building exterior',
  Penthouse: 'modern penthouse building',
  Maisonette: 'apartment building exterior',
  Dachgeschosswohnung: 'apartment building with attic floor',
  Wohnung: 'apartment building exterior',
  Einfamilienhaus: 'single family house exterior with garden',
  Mehrfamilienhaus: 'multi-family apartment house exterior',
  Doppelhaushälfte: 'semi-detached house exterior',
  Reihenhaus: 'terraced house exterior',
  Reihenendhaus: 'terraced house exterior',
  Reihenmittelhaus: 'terraced house exterior',
  Haus: 'residential house exterior',
  Bürogebäude: 'office building exterior',
  'Wohn- und Geschäftshaus': 'mixed-use residential and commercial building',
  Grundstück: 'empty building plot with grass',
  Gewerbe: 'commercial building exterior',
  Anlage: 'residential investment property exterior'
};

const KI_ZUSTAND_MAP = {
  gepflegt: 'well maintained',
  saniert: 'freshly renovated',
  neuwertig: 'like new condition',
  renovierungsbedürftig: 'in need of renovation'
};

export function kiSeed(o) {
  let h = 0;
  const s = String(o?.immoNr || o?.id || 'x');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return (o?._seedOffset || 0) + (h % 100000);
}

/** Prompt aus Objektdaten — die Adresse wird BEWUSST nicht übergeben. */
export function kiPrompt(o) {
  const t = KI_TYP_MAP[o?.typ] || KI_TYP_MAP[o?.objektart] || 'residential building exterior';
  const zu = KI_ZUSTAND_MAP[o?.zustand] || '';
  const parts = ['professional real estate photography', t];
  const bj = String(o?.bj || '').replace(/\D/g, '');
  if (bj)
    parts.push('built around ' + bj + (+bj < 1990 ? ', typical german post-war architecture' : ''));
  if (o?.bauart === 'Massivbau') parts.push('solid masonry facade');
  if (zu) parts.push(zu);
  if (/balkon/i.test((o?.desc || '') + (o?.textAusst || ''))) parts.push('with balconies');
  parts.push('quiet german residential street, sunny day, blue sky, photorealistic, high quality');
  return parts.join(', ');
}

export function kiBildUrl(o) {
  return (
    'https://image.pollinations.ai/prompt/' +
    encodeURIComponent(kiPrompt(o)) +
    '?width=1200&height=600&nologo=true&seed=' +
    kiSeed(o)
  );
}

// ── KI-Texte (Pollinations Text-API) + deterministischer Fallback ────────────

export function kiTextFallback(o) {
  const ort = [o?.plz, o?.stt].filter(Boolean).join(' ') + (o?.ortsteil ? ', ' + o.ortsteil : '');
  const desc =
    `Diese ${o?.zustand || 'gepflegte'} ${o?.typ || o?.objektart || 'Immobilie'}` +
    `${o?.fl ? ` (ca. ${o.flExakt || o.fl} m²)` : ''}${o?.etage ? ` im ${o.etage}` : ''} bietet ` +
    `${o?.anzZi ? `${o.anzZi} gut geschnittene Zimmer` : 'großzügige Räume'}` +
    `${o?.bj ? `, Baujahr ${o.bj}` : ''}. ` +
    (o?.vermietet
      ? 'Die Wohnung ist aktuell vermietet und eignet sich ideal als Kapitalanlage mit laufenden Mieteinnahmen.'
      : 'Der Grundriss ist durchdacht und flexibel nutzbar.');
  const textLage =
    `Das Objekt liegt in ${ort || 'einer gewachsenen Wohnlage'}. ` +
    'Geschäfte des täglichen Bedarfs, Schulen und Kitas sowie Anschluss an den ÖPNV sind fußläufig bzw. gut erreichbar.';
  const textAusst =
    `${o?.heizung ? `Beheizt wird über ${o.heizung}. ` : ''}` +
    `${o?.bodenbelag ? `Als Bodenbelag kommt ${o.bodenbelag} zum Einsatz. ` : ''}` +
    `${o?.energietraeger ? `Hauptenergieträger ist ${o.energietraeger}. ` : ''}` +
    `Insgesamt präsentiert sich das Objekt in ${o?.zustand || 'gepflegtem'} Zustand.`;
  return { desc, textLage, textAusst };
}

/** Prompt-Basis für die drei KI-Texte (Objektbeschreibung / Lage / Ausstattung). */
export function kiTextPrompt(o, rolle) {
  const eck = [
    o?.typ || o?.objektart,
    o?.fl ? 'ca. ' + (o.flExakt || o.fl) + ' m²' : '',
    o?.anzZi ? o.anzZi + ' Zimmer' : '',
    o?.bj ? 'Baujahr ' + o.bj : '',
    o?.zustand,
    o?.heizung ? 'Heizung: ' + o.heizung : '',
    o?.vermietet ? 'aktuell vermietet' : ''
  ]
    .filter(Boolean)
    .join(', ');
  const ort = [o?.plz, o?.stt].filter(Boolean).join(' ') + (o?.ortsteil ? '-' + o.ortsteil : '');
  return (
    `Schreibe einen ${rolle} für ein deutsches Immobilien-Exposé: sachlich, ansprechend, ` +
    `ohne Übertreibung, 3-5 Sätze, ausschließlich Fließtext ohne Überschrift und ohne Aufzählung. ` +
    `Objekt: ${eck || 'Wohnimmobilie'}. Lage: ${ort || 'Deutschland'}.`
  );
}

// ── Besichtigungs-Slots ──────────────────────────────────────────────────────

/** Genau 9 Slots ab morgen, nur Mo–Fr, je Tag 10:00 / 14:00 / 17:30. */
export function slotListe() {
  const out = [];
  let d = new Date();
  let schutz = 0;
  while (out.length < 9 && schutz < 60) {
    schutz++;
    d = new Date(d.getTime() + 86400000);
    const wd = d.getDay();
    if (wd === 0 || wd === 6) continue;
    const iso =
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0');
    for (const t of ['10:00', '14:00', '17:30']) {
      if (out.length < 9) {
        out.push({
          date: d.toLocaleDateString('de-DE', {
            weekday: 'short',
            day: '2-digit',
            month: '2-digit'
          }),
          time: t,
          iso
        });
      }
    }
  }
  return out;
}

// ── Kalender ─────────────────────────────────────────────────────────────────

/** Alle Termine aus interessenten[].terminISO UND besichtigungen[].terminISO. */
export function alleTermine(objs) {
  const evs = [];
  (objs || []).forEach((o) => {
    (o.interessenten || []).forEach((i) => {
      if (i.terminISO) evs.push({ iso: i.terminISO, who: i.name, status: i.status, o });
    });
    (o.besichtigungen || []).forEach((b) => {
      if (b.terminISO) evs.push({ iso: b.terminISO, who: b.name, status: 'Besichtigung', o });
    });
  });
  return evs;
}

/**
 * Monatsraster: 42 Zellen, Montag = Spalte 0. Zeile 6 nur, wenn belegt.
 * → { wochen: [[zelle…]] } mit zelle = { tag|null, heute, events[] }
 */
export function kalenderRaster(jahr, monat, termine) {
  const byDay = {};
  (termine || []).forEach((e) => {
    const d = new Date(e.iso);
    if (d.getFullYear() === jahr && d.getMonth() === monat) {
      (byDay[d.getDate()] = byDay[d.getDate()] || []).push(e);
    }
  });
  const start = (new Date(jahr, monat, 1).getDay() + 6) % 7;
  const days = new Date(jahr, monat + 1, 0).getDate();
  const heuteS = new Date().toDateString();
  const zellen = [];
  let dn = 1;
  for (let i = 0; i < 42; i++) {
    if (i < start || dn > days) {
      zellen.push({ tag: null, heute: false, events: [] });
      continue;
    }
    zellen.push({
      tag: dn,
      heute: new Date(jahr, monat, dn).toDateString() === heuteS,
      events: (byDay[dn] || []).slice().sort((a, b) => a.iso.localeCompare(b.iso))
    });
    dn++;
  }
  const wochen = [];
  for (let r = 0; r < 6; r++) {
    const seg = zellen.slice(r * 7, r * 7 + 7);
    if (r < 5 || seg.some((c) => c.tag !== null)) wochen.push(seg);
  }
  return wochen;
}

// ── ICS-Generierung (Google / Microsoft / Apple) ─────────────────────────────

export function icsVevent(o, startISO, mins, extra) {
  const s = new Date(startISO);
  const e = new Date(s.getTime() + (mins || 30) * 60000);
  const fmt = (d) =>
    d.getFullYear() +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0') +
    'T' +
    String(d.getHours()).padStart(2, '0') +
    String(d.getMinutes()).padStart(2, '0') +
    '00';
  const adr = (
    `${o?.str || ''} ${o?.hausnr || ''}`.trim() +
    ', ' +
    `${o?.plz || ''} ${o?.stt || ''}`.trim()
  ).replace(/[,;]/g, ' ');
  return [
    'BEGIN:VEVENT',
    'UID:' + (o?.immoNr || o?.id) + '-' + fmt(s) + '@easyimmo',
    'DTSTART:' + fmt(s),
    'DTEND:' + fmt(e),
    'SUMMARY:Besichtigung ' +
      String(o?.objekttitel || o?.typ || 'Objekt').replace(/[,;\\]/g, ' ') +
      (extra || ''),
    'LOCATION:' + adr,
    'DESCRIPTION:Besichtigungstermin über EasyImmo Web-Exposé',
    'END:VEVENT'
  ].join('\r\n');
}

export function icsWrap(v) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EasyImmo//DE', v, 'END:VCALENDAR'].join(
    '\r\n'
  );
}

export function icsDownload(name, inhalt) {
  const b = new Blob([inhalt], { type: 'text/calendar' });
  const u = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}

// ── „Alle Felder" ────────────────────────────────────────────────────────────

const prettyKey = (k) =>
  k
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();

export function alleLabel(k) {
  return ALLE_LABELS[k] || prettyKey(k);
}

/** Alle skalaren Felder eines Objekts, alphabetisch nach deutschem Label. */
export function alleKeysSortiert(o) {
  return Object.keys(o || {})
    .filter((k) => !ALLE_SKIP.has(k) && !ALLE_COMPLEX.has(k) && typeof o[k] !== 'object')
    .sort((a, b) => alleLabel(a).localeCompare(alleLabel(b), 'de'));
}

/** Langtext-Erkennung: LONGTEXT-Set ODER String länger als 90 Zeichen. */
export function istLangtext(o, k) {
  return LONGTEXT.has(k) || (typeof o?.[k] === 'string' && o[k].length > 90);
}

/** Zähler der Listenfelder („Interessenten: 3 · Wohneinheiten: 2"). */
export function komplexZaehler(o) {
  return [...ALLE_COMPLEX]
    .filter((k) => Array.isArray(o?.[k]) && o[k].length)
    .map((k) => alleLabel(k) + ': ' + o[k].length);
}

/** Booleans als Ja/Nein, leere Werte als '—'. */
export function alleWert(v) {
  if (typeof v === 'boolean') return v ? 'Ja' : 'Nein';
  return v === '' || v == null ? '—' : String(v);
}

/** Suche über die Liste — Substring-Match wie im Original. */
export function objektPasst(o, q) {
  if (!q) return true;
  const s = q.toLowerCase();
  return [o.immoNr, o.objekttitel, o.stt, o.str, o.plz, o.typ].some((x) =>
    String(x || '')
      .toLowerCase()
      .includes(s)
  );
}

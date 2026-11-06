// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Auswertungslogik der Profi-Module.
//
// Reine Funktionen ohne React: aus der geladenen Objektliste werden die
// Ansichten Interessenten · Kontakte · Gesuchabgleich · Objektangebote ·
// Marktwert · Dokumentencenter · Aufgaben · Maklerbuch · Erfolgsstatistik ·
// Vertriebssteuerung · Abrechnungen abgeleitet.
//
// Grundsatz (Martin 12.08.2026, „Akten maximal vollständig befüllen"): Es wird
// NICHTS erfunden. Jede Kennzahl stammt aus vorhandenen Objektfeldern; fehlt
// die Quelle, liefert die Funktion null/leer und die Ansicht sagt das offen.
// ─────────────────────────────────────────────────────────────────────────────
import { INT_STATUS } from './konstanten';
import { adressZeile, kp, objektTitel, preisProM2, provBetragNetto } from './rechnen';

/** Heute als 'YYYY-MM-DD' (lokale Zeit, nicht UTC — sonst kippt der Tag). */
export function heuteIso() {
  const d = new Date();
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

/** Tagesdifferenz 'YYYY-MM-DD' → heute (negativ = überfällig). */
export function tageBis(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d)) return null;
  const heute = new Date(new Date().toDateString());
  return Math.round((new Date(d.toDateString()) - heute) / 86400000);
}

/** Kurzreferenz eines Objekts für Listen über alle Objekte hinweg. */
export function objektRef(o) {
  return {
    id: o.id,
    immoNr: o.immoNr || '',
    titel: objektTitel(o),
    adresse: adressZeile(o),
    status: o.status || '',
    kp: kp(o)
  };
}

// ── Interessenten ────────────────────────────────────────────────────────────

/**
 * Alle Interessenten aller Objekte als flache Liste.
 * Der Index bleibt erhalten, damit die Ansicht gezielt zurückschreiben kann
 * (interessenten[] wird als Ganzes gePATCHt — siehe datenquelle.js).
 */
export function alleInteressenten(objekte) {
  const out = [];
  (objekte || []).forEach((o) => {
    (o.interessenten || []).forEach((i, idx) => {
      out.push({
        ...i,
        idx,
        objektId: o.id,
        objekt: objektRef(o),
        // Sortierschlüssel: letzte Aktivität (Termin > Bestätigung > Anfrage)
        letzte: i.terminISO || i.bestaetigtAm || i.anfrageAm || ''
      });
    });
  });
  return out.sort((a, b) => String(b.letzte).localeCompare(String(a.letzte)));
}

/** Zählung je Status — Grundlage des Vertriebstrichters. */
export function interessentenNachStatus(liste) {
  const z = {};
  INT_STATUS.forEach((s) => {
    z[s] = 0;
  });
  (liste || []).forEach((i) => {
    const s = INT_STATUS.includes(i.status) ? i.status : 'Neu';
    z[s] += 1;
  });
  return z;
}

/** Freitextsuche über Interessenten (Name, Kontakt, Objekt, Notiz). */
export function interessentPasst(i, q) {
  if (!q) return true;
  const s = q.toLowerCase();
  return [i.name, i.kontakt, i.tel, i.notiz, i.objekt?.immoNr, i.objekt?.titel].some((x) =>
    String(x || '')
      .toLowerCase()
      .includes(s)
  );
}

// ── Kontakte ─────────────────────────────────────────────────────────────────

/**
 * Alle Personen aus allen Objekten, dedupliziert über E-Mail (Fallback Name).
 * Rollen: Interessent · Eigentümer · Käufer · Mieter.
 */
export function alleKontakte(objekte) {
  const map = new Map();
  const merken = (rolle, p, o) => {
    const name = String(p?.name || '').trim();
    const kontakt = String(p?.kontakt || p?.email || '').trim();
    if (!name && !kontakt) return;
    const key = (kontakt || name).toLowerCase();
    const vorhanden = map.get(key) || {
      key,
      name,
      kontakt,
      tel: '',
      rollen: new Set(),
      objekte: [],
      kundeId: '',
      letzte: ''
    };
    if (!vorhanden.name && name) vorhanden.name = name;
    if (!vorhanden.kontakt && kontakt) vorhanden.kontakt = kontakt;
    if (!vorhanden.tel && (p?.tel || p?.telefon)) vorhanden.tel = p.tel || p.telefon;
    if (!vorhanden.kundeId && p?.kundeId) vorhanden.kundeId = String(p.kundeId);
    vorhanden.rollen.add(rolle);
    if (o && !vorhanden.objekte.some((x) => x.id === o.id)) vorhanden.objekte.push(objektRef(o));
    const stempel = p?.terminISO || p?.bestaetigtAm || p?.anfrageAm || '';
    if (stempel > vorhanden.letzte) vorhanden.letzte = stempel;
    map.set(key, vorhanden);
  };

  (objekte || []).forEach((o) => {
    (o.interessenten || []).forEach((i) => merken('Interessent', i, o));
    (o.eigenRows || []).forEach((p) => merken('Eigentümer', p, o));
    (o.kaeuferRows || []).forEach((p) => merken('Käufer', p, o));
    (o.mieterRows || []).forEach((p) => merken('Mieter', p, o));
    if (o.eigentuemerName) {
      merken('Eigentümer', { name: o.eigentuemerName, kundeId: o.eigentuemerKundeId }, o);
    }
    if (o.reservation?.buyer) {
      merken(
        'Käufer',
        { name: o.reservation.buyer, kontakt: o.reservation.email, tel: o.reservation.tel },
        o
      );
    }
  });

  return [...map.values()]
    .map((k) => ({ ...k, rollen: [...k.rollen] }))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

// ── Gesuchabgleich ───────────────────────────────────────────────────────────

/** Ist am Interessenten ein Suchprofil hinterlegt? */
export function hatGesuch(i) {
  const g = i?.gesuch;
  if (!g) return false;
  return Object.keys(g).some((k) => g[k] !== '' && g[k] !== null && g[k] !== undefined);
}

/** Alle Interessenten mit hinterlegtem Suchprofil. */
export function alleGesuche(objekte) {
  return alleInteressenten(objekte).filter(hatGesuch);
}

/**
 * Objekt gegen ein Suchprofil prüfen.
 * → { treffer, punkte, max, gruende: [{ ok, text }] }
 *
 * Bewertet werden nur GEFÜLLTE Kriterien: ein leeres Feld ist keine Anforderung
 * und darf die Quote weder heben noch senken. Ein hartes Ausschlusskriterium
 * (Preis über Budget) setzt treffer=false, auch wenn der Rest passt.
 */
export function gesuchPruefen(gesuch, o) {
  const g = gesuch || {};
  const gruende = [];
  let punkte = 0;
  let max = 0;
  let ausschluss = false;

  const pruefe = (aktiv, ok, text, hart) => {
    if (!aktiv) return;
    max += 1;
    if (ok) punkte += 1;
    else if (hart) ausschluss = true;
    gruende.push({ ok, text });
  };

  const preis = kp(o);
  pruefe(
    Number(g.kpMax) > 0,
    preis > 0 && preis <= Number(g.kpMax),
    `Kaufpreis ≤ ${Number(g.kpMax).toLocaleString('de-DE')} €`,
    true
  );
  pruefe(
    Number(g.kpMin) > 0,
    preis >= Number(g.kpMin),
    `Kaufpreis ≥ ${Number(g.kpMin).toLocaleString('de-DE')} €`,
    false
  );
  pruefe(Number(g.flMin) > 0, Number(o.fl) >= Number(g.flMin), `Wohnfläche ≥ ${g.flMin} m²`, false);
  pruefe(Number(g.ziMin) > 0, Number(o.anzZi) >= Number(g.ziMin), `Zimmer ≥ ${g.ziMin}`, false);
  pruefe(
    Number(g.bjAb) > 0,
    Number(String(o.bj || '').replace(/\D/g, '')) >= Number(g.bjAb),
    `Baujahr ≥ ${g.bjAb}`,
    false
  );
  pruefe(
    Boolean(g.objektart),
    o.objektart === g.objektart || o.typ === g.objektart,
    `Objektart ${g.objektart}`,
    false
  );
  pruefe(Boolean(g.kapitalanlage), Boolean(o.kapitalanlage), 'Kapitalanlage', false);

  const orte = String(g.ort || '')
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  pruefe(
    orte.length > 0,
    orte.some(
      (x) =>
        String(o.plz || '')
          .toLowerCase()
          .startsWith(x) ||
        String(o.stt || '')
          .toLowerCase()
          .includes(x) ||
        String(o.ortsteil || '')
          .toLowerCase()
          .includes(x)
    ),
    `Lage: ${g.ort}`,
    false
  );

  return {
    treffer: !ausschluss && max > 0 && punkte === max,
    fastTreffer: !ausschluss && max > 0 && punkte >= max - 1 && punkte < max,
    punkte,
    max,
    quote: max ? Math.round((punkte / max) * 100) : 0,
    gruende
  };
}

/** Für ein Suchprofil alle passenden Objekte, beste Quote zuerst. */
export function gesuchTreffer(gesuch, objekte, nurAktive = true) {
  return (objekte || [])
    .filter((o) => (nurAktive ? o.status === 'Aktiv' : true))
    .map((o) => ({ objekt: o, ...gesuchPruefen(gesuch, o) }))
    .filter((t) => t.max > 0 && (t.treffer || t.fastTreffer))
    .sort((a, b) => b.quote - a.quote || String(a.objekt.id).localeCompare(String(b.objekt.id)));
}

// ── Objektangebote ───────────────────────────────────────────────────────────

/**
 * Angebotszeilen: jeder Interessent an einem Objekt ist ein Angebot.
 * Der Fortschritt wird aus den vorhandenen Markierungen abgeleitet, nicht
 * geraten: Bestätigung → Freigabe der Unterlagen, terminISO → Besichtigung.
 */
export function angebotsZeilen(objekte) {
  return alleInteressenten(objekte).map((i) => {
    const schritte = [
      { l: 'Anfrage', ok: Boolean(i.anfrageAm || i.name) },
      { l: 'Maklerbestätigung', ok: i.bestaetigung === 'bestätigt' },
      { l: 'Unterlagen frei', ok: i.bestaetigung === 'bestätigt' },
      { l: 'Besichtigung', ok: Boolean(i.terminISO || i.termin) },
      { l: 'Angebot/Reservierung', ok: /reserv|angebot|verkauft/i.test(i.status || '') }
    ];
    return {
      ...i,
      schritte,
      fortschritt: Math.round((schritte.filter((s) => s.ok).length / schritte.length) * 100)
    };
  });
}

// ── Marktwert / Preiseinschätzung ────────────────────────────────────────────

/** Median einer Zahlenreihe (robuster als der Mittelwert bei wenigen Werten). */
export function median(werte) {
  const l = (werte || []).filter((x) => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (!l.length) return 0;
  const m = Math.floor(l.length / 2);
  return l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2;
}

/**
 * Preiseinschätzung aus dem EIGENEN Bestand — bewusst keine externe Marktdatei.
 * Vergleichsmenge: gleiche PLZ (Fallback: gleicher Ort, dann gleiche Objektart).
 * → null, wenn keine Vergleichsobjekte mit Preis und Fläche vorliegen.
 */
export function preisEinschaetzung(o, alle) {
  const eigen = preisProM2(o);
  const kandidaten = (alle || []).filter((x) => x.id !== o.id && preisProM2(x) > 0);
  const stufen = [
    { l: `PLZ ${o.plz}`, f: (x) => x.plz && x.plz === o.plz },
    { l: `Ort ${o.stt}`, f: (x) => x.stt && x.stt === o.stt },
    {
      l: `Objektart ${o.objektart || o.typ}`,
      f: (x) => (x.objektart || x.typ) === (o.objektart || o.typ)
    }
  ];
  for (const s of stufen) {
    const menge = kandidaten.filter(s.f);
    if (menge.length >= 2) {
      const werte = menge.map(preisProM2);
      const med = median(werte);
      return {
        basis: s.l,
        anzahl: menge.length,
        medianM2: med,
        minM2: Math.min(...werte),
        maxM2: Math.max(...werte),
        eigenM2: eigen,
        abweichung: eigen && med ? ((eigen - med) / med) * 100 : null,
        spanne: o.fl ? { von: med * o.fl * 0.9, bis: med * o.fl * 1.1 } : null
      };
    }
  }
  return null;
}

/**
 * Sachwert-Bausteine, die im Objekt bereits gepflegt sind (Wertanalyse-Felder
 * aus v1). Zeigt der Preiseinschätzung, worauf sie sich stützen kann.
 */
export function sachwertBasis(o) {
  const zahl = (v) => {
    const n = parseFloat(String(v ?? '').replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  };
  const brw = zahl(o.bodenrichtwert);
  const grst = zahl(o.grstGroesse);
  const nhk = zahl(o.nhkM2);
  const bgf = zahl(o.bgf);
  const bodenwert = brw && grst ? brw * grst : 0;
  const gebaeude = nhk && bgf ? nhk * bgf : 0;
  return {
    bodenwert,
    gebaeude,
    summe: bodenwert + gebaeude,
    vollstaendig: Boolean(bodenwert && gebaeude),
    fehlend: [
      brw ? null : 'Bodenrichtwert',
      grst ? null : 'Grundstücksgröße',
      nhk ? null : 'NHK je m²',
      bgf ? null : 'Bruttogrundfläche'
    ].filter(Boolean)
  };
}

// ── Dokumentencenter ─────────────────────────────────────────────────────────

export function alleDokumente(objekte) {
  const out = [];
  (objekte || []).forEach((o) => {
    (o.dokumente || []).forEach((d, idx) => {
      out.push({ ...d, idx, objektId: o.id, objekt: objektRef(o) });
    });
  });
  return out.sort((a, b) => String(b.datum || '').localeCompare(String(a.datum || '')));
}

/** Pflichtunterlagen je Vermarktungsart — Lücken werden offen benannt. */
export function dokumentLuecken(o) {
  const vorhanden = new Set((o.dokumente || []).map((d) => d.kategorie));
  const pflicht = ['Energieausweis', 'Grundriss', 'Foto'];
  if (o.vermarktungsart === 'Kauf') pflicht.push('Grundbuchauszug');
  if ((o.objektart || '') === 'Wohnung') pflicht.push('Teilungserklärung', 'Wohngeldabrechnung');
  if (o.vermietet) pflicht.push('Mietvertrag');
  return pflicht.filter((p) => !vorhanden.has(p));
}

// ── Aufgaben / Wiedervorlagen ────────────────────────────────────────────────

export function alleAufgaben(objekte) {
  const out = [];
  (objekte || []).forEach((o) => {
    (o.aufgaben || []).forEach((a, idx) => {
      out.push({ ...a, idx, objektId: o.id, objekt: objektRef(o), rest: tageBis(a.faellig) });
    });
  });
  return out.sort((a, b) => {
    if (Boolean(a.erledigt) !== Boolean(b.erledigt)) return a.erledigt ? 1 : -1;
    return String(a.faellig || '9999').localeCompare(String(b.faellig || '9999'));
  });
}

/**
 * Aufgaben, die sich aus dem Objektzustand ergeben — Vorschläge, die der
 * Makler mit einem Klick übernimmt. Nichts davon wird automatisch angelegt.
 */
export function aufgabenVorschlaege(o) {
  const v = [];
  const offeneTitel = new Set((o.aufgaben || []).filter((a) => !a.erledigt).map((a) => a.titel));
  const add = (titel, tage, prio, grund) => {
    if (!offeneTitel.has(titel)) v.push({ titel, tage, prio, grund });
  };

  if (!o.eaKlasse && !o.eaWert) {
    add('Energieausweis beschaffen', 7, 'hoch', 'Pflichtangabe in der Anzeige (§ 87 GEG)');
  }
  if (!o.bildUrl) add('Objektfotos ergänzen', 5, 'hoch', 'Kein Objektbild hinterlegt');
  if (!o.desc) add('Objektbeschreibung erstellen', 3, 'normal', 'Freitext fehlt');
  const restAuftrag = tageBis(o.auftragBis);
  if (restAuftrag !== null && restAuftrag <= 30) {
    add('Alleinauftrag verlängern', Math.max(1, restAuftrag - 7), 'hoch', 'Auftrag läuft aus');
  }
  (o.interessenten || []).forEach((i) => {
    if (i.status === 'Neu' && i.anfrageAm && (tageBis(i.anfrageAm) ?? 0) < -2) {
      add(`Anfrage ${i.name} beantworten`, 0, 'hoch', 'Anfrage älter als 2 Tage, Status „Neu"');
    }
  });
  return v;
}

// ── Maklerbuch ───────────────────────────────────────────────────────────────

/**
 * Chronologisches Objektjournal: manuelle Einträge (journal[]) plus die aus
 * den Objektdaten ableitbaren Vorgänge. So entsteht ohne Doppelerfassung eine
 * lückenlose Abfolge je Objekt.
 */
export function maklerbuchEintraege(o) {
  const e = [];
  const push = (ts, art, text, quelle) => {
    if (!ts) return;
    e.push({ ts: typeof ts === 'string' ? ts : new Date(ts).toISOString(), art, text, quelle });
  };

  push(o.createdAt, 'Auftrag', `Objekt ${o.immoNr || ''} angelegt`, 'System');
  if (o.auftragsart) {
    push(
      o.createdAt,
      'Auftrag',
      `${o.auftragsart}${o.auftragBis ? ` bis ${o.auftragBis}` : ''}`,
      'Stammdaten'
    );
  }
  (o.interessenten || []).forEach((i) => {
    push(
      i.anfrageAm,
      'Nachweis',
      `Anfrage ${i.name || ''}${i.kontakt ? ` (${i.kontakt})` : ''}`,
      'Interessent'
    );
    if (i.bestaetigtAm) {
      push(
        i.bestaetigtAm,
        'Nachweis',
        `Maklerbestätigung durch ${i.name || ''} erteilt`,
        'Web-Exposé'
      );
    }
    if (i.terminISO)
      push(i.terminISO, 'Besichtigung', `Besichtigung mit ${i.name || ''}`, 'Termin');
  });
  (o.besichtigungen || []).forEach((b) => {
    push(b.terminISO, 'Besichtigung', `Besichtigungstermin ${b.name || ''}`, 'Web-Exposé');
  });
  const rf = o.reservationFlow;
  if (rf) {
    push(
      rf.linkGesendetAm,
      'Schriftverkehr',
      `Selbstauskunft an ${rf.buyer || ''} versandt`,
      'EasyFin'
    );
    push(rf.saEingegangenAm, 'Schriftverkehr', 'Selbstauskunft eingegangen', 'EasyFin');
    if (rf.bewertetAm) {
      push(rf.bewertetAm, 'Angebot', `Bonitätsvotum: ${rf.bewertung || '—'}`, 'EasyFin');
    }
  }
  if (o.reservation) {
    push(
      o.reservation.createdAt || o.reservation.datum,
      'Abschluss',
      `Reservierung ${o.reservation.nr || ''} für ${o.reservation.buyer || ''}`,
      'Reservierung'
    );
  }
  push(o.verkauftAm, 'Abschluss', 'Objekt als verkauft gekennzeichnet', 'Stammdaten');
  (o.journal || []).forEach((j) =>
    push(j.ts, j.art || 'Sonstiges', j.text || '', j.wer || 'manuell')
  );

  return e.sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
}

/**
 * Pflichtangaben, die ein Maklerbuch je Objekt tragen sollte (§ 10 MaBV /
 * § 34c GewO). KEINE Rechtsberatung — die Liste ist eine Arbeitshilfe und vor
 * dem Echteinsatz juristisch zu prüfen.
 */
export function maklerbuchLuecken(o) {
  return [
    o.eigentuemerName || (o.eigenRows || []).length ? null : 'Auftraggeber (Eigentümer)',
    adressZeile(o) ? null : 'Objektanschrift',
    o.auftragsart ? null : 'Art des Auftrags',
    o.innenProv || o.aussenProv ? null : 'Vereinbarte Provision',
    o.createdAt ? null : 'Auftragsdatum'
  ].filter(Boolean);
}

// ── Erfolgsstatistik ─────────────────────────────────────────────────────────

export function erfolgsKennzahlen(objekte) {
  const liste = objekte || [];
  const verkauft = liste.filter((o) => o.status === 'Verkauft' || o.verkauftAm);
  const aktiv = liste.filter((o) => o.status === 'Aktiv');
  const interessenten = liste.reduce((s, o) => s + (o.interessenten || []).length, 0);
  const besichtigungen = liste.reduce(
    (s, o) =>
      s +
      (o.besichtigungen || []).length +
      (o.interessenten || []).filter((i) => i.terminISO).length,
    0
  );
  const laufzeiten = verkauft
    .map((o) => {
      if (!o.createdAt || !o.verkauftAm) return null;
      const a = new Date(o.createdAt);
      const b = new Date(o.verkauftAm);
      if (isNaN(a) || isNaN(b)) return null;
      return Math.round((b - a) / 86400000);
    })
    .filter((x) => x !== null && x >= 0);

  return {
    objekte: liste.length,
    aktiv: aktiv.length,
    verkauft: verkauft.length,
    volumenAktiv: aktiv.reduce((s, o) => s + kp(o), 0),
    volumenVerkauft: verkauft.reduce((s, o) => s + kp(o), 0),
    interessenten,
    besichtigungen,
    proObjekt: liste.length ? interessenten / liste.length : 0,
    // Quoten nur mit Nenner > 0 — sonst bleibt das Feld null statt 0 %.
    quoteBesichtigung: interessenten ? (besichtigungen / interessenten) * 100 : null,
    quoteAbschluss: interessenten ? (verkauft.length / interessenten) * 100 : null,
    laufzeitTage: laufzeiten.length
      ? Math.round(laufzeiten.reduce((a, b) => a + b, 0) / laufzeiten.length)
      : null,
    laufzeitBasis: laufzeiten.length
  };
}

/** Monatsreihe der letzten n Monate: Neuaufnahmen und Verkäufe. */
export function monatsReihe(objekte, monate = 12) {
  const jetzt = new Date();
  const reihe = [];
  for (let i = monate - 1; i >= 0; i--) {
    const d = new Date(jetzt.getFullYear(), jetzt.getMonth() - i, 1);
    reihe.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
      neu: 0,
      verkauft: 0,
      volumen: 0
    });
  }
  const treffer = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d)) return null;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return reihe.find((r) => r.key === key) || null;
  };
  (objekte || []).forEach((o) => {
    const n = treffer(o.createdAt);
    if (n) n.neu += 1;
    const v = treffer(o.verkauftAm);
    if (v) {
      v.verkauft += 1;
      v.volumen += kp(o);
    }
  });
  return reihe;
}

// ── Vertriebssteuerung ───────────────────────────────────────────────────────

/**
 * Objekt-Pipeline: in welcher Vermarktungsphase steht jedes Objekt?
 * Die Phase wird aus dem tatsächlichen Zustand abgeleitet (nicht aus einem
 * separaten Statusfeld, das gepflegt werden müsste).
 */
export function objektPhase(o) {
  if (o.status === 'Verkauft' || o.verkauftAm) return 'Verkauft';
  if (o.reservation) return 'Reserviert';
  if (o.reservationFlow?.schritt > 0) return 'Finanzierung';
  if ((o.interessenten || []).some((i) => i.terminISO || i.termin)) return 'Besichtigungen';
  if ((o.interessenten || []).length) return 'Anfragen';
  if (o.status === 'Aktiv') return 'Vermarktung';
  return 'Vorbereitung';
}

export const PHASEN = [
  'Vorbereitung',
  'Vermarktung',
  'Anfragen',
  'Besichtigungen',
  'Finanzierung',
  'Reserviert',
  'Verkauft'
];

export function pipeline(objekte) {
  const gruppen = PHASEN.map((p) => ({ phase: p, objekte: [], volumen: 0 }));
  (objekte || []).forEach((o) => {
    const p = objektPhase(o);
    const g = gruppen.find((x) => x.phase === p);
    if (g) {
      g.objekte.push(o);
      g.volumen += kp(o);
    }
  });
  return gruppen;
}

/** Objekte ohne Bewegung seit n Tagen — Kandidaten für eine Aktion. */
export function stillstand(objekte, tage = 30) {
  return (objekte || [])
    .filter((o) => o.status === 'Aktiv')
    .map((o) => {
      const letzte = [
        o.updatedAt,
        ...(o.interessenten || []).map((i) => i.terminISO || i.anfrageAm),
        ...(o.besichtigungen || []).map((b) => b.terminISO)
      ]
        .filter(Boolean)
        .map((x) => (typeof x === 'string' ? x : new Date(x).toISOString()))
        .sort()
        .pop();
      const d = letzte ? new Date(letzte) : null;
      const seit = d && !isNaN(d) ? Math.round((Date.now() - d.getTime()) / 86400000) : null;
      return { objekt: o, letzte, seit };
    })
    .filter((x) => x.seit !== null && x.seit >= tage)
    .sort((a, b) => b.seit - a.seit);
}

// ── Abrechnungen ─────────────────────────────────────────────────────────────

/**
 * Provisionszeilen je Objekt: erwartete Innen-/Außenprovision, Status der
 * Rechnung. Netto rechnet provBetragNetto — das MwSt.-Kennzeichen kommt aus
 * o.mwstProv, damit die Anzeige nicht doppelt Steuer herausrechnet.
 */
export function provisionsZeilen(objekte) {
  return (objekte || [])
    .filter((o) => Number(o.innenProv) > 0 || Number(o.aussenProv) > 0)
    .map((o) => {
      const innenNetto = provBetragNetto(o, Number(o.innenProv) || 0) || 0;
      const aussenNetto = provBetragNetto(o, Number(o.aussenProv) || 0) || 0;
      const faellig = o.status === 'Verkauft' || Boolean(o.verkauftAm) || Boolean(o.reservation);
      return {
        objekt: objektRef(o),
        roh: o,
        innenProz: Number(o.innenProv) || 0,
        aussenProz: Number(o.aussenProv) || 0,
        innenNetto,
        aussenNetto,
        gesamtNetto: innenNetto + aussenNetto,
        mwst: (innenNetto + aussenNetto) * 0.19,
        brutto: (innenNetto + aussenNetto) * 1.19,
        faellig,
        abrechnung: o.abrechnung || null,
        bezahlt: Boolean(o.abrechnung?.bezahltAm)
      };
    })
    .sort((a, b) => Number(b.faellig) - Number(a.faellig) || b.gesamtNetto - a.gesamtNetto);
}

export function abrechnungsSummen(zeilen) {
  const s = (f) => (zeilen || []).reduce((a, z) => a + (f(z) || 0), 0);
  return {
    faelligNetto: s((z) => (z.faellig && !z.bezahlt ? z.gesamtNetto : 0)),
    bezahltNetto: s((z) => (z.bezahlt ? z.gesamtNetto : 0)),
    erwartetNetto: s((z) => (!z.faellig ? z.gesamtNetto : 0)),
    gesamtNetto: s((z) => z.gesamtNetto)
  };
}

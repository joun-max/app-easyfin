// ─────────────────────────────────────────────────────────────────────────────
// Kurz-Übergabetext für das Europace-2-Übergabefeld.
//
// Reduzierte Fassung von easyhypo/lib/antrag/uebergabeschreiben.ts.
//
// ⚑ ABWEICHUNG ZUM ORIGINAL (bewusst, dokumentiert):
// Das Original leitet Kurztext UND Erklärversion (druckfertiges Kreditvotum-HTML)
// aus dem Kreditvotum V2 (lib/votum/votumEngine.ts, 913 Z.) ab. Diese Engine ist
// im Suite-Nachbau NICHT portiert. Diese Datei erzeugt deshalb NUR den
// Kurztext — und ausschließlich aus Feldern, die im Vorgang stehen bzw. aus der
// Bank-Machbarkeit stammen. Es werden KEINE Votum-Punkte, Stärken, Risiken oder
// Auflagen erfunden; der Text weist ausdrücklich aus, dass das ausführliche
// Kreditvotum separat beigelegt wird.
//
// COMPLIANCE: deterministisch, faktentreu, keine KI. Menschliche Prüfung und
// Freigabe vor jedem Bankversand.
// ⚑ Juristische Freigabe des Bank-Anschreibens steht aus.
// ─────────────────────────────────────────────────────────────────────────────

/** Harte Obergrenze des Kurztexts (EP2-Übergabefelder sind begrenzt). */
export const KURZTEXT_MAX_ZEICHEN = 1800;

const eur = (n) =>
  typeof n === 'number' && Number.isFinite(n)
    ? `${n.toLocaleString('de-DE', { maximumFractionDigits: 0 })} €`
    : '–';

const pct = (n) =>
  typeof n === 'number' && Number.isFinite(n)
    ? `${n.toLocaleString('de-DE', { maximumFractionDigits: 1 })} %`
    : '–';

function zahl(v) {
  const n = typeof v === 'string' ? Number(v.replace(/[.\s€]/g, '').replace(',', '.')) : Number(v);

  return Number.isFinite(n) ? n : undefined;
}

function alterAus(geburtsdatum, jetzt) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(geburtsdatum ?? ''));
  if (!m) return undefined;
  const geb = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  let jahre = jetzt.getFullYear() - geb.getFullYear();
  const monatDiff = jetzt.getMonth() - geb.getMonth();
  if (monatDiff < 0 || (monatDiff === 0 && jetzt.getDate() < geb.getDate())) jahre -= 1;

  return jahre >= 0 && jahre < 130 ? jahre : undefined;
}

function beschaeftigungKurz(a) {
  const teile = [a.beschaeftigungsart || ''];
  if (String(a.beschaeftigungsStatus ?? '') === 'befristet') teile.push('befristet');
  if (a.probezeit) teile.push('Probezeit');

  return teile.filter(Boolean).join(', ') || 'Beschäftigung nicht erfasst';
}

function antragstellerZeile(a, i, jetzt) {
  const alter = alterAus(a.geburtsdatum, jetzt);
  const name = [a.vorname, a.nachname].filter(Boolean).join(' ') || '—';
  const netto = (zahl(a.nettoeinkommen) ?? 0) + (zahl(a.gesetzlicheRente) ?? 0);

  return `AT${i + 1} ${name}${alter ? ` (${alter} J.)` : ''}, ${beschaeftigungKurz(a)}, Netto ${eur(netto)}/mtl.`;
}

/**
 * Baut den kompakten Übergabetext an die Bank (Plain-Text, ≤ KURZTEXT_MAX_ZEICHEN).
 * Struktur: Vorhaben → Objekt → Kennzahlen → Antragsteller → Bank-Vorprüfung →
 * Schluss-Satz mit Votum-Verweis.
 *
 * @param {object} full vollständiger Vorgang
 * @param {{bankName?:string, machbarkeit?:object, jetzt?:Date}} [opts]
 */
export function baueKurzUebergabetext(full, opts) {
  const jetzt = opts?.jetzt ?? new Date();
  const immobilien = full?.immobilien ?? [];
  const objekt = immobilien.find((im) => im.typ === 'wunsch') ?? immobilien[0];
  const antragsteller = (full?.antragsteller ?? []).slice(0, 2);
  const zeilen = [];

  const kaufpreis = zahl(objekt?.kaufpreis);
  const marktwert = zahl(objekt?.marktwert);
  const bestandsDarlehen = (full?.darlehen ?? [])
    .map((d) => zahl(d.restschuldAbloese ?? d.restschuldAktuell))
    .filter((n) => n !== undefined);
  const restschuldSumme = bestandsDarlehen.reduce((s, n) => s + n, 0);
  const zweck = String(full?.zweck ?? 'Baufinanzierung');
  // Bezugsgröße: bei Anschluss/Umschuldung die abzulösende Restschuld,
  // sonst Kaufpreis bzw. Marktwert. Nur erfasste Werte — nichts geschätzt.
  const volumen =
    zweck === 'Anschlussfinanzierung' || zweck === 'Umschuldung'
      ? restschuldSumme > 0
        ? restschuldSumme
        : undefined
      : (kaufpreis ?? marktwert);

  zeilen.push(
    `Übergabe${opts?.bankName ? ` an ${opts.bankName}` : ''}: ${zweck}` +
      (volumen !== undefined ? ` mit Bezugsgröße ${eur(volumen)}` : '') +
      '.'
  );

  if (objekt) {
    const objektTeile = [
      objekt.objektart,
      [objekt.strasse, objekt.hausnr].filter(Boolean).join(' '),
      [objekt.plz, objekt.ort].filter(Boolean).join(' '),
      objekt.flaeche ? `${objekt.flaeche} m²` : '',
      objekt.baujahr ? `Bj. ${objekt.baujahr}` : '',
      objekt.nutzung
    ].filter(Boolean);
    zeilen.push(
      `Objekt: ${objektTeile.join(', ')}${
        kaufpreis !== undefined
          ? `, Kaufpreis ${eur(kaufpreis)}`
          : marktwert !== undefined
            ? `, Marktwert ${eur(marktwert)}`
            : ''
      }.`
    );
  }

  // Kennzahlen NUR aus erfassten Werten (keine Modellrechnung).
  const kennzahlen = [];
  const eigenkapital = zahl(full?.bankguthaben);
  const objektwert = marktwert ?? kaufpreis;
  if (eigenkapital !== undefined && eigenkapital > 0) {
    kennzahlen.push(
      `Eigenkapital (Bank-/Sparguthaben) ${eur(eigenkapital)}` +
        (objektwert ? ` (${pct((eigenkapital / objektwert) * 100)} des Objektwerts)` : '')
    );
  }
  if (restschuldSumme > 0) kennzahlen.push(`Bestehende Restschuld ${eur(restschuldSumme)}`);
  const mieteinnahmen = zahl(objekt?.mieteinnahmen);
  if (mieteinnahmen !== undefined && mieteinnahmen > 0) {
    kennzahlen.push(`Kaltmiete ${eur(mieteinnahmen)}/mtl.`);
  }
  if (kennzahlen.length) zeilen.push(`Kennzahlen: ${kennzahlen.join(' · ')}.`);

  if (antragsteller.length) {
    zeilen.push(
      `Antragsteller: ${antragsteller.map((a, i) => antragstellerZeile(a, i, jetzt)).join(' | ')}`
    );
  }

  const m = opts?.machbarkeit;
  if (m && !m.koGesperrt) {
    const erfuellt = (m.trefferliste ?? []).filter((t) => t.status === 'erfuellt').length;
    if (erfuellt > 0) {
      zeilen.push(
        `Vorprüfung gegen ${opts?.bankName ?? 'Ihre'} Annahmekriterien: ${erfuellt} Kriterium/Kriterien erfüllt ` +
          `(interner Score ${m.machbarkeitScore}/100, Abdeckung ${m.abdeckung?.prozent ?? 0} %).`
      );
    }
  }

  zeilen.push(
    'Das ausführliche Kreditvotum mit Stärken, Risiken und Auflagenvorschlägen liegt der Einreichung bei.'
  );

  const text = zeilen.join('\n');

  return text.length <= KURZTEXT_MAX_ZEICHEN ? text : `${text.slice(0, KURZTEXT_MAX_ZEICHEN - 1)}…`;
}

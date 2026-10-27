// ─────────────────────────────────────────────────────────────────────────────
// Selbstauskunft für die Bank — HAUSHALTSGLIEDERUNG (Nativ-Port der
// Druckvorlage aus easybaufi-workflow.html Z. 11738–11760).
//
// Erzeugt ein druckfertiges Dokument (neues Fenster + print() → „Als PDF
// speichern"). Aufbau wie im Original:
//   1. Je Haushalt zwei Antragsteller-Spalten (zweiter AT ggf. als
//      „– kein zweiter Antragsteller –"); AT3/AT4 tragen den Badge
//      „ATn · eigener Haushalt".
//   2. Kinder-Tabelle des Haushalts 1.
//   3. Konsolidierte Finanzübersicht je Haushalt (Aktiva/Passiva/
//      Reinvermögen/Einnahmen/Überschuss) aus getHaushalteBilanzData +
//      computeHaushaltBilanz inkl. Summenzeile.
//
// WICHTIG: Das Fenster MUSS im Klick-Kontext geöffnet werden (Popup-Blocker),
// deshalb übernimmt der Aufrufer das window.open und reicht es durch.
// Der Fußtext ist ein Kundentext ohne juristische Freigabe (texte.js).
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import {
  atAnzeigeName,
  atBasis,
  atNettoMonat,
  haushaltsBilanzen,
  haushalteListe,
  kinderVoll,
  kindWohnhaft,
  HERKUNFT_AT3,
  HERKUNFT_AT4
} from './haushaltsModell';
import { SA_DISCLAIMER, SA_KEIN_ZWEITER_AT } from './texte';

const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const f = (n) => Math.round(Number(n) || 0).toLocaleString('de-DE');
const datum = (v) => (v ? String(v).slice(0, 10).split('-').reverse().join('.') : '–');

/** Ein Antragsteller als Definitionsliste. */
function spalte(daten, basis, titel) {
  if (!basis)
    return `<div class="at"><h4>${esc(titel)}</h4><p class="leer">${esc(SA_KEIN_ZWEITER_AT)}</p></div>`;
  const p = (rest) => liesPfad(daten, `${basis}.${rest}`);
  const name = atAnzeigeName(daten, basis, '');
  if (!name) {
    return `<div class="at"><h4>${esc(titel)}</h4><p class="leer">${esc(SA_KEIN_ZWEITER_AT)}</p></div>`;
  }
  const zeilen = [
    ['Name', name],
    ['Geburtsdatum', datum(p('personData.dob'))],
    ['Geburtsort', p('personData.birthPlace') || '–'],
    ['Staatsangehörigkeit', p('personData.nationality') || '–'],
    ['Familienstand', p('personData.maritalStatus.@type') || '–'],
    [
      'Anschrift',
      [
        [p('livingSituation.address.street'), p('livingSituation.address.houseNo')]
          .filter(Boolean)
          .join(' '),
        [p('livingSituation.address.plz'), p('livingSituation.address.ort')]
          .filter(Boolean)
          .join(' ')
      ]
        .filter(Boolean)
        .join(', ') || '–'
    ],
    ['Wohnhaft seit', datum(p('livingSituation.residenseSince'))],
    ['Beschäftigung', p('financialData.occupation.@type') || '–'],
    ['Beruf', p('financialData.occupation.profession') || '–'],
    ['Netto (monatlich)', `${f(atNettoMonat(daten, basis))} €`],
    [
      'Telefon',
      [p('contactInfo.telephone.phonePrefix'), p('contactInfo.telephone.phoneNumber')]
        .filter(Boolean)
        .join(' ') || '–'
    ],
    ['E-Mail', p('contactInfo.email') || '–']
  ];

  return `<div class="at"><h4>${esc(titel)}</h4><table class="kv">${zeilen
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join('')}</table></div>`;
}

function kinderTabelle(daten) {
  // Vereinigte Liste (EP2-childCapture + Pro-Zusatzflags): die Kindergeld-
  // Spalte zeigt das Kennzeichen, das auch calcKindergeldHaushalt zählt.
  const kinder = kinderVoll(daten);
  if (!kinder.length) return '';

  return `<h3>Kinder im Haushalt</h3>
    <table class="liste"><thead><tr><th>Name</th><th>Geburtsdatum</th><th>Kindergeld</th><th>Im Haushalt wohnhaft</th></tr></thead><tbody>
    ${kinder
      .map(
        (k, i) =>
          `<tr><td>${esc(k?.name || `Kind ${i + 1}`)}</td><td>${datum(k?.geb)}</td><td>${
            k?.kindergeld ? 'ja' : 'nein'
          }</td><td>${kindWohnhaft(daten, i) ? 'ja' : 'nein'}</td></tr>`
      )
      .join('')}
    </tbody></table>`;
}

/** Vollständiges Druck-HTML. */
export function selbstauskunftHtml(daten, kopf = {}) {
  const liste = haushalteListe(daten);
  const { hh, T } = haushaltsBilanzen(daten);

  const haushaltsBloecke = (liste.length ? liste : [{}])
    .map((h, i) => {
      const eigen = h?.proHerkunft === HERKUNFT_AT3 || h?.proHerkunft === HERKUNFT_AT4;
      const atNr = h?.proHerkunft === HERKUNFT_AT3 ? 3 : 4;
      const badge = eigen ? `<span class="badge">AT${atNr} · eigener Haushalt</span>` : '';

      return `<section class="hh">
        <h3>Haushalt ${i + 1} ${badge}</h3>
        <div class="grid2">
          ${spalte(daten, atBasis(i, 'first'), eigen ? `Antragsteller ${atNr}` : 'Antragsteller 1')}
          ${eigen ? '' : spalte(daten, atBasis(i, 'second'), 'Antragsteller 2')}
        </div>
      </section>`;
    })
    .join('');

  const finanzZeilen = hh
    .map(
      (x) =>
        `<tr><td>Haushalt ${x.index} · ${esc(x.name || '–')}${
          x.nurEinkommen ? ' <em>(nur Einkommen erfasst)</em>' : ''
        }</td><td class="n">${f(x.b.aktivaTotal)} €</td><td class="n">${f(
          x.b.passivaTotal
        )} €</td><td class="n">${f(x.b.reinvermoegen)} €</td><td class="n">${f(
          x.b.einnahmen
        )} €</td><td class="n">${f(x.b.ueberschuss)} €</td></tr>`
    )
    .join('');

  return `<!doctype html><html lang="de"><head><meta charset="utf-8">
<title>Selbstauskunft${kopf.fallNr ? ` — ${esc(kopf.fallNr)}` : ''}</title>
<style>
  *{box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;margin:26px;font-size:12px}
  h1{font-size:19px;margin:0 0 2px}
  h2{font-size:12px;font-weight:600;color:#6B7280;margin:0 0 18px}
  h3{font-size:13.5px;margin:20px 0 8px;padding-bottom:4px;border-bottom:2px solid #0177b3;color:#014e75}
  h4{font-size:12px;margin:0 0 6px;color:#0177b3}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .at{border:1px solid #E5E7EB;border-radius:6px;padding:10px 12px}
  .leer{color:#9CA3AF;font-style:italic;margin:4px 0}
  table{width:100%;border-collapse:collapse}
  table.kv th{text-align:left;font-weight:500;color:#6B7280;width:42%;padding:2px 0;vertical-align:top}
  table.kv td{padding:2px 0}
  table.liste th,table.liste td{border-bottom:1px solid #E5E7EB;text-align:left;padding:5px 4px}
  table.liste th{background:#F9FAFB;font-size:11px;color:#374151}
  td.n{text-align:right;font-variant-numeric:tabular-nums}
  tr.summe td{font-weight:800;border-top:2px solid #111827}
  .badge{font-size:10px;font-weight:700;background:#fef3c7;color:#92400e;border-radius:20px;padding:2px 8px;vertical-align:middle}
  footer{margin-top:26px;font-size:10.5px;color:#6B7280;line-height:1.5}
  .sign{margin-top:34px;display:grid;grid-template-columns:1fr 1fr;gap:40px}
  .sign div{border-top:1px solid #111827;padding-top:4px;font-size:10.5px}
  @media print{body{margin:12mm} section.hh{break-inside:avoid}}
</style></head><body>
<h1>Selbstauskunft</h1>
<h2>${esc(kopf.untertitel || 'Angaben der Antragsteller zur Finanzierungsanfrage')}${
    kopf.fallNr ? ` · Vorgang ${esc(kopf.fallNr)}` : ''
  } · Stand ${new Date().toLocaleDateString('de-DE')}</h2>
${haushaltsBloecke}
${kinderTabelle(daten)}
<h3>Finanzübersicht je Haushalt</h3>
<table class="liste"><thead><tr><th>Haushalt</th><th class="n">Aktiva</th><th class="n">Passiva</th><th class="n">Reinvermögen</th><th class="n">Einnahmen/M</th><th class="n">Überschuss/M</th></tr></thead>
<tbody>${finanzZeilen}
<tr class="summe"><td>Summe über ${hh.length} Haushalt${hh.length !== 1 ? 'e' : ''}</td><td class="n">${f(
    T.aktivaTotal
  )} €</td><td class="n">${f(T.passivaTotal)} €</td><td class="n">${f(
    T.reinvermoegen
  )} €</td><td class="n">${f(T.einnahmen)} €</td><td class="n">${f(T.ueberschuss)} €</td></tr>
</tbody></table>
<div class="sign"><div>Ort, Datum · Unterschrift Antragsteller 1</div><div>Ort, Datum · Unterschrift Antragsteller 2</div></div>
<footer>${esc(SA_DISCLAIMER)}</footer>
</body></html>`;
}

/**
 * Öffnet die Selbstauskunft im Druckfenster. `fenster` MUSS im Klick-Kontext
 * geöffnet worden sein (window.open), sonst greift der Popup-Blocker.
 */
export function druckeSelbstauskunft(daten, kopf, fenster) {
  const w =
    fenster ??
    (typeof window !== 'undefined' ? window.open('', '_blank', 'width=900,height=1100') : null);
  if (!w) return false;
  w.document.open();
  w.document.write(selbstauskunftHtml(daten, kopf));
  w.document.close();
  w.setTimeout(() => {
    w.focus();
    w.print();
  }, 350);

  return true;
}

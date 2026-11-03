// ─────────────────────────────────────────────────────────────────────────────
// Einreichungsschreiben an die Bank — Nativ-Port von
// generiereEinreichungsschreiben / esEmpfehlung (easybaufi-workflow.html
// 25869–25946).
//
// Die EasyTax-Handlungsempfehlung kam im Embed über window.__easytaxEmpfehlung
// (von Bridge v2 aus workflowState hydriert). Nativ liegt sie am Fall unter
// applicantData.proAnalyse.easytaxEmpfehlung — window-Globals gibt es nicht
// mehr; als Übergangsbrücke wird window.__easytaxEmpfehlung noch gelesen,
// falls ein Alt-Import sie gesetzt hat.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { EINREICHUNG_ABSENDER, EINREICHUNG_SCHLUSS } from './texte';
import { vorgangsDaten } from './selbstauskunftDaten';

/** Liest die EasyTax-Empfehlung defensiv (Fall zuerst, dann Alt-Brücke). */
export function esEmpfehlung(daten) {
  const ausFall = liesPfad(daten, 'proAnalyse.easytaxEmpfehlung');
  if (ausFall && typeof ausFall === 'object') return ausFall;
  if (typeof window !== 'undefined') {
    const g = window.__easytaxEmpfehlung;
    if (g && typeof g === 'object') return g;
  }
  return null;
}

/** Hinweistext der blauen EasyTax-Box (Original 25880–25883). */
export function esHinweisText(emp) {
  if (!emp) return '';
  const teile = [`🏛 EasyTax-Empfehlung „${emp.name || emp.id || ''}"`];
  teile.push(
    emp.zielstruktur
      ? ` · Zielstruktur: ${emp.zielstruktur} — in der Selbstauskunft AT1 (Beziehung zu juristischer Person / Rechtsform) hinterlegt.`
      : '.'
  );
  teile.push(' Der Absatz „Steuerliche Strukturierung" wird automatisch ins Schreiben übernommen');
  teile.push(emp.gewaehltAm ? ` (gewählt am ${emp.gewaehltAm}).` : '.');
  return teile.join('');
}

const fmtE = (v) => (Number(v) || 0).toLocaleString('de-DE') + ' €';

/**
 * Baut den Schreibentext. Reihenfolge und Wortlaut 1:1 aus dem Original;
 * fehlende Eckdaten werden schlicht weggelassen (nichts geraten).
 */
export function generiereEinreichungsschreiben(daten) {
  const d = vorgangsDaten(daten);
  const at1Name = d?.at1?.name || 'Antragsteller 1';
  const at2Name = d?.at2?.name && d.at2.name !== 'Antragsteller 2' ? d.at2.name : '';
  const namen = at2Name ? `${at1Name} und ${at2Name}` : at1Name;

  const zeilen = [];
  zeilen.push('Betreff: Einreichung Finanzierungsantrag — ' + namen);
  zeilen.push('');
  zeilen.push('Sehr geehrte Damen und Herren,');
  zeilen.push('');
  zeilen.push(
    'anbei reichen wir Ihnen den Finanzierungsantrag für ' +
      namen +
      ' zur Prüfung und Kreditentscheidung ein.'
  );
  zeilen.push('');

  const eck = [];
  if (d.objekt?.adresse) eck.push('  Objekt: ' + d.objekt.adresse);
  if (d.objekt?.kaufpreis) eck.push('  Kaufpreis: ' + fmtE(d.objekt.kaufpreis));
  if (d.finanz?.darlehensbetrag) eck.push('  Darlehensbetrag: ' + fmtE(d.finanz.darlehensbetrag));
  if (d.finanz?.eigenkapital)
    eck.push(
      '  Eigenkapital: ' +
        fmtE(d.finanz.eigenkapital) +
        (d.finanz.ekQuote ? ` (EK-Quote ${String(d.finanz.ekQuote).replace('.', ',')} %)` : '')
    );
  if (d.objekt?.beleihungsauslauf)
    eck.push(
      '  Beleihungsauslauf (KP): ' + String(d.objekt.beleihungsauslauf).replace('.', ',') + ' %'
    );
  if (eck.length) {
    zeilen.push('Eckdaten des Vorhabens:');
    zeilen.push(...eck);
    zeilen.push('');
  }

  const emp = esEmpfehlung(daten);
  if (emp) {
    zeilen.push('Steuerliche Strukturierung');
    zeilen.push(
      emp.bankText ||
        'Im Rahmen der steuerlichen Beratung (EasyTax) ist folgende Strukturierung vorgesehen: ' +
          (emp.name || emp.id || '') +
          (emp.zielstruktur ? ' — Zielstruktur: ' + emp.zielstruktur + '.' : '.')
    );
    if (emp.zielstruktur)
      zeilen.push(
        'Hinweis: Die Zielstruktur „' +
          emp.zielstruktur +
          '" ist in der Selbstauskunft von Antragsteller 1 (Beziehung zu juristischer Person) hinterlegt.'
      );
    zeilen.push('');
  }

  zeilen.push(EINREICHUNG_SCHLUSS);
  zeilen.push('');
  zeilen.push('Mit freundlichen Grüßen');
  zeilen.push(EINREICHUNG_ABSENDER);

  return zeilen.join('\n');
}

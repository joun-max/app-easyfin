// ─────────────────────────────────────────────────────────────────────────────
// EP2-Kompaktleiste — Prüfungs-Pillen (§34i, SCHUFA, Votum).
//
// Port von ep2SummaryBefuellen (easybaufi-workflow.html L25730–25833).
// Schwäche des Originals behoben: die §34-Pille parste dort den GERENDERTEN
// Text von #all-34-result. Hier kommt der Status aus dem strukturierten
// Ergebnisobjekt (ergebnis.statusCode).
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { FARBEN } from './rechtstexte';
import { liz34PillenLabel } from './lizenz34Regeln';
import { schufaPille } from './schufaRegeln';

const PR = 'proAnalyse.pruefungen';

/**
 * Liefert die Pillen der Prüfungen für die EP2-Kompaktleiste.
 * @returns {{schluessel:string, label:string, text:string, farbe:string, bg:string}[]}
 */
export function pruefungenPillen(daten) {
  const pillen = [];

  const status34 = liesPfad(daten, `${PR}.lizenz34.ergebnis.statusCode`);
  const p34 = liz34PillenLabel(status34);
  if (p34) {
    pillen.push({ schluessel: 'lizenz34', label: 'Erlaubnis', ...p34 });
  }

  const s1 = schufaPille(liesPfad(daten, `${PR}.schufa.at1.score`));
  if (s1) pillen.push({ schluessel: 'schufa1', label: 'SCHUFA AT1', ...s1 });
  const s2 = schufaPille(liesPfad(daten, `${PR}.schufa.at2.score`));
  if (s2) pillen.push({ schluessel: 'schufa2', label: 'SCHUFA AT2', ...s2 });

  const votum = liesPfad(daten, 'proAnalyse.kreditvotum');
  if (votum?.ampel) {
    pillen.push({
      schluessel: 'votum',
      label: 'Votum',
      // Votum V3 (je Angebot) nennt Ampel, Punkte und Bank; Altbestand wie bisher.
      text:
        votum.version === 3
          ? `${votum.ampel} · ${votum.score ?? '–'}/100${votum.bank?.bankName ? ` · ${votum.bank.bankName}` : ' · bankneutral'}`
          : '⚡ Votum: ✓ — als Kommentar exportierbar',
      farbe:
        votum.ampel === 'GRUEN' ? FARBEN.gruenD : votum.ampel === 'ROT' ? FARBEN.rot : FARBEN.gelb,
      bg:
        votum.ampel === 'GRUEN'
          ? FARBEN.gruenBg
          : votum.ampel === 'ROT'
            ? FARBEN.rotBg
            : FARBEN.gelbBg
    });
  }

  // Gütertrennung: Pille erst, wenn ein Ergebnis festgehalten wurde
  // (proAnalyse.guetertrennung.ergebnis, gesetzt beim PDF-Export).
  const gt = liesPfad(daten, 'proAnalyse.guetertrennung.ergebnis');
  if (gt?.erstelltAm) {
    pillen.push({
      schluessel: 'guetertrennung',
      label: 'Gütertrennung',
      text: gt.tendenz || 'Beratung dokumentiert',
      farbe: FARBEN.lila,
      bg: FARBEN.lilaBg
    });
  }

  return pillen;
}

/**
 * Kurzstatus des Bereichs für die Bereichsleiste/Vollständigkeit:
 * wie viele der vier Prüfungen (Erlaubnis, SCHUFA, Votum, Gütertrennung)
 * liegen vor?
 *
 * Die Gütertrennungs-Beratung liegt — anders als die übrigen Prüfungen —
 * unter `proAnalyse.guetertrennung` (nicht unter `proAnalyse.pruefungen.*`);
 * gezählt wird sie ab dem festgehaltenen Ergebnis (PDF-Export/Abschluss).
 */
export function pruefungenFortschritt(daten) {
  const erledigt = [
    !!liesPfad(daten, `${PR}.lizenz34.ergebnis.statusCode`),
    !!liesPfad(daten, `${PR}.schufa.at1.score`),
    !!liesPfad(daten, 'proAnalyse.kreditvotum.ampel'),
    !!liesPfad(daten, 'proAnalyse.guetertrennung.ergebnis.erstelltAm')
  ];

  return {
    erledigt: erledigt.filter(Boolean).length,
    gesamt: erledigt.length,
    prozent: Math.round((erledigt.filter(Boolean).length / erledigt.length) * 100)
  };
}

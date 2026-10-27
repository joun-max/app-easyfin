// ─────────────────────────────────────────────────────────────────────────────
// Konditionsempfehlung (EP2) — NEU AUSIMPLEMENTIERT.
//
// Im Original (easybaufi-workflow.html) wird calcKonditionierung() an mehreren
// Stellen aufgerufen (L15728–15794), ist aber NIRGENDS definiert — jeder Aufruf
// warf einen ReferenceError, das Empfehlungsfeld blieb dauerhaft leer.
// Diese Fassung ersetzt den toten Aufruf durch eine nachvollziehbare Rechnung:
// Risikozuschlag/Nachlass aus Beleihungsauslauf, SCHUFA-Score, EK-Quote,
// Beschäftigungsart und Zinsbindung.
//
// ⚠ Die Zuschläge sind VERMITTLER-Erfahrungswerte, keine Bankpreisliste.
// Sie ersetzen keine Konditionszusage; verbindlich ist allein das EP2-Angebot.
// ─────────────────────────────────────────────────────────────────────────────
import { FARBEN } from './rechtstexte';

export const KONDITION_RICHTUNGEN = [
  { wert: 'auto', label: 'Automatisch (Empfehlung übernehmen)' },
  { wert: 'erhoehen', label: 'Zins erhöhen' },
  { wert: 'senken', label: 'Zins senken' },
  { wert: 'gleich', label: 'Unverändert lassen' }
];

export const ZINSBINDUNG_OPTIONEN = [
  { wert: 5, label: '5 Jahre' },
  { wert: 10, label: '10 Jahre' },
  { wert: 15, label: '15 Jahre' },
  { wert: 20, label: '20 Jahre' },
  { wert: 30, label: '30 Jahre' }
];

/** Einzelne Zu-/Abschläge in Prozentpunkten (p. a.). */
export const KONDITION_FAKTOREN = {
  auslaufUeber100: 0.45,
  auslaufUeber90: 0.25,
  auslaufUeber80: 0.15,
  auslaufUnter60: -0.15,
  schufaUnter700: 0.5,
  schufaUnter800: 0.2,
  schufaAb900: -0.1,
  harteNegativ: 0.75,
  ekQuoteUnter10: 0.2,
  ekQuoteAb30: -0.1,
  selbststaendig: 0.15,
  probezeitOderBefristet: 0.2,
  bindungAb20: 0.1
};

/**
 * Konditionsempfehlung für den Vermittler.
 *
 * @param {object} e
 * @param {number} e.ep2Zins        Nominalzins aus dem EP2-Angebot (% p. a.)
 * @param {number} e.beleihungsauslauf  Auslauf auf Kaufpreis (%)
 * @param {number} e.ekQuote        Eigenkapitalquote (%)
 * @param {number} e.schufaScore    maßgeblicher (minimaler) Haushalts-Score
 * @param {boolean} e.harteNeg      harte/offene SCHUFA-Einträge vorhanden
 * @param {string} e.beschaeftigung EP2-Beschäftigungsart
 * @param {boolean} e.probezeit
 * @param {boolean} e.befristet
 * @param {number} e.zinsbindung    Jahre
 * @param {number} e.darlehen       Darlehensbetrag (für die Rateneinschätzung)
 * @param {number} e.tilgung        Anfangstilgung (%)
 * @param {string} e.richtung       'auto' | 'erhoehen' | 'senken' | 'gleich'
 * @param {number} e.manuellerZins  vom Vermittler gesetzter Zins (%)
 */
export function calcKonditionierung(e = {}) {
  const basis = Number(e.ep2Zins) || 0;
  if (!basis) return null;

  const begruendung = [];
  let delta = 0;

  const auslauf = Number(e.beleihungsauslauf) || 0;
  if (auslauf > 100) {
    delta += KONDITION_FAKTOREN.auslaufUeber100;
    begruendung.push({
      col: FARBEN.rot,
      text: `Beleihungsauslauf ${Math.round(auslauf)} % — Blankoanteil, Risikozuschlag +${KONDITION_FAKTOREN.auslaufUeber100.toFixed(2)} %-Punkte.`
    });
  } else if (auslauf > 90) {
    delta += KONDITION_FAKTOREN.auslaufUeber90;
    begruendung.push({
      col: FARBEN.gelb,
      text: `Beleihungsauslauf ${Math.round(auslauf)} % — Zuschlag +${KONDITION_FAKTOREN.auslaufUeber90.toFixed(2)} %-Punkte.`
    });
  } else if (auslauf > 80) {
    delta += KONDITION_FAKTOREN.auslaufUeber80;
    begruendung.push({
      col: FARBEN.gelb,
      text: `Beleihungsauslauf ${Math.round(auslauf)} % — Zuschlag +${KONDITION_FAKTOREN.auslaufUeber80.toFixed(2)} %-Punkte.`
    });
  } else if (auslauf > 0 && auslauf < 60) {
    delta += KONDITION_FAKTOREN.auslaufUnter60;
    begruendung.push({
      col: FARBEN.gruenD,
      text: `Beleihungsauslauf ${Math.round(auslauf)} % — günstige Beleihungsklasse, Spielraum ${KONDITION_FAKTOREN.auslaufUnter60.toFixed(2)} %-Punkte.`
    });
  }

  const score = Number(e.schufaScore) || 0;
  if (e.harteNeg) {
    delta += KONDITION_FAKTOREN.harteNegativ;
    begruendung.push({
      col: FARBEN.rot,
      text: 'Harte/offene SCHUFA-Einträge — hoher Risikoaufschlag, viele Bankpartner lehnen ganz ab.'
    });
  } else if (score > 0 && score < 700) {
    delta += KONDITION_FAKTOREN.schufaUnter700;
    begruendung.push({
      col: FARBEN.rot,
      text: `SCHUFA-Score ${score} — deutlicher Risikoaufschlag.`
    });
  } else if (score > 0 && score < 800) {
    delta += KONDITION_FAKTOREN.schufaUnter800;
    begruendung.push({ col: FARBEN.gelb, text: `SCHUFA-Score ${score} — moderater Aufschlag.` });
  } else if (score >= 900) {
    delta += KONDITION_FAKTOREN.schufaAb900;
    begruendung.push({
      col: FARBEN.gruenD,
      text: `SCHUFA-Score ${score} — Bonitätsvorteil verhandelbar.`
    });
  }

  const ekQuote = Number(e.ekQuote) || 0;
  if (ekQuote > 0 && ekQuote < 10) {
    delta += KONDITION_FAKTOREN.ekQuoteUnter10;
    begruendung.push({
      col: FARBEN.gelb,
      text: `Eigenkapitalquote ${Math.round(ekQuote)} % — Aufschlag.`
    });
  } else if (ekQuote >= 30) {
    delta += KONDITION_FAKTOREN.ekQuoteAb30;
    begruendung.push({
      col: FARBEN.gruenD,
      text: `Eigenkapitalquote ${Math.round(ekQuote)} % — Verhandlungsspielraum nach unten.`
    });
  }

  if (
    String(e.beschaeftigung ?? '')
      .toUpperCase()
      .includes('SELB')
  ) {
    delta += KONDITION_FAKTOREN.selbststaendig;
    begruendung.push({
      col: FARBEN.gelb,
      text: 'Selbstständigkeit — engerer Bankkreis, typischer Aufschlag.'
    });
  }
  if (e.probezeit || e.befristet) {
    delta += KONDITION_FAKTOREN.probezeitOderBefristet;
    begruendung.push({
      col: FARBEN.gelb,
      text: 'Probezeit / befristete Beschäftigung — Aufschlag oder Auflage.'
    });
  }

  const bindung = Number(e.zinsbindung) || 0;
  if (bindung >= 20) {
    delta += KONDITION_FAKTOREN.bindungAb20;
    begruendung.push({
      col: FARBEN.g500,
      text: `Zinsbindung ${bindung} Jahre — längere Bindung ist typischerweise teurer.`
    });
  }

  const empfohlen = Math.round((basis + delta) * 100) / 100;
  const manuell = Number(e.manuellerZins) || 0;
  const richtung =
    e.richtung && e.richtung !== 'auto'
      ? e.richtung
      : delta > 0.05
        ? 'erhoehen'
        : delta < -0.05
          ? 'senken'
          : 'gleich';

  const empfehlungstext =
    richtung === 'erhoehen'
      ? `Kondition erhöhen: rechnerisch ${empfohlen.toFixed(2)} % statt ${basis.toFixed(2)} % (+${delta.toFixed(2)} %-Punkte Risiko).`
      : richtung === 'senken'
        ? `Kondition verhandelbar: rechnerisch ${empfohlen.toFixed(2)} % statt ${basis.toFixed(2)} % (${delta.toFixed(2)} %-Punkte Spielraum).`
        : `Kondition unverändert lassen — EP2-Zins ${basis.toFixed(2)} % passt zur Risikolage.`;

  const rate = rateMonatlich(Number(e.darlehen) || 0, manuell || empfohlen, Number(e.tilgung) || 2);
  const rateEp2 = rateMonatlich(Number(e.darlehen) || 0, basis, Number(e.tilgung) || 2);

  return {
    basis,
    delta: Math.round(delta * 100) / 100,
    empfohlen,
    richtung,
    empfehlungstext,
    begruendung,
    rateEmpfohlen: rate,
    rateEp2,
    rateDelta: rate && rateEp2 ? Math.round(rate - rateEp2) : 0,
    ampel: delta >= 0.4 ? 'rot' : delta > 0.05 ? 'gelb' : 'gruen'
  };
}

/** Annuität aus Zins + Anfangstilgung (monatlich, kaufmännisch gerundet). */
export function rateMonatlich(darlehen, zins, tilgung) {
  const d = Number(darlehen) || 0;
  const z = Number(zins) || 0;
  const t = Number(tilgung) || 0;
  if (!d || !(z + t)) return 0;

  return Math.round((d * (z + t)) / 100 / 12);
}

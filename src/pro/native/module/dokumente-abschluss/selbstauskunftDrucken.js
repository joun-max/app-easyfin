// ─────────────────────────────────────────────────────────────────────────────
// Einstieg „Selbstauskunft drucken" für ALLE Oberflächen (Browser).
//
// EIN Aufruf für Klassik-Fallmenü, Pro-Aktionsmenü, Pro-Abschluss, Leads-Liste
// und Partner-Ansicht (Martin 01.10.2026: „das muss für alle Klassik
// selbstauskunftsdrücke erfolgen"). Erzeugt wird ausschließlich über
// selbstauskunftVoll.js; diese Datei ergänzt nur, was es nur im Browser gibt:
// den Zusatzangaben-Katalog (zusatzKatalog.js zieht JSX-Enums und läuft deshalb
// nicht in Node — die Assertions/Muster drucken den Abschnitt ohne Katalog).
//
// WICHTIG: `fenster` im Klick-Handler öffnen und durchreichen (Popup-Blocker).
// ─────────────────────────────────────────────────────────────────────────────
import { alleGruppen } from '../zusatzangaben/zusatzKatalog';
import { aufgeloesteFelder } from '../zusatzangaben/zusatzPfade';
import { druckeSelbstauskunftVoll, selbstauskunftKontext } from './selbstauskunftVoll';

const zusatzKontext = () => {
  try {
    return { zusatzGruppen: alleGruppen(), zusatzAufloesen: aufgeloesteFelder };
  } catch {
    return {};
  }
};

/**
 * @param {object}  p
 * @param {object}  [p.daten]          applicantData (bereits geladen)
 * @param {object}  [p.loanBasicInfo]  basicInfo des Falls (Fall-Nr., EP2-Nr.)
 * @param {string}  [p.caseId]         Fall-Id der Route
 * @param {string}  [p.ep2Nr]
 * @param {string}  [p.kundenNummer]
 * @param {Window}  [p.fenster]        im Klick-Kontext geöffnet
 * @param {Function}[p.laden]          async () => ({ daten, loanBasicInfo }) — Fall erst nach dem Klick laden
 */
export function druckeSelbstauskunft({ daten, loanBasicInfo, caseId, ep2Nr, kundenNummer, fenster, laden } = {}) {
  const basis = {
    ...selbstauskunftKontext({ loanBasicInfo, caseId, ep2Nr, kundenNummer, daten }),
    ...zusatzKontext()
  };
  return druckeSelbstauskunftVoll({
    daten,
    fenster,
    kontext: basis,
    laden:
      typeof laden === 'function'
        ? async () => {
            const r = await laden();
            return {
              daten: r?.daten ?? {},
              kontext: selbstauskunftKontext({
                loanBasicInfo: r?.loanBasicInfo,
                caseId,
                ep2Nr,
                kundenNummer,
                daten: r?.daten
              })
            };
          }
        : null
  });
}

export default druckeSelbstauskunft;

// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — „Firma sicherstellen": Plan der Schritte (REIN, ohne Mongo/Netz).
//
// Martin 30.09.2026: „alle Firmen müssen immer in EasyBiz angelegt werden."
// Zu einer App-API-Firma (externeKundeId = userProfileId) braucht die Suite
// die Kette  Brücke → Geschäftskunde → EasyBiz-Vorgang → Antragsteller Pos. 1.
// sicherstelleVorgang.js lädt den Ist-Zustand und führt aus; HIER wird nur
// entschieden, was fehlt — idempotent: ein zweiter Lauf meldet alles
// „vorhanden", mehrdeutige Treffer legen NICHTS an.
// ─────────────────────────────────────────────────────────────────────────────
import { namensSchluessel } from '../../moduleNativ/easybiz/fynbizImport.js';
import { hrSchluessel } from './firmenwertStand.js';

/** Idempotenz-Anker am Suite-Kunden (Kunde.legacyId). */
export const legacyKunde = (externeKundeId) => `easyfin-profil:${String(externeKundeId ?? '')}`;
/** Idempotenz-Anker am Vorgang (Case.legacyId) — wie im Datenplan vom 30.09. */
export const legacyVorgang = (externeKundeId) => `easyfin-firma:${String(externeKundeId ?? '')}`;

const text = (w) => String(w ?? '').trim();
const plzAus = (w) => (/\b(\d{5})\b/.exec(text(w)) ?? [])[1] ?? '';

/**
 * Starke Treffer im Kundenstamm: gleiche HR-Nummer, oder gleicher
 * Namensschlüssel UND gleiche PLZ. Ein bloßer Namenstreffer genügt nie.
 *
 * @param {Array} kandidaten  Kunden (lean) mit firmenname/nachname/hrNummer/adressen
 * @param {{name:string, hrNr?:string, plz?:string}} profil
 */
export function starkeKandidaten(kandidaten, profil) {
  const hr = hrSchluessel(profil?.hrNr);
  const nm = namensSchluessel(profil?.name);
  const plz = plzAus(profil?.plz);

  return (Array.isArray(kandidaten) ? kandidaten : []).filter((k) => {
    const kHr = hrSchluessel(k?.hrNummer);
    if (hr && kHr) return hr === kHr;
    const kNm = namensSchluessel(k?.firmenname || k?.nachname);
    const kPlz = (k?.adressen ?? []).map((a) => plzAus(a?.plz)).find(Boolean) ?? '';

    return Boolean(nm && plz && kNm === nm && kPlz === plz);
  });
}

/**
 * Was ist zu tun?
 *
 * @param {object} p
 * @param {object|null} p.bruecke       KundeBruecke der eigenen Orgs
 * @param {object|null} p.kunde         Kunde der Brücke (nur wenn sichtbar)
 * @param {object|null} p.kundeLegacy   Kunde mit legacyId easyfin-profil:<id>
 * @param {Array}       p.kandidaten    starke Treffer (starkeKandidaten)
 * @param {object|null} p.vorgang       vorhandener biz-Vorgang
 * @param {object|null} p.antragsteller Antragsteller Pos. 1 des Vorgangs
 * @returns {{kunde:'vorhanden'|'verknuepfen'|'anlegen'|'mehrdeutig'|'fremd',
 *            bruecke:'vorhanden'|'anlegen', vorgang:'vorhanden'|'anlegen',
 *            antragsteller:'vorhanden'|'setzen', kundeId:string|null,
 *            ausfuehrbar:boolean}}
 */
export function planeSicherstellung({
  bruecke = null,
  kunde = null,
  kundeLegacy = null,
  kandidaten = [],
  vorgang = null,
  antragsteller = null
} = {}) {
  let kundeSchritt = 'anlegen';
  let kundeId = null;
  const liste = Array.isArray(kandidaten) ? kandidaten : [];

  if (bruecke && kunde) {
    kundeSchritt = 'vorhanden';
    kundeId = text(kunde._id);
  } else if (bruecke) {
    // Brücke zeigt auf einen Kunden außerhalb der eigenen Sicht (fremder Bestand).
    kundeSchritt = 'fremd';
  } else if (kundeLegacy) {
    kundeSchritt = 'verknuepfen';
    kundeId = text(kundeLegacy._id);
  } else if (liste.length === 1) {
    kundeSchritt = 'verknuepfen';
    kundeId = text(liste[0]._id);
  } else if (liste.length > 1) {
    kundeSchritt = 'mehrdeutig';
  }

  const ausfuehrbar = !['fremd', 'mehrdeutig'].includes(kundeSchritt);

  return {
    kunde: kundeSchritt,
    bruecke: bruecke ? 'vorhanden' : 'anlegen',
    vorgang: vorgang ? 'vorhanden' : 'anlegen',
    antragsteller:
      vorgang && antragsteller && kundeId && text(antragsteller.kundeId) === kundeId
        ? 'vorhanden'
        : 'setzen',
    kundeId,
    ausfuehrbar
  };
}

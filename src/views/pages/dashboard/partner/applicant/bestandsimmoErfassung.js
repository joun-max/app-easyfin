// ─────────────────────────────────────────────────────────────────────────────
// Bestandsimmobilien — reine Datenlogik der Direkterfassung (kein React).
//
// Die Pro-Akte legt Bestandsimmobilien seit 18.08.2026 DIREKT in der Mitte an
// (Auftrag Martin) statt über das rechte Seitenfeld. Anlegen und Löschen sind
// hier gekapselt, damit beides ohne Browser prüfbar ist
// (scripts/bestandsimmoAssertions.mjs) — die Komponente PropertyBolck.jsx
// bleibt reine Darstellung.
// ─────────────────────────────────────────────────────────────────────────────

// Leerer Datensatz in EP2-Struktur. Bewusst exakt die Pfade, die die
// Inline-Felder schreiben und die Pro-Bilanz liest
// (immobilie.typ.building.use.reside...) — der Entwurf im Drawer-Formular
// PropertyForm verschachtelt "immobilie" versehentlich doppelt und legt damit
// Wohnfläche und Nutzungsart an einer Stelle ab, die niemand ausliest.
export const leereImmobilie = () => ({
  immobilie: {
    address: { street: '', houseNo: '', plz: '', ort: '' },
    typ: { building: { use: { reside: { totalArea: '', typeOfUse: { '@type': '' } } } } }
  },
  marketValue: ''
});

// Hängt einen leeren Datensatz an die bestehende Liste an. Nicht-Listen (noch
// nie erfasst, oder „keine Immobilien" gesetzt) starten bei einer leeren Liste.
export const mitNeuerImmobilie = (liste) => [
  ...(Array.isArray(liste) ? liste : []),
  leereImmobilie()
];

// Entfernt einen Eintrag über die _id, mit der Listenposition als Rückfall:
// direkt angelegte Immobilien haben noch keine _id (die vergibt erst der Server
// beim Speichern) — ohne Rückfall liefe der Filter ins Leere und der Eintrag
// bliebe stehen.
export const ohneImmobilie = (liste, index, immoId) => {
  if (!Array.isArray(liste)) return [];

  return liste.filter((eintrag, i) => (immoId != null ? eintrag?._id !== immoId : i !== index));
};

// ─────────────────────────────────────────────────────────────────────────────
// Sammelexport des Pro-Bereichs „Dokumente & Abschluss".
// Der Orchestrator braucht in der Regel nur AbschlussPanel (Sammelansicht)
// und AbschlussMenue (Kebab in der Aktenleiste); die Einzelteile stehen für
// gezielte Einbindungen bereit (z. B. AngebotDetailModal im Angebotszweig).
// ─────────────────────────────────────────────────────────────────────────────
export { default as AbschlussPanel } from './AbschlussPanel';
export { default as AbschlussMenue } from './AbschlussMenue';
export { default as SelbstauskunftAuswahl } from './SelbstauskunftAuswahl';
export { default as SignaturModal } from './SignaturModal';
export { default as ObjektunterlagenModal } from './ObjektunterlagenModal';
export { default as EinreichungsschreibenPanel } from './EinreichungsschreibenPanel';
export { default as DokumentAnalyse } from './DokumentAnalyse';
export { default as AngebotDetailModal } from './AngebotDetailModal';
export { default as LiveOderBerechnet, QuellenBadge } from './LiveOderBerechnet';

export { baueSelbstauskunftHtml, generiereSelbstauskunftPDF } from './selbstauskunftPdf';
export {
  baueSelbstauskunftVollHtml,
  druckeSelbstauskunftVoll,
  selbstauskunftKontext,
  selbstauskunftVollModell
} from './selbstauskunftVoll';
export { druckeSelbstauskunft } from './selbstauskunftDrucken';
export {
  esEmpfehlung,
  esHinweisText,
  generiereEinreichungsschreiben
} from './einreichungsschreiben';
export { buildSignaturLink, at1Kontakt } from './signaturLink';
export { easyDocsUrl, openEasyDocs } from './easyDocsSprung';
export {
  ep2ResultsToOffers,
  offerDetail,
  offerKey,
  sollNum,
  getBankColor,
  quotenAmpel,
  quotenText
} from './angebotRechnen';
export { praesentationsPaket, oeffneEasyAngebot } from './angebotPraesentation';
export { baueAnreicherung, bibiKategorieFuer } from './bibiAnreicherung';
export { notarRatingScore, notarRatingUpdate, notarSterne } from './notarRating';
export { STANDARDDOKS, ABT2_UNTERLAGEN, abt2Unterlagen } from './objektunterlagenKatalog';
export {
  atNettoMonat,
  atNettoIstJahreswert,
  calcKindergeldHaushalt,
  einkommensZusammensetzung,
  haushalte,
  haushalteBilanzDaten,
  vorgangsDaten
} from './selbstauskunftDaten';

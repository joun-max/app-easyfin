// ─────────────────────────────────────────────────────────────────────────────
// Empfohlener Einreichungsweg (Plakette) je Bank — REINE Regeln, kein I/O.
//
// Martin 06.09.2026 (verbatim): „im Antragsturbo und in der Übersicht muss es
// eine Spalte geben des empfohlenen Einreichungsweges, also an welche Plakette
// die Einreichung empfohlen wird. Sparkassen und LBSen am ehesten über Forum,
// Drittbanken über Concordia, Volksbanken über Baufinex, ING über Prohyp, das
// muss auch in Bibi gemerkt werden."
//
// Reihenfolge: 1. ausdrücklich an der Bank gepflegter Weg (BibiBank.einreichungsweg
// bzw. profil.einreichungsweg) → 2. Namens-/Verbundregel → 3. Drittbank-Standard.
// Jede Empfehlung trägt den Grund, damit der Vermittler sie einordnen kann.
// Wird auch als Bibi-Wissen ausgegeben (bibiWissenEinreichungswege) — für die
// Wissensdatenbank und den Fallchat.
// ─────────────────────────────────────────────────────────────────────────────

export const PLAKETTEN = {
  forum: {
    key: 'forum',
    label: 'Forum',
    grund: 'Sparkassen-Finanzgruppe (Sparkassen, LBS) — Einreichung über die Forum-Plakette.'
  },
  baufinex: {
    key: 'baufinex',
    label: 'Baufinex',
    grund:
      'Genossenschaftliche Institute (Volks-/Raiffeisenbanken, Sparda, PSD) — Einreichung über Baufinex.'
  },
  prohyp: { key: 'prohyp', label: 'Prohyp', grund: 'ING — Einreichung über Prohyp.' },
  concordia: {
    key: 'concordia',
    label: 'Concordia',
    grund: 'Drittbank ohne eigenen Verbundweg — Einreichung über Concordia.'
  }
};

const REGELN = [
  {
    rx: /\b(sparkasse|kreissparkasse|stadtsparkasse|ksk|spk|nassauische|haspa|lbs|landesbausparkasse|deka)\b/i,
    plakette: 'forum'
  },
  {
    rx: /\b(volksbank|raiffeisenbank|raiffeisen|vr[- ]?bank|sparda|psd[- ]?bank|genobank|gls bank|schw[äa]bisch hall|bausparkasse schwaebisch hall|dz[- ]?hyp|münchener hyp|muenchener hyp)\b/i,
    plakette: 'baufinex'
  },
  { rx: /\b(ing[- ]?diba|ing bank|ing)\b/i, plakette: 'prohyp' }
];

/**
 * @param {{bankName?:string, kategorie?:string, einreichungsweg?:string, profil?:{einreichungsweg?:string}}} bank
 * @returns {{plakette:string, label:string, grund:string, quelle:'bank'|'regel'|'standard'}}
 */
export function empfohlenerEinreichungsweg(bank = {}) {
  const gepflegt = String(bank?.einreichungsweg ?? bank?.profil?.einreichungsweg ?? '')
    .trim()
    .toLowerCase();
  if (gepflegt && PLAKETTEN[gepflegt]) {
    return {
      ...PLAKETTEN[gepflegt],
      plakette: gepflegt,
      quelle: 'bank',
      grund: 'An der Bank gepflegter Einreichungsweg.'
    };
  }
  const name = String(bank?.bankName ?? bank?.name ?? '');
  const kategorie = String(bank?.kategorie ?? '').toLowerCase();
  for (const r of REGELN) {
    if (r.rx.test(name)) return { ...PLAKETTEN[r.plakette], plakette: r.plakette, quelle: 'regel' };
  }
  if (/sparkasse|lbs/.test(kategorie))
    return { ...PLAKETTEN.forum, plakette: 'forum', quelle: 'regel' };
  if (/genossenschaft|volksbank/.test(kategorie))
    return { ...PLAKETTEN.baufinex, plakette: 'baufinex', quelle: 'regel' };

  return { ...PLAKETTEN.concordia, plakette: 'concordia', quelle: 'standard' };
}

/** Klartext für Bibis Wissensdatenbank / Fallchat. */
export function bibiWissenEinreichungswege() {
  return [
    'Einreichungswege (Plaketten) — Regel Kredithaus24, 06.09.2026:',
    '• Sparkassen und LBS → Forum.',
    '• Volks- und Raiffeisenbanken, Sparda, PSD → Baufinex.',
    '• ING → Prohyp.',
    '• Drittbanken ohne Verbundweg → Concordia.',
    'Ein an der Bank gepflegter Einreichungsweg hat immer Vorrang.'
  ].join('\n');
}

export default empfohlenerEinreichungsweg;

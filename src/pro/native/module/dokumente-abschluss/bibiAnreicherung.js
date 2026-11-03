// ─────────────────────────────────────────────────────────────────────────────
// Angebot → Bibi-Wissensbasis — Nativ-Port von bibiKonditionenMarkdown /
// bibiLebensphasenMarkdown / bibiBeobachtungen / bibiKategorieFuer
// (easybaufi-workflow.html 8555–8672).
//
// Der eigentliche Schreibweg (Bank auflösen/anlegen, Wiki-Einträge,
// Beobachtungen, EP2-Hinweise) läuft serverseitig über
// /api/pro/dokumente-abschluss/bibi-anreicherung — dort auch das Flag, das
// Schreibzugriffe standardmäßig verhindert.
// ─────────────────────────────────────────────────────────────────────────────
import { eurFmt, quotenText, sollNum } from './angebotRechnen';

/** Kategorie aus dem Banknamen (Original 8568). */
export function bibiKategorieFuer(name) {
  const n = String(name ?? '').toLowerCase();
  if (n.includes('sparkasse')) return 'Sparkassen';
  if (
    n.includes('volksbank') ||
    n.includes('vr ') ||
    n.includes('vr-') ||
    n.includes('raiffeisen') ||
    n.includes('sparda') ||
    n.includes('psd')
  )
    return 'Volksbanken';
  if (
    n.includes('bauspar') ||
    n.includes('lbs') ||
    n.includes('wüstenrot') ||
    n.includes('schwäbisch')
  )
    return 'Bausparkassen';
  if (
    n.includes('versicherung') ||
    n.includes('axa') ||
    n.includes('allianz') ||
    n.includes('condor') ||
    n.includes('hannoversche') ||
    n.includes('volkswohl')
  )
    return 'Versicherungen';
  return 'Privatbanken';
}

const md = (...zeilen) => zeilen.join('\n');
const pz = (v) => Number(v).toFixed(2).replace('.', ',');

export function bibiKonditionenMarkdown(o, d) {
  const spread = sollNum(o.eff) - sollNum(o.soll);
  return md(
    `## Konditionsfindung — ${o.bank}`,
    `Stand: ${d.stand} · Pool/Account: ${o.pool} (${o.poolId})${
      o.anpassungsStatus ? ` · Status: ${o.anpassungsStatus}` : ''
    }${o.live ? ' · Quelle: EP2 live' : ''}`,
    '',
    '### Pricing',
    `- Sollzins p.a.: **${o.soll} %** · Effektivzins p.a.: **${o.eff} %** · Spread: ${
      isNaN(spread) ? '—' : pz(spread) + ' %-Pkt'
    }`,
    `- Einstand nominal: ${pz(d.einstandNominal)} % · Marge nominal: ${pz(
      d.margeNominal
    )} % (abgeleiteter Richtwert, kein Bankwert)`,
    `- Darlehenssumme: ${eurFmt(d.summe)} · Zinsbindung: ${d.zb} J · anfängl. Tilgung: ${pz(d.tilg)} %`,
    `- Sondertilgung: ${o.sonder || '—'} · Bereitstellung: ${o.bzFrei || '—'}`,
    `- Grundbuchkosten (effektivzinswirksam, Richtwert): ${eurFmt(d.grundbuch)} · Annahmefrist: ${
      o.aff || '—'
    }`,
    '',
    '### Beleihung',
    `- Beleihungsauslauf: ${pz(d.ba)} % · Konditionsauslauf: ${pz(
      d.konditionsauslauf
    )} % · Beleihungswert: ${eurFmt(d.beleihwert)}`,
    '',
    '### Rückschlüsse',
    `- Akzeptiert Beleihungsauslauf bis **${pz(d.ba)} %** (Konditionsauslauf ${d.konditionsauslauf.toFixed(0)} %).`,
    `- Effektivzins-Aufschlag aus Grundbuchkosten ${eurFmt(d.grundbuch)}.`,
    '',
    '> Hinweis: Marge, Grundbuchkosten und Erfolgsaussichten sind aus den Angebotsdaten',
    '> abgeleitete Richtwerte und wurden nicht von der Bank gemeldet.'
  );
}

export function bibiLebensphasenMarkdown(o, d) {
  const lp = d.lebensphasen;
  return md(
    `## Lebensphasen & Tragfähigkeit — ${o.bank}`,
    `Stand: ${d.stand} · Darlehen ${eurFmt(d.summe)} · ${o.soll} % / ${d.zb} J`,
    '',
    '### Anschlussfinanzierung / Zinsänderungsrisiko',
    `- Restschuld nach ${d.zb} J Zinsbindung: **${eurFmt(lp.restschuld)}**`,
    `- Kalk. Volltilgung: **${lp.kalkLaufzeitJ} Jahre** · Gesamtzinsen ca. ${eurFmt(lp.gesamtzinsen)}`,
    `- Anschlussrate bei Stresszins ${lp.stressZins.toFixed(1).replace('.', ',')} %: ${eurFmt(
      lp.rateAnschluss
    )} (Δ ${lp.deltaRateAnschluss >= 0 ? '+' : ''}${eurFmt(lp.deltaRateAnschluss)} ggü. heute)`,
    '',
    '### Belastungsquoten (Belastung ÷ Nettoeinkommen)',
    `- Aktuell: **${String(lp.quoteAktuell).replace('.', ',')} %** → ${quotenText(lp.quoteAktuell)}`,
    `- Renteneintritt (~55 % Niveau, ${eurFmt(lp.rentenNetto)}): **${String(lp.quoteRente).replace(
      '.',
      ','
    )} %** → ${quotenText(lp.quoteRente)}`,
    `- Einkommensrückgang −20 % (${eurFmt(lp.schockNetto)}): **${String(lp.quoteSchock).replace(
      '.',
      ','
    )} %** → ${quotenText(lp.quoteSchock)}`,
    '',
    '### Rückschlüsse',
    `- Tragfähigkeit heute: ${quotenText(lp.quoteAktuell)}.`,
    `- Renteneintritt: ${
      lp.quoteRente > 45
        ? '**kritisch** — Anschlusskonzept / höhere Tilgung empfehlenswert.'
        : 'im Rahmen.'
    }`,
    `- Zinsänderungsrisiko Anschluss: ${
      lp.deltaRateAnschluss > 0
        ? `Mehrbelastung ${eurFmt(lp.deltaRateAnschluss)}/Monat.`
        : 'kein Anstieg.'
    }`,
    d.haushaltEcht
      ? ''
      : '\n> Achtung: Kein Haushalts-Nettoeinkommen am Fall erfasst — Quoten auf Standardannahmen.'
  );
}

export function bibiBeobachtungen(o, d) {
  const out = [
    {
      parameter: 'Beleihungsauslauf',
      bereich: 'Vorhaben',
      wert: `${pz(d.ba)} %`,
      erfuellt: true,
      hinweisText: `${o.bank} stellt Kondition bei Beleihungsauslauf ${pz(d.ba)} %.`
    },
    {
      parameter: 'Darlehensbetrag',
      bereich: 'Vorhaben',
      wert: eurFmt(d.summe),
      erfuellt: true,
      hinweisText: `Darlehenssumme ${eurFmt(d.summe)} angeboten.`
    },
    { parameter: 'Zinsbindung', bereich: 'Vorhaben', wert: `${d.zb} Jahre`, erfuellt: true },
    { parameter: 'Tilgung', bereich: 'Vorhaben', wert: `${pz(d.tilg)} %`, erfuellt: true }
  ];
  return out;
}

/** Vollständiges Anreicherungspaket für die API-Route. */
export function baueAnreicherung(o, d, kontext = {}) {
  return {
    bank: o.bank,
    kategorie: bibiKategorieFuer(o.bank),
    stand: d.stand,
    erfolgsquote: `${d.score}/10`,
    produkt: o.typ || 'Annuitätendarlehen',
    fallReferenz: kontext.caseId || (o.ergebnisNr ? `EP2-${o.ergebnisNr}` : ''),
    konditionen: bibiKonditionenMarkdown(o, d),
    lebensphasen: bibiLebensphasenMarkdown(o, d),
    beobachtungen: bibiBeobachtungen(o, d),
    gueltigBis: o.aff && o.aff !== '—' ? o.aff : undefined
  };
}

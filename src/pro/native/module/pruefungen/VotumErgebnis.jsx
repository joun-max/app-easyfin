// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum — ERGEBNISDARSTELLUNG (Votum V3 je Angebot; Altbestand V2 wird
// weiter angezeigt).
//
// Blöcke (Reihenfolge = Lesefluss des Vermittlers):
//   · Ampelkopf: Ampel/Punkte, Angebot + Bankprofil, KI-Stand, Prüfbericht,
//     Version speichern (/api/pro/pruefungen/votum)
//   · Zusammenfassung + Einreichungsempfehlung
//   · Kennzahlen (Beleihungsauslauf Angebot/KP/MW, EK-Quote, Haushalt,
//     Kapitaldienst, DSTI, Stress-KDQ)
//   · Antragstellerzeilen mit Badges PEP / befristet / Probezeit / Gütertrennung
//   · Bank: Annahmescoring (Bibi-Regeln), Bankaussagen (EP2-Kriterien),
//     Finanzstärke, Hinweise
//   · Richtlinien-Befunde (Arena-Regelwerk, ko/muss/soll)
//   · Regulatorik-Abgleich
//   · Stärken / Risiken / Auflagen / fehlende Angaben
//   · Prüfungen der Akte, Datenbasis (Antragsreife, Bibi-Fallchat, Arena)
//   · Berater-Anmerkungen, Pflicht-Disclaimer
// `kompakt` (rechte Spalte) zeigt Kopf, Zusammenfassung, Kennzahlen und die
// ersten Punkte je Liste.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, Chip, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { pdfOeffnen } from '../../pdfAbruf';
import { DISCLAIMER_VOTUM, FARBEN } from './rechtstexte';
import { votumAtBadges, votumKennzahlen } from './votumPruefung';

const AMPEL = {
  GRUEN: {
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: FARBEN.gruenD,
    label: 'GRÜN — befürwortet'
  },
  GELB: { bg: FARBEN.gelbBg, brd: FARBEN.gelbBrd, col: FARBEN.gelb, label: 'GELB — mit Auflagen' },
  ROT: { bg: FARBEN.rotBg, brd: FARBEN.rotBrd, col: FARBEN.rot, label: 'ROT — kritisch' }
};

const BEFUND_FARBE = {
  erfuellt: FARBEN.gruenD,
  verletzt: FARBEN.rot,
  manuell: FARBEN.gelb,
  nicht_anwendbar: FARBEN.g500
};

const SCHWERE = {
  hoch: FARBEN.rot,
  mittel: FARBEN.gelb,
  gering: FARBEN.g600,
  niedrig: FARBEN.g600
};
const RICHTLINIE_FARBE = {
  ko: FARBEN.rot,
  muss: FARBEN.gelb,
  soll: FARBEN.g600,
  info: FARBEN.g500
};
const KLEIN_AMPEL = { gruen: FARBEN.gruenD, gelb: FARBEN.gelb, rot: FARBEN.rot };

const eur = (n) => Number(n || 0).toLocaleString('de-DE');
const pz = (n) => `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %`;

/** Kennzahlenkacheln aus dem Votum V3 (Rückfall: Vorgangsaggregat des Pre-Checks). */
function kennzahlenZeilen(votum, vorgang) {
  const kz = votum?.kennzahlen;
  if (!kz || votum?.version !== 3) return vorgang ? votumKennzahlen(vorgang) : [];
  const z = [];
  const push = (label, wert) => wert !== undefined && wert !== null && z.push({ label, wert });
  if (kz.beleihungsauslaufAngebot !== undefined)
    push('Beleihungsauslauf (Angebot)', pz(kz.beleihungsauslaufAngebot));
  if (kz.beleihungsauslaufMW !== undefined)
    push('Beleihungsauslauf (MW)', pz(kz.beleihungsauslaufMW));
  else if (kz.beleihungsauslaufKP !== undefined)
    push('Beleihungsauslauf (KP)', pz(kz.beleihungsauslaufKP));
  if (kz.ekQuote !== undefined) push('Eigenkapitalquote', pz(kz.ekQuote));
  if (kz.haushaltsUeberschussMtl !== undefined)
    push('Haushaltsüberschuss mtl.', `${eur(Math.round(kz.haushaltsUeberschussMtl))} €`);
  if (kz.kapitaldienstMtl !== undefined)
    push('Kapitaldienst mtl.', `${eur(Math.round(kz.kapitaldienstMtl))} €`);
  if (kz.dsti !== undefined) push('DSTI', pz(kz.dsti));
  if (kz.kapitaldienstquoteStress !== undefined)
    push('KDQ bei Stresszins', pz(kz.kapitaldienstquoteStress));
  if (kz.ueberschussNachStress !== undefined)
    push('Überschuss nach Stressrate', `${eur(Math.round(kz.ueberschussNachStress))} €`);
  if (kz.darlehensbedarf !== undefined) push('Darlehensbedarf', `${eur(kz.darlehensbedarf)} €`);
  if (kz.annahmewahrscheinlichkeitProzent !== undefined) push('EasyFin-Annahmewahrscheinlichkeit', pz(kz.annahmewahrscheinlichkeitProzent));
  if (kz.ep2UeberschussMonat !== undefined) push('Bank-Haushalt (EP2) mtl.', `${eur(Math.round(kz.ep2UeberschussMonat))} €`);
  if (kz.ep2MachbarkeitsauslaufProzent !== undefined) push('Machbarkeitsauslauf (EP2)', pz(kz.ep2MachbarkeitsauslaufProzent));

  return z;
}

function Titel({ children, farbe }) {
  return (
    <Typography fontSize={12.5} fontWeight={700} color={farbe ?? FARBEN.g600} mb={0.25}>
      {children}
    </Typography>
  );
}

function Liste({ titel, farbe, eintraege, zeichen, max }) {
  const l = Array.isArray(eintraege) ? eintraege : [];
  if (!l.length) return null;
  const sicht = max ? l.slice(0, max) : l;

  return (
    <Box mb={1}>
      <Titel farbe={farbe}>{titel}</Titel>
      {sicht.map((s, i) => {
        const text = typeof s === 'string' ? s : s?.text;
        const schwere = typeof s === 'string' ? null : s?.schwere;

        return (
          <Typography key={i} fontSize={12.5} color={SCHWERE[schwere] ?? farbe ?? FARBEN.g700}>
            {zeichen} {text}
            {schwere ? ` (${schwere})` : ''}
          </Typography>
        );
      })}
      {max && l.length > max && (
        <Typography fontSize={12} color={FARBEN.g500}>
          +{l.length - max} weitere im Prüfungen-Reiter
        </Typography>
      )}
    </Box>
  );
}

function BankBlock({ votum }) {
  const bm = votum.bankMachbarkeit;
  const bw = votum.bankWissen;
  const bb = votum.bankBilanz;
  const bank = votum.bank;
  if (!bank && !bm && !bw) return null;

  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={`1px solid ${FARBEN.border}`}
      borderRadius="7px"
      p={1.5}
      mb={1.5}
    >
      <Stack direction="row" alignItems="center" gap={1} mb={0.75} flexWrap="wrap">
        <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700}>
          Bank: {bank?.bankName || 'ohne Bankbezug'}
        </Typography>
        {bank?.profilTitel && (
          <Typography fontSize={12} color={FARBEN.g500}>
            {bank.profilTitel}
          </Typography>
        )}
        {bank && bank.aufgeloest === false && bank.bankName && (
          <Chip
            size="small"
            label="nicht in der Bibi-Bankdatenbank"
            sx={{ fontSize: 12, height: 24, color: FARBEN.gelb }}
          />
        )}
      </Stack>

      {bm && (
        <Box mb={0.75}>
          <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
            <Typography fontSize={12.5} fontWeight={600} color={FARBEN.g700}>
              Bibi-Annahmescoring
            </Typography>
            <Chip
              size="small"
              label={`${bm.score ?? '–'}/100 · ${bm.ampel ?? '–'}`}
              sx={{ fontSize: 12, height: 24, color: KLEIN_AMPEL[bm.ampel] ?? FARBEN.g600 }}
            />
            <Typography fontSize={12} color={FARBEN.g500}>
              {bm.regelAnzahl} Regeln · {bm.erfuellt} erfüllt · Abdeckung {bm.abdeckungProzent ?? 0}{' '}
              %
            </Typography>
          </Stack>
          {bm.koKriterien?.length > 0 && (
            <Typography fontSize={12.5} color={FARBEN.rot}>
              K.O.: {bm.koKriterien.join(' · ')}
            </Typography>
          )}
          {bm.verletzt?.length > 0 && (
            <Typography fontSize={12.5} color={FARBEN.gelb}>
              Nicht erfüllt: {bm.verletzt.join(' · ')}
            </Typography>
          )}
          {bm.regelAnzahl === 0 && (
            <Typography fontSize={12} color={FARBEN.g500}>
              Für diese Bank sind noch keine Annahmeregeln gepflegt.
            </Typography>
          )}
        </Box>
      )}

      {bw && (
        <Box mb={0.75}>
          <Typography fontSize={12.5} fontWeight={600} color={FARBEN.g700}>
            Bankaussagen zu den Europace-Finanzierungskriterien ({bw.anzahl}
            {bw.stand ? `, Stand ${bw.stand}` : ''})
          </Typography>
          {bw.treffer?.nichtMachbar?.length > 0 && (
            <Typography fontSize={12.5} color={FARBEN.rot}>
              Nicht machbar: {bw.treffer.nichtMachbar.join(' · ')}
            </Typography>
          )}
          {bw.treffer?.vorbehaltlich?.length > 0 && (
            <Typography fontSize={12.5} color={FARBEN.gelb}>
              Vorbehaltlich: {bw.treffer.vorbehaltlich.join(' · ')}
            </Typography>
          )}
          {bw.treffer?.machbar?.length > 0 && (
            <Typography fontSize={12.5} color={FARBEN.gruenD}>
              Machbar: {bw.treffer.machbar.join(' · ')}
            </Typography>
          )}
        </Box>
      )}

      {bb && (
        <Typography fontSize={12.5} color={KLEIN_AMPEL[bb.ampel] ?? FARBEN.g600}>
          Finanzstärke der Bank: {bb.ampel ?? '–'}
          {bb.jahr ? ` (${bb.jahr})` : ''}
        </Typography>
      )}
      {(votum.hinweise ?? []).map((h, i) => (
        <Typography key={i} fontSize={12} color={FARBEN.g500}>
          {h}
        </Typography>
      ))}
    </Box>
  );
}

function RichtlinienBlock({ richtlinien }) {
  const befunde = (richtlinien?.befunde ?? []).filter((b) => b.schwere !== 'info');
  const info = (richtlinien?.befunde ?? []).length - befunde.length;
  if (!richtlinien) return null;

  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={`1px solid ${FARBEN.border}`}
      borderRadius="7px"
      p={1.5}
      mb={1.5}
    >
      <Stack direction="row" alignItems="center" gap={1} mb={0.75} flexWrap="wrap">
        <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700}>
          Richtlinien-Check (Bankprofil, Stresszins {richtlinien.rechnung?.stressZinsProzent ?? '–'}{' '}
          %)
        </Typography>
        <Typography fontSize={12} color={FARBEN.g500}>
          {befunde.length} Befund(e), {info} unkritisch
        </Typography>
      </Stack>
      {befunde.length === 0 && (
        <Typography fontSize={12.5} color={FARBEN.gruenD}>
          Keine kritischen Befunde — Beleihung, Kapitaldienst und Haushalt im Rahmen des
          Bankprofils.
        </Typography>
      )}
      {befunde.map((b) => (
        <Box
          key={b.code}
          borderLeft={`3px solid ${RICHTLINIE_FARBE[b.schwere] ?? FARBEN.g400}`}
          pl={1}
          mb={0.75}
        >
          <Typography
            fontSize={12.5}
            fontWeight={700}
            color={RICHTLINIE_FARBE[b.schwere] ?? FARBEN.g700}
          >
            {b.titel} <span style={{ fontWeight: 400 }}>({String(b.schwere).toUpperCase()})</span>
          </Typography>
          <Typography fontSize={12.5} color={FARBEN.g600} lineHeight={1.5}>
            {b.detail}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

const STUFEN_FARBE = { hoch: FARBEN.gruenD, mittel: FARBEN.gelb, gering: FARBEN.rot, 'sehr gering': FARBEN.rot };

/** Europace-Meldungen, Bank-Haushaltsrechnung und EasyFin-Annahmewahrscheinlichkeit (01.10.2026). */
function Ep2Block({ ep2 }) {
  if (!ep2) return null;
  const m = ep2.meldungen;
  const h = ep2.haushaltsrechnung;
  const a = ep2.annahme;
  const gruppen = [
    ['nichtMachbar', 'Nicht machbar', FARBEN.rot],
    ['vorbehalt', 'Unter Vorbehalt', FARBEN.gelb],
    ['hinweise', 'Hinweise', FARBEN.g600],
    ['anpassungen', 'Anpassungen', FARBEN.g500]
  ];

  return (
    <Box bgcolor="var(--ef-karte)" border={`1px solid ${FARBEN.border}`} borderRadius="7px" p={1.5} mb={1.5}>
      <Stack direction="row" alignItems="center" gap={1} mb={0.75} flexWrap="wrap">
        <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700}>
          Europace: Meldungen & Berechnungen des Angebots
        </Typography>
        {a && (
          <Chip
            size="small"
            label={`EasyFin-Annahmewahrscheinlichkeit ${a.prozent} % · ${a.stufe}`}
            sx={{ fontSize: 12, height: 24, bgcolor: STUFEN_FARBE[a.stufe], color: '#fff', fontWeight: 700 }}
          />
        )}
      </Stack>
      {h && (
        <Typography fontSize={12.5} color={h.ueberschuss < 0 ? FARBEN.rot : FARBEN.g700} mb={0.75}>
          Haushaltsrechnung {h.bank ? `der ${h.bank}` : 'der Bank'} ({h.periode === 'jahr' ? 'Jahreswerte' : 'Monatswerte'}): Einnahmen {eur(Math.round(h.summeEinnahmen))} € · Ausgaben {eur(Math.round(h.summeAusgaben))} € ·{' '}
          {h.ueberschuss < 0 ? 'Fehlbetrag' : 'Überschuss'} {eur(Math.round(Math.abs(h.ueberschuss)))} €
          {h.periode === 'jahr' && h.ueberschussMonat !== undefined ? ` (≈ ${eur(Math.round(h.ueberschussMonat))} €/Monat)` : ''}
        </Typography>
      )}
      {m &&
        gruppen.map(([key, titel, farbe]) =>
          (m[key] ?? []).length ? (
            <Box key={key} mb={0.5}>
              <Typography fontSize={12.5} fontWeight={700} color={farbe}>
                {titel} ({m[key].length})
              </Typography>
              {m[key].slice(0, 8).map((e, i) => (
                <Typography key={i} fontSize={12.5} color={FARBEN.g600} lineHeight={1.5}>
                  · {e.bereichLabel ? `${e.bereichLabel}: ` : ''}
                  {e.text}
                </Typography>
              ))}
              {m[key].length > 8 && (
                <Typography fontSize={12} color={FARBEN.g500}>
                  +{m[key].length - 8} weitere im Reiter „Meldungen" der Angebotsdetails
                </Typography>
              )}
            </Box>
          ) : null
        )}
      {a && (
        <Typography fontSize={12} color={FARBEN.g500} mt={0.5}>
          Annahmewahrscheinlichkeit: {a.gruende.join(' · ')}
        </Typography>
      )}
      {ep2.hinweis && (
        <Typography fontSize={12} color={FARBEN.gelb}>
          {ep2.hinweis}
        </Typography>
      )}
    </Box>
  );
}

function PruefungenBlock({ pruefungen, datenbasis, arena }) {
  const p = pruefungen ?? {};
  const chips = [];
  if (p.schufa) {
    chips.push({
      label: `SCHUFA ${p.schufa.minScore ?? '–'}${p.schufa.harteNegativmerkmale ? ' · harte Negativmerkmale' : ''}`,
      farbe: p.schufa.harteNegativmerkmale ? FARBEN.rot : FARBEN.gruenD
    });
  }
  if (p.lizenz34)
    chips.push({
      label: `Erlaubnis: ${p.lizenz34.lizenz || p.lizenz34.statusCode}`,
      farbe: KLEIN_AMPEL[p.lizenz34.ampel] ?? FARBEN.g600
    });
  for (const at of ['at1', 'at2']) {
    if (p.rentencheck?.[at])
      chips.push({
        label: `Rentencheck ${at.toUpperCase()}: ${p.rentencheck[at].ampel ?? '–'}`,
        farbe: KLEIN_AMPEL[p.rentencheck[at].ampel] ?? FARBEN.g600
      });
  }
  if (p.guetertrennung)
    chips.push({
      label: `Gütertrennung: ${p.guetertrennung.tendenz || 'dokumentiert'}`,
      farbe: FARBEN.lila
    });
  if (p.foerderung)
    chips.push({ label: `Förderung: ${p.foerderung.anzahl} Programm(e)`, farbe: FARBEN.gruenD });
  if (p.grundbuch) {
    chips.push({
      label: `Grundbuch Abt. II: ${p.grundbuch.blockierer?.length ? `${p.grundbuch.blockierer.length} Blockierer` : 'geprüft'}`,
      farbe: p.grundbuch.blockierer?.length ? FARBEN.rot : FARBEN.gruenD
    });
  }
  const d = datenbasis ?? {};
  const fc = d.fallchat;

  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={`1px solid ${FARBEN.border}`}
      borderRadius="7px"
      p={1.5}
      mb={1.5}
    >
      <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700} mb={0.75}>
        Prüfungen der Akte & Datenbasis
      </Typography>
      <Stack direction="row" gap={0.5} flexWrap="wrap" mb={0.75}>
        {chips.length === 0 && (
          <Typography fontSize={12.5} color={FARBEN.g500}>
            Noch keine Prüfung (SCHUFA, § 34, Rentencheck, Gütertrennung, Förderung, Grundbuch)
            erfasst.
          </Typography>
        )}
        {chips.map((c, i) => (
          <Chip
            key={i}
            size="small"
            label={c.label}
            sx={{ fontSize: 12, height: 24, color: c.farbe }}
          />
        ))}
      </Stack>
      <Typography fontSize={12.5} color={FARBEN.g600}>
        Antragsreife {d.antragsreifeProzent ?? '–'} %
        {d.fehlendeFelder?.length ? ` · ${d.fehlendeFelder.length} Pflichtfeld(er) offen` : ''}
        {d.fehlendeDokumente?.length
          ? ` · ${d.fehlendeDokumente.length} Kern-Dokument(e) fehlen`
          : ''}
        {fc ? ` · Bibi-Grundcheck ${fc.grundAbgeschlossen ? 'abgeschlossen' : 'offen'}` : ''}
        {fc && fc.bankName
          ? ` · Bankcheck ${fc.bankName} ${fc.bankAbgeschlossen ? 'abgeschlossen' : 'offen'}`
          : ''}
      </Typography>
      {arena && (
        <Typography fontSize={12.5} color={FARBEN.g600}>
          Antragsarena ({arena.bankName || 'generisch'}): Bankvotum „{arena.bankvotum}"
          {arena.am ? ` vom ${String(arena.am).slice(0, 10)}` : ''}
        </Typography>
      )}
    </Box>
  );
}

export default function VotumErgebnis({
  votum,
  vorgang,
  anmerkungen = [],
  fallId,
  kompakt = false
}) {
  const [status, setStatus] = useState(null);
  const [pdfLaedt, setPdfLaedt] = useState(false);
  if (!votum) return null;

  const a = AMPEL[votum.ampel] ?? AMPEL.GELB;
  const kennzahlen = kennzahlenZeilen(votum, vorgang);
  const reg = votum.regulatorik ?? null;
  const v3 = votum.version === 3;
  const anm = votum.beraterAnmerkungen?.length ? votum.beraterAnmerkungen : anmerkungen;
  const max = kompakt ? 3 : undefined;

  const speichern = async () => {
    try {
      const r = await fetch('/api/pro/pruefungen/votum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aktion: 'speichern', fallId, votum, anmerkungen: anm })
      });
      const d = await r.json().catch(() => null);
      setStatus(
        r.ok && d?.version
          ? `✓ Gespeichert (v${d.version})`
          : d?.error || 'Speichern fehlgeschlagen'
      );
    } catch {
      setStatus('Speichern fehlgeschlagen');
    }
  };

  const bericht = () => {
    if (!fallId) {
      setStatus('Für den Prüfbericht fehlt die Fall-ID.');

      return;
    }
    window.open(
      `/api/pro/pruefungen/votum?fallId=${encodeURIComponent(fallId)}&format=bericht`,
      '_blank'
    );
  };

  // PDF im EasyFin-Stil (Martin 01.10.2026): Kopf-/Fußband, Firmenlogo,
  // Unterschrift des Vermittlers aus dem Profil — serverseitig aus genau dem
  // angezeigten Votum (auch ungespeichert), /api/pro/pruefungen/votum-pdf.
  const pdf = async () => {
    setPdfLaedt(true);
    setStatus(null);
    try {
      const erg = await pdfOeffnen('/api/pro/pruefungen/votum-pdf', {
        fallId,
        votum: {
          ...votum,
          beraterAnmerkungen: votum.beraterAnmerkungen?.length ? votum.beraterAnmerkungen : anm
        }
      });
      setStatus(
        erg.unterschrift === 'fehlt'
          ? 'PDF erzeugt — ohne Unterschrift (im Vermittlerprofil hinterlegen).'
          : 'PDF erzeugt.'
      );
    } catch (e) {
      setStatus(e?.message || 'PDF konnte nicht erstellt werden.');
    } finally {
      setPdfLaedt(false);
    }
  };

  return (
    <Box bgcolor={a.bg} border={`1px solid ${a.brd}`} borderRadius="8px" p={kompakt ? 1.25 : 1.75}>
      {/* Ampelkopf */}
      <Stack direction="row" alignItems="center" gap={1} mb={1} flexWrap="wrap">
        <Chip
          size="small"
          label={`${a.label} · ${votum.score ?? '–'}/100`}
          sx={{ bgcolor: a.col, color: 'var(--ef-karte)', fontWeight: 700 }}
        />
        {votum.erstelltAm && (
          <Typography fontSize={12} color={a.col}>
            {String(votum.erstelltAm).slice(0, 10)}
          </Typography>
        )}
        {v3 && votum.ki?.status === 'fehlgeschlagen' && (
          <Chip
            size="small"
            label="ohne KI-Erklärung"
            title={votum.ki.fehler}
            sx={{ fontSize: 12, height: 24, color: FARBEN.gelb }}
          />
        )}
        {v3 && votum.ki?.status === 'ok' && (
          <Chip
            size="small"
            label="KI-erklärt"
            sx={{ fontSize: 12, height: 24, color: FARBEN.g600 }}
          />
        )}
        <Box ml="auto" />
        <Button
          size="small"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:file-type-pdf" />}
          disabled={pdfLaedt}
          onClick={pdf}
        >
          {pdfLaedt ? 'PDF …' : 'PDF'}
        </Button>
        <Button
          size="small"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:printer" />}
          onClick={bericht}
        >
          Prüfbericht
        </Button>
        <Button
          size="small"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:device-floppy" />}
          onClick={speichern}
        >
          Version speichern
        </Button>
      </Stack>
      {v3 && (
        <Typography fontSize={12.5} fontWeight={600} color={a.col} mb={0.5}>
          {votum.angebot
            ? `Angebot: ${votum.angebot.label}`
            : 'Bankneutrales Votum (kein Angebot gewählt)'}
          {votum.angebot?.machbarkeit
            ? ` · Europace: ${votum.angebot.machbarkeit.replace(/_/g, ' ').toLowerCase()}`
            : ''}
          {votum.bank?.profilTitel && !votum.angebot
            ? ''
            : votum.bank?.profilTitel
              ? ` · ${votum.bank.profilTitel}`
              : ''}
        </Typography>
      )}
      {status && (
        <Typography fontSize={12.5} color={a.col} mb={1}>
          {status}
        </Typography>
      )}

      <Typography fontSize={14} color={a.col} mb={1.25}>
        {votum.zusammenfassung}
      </Typography>
      {v3 && votum.einreichungsempfehlung && (
        <Typography fontSize={13.5} fontWeight={600} color={a.col} mb={1.25}>
          Empfehlung: {votum.einreichungsempfehlung}
        </Typography>
      )}

      {/* Kennzahlenblock */}
      {kennzahlen.length > 0 && (
        <Grid container spacing={1} mb={1.5}>
          {(kompakt ? kennzahlen.slice(0, 4) : kennzahlen).map((k) => (
            <Grid item xs={6} sm={4} md={kompakt ? 6 : 2} key={k.label}>
              <Box
                bgcolor="var(--ef-karte)"
                border={`1px solid ${FARBEN.border}`}
                borderRadius="6px"
                p="6px 8px"
                textAlign="center"
              >
                <Typography fontSize={12} color={FARBEN.g400} fontWeight={600}>
                  {k.label}
                </Typography>
                <Typography fontSize={14} fontWeight={700} color={FARBEN.g700} fontFamily="inherit">
                  {k.wert}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Antragstellerzeilen mit Badges */}
      {vorgang && !kompakt && (
        <Stack gap={0.5} mb={1.5}>
          {[
            ['Antragsteller 1', vorgang.at1],
            ...(vorgang.at2?.vorhanden ? [['Antragsteller 2', vorgang.at2]] : [])
          ].map(([titel, at]) => {
            const badges = votumAtBadges(at);

            return (
              <Stack key={titel} direction="row" gap={0.75} alignItems="center" flexWrap="wrap">
                <Typography fontSize={12.5} fontWeight={600} color={FARBEN.g700}>
                  {titel}: {[at.vorname, at.nachname].filter(Boolean).join(' ') || '–'}
                  {at.beschaeft ? ` · ${at.beschaeft}` : ''}
                </Typography>
                {badges.map((b) => (
                  <Chip
                    key={b}
                    size="small"
                    label={b}
                    sx={{ fontSize: 12, height: 24, bgcolor: FARBEN.gelbBg, color: FARBEN.gelb }}
                  />
                ))}
              </Stack>
            );
          })}
        </Stack>
      )}

      {v3 && !kompakt && <BankBlock votum={votum} />}
      {v3 && kompakt && votum.bankMachbarkeit && (
        <Typography
          fontSize={12.5}
          color={KLEIN_AMPEL[votum.bankMachbarkeit.ampel] ?? FARBEN.g600}
          mb={1}
        >
          {votum.bank?.bankName}: Annahmescoring {votum.bankMachbarkeit.score}/100 (
          {votum.bankMachbarkeit.ampel})
          {votum.bankMachbarkeit.koKriterien?.length
            ? ` · K.O.: ${votum.bankMachbarkeit.koKriterien.join(', ')}`
            : ''}
        </Typography>
      )}
      {v3 && !kompakt && <RichtlinienBlock richtlinien={votum.richtlinien} />}

      {/* Regulatorik-Abgleich */}
      {reg && !kompakt && (
        <Box
          bgcolor="var(--ef-karte)"
          border={`1px solid ${FARBEN.border}`}
          borderRadius="7px"
          p={1.5}
          mb={1.5}
        >
          <Stack direction="row" alignItems="center" gap={1} mb={1} flexWrap="wrap">
            <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700}>
              Regulatorik-Abgleich
            </Typography>
            {reg.katalogstand && (
              <Typography fontSize={12} color={FARBEN.g500}>
                Katalogstand {reg.katalogstand}
              </Typography>
            )}
            <Box ml="auto" />
            {['erfuellt', 'verletzt', 'manuell', 'nicht_anwendbar'].map((k) => (
              <Chip
                key={k}
                size="small"
                label={`${k.replace('_', ' ')}: ${reg.zaehler?.[k] ?? 0}`}
                sx={{ fontSize: 12, height: 24, color: BEFUND_FARBE[k] }}
              />
            ))}
          </Stack>
          {(reg.befunde ?? [])
            .filter((b) => !v3 || b.status !== 'erfuellt')
            .map((b, i) => (
              <Box
                key={i}
                borderLeft={`3px solid ${BEFUND_FARBE[b.status] ?? FARBEN.g400}`}
                pl={1}
                mb={1}
              >
                <Typography
                  fontSize={13.5}
                  fontWeight={700}
                  color={BEFUND_FARBE[b.status] ?? FARBEN.g700}
                >
                  {b.titel}
                </Typography>
                {b.rechtsgrundlage && (
                  <Typography fontSize={12} color={FARBEN.g500}>
                    {b.rechtsgrundlage}
                  </Typography>
                )}
                {b.begruendung && (
                  <Typography fontSize={12.5} color={FARBEN.g600} lineHeight={1.55}>
                    {b.begruendung}
                  </Typography>
                )}
                {b.hinweisBank && (
                  <Typography fontSize={12.5} color={FARBEN.g700} fontStyle="italic">
                    Hinweis für Bank: {b.hinweisBank}
                  </Typography>
                )}
              </Box>
            ))}
          {v3 && (reg.befunde ?? []).every((b) => b.status === 'erfuellt') && (
            <Typography fontSize={12.5} color={FARBEN.gruenD}>
              Alle anwendbaren Regeln erfüllt.
            </Typography>
          )}
        </Box>
      )}

      <Liste
        titel="Stärken"
        farbe={FARBEN.gruenD}
        eintraege={votum.staerken}
        zeichen="✓"
        max={max}
      />
      <Liste
        titel="Risiken"
        farbe={FARBEN.rot}
        eintraege={votum.risiken ?? votum.schwaechen}
        zeichen="✗"
        max={max}
      />
      <Liste
        titel="Auflagen-Vorschläge"
        farbe={a.col}
        eintraege={votum.auflagen}
        zeichen="•"
        max={max}
      />

      {v3 && !kompakt && (
        <PruefungenBlock
          pruefungen={votum.pruefungen}
          datenbasis={votum.datenbasis}
          arena={votum.arena}
        />
      )}

      {anm.length > 0 && !kompakt && (
        <Box mb={1}>
          <Titel>Berater-Anmerkungen</Titel>
          {anm.map((an, i) => (
            <Typography key={i} fontSize={12.5} color={FARBEN.g600}>
              <b>{an.label}:</b> {an.text}
            </Typography>
          ))}
        </Box>
      )}

      {(votum.fehlendeAngaben ?? []).length > 0 && (
        <Typography fontSize={12.5} color={FARBEN.gelb} mb={1}>
          Fehlende Angaben:{' '}
          {(kompakt ? votum.fehlendeAngaben.slice(0, 3) : votum.fehlendeAngaben).join(' · ')}
          {kompakt && votum.fehlendeAngaben.length > 3
            ? ` · +${votum.fehlendeAngaben.length - 3}`
            : ''}
        </Typography>
      )}

      <Typography fontSize={12} color="text.secondary" display="block" mt={1}>
        {votum.hinweis || DISCLAIMER_VOTUM}
      </Typography>
    </Box>
  );
}

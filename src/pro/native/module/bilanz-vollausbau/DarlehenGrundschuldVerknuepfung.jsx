// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Verknüpfung Darlehen ↔ Grundschuld in beiden Richtungen
// (Original Z. 23271–23341 und 21436–21468) auf Basis der m:n-Tabelle
// proAnalyse.darlehenGrundschuld: an der Darlehenskarte die zugeordneten
// Grundschulden mit Rangkreis, Auto-Match-Vorschlägen und Unstimmigkeiten,
// an der Grundschuldkarte die Box „🔗 Sichert Darlehen" mit Nachverknüpfung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { HinweisBox, SektionKarte, StatusZeile } from './BilanzBausteine';
import { euroK } from './bilanzRechnenVoll';
import { rangInfo } from '../../proAnalyseRechnen';
import {
  autoMatchVorschlaege,
  findVerknuepfungsKonflikte,
  getGrundschuldenForDarlehen,
  linkDarlehenGrundschuld,
  unlinkDarlehenGrundschuld
} from './verknuepfungRechnen';
import { P } from './bilanzDatenquelle';

const PFAD = `${P}.darlehenGrundschuld`;

function RangKreis({ rang }) {
  const ri = rangInfo(rang);
  return (
    <Box
      width={26}
      height={26}
      borderRadius="50%"
      bgcolor={ri.bg}
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
    >
      <Typography fontSize={14} fontWeight={800} color={ri.farbe}>
        {parseInt(rang, 10) || '–'}
      </Typography>
    </Box>
  );
}

const gsLabel = (gs) =>
  `${gs?.glaeubigerName || 'Gläubiger offen'} · ${euroK(gs?.betrag)}${gs?.rang ? ` · ${gs.rang}. Rang` : ''}`;
const dLabel = (d) =>
  `${d?.geber || 'Darlehensgeber offen'} · ${euroK(d?.darlehensbetrag)}${d?.sollzins ? ` · ${d.sollzins} %` : ''}`;

/**
 * Zugeordnete Grundschulden eines Darlehens (Richtung 1). `kompakt` lässt den
 * Rahmen und die Darlehenszeile weg — so hängt derselbe Baustein in der
 * Darlehenskarte des Editors (Original-Block „🔗 Sichernde Grundschulden",
 * buildDarlehenGrundschuldVerknuepfung(d), Z. 23271–23341).
 */
function DarlehenRichtung({ d, grundschulden, paare, verknuepfe, loese, kompakt }) {
  const zugeordnet = getGrundschuldenForDarlehen(paare, grundschulden, d?.id);
  const frei = grundschulden.filter(
    (gs) => !zugeordnet.some((z) => String(z?.id) === String(gs?.id))
  );

  const inhalt = (
    <>
      {!kompakt && (
        <Typography fontSize={14} fontWeight={700} mb={0.5}>
          {dLabel(d)}
        </Typography>
      )}
      {zugeordnet.length === 0 ? (
        <Typography fontSize={13.5} color="text.secondary" mb={1}>
          {kompakt
            ? 'Keine Grundschuld zugeordnet — das Darlehen gilt als unbesichert.'
            : 'Noch keine Grundschuld zugeordnet.'}
        </Typography>
      ) : (
        zugeordnet.map((gs) => (
          <Stack key={gs?.id} direction="row" alignItems="center" gap={1} mb={0.5}>
            <RangKreis rang={gs?.rang} />
            <Typography fontSize={13.5}>{gsLabel(gs)}</Typography>
            <Tooltip title="Verknüpfung lösen">
              <IconButton size="small" sx={{ ml: 'auto' }} onClick={() => loese(d?.id, gs?.id)}>
                <Icon icon="tabler:unlink" width={15} />
              </IconButton>
            </Tooltip>
          </Stack>
        ))
      )}
      {frei.length > 0 && (
        <TextField
          select
          size="small"
          label="Grundschuld zuordnen"
          value=""
          sx={{ minWidth: 260, ...(kompakt ? { bgcolor: 'var(--ef-karte)' } : null) }}
          onChange={(ev) => ev.target.value && verknuepfe(d?.id, ev.target.value)}
        >
          <MenuItem value="">
            <em>—</em>
          </MenuItem>
          {frei.map((gs) => (
            <MenuItem key={gs?.id} value={gs?.id}>
              {gsLabel(gs)}
            </MenuItem>
          ))}
        </TextField>
      )}
    </>
  );

  if (kompakt) return inhalt;

  return (
    <Box border={1} borderColor="divider" borderRadius="8px" p={1.5} mb={1}>
      {inhalt}
    </Box>
  );
}

/**
 * @param {object}  props.roh          Ergebnis von leseBilanzDaten()
 * @param {string} [props.nurDarlehenId] Nur dieses eine Darlehen darstellen
 *                                       (Einbau in die Darlehenskarte).
 * @param {string} [props.nurImmoId]   Objektbezogene GEFILTERTE SICHT: nur die
 *   Darlehen und Grundschulden DIESER Immobilie. Auto-Match-Vorschläge
 *   entstehen dann nur innerhalb des Objekts; die Konfliktprüfung läuft
 *   weiterhin über ALLE Positionen (sonst wäre jede objektfremde Verknüpfung
 *   fälschlich „verwaist") und wird nur auf die Treffer dieses Objekts
 *   eingeschränkt. Die m:n-Tabelle proAnalyse.darlehenGrundschuld bleibt
 *   unverändert der Speicherweg.
 */
export default function DarlehenGrundschuldVerknuepfung({
  aendere,
  roh,
  nurDarlehenId,
  nurImmoId = null
}) {
  const { grundschulden: alleGrundschulden, darlehenGrundschuld: paare, immobilien } = roh;
  // Pro- UND Klassik-Darlehen (id `klassik-darl-<obj>-<i>`) — die m:n-Tabelle
  // führt beide. Mit nur roh.immoDarlehen (Pro) stand bei Fällen, deren
  // Darlehen ausschließlich in der Klassik liegen, an JEDER Grundschuld „noch
  // keinem Darlehen zugeordnet", obwohl verknüpft (Martin 30.09.2026, Fall
  // 102398: „die darlehen scheinen auch noch nicht verknüpft zu sein").
  const alleDarlehen = Array.isArray(roh?.vereint?.immoDarlehen)
    ? roh.vereint.immoDarlehen
    : roh.immoDarlehen;
  const objektModus = nurImmoId != null;
  const gleichId = (a, b) =>
    a !== undefined && a !== null && b !== undefined && b !== null && String(a) === String(b);
  const immoDarlehen = objektModus
    ? alleDarlehen.filter((d) => gleichId(d?.immoId, nurImmoId))
    : alleDarlehen;
  const grundschulden = objektModus
    ? alleGrundschulden.filter((g) => gleichId(g?.immoId, nurImmoId))
    : alleGrundschulden;

  const vorschlaege = autoMatchVorschlaege(immoDarlehen, grundschulden, paare);
  const konflikteAlle = findVerknuepfungsKonflikte(
    paare,
    alleDarlehen,
    alleGrundschulden,
    immobilien
  );
  const konflikte = objektModus
    ? konflikteAlle.filter(
        (k) =>
          immoDarlehen.some((d) => gleichId(d?.id, k.darlehenId)) ||
          grundschulden.some((g) => gleichId(g?.id, k.grundschuldId))
      )
    : konflikteAlle;

  const verknuepfe = (dId, gId) => aendere(PFAD, linkDarlehenGrundschuld(paare, dId, gId));
  const loese = (dId, gId) => aendere(PFAD, unlinkDarlehenGrundschuld(paare, dId, gId));

  // ── Karten-Modus: nur dieses Darlehen, ohne Überschrift und Gegenrichtung ──
  if (nurDarlehenId != null) {
    const d = alleDarlehen.find((x) => String(x?.id) === String(nurDarlehenId));
    if (!d) {
      return (
        <Typography fontSize={13.5} color="text.secondary">
          Dieses Darlehen hat noch keine ID — bitte einmal speichern, dann lässt es sich mit einer
          Grundschuld verknüpfen.
        </Typography>
      );
    }
    const eigene = vorschlaege.filter((v) => String(v.darlehenId) === String(nurDarlehenId));

    return (
      <>
        <DarlehenRichtung
          d={d}
          grundschulden={grundschulden}
          paare={paare}
          verknuepfe={verknuepfe}
          loese={loese}
          kompakt
        />
        {eigene.map((v, i) => {
          const gs = grundschulden.find((x) => String(x?.id) === String(v.grundschuldId));

          return (
            <Stack key={i} direction="row" alignItems="center" gap={1} mt={0.75} flexWrap="wrap">
              <Chip
                size="small"
                icon={<Icon icon="tabler:sparkles" width={14} />}
                label={`Vorschlag · Score ${v.score}`}
                color="warning"
              />
              <Typography fontSize={14}>{gsLabel(gs)}</Typography>
              <Typography fontSize={14} color="text.secondary">
                {v.gruende.join(' · ')}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                sx={{ textTransform: 'none', ml: 'auto' }}
                onClick={() => verknuepfe(v.darlehenId, v.grundschuldId)}
              >
                Verknüpfen
              </Button>
            </Stack>
          );
        })}
      </>
    );
  }

  if (immoDarlehen.length === 0 && grundschulden.length === 0) return null;

  const anzahlKonflikte = konflikte.filter((k) => k.schwere !== 'hinweis').length;
  const anzahlHinweise = konflikte.length - anzahlKonflikte;
  const allesOk = anzahlKonflikte === 0 && anzahlHinweise === 0 && vorschlaege.length === 0;

  // EasyFin-Sektion (Martin 02.10.2026): die Erklärtexte stehen im ℹ, im
  // Kopf nur der Prüfstatus — sichtbar bleiben Konflikte, Hinweise, Vorschläge.
  return (
    <SektionKarte
      mt={objektModus ? 2 : 3}
      icon="tabler:link"
      titel={`Verknüpfung Darlehen ↔ Grundschuld${objektModus ? ' (diese Immobilie)' : ''}`}
      info={
        'Eine Grundschuld kann mehrere Darlehen sichern und ein Darlehen durch mehrere ' +
        'Grundschulden gesichert sein. Hier wird die bestehende Zuordnung geprüft (Konflikte, ' +
        'Gesamtbesicherung, Blankoanteile), Auto-Match schlägt fehlende Verknüpfungen vor. ' +
        'Zuordnen und lösen: an der jeweiligen Grundschuldkarte oder in der Darlehenskarte ' +
        '(„Sichernde Grundschulden“).'
      }
      unterzeile="Prüfung der Zuordnung — zugeordnet wird an der Grundschuld- bzw. Darlehenskarte."
      aktionen={
        allesOk ? (
          <StatusZeile ton="ok">Keine Konflikte</StatusZeile>
        ) : anzahlKonflikte > 0 ? (
          <StatusZeile ton="kritisch">
            {anzahlKonflikte} Konflikt{anzahlKonflikte === 1 ? '' : 'e'}
          </StatusZeile>
        ) : (
          <StatusZeile ton="warn">
            {anzahlHinweise + vorschlaege.length} Hinweis
            {anzahlHinweise + vorschlaege.length === 1 ? '' : 'e'}
          </StatusZeile>
        )
      }
    >
      {allesOk ? null : (
        <Box mb={-1.5}>
          {/* Seit 01.10.2026 zwei Schweregrade (verknuepfungRechnen): echte
          Konflikte (verwaist, Bankname) rot — Hinweise zur Besicherung
          (Fremdobjekt-Sicherheit, Blankoanteil) neutral, je Darlehen einmal. */}
          {konflikte.filter((k) => k.schwere !== 'hinweis').length > 0 && (
            <HinweisBox
              farbe="kritisch"
              titel={`${konflikte.filter((k) => k.schwere !== 'hinweis').length} Konflikt(e) in bestehenden Verknüpfungen`}
            >
              {konflikte
                .filter((k) => k.schwere !== 'hinweis')
                .map((k, i) => (
                  <Box key={i} mb={0.5}>
                    • {k.text}
                  </Box>
                ))}
            </HinweisBox>
          )}
          {konflikte.filter((k) => k.schwere === 'hinweis').length > 0 && (
            <HinweisBox
              farbe="info"
              titel={`Hinweise zur Besicherung (${konflikte.filter((k) => k.schwere === 'hinweis').length})`}
            >
              <Box mb={0.75}>
                Gesamtbesicherung ist kein Fehler: Eine Grundschuld mit weiter Zweckerklärung
                sichert alle Forderungen der Bank, auch Darlehen anderer Objekte. Relevant wird das
                bei Verkauf oder Umschuldung eines Objekts (Pfandfreigabe).
              </Box>
              {konflikte
                .filter((k) => k.schwere === 'hinweis')
                .map((k, i) => (
                  <Box key={i} mb={0.5}>
                    • {k.text}
                  </Box>
                ))}
            </HinweisBox>
          )}

          {vorschlaege.length > 0 && (
            <HinweisBox
              farbe="warn"
              titel={`${vorschlaege.length} Auto-Match-Vorschlag/-Vorschläge`}
            >
              {vorschlaege.map((v, i) => {
                const d = immoDarlehen.find((x) => String(x?.id) === String(v.darlehenId));
                const gs = grundschulden.find((x) => String(x?.id) === String(v.grundschuldId));
                return (
                  <Stack
                    key={i}
                    direction="row"
                    alignItems="center"
                    gap={1}
                    mb={0.75}
                    flexWrap="wrap"
                  >
                    <Chip size="small" label={`Score ${v.score}`} color="warning" />
                    <Typography fontSize={13.5}>
                      {dLabel(d)} ↔ {gsLabel(gs)}
                    </Typography>
                    <Typography fontSize={14} color="text.secondary">
                      {v.gruende.join(' · ')}
                    </Typography>
                    <Button
                      size="small"
                      variant="outlined"
                      sx={{ textTransform: 'none', ml: 'auto' }}
                      onClick={() => verknuepfe(v.darlehenId, v.grundschuldId)}
                    >
                      Verknüpfen
                    </Button>
                  </Stack>
                );
              })}
            </HinweisBox>
          )}

          {/* Die Listen „je Darlehen" und „je Grundschuld" sind seit 01.10.2026 WEG
          (Martin: „muss ich die grundschulden noch den darlehen zuordnen? das
          war doch schon vorher geschehen?"). Dieselbe Zuordnung steht mit
          Darlehenstabelle und Hover an jeder Grundschuldkarte und in der
          Darlehenskarte — hier bleiben nur Konflikte, Hinweise und Vorschläge;
          der frühere Erklärtext steht seit 02.10.2026 im ℹ des Kopfes. */}
        </Box>
      )}
    </SektionKarte>
  );
}

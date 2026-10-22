// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Grundschuldkarte — eine Grundschuld mit den Darlehen,
// die sie sichert.
//
// Martin 30.09.2026 (Fall 102398): „diese Darstellung muss nochmal überarbeitet
// werden grafisch in der easyfin designlogik und größer" + „die darlehen
// scheinen auch noch nicht verknüpft zu sein". Vorher: Chip-Wolke mit 11 px,
// nicht erkennbar, welches Darlehen die Grundschuld im Klassik-/EP2-Feld trägt.
//
// Bauform wie KlappAbschnitt (easymod/AkteBausteine.jsx): EasyFin-Primärblau
// (#0177b3), weiße Kopfschrift, Paper-Rumpf; Schrift 14–15 px. Die Darlehen
// stehen als Tabelle, getrennt nach „diese Immobilie" / „andere Immobilien",
// mit dem Klassik-Status aus grundschuldZuordnung.js:
//   • „Grundschuld eingetragen" — dieses Darlehen trägt sie im EP2-Feld
//   • „mitgesichert"            — Feld 0 €, gesichert über die gemeinsame GS
//   • Abweichung                — Feld weicht vom Sollwert ab (Doppelerfassung)
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { HinweisBox } from './BilanzBausteine';
import { FARBE, SZE_STIL, SZE_WEIT_WARNUNG, rangErklaerung } from './bilanzKonstanten';
import { euroK } from './bilanzRechnenVoll';
import { rangaendKurz } from './felderBilanzVoll';
import {
  getDarlehenForGrundschuld,
  getGrundschuldenForDarlehen,
  linkDarlehenGrundschuld,
  unlinkDarlehenGrundschuld,
  verknuepfungVon
} from './verknuepfungRechnen';

const zelle = { fontSize: 14, py: 1 };
const kopfZelle = { fontSize: 14, fontWeight: 700, color: 'text.secondary', py: 0.75 };

/** Klassik-Status eines Darlehens bezogen auf DIESE Grundschuld. */
function KlassikStatus({ status }) {
  if (!status) return <Typography fontSize={14} color="text.disabled">—</Typography>;
  const abweichend = Math.abs((status.ist || 0) - (status.soll || 0)) > 500;

  return (
    <Stack gap={0.25}>
      {status.traeger ? (
        <Chip
          size="small"
          icon={<Icon icon="tabler:building-bank" width={15} />}
          label="Grundschuldfeld bei diesem Darlehen"
          sx={{ fontSize: 14, fontWeight: 600, bgcolor: '#e0f2fe', color: FARBE.primaerDunkel, width: 'fit-content' }}
        />
      ) : (
        <Chip
          size="small"
          icon={<Icon icon="tabler:link" width={15} />}
          label="mitgesichert (Feld 0 €)"
          variant="outlined"
          sx={{ fontSize: 14, width: 'fit-content' }}
        />
      )}
      {abweichend ? (
        <Typography fontSize={14} color="warning.dark" fontWeight={600}>
          Feld {euroK(status.ist)} → richtig {euroK(status.soll)}
        </Typography>
      ) : null}
    </Stack>
  );
}

/**
 * @param {object}   props.gs            Grundschuld (proAnalyse.grundschulden[i])
 * @param {Array}    props.paare         proAnalyse.darlehenGrundschuld
 * @param {Array}    props.alleDarlehen  Pro + Klassik (roh.vereint.immoDarlehen)
 * @param {Array}    props.immoOpt       [{ wert, label }] — Objektnamen
 * @param {Function} props.aendere
 * @param {string}   props.paarePfad     Speicherpfad der m:n-Tabelle
 * @param {(darlehenId:string)=>object|null} props.klassikStatus
 * @param {Function} props.darlehenLabel
 * @param {React.ReactNode} [props.aktion]     rechte Kopf-Aktion
 * @param {React.ReactNode} [props.children]   Zusatz unter der Tabelle
 */
export default function GrundschuldKarte({
  gs,
  paare,
  alleDarlehen,
  immoOpt,
  aendere,
  paarePfad,
  klassikStatus,
  darlehenLabel,
  aktion,
  children,
  alleGrundschulden = []
}) {
  const erkl = rangErklaerung(gs?.rang);
  const sze = SZE_STIL[gs?.szTyp === 'weit' ? 'weit' : 'eng'];
  const objektName = (immoId) =>
    (Array.isArray(immoOpt) ? immoOpt : []).find((o) => String(o.wert) === String(immoId))?.label ||
    'ohne Objekt';

  const gesichert = getDarlehenForGrundschuld(paare, alleDarlehen, gs?.id);
  const eigene = gesichert.filter((d) => String(d?.immoId ?? '') === String(gs?.immoId ?? ''));
  const fremde = gesichert.filter((d) => String(d?.immoId ?? '') !== String(gs?.immoId ?? ''));
  const frei = alleDarlehen.filter(
    (d) => d?.id && !gesichert.some((g) => String(g.id) === String(d.id))
  );
  const freiSortiert = [
    ...frei.filter((d) => d?.immoId === gs?.immoId),
    ...frei.filter((d) => d?.immoId !== gs?.immoId)
  ];
  const summeDarlehen = gesichert.reduce((s, d) => s + (Number(d?.darlehensbetrag) || 0), 0);
  const loese = (d) => aendere(paarePfad, unlinkDarlehenGrundschuld(paare, d.id, gs?.id));

  /**
   * Hover je Darlehen (Martin 01.10.2026: „beim Hovern über die jeweiligen
   * Darlehen muss erläutert werden wie das jeweilige darlehen mit der
   * Grundschuld Verknüpft ist"): Verknüpfungsquelle/-beleg, Zweckerklärung,
   * Klassik-Feld-Status, alle Grundschulden dieses Darlehens und Blankoanteil.
   */
  const erlaeuterung = (d) => {
    const paar = verknuepfungVon(paare, d.id, gs?.id);
    const status = klassikStatus?.(d.id);
    const alleGs = getGrundschuldenForDarlehen(paare, alleGrundschulden, d.id);
    const summeGs = alleGs.reduce((s, g) => s + (Number(g?.betrag) || 0), 0);
    const betrag = Number(d?.darlehensbetrag) || 0;
    const fremd = String(d?.immoId ?? '') !== String(gs?.immoId ?? '');
    const zeile = (k, v) => (
      <Box key={k} display="flex" gap={1} mb={0.4}>
        <Typography fontSize={13} color="grey.300" minWidth={118}>{k}</Typography>
        <Typography fontSize={13} color="#fff" fontWeight={600}>{v}</Typography>
      </Box>
    );
    return (
      <Box p={0.5} maxWidth={460}>
        <Typography fontSize={14} fontWeight={700} color="#fff" mb={0.75}>
          {d?.geber || 'Darlehen'} · {euroK(betrag)} ↔ {gs?.typ === 'brief' ? 'Brief' : 'Buch'}grundschuld {euroK(gs?.betrag)}
          {gs?.rang ? ` · ${gs.rang}. Rang` : ''}
        </Typography>
        {zeile('Verknüpft über', paar?.quelle || 'nicht vermerkt (Import oder manuell)')}
        {zeile('Beleg', paar?.belegt === true ? 'dokumentarisch belegt' : paar?.belegt === false ? 'NICHT belegt — Zweckerklärung/Sicherheitenliste anfordern' : 'offen')}
        {paar?.seit ? zeile('Seit', paar.seit) : null}
        {zeile('Zweckerklärung', gs?.szTyp === 'weit' ? 'weit — sichert alle Forderungen der Bank, auch dieses Darlehen' : 'eng — nur die in der Zweckerklärung genannten Darlehen')}
        {zeile('Objekt', fremd ? `Fremdobjekt-Sicherheit: Darlehen auf "${objektName(d?.immoId)}", Grundschuld auf "${objektName(gs?.immoId)}"` : 'Grundschuld liegt auf dem Objekt des Darlehens')}
        {status
          ? zeile('EP2-Feld Grundschuld', status.traeger
              ? `dieses Darlehen trägt die ${euroK(gs?.betrag)} im Feld „Grundschuld" (jede Grundschuld steht genau einmal)`
              : `0 € — die ${euroK(gs?.betrag)} steht im Feld eines anderen Darlehens; dieses Darlehen ist trotzdem gesichert`)
          : zeile('EP2-Feld Grundschuld', 'Pro-Darlehen ohne Klassik-Feld')}
        {status && Math.abs((status.ist || 0) - (status.soll || 0)) > 500
          ? zeile('Abweichung', `Feld ${euroK(status.ist)}, richtig ${euroK(status.soll)} — „Grundschulden einmal führen" in der Klassik-Maske`)
          : null}
        {alleGs.length
          ? zeile('Alle Grundschulden', `${alleGs.length} × ${alleGs.map((g) => euroK(g?.betrag)).join(' + ')} = ${euroK(summeGs)}${betrag > 0 ? (summeGs >= betrag * 0.9 ? ' — Darlehen voll gedeckt' : ` — Blankoanteil ${euroK(betrag - summeGs)}`) : ''}`)
          : null}
      </Box>
    );
  };

  const zeilen = (liste, mitObjekt) =>
    liste.map((d) => (
      <Tooltip
        key={d.id}
        title={erlaeuterung(d)}
        placement="top-start"
        enterDelay={250}
        arrow
        componentsProps={{ tooltip: { sx: { maxWidth: 540, p: 1.25 } } }}>
      <TableRow hover sx={{ cursor: 'help' }}>
        <TableCell sx={zelle}>
          <Typography fontSize={14} fontWeight={600}>
            {d?.geber || 'Darlehensgeber offen'}
          </Typography>
          {d?.kontonummer || d?.vertragsnr ? (
            <Typography fontSize={14} color="text.secondary">
              {d.kontonummer || d.vertragsnr}
            </Typography>
          ) : null}
        </TableCell>
        {mitObjekt ? <TableCell sx={zelle}>{objektName(d?.immoId)}</TableCell> : null}
        <TableCell sx={{ ...zelle, textAlign: 'right', whiteSpace: 'nowrap' }}>
          {euroK(d?.darlehensbetrag)}
        </TableCell>
        <TableCell sx={zelle}>
          <KlassikStatus status={klassikStatus?.(d.id)} />
        </TableCell>
        <TableCell sx={{ ...zelle, width: 44 }}>
          <Tooltip title="Verknüpfung lösen">
            <IconButton size="small" onClick={() => loese(d)}>
              <Icon icon="tabler:unlink" width={18} />
            </IconButton>
          </Tooltip>
        </TableCell>
      </TableRow>
      </Tooltip>
    ));

  const tabelle = (titel, liste, mitObjekt) =>
    liste.length ? (
      <Box mb={1.5}>
        <Typography fontSize={13.5} fontWeight={700} color={FARBE.primaerDunkel} mb={0.5}>
          {titel} ({liste.length})
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={kopfZelle}>Darlehen</TableCell>
              {mitObjekt ? <TableCell sx={kopfZelle}>Immobilie</TableCell> : null}
              <TableCell sx={{ ...kopfZelle, textAlign: 'right' }}>Darlehensbetrag</TableCell>
              <TableCell sx={kopfZelle}>Grundschuldfeld</TableCell>
              <TableCell sx={kopfZelle} />
            </TableRow>
          </TableHead>
          <TableBody>{zeilen(liste, mitObjekt)}</TableBody>
        </Table>
      </Box>
    ) : null;

  return (
    <Box mb={2}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        flexWrap="wrap"
        color="#fff"
        px={1.75}
        py={1.25}
        borderRadius="4px 4px 0 0"
        sx={{ backgroundColor: FARBE.primaer }}
      >
        <Icon icon={gs?.typ === 'brief' ? 'tabler:file-certificate' : 'tabler:book-2'} width={20} />
        <Typography color="inherit" fontWeight={700} fontSize={15}>
          {gs?.typ === 'brief' ? 'Briefgrundschuld' : 'Buchgrundschuld'} ·{' '}
          {gs?.glaeubigerName || 'Gläubiger offen'}
        </Typography>
        <Typography color="inherit" fontWeight={800} fontSize={17}>
          {euroK(gs?.betrag)}
        </Typography>
        {gs?.rang ? (
          <Chip
            size="small"
            label={`${gs.rang}. Rang`}
            sx={{ bgcolor: 'rgba(255,255,255,.22)', color: '#fff', fontSize: 14, fontWeight: 700 }}
          />
        ) : null}
        <Chip
          size="small"
          label={sze.label}
          sx={{ bgcolor: sze.bg, color: sze.text, fontSize: 14, fontWeight: 700 }}
        />
        {gs?.rangaend ? (
          <Chip
            size="small"
            label={rangaendKurz(gs.rangaend)}
            sx={{ bgcolor: 'var(--ef-ton-orange)', color: 'var(--ef-ton-text-orange)', fontSize: 14 }}
          />
        ) : null}
        <Box ml="auto" />
        {aktion}
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, borderTop: 'none', borderRadius: '0 0 4px 4px' }}>
        <Typography fontSize={13.5} color="text.secondary" mb={1.25}>
          {objektName(gs?.immoId)}
        </Typography>

        {erkl ? (
          <Box
            p="10px 14px"
            borderRadius="8px"
            bgcolor={erkl.bg}
            border={`1px solid ${erkl.border}`}
            mb={1.5}
          >
            <Typography fontSize={14} color={erkl.color}>
              {erkl.text}
            </Typography>
          </Box>
        ) : null}

        <Stack direction="row" alignItems="baseline" gap={1} mb={1}>
          <Typography fontSize={15} fontWeight={700}>
            {gesichert.length
              ? `Sichert ${gesichert.length} ${gesichert.length === 1 ? 'Darlehen' : 'Darlehen'}`
              : 'Sichert noch kein Darlehen'}
          </Typography>
          {gesichert.length ? (
            <Typography fontSize={14} color="text.secondary">
              · zusammen {euroK(summeDarlehen)} Darlehensbetrag
            </Typography>
          ) : null}
        </Stack>

        {tabelle('Darlehen dieser Immobilie', eigene, false)}
        {tabelle('Darlehen anderer Immobilien', fremde, true)}

        {freiSortiert.length ? (
          <TextField
            select
            size="small"
            value=""
            label="Weiteres Darlehen verknüpfen"
            onChange={(e) =>
              e.target.value && aendere(paarePfad, linkDarlehenGrundschuld(paare, e.target.value, gs?.id))
            }
            sx={{ minWidth: 340, mb: 1.5 }}
            InputLabelProps={{ shrink: true }}
            SelectProps={{ sx: { fontSize: 14 } }}
          >
            {freiSortiert.map((d) => (
              <MenuItem key={d.id} value={d.id} sx={{ fontSize: 14 }}>
                {darlehenLabel(d)}
                {d?.immoId !== gs?.immoId ? ` — ${objektName(d?.immoId)}` : ''}
              </MenuItem>
            ))}
          </TextField>
        ) : null}

        {gs?.szTyp === 'weit' ? <HinweisBox farbe="warn">{SZE_WEIT_WARNUNG}</HinweisBox> : null}
        {children}
      </Paper>
    </Box>
  );
}

/** Kopf-Aktion der Karte (weiß auf Primärblau). */
export function KartenAktion({ onClick, children }) {
  return (
    <Button
      size="small"
      variant="outlined"
      onClick={onClick}
      sx={{
        textTransform: 'none',
        fontSize: 14,
        color: '#fff',
        borderColor: 'rgba(255,255,255,.6)',
        '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.12)' }
      }}
    >
      {children}
    </Button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Dokumente + KI-Auswirkungsanalyse JE ABT.-II-RECHT.
//
// MARTINS AUFTRAG (verbatim): „hier in der Rechteanalyse muss auch ein
// uploadfeld des jeweiligen Grundbuches sein, oder des erweiterten notwendigen
// dokumentes welches ja automatisch vorgeschlagen wird, nachdem das grundbuch
// gelesen wurde. hier muss eine direkte AI analyse des Grundbuches stehen mit
// hinweisen der AUswirkkung. API Claude Key"
//
// AUFBAU je Recht:
//   · Ein Upload-Slot je benötigtem Dokument — die Liste kommt aus
//     benoetigteDokumente(typKey) (abt2Katalog → ABT2_UNTERLAGEN, EINE Quelle,
//     dieselbe wie Bestelldialog und Beratungspanel). Damit erscheinen die
//     Slots automatisch, sobald die Grundbuch-Analyse ein Recht erkannt und der
//     Vermittler es übernommen hat.
//   · Zusätzlich ein freier Slot „Weiteres Dokument" (z. B. der Grundbuchauszug
//     selbst oder eine Nachforderung der Bank).
//   · Nach dem Upload: POST /api/pro/bilanz-vollausbau/recht-dokument-analyse
//     (Claude über kiAufruf, Stufe „schnell") → Zusammenfassung, Auswirkung auf
//     die Finanzierung, Wertrelevanz, Risiken, Empfehlung, Konfidenz.
//
// DATENHALTUNG (additiv, je Recht):
//   proAnalyse.objektZusatz[i].abt2.rechte[j].dokumente = [{
//     slot, name, groesseKb, mediaType, analysiertAm, dokumentArt, istPassend,
//     zusammenfassung, auswirkungFinanzierung, wertrelevanz, risiken[],
//     empfehlung, konfidenz, ablage, s3Key, hinweisPflicht }]
//   Abweichung zur Vorgabe „…rechte[j].dokument = {…}": es sind mehrere
//   Dokumente je Recht (Bewilligung + Urkunde + Lageplan), deshalb eine Liste.
//
// DATEIABLAGE: Die Route legt die Datei nur ab, wenn die BIBI_S3_*-Envs gesetzt
// sind; sonst wird sie ausschließlich analysiert und NICHT gespeichert. Das
// meldet die Route in `ablage` und wird hier ehrlich angezeigt — es wird kein
// Dokumentenarchiv vorgetäuscht.
//
// OPTIK: EasyFin-Suite — heller Kopf, tabler-Icons, contained/outlined Buttons.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { benoetigteDokumente } from './abt2Katalog';
import { FARBE } from './bilanzKonstanten';

const MAX_MB = 4;
const FREI_SLOT = 'Weiteres Dokument';

const SCHWERE_STIL = {
  kritisch: { farbe: 'var(--ef-ton-text-rot)', bg: '#fef2f2', rahmen: '#fca5a5', icon: 'tabler:alert-octagon' },
  warnung: { farbe: 'var(--ef-ton-text-gelb)', bg: '#fffbeb', rahmen: '#fde68a', icon: 'tabler:alert-triangle' },
  info: { farbe: 'var(--ef-ton-text-blau)', bg: '#eff6ff', rahmen: '#bfdbfe', icon: 'tabler:info-circle' }
};

const KONFIDENZ_FARBE = { hoch: 'success', mittel: 'warning', niedrig: 'error' };

/** Schärfstes Risiko einer Analyse → Suite-Farbe für die Slot-Kopfzeile. */
export function analyseAmpel(dok) {
  const risiken = Array.isArray(dok?.risiken) ? dok.risiken : [];
  if (risiken.some((r) => r?.schwere === 'kritisch')) return 'error';
  if (risiken.some((r) => r?.schwere === 'warnung')) return 'warning';
  if (dok?.istPassend === false) return 'warning';
  return 'success';
}

/** Ein Upload-Slot mit Analyseergebnis. */
function Slot({ bezeichnung, dok, laeuft, fehler, onDatei, onEntfernen }) {
  const feld = React.useRef(null);
  const [offen, setOffen] = React.useState(false);
  const ampel = dok ? analyseAmpel(dok) : 'default';

  return (
    <Box border={1} borderColor="divider" borderRadius="6px" bgcolor="var(--ef-karte)" mb={0.75}>
      <Stack direction="row" alignItems="center" gap={1} px={1.25} py={0.9} flexWrap="wrap">
        <Icon
          icon={dok ? 'tabler:file-check' : 'tabler:file-dots'}
          width={16}
          color={dok ? FARBE.gruen : FARBE.grau}
        />
        <Typography fontSize={13.5} fontWeight={600} sx={{ minWidth: 0 }}>
          {bezeichnung}
        </Typography>
        {dok ? (
          <Chip
            size="small"
            variant="outlined"
            color={ampel}
            label={dok.name}
            sx={{ height: 24, fontSize: 13.5, maxWidth: 220 }}
          />
        ) : (
          <Chip size="small" variant="outlined" label="offen" sx={{ height: 24, fontSize: 13.5 }} />
        )}
        <Box ml="auto" />
        {dok ? (
          <>
            <Button
              size="small"
              variant="text"
              onClick={() => setOffen((o) => !o)}
              startIcon={
                <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={14} />
              }
              sx={{ textTransform: 'none', fontSize: 14 }}>
              Auswirkung
            </Button>
            <Tooltip title="Analyse entfernen">
              <IconButton size="small" onClick={onEntfernen}>
                <Icon icon="tabler:trash" width={15} />
              </IconButton>
            </Tooltip>
          </>
        ) : null}
        <input
          ref={feld}
          type="file"
          accept=".pdf,image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            onDatei(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <Button
          size="small"
          variant={dok ? 'outlined' : 'contained'}
          disabled={laeuft}
          onClick={() => feld.current?.click()}
          startIcon={
            laeuft ? (
              <CircularProgress size={12} color="inherit" />
            ) : (
              <Icon icon="tabler:upload" width={14} />
            )
          }
          sx={{
            textTransform: 'none',
            fontSize: 14,
            ...(dok ? null : { bgcolor: FARBE.primaer })
          }}>
          {laeuft ? 'KI prüft …' : dok ? 'Ersetzen' : 'Hochladen & prüfen'}
        </Button>
      </Stack>

      {fehler ? (
        <Box px={1.25} pb={1}>
          <Typography fontSize={14} color="var(--ef-ton-text-rot)">
            {fehler}
          </Typography>
        </Box>
      ) : null}

      {dok ? (
        <Collapse in={offen} unmountOnExit>
          <Box px={1.25} pb={1.25} pt={0.25} borderTop={1} borderColor="divider">
            <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap" mt={1} mb={0.75}>
              {dok.dokumentArt ? (
                <Chip
                  size="small"
                  variant="outlined"
                  label={dok.dokumentArt}
                  sx={{ height: 24, fontSize: 13.5 }}
                />
              ) : null}
              <Chip
                size="small"
                variant="outlined"
                color={KONFIDENZ_FARBE[dok.konfidenz] ?? 'default'}
                label={`Konfidenz ${dok.konfidenz ?? '–'}`}
                sx={{ height: 24, fontSize: 13.5 }}
              />
              {dok.istPassend === false ? (
                <Chip
                  size="small"
                  color="warning"
                  label="Dokument passt nicht zum Recht"
                  sx={{ height: 24, fontSize: 13.5 }}
                />
              ) : null}
              {dok.analysiertAm ? (
                <Typography fontSize={13.5} color="text.secondary">
                  geprüft {String(dok.analysiertAm).slice(0, 10)}
                </Typography>
              ) : null}
            </Stack>

            {dok.zusammenfassung ? (
              <Typography fontSize={14} color="text.secondary" mb={0.75}>
                {dok.zusammenfassung}
              </Typography>
            ) : null}

            {dok.auswirkungFinanzierung ? (
              <Box
                p="8px 10px"
                mb={0.75}
                borderRadius="6px"
                bgcolor="var(--ef-ton-blau)"
                border="1px solid #bfdbfe">
                <Typography
                  fontSize={13.5}
                  fontWeight={700}

                  letterSpacing=".05em"
                  color={FARBE.primaerDunkel}>
                  Auswirkung auf die Finanzierung
                </Typography>
                <Typography fontSize={14}>{dok.auswirkungFinanzierung}</Typography>
              </Box>
            ) : null}

            {dok.wertrelevanz ? (
              <Typography fontSize={14} mb={0.75}>
                <Box component="span" fontWeight={700}>
                  Wertrelevanz:{' '}
                </Box>
                {dok.wertrelevanz}
              </Typography>
            ) : null}

            {(Array.isArray(dok.risiken) ? dok.risiken : []).map((r, k) => {
              const stil = SCHWERE_STIL[r?.schwere] ?? SCHWERE_STIL.info;
              return (
                <Stack
                  key={k}
                  direction="row"
                  gap={0.75}
                  p="7px 10px"
                  mb={0.5}
                  borderRadius="6px"
                  bgcolor={stil.bg}
                  border={`1px solid ${stil.rahmen}`}>
                  <Icon icon={stil.icon} width={15} color={stil.farbe} />
                  <Box>
                    <Typography fontSize={14} fontWeight={700} color={stil.farbe}>
                      {r?.titel}
                    </Typography>
                    <Typography fontSize={14} color={stil.farbe}>
                      {r?.text}
                    </Typography>
                  </Box>
                </Stack>
              );
            })}

            {dok.empfehlung ? (
              <Typography fontSize={14} fontWeight={600} color={FARBE.primaerDunkel} mt={0.5}>
                → {dok.empfehlung}
              </Typography>
            ) : null}

            {dok.ablage && dok.ablage !== 's3' ? (
              <Typography fontSize={13.5} color={FARBE.orange} mt={0.75}>
                Datei nicht archiviert — nur zur Analyse gelesen
                {dok.ablageHinweis ? ` (${dok.ablageHinweis})` : ''}.
              </Typography>
            ) : null}
            {dok.hinweisPflicht ? (
              <Typography fontSize={13.5} color="text.secondary" mt={0.75}>
                {dok.hinweisPflicht}
              </Typography>
            ) : null}
          </Box>
        </Collapse>
      ) : null}
    </Box>
  );
}

/**
 * @param {object} props.recht        Recht aus proAnalyse.objektZusatz[i].abt2.rechte[j]
 * @param {string} props.basis        Pfad dieses Rechts (…rechte.<j>)
 * @param {function} props.aendere    Schreibweg der Akte
 * @param {string} [props.objektAdresse]
 */
export default function RechtDokumentAnalyse({ recht, basis, aendere, objektAdresse }) {
  const [laeuftFuer, setLaeuftFuer] = React.useState(null);
  const [fehlerFuer, setFehlerFuer] = React.useState({});
  const [offen, setOffen] = React.useState(false);

  const vorgeschlagen = React.useMemo(() => benoetigteDokumente(recht?.typ), [recht?.typ]);
  const dokumente = Array.isArray(recht?.dokumente) ? recht.dokumente : [];
  // Slots: alle vorgeschlagenen Dokumente + bereits hochgeladene Fremd-Slots
  // + ein freier Slot für Nachforderungen.
  const slots = React.useMemo(() => {
    const liste = [...vorgeschlagen];
    dokumente.forEach((d) => {
      if (d?.slot && !liste.includes(d.slot)) liste.push(d.slot);
    });
    if (!liste.includes(FREI_SLOT)) liste.push(FREI_SLOT);
    return liste;
  }, [vorgeschlagen, dokumente]);

  const erledigt = slots.filter((s) => dokumente.some((d) => d?.slot === s)).length;
  const kritisch = dokumente.filter((d) => analyseAmpel(d) === 'error').length;

  const speichere = (slot, eintrag) => {
    const rest = dokumente.filter((d) => d?.slot !== slot);
    aendere(`${basis}.dokumente`, eintrag ? [...rest, eintrag] : rest);
  };

  const analysiere = async (slot, file) => {
    if (!file) return;
    setFehlerFuer((s) => ({ ...s, [slot]: '' }));
    if (file.size > MAX_MB * 1024 * 1024) {
      setFehlerFuer((s) => ({ ...s, [slot]: `Datei zu groß (maximal ${MAX_MB} MB).` }));
      return;
    }
    setLaeuftFuer(slot);
    try {
      const base64 = await new Promise((auf, ab) => {
        const leser = new FileReader();
        leser.onload = () => auf(String(leser.result).split(',')[1]);
        leser.onerror = () => ab(new Error('Datei konnte nicht gelesen werden.'));
        leser.readAsDataURL(file);
      });
      const antwort = await fetch('/api/pro/bilanz-vollausbau/recht-dokument-analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64,
          mediaType: file.type || 'application/pdf',
          dateiname: file.name,
          typKey: recht?.typ,
          dokumentBezeichnung: slot === FREI_SLOT ? '' : slot,
          rechtNotiz: recht?.notiz ?? '',
          objektAdresse: objektAdresse ?? ''
        })
      });
      const erg = await antwort.json();
      if (!antwort.ok) throw new Error(erg?.error || 'Analyse fehlgeschlagen');
      const a = erg.ergebnis ?? {};
      speichere(slot, {
        slot,
        name: file.name,
        groesseKb: Math.round(file.size / 1024),
        mediaType: file.type || 'application/pdf',
        analysiertAm: erg.stand ?? new Date().toISOString(),
        dokumentArt: a.dokumentArt ?? '',
        istPassend: a.istPassend !== false,
        zusammenfassung: a.zusammenfassung ?? '',
        auswirkungFinanzierung: a.auswirkungFinanzierung ?? '',
        wertrelevanz: a.wertrelevanz ?? '',
        risiken: Array.isArray(a.risiken) ? a.risiken : [],
        empfehlung: a.empfehlung ?? '',
        konfidenz: a.konfidenz ?? '',
        ablage: erg.ablage?.art ?? 'keine',
        ablageHinweis: erg.ablage?.hinweis ?? '',
        s3Key: erg.ablage?.s3Key ?? null,
        hinweisPflicht: erg.hinweisPflicht ?? ''
      });
      setOffen(true);
    } catch (err) {
      setFehlerFuer((s) => ({
        ...s,
        [slot]: `Analyse fehlgeschlagen: ${err?.message || err}`
      }));
    } finally {
      setLaeuftFuer(null);
    }
  };

  return (
    <Box mt={1}>
      <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
        <Button
          size="small"
          variant="text"
          onClick={() => setOffen((o) => !o)}
          startIcon={<Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={14} />}
          sx={{
            textTransform: 'none',
            fontSize: 14,
            color: FARBE.primaerDunkel,
            fontWeight: 700
          }}>
          Dokumente &amp; KI-Auswirkungsanalyse
        </Button>
        <Chip
          size="small"
          variant="outlined"
          label={`${erledigt}/${slots.length} Dokumente`}
          sx={{ height: 24, fontSize: 13.5 }}
        />
        {kritisch > 0 ? (
          <Chip
            size="small"
            color="error"
            variant="outlined"
            label={`${kritisch} kritischer Befund`}
            sx={{ height: 24, fontSize: 13.5 }}
          />
        ) : null}
      </Stack>

      <Collapse in={offen} unmountOnExit>
        <Box mt={0.75}>
          <Typography fontSize={13.5} color="text.secondary" mb={0.75}>
            Automatisch vorgeschlagen aus dem Rechtstyp — jedes Dokument wird nach dem Upload direkt
            per KI auf seine Auswirkung auf die Finanzierung geprüft.
          </Typography>
          {slots.map((slot) => (
            <Slot
              key={slot}
              bezeichnung={slot}
              dok={dokumente.find((d) => d?.slot === slot) ?? null}
              laeuft={laeuftFuer === slot}
              fehler={fehlerFuer[slot]}
              onDatei={(file) => analysiere(slot, file)}
              onEntfernen={() => speichere(slot, null)}
            />
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RentencheckDialog — Fenster „wie beim Netto-Gutachten" (Martin 01.10.2026).
//
// Drei Reiter:
//   Dokumente  Akte-Leiste (EasyDocs-Fächer Renteninformation / Rentenbescheid /
//              Altersvorsorge) + vier Ablageflächen + Antragsteller-Umschalter
//   Ergebnis   Ampel, Befunde, Empfehlungen, Gesamtversorgung
//   Gutachten  Vorschau-Kacheln + „Rentengutachten als PDF erstellen" (Server,
//              Briefbogen, Ablage in EasyDocs) + Textfassung zum Kopieren
//
// Zustand/Logik komplett im Hook useRentencheck (rentencheckHook.js) — hier
// nur Darstellung im EasyFin-Design (AbschnittKarte.jsx Z. 9–14: Kopf
// Primärblau #0177b3 weiß ohne Verlauf, Tabler-Icons, keine Versal-Minilabels,
// Buttons size="small" ohne Versalien).
//
// ⚖ jur. Freigabe OFFEN — RENTENCHECK_DISCLAIMER steht sichtbar im Fenster,
// im PDF-Fuß jeder Seite und als Hinweis-Block des Gutachtens (RDG).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { AmpelStatus, EF_BLAU, HinweisBox, UnterTitel } from '../../AbschnittKarte';
import AkteDokumente from '../../druck/AkteDokumente';
import { FARBEN } from './rechtstexte';
import {
  PRIVATE_RENTE_ART_LABEL,
  RENTENCHECK_AKTE_PRESETS,
  RENTENCHECK_DISCLAIMER,
  RENTENCHECK_DOKTYPEN,
  RENTENCHECK_MAX_DOKUMENTE
} from './rentencheck';
import { useRentencheck } from './rentencheckHook';

/** Ampel des Prüfkerns → Rechenkern-Hex (für AmpelStatus/ampelTon) + Text. */
export const AMPEL_ANZEIGE = {
  gruen: { hex: '#16a34a', label: 'Grün — keine Auffälligkeiten' },
  gelb: { hex: '#f59e0b', label: 'Gelb — Prüfpunkte offen' },
  rot: { hex: '#dc2626', label: 'Rot — erhebliche Abweichung' }
};

const SCHWERE_STIL = {
  kritisch: { icon: 'tabler:alert-triangle', col: FARBEN.rot, label: 'kritisch' },
  pruefen: { icon: 'tabler:help-circle', col: FARBEN.gelb, label: 'prüfen' },
  info: { icon: 'tabler:info-circle', col: FARBEN.g600, label: 'Hinweis' }
};

const ART_LABEL = {
  luecke: 'Versicherungskonto',
  bescheid: 'Bescheid',
  plausibilitaet: 'Plausibilität',
  hinweis: 'Hinweis',
  gesamtversorgung: 'Gesamtversorgung'
};

const BTN = { textTransform: 'none', fontSize: 14 };

const euro = (n) =>
  n === null || n === undefined
    ? 'unbekannt'
    : `${Number(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** Eine Ablagefläche je Dokumenttyp — eine Datei, bei `mehrere` beliebig viele. */
function Ablagefeld({ doktyp, dateien, onDateien, onEntfernen, disabled }) {
  const eingabe = useRef(null);
  const belegt = dateien.length > 0;

  return (
    <Grid item xs={12} md={6}>
      <Box
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!disabled) onDateien(e.dataTransfer.files);
        }}
        onClick={() => !disabled && eingabe.current?.click()}
        sx={{
          border: '1px dashed',
          borderColor: belegt ? EF_BLAU : 'var(--ef-rahmen)',
          bgcolor: 'var(--ef-flaeche)',
          borderRadius: '6px',
          p: 1.5,
          cursor: disabled ? 'default' : 'pointer',
          height: '100%'
        }}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon
            icon={belegt ? 'tabler:file-check' : 'tabler:file-upload'}
            width={20}
            color={EF_BLAU}
          />
          <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
            {doktyp.label}
          </Typography>
        </Stack>
        <Typography fontSize={13} color="var(--ef-text-leise)" mt={0.5}>
          {doktyp.mehrere
            ? 'mehrere Dateien möglich — ziehen oder klicken (PDF, JPG, PNG)'
            : 'ziehen oder klicken (PDF, JPG, PNG)'}
        </Typography>
        <Stack gap={0.5} mt={belegt ? 1 : 0}>
          {dateien.map((d, i) => (
            <Stack key={`${d.name}-${i}`} direction="row" alignItems="center" gap={0.75}>
              <Icon
                icon={
                  d.quelle === 'akte'
                    ? 'tabler:folder-open'
                    : d.ablage === 'ok'
                      ? 'tabler:cloud-check'
                      : d.ablage === 'fehler'
                        ? 'tabler:cloud-off'
                        : d.ablage === 'laeuft'
                          ? 'tabler:cloud-upload'
                          : 'tabler:file'
                }
                width={16}
                color={d.ablage === 'fehler' ? FARBEN.rot : 'var(--ef-text-leise)'}
              />
              <Typography fontSize={13} color="var(--ef-tinte)" noWrap flex={1} minWidth={0}>
                {d.name} ({(d.size / 1024).toFixed(0)} KB)
                {d.quelle === 'akte' ? ' · aus der Akte' : ''}
              </Typography>
              <Button
                size="small"
                sx={{ ...BTN, fontSize: 13, minWidth: 0, px: 0.75 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onEntfernen(i);
                }}>
                entfernen
              </Button>
            </Stack>
          ))}
        </Stack>
      </Box>
      <input
        ref={eingabe}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        multiple={!!doktyp.mehrere}
        hidden
        onChange={(e) => {
          onDateien(e.target.files);
          e.target.value = '';
        }}
      />
    </Grid>
  );
}

function Kachel({ label, wert, hinweis }) {
  return (
    <Box
      flex={1}
      minWidth={200}
      sx={{ border: '1px solid var(--ef-rahmen)', borderRadius: '6px', p: '12px 14px' }}>
      <Typography fontSize={13} color="var(--ef-text-leise)">
        {label}
      </Typography>
      <Typography fontSize={19} fontWeight={700} color="var(--ef-tinte)">
        {wert}
      </Typography>
      {hinweis ? (
        <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" mt="2px">
          {hinweis}
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * @param {{ offen:boolean, onSchliessen:()=>void, daten:object, aendere:Function,
 *           fallId?:string, at2Vorhanden?:boolean }} p
 */
export default function RentencheckDialog({
  offen,
  onSchliessen,
  daten,
  aendere,
  fallId,
  at2Vorhanden = false
}) {
  const [tab, setTab] = useState('dokumente');
  const rc = useRentencheck({ daten, aendere, fallId });
  const { ergebnis, antwort, kontext } = rc;
  const gv = ergebnis?.gesamtversorgung ?? null;
  const ampel = ergebnis ? (AMPEL_ANZEIGE[ergebnis.ampel] ?? AMPEL_ANZEIGE.gelb) : null;
  const privateRenten = antwort?.extraktion?.privateRenten ?? [];

  const pruefenUndWechseln = async () => {
    await rc.pruefen();
    setTab('ergebnis');
  };

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: 'primary.main', color: '#fff', p: '14px 18px' }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Icon icon="tabler:file-certificate" width={24} color="#fff" />
          <Box>
            <Typography fontSize={15} fontWeight={700} color="#fff">
              Rentencheck · {kontext.atLabel}
            </Typography>
            <Typography fontSize={12.5} color="rgba(255,255,255,.8)">
              Kontenklärung · Bescheidprüfung · private Altersvorsorge · Gutachten (Entwurf)
            </Typography>
          </Box>
          {ergebnis ? (
            <Box ml={1}>
              <AmpelStatus farbe={ampel.hex} label={ampel.label} weiss />
            </Box>
          ) : null}
          <IconButton sx={{ ml: 'auto', color: '#fff' }} onClick={onSchliessen} size="small">
            <Icon icon="tabler:x" width={18} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        variant="scrollable"
        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 42 }}>
        <Tab
          value="dokumente"
          iconPosition="start"
          icon={<Icon icon="tabler:files" width={16} />}
          label="Dokumente"
          sx={{ ...BTN, minHeight: 42 }}
        />
        <Tab
          value="ergebnis"
          iconPosition="start"
          icon={<Icon icon="tabler:list-check" width={16} />}
          label="Ergebnis"
          sx={{ ...BTN, minHeight: 42 }}
        />
        <Tab
          value="gutachten"
          iconPosition="start"
          icon={<Icon icon="tabler:file-description" width={16} />}
          label="Gutachten"
          sx={{ ...BTN, minHeight: 42 }}
        />
      </Tabs>

      <DialogContent sx={{ p: 2 }}>
        {/* ══ Dokumente ══ */}
        {tab === 'dokumente' && (
          <Box>
            <Typography fontSize={14} color="var(--ef-text-leise)" mb={1.5}>
              Renteninformation, Versicherungsverlauf, Rentenbescheid und private
              Renteninformationen (Riester, Rürup, bAV, private Rentenversicherung) hinterlegen —
              die Auslese prüft den Versicherungsverlauf auf Lücken und fehlende Beitragszeiten, den
              Bescheid auf Rentenart, Beginn, Entgeltpunkte und KV-/PV-Abzüge und summiert die
              belegten Garantierenten.
            </Typography>

            {at2Vorhanden && (
              <ToggleButtonGroup
                size="small"
                exclusive
                value={rc.at}
                onChange={(_e, neu) => rc.wechselAt(neu)}
                sx={{ mb: 1.5 }}>
                <ToggleButton value="at1" sx={BTN}>
                  Antragsteller 1
                </ToggleButton>
                <ToggleButton value="at2" sx={BTN}>
                  Antragsteller 2
                </ToggleButton>
              </ToggleButtonGroup>
            )}

            <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1.5}>
              <Chip
                size="small"
                sx={{ fontSize: 12.5 }}
                label={`Geburtsdatum: ${kontext.geburtsdatum ?? 'unbekannt'}`}
              />
              <Chip
                size="small"
                sx={{ fontSize: 12.5 }}
                label={`Rentenbeginn (Akte): ${kontext.rentenbeginn ?? 'unbekannt'}`}
              />
              <Chip
                size="small"
                sx={{ fontSize: 12.5 }}
                label={`Gesetzl. Rente (Akte): ${
                  kontext.renteGesetzlichMtl
                    ? `${Number(kontext.renteGesetzlichMtl).toLocaleString('de-DE')} €`
                    : 'unbekannt'
                }`}
              />
              <Chip
                size="small"
                sx={{ fontSize: 12.5 }}
                label={`Kinder: ${kontext.kinderAnzahl}`}
              />
            </Stack>

            {rc.akteAktiv ? (
              <AkteDokumente
                fallId={fallId}
                presetIds={RENTENCHECK_AKTE_PRESETS}
                applicant={rc.applicant}
                onDateien={rc.ausAkteUebernehmen}
                busy={rc.laeuft}
                leerText="In der Akte liegen noch keine Renteninformationen, Rentenbescheide oder Altersvorsorge-Nachweise."
              />
            ) : (
              <HinweisBox ton="info" mb={1.5}>
                Keine Fall-Id — Dokumente werden nur für diese Prüfung geladen und nicht in der
                EasyDocs-Akte abgelegt.
              </HinweisBox>
            )}

            <Grid container spacing={1.5}>
              {RENTENCHECK_DOKTYPEN.map((dt) => (
                <Ablagefeld
                  key={dt.key}
                  doktyp={dt}
                  dateien={rc.dateien[dt.key] ?? []}
                  disabled={rc.laeuft}
                  onDateien={(liste) => rc.dateiLaden(dt.key, liste)}
                  onEntfernen={(i) => rc.entfernen(dt.key, i)}
                />
              ))}
            </Grid>

            <Stack direction="row" alignItems="center" gap={1.5} mt={1.5} flexWrap="wrap">
              <Button
                size="small"
                variant="contained"
                disabled={!rc.anzahlDateien || rc.laeuft}
                onClick={pruefenUndWechseln}
                startIcon={
                  rc.laeuft ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <Icon icon="tabler:sparkles" width={16} />
                  )
                }
                sx={BTN}>
                {rc.laeuft ? 'Dokumente werden ausgelesen …' : 'Rentencheck durchführen'}
              </Button>
              <Typography fontSize={13} color="var(--ef-text-leise)">
                {rc.anzahlDateien} von {RENTENCHECK_MAX_DOKUMENTE} Dokumenten
              </Typography>
            </Stack>

            {rc.fehler && (
              <Alert severity="error" sx={{ fontSize: 14, mt: 1.5 }}>
                {rc.fehler}
              </Alert>
            )}
            {rc.hinweise.length > 0 && (
              <Box mt={1.5}>
                {rc.hinweise.map((h, i) => (
                  <Typography key={i} fontSize={13} color="var(--ef-text-leise)">
                    {h}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        )}

        {/* ══ Ergebnis ══ */}
        {tab === 'ergebnis' && (
          <Box>
            {!ergebnis ? (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Noch kein Ergebnis — bitte zuerst Dokumente hinterlegen und den Rentencheck
                durchführen.
                {rc.gespeichert?.am
                  ? ` Letzter gespeicherter Stand: ${new Date(rc.gespeichert.am).toLocaleString('de-DE')} · Ampel ${rc.gespeichert.ampel ?? '–'}.`
                  : ''}
              </Typography>
            ) : (
              <>
                <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" mb={1.5}>
                  <AmpelStatus farbe={ampel.hex} label={ampel.label} />
                  <Typography fontSize={13} color="var(--ef-text-leise)">
                    {ergebnis.befunde.length} Befund(e) · {(antwort?.dokumente ?? []).length}{' '}
                    Dokument(e) ausgelesen
                  </Typography>
                </Stack>

                <UnterTitel icon="tabler:list-search">Befunde</UnterTitel>
                {ergebnis.befunde.map((b, i) => {
                  const s = SCHWERE_STIL[b.schwere] ?? SCHWERE_STIL.info;

                  return (
                    <Stack
                      key={i}
                      direction="row"
                      gap={1}
                      alignItems="flex-start"
                      p="8px 10px"
                      mb={0.75}
                      sx={{ border: '1px solid var(--ef-rahmen)', borderRadius: '6px' }}>
                      <Icon icon={s.icon} width={18} color={s.col} style={{ flexShrink: 0 }} />
                      <Box flex={1} minWidth={0}>
                        <Typography fontSize={14} color="var(--ef-tinte)">
                          {b.text}
                        </Typography>
                        <Typography fontSize={12.5} color="var(--ef-text-leise)" mt={0.25}>
                          {s.label} · {ART_LABEL[b.art] ?? b.art}
                          {b.beleg ? ` · Beleg: ${b.beleg}` : ''}
                        </Typography>
                      </Box>
                    </Stack>
                  );
                })}

                <UnterTitel icon="tabler:bulb" mt={2}>
                  Empfehlungen
                </UnterTitel>
                {ergebnis.empfehlungen.map((e, i) => (
                  <Typography key={i} fontSize={14} color="var(--ef-tinte)" mb={0.5}>
                    {i + 1}. {e}
                  </Typography>
                ))}

                <UnterTitel icon="tabler:sum" mt={2}>
                  Gesamtversorgung
                </UnterTitel>
                {gv ? (
                  <>
                    <Stack direction="row" gap={1.5} flexWrap="wrap" mb={1}>
                      <Kachel
                        label="Gesetzliche Rente (mtl.)"
                        wert={euro(gv.gesetzlichMtl)}
                        hinweis={
                          gv.gesetzlichQuelle ? `Quelle: ${gv.gesetzlichQuelle}` : 'nicht belegt'
                        }
                      />
                      <Kachel
                        label={`Private Altersvorsorge garantiert (${gv.privatAnzahl} Vertrag/Verträge)`}
                        wert={euro(gv.privatGarantiertMtl)}
                        hinweis={
                          gv.privatPrognoseMtl !== null
                            ? `Prognose (unverbindlich): ${euro(gv.privatPrognoseMtl)}`
                            : 'keine Prognose belegt'
                        }
                      />
                      <Kachel
                        label="Summe garantiert (mtl.)"
                        wert={euro(gv.gesamtGarantiertMtl)}
                        hinweis={`Rentenbeginn: ${gv.rentenbeginn ?? 'unbekannt'}${gv.rentenbeginnQuelle ? ` (${gv.rentenbeginnQuelle})` : ''}`}
                      />
                    </Stack>
                    {privateRenten.length > 0 && (
                      <Stack gap={0.5} mb={1}>
                        {privateRenten.map((p, i) => (
                          <Typography key={i} fontSize={13} color="var(--ef-text-leise)">
                            {p.anbieter ?? 'Anbieter unbekannt'} ·{' '}
                            {PRIVATE_RENTE_ART_LABEL[p.art] ?? p.art} · garantiert{' '}
                            {euro(p.garantierteRenteMtl)} · Prognose {euro(p.prognoseRenteMtl)} ·
                            Beginn {p.rentenbeginn ?? 'unbekannt'}
                            {p.vertragsnummer ? ` · Vertrag ${p.vertragsnummer}` : ''}
                          </Typography>
                        ))}
                      </Stack>
                    )}
                    <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)">
                      Nur Summen belegter Werte; brutto/netto und Besteuerung sind nicht
                      vereinheitlicht. Keine Bedarfs- oder Versorgungslückenrechnung.
                    </Typography>
                  </>
                ) : null}
              </>
            )}
          </Box>
        )}

        {/* ══ Gutachten ══ */}
        {tab === 'gutachten' && (
          <Box>
            {!ergebnis ? (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Noch kein Ergebnis — das Gutachten baut auf dem durchgeführten Rentencheck auf.
              </Typography>
            ) : (
              <>
                <Typography fontSize={14} color="var(--ef-text-leise)" mb={2}>
                  Gutachtliche Stellungnahme (Entwurf) im Briefbogen: Datenbasis, Befunde,
                  Empfehlungen, Gesamtversorgung, Hinweis. Das PDF wird heruntergeladen und
                  automatisch in der EasyDocs-Akte abgelegt.
                </Typography>

                <Stack direction="row" gap={1.5} flexWrap="wrap" mb={2}>
                  <Kachel label="Gesamteinschätzung" wert={ampel.label} />
                  <Kachel label="Gesetzliche Rente (mtl.)" wert={euro(gv?.gesetzlichMtl)} />
                  <Kachel
                    label="Private Altersvorsorge garantiert (mtl.)"
                    wert={euro(gv?.privatGarantiertMtl)}
                    hinweis={`${gv?.privatAnzahl ?? 0} Vertrag/Verträge`}
                  />
                  <Kachel label="Rentenbeginn" wert={gv?.rentenbeginn ?? 'unbekannt'} />
                </Stack>

                <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
                  <Button
                    size="small"
                    variant="contained"
                    disabled={rc.pdfLaeuft}
                    onClick={rc.gutachtenErstellen}
                    startIcon={
                      rc.pdfLaeuft ? (
                        <CircularProgress size={14} color="inherit" />
                      ) : (
                        <Icon icon="tabler:file-type-pdf" width={16} />
                      )
                    }
                    sx={BTN}>
                    {rc.pdfLaeuft
                      ? 'Gutachten wird erstellt …'
                      : 'Rentengutachten als PDF erstellen (Briefbogen, Ablage in EasyDocs)'}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={rc.kopieren}
                    startIcon={
                      <Icon icon={rc.kopiert ? 'tabler:check' : 'tabler:copy'} width={16} />
                    }
                    sx={BTN}>
                    {rc.kopiert ? 'Textfassung kopiert' : 'Textfassung kopieren'}
                  </Button>
                </Stack>
                {!rc.akteAktiv && (
                  <Typography fontSize={13} color="var(--ef-text-leise)" mt={1}>
                    Keine Fall-Id — das PDF wird nur heruntergeladen, nicht in der Akte abgelegt.
                  </Typography>
                )}
                {rc.pdfFehler && (
                  <Alert severity="error" sx={{ fontSize: 14, mt: 1.5 }}>
                    {rc.pdfFehler}
                  </Alert>
                )}

                <Box
                  component="pre"
                  mt={2}
                  sx={{
                    m: 0,
                    p: 1.5,
                    maxHeight: 360,
                    overflow: 'auto',
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    fontFamily: 'inherit',
                    whiteSpace: 'pre-wrap',
                    border: '1px solid var(--ef-rahmen)',
                    borderRadius: '6px',
                    bgcolor: 'var(--ef-karte)',
                    color: 'var(--ef-tinte)'
                  }}>
                  {rc.gutachtenText}
                </Box>
              </>
            )}
          </Box>
        )}

        <HinweisBox ton="info" icon="tabler:scale" mt={2} mb={0}>
          {RENTENCHECK_DISCLAIMER} Wortlaut unter juristischem Freigabevorbehalt.
        </HinweisBox>
      </DialogContent>
    </Dialog>
  );
}

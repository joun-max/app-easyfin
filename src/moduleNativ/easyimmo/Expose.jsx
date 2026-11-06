// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Web-Exposé (view-expose im Original, Route ?expose=<id>).
//
// Dreistufiger Interessenten-Funnel:
//   1 Interesse (Name*, E-Mail*, Telefon)  → Interessent anlegen/finden
//   2 Maklerbestätigung (Provisions-/Widerrufstext + Pflicht-Checkbox)
//   3 Unterlagen (4 Dokumentzeilen) + Besichtigungstermin (9 Slots) + .ics
//
// ACHTUNG: Wie im Original liest diese Ansicht das Objekt aus der EINGELOGGTEN
// Liste — für externe Besucher funktioniert sie damit nicht. Ein echter
// öffentlicher Read-Endpunkt fehlt (siehe offene Punkte).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBE, TEXTE, provisionshinweisText } from './konstanten';
import { EnergieBadge, Karte, KVZeile } from './bausteine';
import {
  dash,
  fE,
  fP,
  icsDownload,
  icsVevent,
  icsWrap,
  kiBildUrl,
  kp,
  objektTitel,
  preisProM2,
  slotListe
} from './rechnen';

function DokZeile({ titel, aufDownload }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      sx={{ py: 1, borderBottom: `1px solid ${FARBE.linie}` }}
    >
      <Icon icon="tabler:file-text" width={18} color={FARBE.soft} />
      <Typography fontSize={13.5} sx={{ flex: 1 }}>
        {titel}
      </Typography>
      <Button size="small" onClick={aufDownload} sx={{ textTransform: 'none' }}>
        herunterladen
      </Button>
    </Stack>
  );
}

export default function Expose({
  objekt,
  interessent,
  aufInteresse,
  aufBestaetigen,
  aufSlot,
  aufPdf,
  aufMeldung,
  aufSchliessen
}) {
  const [name, setName] = React.useState('');
  const [mail, setMail] = React.useState('');
  const [tel, setTel] = React.useState('');
  const [zugestimmt, setZugestimmt] = React.useState(false);

  if (!objekt) return null;
  const o = objekt;
  const k = kp(o);
  const ppm = preisProM2(o);
  const mw = o._mw || null;
  const diff = mw ? ((k - mw) / mw) * 100 : null;
  const badge = diff !== null && Math.abs(diff) < 5 ? 'Fair bewertet' : 'Angebot';
  const heldBild = o.bildUrl || kiBildUrl(o);

  const schritt = interessent ? (interessent.bestaetigung === 'bestätigt' ? 3 : 2) : 1;

  const fakten = [
    o.anzZi ? `${o.anzZi} Zimmer` : '',
    o.fl ? `ca. ${o.fl} m² Wohnfläche` : '',
    o.bj ? `Baujahr ${o.bj}` : '',
    o.aussenProv ? `Provision ${fP(o.aussenProv)}${o.mwstProv ? ' inkl. MwSt.' : ''}` : '',
    o.vermarktungsart || ''
  ].filter(Boolean);

  const provText = provisionshinweisText({
    immoNr: o.immoNr || '',
    adresse: `${o.str || ''} ${o.hausnr || ''}`.trim(),
    ort: `${o.plz || ''} ${o.stt || ''}`.trim(),
    provision: o.aussenProv ? fP(o.aussenProv) : '—',
    mwstInkl: Boolean(o.mwstProv),
    zusatz: o.mlsDesc || ''
  });

  const terminIcs = () => {
    if (interessent?.terminISO) {
      icsDownload(
        'Besichtigung_' + (o.immoNr || '') + '.ics',
        icsWrap(icsVevent(o, interessent.terminISO, 30))
      );
    }
  };

  return (
    <Box sx={{ maxWidth: 880, mx: 'auto' }}>
      <Stack direction="row" alignItems="center" spacing={1.25} mb={2}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            bgcolor: FARBE.primaer,
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 800,
            fontSize: 13
          }}
        >
          eF
        </Box>
        <Typography fontSize={13.5} sx={{ flex: 1 }}>
          <b>EasyImmo</b> · Web-Exposé
        </Typography>
        {aufSchliessen ? (
          <Button size="small" onClick={aufSchliessen} sx={{ textTransform: 'none' }}>
            Zurück zum Objekt
          </Button>
        ) : null}
      </Stack>

      {/* Hero */}
      <Box
        sx={{
          position: 'relative',
          height: { xs: 200, md: 300 },
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: 'var(--ef-ton-blau)'
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heldBild}
          alt="Objektbild"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <Chip
          size="small"
          label={badge}
          sx={{ position: 'absolute', top: 12, left: 12, bgcolor: FARBE.primaer, color: 'var(--ef-karte)' }}
        />
        {!o.bildUrl ? (
          <Chip
            size="small"
            label="✨ KI-Visualisierung"
            sx={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              bgcolor: 'rgba(0,0,0,.55)',
              color: '#fff'
            }}
          />
        ) : null}
      </Box>

      <Stack direction="row" alignItems="flex-end" flexWrap="wrap" gap={2} mt={2}>
        <Box sx={{ flex: '1 1 320px' }}>
          <Typography fontSize={22} fontWeight={800}>
            {objektTitel(o)}
          </Typography>
          <Typography fontSize={13.5} color={FARBE.soft}>
            {`${o.plz || ''} ${o.stt || ''}`.trim()}
            {o.bl ? ` · ${o.bl}` : ''}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography fontSize={24} fontWeight={800}>
            {fE(k)}
          </Typography>
          <Typography fontSize={13.5} color={FARBE.soft}>
            {mw ? 'Marktwert ' + fE(mw) : ''}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={0.75} mt={1.5} mb={2.5} flexWrap="wrap" useFlexGap>
        {fakten.map((f) => (
          <Chip key={f} size="small" label={f} />
        ))}
      </Stack>

      <Stack spacing={2}>
        {o.desc ? (
          <Karte titel="Objektbeschreibung">
            <Typography
              fontSize={13.5}
              sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, color: FARBE.soft }}
            >
              {o.desc}
            </Typography>
          </Karte>
        ) : null}
        {o.textAusst ? (
          <Karte titel="Ausstattung">
            <Typography
              fontSize={13.5}
              sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, color: FARBE.soft }}
            >
              {o.textAusst}
            </Typography>
          </Karte>
        ) : null}
        {o.textLage ? (
          <Karte titel="Lage">
            <Typography
              fontSize={13.5}
              sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65, color: FARBE.soft }}
            >
              {o.textLage}
            </Typography>
          </Karte>
        ) : null}

        <Karte titel="Objektdaten">
          <KVZeile
            label="Objektart"
            wert={[o.objektart, o.typ].filter(Boolean).join(' · ') || '—'}
          />
          <KVZeile label="Wohnfläche" wert={o.fl ? 'ca. ' + (o.flExakt || o.fl) + ' m²' : '—'} />
          <KVZeile label="Zimmer" wert={String(o.anzZi || '—')} />
          <KVZeile label="Schlafzimmer" wert={String(o.anzSchlaf || 'k.A.')} />
          <KVZeile label="Badezimmer" wert={String(o.anzBad || 'k.A.')} />
          <KVZeile label="Etage" wert={dash(o.etage)} />
          <KVZeile label="Baujahr" wert={(o.bjCa ? 'ca. ' : '') + (o.bj || 'unbekannt')} />
          <KVZeile label="Letzte Modernisierung" wert={dash(o.modernisierung)} />
          <KVZeile label="Zustand" wert={dash(o.zustand)} />
          <KVZeile label="Bauart" wert={dash(o.bauart)} />
          <KVZeile label="Geschosse" wert={dash(o.geschosse)} />
          <KVZeile label="Fußbodenbelag" wert={dash(o.bodenbelag)} />
          <KVZeile label="Heizung" wert={dash(o.heizung)} />
          <KVZeile
            label="Derzeitige Nutzung"
            wert={o.nutzungAktuell || (o.vermietet ? 'vermietet' : '—')}
          />
          <KVZeile label="Kaufpreis" wert={fE(k)} gross />
          <KVZeile label="Preis / m²" wert={ppm ? fE(ppm) : '—'} />
          <KVZeile label="Hausgeld" wert={o.hg ? fE(o.hg) + ' / Mon.' : 'k.A.'} />
          <KVZeile
            label="Provision Käufer"
            wert={o.aussenProv ? fP(o.aussenProv) + (o.mwstProv ? ' inkl. ges. MwSt.' : '') : '—'}
          />
        </Karte>

        {o.eaTyp || o.eaKlasse ? (
          <Karte titel="Energieausweis">
            <KVZeile label="Energieausweistyp" wert={o.eaTyp || '—'} />
            <KVZeile label="Hauptenergieträger" wert={dash(o.energietraeger)} />
            <KVZeile label="Gebäudeart" wert={dash(o.eaGebaeudeart)} />
            <KVZeile label="Endenergieverbrauch" wert={o.eaWert ? `${o.eaWert} kWh/(m²a)` : '—'} />
            <KVZeile label="Energieeffizienzklasse" wert={<EnergieBadge klasse={o.eaKlasse} />} />
            <KVZeile label="Ausstellungsdatum" wert={dash(o.eaAusstellung)} />
            <KVZeile label="Gültig bis" wert={dash(o.eaGueltig)} />
          </Karte>
        ) : null}

        {/* ── Schritt 1: Interesse ── */}
        {schritt === 1 ? (
          <Karte titel="Interesse? Unterlagen & Besichtigung anfordern">
            <Box
              sx={{
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' }
              }}
            >
              <TextField
                size="small"
                label="Name *"
                placeholder="Vor- und Nachname"
                value={name}
                sx={{ gridColumn: { sm: '1 / -1' } }}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                size="small"
                type="email"
                label="E-Mail *"
                placeholder="name@mail.de"
                value={mail}
                onChange={(e) => setMail(e.target.value)}
              />
              <TextField
                size="small"
                label="Telefon"
                value={tel}
                onChange={(e) => setTel(e.target.value)}
              />
            </Box>
            <Button
              fullWidth
              variant="contained"
              sx={{
                mt: 2,
                textTransform: 'none',
                bgcolor: FARBE.primaer,
                '&:hover': { bgcolor: FARBE.dunkel }
              }}
              onClick={() => {
                if (!name.trim() || !mail.trim()) {
                  aufMeldung?.('Name und E-Mail sind Pflicht', 'err');
                  return;
                }
                aufInteresse({ name: name.trim(), kontakt: mail.trim(), tel: tel.trim() });
              }}
            >
              Unterlagen anfordern
            </Button>
            <Stack direction="row" spacing={1.25} alignItems="flex-start" mt={1.5}>
              <Icon icon="tabler:lock" width={18} color={FARBE.soft} />
              <Typography fontSize={14} color={FARBE.soft}>
                {TEXTE.exposeLockHint}
              </Typography>
            </Stack>
          </Karte>
        ) : null}

        {/* ── Schritt 2: Maklerbestätigung ── */}
        {schritt === 2 ? (
          <Karte
            titel="Maklerbestätigung — bitte bestätigen"
            akzent="easy"
            banner={TEXTE.exposeBestaetigungBanner}
          >
            <Paper
              variant="outlined"
              sx={{
                p: 1.75,
                borderRadius: 1.5,
                bgcolor: FARBE.bg2,
                fontSize: 14,
                lineHeight: 1.65
              }}
            >
              <Typography fontSize={14} sx={{ lineHeight: 1.65 }}>
                <b>Provisionshinweis:</b> {provText}
              </Typography>
              <Typography fontSize={14} sx={{ lineHeight: 1.65, mt: 1.5 }}>
                <b>Widerrufsbelehrung:</b> {TEXTE.widerrufsbelehrung}
              </Typography>
            </Paper>
            <FormControlLabel
              sx={{ mt: 1.5, alignItems: 'flex-start' }}
              control={
                <Checkbox
                  size="small"
                  checked={zugestimmt}
                  onChange={(e) => setZugestimmt(e.target.checked)}
                />
              }
              label={
                <Typography fontSize={13.5} fontWeight={500}>
                  {TEXTE.exposeAgreeLabel}
                </Typography>
              }
            />
            <Button
              fullWidth
              variant="contained"
              color="success"
              sx={{ mt: 1.5, textTransform: 'none' }}
              onClick={() => {
                if (!zugestimmt) {
                  aufMeldung?.('Bitte zuerst die Bestätigung ankreuzen', 'err');
                  return;
                }
                aufBestaetigen();
              }}
            >
              Bestätigen & Unterlagen freischalten
            </Button>
          </Karte>
        ) : null}

        {/* ── Schritt 3: Unterlagen + Besichtigung ── */}
        {schritt === 3 ? (
          <>
            <Karte titel="Ihre Unterlagen" banner={TEXTE.exposeDocsBanner}>
              <DokZeile titel="Exposé (PDF)" aufDownload={aufPdf} />
              {['Grundriss', 'Energieausweis', 'Lageplan'].map((d) => (
                <DokZeile
                  key={d}
                  titel={d}
                  aufDownload={() => aufMeldung?.('Download folgt über EasyDocs')}
                />
              ))}
            </Karte>

            <Karte titel="Besichtigungstermin wählen">
              <Box
                sx={{
                  display: 'grid',
                  gap: 1.25,
                  gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))'
                }}
              >
                {slotListe().map((s) => {
                  const v = `${s.date} ${s.time}`;
                  const gewaehlt = interessent?.termin === v;
                  return (
                    <Paper
                      key={`${s.iso}-${s.time}`}
                      variant="outlined"
                      onClick={() => aufSlot(v, `${s.iso}T${s.time}:00`)}
                      sx={{
                        p: 1.25,
                        borderRadius: 1.5,
                        cursor: 'pointer',
                        textAlign: 'center',
                        borderColor: gewaehlt ? FARBE.primaer : FARBE.linie,
                        bgcolor: gewaehlt ? '#e8f3fa' : 'var(--ef-karte)'
                      }}
                    >
                      <Typography fontSize={14} fontWeight={700}>
                        {s.date}
                      </Typography>
                      <Typography fontSize={13.5} color={FARBE.soft}>
                        {s.time} Uhr
                      </Typography>
                    </Paper>
                  );
                })}
              </Box>
              {interessent?.termin ? (
                <Stack direction="row" spacing={1.25} alignItems="center" mt={2}>
                  <Icon icon="tabler:circle-check" width={18} color={FARBE.ok} />
                  <Typography fontSize={14} color={FARBE.soft}>
                    Besichtigungstermin angefragt: <b>{interessent.termin} Uhr</b> — der Makler
                    bestätigt Ihnen den Termin per E-Mail. ·{' '}
                    <Box
                      component="span"
                      onClick={terminIcs}
                      sx={{ fontWeight: 700, color: FARBE.primaer, cursor: 'pointer' }}
                    >
                      Zum Kalender hinzufügen (.ics)
                    </Box>
                  </Typography>
                </Stack>
              ) : null}
            </Karte>
          </>
        ) : null}
      </Stack>
    </Box>
  );
}

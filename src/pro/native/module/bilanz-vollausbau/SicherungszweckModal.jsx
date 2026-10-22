// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · „SZE ↗"-Modal (Original Z. 20983–21338): Erklärbox
// eng vs. weit, Drag-&-Drop-Uploadzone (PDF/JPG/PNG), Verknüpfung mit einer
// erfassten Grundschuld, KI-Analyse über den serverseitigen Proxy,
// Ergebnisbanner mit Konfidenzbalken und Übernahme in die Grundschuld.
// Die Datei verlässt den Browser nur als base64-Body an die eigene API-Route.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { HinweisBox, InfoTip } from './BilanzBausteine';
import {
  FARBE,
  SZE_BANNER,
  SZE_KI_DISCLAIMER,
  SZE_KONFIDENZ,
  SZE_STIL,
  SZE_UPLOAD_MAX_MB,
  SZE_UPLOAD_MIME,
  SZE_WEIT_WARNUNG
} from './bilanzKonstanten';
import { euroK } from './bilanzRechnenVoll';
import { P } from './bilanzDatenquelle';

const ERKLAER_ENG =
  'Enge Zweckerklärung: Die Grundschuld sichert ausschließlich das konkret bezeichnete Darlehen. ' +
  'Ist das Darlehen getilgt, besteht ein Anspruch auf Rückgewähr der Grundschuld.';

// ⓘ am Modaltitel — Gesamterklärung eng vs. weit aus dem Prototyp
// (Infobutton-Sweep 03.08., Gruppe A7).
const INFO_SZE =
  'Die SZE ist die vertragliche Vereinbarung zwischen Bank und Eigentümer über den Umfang der Sicherung. ENGE SZE = nur das konkrete Darlehen wird gesichert (empfehlenswert für den Darlehensnehmer). WEITE SZE = alle bestehenden und zukünftigen Forderungen der Bank werden gesichert – auch Kontokorrent, Kreditkarte etc. Bei weiter SZE: selbst nach Darlehenstilgung kann die Bank die Grundschuld für andere Forderungen nutzen!';

export default function SicherungszweckModal({
  offen,
  schliessen,
  daten,
  aendere,
  grundschulden,
  fallId,
  vorauswahlGsId
}) {
  const [gsId, setGsId] = React.useState(vorauswahlGsId ?? '');
  const [datei, setDatei] = React.useState(null); // {name, typ, base64, kb}
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [ergebnis, setErgebnis] = React.useState(null);
  const [exportiert, setExportiert] = React.useState(false);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    if (offen) {
      setGsId(vorauswahlGsId ?? '');
      setDatei(null);
      setErgebnis(null);
      setFehler('');
      setExportiert(false);
    }
  }, [offen, vorauswahlGsId]);

  // szeLoadFile: MIME-Whitelist, Größenprüfung, FileReader → base64
  const ladeDatei = (f) => {
    setFehler('');
    setErgebnis(null);
    if (!f) return;
    if (!SZE_UPLOAD_MIME.includes(f.type)) {
      setFehler('Nur PDF, JPG oder PNG werden ausgewertet.');
      return;
    }
    if (f.size > SZE_UPLOAD_MAX_MB * 1024 * 1024) {
      setFehler(`Datei zu groß — maximal ${SZE_UPLOAD_MAX_MB} MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const roh = String(reader.result || '');
      setDatei({
        name: f.name,
        typ: f.type,
        base64: roh.slice(roh.indexOf(',') + 1),
        kb: Math.round(f.size / 1024)
      });
    };
    reader.onerror = () => setFehler('Datei konnte nicht gelesen werden.');
    reader.readAsDataURL(f);
  };

  const analysiere = async () => {
    if (!datei) return;
    setLaeuft(true);
    setFehler('');
    try {
      const antwort = await fetch('/api/pro/bilanz-vollausbau/sze-analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateiTyp: datei.typ,
          dateiBase64: datei.base64,
          dateiName: datei.name
        })
      });
      const json = await antwort.json();
      if (!antwort.ok) {
        setFehler(json?.error || 'Auswertung fehlgeschlagen.');
        return;
      }
      setErgebnis(json.ergebnis);
    } catch {
      setFehler('Auswertung nicht erreichbar.');
    } finally {
      setLaeuft(false);
    }
  };

  // Ergebnis in die verknüpfte Grundschuld übernehmen
  const uebernehmen = () => {
    if (!ergebnis || gsId === '') return;
    const index = grundschulden.findIndex((g) => String(g?.id) === String(gsId));
    if (index < 0) return;
    if (ergebnis.typ !== 'unklar') aendere(`${P}.grundschulden.${index}.szTyp`, ergebnis.typ);
    aendere(`${P}.grundschulden.${index}.szVorhanden`, true);
    aendere(`${P}.grundschulden.${index}.szAnalyseKi`, {
      typ: ergebnis.typ,
      sicherheit: ergebnis.sicherheit,
      schluesselklausel: ergebnis.schluesselklausel,
      empfehlung: ergebnis.empfehlung,
      datum: ergebnis.datum ?? '',
      vertragspartner: ergebnis.vertragspartner ?? '',
      geprueftAm: new Date().toISOString().slice(0, 10)
    });
  };

  const exportiereEasyDocs = async () => {
    if (!ergebnis || !fallId) return;
    const gs = grundschulden.find((g) => String(g?.id) === String(gsId));
    try {
      const antwort = await fetch('/api/pro/bilanz-vollausbau/easydocs-eintrag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fallId,
          grundschuldId: gsId || undefined,
          glaeubiger: gs?.glaeubigerName ?? '',
          ergebnis
        })
      });
      if (antwort.ok) setExportiert(true);
      else setFehler('Dokumenteintrag konnte nicht gespeichert werden.');
    } catch {
      setFehler('Dokumenteintrag konnte nicht gespeichert werden.');
    }
  };

  const banner = ergebnis ? (SZE_BANNER[ergebnis.typ] ?? SZE_BANNER.unklar) : null;
  const konfidenz = ergebnis ? (SZE_KONFIDENZ[ergebnis.sicherheit] ?? 30) : 0;

  return (
    <Dialog open={!!offen} onClose={schliessen} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle
        sx={{
          background: FARBE.primaer,
          color: '#fff',
          fontSize: 15,
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center'
        }}
      >
        Sicherungszweckerklärung prüfen
        <IconButton size="small" sx={{ ml: 'auto', color: '#fff' }} onClick={schliessen}>
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {/* ⓘ bewusst hier und NICHT im DialogTitle: der Titel steht auf dem
            blauen Gradient, dort wäre das #0177b3-Icon unsichtbar. */}
        <Typography fontSize={14} fontWeight={700} color="text.secondary" mb={0.75}>
          Umfang der Sicherung
          <InfoTip text={INFO_SZE} />
        </Typography>
        <Stack direction="row" gap={1.5} flexWrap="wrap" mb={2}>
          <Box
            flex={1}
            minWidth={240}
            p="10px 12px"
            borderRadius="7px"
            bgcolor={SZE_STIL.eng.bg}
            border={`1px solid ${SZE_STIL.eng.border}`}
          >
            <Typography fontSize={14} fontWeight={700} color={SZE_STIL.eng.text}>
              ✓ {SZE_STIL.eng.label}
            </Typography>
            <Typography fontSize={13.5} color={SZE_STIL.eng.text}>
              {ERKLAER_ENG}
            </Typography>
          </Box>
          <Box
            flex={1}
            minWidth={240}
            p="10px 12px"
            borderRadius="7px"
            bgcolor={SZE_STIL.weit.bg}
            border={`1px solid ${SZE_STIL.weit.border}`}
          >
            <Typography fontSize={14} fontWeight={700} color={SZE_STIL.weit.text}>
              ⚠ {SZE_STIL.weit.label}
            </Typography>
            <Typography fontSize={13.5} color={SZE_STIL.weit.text}>
              {SZE_WEIT_WARNUNG}
            </Typography>
          </Box>
        </Stack>

        {/* Uploadzone */}
        <Box
          onDragOver={(ev) => ev.preventDefault()}
          onDrop={(ev) => {
            ev.preventDefault();
            ladeDatei(ev.dataTransfer?.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          sx={{
            border: '2px dashed #93c5fd',
            borderRadius: '10px',
            bgcolor: 'var(--ef-ton-blau)',
            p: 3,
            textAlign: 'center',
            cursor: 'pointer',
            mb: 1.5
          }}
        >
          <Icon icon="tabler:file-upload" width={28} color={FARBE.primaer} />
          <Typography fontSize={14} fontWeight={700} mt={0.5}>
            Sicherungszweckerklärung hier ablegen oder klicken
          </Typography>
          <Typography fontSize={14} color="text.secondary">
            PDF, JPG oder PNG · maximal {SZE_UPLOAD_MAX_MB} MB
          </Typography>
          {datei ? (
            <Chip
              size="small"
              sx={{ mt: 1 }}
              label={`${datei.name} · ${datei.kb} KB`}
              onDelete={(ev) => {
                ev.stopPropagation();
                setDatei(null);
                setErgebnis(null);
              }}
            />
          ) : null}
          <input
            ref={inputRef}
            type="file"
            hidden
            accept={SZE_UPLOAD_MIME.join(',')}
            onChange={(ev) => ladeDatei(ev.target.files?.[0])}
          />
        </Box>

        <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="center" mb={1.5}>
          <TextField
            select
            size="small"
            label="Mit Grundschuld verknüpfen"
            value={gsId}
            sx={{ minWidth: 280 }}
            onChange={(ev) => setGsId(ev.target.value)}
          >
            <MenuItem value="">
              <em>— keine Verknüpfung —</em>
            </MenuItem>
            {grundschulden.map((gs) => (
              <MenuItem key={gs?.id} value={gs?.id}>
                {gs?.glaeubigerName || 'Gläubiger offen'} · {euroK(gs?.betrag)}
                {gs?.rang ? ` · ${gs.rang}. Rang` : ''}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            disabled={!datei || laeuft}
            onClick={analysiere}
            sx={{ textTransform: 'none' }}
            startIcon={<Icon icon="tabler:sparkles" />}
          >
            {laeuft ? 'Auswertung läuft …' : 'Dokument auswerten'}
          </Button>
        </Stack>
        {laeuft ? <LinearProgress sx={{ mb: 1.5 }} /> : null}
        {fehler ? <HinweisBox farbe="kritisch">{fehler}</HinweisBox> : null}

        {/* Ergebnisbanner */}
        {ergebnis ? (
          <Box
            bgcolor={banner.bg}
            border={`1px solid ${banner.border}`}
            borderRadius="8px"
            p="12px 14px"
            mb={1.5}
          >
            <Typography fontSize={13.5} fontWeight={800} color={banner.text}>
              {banner.label}
            </Typography>
            <Typography fontSize={13.5} color={banner.text} mb={1}>
              {ergebnis.kurzbegruendung}
            </Typography>

            <Typography fontSize={14} fontWeight={700} color={banner.text}>
              Konfidenz: {ergebnis.sicherheit} ({konfidenz} %)
            </Typography>
            <Box height={7} borderRadius="4px" bgcolor="var(--ef-flaeche-stark)" overflow="hidden" mb={1.5}>
              <Box height="100%" width={`${konfidenz}%`} bgcolor={banner.text} />
            </Box>

            {ergebnis.schluesselklausel ? (
              <Box
                borderLeft={`3px solid ${banner.text}`}
                pl={1.5}
                py={0.5}
                mb={1}
                bgcolor="rgba(255,255,255,.6)"
              >
                <Typography fontSize={13.5} fontStyle="italic" color={banner.text}>
                  „{ergebnis.schluesselklausel}"
                </Typography>
              </Box>
            ) : null}

            {ergebnis.empfehlung ? (
              <Typography fontSize={13.5} color={banner.text} mb={0.5}>
                <b>Empfehlung:</b> {ergebnis.empfehlung}
              </Typography>
            ) : null}
            {ergebnis.handlungsbedarf ? (
              <Typography fontSize={13.5} fontWeight={700} color="var(--ef-ton-text-rot)" mb={0.5}>
                ⚠ Handlungsbedarf: {ergebnis.handlungstext || 'siehe Empfehlung'}
              </Typography>
            ) : null}
            <Typography fontSize={14} color={banner.text}>
              {[
                ergebnis.datum ? `Dokumentdatum: ${ergebnis.datum}` : '',
                ergebnis.vertragspartner ? `Vertragspartner: ${ergebnis.vertragspartner}` : ''
              ]
                .filter(Boolean)
                .join(' · ')}
            </Typography>
            {(ergebnis.zusatzhinweise ?? []).map((h, i) => (
              <Typography key={i} fontSize={14} color={banner.text}>
                • {h}
              </Typography>
            ))}

            <Stack direction="row" gap={1} mt={1.5} flexWrap="wrap">
              <Button
                size="small"
                variant="contained"
                disabled={gsId === ''}
                onClick={uebernehmen}
                sx={{ textTransform: 'none' }}
              >
                In Grundschuld übernehmen
              </Button>
              <Button
                size="small"
                variant="outlined"
                disabled={!fallId || exportiert}
                onClick={exportiereEasyDocs}
                sx={{ textTransform: 'none' }}
              >
                {exportiert ? 'Als Dokumenteintrag gespeichert' : 'Als Dokumenteintrag ablegen'}
              </Button>
            </Stack>
          </Box>
        ) : null}

        <HinweisBox farbe="info">{SZE_KI_DISCLAIMER}</HinweisBox>

        {/* Statusliste aller Grundschulden */}
        <Typography fontSize={14} fontWeight={800} mt={2} mb={1}>
          SZE-Status aller erfassten Grundschulden
        </Typography>
        {grundschulden.length === 0 ? (
          <Typography fontSize={14} color="text.secondary">
            Noch keine Grundschulden erfasst.
          </Typography>
        ) : (
          grundschulden.map((gs, i) => (
            <Stack
              key={gs?.id ?? i}
              direction="row"
              alignItems="center"
              gap={1}
              py={0.75}
              borderBottom="1px solid #F3F4F6"
              flexWrap="wrap"
              sx={{ cursor: 'pointer' }}
              onClick={() => setGsId(gs?.id ?? '')}
            >
              <Typography fontSize={14}>
                {gs?.glaeubigerName || 'Gläubiger offen'} · {euroK(gs?.betrag)}
              </Typography>
              <Box ml="auto" />
              <Chip
                size="small"
                label={gs?.szTyp === 'weit' ? '⚠ Weite SZE' : '✓ Enge SZE'}
                sx={{
                  fontSize: 14,
                  color: gs?.szTyp === 'weit' ? SZE_STIL.weit.text : SZE_STIL.eng.text,
                  bgcolor: gs?.szTyp === 'weit' ? SZE_STIL.weit.bg : SZE_STIL.eng.bg
                }}
              />
              <Chip
                size="small"
                label={gs?.szVorhanden ? 'Dokument vorhanden' : 'Dokument fehlt'}
                color={gs?.szVorhanden ? 'success' : 'error'}
                variant="outlined"
                sx={{ fontSize: 14 }}
              />
              {gs?.szAnalyseKi ? (
                <Chip size="small" label="KI-geprüft" sx={{ fontSize: 14 }} />
              ) : null}
            </Stack>
          ))
        )}
      </DialogContent>
    </Dialog>
  );
}

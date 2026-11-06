// ─────────────────────────────────────────────────────────────────────────────
// „Export zu Prohyp" — Gegenstück zu ExportToEuropace.jsx im selben Aktionsmenü
// (Fallliste newApplicants.jsx und Vorgang easybaufi/[id]).
//
// Auftrag (verbatim): „bitte hier und im vorgang dann export zu prohyp
// hinzufügen unter export zu europace2".
//
// Gemappt wird gegen den PRO-Fall, nicht gegen Klassik (Entscheidung Martin,
// 06.08.2026): eHyps MortgageIntentDataWrite verlangt Haushalt, Güterstand,
// Beamtenstatus, Steuer-ID und Kindergeld-Zuordnung — Felder, die nur die
// Pro-Akte in der easyhypo-Mongo führt. Die Route löst die EasyFin-Kennung der
// Listenzeile über `Case.easyfinVorgaenge` auf den Pro-Fall auf; fehlt der,
// bricht sie mit Klartext ab, statt bei Prohyp eine leere Hülle anzulegen.
//
// TESTLAUF: Standard ist der ECHTE Vorgang (Martin 06.08.2026, verbatim:
// „und standartmäßig nicht als testfall sondern als livefall anlegen" —
// Entscheidung nach dem ersten produktiven Export; das anfängliche
// Testlauf-Sicherheitsnetz mit zweistufiger Bestätigung ist damit bewusst
// zurückgebaut). Der Testvorgang bleibt als Option per Schalter.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import { toast } from 'react-toastify';

import { ehypVorgangExportieren, ehypZugaengeListe } from '@/services/api/private/Ehyp';

/** Nur ein geprüfter Zugang kann fachlich schreiben — die Stufen kommen aus /api/ehyp/pruefung. */
const STUFE_TEXT = {
  vollstaendig: { farbe: 'success', text: 'Verbunden' },
  freischaltung: { farbe: 'warning', text: 'APIs offen' },
  anmeldung: { farbe: 'error', text: 'Anmeldung fehlgeschlagen' },
  zugangsdaten: { farbe: 'error', text: 'Zugangsdaten unvollständig' }
};

export default function ExportToProhyp({ application, close }) {
  const [zugaenge, setZugaenge] = useState([]);
  const [laedtZugaenge, setLaedtZugaenge] = useState(true);
  const [zugangId, setZugangId] = useState('');
  const [art, setArt] = useState('BAUFI');
  const [beraterId, setBeraterId] = useState('');
  const [testlauf, setTestlauf] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState('');
  const [ergebnis, setErgebnis] = useState(null);

  // Die Fallliste führt die EasyFin-_id als `id`/`_id` und die sichtbare
  // Fallnummer als `caseId`. Beide gehen mit — die Route probiert sie der Reihe
  // nach durch, weil je nach Aufrufer mal die eine, mal die andere fehlt.
  const fallId = String(application?.id ?? application?._id ?? '');
  const fallnummer = String(application?.caseId ?? '');

  useEffect(() => {
    let abgemeldet = false;
    ehypZugaengeListe()
      .then((d) => {
        if (abgemeldet || !d?.success) return;
        const liste = d.zugaenge || [];
        setZugaenge(liste);
        // Genau ein Zugang? Dann gibt es nichts zu wählen. Sonst zuerst einen
        // nachweislich verbundenen anbieten statt blind den ersten.
        const verbunden = liste.find((z) => z.letzteStufe === 'vollstaendig');
        if (liste.length === 1) setZugangId(liste[0]._id);
        else if (verbunden) setZugangId(verbunden._id);
      })
      .finally(() => {
        if (!abgemeldet) setLaedtZugaenge(false);
      });

    return () => {
      abgemeldet = true;
    };
  }, []);

  const zugang = zugaenge.find((z) => z._id === zugangId) || null;
  const plakette = zugang ? STUFE_TEXT[zugang.letzteStufe] : null;

  // Beraterkennung aus dem Zugang vorbelegen (nur solange das Feld leer ist —
  // eine Handeingabe gewinnt). Ohne advisorId verortet eHyp auf die FIRMA und
  // der Vorgang erscheint in keiner persönlichen Pipeline (104388865).
  useEffect(() => {
    if (zugang?.beraterId) {
      setBeraterId((vorher) => vorher || zugang.beraterId);
    }
  }, [zugangId]); // eslint-disable-line react-hooks/exhaustive-deps
  const bereit = Boolean(zugangId) && Boolean(fallId || fallnummer);

  async function exportieren() {
    setLaeuft(true);
    setFehler('');
    setErgebnis(null);
    try {
      const antwort = await ehypVorgangExportieren({
        zugangId,
        fallId,
        fallnummer,
        art,
        testlauf,
        beraterId: beraterId.trim()
      });
      if (!antwort?.success) throw new Error(antwort?.error || 'Export fehlgeschlagen');
      setErgebnis(antwort);
      if (antwort.datenFehler) {
        // Der Vorgang steht, nur die Fachdaten hakten. Das ist KEIN Erfolg im
        // Sinne von „fertig" — der Nutzer muss es sehen, sonst exportiert er
        // ein zweites Mal und legt einen Doppelvorgang an.
        toast.warning('Vorgang angelegt, Fachdaten wurden abgelehnt — Details im Formular.');
      } else {
        toast.success(
          testlauf ? 'Testvorgang bei Prohyp angelegt.' : 'Vorgang bei Prohyp angelegt und befüllt.'
        );
      }
    } catch (e) {
      setFehler(e?.message || 'unbekannter Fehler');
    } finally {
      setLaeuft(false);
    }
  }

  // ── Nach dem Export: Quittung statt leerem Formular ───────────────────────
  if (ergebnis) {
    return (
      <Box sx={{ p: 5 }}>
        <Alert severity={ergebnis.datenFehler ? 'warning' : 'success'} sx={{ mb: 4 }}>
          {ergebnis.testlauf ? 'Testvorgang' : 'Echter Vorgang'} angelegt.
        </Alert>

        <Stack spacing={2} sx={{ mb: 4 }}>
          <Zeile bezeichnung="eHyp-Vorgangsnummer" wert={ergebnis.vorgangId || '—'} />
          <Zeile bezeichnung="Referenz aus EasyFin" wert={ergebnis.externeId || '—'} />
          <Zeile bezeichnung="Pro-Fall" wert={ergebnis.proFall?.vorgangsnummer || '—'} />
          <Zeile
            bezeichnung="Übergebene Fachdaten"
            wert={`${ergebnis.personen} Person(en), ${ergebnis.objekte} Objekt(e)`}
          />
          <Zeile bezeichnung="Verortung" wert={ergebnis.platzierung} />
        </Stack>

        {ergebnis.datenFehler ? (
          <Alert severity="warning" sx={{ mb: 4, fontSize: 12.5 }}>
            Der Vorgang wurde angelegt, die Fachdaten hat eHyp aber abgelehnt:
            <br />
            <b>{ergebnis.datenFehler}</b>
            <br />
            Bitte NICHT erneut exportieren — sonst entsteht ein zweiter Vorgang. Die Daten lassen
            sich in eHyp nachtragen.
          </Alert>
        ) : null}

        <Stack direction="row" justifyContent="flex-end">
          <Button variant="contained" onClick={close} sx={{ textTransform: 'none' }}>
            Schließen
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        Fall <b>{fallnummer || fallId || '—'}</b> wird als Vorgang bei Prohyp/eHyp angelegt.
        Antragsteller, Kinder und Objekte kommen aus der <b>Pro-Akte</b> — dort liegen Haushalt,
        Güterstand und Beschäftigung, die eHyp verlangt.
      </Typography>

      {laedtZugaenge ? (
        <Stack direction="row" alignItems="center" gap={2} sx={{ mb: 4 }}>
          <CircularProgress size={16} />
          <Typography variant="body2">Zugänge werden geladen…</Typography>
        </Stack>
      ) : zugaenge.length === 0 ? (
        <Alert severity="warning" sx={{ mb: 4, fontSize: 12.5 }}>
          Es ist kein eHyp-Zugang hinterlegt. Unter Einstellungen → Integrationen → eHyp lassen sich
          Client-ID, Secret und Api-Key eintragen.
        </Alert>
      ) : (
        <FormControl fullWidth size="small" sx={{ mb: 4 }}>
          <InputLabel id="ehyp-zugang">eHyp-Zugang</InputLabel>
          <Select
            labelId="ehyp-zugang"
            label="eHyp-Zugang"
            value={zugangId}
            onChange={(e) => setZugangId(e.target.value)}
          >
            {zugaenge.map((z) => (
              <MenuItem key={z._id} value={z._id}>
                {z.label} · {z.umgebung}
                {z.firmenNr ? ` · Firma ${z.firmenNr}` : ''}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {plakette && plakette.farbe !== 'success' ? (
        <Alert severity="warning" sx={{ mb: 4, fontSize: 12.5 }}>
          Dieser Zugang wurde zuletzt als „{plakette.text}&ldquo; geprüft. Der Export kann deshalb
          scheitern — ein Verbindungstest in den Einstellungen schafft Klarheit.
        </Alert>
      ) : null}

      <Stack direction="row" spacing={3} sx={{ mb: 4 }}>
        <FormControl fullWidth size="small">
          <InputLabel id="ehyp-art">Vorgangsart</InputLabel>
          <Select
            labelId="ehyp-art"
            label="Vorgangsart"
            value={art}
            onChange={(e) => setArt(e.target.value)}
          >
            <MenuItem value="BAUFI">Baufinanzierung</MenuItem>
            <MenuItem value="BAUSPAR">Bausparen</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label="Beraterkennung (SR…)"
          value={beraterId}
          onChange={(e) => setBeraterId(e.target.value.toUpperCase().trim())}
          size="small"
          fullWidth
          helperText={
            beraterId
              ? 'Vorgang landet in der Pipeline dieses Beraters.'
              : 'Leer = wird automatisch über deine E-Mail ermittelt; ohne Treffer firmenweite Verortung.'
          }
        />
      </Stack>

      {/* Der Scharfschalter. Zwei Stufen sind Absicht: ein versehentlich
          umgelegter Schalter darf keinen echten Vorgang in der Prohyp-Pipeline
          erzeugen. */}
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 3, mb: 4 }}>
        <FormControlLabel
          control={<Switch checked={testlauf} onChange={(e) => setTestlauf(e.target.checked)} />}
          label={
            <Typography variant="body2">
              Als Testvorgang markieren (Standard: echter Vorgang)
            </Typography>
          }
        />
        {testlauf ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            Der Vorgang wird bei eHyp als Test gekennzeichnet und zählt nicht produktiv.
          </Typography>
        ) : null}
      </Box>

      {fehler ? (
        <Alert severity="error" sx={{ mb: 4, fontSize: 12.5 }}>
          {fehler}
        </Alert>
      ) : null}

      <Stack direction="row" spacing={3} justifyContent="flex-end" alignItems="center">
        {zugang ? (
          <Chip
            size="small"
            color={plakette?.farbe || 'default'}
            label={plakette?.text || 'ungeprüft'}
            sx={{ borderRadius: '5px', mr: 'auto' }}
          />
        ) : null}
        <Button onClick={close} disabled={laeuft} sx={{ textTransform: 'none' }}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          onClick={exportieren}
          disabled={laeuft || !bereit}
          startIcon={laeuft ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ textTransform: 'none' }}
        >
          {laeuft ? 'Überträgt…' : testlauf ? 'Testvorgang anlegen' : 'Vorgang bei Prohyp anlegen'}
        </Button>
      </Stack>
    </Box>
  );
}

/** Beschriftete Zeile der Export-Quittung. */
function Zeile({ bezeichnung, wert }) {
  return (
    <Stack direction="row" justifyContent="space-between" gap={4}>
      <Typography variant="body2" color="text.secondary">
        {bezeichnung}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500, textAlign: 'right' }}>
        {wert}
      </Typography>
    </Stack>
  );
}

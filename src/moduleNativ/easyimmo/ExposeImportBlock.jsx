// ─────────────────────────────────────────────────────────────────────────────
// Exposé-Import im Immobilien-Reiter der Pro-Akte.
//
// AUFTRAG (Martin, 18.08.2026): „im immobilienreiter easybaufi soll direkt eine
// scoutid oder immowelt id oder ebaykleinanzeigen id oder website eingegeben
// werden, sodass das expose direkt mit der Immobilieneingabe gematcht wird.
// dabei soll direkt automatisch ein eigenes Immobilienprojekt in EasyImmo
// daraus erzeugt werden. sodass immer eine Kopie des Projektes in easybaufi
// verfügbar ist. mit einem fertigen Expose."
//
// ABLAUF
//   1. Id/Link eingeben → POST /api/easyimmo/expose-import
//   2. Gefundene Eckdaten füllen NUR LEERE Felder des Reiters
//      (exposeQuelle.nurLeereFelder); Abweichungen werden angezeigt, nicht
//      überschrieben — Martins Entscheidung 18.08.2026.
//   3. Direkt danach entsteht das EasyImmo-Objekt (objektAnlegen) und wird im
//      Fall vermerkt: proAnalyse.objekt.easyImmo.{objektId, immoNr, quelle}.
//      Damit hängt an jedem Fall eine eigene Objektakte mit Exposé.
//   4. Exposé-PDF ist sofort erzeugbar (exposePdfErstellen — dieselbe Erzeugung
//      wie im EasyImmo-Modul, es wird nichts nachgebaut).
//
// Sperrt ein Portal den Abruf (ImmobilienScout24, Immowelt), sagt der Block das
// offen und bietet den Einwurf an: Exposé-PDF oder Text → KI-Auslese.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

import { liesPfad } from '../../pro/native/feldWerkzeuge';
import { objektAnlegen } from './datenquelle';
import { bearerKopf } from './suiteToken';
import {
  PORTAL_LABEL,
  erkenneQuelle,
  exposeNachEasyImmo,
  exposeNachEp2,
  nurLeereFelder
} from './exposeQuelle';

const FELD_LABEL = {
  'financeObject.immobilie.address.street': 'Straße',
  'financeObject.immobilie.address.houseNo': 'Nr.',
  'financeObject.immobilie.address.plz': 'PLZ',
  'financeObject.immobilie.address.ort': 'Ort',
  'financeObject.immobilie.typ.@type': 'Art der Immobilie',
  'financeObject.immobilie.typ.building.constructionYear': 'Baujahr',
  'financeObject.immobilie.typ.building.use.reside.totalArea': 'Wohnfläche',
  'financeObject.immobilie.plotArea': 'Grundstücksgröße',
  'financeRequirement.purchasePrice': 'Kaufpreis'
};

const dateiLesen = (datei) =>
  new Promise((fertig, fehlgeschlagen) => {
    const leser = new FileReader();
    leser.onload = () => fertig(String(leser.result).split(',')[1] || '');
    leser.onerror = () => fehlgeschlagen(new Error('Datei konnte nicht gelesen werden'));
    leser.readAsDataURL(datei);
  });

function ExposeImportBlock({ daten, aendere }) {
  const [eingabe, setEingabe] = useState('');
  const [portalWahl, setPortalWahl] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnis, setErgebnis] = useState(null);
  const [einwurfText, setEinwurfText] = useState('');

  const vermerk = liesPfad(daten, 'proAnalyse.objekt.easyImmo') || null;

  // Exposé-Werte in den Reiter übernehmen — nur leere Felder.
  const uebernehmen = (expose) => {
    const { setzen, abweichend } = nurLeereFelder(exposeNachEp2(expose), daten, liesPfad);
    setzen.forEach((v) => aendere(v.pfad, v.wert));

    return { setzen, abweichend };
  };

  // EasyImmo-Objekt anlegen und im Fall vermerken.
  const easyImmoAnlegen = async (expose, quelle) => {
    const objekt = await objektAnlegen(
      exposeNachEasyImmo(expose, { ...quelle, abgerufenAm: new Date().toISOString() })
    );
    const vermerkNeu = {
      objektId: objekt?._id || objekt?.id || '',
      immoNr: objekt?.immoNr || '',
      portal: quelle?.portal || '',
      quellId: quelle?.id || '',
      url: quelle?.url || '',
      angelegtAm: new Date().toISOString()
    };
    aendere('proAnalyse.objekt.easyImmo', vermerkNeu);

    return { objekt, vermerkNeu };
  };

  const holen = async ({ text = '', datei = null } = {}) => {
    const vorpruefung = erkenneQuelle(eingabe, portalWahl);
    if (!text && !datei && vorpruefung.fehler) {
      toast.error(vorpruefung.fehler);

      return;
    }

    setLaeuft(true);
    try {
      // Die Route ist fail-closed (401 ohne Suite-Sitzung) — Bearer wie in
      // datenquelle.js mitgeben, sonst endet jeder Import in „Nicht angemeldet".
      const antwort = await fetch('/api/easyimmo/expose-import', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...bearerKopf() },
        body: JSON.stringify({ eingabe, portalWahl, text, datei })
      });
      const j = await antwort.json();
      if (!antwort.ok) throw new Error(j?.error || 'Import fehlgeschlagen');

      const expose = j.expose || {};
      const gefunden = Object.keys(expose).length;

      if (!gefunden) {
        setErgebnis({ ...j, setzen: [], abweichend: [], leer: true });

        return;
      }

      const { setzen, abweichend } = uebernehmen(expose);

      let angelegt = null;
      try {
        angelegt = await easyImmoAnlegen(expose, j.quelle);
      } catch (fehler) {
        toast.error(`EasyImmo-Objekt nicht angelegt: ${fehler.message}`);
      }

      setErgebnis({
        ...j,
        setzen,
        abweichend,
        angelegt: angelegt?.vermerkNeu || null,
        objekt: angelegt?.objekt || null
      });
      toast.success(
        `${setzen.length} Feld(er) aus dem Exposé übernommen${angelegt ? ' · EasyImmo-Objekt angelegt' : ''}`
      );
    } catch (fehler) {
      toast.error(fehler.message);
    } finally {
      setLaeuft(false);
    }
  };

  const dateiEinwerfen = async (event) => {
    const datei = event.target.files?.[0];
    event.target.value = '';
    if (!datei) return;
    try {
      const base64 = await dateiLesen(datei);
      await holen({ datei: { name: datei.name, mediaType: datei.type, base64 } });
    } catch (fehler) {
      toast.error(fehler.message);
    }
  };

  const exposePdf = async () => {
    if (!ergebnis?.objekt) return;
    try {
      const { exposePdfErstellen } = await import('./exposePdf');
      await exposePdfErstellen(ergebnis.objekt);
    } catch (fehler) {
      toast.error(`Exposé-PDF fehlgeschlagen: ${fehler.message}`);
    }
  };

  return (
    <Box sx={{ background: 'var(--ef-karte)', p: 2, borderRadius: 1, mb: 2 }}>
      <Stack direction="row" alignItems="center" gap={1} mb={1}>
        <Icon icon="tabler:file-search" width={18} />
        <Typography fontSize={14} fontWeight={600}>
          Exposé übernehmen
        </Typography>
        {vermerk?.objektId ? (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            label={`EasyImmo-Objekt ${vermerk.immoNr || vermerk.objektId.slice(-6)}`}
          />
        ) : null}
      </Stack>
      <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
        ScoutID, Immowelt-Id, Kleinanzeigen-Nummer oder Link einfügen — die Eckdaten füllen die noch
        leeren Felder und es entsteht automatisch ein eigenes EasyImmo-Objekt mit Exposé.
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} gap={1.5} alignItems="flex-start">
        <TextField
          size="small"
          fullWidth
          label="Objekt-Id oder Exposé-Link"
          placeholder="z. B. 156789012 oder https://www.immobilienscout24.de/expose/156789012"
          value={eingabe}
          onChange={(e) => setEingabe(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !laeuft) holen();
          }}
        />
        <TextField
          select
          size="small"
          label="Portal"
          sx={{ minWidth: 190 }}
          value={portalWahl}
          onChange={(e) => setPortalWahl(e.target.value)}
        >
          <MenuItem value="">Automatisch erkennen</MenuItem>
          {Object.entries(PORTAL_LABEL).map(([wert, label]) => (
            <MenuItem key={wert} value={wert}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant="contained"
          size="small"
          disabled={laeuft}
          onClick={() => holen()}
          sx={{ textTransform: 'initial', whiteSpace: 'nowrap', mt: { md: 0.5 } }}
          startIcon={laeuft ? <CircularProgress size={14} /> : <Icon icon="tabler:download" />}
        >
          Exposé holen
        </Button>
      </Stack>

      {ergebnis ? (
        <Box mt={2}>
          {ergebnis.blockiert || ergebnis.leer ? (
            <Alert severity="warning" sx={{ fontSize: 13.5, mb: 1 }}>
              {ergebnis.error || 'Aus der Seite ließen sich keine Eckdaten lesen.'}
              <br />
              {ergebnis.hinweis}
            </Alert>
          ) : (
            <Alert severity="success" sx={{ fontSize: 13.5, mb: 1 }}>
              {ergebnis.setzen.length} leere Feld(er) befüllt
              {ergebnis.abweichend.length
                ? ` · ${ergebnis.abweichend.length} Abweichung(en) NICHT überschrieben`
                : ''}
              {ergebnis.weg === 'ki' ? ' · ausgelesen aus dem eingeworfenen Exposé' : ''}
              <br />
              {ergebnis.hinweis}
            </Alert>
          )}

          {ergebnis.setzen?.length ? (
            <Typography fontSize={13.5} mb={0.5}>
              <b>Übernommen:</b>{' '}
              {ergebnis.setzen.map((v) => `${FELD_LABEL[v.pfad] || v.pfad}: ${v.wert}`).join(' · ')}
            </Typography>
          ) : null}

          {ergebnis.abweichend?.length ? (
            <Typography fontSize={13.5} color="warning.main" mb={0.5}>
              <b>Abweichend (erfasster Wert bleibt):</b>{' '}
              {ergebnis.abweichend
                .map((v) => `${FELD_LABEL[v.pfad] || v.pfad}: ${v.bestand} ≠ Exposé ${v.wert}`)
                .join(' · ')}
            </Typography>
          ) : null}

          {ergebnis.angelegt ? (
            <Stack direction="row" gap={1} alignItems="center" mt={1} flexWrap="wrap">
              <Chip
                size="small"
                color="success"
                icon={<Icon icon="tabler:building-estate" width={14} />}
                label={`EasyImmo-Objekt ${ergebnis.angelegt.immoNr || 'angelegt'}`}
              />
              <Button
                size="small"
                variant="outlined"
                sx={{ textTransform: 'initial' }}
                onClick={exposePdf}
              >
                Exposé-PDF öffnen
              </Button>
              <Button
                size="small"
                variant="text"
                sx={{ textTransform: 'initial' }}
                href="/pro/easyimmo"
                target="_blank"
              >
                In EasyImmo öffnen
              </Button>
            </Stack>
          ) : null}

          {(ergebnis.blockiert || ergebnis.leer) && (
            <Box mt={1.5}>
              <Stack direction="row" gap={1} alignItems="center" mb={1}>
                <Button
                  component="label"
                  size="small"
                  variant="outlined"
                  disabled={laeuft}
                  sx={{ textTransform: 'initial' }}
                  startIcon={<Icon icon="tabler:upload" />}
                >
                  Exposé-PDF einwerfen
                  <input
                    type="file"
                    hidden
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    onChange={dateiEinwerfen}
                  />
                </Button>
                <Typography fontSize={13.5} color="text.secondary">
                  oder Exposé-Text einfügen:
                </Typography>
              </Stack>
              <TextField
                size="small"
                fullWidth
                multiline
                minRows={3}
                placeholder="Exposé-Text aus dem Portal hier einfügen …"
                value={einwurfText}
                onChange={(e) => setEinwurfText(e.target.value)}
              />
              <Button
                size="small"
                variant="contained"
                disabled={laeuft || !einwurfText.trim()}
                sx={{ textTransform: 'initial', mt: 1 }}
                onClick={() => holen({ text: einwurfText })}
              >
                Text auslesen
              </Button>
            </Box>
          )}
        </Box>
      ) : null}
    </Box>
  );
}

export default ExposeImportBlock;

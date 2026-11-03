// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — VORGANGSAKTE.
//
// Auftrag Martin 25.08.2026: „easymod komplett nach dem Vorbild von easybaufi
// umsetzen". Das Vorbild ist src/pages/easybaufi/[id]/index.jsx:
//
//   Aktenleiste   ‹ EasyMod · Fallname · Chips (Vorgangsnr., Zweck, Phase) ·
//                 Kennzahlen rechts · [Klassisch | Pro] · Aktionsmenü
//   KLASSISCH     Reiterleiste + Seitenpanel        (./AkteKlassik)
//   PRO           Bereichsnavigation + alle Felder  (./AktePro)
//
// Damit schließt sich die Lücke, die die Fallübersicht seit dem 07.08.2026
// offen ließ („Die EasyMod-Vorgangsakte folgt" — Snackbar in Modul.jsx).
//
// PERSISTENZ: der Arbeitsstand geht entprellt nach Case.workflowState.easymod
// (PUT cases/:id/mod-daten, eigener Teilpfad neben easybiz — siehe
// datenzugriff.server.js). Kein Speichern-Knopf und kein beforeunload-Warner:
// gespeichert wird beim Verlassen des Felds, wie in den übrigen Nativ-Modulen.
//
// EINE RECHNUNG FÜR ALLES: Bedarf und Trefferliste entstehen HIER und werden
// nach unten gereicht. Zwei getrennte Rechnungen wären zwei Wahrheiten — die
// Selbstauskunft hielte den Überschuss dann gegen eine Rate, die die
// Angebotsliste so nie gezeigt hat (dieselbe Begründung wie in Modul.jsx).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import AkteKlassik from './AkteKlassik';
import AktePro from './AktePro';
import { FARBEN } from './konstanten';
import { formatMoney } from './formatierung';
import {
  akteAusStand,
  bedarfDerAkte,
  fallNameAusAkte,
  objektAnschrift,
  widgetEingabe
} from './akteFelder';
import { trefferliste } from './rechenkern';
import { PIPELINE_JE_MODUL } from '@/moduleNativ/fallansicht/pipelineKatalog';
import {
  aktualisiereVorgang,
  holeVorgang,
  speichereModDaten
} from '@/moduleNativ/easybiz/datenquelle';
import FallDropZone from '@/views/components/easydocs/FallDropZone';

/** Entprellung des Autosaves — wie in EasyBiz (VorgangDetail dort: 900 ms). */
const SPEICHER_VERZOEGERUNG_MS = 900;

const MOD_SPALTEN = PIPELINE_JE_MODUL.mod;

/** Beschriftung einer Case-Phase im EasyMod-Wortlaut (Pipeline-Katalog). */
function phasenLabel(stage) {
  return MOD_SPALTEN.find((s) => s.stage === stage)?.label ?? '—';
}

/**
 * @param {object}   p
 * @param {string}   p.id          Case-Id
 * @param {Function} p.onZurueck   zurück zur Fallliste
 * @param {object[]} p.tarife      normalisierte EasyMod-Tarife (aus dem Modul)
 * @param {object[]} p.blankoProdukte
 * @param {Function} p.onPraesentieren
 */
export default function VorgangDetail({
  id,
  onZurueck,
  tarife = [],
  blankoProdukte = [],
  wegWahl,
  onWeg,
  onAnfrage,
  onPraesentieren,
  onMeldung
}) {
  const [vorgang, setzeVorgang] = React.useState(null);
  const [akte, setzeAkte] = React.useState(() => akteAusStand(null));
  const [ansicht, setzeAnsicht] = React.useState('klassisch');
  const [laedt, setzeLaedt] = React.useState(true);
  const [fehler, setzeFehler] = React.useState('');
  const [menue, setzeMenue] = React.useState(null);

  const bereit = React.useRef(false);
  const timer = React.useRef();

  /* ── Laden ──────────────────────────────────────────────────────────────── */
  React.useEffect(() => {
    let abgebrochen = false;
    bereit.current = false;
    setzeLaedt(true);
    holeVorgang(id)
      .then((d) => {
        if (abgebrochen) return;
        setzeVorgang(d);
        setzeAkte(akteAusStand(d?.modDaten));
        setzeFehler('');
      })
      .catch((e) => {
        if (!abgebrochen) setzeFehler(`Vorgang konnte nicht geladen werden: ${e.message}`);
      })
      .finally(() => {
        if (abgebrochen) return;
        setzeLaedt(false);
        // Erst nach dem Laden darf der Autosave anspringen — sonst überschriebe
        // der Startzustand den gespeicherten Stand.
        bereit.current = true;
      });

    return () => {
      abgebrochen = true;
      clearTimeout(timer.current);
    };
  }, [id]);

  /* ── Autosave (entprellt) ───────────────────────────────────────────────── */
  React.useEffect(() => {
    if (!bereit.current || !id) return undefined;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      speichereModDaten(id, akte).catch(() =>
        onMeldung?.('Arbeitsstand konnte nicht gespeichert werden', 'error')
      );
    }, SPEICHER_VERZOEGERUNG_MS);

    return () => clearTimeout(timer.current);
  }, [akte, id, onMeldung]);

  /* ── Abgeleitete Größen — EINE Rechnung für alle Ansichten ──────────────── */
  const bedarf = React.useMemo(() => bedarfDerAkte(akte), [akte]);
  const treffer = React.useMemo(() => trefferliste(tarife, widgetEingabe(akte)), [tarife, akte]);

  const name = React.useMemo(() => fallNameAusAkte(akte, vorgang), [akte, vorgang]);

  /*
   * Kundenpräsentation: die Eingabe der AKTE mitgeben. Ohne sie fiele das
   * Modul auf die Eingabe der fallosen Schnellberatung zurück — in der
   * Präsentation stünden dann Betrag und Laufzeit eines fremden Gesprächs.
   */
  const praesentiere = React.useCallback(
    (angebote) => onPraesentieren?.(angebote, widgetEingabe(akte)),
    [onPraesentieren, akte]
  );

  /** Phase wechseln (PATCH stage) — dieselben Werte wie das Pipeline-Brett. */
  async function phaseWechseln(stage) {
    setzeMenue(null);
    try {
      const neu = await aktualisiereVorgang(id, { stage });
      setzeVorgang((v) => ({ ...v, ...neu }));
      onMeldung?.(`Phase gesetzt: ${phasenLabel(stage)}`);
    } catch (e) {
      onMeldung?.(`Phase konnte nicht gespeichert werden: ${e.message}`, 'error');
    }
  }

  /**
   * Kopfdaten des Vorgangs aus der Akte nachziehen: Fallname und Objektadresse
   * stehen am Case (Fallliste, Pipeline, globale Suche lesen von dort). Ohne
   * diesen Abgleich hieße der Vorgang in der Liste weiter „Neuer Vorgang",
   * während die Akte längst einen Antragsteller trägt.
   */
  async function kopfdatenUebernehmen() {
    setzeMenue(null);
    const adresse = objektAnschrift(akte);
    try {
      const neu = await aktualisiereVorgang(id, {
        name,
        ...(adresse ? { adresse } : {})
      });
      setzeVorgang((v) => ({ ...v, ...neu }));
      onMeldung?.('Vorgangskopf aktualisiert.');
    } catch (e) {
      onMeldung?.(`Vorgangskopf konnte nicht aktualisiert werden: ${e.message}`, 'error');
    }
  }

  if (laedt) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (fehler) {
    return (
      <Box>
        <Button onClick={onZurueck} sx={{ textTransform: 'none', mb: 1.5 }}>
          ‹ EasyMod
        </Button>
        <Alert severity="error">{fehler}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Dateien auf den Vorgang ziehen → EasyDocs-Eingangskorb des verknüpften
          EasyFin-Falls (Martin 30.09.2026); ohne Verknüpfung klarer Hinweis. */}
      <FallDropZone
        modul="mod"
        vorgang={vorgang}
        onMeldung={(text, art) => onMeldung?.(text, art === 'ok' ? undefined : 'error')}
      />
      {/* ── Aktenleiste ─────────────────────────────────────────────────── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 2,
          flexWrap: 'wrap',
          pb: 1.5,
          mb: 2,
          borderBottom: `1px solid ${FARBEN.rahmen}`
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" alignItems="center" gap={1.25} flexWrap="wrap">
            <Button
              size="small"
              onClick={onZurueck}
              sx={{ textTransform: 'none', fontSize: 12.5, color: 'text.secondary', minWidth: 0 }}
            >
              ‹ EasyMod
            </Button>
            <Typography sx={{ fontSize: 18, fontWeight: 800 }}>{name}</Typography>
            <Chip
              size="small"
              label={vorgang?.vorgangsnummer}
              sx={{ height: 24, fontSize: 12.5, fontFamily: 'inherit' }}
            />
            {vorgang?.zweck ? (
              <Chip size="small" label={vorgang.zweck} sx={{ height: 24, fontSize: 12.5 }} />
            ) : null}
            <Chip
              size="small"
              label={phasenLabel(vorgang?.stage)}
              sx={{
                height: 20,
                fontSize: 12.5,
                fontWeight: 700,
                color: '#fff',
                bgcolor:
                  MOD_SPALTEN.find((s) => s.stage === vorgang?.stage)?.farbe ?? FARBEN.primaer
              }}
            />
          </Stack>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>
            {`Modernisierungsdarlehen (blanko) · Erfassung: ${
              vorgang?.createdAt ? new Date(vorgang.createdAt).toLocaleDateString('de-DE') : '–'
            }`}
            {objektAnschrift(akte) ? ` · ${objektAnschrift(akte)}` : ''}
          </Typography>
        </Box>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" gap={2.5} flexWrap="wrap" alignItems="center">
          {[
            { l: 'Bedarf', v: formatMoney(bedarf.bedarf) },
            {
              l: 'Beste Rate',
              v: treffer.length
                ? formatMoney(Math.min(...treffer.map((t) => t.monthlyPayment)))
                : '–'
            },
            { l: 'Angebote', v: String(treffer.length) },
            { l: 'Bearbeiter', v: vorgang?.bearbeiter || '–' }
          ].map((m) => (
            <Box key={m.l}>
              <Typography
                sx={{ fontSize: 12, color: 'text.secondary' }}
              >
                {m.l}
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{m.v}</Typography>
            </Box>
          ))}

          {/* Klassisch/Pro — Bauform aus der EasyBaufi-Aktenleiste. Kein
              Speicher-Zwischenschritt nötig: beide Ansichten schreiben in
              denselben State, der Autosave läuft ohnehin entprellt. */}
          <ToggleButtonGroup
            value={ansicht}
            exclusive
            size="small"
            color="primary"
            aria-label="Fall-Ansicht"
            onChange={(_e, neu) => {
              if (neu !== 'klassisch' && neu !== 'pro') return;
              setzeAnsicht(neu);
            }}
          >
            <ToggleButton value="klassisch" sx={{ px: 2.5, textTransform: 'none' }}>
              Klassisch
            </ToggleButton>
            <ToggleButton value="pro" sx={{ px: 2.5, textTransform: 'none', gap: 1 }}>
              Pro
              <Chip label="Pro" size="small" color="primary" sx={{ pointerEvents: 'none' }} />
            </ToggleButton>
          </ToggleButtonGroup>

          <Button
            size="small"
            variant="outlined"
            onClick={(e) => setzeMenue(e.currentTarget)}
            sx={{ textTransform: 'none', minWidth: 0, px: 1.25 }}
            aria-label="Aktionen"
          >
            <Icon icon="tabler:dots-vertical" width={18} />
          </Button>
          <Menu anchorEl={menue} open={Boolean(menue)} onClose={() => setzeMenue(null)}>
            <MenuItem disabled sx={{ fontSize: 12.5, fontWeight: 800, opacity: 1 }}>
              PHASE
            </MenuItem>
            {MOD_SPALTEN.map((s) => (
              <MenuItem
                key={s.stage}
                selected={vorgang?.stage === s.stage}
                onClick={() => phaseWechseln(s.stage)}
                sx={{ fontSize: 14 }}
              >
                <ListItemIcon>
                  <Box
                    sx={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: s.farbe }}
                  />
                </ListItemIcon>
                {s.label}
              </MenuItem>
            ))}
            <MenuItem disabled sx={{ fontSize: 12.5, fontWeight: 800, opacity: 1, mt: 0.5 }}>
              VORGANG
            </MenuItem>
            <MenuItem onClick={kopfdatenUebernehmen} sx={{ fontSize: 14 }}>
              <ListItemIcon>
                <Icon icon="tabler:refresh" width={17} />
              </ListItemIcon>
              Name &amp; Adresse aus der Akte übernehmen
            </MenuItem>
          </Menu>
        </Stack>
      </Box>

      {/* ── Ansicht ─────────────────────────────────────────────────────── */}
      {ansicht === 'klassisch' ? (
        <AkteKlassik
          daten={akte}
          onAendern={setzeAkte}
          tarife={tarife}
          treffer={treffer}
          onPraesentieren={praesentiere}
          blankoProdukte={blankoProdukte}
          wegWahl={wegWahl}
          onWeg={onWeg}
          onAnfrage={onAnfrage}
        />
      ) : (
        <AktePro
          daten={akte}
          onAendern={setzeAkte}
          treffer={treffer}
          onZuAngeboten={() => setzeAnsicht('klassisch')}
        />
      )}
    </Box>
  );
}

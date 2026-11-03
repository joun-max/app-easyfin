// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Bankenspiegel.
//
// Karten-Layout: je Verbindlichkeit eine Karte mit Kopfzeile (Kreditart +
// Kreditgeber) und responsivem Feld-Raster, gruppiert nach den vier Gruppen
// 💰 Darlehen · 🔄 Kontokorrent · 🏗 Mietkauf · 🤝 Gesellschafterdarlehen,
// darunter Summenleiste, Bestätigungstext und Aktionen. Löst die frühere
// 15-Spalten-Tabelle ab, deren Eingabefelder zu schmal waren; Datenmodell,
// Druckansicht (bankenspiegelDruck) und Angebotspräsentation sind unverändert.
//
// ABWEICHUNG (dokumentiert): der Prototyp lieferte fünf fest verdrahtete
// Demo-Verbindlichkeiten mit. Ein echter Vorgang startet leer; die „n.z."-Felder
// leiten sich aus der Kreditart ab (BS_NZ_JE_KREDITART), statt je Demo-
// Zeile gesetzt zu sein.
//
// „📤 Angebotspräsentation" baut dieselbe Nutzlast wie
// praesentiereFinanzierungsstruktur() im Original und übergibt sie an
// window.EasyAngebot, sofern die gemeinsame Seite geladen ist.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Karte, KLEIN } from './bausteine';
import { bankenspiegelDrucken } from './bankenspiegelDruck';
import {
  BS_BESTAETIGUNG,
  BS_GRUPPEN,
  BS_KREDITARTEN,
  BS_NZ_JE_KREDITART,
  BS_SICHERHEITEN,
  BS_TILGUNGSINTERVALL,
  BS_TILGUNGSMODALITAET,
  FARBE
} from './konstanten';
import { bankenspiegelSumme, datumDe, summeDe } from './rechnen';

export const BS_START = { zeilen: [] };

let zaehler = 0;

function neueZeile(gruppe) {
  zaehler += 1;

  return {
    id: `bs${Date.now()}-${zaehler}`,
    gruppe,
    kreditart: BS_GRUPPEN.find((g) => g.id === gruppe)?.kreditart ?? 'Darlehen',
    kreditgeber: '',
    ursprung: '',
    rest: '',
    laufzeit: '',
    laufzeitUnbefristet: false,
    zinssatz: '',
    auszahlung: '',
    zinsbindung: '',
    zinsbindungVariabel: false,
    tilgungsmodalitaet: '–',
    tilgungsintervall: '–',
    rate: '',
    auslauf12: false,
    sicherheiten: '–',
    verwendungszweck: ''
  };
}

const OPTIONEN = {
  tilgungsmodalitaet: BS_TILGUNGSMODALITAET,
  tilgungsintervall: BS_TILGUNGSINTERVALL,
  sicherheiten: BS_SICHERHEITEN
};

/**
 * Feld-Raster einer Verbindlichkeits-Karte. Die Feld-Ids entsprechen 1:1 den
 * Spalten-Ids der Druckansicht, damit BS_NZ_JE_KREDITART weiter greift.
 */
const FELDER = [
  { id: 'ursprung', label: 'Ursprungsbetrag', einheit: '€', platzhalter: '120.000,00' },
  {
    id: 'rest',
    label: 'Kreditinanspruchnahme / Restbetrag',
    einheit: '€',
    platzhalter: '95.000,00'
  },
  {
    id: 'laufzeit',
    label: 'Zugesagte Laufzeit',
    platzhalter: 'z. B. bis 31.12.2032',
    flagFeld: 'laufzeitUnbefristet',
    flagLabel: 'unbefristet'
  },
  { id: 'zinssatz', label: 'Zinssatz p.a.', einheit: '%', platzhalter: '3,85' },
  { id: 'auszahlung', label: 'Auszahlung am', platzhalter: 'TT.MM.JJJJ' },
  {
    id: 'zinsbindung',
    label: 'Zinsbindungsfrist',
    platzhalter: 'TT.MM.JJJJ',
    flagFeld: 'zinsbindungVariabel',
    flagLabel: 'variabel'
  },
  { id: 'tilgungsmodalitaet', label: 'Tilgungsmodalität', typ: 'select' },
  { id: 'tilgungsintervall', label: 'Tilgungsintervall', typ: 'select' },
  { id: 'rate', label: 'Rate', einheit: '€', platzhalter: '1.250,00' },
  { id: 'auslauf12', label: 'Auslauf < 12 Mo.', typ: 'check', checkText: 'trifft zu' },
  { id: 'sicherheiten', label: 'Sicherheiten', typ: 'select' },
  {
    id: 'verwendungszweck',
    label: 'Verwendungszweck',
    breit: true,
    platzhalter: 'z. B. Betriebsmittel, Maschinenkauf …'
  }
];

/** Nutzlast für die gemeinsame Angebotspräsentation (EasyAngebot). */
export function praesentationsNutzlast(zeilen) {
  const angebote = (zeilen ?? [])
    .filter((z) => z.kreditart || z.kreditgeber)
    .map((z) => {
      const kz = [];
      const push = (label, wert, suffix) => {
        if (wert && wert !== 'n.z.' && wert !== '-' && wert !== '–') {
          kz.push({ label, wert: suffix ? `${wert}${suffix}` : wert });
        }
      };
      push('Ursprungsbetrag', z.ursprung, ' €');
      push('Restbetrag', z.rest, ' €');
      push('Zugesagte Laufzeit', z.laufzeitUnbefristet ? 'unbefristet' : z.laufzeit);
      push('Zinsbindung bis', z.zinsbindungVariabel ? 'variabel' : z.zinsbindung);
      push('Tilgung', z.tilgungsmodalitaet);
      push('Rate', z.rate, ' €');
      push('Sicherheiten', z.sicherheiten);
      push('Verwendungszweck', z.verwendungszweck);

      return {
        anbieter: z.kreditgeber || 'Kreditgeber',
        produkt: z.kreditart,
        hauptKennzahl: { label: 'Zinssatz p.a.', wert: z.zinssatz ? `${z.zinssatz} %` : '—' },
        kennzahlen: kz
      };
    });

  return {
    modul: 'easybiz',
    titel: 'Finanzierungsstruktur & Konditionsübersicht',
    stand: datumDe(),
    angebote
  };
}

const FELD_LABEL = {
  fontSize: 12,
  fontWeight: 700,
  color: 'text.secondary',

  letterSpacing: '.04em',
  lineHeight: 1.3,
  mb: 0.5,
  display: 'block'
};

const FELD_INPUT = {
  '& .MuiOutlinedInput-root': { background: 'var(--ef-karte)' },
  '& .MuiOutlinedInput-input': { fontSize: 14, py: 1, px: 1.25 }
};

export default function Bankenspiegel({ stand, onAendern, firmaName, onMeldung }) {
  const zeilen = stand?.zeilen ?? [];
  const summe = bankenspiegelSumme(zeilen);

  const setzeZeilen = (neu) => onAendern({ ...(stand ?? BS_START), zeilen: neu });
  const setzeFeld = (id, feld, wert) =>
    setzeZeilen(zeilen.map((z) => (z.id === id ? { ...z, [feld]: wert } : z)));

  function praesentieren() {
    const nutzlast = praesentationsNutzlast(zeilen);
    if (!nutzlast.angebote.length) {
      onMeldung?.('Keine Finanzierungspositionen im Bankenspiegel gefunden.', 'warn');

      return;
    }
    if (typeof window !== 'undefined' && window.EasyAngebot?.open) {
      window.EasyAngebot.open(nutzlast);
    } else {
      onMeldung?.('Angebotspräsentation ist in dieser Ansicht nicht eingebunden.', 'warn');
    }
  }

  // Bewusst Funktionen, KEINE inneren Komponenten: eine im Render definierte
  // Komponente bekäme bei jedem Tastendruck eine neue Identität, React würde
  // die Eingabefelder neu einhängen und der Cursor verlöre den Fokus.
  function feldInhalt(zeile, feld) {
    const nz = BS_NZ_JE_KREDITART[zeile.kreditart] ?? [];
    if (nz.includes(feld.id)) {
      return (
        <Box
          sx={{
            height: 38,
            display: 'flex',
            alignItems: 'center',
            px: 1.25,
            borderRadius: 1,
            border: `1px dashed ${FARBE.rahmen}`,
            background: FARBE.flaeche
          }}
        >
          <Typography sx={{ fontSize: 13.5, color: 'text.disabled', fontStyle: 'italic' }}>
            n.z.
          </Typography>
        </Box>
      );
    }
    if (feld.typ === 'check') {
      return (
        <Box sx={{ height: 38, display: 'flex', alignItems: 'center' }}>
          <Checkbox
            size="small"
            checked={!!zeile[feld.id]}
            onChange={(e) => setzeFeld(zeile.id, feld.id, e.target.checked)}
            sx={{ p: 0.5, ml: -0.5 }}
            inputProps={{ 'aria-label': feld.label }}
          />
          <Typography sx={{ fontSize: 14 }}>{feld.checkText}</Typography>
        </Box>
      );
    }
    if (feld.typ === 'select') {
      return (
        <TextField
          {...KLEIN}
          select
          value={zeile[feld.id] ?? ''}
          onChange={(e) => setzeFeld(zeile.id, feld.id, e.target.value)}
          sx={FELD_INPUT}
        >
          {(OPTIONEN[feld.id] ?? []).map((o) => (
            <MenuItem key={o} value={o} sx={{ fontSize: 14 }}>
              {o}
            </MenuItem>
          ))}
        </TextField>
      );
    }

    return (
      <Box>
        <TextField
          {...KLEIN}
          value={zeile[feld.id] ?? ''}
          placeholder={feld.platzhalter ?? feld.label}
          disabled={!!(feld.flagFeld && zeile[feld.flagFeld])}
          onChange={(e) => setzeFeld(zeile.id, feld.id, e.target.value)}
          sx={FELD_INPUT}
          InputProps={
            feld.einheit
              ? {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography sx={{ fontSize: 13.5, color: 'text.secondary' }}>
                        {feld.einheit}
                      </Typography>
                    </InputAdornment>
                  )
                }
              : undefined
          }
        />
        {feld.flagFeld ? (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.25 }}>
            <Checkbox
              size="small"
              checked={!!zeile[feld.flagFeld]}
              onChange={(e) => setzeFeld(zeile.id, feld.flagFeld, e.target.checked)}
              sx={{ p: 0.5, ml: -0.5 }}
              inputProps={{ 'aria-label': feld.flagLabel }}
            />
            <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
              {feld.flagLabel}
            </Typography>
          </Box>
        ) : null}
      </Box>
    );
  }

  function verbindlichkeitsKarte(zeile, nummer) {
    return (
      <Paper
        key={zeile.id}
        variant="outlined"
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          borderLeft: `3px solid ${FARBE.primaer}`
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 1.5,
            flexWrap: 'wrap',
            px: 1.75,
            py: 1.25,
            background: FARBE.flaeche,
            borderBottom: `1px solid ${FARBE.rahmen}`
          }}
        >
          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: 800,
              color: 'text.secondary',
              minWidth: 26,
              textAlign: 'center',
              border: `1px solid ${FARBE.rahmen}`,
              borderRadius: 5,
              px: 0.75,
              py: '1px',
              background: 'var(--ef-karte)',
              mb: 1
            }}
          >
            {nummer}
          </Typography>
          <Box sx={{ minWidth: 220, flex: '0 1 260px' }}>
            <Typography component="label" sx={FELD_LABEL}>
              Kreditart
            </Typography>
            <TextField
              {...KLEIN}
              select
              value={zeile.kreditart ?? ''}
              onChange={(e) => setzeFeld(zeile.id, 'kreditart', e.target.value)}
              sx={FELD_INPUT}
            >
              {BS_KREDITARTEN.map((o) => (
                <MenuItem key={o} value={o} sx={{ fontSize: 14 }}>
                  {o}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <Box sx={{ minWidth: 220, flex: '1 1 260px' }}>
            <Typography component="label" sx={FELD_LABEL}>
              Kreditgeber
            </Typography>
            <TextField
              {...KLEIN}
              value={zeile.kreditgeber ?? ''}
              placeholder="Name der Bank / des Kreditgebers"
              onChange={(e) => setzeFeld(zeile.id, 'kreditgeber', e.target.value)}
              sx={FELD_INPUT}
            />
          </Box>
          <Box sx={{ flex: 1 }} />
          <IconButton
            size="small"
            aria-label="Verbindlichkeit entfernen"
            onClick={() => setzeZeilen(zeilen.filter((x) => x.id !== zeile.id))}
            sx={{ mb: 0.5 }}
          >
            <Icon icon="mdi:trash-can-outline" width={18} />
          </IconButton>
        </Box>

        <Box
          sx={{
            p: 1.75,
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)'
            }
          }}
        >
          {FELDER.map((feld) => (
            <Box
              key={feld.id}
              sx={feld.breit ? { gridColumn: { xs: 'auto', sm: 'span 2' } } : undefined}
            >
              <Typography component="label" sx={FELD_LABEL}>
                {feld.label}
              </Typography>
              {feldInhalt(zeile, feld)}
            </Box>
          ))}
        </Box>
      </Paper>
    );
  }

  let laufendeNummer = 0;

  return (
    <Karte
      titel="Bankenspiegel erstellen"
      unterTitel={`${firmaName || '—'} · ${datumDe()} · Alle Finanzierungen und Kreditgeber angeben.`}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {BS_GRUPPEN.map((g) => {
          const eigene = zeilen.filter((z) => z.gruppe === g.id);

          return (
            <Box key={g.id}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography
                  sx={{
                    fontSize: 13.5,
                    fontWeight: 800,

                    letterSpacing: '.06em'
                  }}
                >
                  {g.label}
                </Typography>
                {eigene.length ? (
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: FARBE.dunkel,
                      background: FARBE.tealHell,
                      borderRadius: 5,
                      px: 0.75,
                      py: '1px'
                    }}
                  >
                    {eigene.length}
                  </Typography>
                ) : null}
                <Button
                  size="small"
                  startIcon={<Icon icon="mdi:plus" width={15} />}
                  onClick={() => setzeZeilen([...zeilen, neueZeile(g.id)])}
                  sx={{ textTransform: 'none', fontSize: 12.5, py: 0, minWidth: 0 }}
                >
                  Zeile
                </Button>
              </Box>
              {eigene.length ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  {eigene.map((z) => {
                    laufendeNummer += 1;

                    return verbindlichkeitsKarte(z, laufendeNummer);
                  })}
                </Box>
              ) : (
                <Box
                  sx={{
                    border: `1px dashed ${FARBE.rahmen}`,
                    borderRadius: 2,
                    px: 1.75,
                    py: 1,
                    fontSize: 12.5,
                    color: 'text.disabled'
                  }}
                >
                  Keine Position erfasst.
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      <Box
        sx={{
          mt: 2,
          px: 2,
          py: 1.5,
          borderRadius: 2,
          background: FARBE.tealHell,
          border: '1px solid #b6dcef',
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }
        }}
      >
        {[
          { label: 'Σ Ursprungsbetrag', wert: summe.ursprung },
          { label: 'Σ Kreditinanspruchnahme / Restbetrag', wert: summe.rest },
          { label: 'Σ Rate', wert: summe.rate }
        ].map((s) => (
          <Box key={s.label}>
            <Typography sx={{ ...FELD_LABEL, mb: 0.25, color: FARBE.dunkel }}>{s.label}</Typography>
            <Typography sx={{ fontSize: 15, fontWeight: 800, color: FARBE.dunkel }}>
              {summeDe(s.wert)} €
            </Typography>
          </Box>
        ))}
      </Box>

      <Button
        size="small"
        startIcon={<Icon icon="mdi:plus" width={16} />}
        onClick={() => setzeZeilen([...zeilen, neueZeile('darlehen')])}
        sx={{ mt: 1.5, textTransform: 'none', fontWeight: 600 }}
      >
        Verbindlichkeit hinzufügen
      </Button>
      <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.75 }}>
        n.z. = nicht zutreffend für diese Kreditart
      </Typography>

      <Box
        sx={{
          mt: 2,
          p: 1.5,
          fontSize: 12.5,
          lineHeight: 1.6,
          color: 'text.secondary',
          background: FARBE.flaeche,
          border: `1px solid ${FARBE.rahmen}`,
          borderRadius: 1
        }}
      >
        {BS_BESTAETIGUNG(firmaName || '—')}
      </Box>

      <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button
          variant="outlined"
          size="small"
          onClick={praesentieren}
          sx={{ textTransform: 'none' }}
        >
          📤 Angebotspräsentation
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => {
            if (!bankenspiegelDrucken(firmaName, zeilen)) {
              onMeldung?.('Druckfenster wurde vom Browser blockiert', 'warn');
            }
          }}
          sx={{ textTransform: 'none' }}
        >
          🖨 Bankenspiegel als PDF drucken
        </Button>
        <Button
          variant="contained"
          size="small"
          onClick={() => onMeldung?.('Bankenspiegel erfolgreich eingereicht!', 'ok')}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            background: FARBE.primaer,
            '&:hover': { background: FARBE.dunkel }
          }}
        >
          Bankenspiegel einreichen
        </Button>
      </Box>
    </Karte>
  );
}

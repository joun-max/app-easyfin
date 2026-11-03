// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — die drei kleineren Formular-Reiter.
//
//   Anfragedaten   Produkt/Zweck/Kaufpreis/Laufzeit + Karte „Anfragedetails"
//   Detailfragen   Detailfragen Leasing & Mietkauf inkl. Lieferantenblock
//   Votum          Unternehmens- und Vorhabensbeschreibung mit Zeichenzähler
//   Bonitaet       Tabelle SCHUFA / Creditreform Auskunft
//
// Im HTML-Embed waren Anfragedaten und Bonität reine Anzeigen mit Demo-Werten;
// nativ sind sie am Vorgang erfasst und gespeichert (Case.workflowState.easybiz).
// Feldbeschriftungen und Reihenfolge sind unverändert übernommen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Grid,
  IconButton,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoZeile, Karte, KLEIN } from './bausteine';
import { DF_GEWINNERMITTLUNG, DF_JANEIN, FARBE } from './konstanten';
import { datumDe } from './rechnen';

// ===== Anfragedaten =========================================================

export const ANFRAGE_START = {
  produkt: 'Leasing & Mietkauf',
  verwendungszweck: '',
  kaufpreisNetto: '',
  anzahlung: '',
  restwert: '',
  vertragstyp: '',
  laufzeit: '',
  baujahr: '',
  objekt: '',
  individuelleNummer: ''
};

const ANFRAGE_FELDER = [
  { id: 'produkt', label: 'Produkt' },
  { id: 'verwendungszweck', label: 'Verwendungszweck *' },
  { id: 'kaufpreisNetto', label: 'Kaufpreis (Netto)' },
  { id: 'anzahlung', label: 'Anzahlung' },
  { id: 'restwert', label: 'Kalkulierter Restwert' },
  { id: 'vertragstyp', label: 'Vertragstyp' },
  { id: 'laufzeit', label: 'Laufzeit' },
  { id: 'baujahr', label: 'Baujahr' },
  { id: 'objekt', label: 'Objekt' }
];

export function Anfragedaten({ stand, onAendern, vorgang }) {
  const f = { ...ANFRAGE_START, ...(stand ?? {}) };

  return (
    <Box>
      <Karte titel="Anfragedaten" unterTitel="* Markiert ein Pflichtfeld">
        <Grid container spacing={1.5}>
          {ANFRAGE_FELDER.map((feld) => (
            <Grid item xs={12} sm={6} md={4} key={feld.id}>
              <TextField
                {...KLEIN}
                label={feld.label}
                value={f[feld.id] ?? ''}
                onChange={(e) => onAendern({ ...f, [feld.id]: e.target.value })}
              />
            </Grid>
          ))}
        </Grid>
      </Karte>

      <Karte titel="Anfragedetails">
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={4}>
            <InfoZeile k="Erstellt am" v={vorgang?.createdAt ? datumDe(vorgang.createdAt) : '–'} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <InfoZeile k="Erstellt von" v={vorgang?.bearbeiter} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              label="Individuelle Vorgangsnummer"
              value={f.individuelleNummer ?? ''}
              onChange={(e) => onAendern({ ...f, individuelleNummer: e.target.value })}
            />
          </Grid>
        </Grid>
      </Karte>
    </Box>
  );
}

// ===== Detailfragen =========================================================

export const DETAILFRAGEN_START = {
  gewinnermittlung: 'Bitte auswählen',
  anzahlObjekte: '',
  bereitsBezahlt: 'Bitte auswählen',
  lieferantFirma: '',
  lieferantStrasse: '',
  lieferantPlz: '',
  lieferantStadt: '',
  lieferantLand: ''
};

export function Detailfragen({ stand, onAendern, onMeldung }) {
  const f = { ...DETAILFRAGEN_START, ...(stand ?? {}) };
  const setze = (k, v) => onAendern({ ...f, [k]: v });

  return (
    <Karte titel="Detailfragen Leasing & Mietkauf" unterTitel="* Markiert ein Pflichtfeld">
      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={6}>
          <TextField
            {...KLEIN}
            select
            label="Gewinnermittlungsmethode?"
            value={f.gewinnermittlung}
            onChange={(e) => setze('gewinnermittlung', e.target.value)}
          >
            {DF_GEWINNERMITTLUNG.map((o) => (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            {...KLEIN}
            type="number"
            label="Anzahl der Objekte?"
            placeholder="Bitte ausfüllen"
            inputProps={{ min: 1 }}
            value={f.anzahlObjekte ?? ''}
            onChange={(e) => setze('anzahlObjekte', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            {...KLEIN}
            select
            label="Wurde das Objekt bereits bezahlt?"
            value={f.bereitsBezahlt}
            onChange={(e) => setze('bereitsBezahlt', e.target.value)}
          >
            {DF_JANEIN.map((o) => (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>

      <Typography
        sx={{
          fontSize: 13.5,
          fontWeight: 700,

          letterSpacing: '.4px',
          color: 'text.secondary',
          mt: 2.5,
          mb: 1,
          pt: 1.5,
          borderTop: `1px solid ${FARBE.rahmen}`
        }}
      >
        Lieferant
      </Typography>
      <Grid container spacing={1.5}>
        <Grid item xs={12}>
          <TextField
            {...KLEIN}
            label="Lieferant Firmenname"
            placeholder="Bitte ausfüllen"
            value={f.lieferantFirma ?? ''}
            onChange={(e) => setze('lieferantFirma', e.target.value)}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            {...KLEIN}
            label="Lieferant Straße + Hausnummer"
            placeholder="Bitte ausfüllen"
            value={f.lieferantStrasse ?? ''}
            onChange={(e) => setze('lieferantStrasse', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            {...KLEIN}
            label="Lieferant PLZ"
            placeholder="PLZ"
            value={f.lieferantPlz ?? ''}
            onChange={(e) => setze('lieferantPlz', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            {...KLEIN}
            label="Lieferant Stadt"
            placeholder="Stadt"
            value={f.lieferantStadt ?? ''}
            onChange={(e) => setze('lieferantStadt', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            {...KLEIN}
            label="Lieferant Land"
            placeholder="Land"
            value={f.lieferantLand ?? ''}
            onChange={(e) => setze('lieferantLand', e.target.value)}
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
        <Button
          size="small"
          onClick={() => onAendern({ ...DETAILFRAGEN_START })}
          sx={{ textTransform: 'none' }}
        >
          × Abbrechen
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={() => onMeldung?.('Detailfragen gespeichert', 'ok')}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            background: FARBE.primaer,
            '&:hover': { background: FARBE.dunkel }
          }}
        >
          Speichern
        </Button>
      </Box>
    </Karte>
  );
}

// ===== Votum ================================================================

export const VOTUM_START = { unternehmen: '', vorhaben: '' };
const VOTUM_MAX = 5000;

export function Votum({ stand, onAendern, onMeldung }) {
  const f = { ...VOTUM_START, ...(stand ?? {}) };

  // Bewusst eine Funktion, KEINE innere Komponente: eine im Render definierte
  // Komponente bekäme bei jedem Tastendruck eine neue Identität, React würde das
  // Textfeld neu einhängen und der Cursor verlöre den Fokus.
  const feld = (id, titel, platzhalter) => (
    <Box sx={{ mb: 2 }} key={id}>
      <Typography sx={{ fontSize: 14, fontWeight: 500, mb: 0.75 }}>{titel}</Typography>
      <TextField
        {...KLEIN}
        multiline
        minRows={6}
        placeholder={platzhalter}
        value={f[id] ?? ''}
        inputProps={{ maxLength: VOTUM_MAX }}
        onChange={(e) => onAendern({ ...f, [id]: e.target.value })}
      />
      <Typography
        sx={{
          fontSize: 12.5,
          textAlign: 'right',
          mt: 0.5,
          color: (f[id] ?? '').length > VOTUM_MAX * 0.9 ? FARBE.rot : 'text.secondary'
        }}
      >
        {(f[id] ?? '').length}/{VOTUM_MAX}
      </Typography>
    </Box>
  );

  return (
    <Karte
      titel="Votum"
      aktion={
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size="small"
            onClick={() => onAendern({ ...VOTUM_START })}
            sx={{ textTransform: 'none' }}
          >
            × Abbrechen
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={() => onMeldung?.('Votum gespeichert', 'ok')}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              background: FARBE.primaer,
              '&:hover': { background: FARBE.dunkel }
            }}
          >
            Speichern
          </Button>
        </Box>
      }
    >
      {feld('unternehmen', 'Unternehmensbeschreibung', 'Beschreibung des Unternehmens...')}
      {feld(
        'vorhaben',
        'Vorhabensbeschreibung',
        'Beschreibung des Vorhabens, Investitionszweck und Finanzierungsstruktur...'
      )}
    </Karte>
  );
}

// ===== Bonität ==============================================================

export const BONITAET_START = { auskuenfte: [] };

export function Bonitaet({ stand, onAendern }) {
  const zeilen = stand?.auskuenfte ?? [];
  const setze = (neu) => onAendern({ ...(stand ?? BONITAET_START), auskuenfte: neu });
  const setzeFeld = (id, k, v) => setze(zeilen.map((z) => (z.id === id ? { ...z, [k]: v } : z)));

  const th = { fontSize: 12.5, fontWeight: 700, color: 'text.secondary' };

  return (
    <Karte
      titel="SCHUFA / Creditreform Auskunft"
      aktion={
        <Button
          size="small"
          onClick={() =>
            setze([
              ...zeilen,
              {
                id: `b${Date.now()}`,
                datum: datumDe(),
                auskunftsart: '',
                score: '',
                ergebnis: ''
              }
            ])
          }
          sx={{ textTransform: 'none' }}
        >
          + Auskunft erfassen
        </Button>
      }
      bodySx={{ p: 0 }}
    >
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 620 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={th}>Datum</TableCell>
              <TableCell sx={th}>Auskunftsart</TableCell>
              <TableCell sx={th}>Score</TableCell>
              <TableCell sx={th}>Ergebnis</TableCell>
              <TableCell sx={{ ...th, width: 40 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {zeilen.map((z) => (
              <TableRow key={z.id}>
                {['datum', 'auskunftsart', 'score', 'ergebnis'].map((k) => (
                  <TableCell key={k} sx={{ py: 0.5 }}>
                    <TextField
                      {...KLEIN}
                      value={z[k] ?? ''}
                      onChange={(e) => setzeFeld(z.id, k, e.target.value)}
                      sx={{ '& .MuiOutlinedInput-input': { fontSize: 13.5, py: 0.5 } }}
                    />
                  </TableCell>
                ))}
                <TableCell sx={{ py: 0.5 }}>
                  <IconButton
                    size="small"
                    aria-label="Auskunft entfernen"
                    onClick={() => setze(zeilen.filter((x) => x.id !== z.id))}
                  >
                    <Icon icon="mdi:trash-can-outline" width={16} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!zeilen.length ? (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
                  Noch keine Auskunft erfasst.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Box>
    </Karte>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Neuer Vorgang · Kundenanlage.
//
// Ersetzt /kunden/neu?ziel=easybiz: Kundenanlage → Vorgang (modul 'biz', zweck
// 'Kapitalbeschaffung') → Antragsteller Position 1 → Sprung in den Vorgang.
//
// NUR GESCHÄFTSKUNDE (Martin 25.08.2026: „in easybiz gibt es nur geschäftskunde
// hinzufügen" / „nicht privatkunde"). Der Umschalter und die komplette
// Privatpersonen-Maske sind entfallen — EasyBiz ist das Gewerbegeschäft; eine
// Privatperson gehört nach EasyBaufi bzw. EasyKredit. Pflichtfeld ist damit nur
// noch der Firmenname (Rechtsform vorbelegt).
//
// Der über die Firmensuche gewählte Handelsregister-Satz wird direkt am neuen
// Vorgang abgelegt (Case.firmaRegister) — im Original passierte das erst beim
// späteren „Abfragen" im Embed.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField
} from '@mui/material';
import FirmenAutocomplete from './FirmenAutocomplete';
import { KLEIN, Kleinlabel } from './bausteine';
import {
  antragstellerAusKunde,
  legeKundenAn,
  legeVorgangAn,
  speichereFirmaRegister
} from './datenquelle';
import { anschrift, gruendungKurz } from './firmaHelfer';
import { FARBE, LAENDER, MITARBEITER_STUFEN, RECHTSFORMEN } from './konstanten';
import { mitarbeiterZahl } from './kundenStamm';

const START = {
  email: '',
  telefon: '',
  strasse: '',
  hausnummer: '',
  plz: '',
  ort: '',
  land: 'Deutschland',
  // Geschäftskunde
  firmenname: '',
  hrNummer: '',
  rechtsform: 'GmbH',
  gruendungsdatum: '',
  steuernummer: '',
  iban: '',
  ustId: '',
  webseite: '',
  branche: '',
  mitarbeiterAnzahl: ''
};

export default function NeuVorgangModal({ offen, onClose, onGeoeffnet }) {
  const [f, setF] = useState(START);
  const [register, setRegister] = useState(null);
  const [meldung, setMeldung] = useState('');
  const [speichert, setSpeichert] = useState(false);

  const setze = (k, v) => setF((alt) => ({ ...alt, [k]: v }));

  function schliessen() {
    setF(START);
    setRegister(null);
    setMeldung('');
    onClose?.();
  }

  /** Registersatz aus der Firmensuche in die Formularfelder übernehmen. */
  function firmaUebernehmen(d) {
    setRegister({ ...d, abgefragtAm: new Date().toISOString() });
    const a = anschrift(d);
    setF((alt) => ({
      ...alt,
      firmenname: d.name || alt.firmenname,
      hrNummer: d.hrNummer || alt.hrNummer,
      rechtsform: RECHTSFORMEN.includes(d.rechtsform) ? d.rechtsform : alt.rechtsform,
      gruendungsdatum: gruendungKurz(d) || alt.gruendungsdatum,
      strasse: d.strasse || alt.strasse,
      plz: (a.sitz || '').split(' ')[0] || alt.plz,
      ort: (a.sitz || '').split(' ').slice(1).join(' ') || alt.ort,
      branche: d.gegenstand || alt.branche
    }));
  }

  async function speichern() {
    if (!f.firmenname) {
      setMeldung('Fehler: Firmenname erforderlich');

      return;
    }
    setMeldung('');
    setSpeichert(true);

    const kontakte = [];
    if (f.email) kontakte.push({ typ: 'email', wert: f.email, label: 'Geschäftlich' });
    if (f.telefon) kontakte.push({ typ: 'telefon', wert: f.telefon, label: 'Geschäftlich' });
    if (f.webseite) kontakte.push({ typ: 'website', wert: f.webseite, label: 'Geschäftlich' });

    const adressen =
      f.strasse || f.ort
        ? [
            {
              art: 'Geschäftlich',
              strasse: f.strasse,
              nr: f.hausnummer,
              plz: f.plz,
              ort: f.ort,
              land: f.land
            }
          ]
        : [];

    const koerper = {
      kundentyp: 'geschaeftskunde',
      kontakte,
      adressen,
      anrede: 'Firma',
      nachname: f.firmenname,
      firmenname: f.firmenname,
      hrNummer: f.hrNummer,
      rechtsform: f.rechtsform,
      gruendungsdatum: f.gruendungsdatum,
      steuernummer: f.steuernummer,
      iban: f.iban,
      ustId: f.ustId,
      webseite: f.webseite,
      branche: f.branche,
      // Kunde.mitarbeiterAnzahl ist eine Zahl — die Stufe („6–10", „100+")
      // ging bis 30.09.2026 als Text raus und kippte die Anlage in der
      // Mongoose-Validierung. Gespeichert wird die Untergrenze der Stufe.
      mitarbeiterAnzahl: mitarbeiterZahl(f.mitarbeiterAnzahl)
    };

    try {
      const kunde = await legeKundenAn(koerper);
      const fallname = f.firmenname || kunde.nachname || 'Neuer Vorgang';
      // kundeId: Vorgang in der Org des Kunden, Pos. 1 setzt der Server (30.09.2026).
      const vorgang = await legeVorgangAn({
        name: fallname,
        bearbeiter: kunde.vermittler || '',
        adresse: [f.strasse, [f.plz, f.ort].filter(Boolean).join(' ')].filter(Boolean).join(', '),
        kundeId: kunde._id
      });
      if (!vorgang?.antragstellerUebernahme?.ok) {
        await antragstellerAusKunde(vorgang._id, kunde._id, 1).catch(() => null);
      }
      if (register?.name) {
        await speichereFirmaRegister(vorgang._id, register).catch(() => null);
      }
      schliessen();
      onGeoeffnet?.(vorgang._id);
    } catch (e) {
      setMeldung(`Fehler: ${e.message}`);
    } finally {
      setSpeichert(false);
    }
  }

  return (
    <Dialog open={!!offen} onClose={schliessen} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontSize: 16, fontWeight: 800 }}>
        Neuer EasyBiz-Vorgang · Kundenanlage
      </DialogTitle>
      <DialogContent dividers>
        {meldung ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {meldung}
          </Alert>
        ) : null}

        <Box>
          <Kleinlabel>Firmensuche (openregister.de)</Kleinlabel>
          <FirmenAutocomplete
            pflicht
            label="Firmenname"
            value={f.firmenname}
            onChange={(v) => setze('firmenname', v)}
            onSelect={firmaUebernehmen}
          />
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="HR Nummer"
                placeholder="HRB 000000"
                value={f.hrNummer}
                onChange={(e) => setze('hrNummer', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                select
                label="Rechtsform *"
                value={f.rechtsform}
                onChange={(e) => setze('rechtsform', e.target.value)}>
                {RECHTSFORMEN.map((o) => (
                  <MenuItem key={o} value={o}>
                    {o}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Gründungsdatum"
                placeholder="JJJJ-MM-TT"
                value={f.gruendungsdatum}
                onChange={(e) => setze('gruendungsdatum', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                select
                label="Land"
                value={f.land}
                onChange={(e) => setze('land', e.target.value)}>
                {LAENDER.map((o) => (
                  <MenuItem key={o} value={o}>
                    {o}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={8}>
              <TextField
                {...KLEIN}
                label="Straße"
                value={f.strasse}
                onChange={(e) => setze('strasse', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                {...KLEIN}
                label="Hausnummer"
                value={f.hausnummer}
                onChange={(e) => setze('hausnummer', e.target.value)}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                {...KLEIN}
                label="PLZ"
                value={f.plz}
                onChange={(e) => setze('plz', e.target.value)}
              />
            </Grid>
            <Grid item xs={8}>
              <TextField
                {...KLEIN}
                label="Ort"
                value={f.ort}
                onChange={(e) => setze('ort', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Steuernummer"
                placeholder="000/000/00000"
                value={f.steuernummer}
                onChange={(e) => setze('steuernummer', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="IBAN"
                placeholder="DE00 0000 0000 0000 0000 00"
                value={f.iban}
                onChange={(e) => setze('iban', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="USt-ID"
                placeholder="DE000000000"
                value={f.ustId}
                onChange={(e) => setze('ustId', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Webseite"
                placeholder="www.beispiel.de"
                value={f.webseite}
                onChange={(e) => setze('webseite', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="E-Mail"
                type="email"
                value={f.email}
                onChange={(e) => setze('email', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Telefon"
                value={f.telefon}
                onChange={(e) => setze('telefon', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Branche"
                value={f.branche}
                onChange={(e) => setze('branche', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                select
                label="Mitarbeiter"
                value={f.mitarbeiterAnzahl}
                onChange={(e) => setze('mitarbeiterAnzahl', e.target.value)}>
                {MITARBEITER_STUFEN.map((o) => (
                  <MenuItem key={o} value={o === '–' ? '' : o}>
                    {o}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
          {register?.name ? (
            <Alert severity="success" sx={{ mt: 2 }}>
              Handelsregister-Treffer übernommen: <strong>{register.name}</strong>
              {register.hrNummer ? ` · ${register.hrNummer}` : ''} — der Auszug wird am neuen
              Vorgang gespeichert.
            </Alert>
          ) : null}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={schliessen} sx={{ textTransform: 'none' }}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={speichert}
          onClick={speichern}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            background: FARBE.primaer,
            '&:hover': { background: FARBE.dunkel }
          }}>
          {speichert ? 'Wird angelegt…' : 'Speichern & weiter →'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Neuer Vorgang · Kundenanlage.
//
// Gegenstück zu easybiz/NeuVorgangModal, nur andersherum zugeschnitten: EasyMod
// ist PRIVATKUNDENGESCHÄFT (Modernisierung des selbst bewohnten oder vermieteten
// Wohnobjekts), EasyBiz das Gewerbegeschäft. Deshalb gibt es hier keinen
// Kundentyp-Umschalter und keine Firmensuche — Pflichtfeld ist der Nachname.
//
// Reihenfolge wie in EasyBiz:
//   Kunde anlegen → Vorgang anlegen (modul 'mod', zweck 'Modernisierung')
//   → Antragsteller Position 1 aus dem Kunden → Sprung in die Akte.
//
// Die erfassten Stammdaten werden ZUSÄTZLICH als Startbelegung der Akte
// mitgegeben (Antragsteller 1 + Objektanschrift). Ohne das müsste der Berater
// Name und Anschrift in der Akte ein zweites Mal tippen — genau die Doppel-
// erfassung, die die Akte abschaffen soll.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { ANREDE_OPTIONEN } from '@/utils/personKataloge';
import { BESCHAEFTIGUNG_OPTIONEN } from '@/pro/nativ/antragstellerFelder';
import {
  antragstellerAusKunde,
  legeKundenAn,
  legeVorgangAn,
  speichereModDaten
} from '@/moduleNativ/easybiz/datenquelle';

import { FARBEN } from './konstanten';
import { AKTE_START } from './akteFelder';
import { MASSNAHMEN_ARTEN } from './modernisierung';

const KLEIN = { size: 'small', fullWidth: true };

const START = {
  anrede: '',
  vorname: '',
  nachname: '',
  email: '',
  telefon: '',
  geburtsdatum: '',
  strasse: '',
  hausnummer: '',
  plz: '',
  ort: '',
  beschaeftigungsart: '',
  einkommenNettoMtl: '',
  // Objekt: standardmäßig identisch zur Wohnanschrift — bei selbst bewohntem
  // Eigentum ist das der Normalfall, und der Haken spart vier Felder.
  objektWieWohnung: true,
  objektStrasse: '',
  objektHausnummer: '',
  objektPlz: '',
  objektOrt: '',
  massnahmenKosten: '',
  massnahmenArt: ''
};

/** Kleines Großbuchstaben-Label über einer Feldgruppe. */
function Kleinlabel({ children, sx }) {
  return (
    <Typography
      sx={{
        fontSize: 12.5,
        fontWeight: 800,
        color: 'text.secondary',

        letterSpacing: '.05em',
        mb: 1,
        ...sx
      }}
    >
      {children}
    </Typography>
  );
}

/**
 * @param {object}   p
 * @param {boolean}  p.offen
 * @param {Function} p.onClose
 * @param {Function} p.onGeoeffnet (caseId) => void — springt in die neue Akte
 */
export default function NeuVorgangModal({ offen, onClose, onGeoeffnet }) {
  const [f, setF] = useState(START);
  const [meldung, setMeldung] = useState('');
  const [speichert, setSpeichert] = useState(false);

  const setze = (k, v) => setF((alt) => ({ ...alt, [k]: v }));

  function schliessen() {
    setF(START);
    setMeldung('');
    onClose?.();
  }

  /** Startbelegung der Akte aus den Anlagefeldern (siehe Kopfkommentar). */
  function akteAusAnlage() {
    const objekt = f.objektWieWohnung
      ? { strasse: f.strasse, hausnummer: f.hausnummer, plz: f.plz, ort: f.ort }
      : {
          strasse: f.objektStrasse,
          hausnummer: f.objektHausnummer,
          plz: f.objektPlz,
          ort: f.objektOrt
        };

    return {
      ...AKTE_START,
      antragsteller: {
        at1: {
          person: {
            anrede: f.anrede || undefined,
            vorname: f.vorname || undefined,
            nachname: f.nachname || undefined,
            email: f.email || undefined,
            telefon: f.telefon || undefined,
            geburtsdatum: f.geburtsdatum || undefined
          },
          anschrift: {
            strasse: f.strasse || undefined,
            hausnummer: f.hausnummer || undefined,
            plz: f.plz || undefined,
            ort: f.ort || undefined
          },
          beschaeftigung: { art: f.beschaeftigungsart || undefined },
          einkommen: {
            nettoMonat: f.einkommenNettoMtl === '' ? undefined : Number(f.einkommenNettoMtl)
          }
        },
        at2: {}
      },
      objekt: Object.fromEntries(Object.entries(objekt).filter(([, v]) => v)),
      vorhaben: {
        ...AKTE_START.vorhaben,
        ...(f.massnahmenArt ? { massnahmenArten: [f.massnahmenArt] } : {}),
        ...(f.massnahmenKosten === '' ? {} : { massnahmenKosten: Number(f.massnahmenKosten) || 0 })
      }
    };
  }

  async function speichern() {
    if (!f.nachname) {
      setMeldung('Fehler: Nachname erforderlich');

      return;
    }
    setMeldung('');
    setSpeichert(true);

    const kontakte = [];
    if (f.email) kontakte.push({ typ: 'email', wert: f.email, label: 'Privat' });
    if (f.telefon) kontakte.push({ typ: 'telefon', wert: f.telefon, label: 'Privat' });

    const adressen =
      f.strasse || f.ort
        ? [
            {
              art: 'Hauptwohnsitz',
              strasse: f.strasse,
              nr: f.hausnummer,
              plz: f.plz,
              ort: f.ort,
              land: 'Deutschland'
            }
          ]
        : [];

    try {
      const kunde = await legeKundenAn({
        kundentyp: 'privatkunde',
        kontakte,
        adressen,
        anrede: f.anrede,
        vorname: f.vorname,
        nachname: f.nachname,
        geburtsdatum: f.geburtsdatum,
        beschaeftigungsart: f.beschaeftigungsart,
        einkommenNettoMtl: f.einkommenNettoMtl === '' ? undefined : Number(f.einkommenNettoMtl)
      });

      const objektAdresse = f.objektWieWohnung
        ? [f.strasse, [f.plz, f.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ')
        : [f.objektStrasse, [f.objektPlz, f.objektOrt].filter(Boolean).join(' ')]
            .filter(Boolean)
            .join(', ');

      // kundeId: Vorgang in der Org des Kunden, Pos. 1 setzt der Server (30.09.2026).
      const vorgang = await legeVorgangAn({
        name: [f.vorname, f.nachname].filter(Boolean).join(' ') || f.nachname,
        bearbeiter: kunde.vermittler || '',
        adresse: objektAdresse,
        modul: 'mod',
        kundeId: kunde._id
      });

      // Beides darf scheitern, ohne die Anlage zu verlieren: der Vorgang steht
      // dann trotzdem, und die Akte lässt sich von Hand befüllen.
      if (!vorgang?.antragstellerUebernahme?.ok) {
        await antragstellerAusKunde(vorgang._id, kunde._id, 1).catch(() => null);
      }
      await speichereModDaten(vorgang._id, akteAusAnlage()).catch(() => null);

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
        Neuer EasyMod-Vorgang · Kundenanlage
      </DialogTitle>
      <DialogContent dividers>
        {meldung ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {meldung}
          </Alert>
        ) : null}

        <Kleinlabel>Antragsteller 1</Kleinlabel>
        <Grid container spacing={1.5}>
          <Grid item xs={6} sm={3}>
            <TextField
              {...KLEIN}
              select
              label="Anrede"
              value={f.anrede}
              onChange={(e) => setze('anrede', e.target.value)}
            >
              <MenuItem value="">
                <em>—</em>
              </MenuItem>
              {ANREDE_OPTIONEN.map((o) => (
                <MenuItem key={String(o.wert)} value={o.wert}>
                  {o.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={4}>
            <TextField
              {...KLEIN}
              label="Vorname"
              value={f.vorname}
              onChange={(e) => setze('vorname', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={5}>
            <TextField
              {...KLEIN}
              label="Nachname *"
              value={f.nachname}
              onChange={(e) => setze('nachname', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              type="email"
              label="E-Mail"
              value={f.email}
              onChange={(e) => setze('email', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              label="Telefon / Mobil"
              value={f.telefon}
              onChange={(e) => setze('telefon', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              type="date"
              label="Geburtsdatum"
              InputLabelProps={{ shrink: true }}
              value={f.geburtsdatum}
              onChange={(e) => setze('geburtsdatum', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              select
              label="Art der Beschäftigung"
              value={f.beschaeftigungsart}
              onChange={(e) => setze('beschaeftigungsart', e.target.value)}
            >
              <MenuItem value="">
                <em>—</em>
              </MenuItem>
              {BESCHAEFTIGUNG_OPTIONEN.map((o) => (
                <MenuItem key={o.wert} value={o.wert}>
                  {o.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              type="number"
              label="Netto-Einkommen mtl. (€)"
              InputLabelProps={{ shrink: true }}
              value={f.einkommenNettoMtl}
              onChange={(e) => setze('einkommenNettoMtl', e.target.value)}
            />
          </Grid>
        </Grid>

        <Kleinlabel sx={{ mt: 3 }}>Wohnanschrift</Kleinlabel>
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <TextField
              {...KLEIN}
              label="Straße"
              value={f.strasse}
              onChange={(e) => setze('strasse', e.target.value)}
            />
          </Grid>
          <Grid item xs={4} sm={2}>
            <TextField
              {...KLEIN}
              label="Nr."
              value={f.hausnummer}
              onChange={(e) => setze('hausnummer', e.target.value)}
            />
          </Grid>
          <Grid item xs={4} sm={2}>
            <TextField
              {...KLEIN}
              label="PLZ"
              value={f.plz}
              onChange={(e) => setze('plz', e.target.value)}
            />
          </Grid>
          <Grid item xs={4} sm={2}>
            <TextField
              {...KLEIN}
              label="Ort"
              value={f.ort}
              onChange={(e) => setze('ort', e.target.value)}
            />
          </Grid>
        </Grid>

        <Kleinlabel sx={{ mt: 3 }}>Objekt &amp; Vorhaben</Kleinlabel>
        <FormControlLabel
          sx={{ mb: 1 }}
          control={
            <Checkbox
              size="small"
              checked={f.objektWieWohnung}
              onChange={(e) => setze('objektWieWohnung', e.target.checked)}
            />
          }
          label={
            <Typography fontSize={14}>
              Das zu modernisierende Objekt ist die Wohnanschrift
            </Typography>
          }
        />
        {!f.objektWieWohnung ? (
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Objekt — Straße"
                value={f.objektStrasse}
                onChange={(e) => setze('objektStrasse', e.target.value)}
              />
            </Grid>
            <Grid item xs={4} sm={2}>
              <TextField
                {...KLEIN}
                label="Nr."
                value={f.objektHausnummer}
                onChange={(e) => setze('objektHausnummer', e.target.value)}
              />
            </Grid>
            <Grid item xs={4} sm={2}>
              <TextField
                {...KLEIN}
                label="PLZ"
                value={f.objektPlz}
                onChange={(e) => setze('objektPlz', e.target.value)}
              />
            </Grid>
            <Grid item xs={4} sm={2}>
              <TextField
                {...KLEIN}
                label="Ort"
                value={f.objektOrt}
                onChange={(e) => setze('objektOrt', e.target.value)}
              />
            </Grid>
          </Grid>
        ) : null}
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <TextField
              {...KLEIN}
              select
              label="Maßnahme (Schwerpunkt)"
              value={f.massnahmenArt}
              onChange={(e) => setze('massnahmenArt', e.target.value)}
            >
              <MenuItem value="">
                <em>— später in der Akte —</em>
              </MenuItem>
              {MASSNAHMEN_ARTEN.map((m) => (
                <MenuItem key={m.value} value={m.value}>
                  {m.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              {...KLEIN}
              type="number"
              label="Maßnahmenkosten gesamt (€)"
              InputLabelProps={{ shrink: true }}
              value={f.massnahmenKosten}
              onChange={(e) => setze('massnahmenKosten', e.target.value)}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 2 }}>
          <Typography fontSize={12.5} color="text.secondary" lineHeight={1.55}>
            Der Vorgang startet in der Phase „Beratung &amp; Tarifwahl“. Alles Weitere —
            Selbstauskunft, Objektdaten, Förderung, Angebote — wird in der Akte erfasst.
          </Typography>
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
            background: FARBEN.primaer,
            '&:hover': { background: FARBEN.primaerDunkel }
          }}
        >
          {speichert ? 'Wird angelegt…' : 'Speichern & weiter →'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

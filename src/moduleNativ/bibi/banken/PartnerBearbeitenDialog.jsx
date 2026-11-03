// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — „✏️ Partnerprofil bearbeiten".
//
// Nativer Nachbau von EditPartnerModal() (bibi-modul.html Z. 8450). Blockfolge
// und Feldbeschriftungen unverändert:
//   Identifikation · B/C · E · F · [typspezifisch J/K/L/M] · H · I
//
// Der typspezifische Block hängt an superGroup(kategorie) und wechselt sofort,
// wenn die Kategorie im Dialog geändert wird — wie im Original.
//
// Gespeichert wird über PATCH /api/bibi/banken/<id> in ZWEI Ziele:
//   stamm  → BibiBank (Name, Kategorie, Farbe, SLA, Anbindung, Auszahlung, …)
//   profil → BibiPartnerProfil (alles aus Block A–M)
// Das Original schrieb ausschließlich in den localStorage; die Trennung ist der
// eigentliche Unterschied des Ports.
//
// Aufbau der Felder datengetrieben wie src/pro/nativ/FeldKatalog.jsx: eine
// Feldliste je Block, gerendert über ein gemeinsames Raster.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { Abschnitt } from './bausteine';
import {
  BANK_CATEGORIES,
  BEZ_STATUS,
  EASYFIN_OPTS,
  ERLAUBNIS,
  FARBEN,
  GEWERBLICH_OPTS,
  GRUPPE_OPTS,
  JN_OPTS,
  PARTNER_DEFAULTS,
  REICHWEITE_OPTS,
  VERTRAGSARTEN,
  superGroup
} from './konstanten';

/** Ein Formularfeld — `art` steuert Text/Mehrzeiler/Auswahl. */
function Feld({ feld, wert, onAendern }) {
  const gemeinsam = { size: 'small', fullWidth: true, label: feld.label };

  if (feld.art === 'select') {
    return (
      <TextField
        select
        {...gemeinsam}
        value={wert ?? ''}
        onChange={(e) => onAendern(feld.pfad, e.target.value)}
      >
        {feld.optionen.map((o) => (
          <MenuItem key={o.wert ?? o} value={o.wert ?? o}>
            {o.label ?? (o || '-- wählen --')}
          </MenuItem>
        ))}
      </TextField>
    );
  }

  return (
    <TextField
      {...gemeinsam}
      value={wert ?? ''}
      placeholder={feld.platzhalter || ''}
      multiline={feld.art === 'text'}
      rows={feld.art === 'text' ? feld.zeilen || 2 : undefined}
      onChange={(e) => onAendern(feld.pfad, e.target.value)}
    />
  );
}

/** Feldraster eines Blocks (Standard: 3 Spalten auf großen Schirmen). */
function Raster({ felder, werte, onAendern, spalten = 3 }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: `repeat(${spalten},1fr)` },
        gap: 1.25
      }}
    >
      {felder.map((f) => (
        <Box key={f.pfad} sx={{ gridColumn: f.breit ? '1 / -1' : 'auto' }}>
          <Feld feld={f} wert={werte[f.pfad]} onAendern={onAendern} />
        </Box>
      ))}
    </Box>
  );
}

const opt = (liste) => liste.map((o) => ({ wert: o, label: o || '-- wählen --' }));

/** Typspezifischer Block J/K/L/M — Feldlisten 1:1 aus dem Original. */
function typFelder(gruppe) {
  if (gruppe === 'banken') {
    return {
      titel: 'J · Banken – Annahmepolitik, Produkte, Bewertung',
      felder: [
        { pfad: 'annahme_ltv', label: 'LTV / Beleihungsauslauf', platzhalter: 'bis 100 %' },
        { pfad: 'annahme_ek', label: 'Mindest-Eigenkapital' },
        {
          pfad: 'annahme_objektarten',
          label: 'Objektarten',
          art: 'text',
          breit: true,
          platzhalter: 'EFH/DHH/RH/ETW/MFH, Neubau/Bestand…'
        },
        {
          pfad: 'annahme_einkommen',
          label: 'Einkommensarten',
          art: 'text',
          breit: true,
          platzhalter: 'Angestellte/Beamte/Selbständige…'
        },
        { pfad: 'annahme_schufa', label: 'Bonität / SCHUFA', art: 'text', breit: true },
        { pfad: 'annahme_grenzen', label: 'Darlehensgrenzen' },
        {
          pfad: 'produkte_text',
          label: 'Produkte (Freitext, ergänzend zu den Produkt-Datensätzen)',
          art: 'text',
          breit: true,
          platzhalter: 'Annuität, KfW, Forward, Modernisierung…'
        },
        {
          pfad: 'firmenfinanzierung',
          label: 'Firmen-/Unternehmensfinanzierung',
          art: 'text',
          breit: true,
          platzhalter: 'Abteilung, Produkte, gewerbl. Vermittlung, Fuchskredit…'
        },
        {
          pfad: 'objektbewertung',
          label: 'Objektbewertung',
          art: 'text',
          platzhalter: 'BelWertV, Sprengnetter, on-geo…'
        },
        {
          pfad: 'plattformen',
          label: 'Plattformen / Pools',
          art: 'text',
          platzhalter: 'Europace, Baufinex, Finmas…'
        },
        { pfad: 'konditionslage', label: 'Konditions-/Margenlage' },
        { pfad: 'vorabvotum', label: 'Vorab-/Votum-Möglichkeit' }
      ]
    };
  }
  if (gruppe === 'versicherungen') {
    return {
      titel: 'K · Versicherungen – Sparten, Anbindung, Fuchskredit',
      felder: [
        {
          pfad: 'vs_sparten',
          label: 'Sparten / Produkte',
          art: 'text',
          breit: true,
          platzhalter: 'Leben/BU, Komposit, Restkredit…'
        },
        {
          pfad: 'vs_anbindung',
          label: 'Anbindung (§ 34d)',
          art: 'text',
          breit: true,
          platzhalter: 'Agentur/Makler, Pool/direkt'
        },
        { pfad: 'vs_courtage', label: 'Courtage / Bestandsprovision' },
        { pfad: 'vs_bipro', label: 'Maklerverwaltung / BiPRO' },
        {
          pfad: 'vs_underwriting',
          label: 'Annahme-/Underwriting-Grundsätze',
          art: 'text',
          breit: true
        },
        {
          pfad: 'vs_fuchskredit',
          label: 'Fuchskredit / Kreditlinie (R+V): Konditionen, Anbindung, Voraussetzungen',
          art: 'text',
          breit: true
        }
      ]
    };
  }
  if (gruppe === 'bausparkassen') {
    return {
      titel: 'L · Bausparkassen – Tarif & Zuteilung',
      felder: [
        { pfad: 'bs_tarifwelt', label: 'Tarifwelt', art: 'text', breit: true },
        { pfad: 'bs_zuteilung', label: 'Zuteilungsregeln / -dauer', art: 'text', breit: true },
        { pfad: 'bs_mindestsparen', label: 'Mindestsparguthaben / Regelsparbeitrag' },
        { pfad: 'bs_verguetung', label: 'Vermittler-Vergütung' },
        {
          pfad: 'bs_kombi',
          label: 'Kombiprodukte',
          art: 'text',
          breit: true,
          platzhalter: 'Sofortfinanzierung, Vorausdarlehen, Riester-Bausparen'
        }
      ]
    };
  }
  if (gruppe === 'investment') {
    return {
      titel: 'M · Investmentgesellschaft / KVG',
      felder: [
        {
          pfad: 'kvg_palette',
          label: 'Produktpalette',
          art: 'text',
          breit: true,
          platzhalter: 'Publikumsfonds, ETFs, AIF/Sachwerte…'
        },
        {
          pfad: 'kvg_zulassung',
          label: 'Vertriebszulassung / Erlaubnis',
          art: 'text',
          breit: true,
          platzhalter: '§ 34f / § 32 KWG'
        },
        { pfad: 'kvg_depot', label: 'Depot-/Plattformanbindung', platzhalter: 'FNZ/ebase, FFB…' },
        { pfad: 'kvg_verwahrstelle', label: 'Verwahrstelle' },
        { pfad: 'kvg_verguetung', label: 'Vergütung' },
        { pfad: 'kvg_reporting', label: 'Reporting / Datenanbindung' }
      ]
    };
  }

  return null;
}

const IDENT_FELDER = [
  { pfad: 'rechtsform', label: 'Rechtsform' },
  { pfad: 'sitz', label: 'Sitz / Hauptstelle' },
  { pfad: 'website', label: 'Website' },
  { pfad: 'blz', label: 'BLZ' },
  { pfad: 'bic', label: 'BIC' },
  { pfad: 'bafinId', label: 'BaFin-/Versicherer-ID' },
  { pfad: 'hrb', label: 'Handelsregister (HRB)' },
  { pfad: 'telZentral', label: 'Telefon (zentral)' },
  { pfad: 'emailZentral', label: 'E-Mail (zentral)' },
  { pfad: 'filialen', label: 'Filialen / Niederlassungen' },
  { pfad: 'groesse', label: 'Größenindikation', platzhalter: 'Bilanzsumme / Beiträge / AuM' },
  { pfad: 'extRating', label: 'Externes Rating' }
];

const BC_FELDER = [
  { pfad: 'gruppe', label: 'Gruppe / Verbund', art: 'select', optionen: opt(GRUPPE_OPTS) },
  { pfad: 'verbundpartner', label: 'Verbund-/Konzernpartner' },
  { pfad: 'reichweite', label: 'Reichweite', art: 'select', optionen: opt(REICHWEITE_OPTS) },
  { pfad: 'geschaeftsgebiet', label: 'Geschäftsgebiet' },
  { pfad: 'beschraenkungen', label: 'Beschränkungen' }
];

const E_FELDER = [
  {
    pfad: 'gewerblich',
    label: 'Gewerbliches Geschäft',
    art: 'select',
    optionen: opt(GEWERBLICH_OPTS)
  },
  { pfad: 'stornohaftung', label: 'Stornohaftung / Haftungszeiten' },
  {
    pfad: 'verguetung',
    label: 'Vergütung',
    art: 'text',
    breit: true,
    platzhalter: 'Provision/Courtage, Bestand, Ausgabeaufschlag…'
  },
  {
    pfad: 'onboarding',
    label: 'Onboarding / Nachweise',
    art: 'text',
    breit: true,
    platzhalter: 'Erlaubnis, Registereintrag, VSH, Legitimation, Mindestaktivität…'
  }
];

const F_FELDER = [
  { pfad: 'portalUrl', label: 'Vertriebs-/Partnerportal (URL)' },
  { pfad: 'apis', label: 'Schnittstellen / APIs' },
  { pfad: 'sso', label: 'SSO', art: 'select', optionen: opt(JN_OPTS) },
  { pfad: 'bipro', label: 'BiPRO (Versicherer)' },
  { pfad: 'mvp', label: 'Maklerverwaltung / Vergleicher' },
  { pfad: 'easyfin', label: 'EasyFin-Anbindung', art: 'select', optionen: opt(EASYFIN_OPTS) },
  { pfad: 'portalFunktionen', label: 'Portal-Funktionsumfang', art: 'text', breit: true },
  {
    pfad: 'datenzugaenge',
    label: 'Datenzugänge',
    art: 'text',
    breit: true,
    platzhalter: 'Konditionen/Tarife, Status, Bestände…'
  },
  {
    pfad: 'kooperationen',
    label: 'Kooperationen',
    art: 'text',
    breit: true,
    platzhalter: 'Architekten/Bauträger, Software, Pools…'
  }
];

const H_FELDER = [
  {
    pfad: 'bezStatus',
    label: 'Beziehungsstatus',
    art: 'select',
    optionen: [
      { wert: '', label: '-- wählen --' },
      ...Object.keys(BEZ_STATUS).map((k) => ({ wert: k, label: BEZ_STATUS[k].label }))
    ]
  },
  {
    pfad: 'prioritaet',
    label: 'Priorität',
    art: 'select',
    optionen: [
      { wert: '', label: '-- wählen --' },
      { wert: 'hoch', label: 'Hoch' },
      { wert: 'mittel', label: 'Mittel' },
      { wert: 'niedrig', label: 'Niedrig' }
    ]
  },
  { pfad: 'letzterKontakt', label: 'Letzter Kontakt', platzhalter: 'TT.MM.JJJJ' },
  { pfad: 'naechsterSchritt', label: 'Nächster Schritt / To-do' },
  { pfad: 'verantwortlich', label: 'Verantwortlich' },
  { pfad: 'historie', label: 'Historie / Notizen', art: 'text', zeilen: 3, breit: true }
];

const I_FELDER = [
  { pfad: 'quelle', label: 'Quelle' },
  { pfad: 'verifiziert', label: 'Verifiziert', platzhalter: 'ja / nein / teilweise' },
  { pfad: 'stand', label: 'Stand', platzhalter: 'MM/JJJJ' }
];

export default function PartnerBearbeitenDialog({ offen, bank, onSchliessen, onGespeichert }) {
  const [stamm, setStamm] = React.useState({});
  const [profil, setProfil] = React.useState({ ...PARTNER_DEFAULTS });
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  React.useEffect(() => {
    if (!offen || !bank) return;
    setFehler('');
    setStamm({
      name: bank.name || '',
      kategorie: bank.kategorie || 'Sonstige',
      sla: bank.sla || '',
      anbindung: bank.anbindung || '',
      domain: bank.domain || '',
      status: bank.status || 'aktiv',
      auszahlungDarlehen: bank.auszahlungDarlehen || '',
      auszahlungProvision: bank.auszahlungProvision || ''
    });
    setProfil({ ...PARTNER_DEFAULTS, ...(bank.profil || {}) });
  }, [offen, bank]);

  const setP = (pfad, wert) => setProfil((v) => ({ ...v, [pfad]: wert }));
  const setS = (schluessel) => (e) => setStamm((v) => ({ ...v, [schluessel]: e.target.value }));

  const vertragUmschalten = (v) =>
    setProfil((p) => {
      const arr = Array.isArray(p.vertragsarten) ? [...p.vertragsarten] : [];
      const i = arr.indexOf(v);
      if (i >= 0) arr.splice(i, 1);
      else arr.push(v);

      return { ...p, vertragsarten: arr };
    });

  const speichern = async () => {
    setLaeuft(true);
    setFehler('');
    try {
      await onGespeichert({ stamm, profil });
      onSchliessen();
    } catch (e) {
      setFehler(e.message);
    } finally {
      setLaeuft(false);
    }
  };

  const typ = typFelder(superGroup(stamm.kategorie));

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontSize: '.95rem', fontWeight: 700 }}>
        ✏️ Partnerprofil bearbeiten – {bank?.name || ''}
      </DialogTitle>
      <DialogContent dividers sx={{ maxHeight: '72vh' }}>
        <Abschnitt titel="Identifikation" farbe={FARBEN.primaer}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)' },
              gap: 1.25,
              mb: 1.25
            }}
          >
            <TextField
              size="small"
              fullWidth
              label="Name"
              value={stamm.name || ''}
              onChange={setS('name')}
            />
            <TextField
              select
              size="small"
              fullWidth
              label="Kategorie / Partner-Typ"
              value={stamm.kategorie || ''}
              onChange={setS('kategorie')}
            >
              {BANK_CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <Raster felder={IDENT_FELDER} werte={profil} onAendern={setP} />
        </Abschnitt>

        <Abschnitt titel="B · Gruppe / Verbund   ·   C · Geschäftsgebiet" farbe="#1976D2">
          <Raster felder={BC_FELDER} werte={profil} onAendern={setP} />
        </Abschnitt>

        <Abschnitt titel="E · Vermittler-/Tippgeber-Anbindung & Vergütung" farbe="#16a34a">
          <Typography
            sx={{
              fontSize: '.6rem',

              letterSpacing: '.04em',
              color: FARBEN.textSehrLeise,
              fontWeight: 700,
              mb: 0.5
            }}
          >
            Mögliche Verträge
          </Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap mb={1}>
            {VERTRAGSARTEN.map((v) => (
              <FormControlLabel
                key={v}
                control={
                  <Checkbox
                    size="small"
                    checked={(profil.vertragsarten || []).indexOf(v) >= 0}
                    onChange={() => vertragUmschalten(v)}
                  />
                }
                label={<Typography sx={{ fontSize: '.76rem' }}>{v}</Typography>}
              />
            ))}
          </Stack>

          <Typography
            sx={{
              fontSize: '.6rem',

              letterSpacing: '.04em',
              color: FARBEN.textSehrLeise,
              fontWeight: 700,
              mb: 0.5
            }}
          >
            Erlaubnisbezug (GewO)
          </Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap mb={1.25}>
            {ERLAUBNIS.map((e) => (
              <FormControlLabel
                key={e.key}
                control={
                  <Checkbox
                    size="small"
                    checked={!!profil[e.key]}
                    onChange={() => setP(e.key, !profil[e.key])}
                  />
                }
                label={<Typography sx={{ fontSize: '.76rem' }}>{e.label}</Typography>}
              />
            ))}
          </Stack>

          <Raster felder={E_FELDER} werte={profil} onAendern={setP} spalten={2} />
        </Abschnitt>

        <Abschnitt titel="F · Technische Integration & Auszahlungsmodalität" farbe="#1976D2">
          <Raster felder={F_FELDER} werte={profil} onAendern={setP} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)' },
              gap: 1.25,
              mt: 1.25
            }}
          >
            <TextField
              size="small"
              fullWidth
              label="SLA / Bearbeitung"
              value={stamm.sla || ''}
              onChange={setS('sla')}
            />
            <TextField
              size="small"
              fullWidth
              label="Anbindung (kurz)"
              value={stamm.anbindung || ''}
              onChange={setS('anbindung')}
            />
            <TextField
              size="small"
              fullWidth
              multiline
              rows={2}
              label="Auszahlungsmodalität Darlehen"
              value={stamm.auszahlungDarlehen || ''}
              onChange={setS('auszahlungDarlehen')}
            />
            <TextField
              size="small"
              fullWidth
              multiline
              rows={2}
              label="Auszahlung Provision (nur Modalität — Struktur → EasyBill)"
              value={stamm.auszahlungProvision || ''}
              onChange={setS('auszahlungProvision')}
            />
          </Box>
        </Abschnitt>

        {typ ? (
          <Abschnitt titel={typ.titel} farbe={FARBEN.primaer}>
            <Raster felder={typ.felder} werte={profil} onAendern={setP} spalten={2} />
          </Abschnitt>
        ) : null}

        <Abschnitt titel="H · Beziehungsmanagement & Status" farbe="var(--ef-ton-text-lila)">
          <Raster felder={H_FELDER} werte={profil} onAendern={setP} />
        </Abschnitt>

        <Abschnitt titel="I · Quelle & Datenqualität" farbe="#6b7280">
          <Raster felder={I_FELDER} werte={profil} onAendern={setP} />
        </Abschnitt>

        {fehler ? (
          <Typography sx={{ fontSize: '.75rem', color: '#dc2626', mt: 1 }}>{fehler}</Typography>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button sx={{ textTransform: 'none' }} onClick={onSchliessen}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={laeuft || !String(stamm.name || '').trim()}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={speichern}
        >
          {laeuft ? 'Speichert…' : 'Profil speichern'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

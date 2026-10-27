// ─────────────────────────────────────────────────────────────────────────────
// FeldKatalog — generischer, datengetriebener Formularblock (Phase 0 der
// Nativ-Migration). Rendert eine Feldliste ({pfad, label, typ, optionen})
// direkt auf ein Datenobjekt (applicantData): Texte/Beträge/Daten committen
// beim Verlassen des Felds (Blur = Autosave-Anstoß), Selects sofort.
// Erstverbraucher: EasyBaufi Pro nativ; danach für alle Modul-Ports nutzbar.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Autocomplete,
  Box,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  Typography
} from '@mui/material';
import { InfoTip } from './InfoTip';
import { feldStil, liesPfad } from './feldWerkzeuge';
import { feldAttribute, markierungStil, useMarkierung } from './markierung';
import { bankFilterOptions } from '@/moduleNativ/banken/bankenSuche';
import { formatDeZahl, parseDeZahl, rohZahlText } from '@/utils/zahlFormat';

function EinzelFeld({ feld, wert, onCommit }) {
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  // Beträge (Martin 01.10.2026: „1000er mit . trennen: 100.000.000,00"):
  // ohne Fokus deutsch formatiert, im Fokus Rohwert mit Komma — kein
  // Cursor-Springen; beim Verlassen deutsch geparst und als ZAHL committet.
  const [fokus, setFokus] = React.useState(false);
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  // Weiß = Eingabe, grau = Informations-/Rechenfeld (Konvention Martin 11.08.).
  // Blau markierte Felder des Bibi-Fallchats (markierung.js): Rahmen + Begruendung.
  const markierung = useMarkierung().markiert.get(feld.pfad);
  const klein = {
    size: 'small',
    fullWidth: true,
    sx: { ...feldStil(Boolean(feld.nurLesen)), ...markierungStil(markierung) },
    // data-feldpfad: der Fallchat scrollt das gerade gefragte Feld hierüber in
    // den Sichtbereich (markierung.scrolleZuFeld).
    ...feldAttribute(feld.pfad)
  };
  // Begründung des Fallchats („warum wie angepasst") als Hilfetext — bisher
  // stand sie nur am Katalog-Autocomplete, Select/Text/Betrag/Datum zeigten
  // nichts (Martin 14.09.2026).
  const hilfe = markierung?.begruendung || feld.hilfetext || undefined;

  // `feld.tipp` (optional, additiv) — Erklärtext als ⓘ am Feldlabel. Damit sind
  // die Infobutton der Feldkataloge reine Datenpflege im jeweiligen
  // Katalog-Modul (Infobutton-Sweep 03.08.); ohne `tipp` bleibt das Label ein
  // reiner String und die Darstellung unverändert.
  const beschriftung = feld.tipp ? (
    <Box component="span">
      {feld.label}
      <InfoTip text={feld.tipp} />
    </Box>
  ) : (
    feld.label
  );

  if (feld.typ === 'select' || feld.typ === 'bool') {
    const optionen =
      feld.typ === 'bool'
        ? [
            { wert: true, label: 'Ja' },
            { wert: false, label: 'Nein' }
          ]
        : (feld.optionen ?? []);
    return (
      <TextField
        select
        label={beschriftung}
        value={wert ?? ''}
        {...klein}
        helperText={hilfe}
        onChange={(e) => onCommit(feld, e.target.value === '' ? undefined : e.target.value)}>
        <MenuItem value="">
          <em>—</em>
        </MenuItem>
        {optionen.map((o) => (
          <MenuItem key={String(o.wert)} value={o.wert}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>
    );
  }

  /**
   * `typ: 'katalog'` — Autocomplete mit Vorschlagsliste UND Freitext (freeSolo).
   * Martins Vorgabe 30.07.: „außerdem fehlt hier die auswahl der Kasse als option
   * maximale datentiefe bei bausparkassen ist notwendig aber optional" — die
   * Liste soll führen, ohne einen abweichenden Namen zu verbieten.
   */
  if (feld.typ === 'katalog') {
    const optionen = (feld.optionen ?? []).map((o) =>
      typeof o === 'string' ? o : (o.label ?? String(o.wert))
    );

    return (
      <Autocomplete
        freeSolo
        size="small"
        fullWidth
        // Unscharfe Suche (11.08.): trifft Kassen/Banken auch bei Abkürzung
        // („LBS Süd") oder Tippfehler — derselbe Helfer wie in EasyDocs.
        filterOptions={bankFilterOptions((o) => String(o ?? ''))}
        options={optionen}
        value={wert ?? ''}
        inputValue={String(entwurf ?? '')}
        onInputChange={(_ev, neu) => setEntwurf(neu)}
        onChange={(_ev, neu) => onCommit(feld, neu === '' || neu == null ? undefined : neu)}
        onBlur={() => {
          const neu = String(entwurf ?? '').trim();
          if (neu !== String(wert ?? '')) onCommit(feld, neu === '' ? undefined : neu);
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label={beschriftung}
            placeholder={feld.platzhalter ?? undefined}
            helperText={hilfe}
            sx={{ ...feldStil(Boolean(feld.nurLesen)), ...markierungStil(markierung) }}
            inputProps={{ ...params.inputProps, ...feldAttribute(feld.pfad) }}
          />
        )}
      />
    );
  }

  const typProps =
    feld.typ === 'datum'
      ? { type: 'date', InputLabelProps: { shrink: true } }
      : feld.typ === 'betrag'
        ? {
            type: 'text',
            inputProps: { inputMode: 'decimal' },
            InputLabelProps: { shrink: true },
            InputProps: { endAdornment: <InputAdornment position="end">€</InputAdornment> },
            onFocus: () => {
              setFokus(true);
              setEntwurf(rohZahlText(wert).replace('.', ','));
            }
          }
        : {};

  const anzeigeWert =
    feld.typ === 'datum'
      ? String(entwurf ?? '').slice(0, 10)
      : feld.typ === 'betrag' && !fokus
        ? formatDeZahl(wert)
        : (entwurf ?? '');

  return (
    <TextField
      label={beschriftung}
      value={anzeigeWert}
      {...klein}
      {...typProps}
      // `platzhalter`/`hilfetext` sind optional und additiv: leere Analysefelder
      // können damit den bereits erfassten Klassik-Wert als Vorschlag zeigen,
      // ohne ihn zu kopieren (Datenhaltung bleibt getrennt).
      placeholder={feld.platzhalter ?? undefined}
      helperText={hilfe}
      onChange={(e) => setEntwurf(e.target.value)}
      onBlur={() => {
        if (feld.typ === 'betrag') setFokus(false);
        const neu = feld.typ === 'betrag' ? parseDeZahl(entwurf) : entwurf;
        const alt =
          feld.typ === 'datum'
            ? String(wert ?? '').slice(0, 10)
            : feld.typ === 'betrag'
              ? parseDeZahl(wert)
              : (wert ?? '');
        if (neu !== alt) onCommit(feld, neu === '' ? undefined : neu);
      }}
    />
  );
}

export default function FeldKatalog({ titel, felder, daten, onAenderung, spalten }) {
  const raster = spalten ?? { xs: 12, sm: 6, md: 4 };
  const commit = (feld, wertNeu) => onAenderung(feld.pfad, wertNeu);

  return (
    <Box mb={3}>
      {titel ? (
        <Typography fontWeight={600} fontSize={14} mb={2}>
          {titel}
        </Typography>
      ) : null}
      <Grid container spacing={2}>
        {felder.map((feld) => (
          <Grid item key={feld.pfad} {...(feld.spalten ?? raster)}>
            <EinzelFeld
              feld={feld}
              // Optionaler Lese-Transform (feld.lies): normalisiert Alt-Werte
              // beim Anzeigen (z. B. gender 'MALE' → 'HERR'), ohne die
              // gespeicherten Daten anzufassen — geschrieben wird erst bei
              // einer neuen Auswahl, dann kanonisch (Klassik↔Pro-Matching).
              wert={
                typeof feld.lies === 'function'
                  ? feld.lies(liesPfad(daten, feld.pfad))
                  : liesPfad(daten, feld.pfad)
              }
              onCommit={commit}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

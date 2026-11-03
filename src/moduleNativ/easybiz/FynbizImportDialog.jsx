// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Unternehmens-Import aus fynbiz/FinCompare (Dialog zum Kopf-Button
// „⇩ Import fynbiz" direkt neben „+ Neu hinzufügen").
//
// Ablauf in drei Schritten, ohne Zwischenspeicher:
//   1. Datei wählen (CSV/TSV/JSON) oder Inhalt einfügen → leseUnternehmen()
//   2. Vorschau: erkannte Spalten, Warnungen je Zeile, Dublettenabgleich gegen
//      den Bestand (Dry-Run auf /api/easybiz/import — schreibt nichts)
//   3. Import: nur die angehakten Zeilen werden angelegt; das Protokoll bleibt
//      sichtbar, damit fehlgeschlagene Zeilen nachvollziehbar sind.
//
// Warum Datei und nicht API: die Partner-APIs von fynbiz sind schreibend-only
// (Begründung im Kopf von fynbizImport.js) — ein Abruf des Unternehmensbestands
// ist nicht dokumentiert. Excel-Exporte bitte vorher als CSV speichern.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { FynbizZeichen } from '@/views/components/FynbizLogo';

import { Kleinlabel, Pille } from './bausteine';
import { fynbizImport } from './datenquelle';
import { adresseKurz, doppelteInDatei, leseUnternehmen } from './fynbizImport';
import { FARBE } from './konstanten';

const td = { fontSize: 14, py: 0.9, verticalAlign: 'top' };
const th = {
  fontWeight: 700,
  fontSize: 12,

  color: 'text.secondary',
  py: 1
};

/** Anzeigenamen der erkannten Spalten (Plaketten über der Vorschau). */
const FELD_LABEL = {
  firmenname: 'Firma',
  rechtsform: 'Rechtsform',
  strasse: 'Straße',
  hausnummer: 'Hausnr.',
  plz: 'PLZ',
  ort: 'Ort',
  land: 'Land',
  gruendungsdatum: 'Gründung',
  sektor: 'Branchenschlüssel',
  branche: 'Branche',
  email: 'E-Mail',
  telefon: 'Telefon',
  webseite: 'Web',
  ustId: 'USt-ID',
  hrNummer: 'HR-Nummer',
  mitarbeiter: 'Mitarbeiter',
  apAnrede: 'AP Anrede',
  apVorname: 'AP Vorname',
  apNachname: 'AP Nachname',
  apEmail: 'AP E-Mail',
  apTelefon: 'AP Telefon',
  apPosition: 'AP Position',
  betrag: 'Betrag',
  produkt: 'Produkt',
  laufzeit: 'Laufzeit',
  zwecke: 'Zweck',
  status: 'Status',
  fremdId: 'fynbiz-ID',
  notiz: 'Notiz'
};

export default function FynbizImportDialog({ offen, onClose, onFertig }) {
  const dateiFeld = useRef(null);
  const [dateiname, setDateiname] = useState('');
  const [gelesen, setGelesen] = useState(null); // Rückgabe von leseUnternehmen()
  const [auswahl, setAuswahl] = useState([]); // boolean je Satz
  const [bestand, setBestand] = useState([]); // Dry-Run-Treffer je Satz
  const [protokoll, setProtokoll] = useState({}); // Satz-Index → Ergebniszeile
  const [laeuft, setLaeuft] = useState('');
  const [meldung, setMeldung] = useState('');
  const [ergebnis, setErgebnis] = useState(null);

  const doppelt = useMemo(() => new Set(gelesen ? doppelteInDatei(gelesen.saetze) : []), [gelesen]);

  const anzahlGewaehlt = auswahl.filter(Boolean).length;
  const erkannteFelder = gelesen ? Object.keys(gelesen.zuordnung ?? {}) : [];

  function zuruecksetzen() {
    setDateiname('');
    setGelesen(null);
    setAuswahl([]);
    setBestand([]);
    setProtokoll({});
    setMeldung('');
    setErgebnis(null);
    setLaeuft('');
  }

  function schliessen() {
    zuruecksetzen();
    onClose?.();
  }

  /** Text (aus Datei oder Einfügung) lesen und direkt gegen den Bestand prüfen. */
  async function uebernehmen(text, name) {
    setErgebnis(null);
    setProtokoll({});
    setMeldung('');
    const gelesenNeu = leseUnternehmen(text);
    setDateiname(name || '');
    setGelesen(gelesenNeu);

    if (gelesenNeu.fehlerText) {
      setAuswahl([]);
      setBestand([]);
      setMeldung(gelesenNeu.fehlerText);

      return;
    }

    // Vorbelegung: alles anhaken, was keinen Pflichtfehler hat.
    const start = gelesenNeu.saetze.map((s) => !s.fehler.length);
    setAuswahl(start);

    // Dry-Run: Abgleich mit den vorhandenen EasyBiz-Vorgängen.
    setLaeuft('pruefen');
    try {
      const antwort = await fynbizImport(
        gelesenNeu.saetze.map((s) => s.unternehmen),
        { anlegen: false, dateiname: name || '' }
      );
      const treffer = antwort?.treffer ?? [];
      setBestand(treffer);
      // Bereits vorhandene Firmen sind vorab abgewählt — bewusst nachhakbar.
      setAuswahl(start.map((an, i) => an && !treffer[i]?.vorhanden));
    } catch (e) {
      setMeldung(`Abgleich mit dem Bestand nicht möglich: ${e.message}`);
      setBestand([]);
    } finally {
      setLaeuft('');
    }
  }

  async function dateiGewaehlt(e) {
    const datei = e.target.files?.[0];
    if (!datei) return;
    const text = await datei.text();
    e.target.value = '';
    await uebernehmen(text, datei.name);
  }

  async function importieren() {
    if (!gelesen || !anzahlGewaehlt) return;
    setLaeuft('import');
    setMeldung('');
    try {
      // Original-Indizes mitführen, damit das Protokoll wieder an der richtigen
      // Vorschauzeile landet (die Auswahl ist lückenhaft).
      const indizes = gelesen.saetze.map((_, i) => i).filter((i) => auswahl[i]);
      const liste = indizes.map((i) => gelesen.saetze[i].unternehmen);
      const antwort = await fynbizImport(liste, { anlegen: true, dateiname });

      const zurueck = {};
      for (const zeile of antwort?.zeilen ?? []) {
        const originalIndex = indizes[zeile.index];
        if (originalIndex !== undefined) zurueck[originalIndex] = zeile;
      }
      setProtokoll(zurueck);
      setErgebnis(antwort);
      if (antwort?.angelegt > 0) onFertig?.(antwort);
    } catch (e) {
      setMeldung(`Import fehlgeschlagen: ${e.message}`);
    } finally {
      setLaeuft('');
    }
  }

  return (
    <Dialog open={!!offen} onClose={schliessen} maxWidth="lg" fullWidth>
      <DialogTitle
        sx={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.25 }}
      >
        <FynbizZeichen groesse={22} />
        Unternehmen aus fynbiz importieren
      </DialogTitle>
      <DialogContent dividers>
        <Alert severity="info" sx={{ mb: 2, fontSize: 14 }}>
          Die fynbiz/FinCompare-Partner-API kann Daten nur <strong>entgegennehmen</strong> (Lead-
          und Opportunity-Endpunkt) — einen Abruf des Unternehmensbestands gibt es dort nicht.
          Deshalb läuft der Import über den <strong>Datei-Export aus dem fynbiz-Portal</strong>:
          CSV, TSV oder JSON. Excel-Listen bitte vorher als CSV speichern. Erkannt werden sowohl die
          fynbiz-Feldnamen (company_name, company_zip_code …) als auch deutsche Überschriften
          {' („Firmenname“, „PLZ“, „Gründungsdatum“).'}
        </Alert>

        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
          <Button
            variant="outlined"
            onClick={() => dateiFeld.current?.click()}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Datei wählen (CSV/TSV/JSON)
          </Button>
          <input
            ref={dateiFeld}
            type="file"
            accept=".csv,.tsv,.txt,.json,text/csv,application/json"
            style={{ display: 'none' }}
            onChange={dateiGewaehlt}
          />
          {dateiname ? (
            <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>{dateiname}</Typography>
          ) : null}
          <Box sx={{ flex: 1 }} />
          {gelesen && !gelesen.fehlerText ? (
            <Typography sx={{ fontSize: 14 }}>
              {gelesen.saetze.length} Sätze gelesen · {anzahlGewaehlt} ausgewählt
            </Typography>
          ) : null}
        </Box>

        {!gelesen ? (
          <Box>
            <Kleinlabel>… oder Inhalt einfügen</Kleinlabel>
            <TextField
              multiline
              minRows={5}
              fullWidth
              size="small"
              placeholder={
                'company_name;company_street_address;company_house_number;company_zip_code;company_city_name;company_foundation_date\n' +
                'Musterbau GmbH;Musterstraße;12;60313;Frankfurt;01.03.2015'
              }
              onPaste={(e) => {
                const text = e.clipboardData?.getData('text') ?? '';
                if (text.trim()) {
                  e.preventDefault();
                  uebernehmen(text, 'Einfügung');
                }
              }}
            />
          </Box>
        ) : null}

        {laeuft ? <LinearProgress sx={{ my: 1.5 }} /> : null}

        {meldung ? (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {meldung}
          </Alert>
        ) : null}

        {gelesen && !gelesen.fehlerText ? (
          <Box>
            <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1.25 }}>
              <Pille farbe={FARBE.dunkel} hintergrund={FARBE.tealHell}>
                Format: {gelesen.format.toUpperCase()}
              </Pille>
              {erkannteFelder.map((f) => (
                <Pille key={f}>{FELD_LABEL[f] ?? f}</Pille>
              ))}
              {gelesen.unbekannt.length ? (
                <Pille farbe="var(--ef-ton-text-gelb)" hintergrund={FARBE.gelbHell}>
                  {gelesen.unbekannt.length} Spalte(n) nicht zugeordnet:{' '}
                  {gelesen.unbekannt.slice(0, 6).join(', ')}
                  {gelesen.unbekannt.length > 6 ? ' …' : ''}
                </Pille>
              ) : null}
            </Box>

            <Box
              sx={{
                maxHeight: 380,
                overflow: 'auto',
                border: `1px solid ${FARBE.rahmen}`,
                borderRadius: 2
              }}
            >
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={th}>
                      <Checkbox
                        size="small"
                        checked={anzahlGewaehlt > 0 && anzahlGewaehlt === auswahl.length}
                        indeterminate={anzahlGewaehlt > 0 && anzahlGewaehlt < auswahl.length}
                        // Zeilen mit Pflichtfehler bleiben immer abgewählt.
                        onChange={(e) =>
                          setAuswahl(
                            gelesen.saetze.map((s) => (s.fehler.length ? false : e.target.checked))
                          )
                        }
                      />
                    </TableCell>
                    <TableCell sx={th}>Firma</TableCell>
                    <TableCell sx={th}>Anschrift</TableCell>
                    <TableCell sx={th}>Ansprechpartner</TableCell>
                    <TableCell sx={th}>Vorhaben</TableCell>
                    <TableCell sx={th}>Hinweise</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {gelesen.saetze.map((satz, i) => {
                    const u = satz.unternehmen;
                    const vorhanden = bestand[i]?.vorhanden;
                    const ap = u.ansprechpartner;
                    const zeile = protokoll[i];

                    return (
                      <TableRow key={i} hover>
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            disabled={!!satz.fehler.length || !!ergebnis}
                            checked={!!auswahl[i]}
                            onChange={(e) =>
                              setAuswahl(auswahl.map((a, j) => (j === i ? e.target.checked : a)))
                            }
                          />
                        </TableCell>
                        <TableCell sx={{ ...td, fontWeight: 600 }}>
                          {u.firmenname || <em>ohne Namen</em>}
                          {u.rechtsform || u.gruendungsdatum ? (
                            <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                              {u.rechtsform}
                              {u.gruendungsdatum ? ` · seit ${u.gruendungsdatum}` : ''}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell sx={td}>{adresseKurz(u) || '—'}</TableCell>
                        <TableCell sx={td}>
                          {ap ? `${ap.vorname} ${ap.nachname}`.trim() || ap.email : '—'}
                          {ap?.position ? (
                            <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                              {ap.position}
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell sx={td}>
                          {u.betrag ? `${u.betrag.toLocaleString('de-DE')} €` : '—'}
                          {u.produkt ? ` · ${u.produkt}` : ''}
                        </TableCell>
                        <TableCell sx={td}>
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            {satz.fehler.map((f) => (
                              <Pille key={f} farbe={FARBE.rotDunkel} hintergrund={FARBE.rotHell}>
                                {f}
                              </Pille>
                            ))}
                            {vorhanden ? (
                              <Pille farbe="var(--ef-ton-text-gelb)" hintergrund={FARBE.gelbHell}>
                                Vorgang {vorhanden.vorgangsnummer} vorhanden
                                {bestand[i]?.genau ? '' : ' (Namensgleichheit)'}
                              </Pille>
                            ) : null}
                            {doppelt.has(i) ? (
                              <Pille farbe="var(--ef-ton-text-gelb)" hintergrund={FARBE.gelbHell}>
                                Dublette in der Datei
                              </Pille>
                            ) : null}
                            {zeile?.status === 'angelegt' ? (
                              <Pille>angelegt · {zeile.vorgangsnummer}</Pille>
                            ) : null}
                            {zeile?.status === 'fehler' ? (
                              <Pille farbe={FARBE.rotDunkel} hintergrund={FARBE.rotHell}>
                                {zeile.meldung}
                              </Pille>
                            ) : null}
                          </Box>
                          {!satz.fehler.length && satz.warnungen.length ? (
                            <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.4 }}>
                              {satz.warnungen.join(' · ')}
                            </Typography>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>

            <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 1.25 }}>
              Je ausgewählter Zeile entstehen: ein Geschäftskunde im Kundenstamm, ein
              {' EasyBiz-Vorgang (Zweck „Kapitalbeschaffung“) '}
              mit der Firma auf Position 1 und — wenn Personendaten vorhanden sind — der
              Ansprechpartner als Privatkunde auf Position 2. Die Firmendaten stehen danach im
              {' Reiter „Unternehmen“ '}
              (Quelle: fynbiz — das ersetzt keinen Handelsregisterauszug).
            </Typography>
          </Box>
        ) : null}

        {ergebnis ? (
          <Alert severity={ergebnis.fehlerhaft ? 'warning' : 'success'} sx={{ mt: 2 }}>
            {ergebnis.angelegt} Vorgang/Vorgänge angelegt
            {ergebnis.fehlerhaft ? `, ${ergebnis.fehlerhaft} fehlgeschlagen` : ''}.
          </Alert>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        {gelesen ? (
          <Button onClick={zuruecksetzen} sx={{ textTransform: 'none' }}>
            Andere Datei
          </Button>
        ) : null}
        <Box sx={{ flex: 1 }} />
        <Button onClick={schliessen} sx={{ textTransform: 'none' }}>
          {ergebnis ? 'Schließen' : 'Abbrechen'}
        </Button>
        <Button
          variant="contained"
          disabled={!anzahlGewaehlt || !!laeuft || !!ergebnis}
          onClick={importieren}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            background: FARBE.primaer,
            '&:hover': { background: FARBE.dunkel }
          }}
        >
          {laeuft === 'import'
            ? 'Wird importiert…'
            : `${anzahlGewaehlt || ''} Unternehmen importieren`.trim()}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Sub-Reiter „Unternehmen".
//
// Reihenfolge wie im HTML-Embed:
//   (a) 🏢 Handelsregister-Auszug (openregister.de + Statuspille, „🔎 Alle Details")
//   (b) Unternehmensdaten (zweispaltig, aus demselben Snapshot befüllt)
//   (c) 💼 Firmenwertermittlung & Beteiligungen
//   (d) Personen im Unternehmen
//   (e) Kontaktpersonen
//   (f) Crefo Rating
//   (g) Geschäftstätigkeit (Industrie + WZ-2008-Schlagworte)
//
// Ist noch kein Registersatz am Vorgang hinterlegt, steht oben die Firmenabfrage
// (Original: Karte „🔍 Firmenabfrage via externe API" der Neuanlage) — inklusive
// der rotierenden Ladeschritte.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoZeile, Karte, KLEIN, Kleinlabel, Pille } from './bausteine';
import FirmaDetailDialog from './FirmaDetailDialog';
import Firmenwert, { gesellschafterAusRegister } from './Firmenwert';
import { firmaFreitext } from './datenquelle';
import { anschrift, gruendungKurz, registerStatus, vertreterZeilen } from './firmaHelfer';
import { FARBE, TEXTE } from './konstanten';
import { zeitpunktDe } from './rechnen';

export const UNTERNEHMEN_START = {
  telefon: '',
  webseite: '',
  steuernummer: '',
  ustId: '',
  iban: '',
  monatsumsatz: '',
  personen: [],
  kontaktpersonen: [],
  crefoNummer: '',
  crefoZeilen: [],
  industrie: '',
  wirtschaftszweige: ''
};

/** Karte „🔍 Firmenabfrage via externe API" mit rotierender Ladeleiste. */
function Firmenabfrage({ onTreffer, onMeldung }) {
  const [q, setQ] = useState('');
  const [laedt, setLaedt] = useState(false);
  const [schritt, setSchritt] = useState(0);
  const [fehler, setFehler] = useState('');
  const [erfolg, setErfolg] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearInterval(timer.current), []);

  async function abfragen() {
    const text = q.trim();
    if (!text) return;
    setLaedt(true);
    setFehler('');
    setErfolg(false);
    setSchritt(0);
    timer.current = setInterval(() => setSchritt((i) => (i + 1) % TEXTE.ladeSchritte.length), 900);
    try {
      const d = await firmaFreitext(text);
      if (!d?.gefunden) {
        setFehler(TEXTE.keinTreffer(text));

        return;
      }
      const snapshot = { ...d, abgefragtAm: new Date().toISOString() };
      setErfolg(true);
      onTreffer?.(snapshot);
      onMeldung?.(`✓ ${d.name} aus dem Handelsregister übernommen`, 'ok');
    } catch (e) {
      setFehler(e.message ? `⚠ ${e.message}` : TEXTE.nichtErreichbar);
    } finally {
      clearInterval(timer.current);
      setLaedt(false);
    }
  }

  return (
    <Karte
      titel="🔍 Firmenabfrage via externe API"
      unterTitel="Firmennamen oder HR-Nummer eingeben – Daten werden automatisch befüllt"
      sx={{ border: `1.5px solid ${FARBE.primaer}40` }}
      kopfSx={{ background: FARBE.tealHell }}
    >
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <TextField
          {...KLEIN}
          placeholder="z. B. Muster GmbH oder HRB 123456"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') abfragen();
          }}
        />
        <Button
          variant="contained"
          disabled={laedt}
          onClick={abfragen}
          sx={{
            whiteSpace: 'nowrap',
            textTransform: 'none',
            fontWeight: 700,
            background: FARBE.primaer,
            '&:hover': { background: FARBE.dunkel }
          }}
        >
          Abfragen
        </Button>
      </Box>
      {laedt ? (
        <Typography sx={{ fontSize: 13.5, color: FARBE.primaer, mt: 1.25 }}>
          {TEXTE.ladeSchritte[schritt]}
        </Typography>
      ) : null}
      {fehler ? (
        <Typography sx={{ fontSize: 13.5, color: FARBE.rotDunkel, mt: 1.25 }}>{fehler}</Typography>
      ) : null}
      {erfolg ? (
        <Typography sx={{ fontSize: 13.5, color: FARBE.gruenDunkel, mt: 1.25 }}>
          ✓ {TEXTE.apiTreffer}
        </Typography>
      ) : null}
    </Karte>
  );
}

/** Einfache, editierbare Namensliste (Personen im Unternehmen, Kontaktpersonen). */
function PersonenTabelle({ titel, spalten, zeilen, onAendern, leerText }) {
  const th = { fontSize: 12.5, fontWeight: 700, color: 'text.secondary' };
  const neu = () => ({
    id: `p${Date.now()}`,
    ...Object.fromEntries(spalten.map((s) => [s.id, '']))
  });

  return (
    <Karte
      titel={titel}
      bodySx={{ p: 0 }}
      aktion={
        <Button
          size="small"
          onClick={() => onAendern([...(zeilen ?? []), neu()])}
          sx={{ textTransform: 'none' }}
        >
          + Person hinzufügen
        </Button>
      }
    >
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow>
              {spalten.map((s) => (
                <TableCell key={s.id} sx={th}>
                  {s.label}
                </TableCell>
              ))}
              <TableCell sx={{ ...th, width: 40 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {(zeilen ?? []).map((z) => (
              <TableRow key={z.id}>
                {spalten.map((s) => (
                  <TableCell key={s.id} sx={{ py: 0.5 }}>
                    <TextField
                      {...KLEIN}
                      value={z[s.id] ?? ''}
                      placeholder={s.label}
                      onChange={(e) =>
                        onAendern(
                          zeilen.map((x) => (x.id === z.id ? { ...x, [s.id]: e.target.value } : x))
                        )
                      }
                      sx={{ '& .MuiOutlinedInput-input': { fontSize: 13.5, py: 0.5 } }}
                    />
                  </TableCell>
                ))}
                <TableCell sx={{ py: 0.5 }}>
                  <IconButton
                    size="small"
                    aria-label="Zeile entfernen"
                    onClick={() => onAendern(zeilen.filter((x) => x.id !== z.id))}
                  >
                    <Icon icon="mdi:trash-can-outline" width={16} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!(zeilen ?? []).length ? (
              <TableRow>
                <TableCell
                  colSpan={spalten.length + 1}
                  sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}
                >
                  {leerText}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Box>
    </Karte>
  );
}

export default function TabUnternehmen({
  register,
  onRegister,
  stand,
  onAendern,
  firmenwertStand,
  onFirmenwert,
  serverStand,
  onMeldung
}) {
  const [detailOffen, setDetailOffen] = useState(false);
  const u = { ...UNTERNEHMEN_START, ...(stand ?? {}) };
  const setze = (k, v) => onAendern({ ...u, [k]: v });

  const a = anschrift(register);
  const st = registerStatus(register);
  const vert = vertreterZeilen(register);

  /** Nach einer Abfrage: Snapshot übernehmen und die Gesellschafterliste vorbelegen. */
  function trefferUebernehmen(snapshot) {
    onRegister?.(snapshot);
    if (!firmenwertStand?.gesellschafter?.length) {
      onFirmenwert?.({
        ...(firmenwertStand ?? {}),
        gesellschafter: gesellschafterAusRegister(snapshot)
      });
    }
  }

  return (
    <Box>
      {!register?.name ? (
        <Firmenabfrage onTreffer={trefferUebernehmen} onMeldung={onMeldung} />
      ) : (
        <Karte
          titel={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              🏢 Handelsregister-Auszug
              <Box component="span" sx={{ fontSize: 12.5, fontWeight: 400, color: 'text.secondary' }}>
                openregister.de
              </Box>
              <Pille
                farbe="#fff"
                hintergrund={st.aktiv ? FARBE.gruen : FARBE.rot}
                sx={{ border: 'none' }}
              >
                {st.txt}
              </Pille>
            </Box>
          }
          sx={{ border: `1.5px solid ${FARBE.primaer}4d` }}
          kopfSx={{ background: FARBE.tealHell }}
          aktion={
            <Button
              size="small"
              onClick={() => setDetailOffen(true)}
              sx={{ textTransform: 'none' }}
            >
              🔎 Alle Details
            </Button>
          }
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <InfoZeile k="Name" v={<strong>{register.name}</strong>} />
              <InfoZeile k="Rechtsform" v={register.rechtsform} />
              <InfoZeile k="Anschrift / Sitz" v={a.voll || a.sitz} />
              <InfoZeile k="Unternehmensgegenstand" v={register.gegenstand} />
            </Grid>
            <Grid item xs={12} md={6}>
              <InfoZeile k="HR-Nummer" v={register.hrNummer} mono />
              <InfoZeile k="Registergericht" v={register.registerGericht} />
              <InfoZeile k="Stammkapital" v={register.kapital} />
              <InfoZeile k="Gegründet" v={gruendungKurz(register)} />
              <InfoZeile
                k="Vertretungsberechtigte"
                v={
                  vert.length ? (
                    <Box>
                      {vert.map((v) => (
                        <Box key={v}>{v}</Box>
                      ))}
                    </Box>
                  ) : null
                }
              />
            </Grid>
          </Grid>
          <Typography
            sx={{
              fontSize: 12.5,
              color: 'text.secondary',
              mt: 1,
              pt: 1,
              borderTop: `1px solid ${FARBE.rahmen}`
            }}
          >
            Quelle: openregister.de
            {register.companyId ? ` · ID ${register.companyId}` : ''}
            {register.abgefragtAm ? ` · abgefragt ${zeitpunktDe(register.abgefragtAm)}` : ''}
          </Typography>
        </Karte>
      )}

      {/* ── Unternehmensdaten ─────────────────────────────────────────────── */}
      <Karte titel="Unternehmensdaten">
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <InfoZeile k="* Name" v={register?.name} />
            <InfoZeile k="Straße, Hausnummer" v={register?.strasse} />
            <InfoZeile k="PLZ, Ort" v={a.sitz} />
            <InfoZeile k="Land" v="🇩🇪 Deutschland" />
            <Box sx={{ mt: 1.5 }}>
              <TextField
                {...KLEIN}
                label="Telefonnummer"
                value={u.telefon}
                onChange={(e) => setze('telefon', e.target.value)}
                sx={{ mb: 1.5 }}
              />
              <TextField
                {...KLEIN}
                label="Webseite"
                value={u.webseite}
                onChange={(e) => setze('webseite', e.target.value)}
              />
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <InfoZeile k="HR Nummer" v={register?.hrNummer} mono />
            <InfoZeile k="Gründungsdatum" v={gruendungKurz(register)} />
            <InfoZeile k="Rechtsform" v={register?.rechtsform} />
            <Box sx={{ mt: 1.5, display: 'grid', gap: 1.5 }}>
              <TextField
                {...KLEIN}
                label="Steuernummer"
                placeholder="000/000/00000"
                value={u.steuernummer}
                onChange={(e) => setze('steuernummer', e.target.value)}
              />
              <TextField
                {...KLEIN}
                label="USt-ID"
                placeholder="DE000000000"
                value={u.ustId}
                onChange={(e) => setze('ustId', e.target.value)}
              />
              <TextField
                {...KLEIN}
                label="IBAN"
                placeholder="DE00 0000 0000 0000 0000 00"
                value={u.iban}
                onChange={(e) => setze('iban', e.target.value)}
              />
            </Box>
          </Grid>
        </Grid>
        <Box sx={{ mt: 2, pt: 1.5, borderTop: `1px solid ${FARBE.rahmen}` }}>
          <TextField
            {...KLEIN}
            label="Durchschnittlicher Monatsumsatz (letzte 6 Monate)"
            value={u.monatsumsatz}
            onChange={(e) => setze('monatsumsatz', e.target.value)}
          />
        </Box>
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 1 }}>
          Steuernummer und IBAN liefert openregister.de nicht — diese Felder bleiben manuell.
        </Typography>
      </Karte>

      {/* ── Firmenwertermittlung ──────────────────────────────────────────── */}
      <Firmenwert
        stand={firmenwertStand}
        onAendern={onFirmenwert}
        serverStand={serverStand}
        firmaName={register?.name || ''}
        onMeldung={onMeldung}
      />

      {/* ── Personen ──────────────────────────────────────────────────────── */}
      <PersonenTabelle
        titel="Personen im Unternehmen"
        spalten={[
          { id: 'name', label: 'Name' },
          { id: 'wirtBerechtigt', label: 'Wirt. Berechtigte(r)' },
          { id: 'veritaScore', label: 'Verita Score' },
          { id: 'quelle', label: 'Quelle' }
        ]}
        zeilen={u.personen}
        onAendern={(v) => setze('personen', v)}
        leerText="Noch keine Personen erfasst. Vertretungsberechtigte stehen im Handelsregister-Auszug."
      />

      <PersonenTabelle
        titel="Kontaktpersonen"
        spalten={[
          { id: 'name', label: 'Name' },
          { id: 'rolle', label: 'Rolle' },
          { id: 'firma', label: 'Firma' },
          { id: 'telefon', label: 'Telefon' },
          { id: 'email', label: 'E-Mail' }
        ]}
        zeilen={u.kontaktpersonen}
        onAendern={(v) => setze('kontaktpersonen', v)}
        leerText="Noch keine Kontaktperson erfasst."
      />

      {/* ── Crefo Rating ──────────────────────────────────────────────────── */}
      <Karte titel="Crefo Rating">
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={4}>
            <TextField
              {...KLEIN}
              label="Crefonummer"
              value={u.crefoNummer}
              onChange={(e) => setze('crefoNummer', e.target.value)}
            />
          </Grid>
        </Grid>
      </Karte>

      {/* ── Geschäftstätigkeit ────────────────────────────────────────────── */}
      <Karte titel="Geschäftstätigkeit">
        <Kleinlabel>Industrie</Kleinlabel>
        <TextField
          {...KLEIN}
          placeholder="z. B. N – Erbringung von sonstigen wirtschaftlichen Dienstleistungen"
          value={u.industrie}
          onChange={(e) => setze('industrie', e.target.value)}
          sx={{ mb: 2 }}
        />
        <Kleinlabel>Wirtschaftszweig (WZ 2008)</Kleinlabel>
        <TextField
          {...KLEIN}
          placeholder="z. B. 81.10.0 – Hausmeisterdienste, 77.10.0 – Vermietung von Kraftwagen"
          value={u.wirtschaftszweige}
          onChange={(e) => setze('wirtschaftszweige', e.target.value)}
          helperText="Mehrere Schlagworte mit Komma trennen"
        />
      </Karte>

      <FirmaDetailDialog
        offen={detailOffen}
        onClose={() => setDetailOffen(false)}
        register={register}
        onAktualisiert={(neu) => {
          onRegister?.(neu);
          onMeldung?.('✓ Firmendaten aktualisiert', 'ok');
        }}
        onFehler={(m) => onMeldung?.(m, 'warn')}
      />
    </Box>
  );
}

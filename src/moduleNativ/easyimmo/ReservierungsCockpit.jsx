// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Reservierungs-Cockpit im Tab „Finanzierung".
//
// Schließt die Lücke von v2: dort war die Finanzierungs-Brücke read-only, die
// Auslöser für Schritt 2 und 3 fehlten. Die Formulare stammen aus der
// klassischen Ansicht easyimmo-tool.html (Zeilen 1345–1440) und rufen die
// bereits vorhandenen Workflow-Aktionen auf:
//   'sa-eingegangen' · 'bewertung' (befuerwortet|abgelehnt) · 'reservierung'
//   'aufheben' · 'verkauft'
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Divider, Paper, Stack, TextField, Typography } from '@mui/material';
import { FARBE, TEXTE } from './konstanten';
import { Karte, KVZeile, SchrittZeile } from './bausteine';
import { fD, fE, kp } from './rechnen';

const heuteIso = () => new Date().toISOString().slice(0, 10);

export default function ReservierungsCockpit({ objekt, demo, aufWorkflow, aufMeldung }) {
  const flow = objekt?.reservationFlow || null;
  const schritt = flow?.schritt || 0;
  const reservierung = objekt?.reservation || null;

  const [kommentar, setKommentar] = React.useState('');
  const [eink, setEink] = React.useState('');
  const [verb, setVerb] = React.useState('');
  const [ek, setEk] = React.useState('');
  const [laeuft, setLaeuft] = React.useState('');

  const [res, setRes] = React.useState(() => ({
    vorname: '',
    nachname: '',
    email: '',
    tel: '',
    adr: '',
    kp: kp(objekt) || 0,
    datum: heuteIso(),
    notar: '',
    verm: objekt?.betreuer || '',
    notes: ''
  }));

  React.useEffect(() => {
    const buyer = String(flow?.buyer || '').trim();
    setRes((alt) => ({
      ...alt,
      vorname: alt.vorname || buyer.split(' ')[0] || '',
      nachname: alt.nachname || buyer.split(' ').slice(1).join(' ') || '',
      email: alt.email || flow?.email || '',
      tel: alt.tel || flow?.telefon || '',
      kp: alt.kp || flow?.kp || kp(objekt) || 0
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objekt?.id, flow?.buyer]);

  const ausfuehren = async (name, nutzlast) => {
    if (demo) {
      aufMeldung?.('Demo-Modus: Workflow benötigt eine Anmeldung', 'err');
      return;
    }
    setLaeuft(name);
    try {
      await aufWorkflow(nutzlast);
    } finally {
      setLaeuft('');
    }
  };

  const schritte = [
    {
      n: 1,
      t: 'Kunde + Lead + Case anlegen',
      p: '„Finanzierung anstoßen" legt den Vorgang in EasyFin an und mailt den Selbstauskunft-Link.',
      done: schritt >= 1
    },
    {
      n: 2,
      t: 'Selbstauskunft eingegangen',
      p: 'Interessent füllt die Selbstauskunft aus — Lead wird auf „kontaktiert" gesetzt.',
      done: schritt >= 2
    },
    {
      n: 3,
      t: 'Bewertung & Reservierung',
      p: 'Befürwortung schaltet die Reservierung frei; Case wandert in Stage „Antrag".',
      done: schritt >= 3
    }
  ];

  return (
    <Stack spacing={2}>
      <Karte
        titel="Finanzierungs-Brücke (EasyFin)"
        icon="tabler:star"
        akzent="easy"
        breit
        banner={TEXTE.finflowBanner}
      >
        {schritte.map((s) => (
          <SchrittZeile key={s.n} nummer={s.n} titel={s.t} text={s.p} erledigt={s.done} />
        ))}
        {flow?.vorgangsnummer ? (
          <KVZeile label="EasyBaufi-Vorgang" wert={flow.vorgangsnummer} />
        ) : null}
        {flow?.linkGesendetAm ? (
          <KVZeile label="Selbstauskunft-Link gesendet" wert={fD(flow.linkGesendetAm)} />
        ) : null}
        {flow?.mailVersand ? <KVZeile label="Mailversand" wert={flow.mailVersand} /> : null}
      </Karte>

      {/* ── Schritt 1 → 2: Selbstauskunft eingegangen ── */}
      <Karte titel="Schritt 1 · Selbstauskunft (Easyfin)" icon="tabler:mail-forward">
        <Typography fontSize={14} color={FARBE.soft} mb={1}>
          {TEXTE.reservierungSchritt1Hinweis}
        </Typography>
        <KVZeile label="Interessent / Käufer" wert={flow?.buyer || '—'} />
        <KVZeile label="E-Mail" wert={flow?.email || '—'} />
        <KVZeile label="Finanzierungsbetrag" wert={flow?.finbetrag ? fE(flow.finbetrag) : '—'} />
        <KVZeile
          label="Selbstauskunft eingegangen am"
          wert={flow?.saEingegangenAm ? fD(flow.saEingegangenAm) : '—'}
        />
        <Button
          fullWidth
          variant="outlined"
          disabled={!flow || schritt >= 2 || laeuft === 'sa'}
          onClick={() => ausfuehren('sa', { action: 'sa-eingegangen' })}
          sx={{ mt: 1.5, textTransform: 'none' }}
        >
          ✓ Selbstauskunft eingegangen
        </Button>
        {!flow ? (
          <Typography fontSize={13.5} color={FARBE.soft} mt={1}>
            Noch kein aktiver Workflow — zuerst oben „Finanzierung anstoßen".
          </Typography>
        ) : null}
      </Karte>

      {/* ── Schritt 2: Finanzierungsbewertung ── */}
      <Karte titel="Schritt 2 · Finanzierungsbewertung durch Vermittler" icon="tabler:scale">
        <Typography fontSize={14} color={FARBE.soft} mb={1.5}>
          {TEXTE.reservierungSchritt2Hinweis}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0,1fr))' }
          }}
        >
          <TextField
            size="small"
            type="number"
            label="Nettoeinkommen Haushalt (€/Mon.)"
            value={eink}
            onChange={(e) => setEink(e.target.value)}
          />
          <TextField
            size="small"
            type="number"
            label="Bestehende Verbindlichkeiten (€/Mon.)"
            value={verb}
            onChange={(e) => setVerb(e.target.value)}
          />
          <TextField
            size="small"
            type="number"
            label="Eigenkapital vorhanden (€)"
            value={ek}
            onChange={(e) => setEk(e.target.value)}
          />
        </Box>
        <TextField
          size="small"
          fullWidth
          multiline
          minRows={2}
          label="Kommentar des Vermittlers"
          placeholder="Finanzierungslage des Kunden erscheint solide…"
          value={kommentar}
          onChange={(e) => setKommentar(e.target.value)}
          sx={{ mt: 1.5 }}
        />
        <Stack direction="row" spacing={1.5} mt={1.5} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            color="success"
            disabled={schritt < 2 || laeuft === 'bew'}
            onClick={() =>
              ausfuehren('bew', {
                action: 'bewertung',
                ergebnis: 'befuerwortet',
                kommentar: [
                  kommentar,
                  eink ? `Nettoeinkommen: ${eink} €/Mon.` : '',
                  verb ? `Verbindlichkeiten: ${verb} €/Mon.` : '',
                  ek ? `Eigenkapital: ${ek} €` : ''
                ]
                  .filter(Boolean)
                  .join(' · ')
              })
            }
            sx={{ textTransform: 'none' }}
          >
            ✓ Finanzierung befürwortet
          </Button>
          <Button
            variant="outlined"
            color="error"
            disabled={schritt < 2 || laeuft === 'bew'}
            onClick={() =>
              ausfuehren('bew', { action: 'bewertung', ergebnis: 'abgelehnt', kommentar })
            }
            sx={{ textTransform: 'none' }}
          >
            ✗ Finanzierung abgelehnt
          </Button>
        </Stack>
        {flow?.bewertung ? (
          <Paper
            variant="outlined"
            sx={{
              mt: 1.5,
              p: 1.25,
              borderRadius: 1.5,
              bgcolor: flow.bewertung === 'befuerwortet' ? '#f0faf5' : '#fdf1ef',
              borderColor: flow.bewertung === 'befuerwortet' ? '#bfe0d2' : '#f0b7ae'
            }}
          >
            <Typography fontSize={14} fontWeight={700}>
              {flow.bewertung === 'befuerwortet'
                ? '✓ Finanzierung befürwortet'
                : '✗ Finanzierung abgelehnt'}
              {flow.bewertetAm ? ` · ${fD(flow.bewertetAm)}` : ''}
            </Typography>
            {flow.bewertungKommentar ? (
              <Typography fontSize={14} color={FARBE.soft} mt={0.5}>
                {flow.bewertungKommentar}
              </Typography>
            ) : null}
          </Paper>
        ) : null}
      </Karte>

      {/* ── Schritt 3: Reservierungsformular ── */}
      <Karte titel="Schritt 3 · Reservierungsformular" icon="tabler:lock">
        <Typography fontSize={14} color={FARBE.soft} mb={1.5}>
          {TEXTE.reservierungSchritt3Hinweis}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' }
          }}
        >
          <TextField
            size="small"
            label="Vorname Käufer *"
            value={res.vorname}
            onChange={(e) => setRes({ ...res, vorname: e.target.value })}
          />
          <TextField
            size="small"
            label="Nachname Käufer *"
            value={res.nachname}
            onChange={(e) => setRes({ ...res, nachname: e.target.value })}
          />
          <TextField
            size="small"
            label="E-Mail Käufer *"
            type="email"
            value={res.email}
            onChange={(e) => setRes({ ...res, email: e.target.value })}
          />
          <TextField
            size="small"
            label="Telefon"
            value={res.tel}
            onChange={(e) => setRes({ ...res, tel: e.target.value })}
          />
          <TextField
            size="small"
            label="Anschrift Käufer"
            value={res.adr}
            sx={{ gridColumn: { sm: '1 / -1' } }}
            onChange={(e) => setRes({ ...res, adr: e.target.value })}
          />
        </Box>
        <Divider sx={{ my: 2 }} />
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' }
          }}
        >
          <TextField
            size="small"
            type="number"
            label="Reservierter Kaufpreis (€)"
            value={res.kp}
            onChange={(e) => setRes({ ...res, kp: e.target.value })}
          />
          <TextField
            size="small"
            type="date"
            label="Reservierungsdatum"
            InputLabelProps={{ shrink: true }}
            value={res.datum}
            onChange={(e) => setRes({ ...res, datum: e.target.value })}
          />
          <TextField
            size="small"
            type="date"
            label="Geplanter Notartermin"
            InputLabelProps={{ shrink: true }}
            value={res.notar}
            onChange={(e) => setRes({ ...res, notar: e.target.value })}
          />
          <TextField
            size="small"
            label="Vermittler / Berater"
            value={res.verm}
            onChange={(e) => setRes({ ...res, verm: e.target.value })}
          />
          <TextField
            size="small"
            multiline
            minRows={2}
            label="Notizen zur Reservierung"
            value={res.notes}
            sx={{ gridColumn: { sm: '1 / -1' } }}
            onChange={(e) => setRes({ ...res, notes: e.target.value })}
          />
        </Box>
        <Stack direction="row" spacing={1.5} mt={2} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            disabled={schritt < 3 || laeuft === 'res'}
            onClick={() => {
              if (!res.vorname || !res.nachname || !res.email) {
                aufMeldung?.('Vorname, Nachname und E-Mail sind erforderlich', 'err');
                return;
              }
              ausfuehren('res', {
                action: 'reservierung',
                ...res,
                kp: +res.kp || 0
              });
            }}
            sx={{
              textTransform: 'none',
              bgcolor: FARBE.primaer,
              '&:hover': { bgcolor: FARBE.dunkel }
            }}
          >
            🔒 Reservierung abschließen
          </Button>
          <Button
            variant="outlined"
            onClick={() => (typeof window !== 'undefined' ? window.print() : null)}
            sx={{ textTransform: 'none' }}
          >
            🖨 Drucken / PDF
          </Button>
        </Stack>

        {reservierung ? (
          <Paper
            variant="outlined"
            sx={{ mt: 2, p: 1.75, borderRadius: 1.5, bgcolor: '#f0faf5', borderColor: '#bfe0d2' }}
          >
            <Typography fontSize={14} fontWeight={800} mb={0.75}>
              Reservierungsbestätigung {reservierung.nr}
            </Typography>
            <KVZeile label="Käufer" wert={reservierung.buyer} />
            <KVZeile label="E-Mail" wert={reservierung.email || '—'} />
            <KVZeile label="Reservierter Kaufpreis" wert={fE(reservierung.kp)} />
            <KVZeile label="Reservierungsdatum" wert={reservierung.datum || '—'} />
            <KVZeile label="Geplanter Notartermin" wert={reservierung.notar || '—'} />
            <KVZeile label="Vermittler" wert={reservierung.verm || '—'} />
            {reservierung.notes ? <KVZeile label="Notizen" wert={reservierung.notes} /> : null}
            <Stack direction="row" spacing={1.5} mt={1.5} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => ausfuehren('auf', { action: 'aufheben' })}
                sx={{ textTransform: 'none' }}
              >
                Reservierung aufheben
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={() => ausfuehren('verk', { action: 'verkauft' })}
                sx={{ textTransform: 'none' }}
              >
                Objekt als verkauft markieren
              </Button>
            </Stack>
          </Paper>
        ) : null}
      </Karte>
    </Stack>
  );
}

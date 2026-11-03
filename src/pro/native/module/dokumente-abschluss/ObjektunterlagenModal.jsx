// ─────────────────────────────────────────────────────────────────────────────
// „Objektunterlagen bestellen" — Nativ-Port von openObjektunterlagenModal /
// ouTab / notarSuche / notarAuswaehlen / ouGeneriereEmail / ouEmailKopieren /
// ouEmailOeffnen / ouEmailGesendet (easybaufi-workflow.html 23792–24125).
//
// Zustandsfluss wie im Original erhalten: Unterlagen → Notarvergleich →
// Anfragemail; der Mail-Reiter ist erst nach Notarauswahl inhaltlich gefüllt.
// Der Anfragetext ist juristisch heikel und liegt wörtlich in texte.js
// (NOTAR_ANFRAGE_TEXT) — juristische Freigabe steht aus.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControlLabel,
  IconButton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import { NOTAR_ANFRAGE_TEXT, NOTAR_BETREFF, NOTAR_BEWERTUNGSLOGIK } from './texte';
import {
  PREIS_FUSSNOTE,
  STANDARDDOKS,
  abt2Unterlagen,
  summeAuswahl
} from './objektunterlagenKatalog';
import { notarRatingScore, notarSterne } from './notarRating';
import { atName } from './selbstauskunftDaten';

const BLAU = '#1565C0';
const API = '/api/pro/dokumente-abschluss';

// `abt2Liste` und `grundbuch` sind optional: ohne sie bleibt das bisherige
// Verhalten (fallweite Werte aus proAnalyse.*). Mit ihnen lässt sich der Dialog
// je Bestandsobjekt öffnen (Abt2Grundbuch.jsx) — dann zählen die Rechte und die
// Grundbuchdaten GENAU DIESES Objekts für die Unterlagenliste.
export default function ObjektunterlagenModal({
  offen,
  onSchliessen,
  daten,
  vermittler,
  abt2Liste,
  grundbuch
}) {
  const gbOrt = grundbuch?.ort || (liesPfad(daten, 'proAnalyse.grundbuch.ort') ?? '');
  const gbBlatt = grundbuch?.blatt || (liesPfad(daten, 'proAnalyse.grundbuch.blatt') ?? '');
  const gbAG =
    grundbuch?.amtsgericht || (liesPfad(daten, 'proAnalyse.grundbuch.amtsgericht') ?? '');
  const objektOrt = liesPfad(daten, 'financeObject.immobilie.address.ort') ?? '';
  const mandant = atName(daten, 'households.0.applicants.firstApplicant') || 'Vorgang';

  const abt2 = useMemo(
    () => abt2Unterlagen(abt2Liste ?? liesPfad(daten, 'proAnalyse.abt2') ?? []),
    [abt2Liste, daten]
  );

  const [tab, setTab] = useState('unterlagen');
  const [gewaehlt, setGewaehlt] = useState(
    STANDARDDOKS.filter((d) => d.vorausgewaehlt).map((d) => d.id)
  );
  const [abt2Gewaehlt, setAbt2Gewaehlt] = useState([]);
  const [suchOrt, setSuchOrt] = useState(gbOrt || objektOrt);
  const [laeuft, setLaeuft] = useState(false);
  const [suchFehler, setSuchFehler] = useState('');
  const [notare, setNotare] = useState([]);
  const [ratings, setRatings] = useState({});
  const [gewaehlterNotar, setGewaehlterNotar] = useState(null);
  const [mailText, setMailText] = useState('');
  const [gesendet, setGesendet] = useState(false);
  const [kopiert, setKopiert] = useState(false);

  useEffect(() => setAbt2Gewaehlt(abt2), [abt2]);
  useEffect(() => {
    if (!offen) return;
    fetch(`${API}/notar-rating`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setRatings(j?.data ?? {}))
      .catch(() => setRatings({}));
  }, [offen]);

  const objektBezeichnung = `${gbOrt || objektOrt || '–'}${gbBlatt ? ' Blatt ' + gbBlatt : ''}`;

  const suchen = async () => {
    const ort = suchOrt.trim();
    if (!ort) {
      setSuchFehler('Bitte PLZ oder Ort eingeben.');
      return;
    }
    setLaeuft(true);
    setSuchFehler('');
    setNotare([]);
    setGewaehlterNotar(null);
    try {
      const r = await fetch(`${API}/notar-suche`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ort })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setNotare(j?.data?.notare ?? []);
    } catch (e) {
      setSuchFehler(`Suche fehlgeschlagen: ${e?.message || 'unbekannter Fehler'}`);
    } finally {
      setLaeuft(false);
    }
  };

  const notarWaehlen = (n) => {
    setGewaehlterNotar(n);
    setGesendet(false);
    setMailText(NOTAR_ANFRAGE_TEXT({ gbOrt: gbOrt || objektOrt, gbBlatt, mandant, vermittler }));
    setTab('email');
  };

  const mailOeffnen = () => {
    const an = encodeURIComponent(gewaehlterNotar?.email || '');
    const betreff = encodeURIComponent(NOTAR_BETREFF(objektBezeichnung));
    const body = encodeURIComponent(mailText);
    window.open(`mailto:${an}?subject=${betreff}&body=${body}`, '_blank', 'noopener');
  };

  const alsGesendet = async () => {
    setGesendet(true);
    if (!gewaehlterNotar?.id) return;
    try {
      await fetch(`${API}/notar-rating`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notarId: gewaehlterNotar.id,
          kanzlei: gewaehlterNotar.kanzlei,
          name: gewaehlterNotar.name,
          email: gewaehlterNotar.email,
          angefragt: true
        })
      });
    } catch {
      /* Rating-Persistenz ist nicht kritisch für den Ablauf */
    }
  };

  const summe = summeAuswahl(gewaehlt);

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <Stack direction="row" alignItems="center" gap={1.25} p="14px 20px" bgcolor={BLAU}>
        <Typography fontSize={16} fontWeight={800} color="#fff">
          Objektunterlagen bestellen
        </Typography>
        <Typography
          fontSize={12.5}
          color="rgba(255,255,255,.6)"
          px={1}
          py="2px"
          bgcolor="rgba(255,255,255,.1)"
          borderRadius="4px"
        >
          powered by EasyBaufi
        </Typography>
        <IconButton onClick={onSchliessen} sx={{ ml: 'auto', color: '#fff' }} size="small">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </Stack>

      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 42 }}
      >
        <Tab
          value="unterlagen"
          label="📋 Unterlagen"
          sx={{ textTransform: 'none', minHeight: 42 }}
        />
        <Tab
          value="notar"
          label="⚖️ Notarvergleich"
          sx={{ textTransform: 'none', minHeight: 42 }}
        />
        <Tab value="email" label="📧 Anfragemail" sx={{ textTransform: 'none', minHeight: 42 }} />
      </Tabs>

      <DialogContent sx={{ pt: 2.5 }}>
        {/* ═══ Tab 1: Unterlagen ═══ */}
        {tab === 'unterlagen' && (
          <Box>
            {(gbOrt || gbBlatt) && (
              <Box
                p="8px 12px"
                bgcolor="#EEF2FF"
                border="1px solid #C7D2FE"
                borderRadius="6px"
                fontSize={13.5}
                color="var(--ef-ton-text-blau)"
                mb={1.75}
              >
                <strong>📗 Grundbuch:</strong> {gbOrt}
                {gbBlatt ? ` · Blatt ${gbBlatt}` : ''} {gbAG ? `· AG ${gbAG}` : ''}
              </Box>
            )}

            <Typography fontSize={14} fontWeight={700} mb={1.75}>
              1 — Unterlagen auswählen
            </Typography>

            <Box border={1} borderColor="divider" borderRadius="8px" overflow="hidden" mb={2}>
              {STANDARDDOKS.map((d) => (
                <Stack
                  key={d.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  p="4px 16px"
                  borderBottom="1px solid #f1f5f9"
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={gewaehlt.includes(d.id)}
                        onChange={(e) =>
                          setGewaehlt((v) =>
                            e.target.checked ? [...v, d.id] : v.filter((x) => x !== d.id)
                          )
                        }
                        sx={{ color: BLAU, '&.Mui-checked': { color: BLAU } }}
                      />
                    }
                    label={
                      <Stack direction="row" alignItems="center" gap={1}>
                        <Typography fontSize={14}>{d.name}</Typography>
                        {d.empfohlen && (
                          <Typography
                            fontSize={12}
                            px="6px"
                            bgcolor="#DBEAFE"
                            color="var(--ef-ton-text-blau)"
                            borderRadius="20px"
                            fontWeight={600}
                          >
                            Empfohlen
                          </Typography>
                        )}
                      </Stack>
                    }
                  />
                  <Typography fontSize={14} fontWeight={700} whiteSpace="nowrap">
                    {d.preis} €
                  </Typography>
                </Stack>
              ))}
              <Stack direction="row" justifyContent="space-between" p="8px 16px">
                <Typography fontSize={12.5} color="text.disabled">
                  {PREIS_FUSSNOTE}
                </Typography>
                <Typography fontSize={14} fontWeight={800}>
                  Summe: {summe.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                </Typography>
              </Stack>
            </Box>

            {abt2.length > 0 && (
              <>
                <Typography fontSize={14} fontWeight={700} mb={1}>
                  2 — Abt. II-spezifische Unterlagen (aus erfassten Rechten)
                </Typography>
                <Box
                  border="1px solid #fde68a"
                  borderRadius="8px"
                  overflow="hidden"
                  bgcolor="var(--ef-ton-gelb)"
                  mb={2}
                >
                  {abt2.map((u) => (
                    <Stack
                      key={u}
                      direction="row"
                      alignItems="center"
                      gap={1}
                      p="2px 16px"
                      borderBottom="1px solid #fef3c7"
                    >
                      <Checkbox
                        size="small"
                        checked={abt2Gewaehlt.includes(u)}
                        onChange={(e) =>
                          setAbt2Gewaehlt((v) =>
                            e.target.checked ? [...v, u] : v.filter((x) => x !== u)
                          )
                        }
                        sx={{ color: '#f59e0b', '&.Mui-checked': { color: '#f59e0b' } }}
                      />
                      <Typography fontSize={14}>📄 {u}</Typography>
                      <Typography fontSize={12.5} color="text.disabled" ml="auto">
                        beim Notar / Behörde anfordern
                      </Typography>
                    </Stack>
                  ))}
                </Box>
              </>
            )}

            <Stack direction="row" justifyContent="flex-end">
              <Button
                onClick={() => setTab('notar')}
                sx={{
                  bgcolor: BLAU,
                  color: '#fff',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 3
                }}
              >
                Weiter: Notarvergleich →
              </Button>
            </Stack>
          </Box>
        )}

        {/* ═══ Tab 2: Notarvergleich ═══ */}
        {tab === 'notar' && (
          <Box>
            <Typography fontSize={14} fontWeight={700} mb={0.75}>
              ⚖️ Notarvergleich in Ihrer Region
            </Typography>
            <Typography fontSize={13.5} color="text.secondary" mb={1.75}>
              KI sucht Notare in der Region des Objekts. Wählen Sie einen Notar für die
              unverbindliche Voranfrage zur Prüfung des Muster-Kaufvertrags.
            </Typography>

            <Stack direction="row" gap={1} mb={1.75}>
              <TextField
                size="small"
                fullWidth
                placeholder="PLZ oder Ort eingeben…"
                value={suchOrt}
                onChange={(e) => setSuchOrt(e.target.value)}
              />
              <Button
                onClick={suchen}
                disabled={laeuft}
                sx={{
                  bgcolor: BLAU,
                  color: '#fff',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 2.5
                }}
                startIcon={laeuft ? <CircularProgress size={14} color="inherit" /> : null}
              >
                🔍 Suchen
              </Button>
            </Stack>

            {laeuft && (
              <Box
                p="10px 14px"
                borderRadius="7px"
                bgcolor="var(--ef-ton-blau)"
                border="1px solid #bfdbfe"
                color="var(--ef-ton-text-blau)"
                fontSize={14}
                mb={1.25}
              >
                🤖 <strong>KI sucht Notare in {suchOrt} …</strong>
              </Box>
            )}
            {suchFehler && (
              <Box
                p="10px 14px"
                borderRadius="7px"
                bgcolor="var(--ef-ton-rot)"
                border="1px solid #fca5a5"
                color="var(--ef-ton-text-rot)"
                fontSize={14}
                mb={1.25}
              >
                ⛔ {suchFehler}
              </Box>
            )}

            {notare.length > 0 && (
              <Typography
                fontSize={12.5}
                fontWeight={700}
                color="text.secondary"

                letterSpacing=".05em"
                mb={1}
              >
                {notare.length} Notare gefunden — Notar auswählen und anfragen
              </Typography>
            )}
            {notare.map((n) => {
              const score = notarRatingScore(ratings, n.id);
              const geschaetzt = String(n.hinweis || '').includes('geschätzt');
              const ausgewaehlt = gewaehlterNotar?.id === n.id;
              return (
                <Box
                  key={n.id}
                  onClick={() => notarWaehlen(n)}
                  sx={{
                    border: '2px solid',
                    borderColor: ausgewaehlt ? BLAU : 'divider',
                    bgcolor: ausgewaehlt ? '#EEF5FF' : 'var(--ef-karte)',
                    borderRadius: '8px',
                    p: '12px 14px',
                    mb: 1,
                    cursor: 'pointer',
                    '&:hover': { borderColor: BLAU, bgcolor: 'var(--ef-ton-blau)' }
                  }}
                >
                  <Stack direction="row" gap={1.25} alignItems="flex-start">
                    <Box flex={1}>
                      <Typography fontSize={14} fontWeight={700}>
                        {n.kanzlei || n.name}
                      </Typography>
                      <Typography fontSize={13.5} color="text.secondary">
                        {n.name}
                      </Typography>
                      <Typography fontSize={12.5} color="text.secondary" mt="3px">
                        📍 {n.adresse} · 📞 {n.telefon || '–'}
                      </Typography>
                      <Typography fontSize={12.5} color={geschaetzt ? '#EA580C' : '#0177b3'}>
                        📧 {n.email} {geschaetzt ? '(geschätzt)' : ''}
                      </Typography>
                      {n.schwerpunkt && (
                        <Typography fontSize={12.5} color="text.disabled" mt="3px">
                          {n.schwerpunkt}
                        </Typography>
                      )}
                    </Box>
                    <Box textAlign="right" flexShrink={0}>
                      {score === null ? (
                        <Typography fontSize={12.5} color="text.disabled">
                          Neu · Kein Rating
                        </Typography>
                      ) : (
                        <>
                          <Typography fontSize={14} color="#f59e0b">
                            {notarSterne(score)}
                          </Typography>
                          <Typography fontSize={12.5} color="text.secondary">
                            {score.toFixed(1)}
                          </Typography>
                        </>
                      )}
                      {ratings?.[n.id]?.angefragt && (
                        <Typography fontSize={12} color="text.disabled" mt="4px">
                          Angefragt: {new Date(ratings[n.id].angefragt).toLocaleDateString('de-DE')}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </Box>
              );
            })}

            <Box
              mt={2}
              p="12px 14px"
              bgcolor="var(--ef-ton-blau)"
              border="1px solid #C7D2FE"
              borderRadius="8px"
              fontSize={12.5}
              color="var(--ef-ton-text-blau)"
              lineHeight={1.7}
            >
              <strong>ℹ️ Bewertungslogik:</strong> {NOTAR_BEWERTUNGSLOGIK}
            </Box>
          </Box>
        )}

        {/* ═══ Tab 3: Anfragemail ═══ */}
        {tab === 'email' &&
          (!gewaehlterNotar ? (
            <Box textAlign="center" py={5} color="text.disabled">
              <Typography fontSize={32}>📧</Typography>
              <Typography fontSize={14}>Bitte erst einen Notar auswählen</Typography>
            </Box>
          ) : (
            <Box>
              <Typography fontSize={14} fontWeight={700} mb={1.75}>
                Anfragemail an: {gewaehlterNotar.kanzlei || gewaehlterNotar.name}
              </Typography>
              <Box border={1} borderColor="divider" borderRadius="8px" overflow="hidden">
                <Box p="10px 14px" bgcolor="var(--ef-flaeche)" borderBottom={1} borderColor="divider">
                  <Typography fontSize={14}>
                    <Box component="span" color="text.secondary" fontWeight={600}>
                      An:{' '}
                    </Box>
                    {gewaehlterNotar.email}
                  </Typography>
                  <Typography fontSize={14}>
                    <Box component="span" color="text.secondary" fontWeight={600}>
                      Betreff:{' '}
                    </Box>
                    Anfrage: Kaufvertragsentwurf — Immobilie {objektBezeichnung}
                  </Typography>
                </Box>
                <TextField
                  multiline
                  minRows={16}
                  fullWidth
                  value={mailText}
                  onChange={(e) => setMailText(e.target.value)}
                  variant="standard"
                  InputProps={{ disableUnderline: true, style: { fontSize: 14, padding: 14 } }}
                />
              </Box>

              <Stack
                direction="row"
                justifyContent="space-between"
                mt={1.5}
                gap={1}
                flexWrap="wrap"
              >
                <Stack direction="row" gap={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="inherit"
                    sx={{ textTransform: 'none' }}
                    onClick={async () => {
                      try {
                        await navigator.clipboard?.writeText(mailText);
                        setKopiert(true);
                        setTimeout(() => setKopiert(false), 2500);
                      } catch {
                        setKopiert(false);
                      }
                    }}
                  >
                    📋 {kopiert ? 'Kopiert ✓' : 'Kopieren'}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    sx={{ textTransform: 'none' }}
                    onClick={mailOeffnen}
                  >
                    📧 In Mail-Client öffnen
                  </Button>
                </Stack>
                <Button
                  size="small"
                  onClick={alsGesendet}
                  sx={{
                    bgcolor: 'var(--ef-ton-text-gruen)',
                    color: '#fff',
                    textTransform: 'none',
                    fontWeight: 700
                  }}
                >
                  ✓ Als gesendet markieren
                </Button>
              </Stack>

              {gesendet && (
                <Box
                  mt={1.25}
                  p="10px 14px"
                  bgcolor="var(--ef-ton-gruen)"
                  border="1px solid #86efac"
                  borderRadius="6px"
                  fontSize={13.5}
                  color="var(--ef-ton-text-gruen)"
                  fontWeight={600}
                >
                  ✅ Anfrage als gesendet vermerkt — Reaktionszeit wird ab jetzt gemessen.
                </Box>
              )}

              <Typography fontSize={12} color="text.disabled" mt={1.5}>
                Der Anfragetext ist ein Rechtstext an Dritte (Rahmen „kein Entwurfsauftrag",
                Aufwandsentschädigung statt GNotKG-Gebühr). Juristische Freigabe steht aus — bis
                dahin nur bewusst und nach Prüfung versenden.
              </Typography>
            </Box>
          ))}
      </DialogContent>
    </Dialog>
  );
}

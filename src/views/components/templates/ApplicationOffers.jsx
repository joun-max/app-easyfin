// Beide Angebots-Tabs dieses Dialogs zeigen ausschließlich Ergebnisliste-Einträge
// einer EP2-Konditionsermittlung ("neu generieren") bzw. daraus gespeicherte
// Einträge ("Gespeicherte Angebote"). Ein in EP2 gestellter/unterschriebener
// ANTRAG kann dort systematisch nicht auftauchen: Anträge sind eine eigene
// EP2-Ressource (Anträge-API) und der Lesescope `baufinanzierung:antrag:lesen`
// liegt uns nicht vor (Beleg: src/server/wertlauf/objektWertLauf.js:22-38).
// Bis dieser Scope freigeschaltet ist, wird der Antragsstatus aus der bereits
// freigeschalteten Ereignisse-API nur ANGEZEIGT und nicht interpretiert: kein
// Rechnen, keine synthetische Angebotszeile, keine Übernahme in Votum oder
// Meilensteine. Für Details klickt der Berater per Deep-Link nach EP2 durch.
import Translations from '@/layouts/components/Translations';
import {
  fetchOffers,
  getEp2AntraegeApi,
  regenerateOffers,
  savedOffer
} from '@/services/api/private';
import { ExportImportPools, getEp2EventLogApi } from '@/services/api/private/Intigrations';
import NoRecord from '@/images/NoRecord.jpg';
import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Checkbox,
  CircularProgress,
  Link,
  Stack,
  Typography,
  Button,
  Skeleton,
  Tabs,
  Tab,
  Tooltip
} from '@mui/material';
import moment from '@/utils/momentWithLocale';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Offers from '../offer/Offers';
import SavedOffers from '../offer/SavedOffers';
// Pro-Variante des Generieren-Tabs (Auftrag 31.07.2026, gilt NUR für Pro):
// Poolauswahl lädt direkt, sortierbare Spalten, Direktangebote ohne EP2.
// Klassik-Aufrufer (partner/loan-application) übergeben die Prop nicht und
// behalten das bisherige Verhalten unverändert.
import AngebotslisteProPanel from '../../../pro/native/module/angebote/AngebotslisteProPanel';
import Image from 'next/image';
import ErrorBoundary from '@/services/ErrorBoundary';
import { Icon } from '@iconify/react';
// EasyFin-Primärblau (#0177b3) — Designvorgabe docs/specs/easyfin-design-durchgang.md
import { FARBE } from '../../../pro/native/module/bilanz-vollausbau/bilanzKonstanten';

// Heuristik ausschließlich für die Sichtbarkeit: `aktivitaet` ist ein EP2-Enum,
// `meldung` freier EP2-Text. Ein Treffer belegt daher NICHT, dass ein Antrag
// unterschrieben ist — er zeigt nur, dass es zum Vorgang antragsbezogene
// Ereignisse gibt. Deshalb darf das Ergebnis nie eine Datenquelle sein.
const ANTRAGS_STICHWORTE = ['ANTRAG', 'ANTRÄG', 'UNTERSCHR', 'UNTERZEICHN'];

const istAntragsEreignis = (item) => {
  const text = `${item?.aktivitaet || ''} ${item?.meldung || ''}`.toUpperCase();
  return ANTRAGS_STICHWORTE.some((wort) => text.includes(wort));
};

function ApplicationOffers({
  id,
  ep2SavedOffers,
  ep2SavedFilteredOffers,
  setEp2SavedFilteredOffers,
  setEp2SavedOffers,
  // Pro-Variante: Objekt mit {gewerblich, darlehensSumme, fallNummer,
  // vermittler, caseId, haushalt, kunde} schaltet den überarbeiteten
  // Generieren-Tab ein. `haushalt` speist den Lebensphasen-Block des
  // Angebotsdetails, `kunde` den Angebotsversand. Ohne Prop → Altverhalten.
  pro = null,
  // Optional (Fallseite, 01.10.2026): async () => boolean — sichert vor dem
  // Abruf ungespeicherte Eingaben über die Speicherpipeline der Fallseite,
  // damit „Aktualisieren" immer auf dem aktuellen Stand rechnet. false = Abruf
  // unterbleibt (Speichern gescheitert). Ohne Prop → Altverhalten.
  vorAbruf = null
}) {
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offerLoading, setOfferLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isOfferSaved, setisOfferSaved] = useState(false);
  const [ep2Offers, setEp2Offers] = useState([]);
  const [ep2FilteredOffers, setEp2FilteredOffers] = useState([]);
  const [savedOfferLoading, setSavedOfferLoading] = useState(false);
  const [selectedPool, setSelectedPool] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [tabValue, setTabValue] = React.useState(0);
  const [antragsHinweise, setAntragsHinweise] = useState([]);
  // Rohe Ereignisstroeme je Pool (ungefiltert) — Quelle der Gegenzeichnungs-
  // Anzeige der Pro-Angebotsliste (Martin 20.08.2026: „welches angebot die
  // Bank und der Kunde gegengezeichnet hat").
  const [poolEreignisse, setPoolEreignisse] = useState([]);
  // EP2-Anträge der Vorgangs-API (Martin 21.08.2026: „essentiell wichtig auch
  // für den aftersales, dass wir wissen welches angebot die bank angenommen
  // hat") — liefert die exakte Angebotsnummer des Antrags samt Status beider
  // Seiten; die Ereignisse bleiben Rückfall, wenn die Route nicht antwortet.
  const [ep2Antraege, setEp2Antraege] = useState([]);
  // Ereignis-Abrufe je Pool cachen, damit ein Tab-Wechsel im Dialog nicht erneut
  // einen Request pro Pool auslöst (Muster aus Ep2EventLogs.jsx).
  const ereignisCache = React.useRef({});

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    if (newValue === 0) {
      getSavedOffers();
    }
  };

  const ladeAntragsEreignisse = async (poolListe) => {
    if (!Array.isArray(poolListe) || poolListe.length === 0) return;

    const hinweise = [];
    const rohJePool = [];
    for (const pool of poolListe) {
      const cacheKey = `${pool?.intigrationId?._id}_${pool?.caseId}`;
      let logs = ereignisCache.current[cacheKey];

      if (!logs) {
        try {
          const response = await getEp2EventLogApi(pool?.intigrationId?._id, pool?.caseId);
          logs = response?.success ? response.data?.logs || [] : [];
        } catch (error) {
          // Das Hinweisband ist Zusatzinformation und darf den Angebote-Dialog
          // nicht blockieren, wenn die Ereignisse-API eines Pools ausfällt.
          console.error(error);
          logs = [];
        }
        ereignisCache.current[cacheKey] = logs;
      }

      rohJePool.push({ pool, logs: Array.isArray(logs) ? logs : [] });

      const treffer = (Array.isArray(logs) ? logs : [])
        .filter(istAntragsEreignis)
        .sort((a, b) => new Date(b?.zeitpunkt) - new Date(a?.zeitpunkt));

      if (treffer.length > 0) {
        hinweise.push({ pool, ereignisse: treffer });
      }
    }

    setAntragsHinweise(hinweise);
    setPoolEreignisse(rohJePool);
  };

  const getExportImportPools = async () => {
    try {
      // API call to fetch pools
      const response = await ExportImportPools(id);
      if (response && response.success) {
        const poolListe = response.data?.pools || [];
        setPools(poolListe);
        // Genau EIN Pool → vorauswählen (Martin 19.08.2026: „beim klick auf
        // aktualisieren passiert einfach nichts" — der Klick lief ohne Haken
        // in den Pflicht-Toast). Bei mehreren Pools bleibt die Wahl beim
        // Berater, eine leere Liste bleibt leer.
        if (poolListe.length === 1 && poolListe[0]?._id) {
          setSelectedPool([poolListe[0]._id]);
        }
        // absichtlich ohne await: der Dialog soll ohne die Ereignisse öffnen
        ladeAntragsEreignisse(poolListe);
      }
    } catch (error) {
      toast.error('Failed to fetch pools');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getExportImportPools();
    // Tab 0 ist beim Öffnen aktiv, wird bisher aber nur beim Tab-Wechsel geladen —
    // ohne diesen Aufruf zeigt der Dialog den evtl. veralteten Elternstand.
    getSavedOffers();
    // Absichtlich ohne await: der Dialog öffnet sofort, die Antragsdaten
    // ergänzen Flaggen und Antragszeile, sobald sie da sind.
    getEp2AntraegeApi(id)
      .then((antwort) => {
        if (antwort?.success) setEp2Antraege(antwort.data?.antraege || []);
      })
      .catch(() => {});
  }, []);

  const handlePoolSelection = (pool) => {
    setSelectedPool((prev) =>
      prev.includes(pool?._id) ? prev.filter((id) => id !== pool?._id) : [...prev, pool?._id]
    );
  };

  const getOffers = async () => {
    if (selectedPool.length === 0) {
      toast.error('Bitte wählen Sie mindestens einen Pool aus.');
      return;
    }
    if (offerLoading) return;
    // setEp2SavedFilteredOffers(null);

    setOfferLoading(true);
    // Erst den Bildschirmstand sichern, dann rechnen (Fallseite: vorAbruf).
    if (vorAbruf) {
      let gesichert = false;
      try {
        gesichert = await vorAbruf();
      } catch (error) {
        console.error(error);
      }
      if (!gesichert) {
        setOfferLoading(false);
        return;
      }
    }

    //gemerktesAngebot
    setEp2Offers([]);
    setEp2FilteredOffers([]);
    try {
      let offers = await regenerateOffers(id, { pools: selectedPool });
      if (offers && offers.success) {
        // setEp2SavedFilteredOffers(null);

        //gemerktesAngebot
        setEp2Offers(offers.data.offers);
        setEp2FilteredOffers(offers.data.offers);
        // setPools(offers.data.pools);
      } else {
        if (offers && !offers.success && offers?.data.error.errorCode) {
          toast.error(offers?.data.error.message);
        }
        toast.error('Angebote konnten nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setOfferLoading(false);
    }
  };

  const getSavedOffers = async () => {
    setSavedOfferLoading(true);
    try {
      let offers = await savedOffer(id);
      if (offers && offers.success) {
        setEp2SavedOffers(offers.data.offers);
        setEp2SavedFilteredOffers(offers.data.offers);
        // setPools(offers.data.pools);
      } else {
        if (offers && !offers.success && offers?.data.error.errorCode) {
          toast.error(offers?.data.error.message);
        }
        // toast.error('Das Abrufen gespeicherter Angebote ist fehlgeschlagen');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSavedOfferLoading(false);
    }
  };

  if (loading) {
    return (
      <Stack
        direction={'column'}
        justifyContent={'center'}
        alignItems={'center'}
        minHeight={'40vh'}>
        <CircularProgress />
      </Stack>
    );
  }

  if (!loading && Array.isArray(pools) && pools.length === 0) {
    return (
      <Stack
        direction={'column'}
        justifyContent={'center'}
        alignItems={'center'}
        minHeight={'40vh'}>
        <Image src={NoRecord} alt="Not exported" width={160} height={160} />
        <Typography as="p" fontSize={15} fontWeight={600} textAlign={'center'}>
          <Translations text="NOT_EXPORTED_YET" />
        </Typography>
      </Stack>
    );
  }

  return (
    <>
      {/* EasyFin-Design (01.10.2026, docs/specs/easyfin-design-durchgang.md):
          Reiter in normaler Schreibung 14 px, Tabellen 14 px ohne Versalien —
          die Altkomponenten (SavedOffers) werden hier zentral angeglichen. */}
      <Box sx={{ width: '100%', ...ANGEBOTE_TABELLEN_SX }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="Angebote"
            sx={{
              minHeight: 40,
              '& .MuiTab-root': {
                minHeight: 40,
                fontSize: 14,
                fontWeight: 600,
                textTransform: 'none',
                color: 'text.secondary'
              },
              '& .MuiTab-root.Mui-selected': { color: FARBE.primaer },
              '& .MuiTabs-indicator': { bgcolor: FARBE.primaer }
            }}>
            <Tab
              label="Gespeicherte Angebote"
              icon={<Icon icon="tabler:star" width={18} />}
              iconPosition="start"
              {...a11yProps(0)}
            />
            <Tab
              label="Angebote neu generieren"
              icon={<Icon icon="tabler:refresh" width={18} />}
              iconPosition="start"
              {...a11yProps(1)}
            />
          </Tabs>
        </Box>
        <CustomTabPanel value={tabValue} index={0}>
          {antragsHinweise.map((hinweis, index) => (
            <Alert
              key={`${hinweis?.pool?.caseId}_${index}`}
              severity="info"
              variant="outlined"
              sx={{ mb: 2 }}>
              <AlertTitle sx={{ fontSize: '14px', marginBottom: '4px !important' }}>
                Antragsbezogene EP2-Ereignisse —{' '}
                {hinweis?.pool?.intigrationId?.settings?.label || 'Europace'} (
                {hinweis?.pool?.caseId})
              </AlertTitle>
              {hinweis.ereignisse.map((ereignis, ereignisIndex) => (
                <Typography
                  key={`${ereignis?.vorgangsNummer || ''}_${ereignisIndex}`}
                  as="p"
                  sx={{ fontSize: '14px' }}>
                  {ereignis?.zeitpunkt ? `${moment(ereignis.zeitpunkt).format('L')} — ` : ''}
                  {/* EP2-Wortlaut unverändert, damit hier nichts uminterpretiert wird */}
                  {ereignis?.meldung || ereignis?.aktivitaet}
                </Typography>
              ))}
              <Link
                href={`https://www.europace2.de/vorgang/oeffne/${hinweis?.pool?.caseId}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ fontSize: '14px', display: 'inline-block', mt: 1 }}>
                Vorgang in EP2 öffnen
              </Link>
            </Alert>
          ))}
          <SavedOffers
            offers={ep2SavedFilteredOffers}
            setEp2SavedFilteredOffers={setEp2SavedFilteredOffers}
            setEp2SavedOffers={setEp2SavedOffers}
            applicationId={id}
            loading={savedOfferLoading}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabValue} index={1}>
          {/* Poolauswahl und „Aktualisieren" gelten seit 07.08.2026 für BEIDE
              Ansichten: Pro leitet seine Angebote synchron aus DIESEM Abruf ab
              (Martin: „angebote in pro bitte immer syncron aus klassik
              ableiten") — es existiert nur noch ein Angebotsabgleich. */}
          <>
            {/* Poolauswahl als ruhige Karten (EasyFin-Design 01.10.2026):
                Kennzeichen, Name, Vorgangsnummer, Auswahl per Kästchen. Klick
                auf die ganze Karte schaltet die Auswahl — wie bisher. */}
            <Typography fontSize={14} color="text.secondary" mb={1.5}>
              Pools wählen, dann „Aktualisieren" — gerechnet wird auf dem gespeicherten Fallstand
              {vorAbruf ? '; ungesicherte Eingaben werden vorher gespeichert.' : '.'}
            </Typography>
            <Stack direction={'row'} alignItems={'stretch'} gap={1.5} flexWrap={'wrap'} mb={2.5}>
              {pools.map((pool, index) => {
                const gewaehlt = selectedPool?.includes(pool?._id);
                const name = pool?.intigrationId?.settings?.label || 'Europace';

                return (
                  <Stack
                    key={index}
                    component="label"
                    direction={'row'}
                    alignItems={'center'}
                    gap={1.25}
                    sx={{
                      minWidth: 220,
                      maxWidth: 300,
                      px: 1.5,
                      py: 1.25,
                      borderRadius: '8px',
                      border: '1px solid',
                      borderColor: gewaehlt ? FARBE.primaer : 'divider',
                      bgcolor: gewaehlt ? 'var(--ef-ton-blau, #eff6ff)' : 'var(--ef-karte)',
                      cursor: 'pointer',
                      transition: 'border-color .15s, background-color .15s',
                      '&:hover': { borderColor: FARBE.primaer }
                    }}>
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        fontSize: 14,
                        fontWeight: 700,
                        bgcolor: gewaehlt ? FARBE.primaer : 'var(--ef-flaeche)',
                        color: gewaehlt ? '#fff' : FARBE.primaer
                      }}>
                      {String(name).slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Box flex={1} minWidth={0}>
                      <Tooltip title={name} arrow placement="top">
                        <Typography fontSize={14} fontWeight={700} noWrap>
                          {name}
                        </Typography>
                      </Tooltip>
                      <Typography
                        fontSize={13.5}
                        color="text.secondary"
                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                        noWrap>
                        {pool?.caseId ? `Vorgang ${pool.caseId}` : '—'}
                      </Typography>
                    </Box>
                    <Checkbox
                      size="small"
                      checked={Boolean(gewaehlt)}
                      onChange={() => handlePoolSelection(pool)}
                      inputProps={{ 'aria-label': `${name} ${pool?.caseId || ''} auswählen` }}
                      sx={{
                        p: 0.5,
                        color: FARBE.primaer,
                        '&.Mui-checked': { color: FARBE.primaer }
                      }}
                    />
                  </Stack>
                );
              })}
            </Stack>
            <Button
              variant="contained"
              onClick={getOffers}
              disabled={offerLoading}
              startIcon={
                offerLoading ? (
                  <CircularProgress size={16} sx={{ color: 'inherit' }} />
                ) : (
                  <Icon icon="tabler:refresh" width={18} />
                )
              }
              sx={{
                height: 36,
                fontSize: 14,
                fontWeight: 600,
                textTransform: 'none',
                bgcolor: FARBE.primaer,
                '&:hover': { bgcolor: FARBE.primaerDunkel }
              }}>
              <Translations text="EASYBAUFI.UPDATE" />
            </Button>

            {/* Pro: dieselbe Ergebnisliste in der Pro-Tabelle (sortierbar,
                  Direkteinreichung, Blanko, Kundenversand) — dieselben Daten,
                  KEIN zweiter Abruf. */}
            {pro && (
              <Box mt={'2rem'}>
                <ErrorBoundary>
                  <AngebotslisteProPanel
                    id={id}
                    angebote={Array.isArray(ep2FilteredOffers) ? ep2FilteredOffers : []}
                    poolEreignisse={poolEreignisse}
                    ep2Antraege={ep2Antraege}
                    laedt={offerLoading}
                    pools={pools}
                    gewerblich={Boolean(pro.gewerblich)}
                    darlehensSumme={pro.darlehensSumme}
                    fallNummer={pro.fallNummer}
                    vermittler={pro.vermittler}
                    caseId={pro.caseId}
                    haushalt={pro.haushalt}
                    kunde={pro.kunde}
                    daten={pro.daten}
                  />
                </ErrorBoundary>
              </Box>
            )}

            {!pro && (
              <Box mt={'2rem'}>
                {ep2FilteredOffers &&
                  Array.isArray(ep2FilteredOffers) &&
                  ep2FilteredOffers.length > 0 && (
                    <ErrorBoundary>
                      <Offers
                        offers={ep2FilteredOffers}
                        setEp2FilteredOffers={setEp2FilteredOffers}
                        setEp2Offers={setEp2Offers}
                        applicationId={id}
                        isOfferSaved={isOfferSaved}
                        onModal={false}
                        setShowDetails={setShowDetails}
                        showDetails={showDetails}
                      />
                    </ErrorBoundary>
                  )}
                {offerLoading && (
                  <>
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'80px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'50px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'50px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'50px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'50px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'50px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                    <Skeleton
                      animation="wave"
                      width={'100%'}
                      height={'50px'}
                      sx={{ transform: 'scale(1, 0.9)' }}
                    />
                  </>
                )}
              </Box>
            )}
          </>
        </CustomTabPanel>
      </Box>
    </>
  );
}

export default ApplicationOffers;

// Reiter-Inhalt wird beim ersten Besuch montiert und danach nur ausgeblendet
// (01.10.2026): Filter, Sortierung und Auswahl der Angebotsliste überleben
// so den Wechsel zwischen „Gespeicherte Angebote" und „neu generieren".
function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;
  const besucht = React.useRef(false);
  if (value === index) besucht.current = true;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {besucht.current && <Box sx={{ pt: 2.5, px: 0.5, pb: 0.5 }}>{children}</Box>}
    </div>
  );
}

// Altkomponenten der Angebotsansicht (SavedOffers, Offers) an das EasyFin-
// Design angleichen, ohne sie selbst umzubauen: 14 px, keine Versalien,
// ruhiger Tabellenkopf, Zahlenspalten mit Ziffern gleicher Breite.
const ANGEBOTE_TABELLEN_SX = {
  '& .MuiTableHead-root .MuiTableCell-root': {
    fontSize: 14,
    fontWeight: 700,
    textTransform: 'none',
    letterSpacing: 0,
    color: 'var(--ef-tinte, inherit)',
    bgcolor: 'var(--ef-flaeche)'
  },
  '& .MuiTableBody-root .MuiTableCell-root': {
    fontSize: 14,
    fontVariantNumeric: 'tabular-nums'
  },
  '& .MuiTableBody-root .MuiTypography-h4': { fontSize: 15, fontWeight: 600 }
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

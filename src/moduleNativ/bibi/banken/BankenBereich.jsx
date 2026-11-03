// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Einstiegskomponente (Default-Export).
//
// Nativer Nachbau von ProduktanbieterTab() (bibi-modul.html Z. 6025) — der
// eigentlichen Produktanbieter-Kartei — plus der drei bestandsweiten Ansichten
// Galerie, Master-Tabelle und Pipeline, die auf derselben Bankenliste arbeiten.
//
// Aufbau:
//   Ansichtsumschalter (Kartei · Galerie · Master-Tabelle · Pipeline)
//   ├─ Kartei: 282-px-Anbieterliste links, Detailbereich rechts
//   │   Detailkopf: Logo · Name · Beziehungsstatus-Pille · Metazeile
//   │   11 Untertabs in unveränderter Reihenfolge:
//   │     Übersicht · Profil · Produkte (n) · Kontakte (n) · Vertrieb & Anbindung
//   │     · Dokumente (n) · Notizen (n) · Finanzstärke · Konditionen (EP2)
//   │     · Kriterien (QP) · Reverse Engineering
//   └─ Beim Anbieterwechsel springt der Untertab immer auf „Übersicht" zurück.
//
// Bewusst NICHT portiert:
//   • Der zweite „Login" des Originals (LoginModal + bibi_admin_users). Er
//     prüfte nur die E-Mail gegen eine localStorage-Liste — ohne Passwort.
//     Maßgeblich ist allein die Suite-Sitzung.
//   • Der tote „Kontakt"-Knopf im Detailkopf (Original: Btn ohne onClick).
//   • Das Ereignisprotokoll (localStorage `bibi_ereignisse`) — es gehört zur
//     Ansicht „Ereignisse" und ist ohne localStorage ein offener Punkt.
//
// Props (alle optional):
//   onBausparTarifpflege  Aufruf für „🏗️ Bauspar-Tarifpflege öffnen"; ohne die
//                         Funktion bleibt der Knopf aus. Im Original öffnete er
//                         /easymod.html?mode=admin&embed=1 als Overlay — in der
//                         Suite gehört das an den EasyMod-Reiter, nicht an ein
//                         iframe.
//   ansicht/onAnsicht     Umschalter von außen steuerbar (Integrations-Agent).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import AnbieterListe from './AnbieterListe';
import BankProfil from './BankProfil';
import BankReverse from './BankReverse';
import BankUebersicht from './BankUebersicht';
import BankGespraech from '../kriterienanfrage/BankGespraech';
import BankVertrieb from './BankVertrieb';
import PartnerBearbeitenDialog from './PartnerBearbeitenDialog';
import { BankFinanzstaerke, BankQpKriterien, BankZinsraster } from './BankAnalysen';
import {
  BankDokumente,
  BankKontakte,
  BankNotizen,
  BankProdukte,
  KontaktDialog,
  NotizDialog,
  ProduktDialog
} from './BankListen';
import { Galerie, MasterTabelle, Pipeline } from './WeitereAnsichten';
import { Pille } from './bausteine';
import { BEZ_STATUS, BEZ_STATUS_DEFAULT, FARBEN } from './konstanten';
import { TEXTE } from './texte';
import {
  bankAnlegen,
  bankLaden,
  bankSpeichern,
  bankenLaden,
  logoUrl,
  unterdatenAnlegen,
  unterdatenLoeschen
} from './datenquelle';

const ANSICHTEN = [
  { key: 'kartei', label: 'Produktanbieter' },
  { key: 'galerie', label: 'Galerie' },
  { key: 'master', label: 'Master-Tabelle' },
  { key: 'pipeline', label: 'Pipeline' }
];

export default function BankenBereich({
  ansicht: ansichtAussen,
  onAnsicht,
  onBausparTarifpflege,
  vorauswahlId
}) {
  // Wunschname des Vermittlers (Standard 'Bibi') für die Brotkrume im Kopf.
  const { name: biberName } = useBiberName();

  const [ansichtIntern, setAnsichtIntern] = React.useState('kartei');
  const ansicht = ansichtAussen ?? ansichtIntern;
  const ansichtSetzen = (a) => (onAnsicht ? onAnsicht(a) : setAnsichtIntern(a));

  const [banken, setBanken] = React.useState([]);
  const [ladeFehler, setLadeFehler] = React.useState('');
  const [laedt, setLaedt] = React.useState(true);

  const [auswahlId, setAuswahlId] = React.useState('');
  const [detail, setDetail] = React.useState(null);
  const [detailLaedt, setDetailLaedt] = React.useState(false);
  const [reiter, setReiter] = React.useState('uebersicht');

  const [dialog, setDialog] = React.useState('');
  const [meldung, setMeldung] = React.useState('');

  /* ── Bestandsliste ─────────────────────────────────────────────────────── */

  const listeLaden = React.useCallback(() => {
    setLaedt(true);
    bankenLaden()
      .then((d) => {
        setBanken(d.banken || []);
        setLadeFehler('');
      })
      .catch((e) => setLadeFehler(e.message))
      .finally(() => setLaedt(false));
  }, []);

  React.useEffect(() => {
    listeLaden();
  }, [listeLaden]);

  /* ── Detailsatz ────────────────────────────────────────────────────────── */

  const detailLaden = React.useCallback((id) => {
    if (!id) {
      setDetail(null);

      return;
    }
    setDetailLaedt(true);
    bankLaden(id)
      .then(setDetail)
      .catch((e) => setMeldung(`Fehler: ${e.message}`))
      .finally(() => setDetailLaedt(false));
  }, []);

  React.useEffect(() => {
    // Beim Anbieterwechsel springt der Untertab zurück auf „Übersicht" (Original).
    setReiter('uebersicht');
    detailLaden(auswahlId);
  }, [auswahlId, detailLaden]);

  // Vorauswahl von außen (globale Suche /pro/bibi?bank=<id>, Sprung aus den
  // Spezialfinanzierungen): öffnet die Gesellschaft direkt in der Kartei.
  React.useEffect(() => {
    if (vorauswahlId) setAuswahlId(vorauswahlId);
  }, [vorauswahlId]);

  const anbieterOeffnen = (id) => {
    setAuswahlId(id);
    ansichtSetzen('kartei');
  };

  /* ── Schreibvorgänge ───────────────────────────────────────────────────── */

  const profilSpeichern = async ({ stamm, profil }) => {
    const d = await bankSpeichern(auswahlId, { stamm, profil });
    setDetail((v) => ({ ...(v || {}), ...d }));
    listeLaden();
  };

  const anlegen = async (name) => {
    const angelegt = await bankAnlegen({ name });
    listeLaden();
    setAuswahlId(angelegt.id);
  };

  const unterdatenSpeichern = (art) => async (daten) => {
    try {
      await unterdatenAnlegen(art, auswahlId, daten);
      setDialog('');
      detailLaden(auswahlId);
      listeLaden();
    } catch (e) {
      setMeldung(`Fehler: ${e.message}`);
    }
  };

  const unterdatenEntfernen = (art) => async (id) => {
    if (!window.confirm('Eintrag wirklich löschen?')) return;
    try {
      await unterdatenLoeschen(art, id);
      detailLaden(auswahlId);
      listeLaden();
    } catch (e) {
      setMeldung(`Fehler: ${e.message}`);
    }
  };

  /* ── Ansichten ohne Kartei ─────────────────────────────────────────────── */


  const kopf = (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{ px: 2, py: 1.25, borderBottom: `0.5px solid ${FARBEN.rahmen}`, flexWrap: 'wrap' }}
      useFlexGap
    >
      <Typography sx={{ fontSize: '.72rem', color: FARBEN.textSehrLeise }}>
        {`${biberName} AI › Produktanbieter`}
      </Typography>
      <Box sx={{ ml: 'auto' }}>
        <Tabs
          value={ansicht}
          onChange={(_e, v) => ansichtSetzen(v)}
          sx={{
            minHeight: 32,
            '& .MuiTab-root': { minHeight: 32, textTransform: 'none', fontSize: '.74rem' }
          }}
        >
          {ANSICHTEN.map((a) => (
            <Tab key={a.key} value={a.key} label={a.label} />
          ))}
        </Tabs>
      </Box>
    </Stack>
  );

  if (laedt) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={26} sx={{ color: FARBEN.primaer }} />
      </Box>
    );
  }

  if (ladeFehler) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error" sx={{ fontSize: '.78rem' }}>
          {ladeFehler}
        </Alert>
      </Box>
    );
  }

  if (ansicht !== 'kartei') {
    return (
      <Box>
        {kopf}
        {ansicht === 'galerie' ? <Galerie banken={banken} onOeffnen={anbieterOeffnen} /> : null}
        {ansicht === 'master' ? (
          <MasterTabelle banken={banken} onOeffnen={anbieterOeffnen} />
        ) : null}
        {ansicht === 'pipeline' ? <Pipeline banken={banken} onOeffnen={anbieterOeffnen} /> : null}
      </Box>
    );
  }

  /* ── Kartei ────────────────────────────────────────────────────────────── */

  const bank = detail?.bank || null;
  const produkte = detail?.produkte || [];
  const kontakte = detail?.kontakte || [];
  const notizen = detail?.notizen || [];
  const dokumente = detail?.dokumente || [];
  const darfLoeschen = !!detail?.darfLoeschen;

  const untertabs = [
    { key: 'uebersicht', label: 'Übersicht' },
    { key: 'profil', label: 'Profil' },
    { key: 'produkte', label: `Produkte (${produkte.length})` },
    { key: 'kontakte', label: `Kontakte (${kontakte.length})` },
    { key: 'vertrieb', label: 'Vertrieb & Anbindung' },
    { key: 'dokumente', label: `Dokumente (${dokumente.length})` },
    { key: 'notizen', label: `Notizen (${notizen.length})` },
    { key: 'finanz', label: 'Finanzstärke' },
    { key: 'zinsraster', label: 'Konditionen (EP2)' },
    { key: 'qp', label: 'Kriterien (QP)' },
    { key: 'reverse', label: 'Reverse Engineering' },
    // Termin beim Kreditentscheider: offene Fragen durchgehen (01.10.2026).
    { key: 'gespraech', label: 'Gespräch' }
  ];

  const statusPille = bank
    ? BEZ_STATUS[bank.profil?.bezStatus] || BEZ_STATUS_DEFAULT
    : BEZ_STATUS_DEFAULT;

  return (
    <Box>
      {kopf}

      {meldung ? (
        <Alert
          severity={meldung.startsWith('Fehler') ? 'error' : 'success'}
          onClose={() => setMeldung('')}
          sx={{ m: 1.5, fontSize: '.76rem' }}
        >
          {meldung}
        </Alert>
      ) : null}

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minWidth: 0 }}>
        <AnbieterListe
          banken={banken}
          auswahlId={auswahlId}
          onWaehlen={setAuswahlId}
          onAnlegen={() => {
            const name = window.prompt('Name des Produktanbieters?');
            if (name && name.trim()) {
              anlegen(name.trim()).catch((e) => setMeldung(`Fehler: ${e.message}`));
            }
          }}
          onBausparTarifpflege={onBausparTarifpflege}
        />

        <Box sx={{ flex: 1, minWidth: 0, bgcolor: FARBEN.flaeche }}>
          {!bank ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 320,
                color: FARBEN.textSehrLeise,
                fontSize: '.82rem'
              }}
            >
              {detailLaedt ? (
                <CircularProgress size={22} sx={{ color: FARBEN.primaer }} />
              ) : banken.length === 0 ? (
                TEXTE.keinBestand
              ) : (
                TEXTE.keinAnbieterGewaehlt
              )}
            </Box>
          ) : (
            <>
              <Paper
                square
                elevation={0}
                sx={{ px: 2.5, pt: 2, borderBottom: `0.5px solid ${FARBEN.rahmen}` }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.75}
                  mb={1.5}
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: 1.25,
                      bgcolor: bank.farbe,
                      overflow: 'hidden',
                      flexShrink: 0
                    }}
                  >
                    <Box
                      component="img"
                      src={bank.logoUrl || logoUrl({ bankId: bank.id })}
                      alt=""
                      loading="lazy"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        bgcolor: 'var(--ef-karte)',
                        display: 'block'
                      }}
                    />
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" alignItems="center" spacing={1.25} mb={0.25}>
                      <Typography component="h1" sx={{ fontSize: '1.05rem', fontWeight: 600 }}>
                        {bank.name}
                      </Typography>
                      <Pille label={statusPille.label} bg={statusPille.bg} fg={statusPille.fg} />
                    </Stack>
                    <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                      <Typography sx={{ fontSize: '.73rem', color: FARBEN.textLeise }}>
                        {bank.kategorie}
                      </Typography>
                      <Typography sx={{ fontSize: '.73rem', color: FARBEN.textLeise }}>
                        <Icon icon="tabler:clock" width={12} style={{ verticalAlign: '-2px' }} />{' '}
                        SLA: {bank.sla || '—'}
                      </Typography>
                      <Typography sx={{ fontSize: '.73rem', color: FARBEN.textLeise }}>
                        <Icon icon="tabler:plug" width={12} style={{ verticalAlign: '-2px' }} />{' '}
                        {bank.anbindung || '—'}
                      </Typography>
                    </Stack>
                  </Box>

                  <Stack direction="row" spacing={0.75}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Icon icon="tabler:edit" width={15} />}
                      sx={{
                        textTransform: 'none',
                        color: FARBEN.primaer,
                        borderColor: FARBEN.primaer
                      }}
                      onClick={() => setDialog('partner')}
                    >
                      Bearbeiten
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<Icon icon="tabler:plus" width={15} />}
                      sx={{
                        textTransform: 'none',
                        bgcolor: FARBEN.primaer,
                        '&:hover': { bgcolor: FARBEN.primaerDunkel }
                      }}
                      onClick={() => setDialog('produkt')}
                    >
                      Produkt
                    </Button>
                  </Stack>
                </Stack>

                <Tabs
                  value={reiter}
                  onChange={(_e, v) => setReiter(v)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{
                    minHeight: 34,
                    '& .MuiTab-root': {
                      minHeight: 34,
                      textTransform: 'none',
                      fontSize: '.73rem',
                      px: 1.5
                    }
                  }}
                >
                  {untertabs.map((t) => (
                    <Tab key={t.key} value={t.key} label={t.label} />
                  ))}
                </Tabs>
              </Paper>

              <Box sx={{ p: 2.5 }}>
                {reiter === 'uebersicht' ? (
                  <BankUebersicht
                    bank={bank}
                    produkte={produkte}
                    kontakte={kontakte}
                    dokumente={dokumente}
                    notizen={notizen}
                    onNotizAnlegen={() => setDialog('notiz')}
                  />
                ) : null}
                {reiter === 'profil' ? <BankProfil bank={bank} produkte={produkte} /> : null}
                {reiter === 'produkte' ? (
                  <BankProdukte
                    bank={bank}
                    produkte={produkte}
                    darfLoeschen={darfLoeschen}
                    onAnlegen={() => setDialog('produkt')}
                    onLoeschen={unterdatenEntfernen('produkte')}
                  />
                ) : null}
                {reiter === 'kontakte' ? (
                  <BankKontakte
                    bank={bank}
                    kontakte={kontakte}
                    darfLoeschen={darfLoeschen}
                    onAnlegen={() => setDialog('kontakt')}
                    onLoeschen={unterdatenEntfernen('kontakte')}
                  />
                ) : null}
                {reiter === 'vertrieb' ? <BankVertrieb bank={bank} /> : null}
                {reiter === 'dokumente' ? <BankDokumente dokumente={dokumente} /> : null}
                {reiter === 'notizen' ? (
                  <BankNotizen
                    bank={bank}
                    notizen={notizen}
                    darfLoeschen={darfLoeschen}
                    onAnlegen={() => setDialog('notiz')}
                    onLoeschen={unterdatenEntfernen('notizen')}
                  />
                ) : null}
                {reiter === 'finanz' ? <BankFinanzstaerke bank={bank} /> : null}
                {reiter === 'zinsraster' ? <BankZinsraster bank={bank} /> : null}
                {reiter === 'qp' ? <BankQpKriterien bank={bank} /> : null}
                {reiter === 'reverse' ? <BankReverse bank={bank} /> : null}
                {reiter === 'gespraech' ? (
                  <BankGespraech bank={bank} onAbgeschlossen={() => detailLaden(auswahlId)} />
                ) : null}
              </Box>
            </>
          )}
        </Box>
      </Box>

      <PartnerBearbeitenDialog
        offen={dialog === 'partner'}
        bank={bank}
        onSchliessen={() => setDialog('')}
        onGespeichert={profilSpeichern}
      />
      <ProduktDialog
        offen={dialog === 'produkt'}
        onSchliessen={() => setDialog('')}
        onSpeichern={unterdatenSpeichern('produkte')}
      />
      <KontaktDialog
        offen={dialog === 'kontakt'}
        onSchliessen={() => setDialog('')}
        onSpeichern={unterdatenSpeichern('kontakte')}
      />
      <NotizDialog
        offen={dialog === 'notiz'}
        onSchliessen={() => setDialog('')}
        onSpeichern={unterdatenSpeichern('notizen')}
      />
    </Box>
  );
}

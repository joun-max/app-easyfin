// ─────────────────────────────────────────────────────────────────────────────
// SelbstaendigenNettoBlock — Nettoeinkommen-Kalkulator für Selbständige,
// Freiberufler und Unternehmer. Ersetzt im NettoKalkulatorWidget den Hinweis
// „Für diese Beschäftigungsart ist der Nettoeinkommen-Kalkulator nicht
// anwendbar" (Original easybaufi-workflow.html Z. 10517–10525: dort steht dazu
// nur Prosa, KEINE Rechnung — Negativbefund dokumentiert im Rechenkern).
//
// Optik und Bedienung folgen dem Angestellten-Kalkulator (NettoKalkulatorWidget),
// zusätzlich aufklappbar.
//
// EasyFin-Design (Martin 30.09.2026: „dieses ist auch noch nicht das design von
// easyfin nativ, bitte anpassen, kein claude design"): AbschnittKarte mit blauem
// Kopf statt Farbverlauf + Emoji + Pill-Chips, Zwischenüberschriften als
// UnterTitel statt Versalien-Minischrift, Hinweise/Warnungen als HinweisBox,
// neutrale Rahmen statt Pastellflächen, Herleitung als MUI-Tabelle, Schrift
// ≥ 14 px. Datenpfade, Feldnamen, Texte und Rechenkern unverändert.
//
// ── BANKKALKULATIONSLOGIK (Martins Auftrag) ─────────────────────────────────
// „die Ausweisung des Nettos sollte per dropdown nach der jeweiligen
// bankkalkulationslogik auswählbar sein. […] auch die checkliste die für die
// jeweilige bank für die Selbständigen ist muss dann kurz hier erscheinen, damit
// der Kunde schon mit dem berater im Selbstauskunftsprozess entscheiden kann
// welche bank ggf. in frage kommt manche banken wollen vielleicht den JA25
// zwingend haben die andere sagt uns reicht auch ein vorläufiger oder eine BWA
// incl. Susa, dass ist wichtig oder businessplan."
// Umsetzung: Dropdown „Berechnungslogik“ über den gepflegten BankRegeln
// (kriterium »Ansatz Einnahmen aus selbständiger Tätigkeit«, geladen über
// bankLogikDienste.js), darunter die Unterlagen-Checkliste der Bank plus — falls
// vorhanden — der EP2-Freitext derselben Bank. Ohne Auswahl bleibt es bei der
// banküblichen Näherung; Pflege über „Logik pflegen…“ (BankLogikDialog).
//
// ABLAGE (additiv, Leaf-Writes über schreibePfad — Nachbarfelder bleiben):
//   proAnalyse.antragsteller.<at>.selbstaendig.bilanzNetto.*
//   … .bilanzNetto.bankLogik = { regelId, bankId, bankName, stand }
//     ← NUR die Referenz; die Parameter bleiben in der BankRegel, damit eine
//       Regeländerung sofort in allen Akten wirkt.
// GELESEN, NICHT GESCHRIEBEN (Parallel-Teams arbeiten dort):
//   proAnalyse.antragsteller.<at>.selbstaendig.rechtsform | seit |
//   beteiligungAtProzent   ← Feld darf fehlen, wird tolerant behandelt
//
// Die Übernahme in das führende Feld financialData.monthlyIncome erfolgt NUR
// per Klick. Für 'selbststaendig'/'freiberufler' ist dieses Feld ein
// JAHRESWERT (nettoIstJahreswert / NETTO_EINHEIT) — übernommen wird deshalb
// das anrechenbare JAHRES-Netto, das die Haushaltsrechnung selbst ÷ 12 rechnet.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Box,
  Button,
  Checkbox,
  Collapse,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Slider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { logikKurztext } from '@/moduleNativ/antragsturbo/selbstNettoLogik';
import AbschnittKarte, { EF_BLAU, HinweisBox, UnterTitel } from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import { openEasyDocs } from '../dokumente-abschluss/easyDocsSprung';
import BankLogikDialog from './BankLogikDialog';
import { bankLogikenLaden, ep2KriteriumLaden } from './bankLogikDienste';
import {
  EASYBIZ_HINWEIS,
  EASYBIZ_ZIEL,
  easybizHerkunftText,
  uebernehmeBilanzErtrag
} from './easybizUebernahme';
import NettoKalkulatorDialog from './NettoKalkulatorDialog';
import { nebenbeschaeftigungenListe } from './einkommenListen';
import { ekPfadAt, euroDe, euroDe2, nettoIstJahreswert } from './einkommenRechnen';
import {
  ABSCHLAG_MAX,
  ABSCHLAG_MIN,
  AFA_ANTEIL_DEFAULT,
  AV_PAUSCHALE_PROZENT,
  HINWEIS_BANKUEBLICH,
  begrenzeAbschlag,
  berechneSelbststaendigenNetto,
  rechtsformKategorie
} from './selbststaendigenNetto';

// Labels der Rechtsformen — bewusst dupliziert statt firmaDaten.js zu importieren,
// damit dieser Block nicht am Antragsteller-Modul hängt (Parallel-Teams).
const RECHTSFORM_LABEL = {
  frei: 'Freiberufler/in',
  einzel: 'Einzelunternehmen',
  gbr: 'GbR',
  ug: 'UG (haftungsbeschränkt)',
  gmbh: 'GmbH',
  gmbhco: 'GmbH & Co. KG',
  ag: 'AG',
  kg: 'KG'
};

// Herleitung: Beträge neutral (Vorzeichen trägt der Wert), nur das Ergebnis
// im Primärblau — Zwischensummen/Ergebnis zusätzlich fett.
const ZEILEN_FARBE = {
  plus: 'var(--ef-tinte)',
  minus: 'var(--ef-tinte)',
  zwischen: 'var(--ef-tinte)',
  ergebnis: EF_BLAU
};

// Anforderungsgrad der Unterlagen: Ton nur über Icon + Wortfarbe (gedämpft),
// keine farbigen Chips — zwingend rot · alternativ blau · optional grau.
const ANFORDERUNG_TON = {
  zwingend: { icon: 'tabler:alert-circle', farbe: '#b91c1c' },
  alternativ: { icon: 'tabler:arrows-exchange', farbe: EF_BLAU },
  optional: { icon: 'tabler:circle-dashed', farbe: 'var(--ef-text-leise)' }
};

const HINWEIS_KEINE_LOGIK =
  'Für diese Bank ist noch keine Kalkulationslogik hinterlegt — Standard-Näherung aktiv.';

// Schlichte Kennzeile (Icon + Text) statt Pill-Chip.
function KennZeile({ icon, children, farbe = EF_BLAU }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.75}>
      <Icon icon={icon} width={18} color={farbe} style={{ flexShrink: 0 }} />
      <Typography fontSize={14} color="var(--ef-tinte)">
        {children}
      </Typography>
    </Stack>
  );
}

function EurFeld({ label, hinweis, wert, einheit = '€ / Jahr', onCommit, min, max, disabled }) {
  const [entwurf, setEntwurf] = useState(wert ?? '');
  React.useEffect(() => setEntwurf(wert ?? ''), [wert]);

  return (
    <TextField
      size="small"
      type="number"
      fullWidth
      disabled={!!disabled}
      label={label}
      helperText={hinweis}
      value={entwurf}
      InputLabelProps={{ shrink: true }}
      inputProps={{ min, max }}
      onChange={(ev) => setEntwurf(ev.target.value)}
      onBlur={() => {
        const neu = entwurf === '' ? undefined : Number(entwurf);
        if (neu !== (wert ?? undefined)) onCommit(neu);
      }}
      InputProps={{
        endAdornment: <InputAdornment position="end">{einheit}</InputAdornment>,
        sx: { fontSize: 15 }
      }}
      FormHelperTextProps={{ sx: { fontSize: 14, mx: 0 } }}
    />
  );
}

export default function SelbstaendigenNettoBlock({
  atSchluessel,
  atBasis,
  nummer,
  daten,
  aendere,
  beschaeftEnum
}) {
  const router = useRouter();
  const [offen, setOffen] = useState(false);
  const [lohnDialog, setLohnDialog] = useState(false);
  const [pflegeOffen, setPflegeOffen] = useState(false);
  const [ep2Offen, setEp2Offen] = useState(false);
  const [bizMeldung, setBizMeldung] = useState(null); // { ok, meldung }

  // Gepflegte Bank-Kalkulationslogiken (Mandant + firmenweit).
  const [logiken, setLogiken] = useState([]);
  const [logikStatus, setLogikStatus] = useState('neu'); // neu | laedt | da | fehler
  const [logikFehler, setLogikFehler] = useState('');

  // EP2-Kriterium der gewählten Bank (Bibi-Wissen typ 'kriterium').
  const [ep2, setEp2] = useState(null);
  const [ep2Status, setEp2Status] = useState('neu'); // neu | laedt | da | leer | fehler

  const proPfad = `proAnalyse.antragsteller.${atSchluessel}`;
  const store = `${proPfad}.selbstaendig.bilanzNetto`;
  const werte = liesPfad(daten, store) ?? {};
  const setzeFeld = (feld, wert) => aendere(`${store}.${feld}`, wert);

  // Nur gelesen: Rechtsform, Selbständig-seit und (falls schon angelegt) Quote.
  const rechtsform = String(liesPfad(daten, `${proPfad}.selbstaendig.rechtsform`) ?? '');
  const beteiligung = liesPfad(daten, `${proPfad}.selbstaendig.beteiligungAtProzent`);
  // Dritte Quelle KLASSIK: die Klassik-Formulare (Applicant1.jsx) schreiben die
  // Dauer der Selbständigkeit nach financialData.occupation.independentActivity
  // .workingSince. Ohne diesen Fallback blieb die 24-/36-Monats-Staffel bei
  // Klassik-Erfassung ungenutzt (Martin: „das Feld selbständig seit ist nicht
  // gemacht mit der Klassik ansicht bitte korrigieren."). Kann ISO mit Zeit sein.
  const selbstSeit =
    liesPfad(daten, ekPfadAt(atSchluessel, 'selbstSeit')) ??
    liesPfad(daten, `${proPfad}.selbstaendig.seit`) ??
    liesPfad(daten, `${atBasis}.financialData.occupation.independentActivity.workingSince`);
  const kategorie = rechtsformKategorie(rechtsform);
  const kapital = kategorie === 'kapital';

  const vorname = liesPfad(daten, `${atBasis}.personData.person.firstName`) ?? '';
  const nachname = liesPfad(daten, `${atBasis}.personData.person.lastName`) ?? '';
  const name = `${vorname} ${nachname}`.trim() || `Antragsteller ${nummer ?? 1}`;

  // Doppelerfassungs-Prüfung: dieselbe Tätigkeit darf nicht zusätzlich als
  // selbständige Nebenbeschäftigung mitgerechnet werden.
  const doppeltErfasst = nebenbeschaeftigungenListe(daten).some(
    (nb) =>
      nb?.at === atSchluessel &&
      nb?.typ === 'selbststaendig_neben' &&
      (Number(nb?.gewinnVorjahr) || 0) > 0
  );

  // ── Bank-Kalkulationslogik laden ─────────────────────────────────────────
  const gespeicherteRegelId = werte.bankLogik?.regelId ?? '';
  const gespeicherterBankName = werte.bankLogik?.bankName ?? '';

  const logikenLaden = useCallback(async () => {
    setLogikStatus('laedt');
    setLogikFehler('');
    try {
      const liste = await bankLogikenLaden();
      setLogiken(liste);
      setLogikStatus('da');
    } catch (fehler) {
      setLogikFehler(fehler?.message ?? String(fehler));
      setLogikStatus('fehler');
    }
  }, []);

  // Beim Aufklappen laden — UND immer dann, wenn schon eine Logik gewählt ist:
  // sonst rechnete die zugeklappte Kopfzeile mit der Standard-Näherung, obwohl
  // eine Bankvorgabe hinterlegt ist.
  useEffect(() => {
    if (logikStatus === 'neu' && (offen || gespeicherteRegelId)) logikenLaden();
  }, [offen, gespeicherteRegelId, logikStatus, logikenLaden]);

  const gewaehlteLogik = useMemo(
    () =>
      gespeicherteRegelId ? (logiken.find((l) => l.regelId === gespeicherteRegelId) ?? null) : null,
    [gespeicherteRegelId, logiken]
  );

  // Für die Rechnung: Parameter der Regel + Bankname. Solange die Liste nicht
  // geladen ist, bleibt es bewusst bei null (Standard-Näherung) statt mit dem
  // Banknamen und Standardzahlen eine Bankvorgabe vorzutäuschen.
  const bankLogik = useMemo(
    () =>
      gewaehlteLogik
        ? {
            ...(gewaehlteLogik.wert ?? {}),
            regelId: gewaehlteLogik.regelId,
            bankId: gewaehlteLogik.bankId,
            bankName: gewaehlteLogik.bankName || gespeicherterBankName,
            stand: gewaehlteLogik.stand
          }
        : null,
    [gewaehlteLogik, gespeicherterBankName]
  );

  const bankIdAktiv = gewaehlteLogik?.bankId ?? '';

  useEffect(() => {
    if (!offen || !bankIdAktiv) {
      setEp2(null);
      setEp2Status('neu');

      return undefined;
    }
    let abgebrochen = false;
    setEp2Status('laedt');
    ep2KriteriumLaden(bankIdAktiv)
      .then((treffer) => {
        if (abgebrochen) return;
        setEp2(treffer);
        setEp2Status(treffer ? 'da' : 'leer');
      })
      .catch(() => {
        if (abgebrochen) return;
        setEp2(null);
        setEp2Status('fehler');
      });

    return () => {
      abgebrochen = true;
    };
  }, [offen, bankIdAktiv]);

  const logikWaehlen = (regelId) => {
    if (!regelId) {
      setzeFeld('bankLogik', undefined);

      return;
    }
    const l = logiken.find((x) => x.regelId === regelId);
    if (!l) return;
    setzeFeld('bankLogik', {
      regelId: l.regelId,
      bankId: l.bankId,
      bankName: l.bankName,
      stand: l.stand
    });
  };

  const ergebnis = useMemo(
    () =>
      berechneSelbststaendigenNetto({
        ...werte,
        rechtsform,
        beteiligungAtProzent: beteiligung,
        selbstSeit,
        bankLogik
      }),
    [werte, rechtsform, beteiligung, selbstSeit, bankLogik]
  );

  const jahresbasis = nettoIstJahreswert(beschaeftEnum);
  const uebernahmeWert = jahresbasis
    ? Math.round(ergebnis.anrechenbarJahr)
    : Math.round(ergebnis.anrechenbarMonat);

  const uebernehmen = () => {
    aendere(`${atBasis}.financialData.monthlyIncome`, uebernahmeWert);
    setzeFeld('uebernommen', {
      am: new Date().toISOString(),
      monat: ergebnis.anrechenbarMonat,
      jahr: ergebnis.anrechenbarJahr,
      abschlagProzent: ergebnis.abschlagProzent,
      ...(ergebnis.bankLogikAktiv ? { logik: ergebnis.bankLogikName } : {})
    });
  };

  // ── Überleitung easyBiz (Bilanzanalyse des Unternehmens) ─────────────────
  // Der Wechsel MUSS im selben Tab passieren: window._bilanzErtrag lebt nur im
  // SPA-Kontext (Muster FirmenBeteiligungen.jsx → window._beteiligungAsset).
  const nachEasybiz = () => {
    setBizMeldung(null);
    router.push(EASYBIZ_ZIEL);
  };

  const ausEasybiz = () => {
    const erg = uebernehmeBilanzErtrag(typeof window === 'undefined' ? null : window, setzeFeld);
    setBizMeldung({ ok: erg.ok, meldung: erg.meldung });
  };

  // Fall-Id: das Widget bekommt sie nicht als Prop — sie steht in der Route
  // /easybaufi/<id> (dasselbe Umgehungsmuster wie im Antragsteller-Modul).
  const fallId = String(router?.query?.id ?? '');
  const easybizHerkunft = werte.quelleEasybiz;

  // GF-Gehalt brutto → netto über den VORHANDENEN Angestellten-Kalkulator:
  // derselbe Dialog (Lohnabrechnungen · PSD2 · Meldemerkmale · Ergebnis),
  // das Ergebnis landet hier im Feld gfGehaltNettoMonat statt im Hauptfeld.
  const gfUebernehmen = (modus, r) => {
    const netto = modus === 'avg' ? r?.avgNetto : r?.minNetto;
    if (netto != null) setzeFeld('gfGehaltNettoMonat', Math.round(netto));
    setLohnDialog(false);
  };

  // Effektive Werte: Bankvorgabe schlägt die Nutzereinstellung (Rechenkern).
  const logikInfo = ergebnis.bankLogik ?? {};
  const abschlag = logikInfo.abschlagVorgabe
    ? ergebnis.abschlagProzent
    : begrenzeAbschlag(werte.abschlagProzent);
  const abschlagGesperrt = !!logikInfo.abschlagVorgabe;
  const afaAnteil = logikInfo.afaVorgabe
    ? ergebnis.afaAnteilProzent
    : (werte.afaAnteilProzent ?? AFA_ANTEIL_DEFAULT);
  const afaGesperrt = !!logikInfo.afaVorgabe;
  const vorgabeChip = `Vorgabe ${ergebnis.bankLogikName || 'Bank'}`;
  const sliderMin = Math.min(ABSCHLAG_MIN, abschlag);
  const sliderMax = Math.max(ABSCHLAG_MAX, abschlag);

  const unterlagen = Array.isArray(gewaehlteLogik?.wert?.unterlagen)
    ? gewaehlteLogik.wert.unterlagen
    : [];
  const logikText = gewaehlteLogik ? logikKurztext(gewaehlteLogik.wert) : '';

  // Kopfzeile: die früheren weißen Pill-Chips als schlichter Untertitel-Text.
  const kopfTeile = [
    kapital ? 'Kapitalgesellschaft' : 'Einkommensteuer-Ermittlung',
    ergebnis.bankLogikAktiv && ergebnis.bankLogikName ? `Logik: ${ergebnis.bankLogikName}` : null,
    ergebnis.anrechenbarMonat > 0
      ? `${euroDe(ergebnis.anrechenbarMonat)} / Monat anrechenbar`
      : null
  ].filter(Boolean);

  return (
    <>
      <AbschnittKarte
        icon="tabler:report-money"
        titel={`Nettoeinkommen aus Bilanz / Ertragslage${nummer >= 2 ? ` AT${nummer}` : ''}`}
        untertitel={
          <>
            {kopfTeile.join(' · ')}
            {!offen ? (
              <Box component="span" display="block" mt={0.25}>
                Gewinn (Steuerbescheid / EÜR / Jahresabschluss), BWA und bankübliche Korrekturen →
                anrechenbares Monatsnetto. Zum Öffnen auf die Kopfzeile klicken.
              </Box>
            ) : null}
          </>
        }
        offen={offen}
        onToggle={setOffen}
        unmountOnExit
        mb={0}>
        {/* ── Berechnungslogik der Bank ────────────────────────────────── */}
        <Box
          bgcolor="var(--ef-karte)"
          border="1px solid var(--ef-rahmen)"
          borderRadius="6px"
          p={2}
          mb={2}>
          <Stack direction="row" gap={1.5} alignItems="flex-start" flexWrap="wrap">
            <TextField
              select
              size="small"
              label="Berechnungslogik"
              value={gewaehlteLogik ? gewaehlteLogik.regelId : ''}
              onChange={(ev) => logikWaehlen(ev.target.value)}
              sx={{ minWidth: 320 }}
              InputLabelProps={{ shrink: true }}
              helperText={
                logikStatus === 'laedt'
                  ? 'Gepflegte Bankvorgaben werden geladen…'
                  : 'Bestimmt Gewichtung, AfA-Anteil, Sicherheitsabschlag und Historien-Staffel.'
              }
              FormHelperTextProps={{ sx: { fontSize: 14, mx: 0 } }}>
              <MenuItem value="">Bankübliche Näherung (Standard)</MenuItem>
              {logiken.map((l) => (
                <MenuItem key={l.regelId} value={l.regelId}>
                  {l.bankName || 'Bank ohne Namen'}
                  {l.global ? ' (firmenweit)' : ''}
                </MenuItem>
              ))}
            </TextField>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="tabler:settings" width={18} />}
              sx={{ textTransform: 'none', fontSize: 14, mt: 0.25 }}
              onClick={() => setPflegeOffen(true)}>
              Logik pflegen…
            </Button>
          </Stack>

          {logikStatus === 'fehler' ? (
            <HinweisBox ton="warnung" mt={1.5} mb={0}>
              Bankvorgaben nicht ladbar ({logikFehler}) — es rechnet die bankübliche Näherung.
            </HinweisBox>
          ) : null}

          {logikStatus === 'da' && logiken.length === 0 ? (
            <Typography fontSize={14} color="var(--ef-text-leise)" mt={1}>
              {HINWEIS_KEINE_LOGIK}
            </Typography>
          ) : null}

          {gespeicherteRegelId && logikStatus === 'da' && !gewaehlteLogik ? (
            <HinweisBox ton="warnung" mt={1.5} mb={0}>
              Die zuletzt gewählte Logik
              {gespeicherterBankName ? ` (${gespeicherterBankName})` : ''} ist nicht mehr hinterlegt
              — es rechnet die bankübliche Näherung.
            </HinweisBox>
          ) : null}

          {gewaehlteLogik ? (
            <>
              <Box mt={1.5}>
                <KennZeile icon="tabler:building-bank">
                  <b>Kalkulationslogik {gewaehlteLogik.bankName}</b>
                  {gewaehlteLogik.stand ? ` · Stand ${gewaehlteLogik.stand}` : ''}
                  {gewaehlteLogik.global ? ' · firmenweit gepflegt' : ''}
                </KennZeile>
              </Box>
              {logikText ? (
                <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.75} lineHeight={1.55}>
                  {logikText}
                </Typography>
              ) : null}

              {/* ── Unterlagen-Checkliste der Bank ─────────────────────── */}
              {unterlagen.length > 0 ? (
                <Box mt={2}>
                  <UnterTitel icon="tabler:checklist" mb={1}>
                    Unterlagen-Checkliste {gewaehlteLogik.bankName}
                  </UnterTitel>
                  <Stack gap={0.75}>
                    {unterlagen.map((u, i) => {
                      const ton = ANFORDERUNG_TON[u.anforderung] ?? ANFORDERUNG_TON.optional;

                      return (
                        <Stack
                          // eslint-disable-next-line react/no-array-index-key
                          key={`${u.label}-${i}`}
                          direction="row"
                          gap={1}
                          alignItems="baseline"
                          flexWrap="wrap">
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={0.5}
                            minWidth={110}
                            alignSelf="center">
                            <Icon
                              icon={ton.icon}
                              width={18}
                              color={ton.farbe}
                              style={{ flexShrink: 0 }}
                            />
                            <Typography fontSize={14} fontWeight={600} color={ton.farbe}>
                              {u.anforderung}
                            </Typography>
                          </Stack>
                          <Typography fontSize={14} color="var(--ef-tinte)" fontWeight={600}>
                            {u.label}
                          </Typography>
                          {u.hinweis ? (
                            <Typography fontSize={14} color="var(--ef-text-leise)">
                              {u.hinweis}
                            </Typography>
                          ) : null}
                        </Stack>
                      );
                    })}
                  </Stack>
                </Box>
              ) : (
                <Typography fontSize={14} color="var(--ef-text-leise)" mt={1.5}>
                  Für {gewaehlteLogik.bankName} ist noch keine Unterlagen-Checkliste hinterlegt —
                  über „Logik pflegen…“ ergänzen.
                </Typography>
              )}

              {gewaehlteLogik.wert?.freitext ? (
                <Typography fontSize={14} color="var(--ef-tinte)" mt={1.5} lineHeight={1.55}>
                  {gewaehlteLogik.wert.freitext}
                </Typography>
              ) : null}

              {/* ── EP2-Kriterium der Bank (Bibi-Wissen) ───────────────── */}
              {ep2Status === 'da' && ep2 ? (
                <Box mt={1.5}>
                  <Stack
                    direction="row"
                    gap={0.75}
                    alignItems="center"
                    role="button"
                    tabIndex={0}
                    aria-expanded={ep2Offen}
                    sx={{ cursor: 'pointer', userSelect: 'none', color: EF_BLAU }}
                    onClick={() => setEp2Offen((o) => !o)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setEp2Offen((o) => !o);
                      }
                    }}>
                    <Icon
                      icon="tabler:chevron-right"
                      width={18}
                      style={{
                        flexShrink: 0,
                        transition: 'transform .15s',
                        transform: ep2Offen ? 'rotate(90deg)' : 'none'
                      }}
                    />
                    <Typography fontSize={14} fontWeight={600} color="inherit">
                      EP2-Kriterium der Bank{ep2.status ? ` · ${ep2.status}` : ''}
                      {ep2.stand ? ` · Stand ${ep2.stand}` : ''}
                    </Typography>
                  </Stack>
                  <Collapse in={ep2Offen} unmountOnExit>
                    <Box
                      bgcolor="var(--ef-flaeche)"
                      border="1px solid var(--ef-rahmen)"
                      borderRadius="6px"
                      px={2}
                      py={1.25}
                      mt={1}>
                      <Typography fontSize={14} color="var(--ef-tinte)" lineHeight={1.6}>
                        {ep2.aussage || 'Die Bank hat zu diesem Kriterium keinen Text hinterlegt.'}
                      </Typography>
                      {ep2.titel ? (
                        <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.5}>
                          Quelle: {ep2.titel}
                        </Typography>
                      ) : null}
                    </Box>
                  </Collapse>
                </Box>
              ) : null}
              {ep2Status === 'leer' ? (
                <Typography fontSize={14} color="var(--ef-text-leise)" mt={1}>
                  Zu dieser Bank liegt kein EP2-Kriterium „Ansatz Einnahmen aus selbständiger
                  Tätigkeit“ in der Wissensdatenbank.
                </Typography>
              ) : null}
            </>
          ) : null}
        </Box>

        <Stack direction="row" columnGap={3} rowGap={1} flexWrap="wrap" mb={2}>
          <KennZeile icon="tabler:building">
            {`Rechtsform: ${RECHTSFORM_LABEL[rechtsform] ?? 'nicht erfasst'}`}
          </KennZeile>
          <KennZeile icon="tabler:percentage">
            {beteiligung == null
              ? 'Beteiligungsquote: nicht erfasst → 100 %'
              : `Beteiligungsquote: ${beteiligung} %`}
          </KennZeile>
          <KennZeile icon="tabler:history">
            {`Historie: ${
              ergebnis.historienMonate == null
                ? 'nicht erfasst'
                : `${Math.round(ergebnis.historienMonate)} Monate`
            }`}
          </KennZeile>
        </Stack>

        {doppeltErfasst && (
          <HinweisBox ton="warnung" mb={2}>
            Für diesen Antragsteller ist zusätzlich eine{' '}
            <b>selbständige Nebenbeschäftigung mit Gewinnangaben</b> erfasst. Denselben Gewinn nicht
            doppelt ansetzen — entweder hier als Haupteinkommen oder dort als Nebeneinkunft.
          </HinweisBox>
        )}

        {/* ── Ertragslage ─────────────────────────────────────────────── */}
        <UnterTitel icon="tabler:chart-line">Ertragslage</UnterTitel>

        {/* ── Überleitung easyBiz / EasyDocs ─────────────────────────── */}
        <Box
          bgcolor="var(--ef-flaeche)"
          border="1px solid var(--ef-rahmen)"
          borderRadius="6px"
          px={2}
          py={1.5}
          mb={2}>
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="tabler:building-bank" width={18} />}
              sx={{ textTransform: 'none', fontSize: 14 }}
              onClick={nachEasybiz}>
              In easyBiz analysieren
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="tabler:download" width={18} />}
              sx={{ textTransform: 'none', fontSize: 14 }}
              onClick={ausEasybiz}>
              Aus easyBiz übernehmen
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<Icon icon="tabler:file-text" width={18} />}
              sx={{ textTransform: 'none', fontSize: 14 }}
              onClick={() => openEasyDocs({ caseId: fallId })}>
              Firmenunterlagen über EasyDocs anfordern
            </Button>
          </Stack>
          <Typography fontSize={14} color="var(--ef-text-leise)" mt={1} lineHeight={1.55}>
            {EASYBIZ_HINWEIS}
          </Typography>
          {easybizHerkunft ? (
            <Box mt={1}>
              <KennZeile icon="tabler:database-import">
                {easybizHerkunftText(easybizHerkunft)}
              </KennZeile>
            </Box>
          ) : null}
          {bizMeldung ? (
            <HinweisBox
              ton={bizMeldung.ok ? 'ok' : 'warnung'}
              mt={1}
              mb={0}
              sx={{ backgroundColor: 'var(--ef-karte)' }}>
              {bizMeldung.meldung}
            </HinweisBox>
          ) : null}
        </Box>

        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="Gewinn Vorjahr"
              hinweis="Steuerbescheid / EÜR / Jahresabschluss"
              wert={werte.gewinnVorjahr}
              onCommit={(v) => setzeFeld('gewinnVorjahr', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="Gewinn Vorvorjahr"
              hinweis="zweites abgeschlossenes Jahr"
              wert={werte.gewinnVorvorjahr}
              onCommit={(v) => setzeFeld('gewinnVorvorjahr', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="Vorl. Gewinn lfd. Jahr"
              hinweis="aus aktueller BWA hochgerechnet"
              wert={werte.gewinnLaufend}
              onCommit={(v) => setzeFeld('gewinnLaufend', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="AfA Vorjahr"
              hinweis="Abschreibungen, nicht zahlungswirksam"
              wert={werte.afaVorjahr}
              onCommit={(v) => setzeFeld('afaVorjahr', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="AfA Vorvorjahr"
              wert={werte.afaVorvorjahr}
              onCommit={(v) => setzeFeld('afaVorvorjahr', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="AfA lfd. Jahr"
              wert={werte.afaLaufend}
              onCommit={(v) => setzeFeld('afaLaufend', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="AfA-Anteil anerkannt"
              hinweis={
                afaGesperrt
                  ? `${vorgabeChip} — nicht überschreibbar`
                  : 'Rest gilt als Reinvestition'
              }
              einheit="%"
              min={0}
              max={100}
              disabled={afaGesperrt}
              wert={afaGesperrt ? afaAnteil : werte.afaAnteilProzent}
              onCommit={(v) => setzeFeld('afaAnteilProzent', v)}
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 2.5 }} />

        {/* ── Korrekturen ────────────────────────────────────────────── */}
        <UnterTitel icon="tabler:adjustments">Korrekturen</UnterTitel>
        <Grid container spacing={1.5}>
          {!kapital && (
            <>
              <Grid item xs={12} sm={4}>
                <EurFeld
                  label="Einkommensteuer + SolZ"
                  hinweis="leer = Schätzung nach § 32a EStG"
                  wert={werte.einkommensteuer}
                  onCommit={(v) => setzeFeld('einkommensteuer', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <EurFeld
                  label="Gewerbesteuer"
                  hinweis="nur falls im Gewinn noch nicht abgezogen"
                  wert={werte.gewerbesteuer}
                  onCommit={(v) => setzeFeld('gewerbesteuer', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={!!werte.splitting}
                      onChange={(ev) => setzeFeld('splitting', ev.target.checked || undefined)}
                    />
                  }
                  label={
                    <Typography fontSize={14}>Zusammenveranlagung (Splittingtarif)</Typography>
                  }
                />
              </Grid>
            </>
          )}
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="Kranken-/Pflegeversicherung"
              hinweis="Selbstzahler, € pro Monat"
              einheit="€ / Monat"
              wert={werte.kvpvMonat}
              onCommit={(v) => setzeFeld('kvpvMonat', v)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <EurFeld
              label="Altersvorsorge"
              hinweis="Basis-/Rürup-Rente, Versorgungswerk"
              einheit="€ / Monat"
              wert={werte.altersvorsorgeMonat}
              onCommit={(v) => setzeFeld('altersvorsorgeMonat', v)}
            />
          </Grid>
          {!kapital && (
            <Grid item xs={12} sm={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={!!werte.altersvorsorgePauschal}
                    onChange={(ev) =>
                      setzeFeld('altersvorsorgePauschal', ev.target.checked || undefined)
                    }
                  />
                }
                label={
                  <Typography fontSize={14}>
                    Altersvorsorge pauschal {logikInfo.avPauschaleProzent ?? AV_PAUSCHALE_PROZENT} %
                    (EP2-Bankregel)
                  </Typography>
                }
              />
            </Grid>
          )}
          <Grid item xs={12} sm={8}>
            <TextField
              size="small"
              fullWidth
              label="Hauptauftraggeber"
              helperText="Nur ein Auftraggeber → Anrechnung halbiert (§ 7 SGB IV)"
              value={werte.hauptauftraggeber ?? ''}
              onChange={(ev) => setzeFeld('hauptauftraggeber', ev.target.value || undefined)}
              InputProps={{ sx: { fontSize: 15 } }}
              FormHelperTextProps={{ sx: { fontSize: 14, mx: 0 } }}
            />
          </Grid>
        </Grid>

        {/* ── Kapitalgesellschaft ────────────────────────────────────── */}
        {kapital && (
          <>
            <Divider sx={{ my: 2.5 }} />
            <UnterTitel icon="tabler:building-skyscraper">
              Kapitalgesellschaft — Geschäftsführergehalt &amp; Ausschüttung
            </UnterTitel>
            <Grid container spacing={1.5} alignItems="flex-start">
              <Grid item xs={12} sm={4}>
                <EurFeld
                  label="GF-Gehalt netto"
                  hinweis="Gehaltsbescheinigung der eigenen Gesellschaft"
                  einheit="€ / Monat"
                  wert={werte.gfGehaltNettoMonat}
                  onCommit={(v) => setzeFeld('gfGehaltNettoMonat', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Icon icon="tabler:upload" width={18} />}
                  sx={{ textTransform: 'none', fontSize: 14, mt: 0.25 }}
                  onClick={() => setLohnDialog(true)}>
                  Brutto → Netto aus Lohnabrechnungen
                </Button>
                <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.5}>
                  nutzt den vorhandenen Angestellten-Kalkulator
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <EurFeld
                  label="Ausschüttung (Gesellschaft)"
                  hinweis="Bruttoausschüttung gesamt, vor KapESt"
                  wert={werte.ausschuettungJahr}
                  onCommit={(v) => setzeFeld('ausschuettungJahr', v)}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={!!werte.ausschuettungAusGewinn}
                      onChange={(ev) =>
                        setzeFeld('ausschuettungAusGewinn', ev.target.checked || undefined)
                      }
                    />
                  }
                  label={
                    <Typography fontSize={14}>
                      Ausschüttung aus dem Ø-Gewinn ableiten (nach KSt + SolZ) — nur wenn keine
                      feste Ausschüttung erfasst ist
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </>
        )}

        <Divider sx={{ my: 2.5 }} />

        {/* ── Sicherheitsabschlag ────────────────────────────────────── */}
        <Stack
          direction="row"
          columnGap={2}
          rowGap={0.5}
          alignItems="center"
          flexWrap="wrap"
          mb={0.5}>
          <UnterTitel icon="tabler:shield-half" mb={0}>
            Sicherheitsabschlag {abschlag} %
          </UnterTitel>
          {abschlagGesperrt ? <KennZeile icon="tabler:lock">{vorgabeChip}</KennZeile> : null}
        </Stack>
        <Box px={1} maxWidth={420}>
          <Slider
            size="small"
            min={sliderMin}
            max={sliderMax}
            step={1}
            disabled={abschlagGesperrt}
            marks={[
              { value: sliderMin, label: `${sliderMin} %` },
              ...(abschlagGesperrt ? [{ value: abschlag, label: `${abschlag} %` }] : []),
              { value: sliderMax, label: `${sliderMax} %` }
            ]}
            value={abschlag}
            onChange={(_ev, v) => setzeFeld('abschlagProzent', v)}
            sx={{ color: EF_BLAU }}
          />
        </Box>

        {/* ── Herleitung ─────────────────────────────────────────────── */}
        <UnterTitel icon="tabler:list-details" mt={2} mb={1}>
          Herleitung
        </UnterTitel>
        <Box border="1px solid var(--ef-rahmen)" borderRadius="6px" overflow="hidden">
          <Table size="small">
            <TableBody>
              {ergebnis.herleitung.map((z, i) => {
                const farbe = ZEILEN_FARBE[z.art] ?? 'var(--ef-tinte)';
                const istErgebnis = z.art === 'ergebnis';

                return (
                  <TableRow
                    key={`${z.label}-${i}`}
                    sx={{
                      bgcolor: istErgebnis ? 'var(--ef-flaeche)' : 'transparent',
                      '&:last-child td': { borderBottom: 0 }
                    }}>
                    <TableCell
                      sx={{
                        fontSize: 14,
                        fontWeight: istErgebnis || z.art === 'zwischen' ? 700 : 400,
                        color: farbe,
                        borderColor: 'var(--ef-rahmen)',
                        py: 1
                      }}>
                      {z.label}
                      {z.hinweis ? (
                        <Typography fontSize={14} color="var(--ef-text-leise)">
                          {z.hinweis}
                        </Typography>
                      ) : null}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontSize: istErgebnis ? 15 : 14,
                        fontWeight: z.art === 'plus' ? 500 : 700,
                        color: farbe,
                        whiteSpace: 'nowrap',
                        verticalAlign: 'top',
                        borderColor: 'var(--ef-rahmen)',
                        py: 1
                      }}>
                      {euroDe2(z.wert)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>

        {/* ── Warnungen ─────────────────────────────────────────────── */}
        {ergebnis.warnungen.length > 0 && (
          <HinweisBox ton="warnung" mt={2} mb={0}>
            {ergebnis.warnungen.map((w) => (
              <Typography key={w} fontSize={14} color="inherit" lineHeight={1.7}>
                {w}
              </Typography>
            ))}
          </HinweisBox>
        )}

        {/* ── Ergebnis + Übernahme ──────────────────────────────────── */}
        <Stack direction="row" gap={2.5} alignItems="center" flexWrap="wrap" mt={2}>
          <Box
            border="1px solid var(--ef-rahmen)"
            borderRadius="6px"
            px={2}
            py={1.5}
            bgcolor="var(--ef-flaeche)">
            <Typography fontSize={14} fontWeight={600} color="var(--ef-text-leise)">
              Anrechenbares Nettoeinkommen
            </Typography>
            <Typography fontSize={20} fontWeight={700} color={EF_BLAU}>
              {euroDe(ergebnis.anrechenbarMonat)} / Monat
            </Typography>
            <Typography fontSize={14} color="var(--ef-text-leise)">
              {euroDe(ergebnis.anrechenbarJahr)} p.a. · {ergebnis.jahreVerwendet} Jahr
              {ergebnis.jahreVerwendet === 1 ? '' : 'e'} Ertragslage
            </Typography>
          </Box>
          <Box>
            <Button
              variant="contained"
              startIcon={<Icon icon="tabler:arrow-right" width={18} />}
              sx={{ textTransform: 'none', fontSize: 14 }}
              disabled={!(ergebnis.anrechenbarMonat > 0)}
              onClick={uebernehmen}>
              In Monatl. Nettoeinkommen übernehmen
            </Button>
            <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.75} maxWidth={420}>
              {jahresbasis
                ? `Schreibt ${euroDe(uebernahmeWert)} als Jahres-Netto in das Hauptfeld (Selbständige erfassen Jahreswerte; die Haushaltsrechnung teilt selbst ÷ 12).`
                : `Schreibt ${euroDe(uebernahmeWert)} als Monats-Netto in das Hauptfeld.`}{' '}
              Ohne Klick bleibt ein manuell erfasster Wert unangetastet.
            </Typography>
            {werte.uebernommen?.am && (
              <Stack direction="row" alignItems="center" gap={0.75} mt={0.75}>
                <Icon
                  icon="tabler:circle-check"
                  width={18}
                  color="#15803d"
                  style={{ flexShrink: 0 }}
                />
                <Typography fontSize={14} color="var(--ef-tinte)">
                  Zuletzt übernommen am {new Date(werte.uebernommen.am).toLocaleDateString('de-DE')}{' '}
                  mit {werte.uebernommen.abschlagProzent} % Abschlag
                  {werte.uebernommen.logik ? ` · Logik ${werte.uebernommen.logik}` : ''}
                </Typography>
              </Stack>
            )}
          </Box>
        </Stack>

        <HinweisBox ton="info" mt={2} mb={0}>
          {ergebnis.hinweis || HINWEIS_BANKUEBLICH} AfA-Anteil {afaAnteil} %, Gewichtung Vorjahr{' '}
          {logikInfo.gewichte?.vorjahr ?? 3} · Vorvorjahr {logikInfo.gewichte?.vorvorjahr ?? 2} ·
          laufendes Jahr {logikInfo.gewichte?.laufend ?? 1}.
        </HinweisBox>
      </AbschnittKarte>

      {/* Wiederverwendung des Angestellten-Kalkulators für das GF-Gehalt */}
      <NettoKalkulatorDialog
        offen={lohnDialog}
        onSchliessen={() => setLohnDialog(false)}
        atSchluessel={atSchluessel}
        name={`${name} · GF-Gehalt`}
        beschaeftEnum="ANGESTELLTER"
        steuerIdMandant={liesPfad(daten, `${atBasis}.financialData.taxId`)}
        daten={daten}
        aendere={aendere}
        onUebernahme={gfUebernehmen}
        fallId={fallId}
      />

      {/* Pflege der Bank-Kalkulationslogik (BankRegel + Bibi-Wissen) */}
      <BankLogikDialog
        offen={pflegeOffen}
        onSchliessen={() => setPflegeOffen(false)}
        logiken={logiken}
        onGespeichert={(regel) => {
          logikenLaden();
          if (regel?.regelId) {
            setzeFeld('bankLogik', {
              regelId: regel.regelId,
              bankId: regel.bankId,
              bankName: regel.bankName,
              stand: regel.stand
            });
          }
        }}
      />
    </>
  );
}

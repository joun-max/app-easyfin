// ─────────────────────────────────────────────────────────────────────────────
// EINE Antragstellerspalte der Pro-Akte (Port von atColHtml(), Z. 3081–3503).
//   opts.voll     → volle EasyBaufi-Feldtiefe (AT1, AT3/AT4, Firmen-Beteiligte)
//   opts.voll=false → EP2-Kurzform (AT2: „Wie Antragsteller 1" + Kurz-Titelliste)
//   opts.removable → ✕-Entfernen-Button in der Kopfzeile
// Bedingte Blöcke sind DEKLARATIV aus den Daten abgeleitet — initATForm()
// (Z. 11932–11942) wird dadurch überflüssig und gilt auch für AT3/AT4.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import FeldKatalog from '../../FeldKatalog';
import { liesPfad } from '../../feldWerkzeuge';
import {
  AUSWEIS_OPTIONEN,
  BESCHAEFTIGUNG_OPTIONEN,
  BRANCHE_OPTIONEN,
  GEHAELTER_OPTIONEN,
  istArbeitnehmer
} from '../../antragstellerFelder';
import { feldAttribute, markierungRahmen, markierungStil, useMarkierung } from '../../markierung';
import { monateSeit } from './aufenthaltDaten';
import { anredeKanon, familienstandKanon } from '@/utils/personKataloge';
import { ANREDE_PRO, FAMILIENSTAND_PRO, PEP_INFO, PEP_OPTIONEN_PRO } from './felderBasis';
import { braucthHandelsregister, RECHTSFORM_OPTIONEN } from './firmaDaten';
import { atAnzeigeName, atKurzLabel, proBasis, slotBasis } from './atSlots';
import AufenthaltBlock from './AufenthaltBlock';
import VoranschriftBlock from './VoranschriftBlock';
import KontaktWeitere from './KontaktWeitere';
import FirmenBlock from './FirmenBlock';
import ArbeitgeberBlock from './ArbeitgeberBlock';
import { BeteiligungsBlock, NettoJahrFeld } from './SelbstaendigZusatz';
import {
  SEIT_VORBELEGT_HINWEIS,
  nettoIstJahreswert,
  quoteAtVorschlag,
  registerZuFeldBeteiligungen,
  seitVorbelegen
} from '../pruefungen/beteiligung/beteiligungRegeln';
import { GT_ANKER } from '../pruefungen/guetertrennung/guetertrennungTexte';

const BLAU = '#0177b3';
const DUNKEL = '#016192';

// Rechtsnaher Beratungstext (jur. Freigabe offen).
export const GUETERTRENNUNG_HINWEIS =
  'Gütertrennung ist eine notarielle Vereinbarung (§ 1414 BGB) und wirkt auf Haftung, ' +
  'Zugewinnausgleich und die Beleihbarkeit gemeinsamer Sicherheiten. Die Kostenberechnung ' +
  'nach GNotKG und die Notarvorbereitung liegen im Gütertrennungs-Modul der Suite — ' +
  'keine Rechtsberatung durch den Vermittler.';

const SELBSTSTAENDIG_ARTEN = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];

/**
 * Absprung in den Prüfungen-Reiter, Akkordeon „⚖ Gütertrennung — Beratung &
 * Notar-Vorbereitung". Kein Tool-Doppel im AT-Tab: die vollständige Strecke
 * (GNotKG-Rechner, Eignungs-Check, Notar-Voranfrage, PDF) liegt dort.
 *
 * ProAkteNativ.jsx ist TABU (paralleler Lauf) und hält `bereich` in lokalem
 * State ohne Setter nach außen. Der Bereichswechsel wird daher über die
 * MUI-Bereichsleiste ausgelöst (Klick auf den Tab „Prüfungen"), das Ziel-
 * Akkordeon über das URL-Fragment, das PruefungenTab selbst auswertet.
 */
export function springeZuGuetertrennung() {
  if (typeof window === 'undefined') return;
  window.location.hash = GT_ANKER;
  const tab = Array.from(document.querySelectorAll('[role="tab"]')).find((t) =>
    (t.textContent || '').includes('Prüfungen')
  );
  if (tab) tab.click();
  // Ist der Reiter schon offen, feuert kein hashchange → Event nachziehen.
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

// checkSelbstSeit(): < 24 Monate → oranger Hinweis + Monats-Badge.
function SelbstSeitHinweis({ datum }) {
  const monate = monateSeit(datum);
  if (monate == null) return null;
  if (monate < 24) {
    return (
      <Box mt={1}>
        <Chip
          size="small"
          label={`${monate} Monate ⚠`}
          sx={{
            background: 'var(--ef-ton-orange)',
            border: '1px solid #fdba74',
            color: 'var(--ef-ton-text-gelb)',
            fontWeight: 700,
            fontSize: 11
          }}
        />
        <Alert severity="warning" sx={{ mt: 0.75, fontSize: 12.5 }}>
          ⚠ Selbstständigkeit &lt; 2 Jahre ({monate} Monate) — erschwerter Kreditzugang. Die meisten
          Banken verlangen mind. 2 vollständige Jahressteuerbescheide. Aktuelle Ablehungsquote ist
          erhöht.
        </Alert>
      </Box>
    );
  }

  return (
    <Typography fontSize={12.5} color="text.secondary" mt={1}>
      {(monate / 12).toFixed(1)} Jahre ✓
    </Typography>
  );
}

export default function AntragstellerSpalte({
  slot,
  voll = true,
  removable = false,
  daten,
  aendere,
  onEntfernen,
  onSpringeZuAt,
  spaltenRef,
  // ADDITIV (Martins Auftrag 30.07., „komplette Antragssteller Ansicht 1 zu 1"):
  // haushaltIndex 0 = Haushalt 1 = Altverhalten mit den bisherigen Pfaden.
  // > 0 schaltet dieselbe Spalte auf households.<n>.applicants.* um.
  haushaltIndex = 0
}) {
  const [abwOffen, setAbwOffen] = React.useState(false);

  // Blaumarkierung des Bibi-Fallchats auch für die Felder, die NICHT über den
  // FeldKatalog laufen (Anrede, Familienstand, Gütertrennung, PEP, Beschäftigung,
  // Rechtsform, Selbstständig seit) — Martin 14.09.2026: „Bitte immer die
  // Felder um die es gerade geht blau markieren".
  const { markiert } = useMarkierung();
  const mark = (pfad) => markiert.get(pfad);
  const markSx = (pfad) => ({ ...markierungStil(mark(pfad)) });
  const markRahmen = (pfad) => markierungRahmen(mark(pfad));

  // ── Branche automatisch aus dem Beruf matchen (Martins Auftrag 04.08.,
  //    wörtlich: „bitte immer die Brache per AI matchen") ───────────────────
  const [brancheMatchLaedt, setBrancheMatchLaedt] = React.useState(false);

  // ── OpenRegister-Abgleich im Selbstständigen-Block (Martins Vorgabe:
  //    „hier muss auch der openregisterabgleich stattfinden") ────────────────
  const [regQuery, setRegQuery] = React.useState('');
  const [regTreffer, setRegTreffer] = React.useState(null);
  const [regLaedt, setRegLaedt] = React.useState(false);
  const [regFehler, setRegFehler] = React.useState(null);
  /** Fachlicher Hinweis des Gesellschafterabrufs (z. B. „AG führt keine Liste"). */
  const [regHinweis, setRegHinweis] = React.useState('');

  const registerAbgleich = async () => {
    const vorname = liesPfad(daten, p('personData.person.firstName')) ?? '';
    const nachname = liesPfad(daten, p('personData.person.lastName')) ?? '';
    const q = (regQuery || `${vorname} ${nachname}`).trim();
    if (!q) {
      setRegFehler('Bitte Suchbegriff (Firma oder Name) eingeben.');
      return;
    }
    setRegLaedt(true);
    setRegFehler(null);
    try {
      const { firmenSuche } = await import('./dienste');
      const ergebnis = await firmenSuche(q);
      setRegTreffer(ergebnis?.treffer ?? []);
    } catch (e) {
      setRegFehler(e?.message || 'Handelsregister-Suche fehlgeschlagen.');
    } finally {
      setRegLaedt(false);
    }
  };

  const registerUebernehmen = async (t) => {
    if (t?.hrNummer) aendere(`${proPfad}.selbstaendig.hrNummer`, t.hrNummer);
    if (t?.name) aendere(`${proPfad}.selbstaendig.firma`, t.name);
    if (t?.rechtsform) aendere(`${proPfad}.selbstaendig.rechtsform`, t.rechtsform);
    setRegTreffer(null);
    setRegHinweis('');
    // Amtsgericht, Gründungsdatum und Gesellschafterliste stecken erst im
    // Detailsatz — defensiv nachladen (`beteiligungen: true` zieht zusätzlich
    // /v1/company/{id}/owners).
    try {
      const { firmenDetail } = await import('./dienste');
      const d = t?.companyId ? await firmenDetail(t.companyId, { beteiligungen: true }) : null;
      const amtsgericht = d?.amtsgericht ?? d?.registerGericht ?? d?.registergericht;
      if (amtsgericht) aendere(`${proPfad}.selbstaendig.amtsgericht`, amtsgericht);

      // „selbständig seit ist die Gründung der Gesellschaft dann, kann aber
      // manuell geändert werden wenn es bereits vorher eine tätigkeit gab"
      // (Martin) ⇒ NUR vorbelegen, wenn das Feld leer ist; ein erfasster Wert
      // wird nie überschrieben.
      const seitRegel = seitVorbelegen(
        liesPfad(daten, `${proPfad}.selbstaendig.seit`),
        d?.gruendung
      );
      if (seitRegel.setzen) {
        aendere(`${proPfad}.selbstaendig.seit`, seitRegel.wert);
        aendere(`${proPfad}.selbstaendig.seitQuelle`, 'register');
      }

      // Beteiligungsstruktur: Registerzeilen ersetzen frühere Registerzeilen,
      // manuell erfasste Zeilen bleiben erhalten.
      const ausRegister = registerZuFeldBeteiligungen(d?.beteiligungen);
      if (ausRegister.length) {
        const bestand = liesPfad(daten, `${proPfad}.selbstaendig.beteiligungen`);
        const manuell = (Array.isArray(bestand) ? bestand : []).filter(
          (b) => b?.quelle !== 'register'
        );
        aendere(`${proPfad}.selbstaendig.beteiligungen`, [...ausRegister, ...manuell]);

        // Quote des Antragstellers nur vorschlagen, solange sie leer ist.
        const quoteBestand = liesPfad(daten, `${proPfad}.selbstaendig.beteiligungAtProzent`);
        if (quoteBestand === null || quoteBestand === undefined || quoteBestand === '') {
          const vorschlag = quoteAtVorschlag(ausRegister, {
            vorname: liesPfad(daten, p('personData.person.firstName')),
            nachname: liesPfad(daten, p('personData.person.lastName'))
          });
          if (!vorschlag.mehrdeutig && vorschlag.quoteProzent !== null) {
            aendere(`${proPfad}.selbstaendig.beteiligungAtProzent`, vorschlag.quoteProzent);
          }
        }
      }
      if (d?.beteiligungenHinweis) setRegHinweis(d.beteiligungenHinweis);
    } catch {
      // Detail optional — Treffer-Übernahme bleibt gültig.
    }
  };

  const basis = slotBasis(slot, haushaltIndex);
  const proPfad = proBasis(slot, haushaltIndex, daten);
  console.log('proPfad', slot, haushaltIndex, proPfad);
  const p = (rest) => `${basis}.${rest}`;
  const istZusatzHaushalt = (Number(haushaltIndex) || 0) > 0;

  const art = liesPfad(daten, `${proPfad}.art`) ?? 'person';
  const istFirma = art === 'firma';

  // Kanon-Normalisierung beim LESEN: Alt-Werte des früheren Pro-Vokabulars
  // (MALE/SINGLE/SEPARATED …) erscheinen in den kanonischen Auswahlfeldern,
  // statt leer auszusehen. Geschrieben wird erst bei neuer Auswahl — kanonisch.
  const anrede = anredeKanon(liesPfad(daten, p('personData.person.gender'))) ?? '';
  const familienstand =
    familienstandKanon(liesPfad(daten, p('personData.maritalStatus.@type'))) ?? '';
  const gueter = liesPfad(daten, p('personData.maritalStatus.separateGoodAgreed'));
  const pep = liesPfad(daten, p('additionalInfo.pep')) ?? '';
  const beschaeftigung = liesPfad(daten, p('financialData.occupation.@type')) ?? '';
  // Rechtsform: bei Beschäftigungsart „Freiberufler/in" ist sie fachlich
  // festgelegt — leer wird als 'frei' ANGEZEIGT (nicht geschrieben), damit die
  // Rechtsform nicht ein zweites Mal abgefragt wird (Martin 14.09.2026).
  const selbstRechtsformRoh = liesPfad(daten, `${proPfad}.selbstaendig.rechtsform`) ?? '';
  const selbstRechtsform = selbstRechtsformRoh || (beschaeftigung === 'FREIBERUFLER' ? 'frei' : '');
  // „Selbstständig seit" hat ZWEI Quellen: die Pro-Spalte
  // (proAnalyse…selbstaendig.seit) und die KLASSIK-Erfassung
  // (financialData.occupation.independentActivity.workingSince, geschrieben von
  // views/pages/dashboard/partner/applicant/Applicant1.jsx). Martin: „das Feld
  // selbständig seit ist nicht gemacht mit der Klassik ansicht bitte
  // korrigieren." → ANGEZEIGT wird der Pro-Wert, sonst der Klassik-Wert;
  // GESCHRIEBEN wird weiterhin NUR der Pro-Pfad, damit es keinen zweiten
  // Schreibpfad auf das EP2-Feld gibt. workingSince kann ISO mit Zeit sein.
  const selbstSeitPro = String(liesPfad(daten, `${proPfad}.selbstaendig.seit`) ?? '').slice(0, 10);
  const selbstSeitKlassik = String(
    liesPfad(daten, p('financialData.occupation.independentActivity.workingSince')) ?? ''
  ).slice(0, 10);
  const selbstSeit = selbstSeitPro || selbstSeitKlassik;
  const selbstSeitAusKlassik = !selbstSeitPro && !!selbstSeitKlassik;
  const adresseGesetzt = ['street', 'houseNo', 'plz', 'ort'].some((f) =>
    String(liesPfad(daten, p(`livingSituation.address.${f}`)) ?? '').trim()
  );
  const zeigeAdressfelder = voll || abwOffen || adresseGesetzt;

  // atArtChange(): beim Zurückschalten auf „Privatperson" wird die Firmen-
  // Beziehung geleert, damit kein verwaister Wert stehen bleibt.
  const artWechseln = (neu) => {
    aendere(`${proPfad}.art`, neu);
    if (neu === 'person') {
      aendere(`${proPfad}.firma.beziehung`, '');
      aendere(`${proPfad}.firma.beziehungQuelle`, '');
      aendere(`${proPfad}.firma.beziehungHinweis`, '');
    }
  };

  const personFelder = [
    { pfad: p('personData.person.firstName'), label: 'Vorname', typ: 'text' },
    { pfad: p('personData.person.lastName'), label: 'Nachname', typ: 'text' },
    { pfad: p('contactInfo.telephone.phonePrefix'), label: 'Telefon-Vorwahl', typ: 'text' },
    { pfad: p('contactInfo.telephone.phoneNumber'), label: 'Telefonnummer', typ: 'text' },
    { pfad: p('contactInfo.email'), label: 'E-Mail', typ: 'text' },
    { pfad: p('personData.dob'), label: 'Geburtsdatum', typ: 'datum' },
    { pfad: p('personData.birthPlace'), label: 'Geburtsort', typ: 'text' }
  ];

  const adressFelder = [
    { pfad: p('livingSituation.address.street'), label: 'Straße', typ: 'text' },
    { pfad: p('livingSituation.address.houseNo'), label: 'Nr.', typ: 'text' },
    { pfad: p('livingSituation.address.plz'), label: 'PLZ', typ: 'text' },
    { pfad: p('livingSituation.address.ort'), label: 'Ort', typ: 'text' }
  ];

  // ── Branchematch: Pfade + Auslöser ─────────────────────────────────────────
  const berufPfad = p('financialData.occupation.profession');
  const branchePfad = p('additionalInfo.industry');
  // Herkunft additiv neben dem Fachwert (Muster: `selbstaendig.seitQuelle`
  // weiter oben in dieser Datei) — nie Teil des EP2-Fachwerts selbst.
  const brancheQuellePfad = `${proPfad}.brancheQuelle`;
  const brancheQuelle = liesPfad(daten, brancheQuellePfad) || '';

  const brancheMatchen = async (beruf) => {
    console.log('BBBBBBRRRRANCCCCCH')
    setBrancheMatchLaedt(true);
    try {
      const antwort = await fetch('/api/pro/branche-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ beruf })
      });
      if (!antwort.ok) return; // 503 (kein Key) o. Ä. → still nichts setzen
      const ergebnis = await antwort.json();
      if (ergebnis?.branche) {
        aendere(branchePfad, ergebnis.branche);
        aendere(brancheQuellePfad, ergebnis.quelle);
      }
    } catch {
      // Netzwerkfehler o. Ä. → still nichts setzen, keine rote Meldung.
    } finally {
      setBrancheMatchLaedt(false);
    }
  };

  // Nachzügler-Match für BEREITS ERFASSTE Berufe (Martin 06.08.2026: „in at2
  // wird der beruf nicht mit der branche gematcht").
  //
  // Der Match unten hängt am Blur des Berufsfelds. Kommt der Beruf aus Import,
  // Klassik oder EP2 — der Regelfall bei AT2 —, wird das Feld nie angefasst und
  // die Branche blieb dauerhaft leer. Deshalb hier einmalig nachziehen, sobald
  // ein Beruf vorhanden UND die Branche leer ist. Der Merker läuft je
  // Antragsteller und Berufstext, damit weder eine Schleife noch ein zweiter
  // Aufruf entsteht; eine von Hand gesetzte Branche wird nie überschrieben.
  const autoMatchGelaufen = React.useRef('');
  React.useEffect(() => {
    const beruf = String(liesPfad(daten, berufPfad) ?? '').trim();
    const branche = String(liesPfad(daten, branchePfad) ?? '').trim();
    if (!beruf || branche) return;
    const marke = `${berufPfad}|${beruf}`;
    if (autoMatchGelaufen.current === marke) return;
    autoMatchGelaufen.current = marke;
    brancheMatchen(beruf);
    // `brancheMatchen` bewusst nicht in den Abhängigkeiten: die Funktion wird
    // bei jedem Render neu erzeugt und würde den Effekt endlos auslösen. Der
    // Merker oben schützt zusätzlich.
  }, [berufPfad, branchePfad, daten]);

  // onCommit von FeldKatalog läuft NUR beim Verlassen des Felds (Blur) — genau
  // der richtige Moment für den Match. Manuelle Branche-Auswahl räumt die
  // Herkunfts-Markierung ab, ein automatisch gesetzter Wert wird NIE erneut
  // überschrieben (Branche muss dafür leer sein).
  const einkommenAendere = (pfad, wert) => {
    aendere(pfad, wert);
    if (pfad === branchePfad) {
      aendere(brancheQuellePfad, undefined);
      return;
    }
    if (pfad === berufPfad) {
      const berufNeu = String(wert ?? '').trim();
      const brancheVorhanden = String(liesPfad(daten, branchePfad) ?? '').trim();
      if (berufNeu && !brancheVorhanden) brancheMatchen(berufNeu);
    }
  };

  // Bei Selbstständigen/Freiberuflern wandert das Nettoeinkommen aus diesem
  // Katalog in den Selbstständigen-Block und heißt dort „Nettoeinkommen p. a."
  // (Martin: „nettoeinkommen bei selbständigen muss hier p.A. Nettoeinkommen
  // lauten nicht monatl."). Es bleibt DERSELBE Pfad — zwei Eingabefelder auf
  // financialData.monthlyIncome darf es nicht geben.
  const einkommenFelder = [
    ...(nettoIstJahreswert(beschaeftigung)
      ? []
      : [
          {
            pfad: p('financialData.monthlyIncome'),
            label: 'Monatl. Nettoeinkommen',
            typ: 'betrag'
          }
        ]),
    { pfad: p('financialData.occupation.profession'), label: 'Beruf', typ: 'text' },
    {
      pfad: p('additionalInfo.industry'),
      label: 'Branche',
      typ: 'select',
      optionen: BRANCHE_OPTIONEN
    },
    // Probezeit und Gehälter pro Jahr gibt es nur mit Arbeitgeber — bei
    // Selbstständigen/Freiberuflern, Rentnern usw. entfallen die Felder
    // (dieselbe Regel wie Vollständigkeitsanalyse und Bibi-Fallchat:
    // antragstellerFelder.istArbeitnehmer; Martin 14.09.2026).
    ...(istArbeitnehmer(beschaeftigung)
      ? [
          {
            pfad: p('financialData.occupation.employmentType.probationaryPeriod'),
            label: 'In Probezeit',
            typ: 'bool'
          },
          {
            pfad: p('financialData.occupation.employmentType.noOfSalriesPerYear'),
            label: 'Gehälter pro Jahr',
            typ: 'select',
            optionen: GEHAELTER_OPTIONEN
          }
        ]
      : []),
    {
      pfad: p('financialData.otherInfo.prevGrossAnnualIncome'),
      label: 'Brutto-Vorjahr',
      typ: 'betrag'
    },
    {
      pfad: p('financialData.otherInfo.grossAnnualIncomeExpected'),
      label: 'Brutto erwartet (Jahr)',
      typ: 'betrag'
    }
  ];

  const legitimationFelder = [
    { pfad: p('financialData.taxId'), label: 'Steuer-ID (IdNr.)', typ: 'text' },
    { pfad: p('financialData.otherInfo.socialSecurityNumber'), label: 'SV-Nummer', typ: 'text' },
    {
      pfad: p('additionalInfo.identificationData.idType.@type'),
      label: 'Ausweisart',
      typ: 'select',
      optionen: AUSWEIS_OPTIONEN
    },
    { pfad: p('additionalInfo.identificationData.idNumber'), label: 'Ausweisnummer', typ: 'text' },
    {
      pfad: p('additionalInfo.identificationData.issueDate'),
      label: 'Ausgestellt am',
      typ: 'datum'
    },
    {
      pfad: p('additionalInfo.identificationData.issueAuthority'),
      label: 'Ausstellende Behörde',
      typ: 'text'
    }
  ];

  const spalten = { xs: 12, sm: 6 };

  return (
    <Box ref={spaltenRef} id={`at${slot}-spalte`} sx={{ scrollMarginTop: 80 }}>
      <Stack direction="row" alignItems="center" gap={1.5} mb={1.5} flexWrap="wrap">
        <Typography fontWeight={700}>{atKurzLabel(slot, haushaltIndex)}</Typography>
        {slot === 1 ? (
          <Typography variant="caption" color="text.secondary">
            {istZusatzHaushalt
              ? '(Antragsteller mit dem höheren Einkommen zuerst)'
              : '(AT1 = Antragsteller mit dem höheren Einkommen)'}
          </Typography>
        ) : (
          <Chip size="small" variant="outlined" label="Optional" />
        )}
        <Typography variant="caption" color={DUNKEL} fontWeight={600}>
          {atAnzeigeName(daten, slot, haushaltIndex)}
        </Typography>
        <Box flex={1} />
        {removable ? (
          <Button
            size="small"
            color="error"
            sx={{ textTransform: 'none' }}
            startIcon={<Icon icon="tabler:x" />}
            onClick={() => onEntfernen?.(slot)}>
            {istZusatzHaushalt ? 'Antragsteller entfernen' : `AT${slot} entfernen`}
          </Button>
        ) : null}
      </Stack>

      {/* Antragsteller-Art (Privatperson / juristische Person) */}
      <Box
        mb={1.5}
        px={1.5}
        py={1}
        border={1}
        borderColor="#bfdbfe"
        sx={{ background: 'var(--ef-ton-blau)', borderRadius: '6px' }}>
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
          <Typography fontSize={12.5} fontWeight={700} color={BLAU}>
            Antragsteller-Art:
          </Typography>
          <RadioGroup row value={art} onChange={(e) => artWechseln(e.target.value)}>
            <FormControlLabel
              value="person"
              control={<Radio size="small" />}
              label={<Typography fontSize={14}>Privatperson</Typography>}
            />
            <FormControlLabel
              value="firma"
              control={<Radio size="small" />}
              label={<Typography fontSize={14}>Firma (juristische Person)</Typography>}
            />
          </RadioGroup>
        </Stack>
      </Box>

      {istFirma ? (
        <FirmenBlock
          slot={slot}
          basis={basis}
          proPfad={proPfad}
          daten={daten}
          aendere={aendere}
          onSpringeZuAt={onSpringeZuAt}
          haushaltIndex={haushaltIndex}
        />
      ) : null}

      {/* Anrede + akademische Titel — bei „Firma" ausgeblendet */}
      {!istFirma ? (
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" mb={2}>
          <RadioGroup
            row
            value={anrede}
            sx={markRahmen(p('personData.person.gender'))}
            {...feldAttribute(p('personData.person.gender'))}
            onChange={(e) => aendere(p('personData.person.gender'), e.target.value)}>
            {ANREDE_PRO.map((a) => (
              <FormControlLabel
                key={a.wert}
                value={a.wert}
                control={<Radio size="small" />}
                label={<Typography fontSize={14}>{a.label}</Typography>}
              />
            ))}
          </RadioGroup>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={!!liesPfad(daten, `${proPfad}.titel.prof`)}
                onChange={(e) => aendere(`${proPfad}.titel.prof`, e.target.checked)}
              />
            }
            label={<Typography fontSize={14}>Prof.</Typography>}
          />
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={!!liesPfad(daten, `${proPfad}.titel.dr`)}
                onChange={(e) => aendere(`${proPfad}.titel.dr`, e.target.checked)}
              />
            }
            label={<Typography fontSize={14}>Dr.</Typography>}
          />
        </Stack>
      ) : null}

      <FeldKatalog
        titel="Person"
        felder={personFelder}
        daten={daten}
        onAenderung={aendere}
        spalten={spalten}
      />
      
      <KontaktWeitere
        proPfad={proPfad}
        daten={daten}
        aendere={aendere}
        personName={atAnzeigeName(daten, slot, haushaltIndex)}
      />

      {/* Anschrift — AT2 startet mit „Wie Antragsteller 1" */}
      <Typography fontWeight={600} fontSize={14} mb={1.5}>
        Anschrift
      </Typography>
      {!voll && !zeigeAdressfelder ? (
        <Stack direction="row" alignItems="center" gap={1.5} mb={2}>
          <Typography fontSize={13.5} color="text.secondary">
            Wie Antragsteller 1
          </Typography>
          <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setAbwOffen(true)}>
            Abweichende Anschrift erfassen
          </Button>
        </Stack>
      ) : (
        <FeldKatalog
          felder={adressFelder}
          daten={daten}
          onAenderung={aendere}
          spalten={{ xs: 12, sm: 6, md: 3 }}
        />
      )}

      {/* Wohnhaft seit + Voranschrift-Pflichtprüfung (< 24 Monate) */}
      <VoranschriftBlock basis={basis} proPfad={proPfad} daten={daten} aendere={aendere} />

      {/* Familienstand + Gütertrennung */}
      <Typography fontWeight={600} fontSize={14} mb={1.5}>
        Familienstand
      </Typography>
      {/* Ausgerichtet in zwei ruhigen Zeilen (Martins Feedback „grafisch
          verrutscht"): links Select, rechts bündig Label+Radio; der Notar-
          Button darunter über die volle rechte Spalte. */}
      <Grid container spacing={2} mb={2} alignItems="flex-start">
        <Grid item xs={12} sm={6}>
          <TextField
            select
            size="small"
            fullWidth
            label="Familienstand"
            value={familienstand}
            sx={markSx(p('personData.maritalStatus.@type'))}
            helperText={mark(p('personData.maritalStatus.@type'))?.begruendung || undefined}
            {...feldAttribute(p('personData.maritalStatus.@type'))}
            onChange={(e) =>
              aendere(p('personData.maritalStatus.@type'), e.target.value || undefined)
            }>
            <MenuItem value="">
              <em>—</em>
            </MenuItem>
            {FAMILIENSTAND_PRO.map((f) => (
              <MenuItem key={f.wert} value={f.wert}>
                {f.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Stack gap={0.5}>
            <Stack direction="row" alignItems="center" gap={1.5} sx={{ minHeight: 40 }}>
              <Typography fontSize={14} color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                Gütertrennung vereinbart
              </Typography>
              <RadioGroup
                row
                sx={markRahmen(p('personData.maritalStatus.separateGoodAgreed'))}
                {...feldAttribute(p('personData.maritalStatus.separateGoodAgreed'))}
                value={gueter === true || gueter === 'true' ? 'ja' : 'nein'}
                onChange={(e) =>
                  aendere(p('personData.maritalStatus.separateGoodAgreed'), e.target.value === 'ja')
                }>
                <FormControlLabel value="ja" control={<Radio size="small" />} label="ja" />
                <FormControlLabel value="nein" control={<Radio size="small" />} label="nein" />
              </RadioGroup>
            </Stack>
            <Button
              fullWidth
              size="small"
              variant="outlined"
              sx={{ textTransform: 'none' }}
              startIcon={<Icon icon="tabler:writing-sign" />}
              onClick={springeZuGuetertrennung}>
              Gütertrennung beraten &amp; Notar vorbereiten
            </Button>
            <Typography fontSize={12} color="text.secondary">
              Öffnet die vollständige Strecke im Reiter &bdquo;Prüfungen&ldquo;
              (GNotKG-Kostenrechner, Eignungs-Check, Notar-Voranfrage). {GUETERTRENNUNG_HINWEIS}
            </Typography>
          </Stack>
        </Grid>
      </Grid>

      {/* Staatsangehörigkeit → Aufenthaltsprüfung */}
      <Typography fontWeight={600} fontSize={14} mb={1.5}>
        Staatsangehörigkeit &amp; Aufenthalt
      </Typography>
      <AufenthaltBlock
        slot={slot}
        basis={basis}
        proPfad={proPfad}
        voll={voll}
        daten={daten}
        aendere={aendere}
        atLabel={atKurzLabel(slot, haushaltIndex)}
      />

      {/* PEP */}
      <Stack direction="row" alignItems="center" gap={1} mb={1}>
        <Typography fontWeight={600} fontSize={14}>
          Zusatzangaben
        </Typography>
        <Tooltip title={PEP_INFO} arrow>
          <Box component="span" display="inline-flex" color="text.secondary">
            <Icon icon="tabler:info-circle" width={15} />
          </Box>
        </Tooltip>
      </Stack>
      {/* Kein vorgewählter Wert mehr: 'KEIN_BEZUG' erschien als gesetzt, obwohl
          die Akte leer war — Vollständigkeit und Bibi fragten eine scheinbar
          beantwortete Frage (Martin 14.09.2026). Leer bleibt sichtbar leer. */}
      <RadioGroup
        value={pep || ''}
        onChange={(e) => aendere(p('additionalInfo.pep'), e.target.value)}
        {...feldAttribute(p('additionalInfo.pep'))}
        sx={{ mb: 2, ...markRahmen(p('additionalInfo.pep')) }}>
        {PEP_OPTIONEN_PRO.map((o) => (
          <FormControlLabel
            key={o.wert}
            value={o.wert}
            control={<Radio size="small" />}
            label={<Typography fontSize={14}>{o.label}</Typography>}
          />
        ))}
      </RadioGroup>
      {mark(p('additionalInfo.pep'))?.begruendung ? (
        <Typography fontSize={12.5} color="#1976d2" mt={-1.5} mb={2}>
          {mark(p('additionalInfo.pep')).begruendung}
        </Typography>
      ) : null}

      {/* Beschäftigung — bei „Firma" entfällt die Personen-Beschäftigung */}
      {!istFirma ? (
        <>
          <Typography fontWeight={600} fontSize={14} mb={1.5}>
            Beschäftigung &amp; Einkommen
          </Typography>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                size="small"
                fullWidth
                label="Art der Beschäftigung"
                value={beschaeftigung}
                sx={markSx(p('financialData.occupation.@type'))}
                helperText={mark(p('financialData.occupation.@type'))?.begruendung || undefined}
                {...feldAttribute(p('financialData.occupation.@type'))}
                onChange={(e) =>
                  aendere(p('financialData.occupation.@type'), e.target.value || undefined)
                }>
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
          </Grid>

          {/* Arbeitgeber + Abgleich (eigener Bestand zuerst, openregister.de nur
              auf Klick) — nur mit Arbeitgeber, Regel istArbeitnehmer wie
              Probezeit/Gehälter (Martin 30.09.2026). */}
          {istArbeitnehmer(beschaeftigung) ? (
            <ArbeitgeberBlock basis={basis} proPfad={proPfad} daten={daten} aendere={aendere} />
          ) : null}

          {/* Selbstständigen-Block: Rechtsform steuert die HR-Zeile */}
          {SELBSTSTAENDIG_ARTEN.includes(beschaeftigung) ? (
            <Box
              mb={2}
              px={1.75}
              py={1.75}
              border={1}
              borderColor="divider"
              sx={{ background: 'var(--ef-flaeche)', borderRadius: '6px' }}>
              <Typography fontSize={12.5} fontWeight={700} color={DUNKEL} mb={1.25}>
                Selbstständige Tätigkeit
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Rechtsform"
                    value={selbstRechtsform}
                    sx={markSx(`${proPfad}.selbstaendig.rechtsform`)}
                    helperText={
                      mark(`${proPfad}.selbstaendig.rechtsform`)?.begruendung ||
                      (!selbstRechtsformRoh && selbstRechtsform === 'frei'
                        ? 'aus Art der Beschäftigung abgeleitet'
                        : undefined)
                    }
                    FormHelperTextProps={{ sx: { fontSize: 13.5, mx: 0 } }}
                    {...feldAttribute(`${proPfad}.selbstaendig.rechtsform`)}
                    onChange={(e) =>
                      aendere(`${proPfad}.selbstaendig.rechtsform`, e.target.value || undefined)
                    }>
                    <MenuItem value="">
                      <em>—</em>
                    </MenuItem>
                    {RECHTSFORM_OPTIONEN.map((r) => (
                      <MenuItem key={r.wert} value={r.wert}>
                        {r.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    fullWidth
                    type="date"
                    label="Selbstständig seit"
                    InputLabelProps={{ shrink: true }}
                    value={selbstSeit}
                    sx={markSx(`${proPfad}.selbstaendig.seit`)}
                    {...feldAttribute(`${proPfad}.selbstaendig.seit`)}
                    helperText={
                      selbstSeitAusKlassik ? 'aus Klassik-Erfassung übernommen' : undefined
                    }
                    FormHelperTextProps={{ sx: { fontSize: 13.5, mx: 0 } }}
                    onChange={(e) =>
                      aendere(`${proPfad}.selbstaendig.seit`, e.target.value || undefined)
                    }
                  />
                  {/* Vorbelegung aus dem Register kenntlich machen — der Wert
                      ist und bleibt manuell änderbar (Regel Martin). */}
                  {liesPfad(daten, `${proPfad}.selbstaendig.seitQuelle`) === 'register' ? (
                    <Typography fontSize={12} color="text.secondary" mt={0.5}>
                      {SEIT_VORBELEGT_HINWEIS}
                    </Typography>
                  ) : null}
                  <SelbstSeitHinweis datum={selbstSeit} />
                </Grid>
                {/* Nettoeinkommen p. a. — derselbe EP2-Pfad wie im
                    Einkommenskatalog, nur hier und mit Jahres-Beschriftung. */}
                <Grid item xs={12} sm={6}>
                  <NettoJahrFeld
                    pfadNetto={p('financialData.monthlyIncome')}
                    daten={daten}
                    aendere={aendere}
                  />
                </Grid>
                {braucthHandelsregister(selbstRechtsform) ? (
                  <>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        size="small"
                        fullWidth
                        label="HRB/HRA-Nummer"
                        value={liesPfad(daten, `${proPfad}.selbstaendig.hrNummer`) ?? ''}
                        onChange={(e) =>
                          aendere(`${proPfad}.selbstaendig.hrNummer`, e.target.value || undefined)
                        }
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        size="small"
                        fullWidth
                        label="Amtsgericht"
                        value={liesPfad(daten, `${proPfad}.selbstaendig.amtsgericht`) ?? ''}
                        onChange={(e) =>
                          aendere(
                            `${proPfad}.selbstaendig.amtsgericht`,
                            e.target.value || undefined
                          )
                        }
                      />
                    </Grid>
                    {/* OpenRegister-Abgleich: HR-Daten aus dem Handelsregister
                        übernehmen statt abzutippen */}
                    <Grid item xs={12}>
                      <Stack direction="row" gap={1} alignItems="center">
                        <TextField
                          size="small"
                          fullWidth
                          label="Handelsregister-Suche (Firma oder Name)"
                          value={regQuery}
                          onChange={(e) => setRegQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') registerAbgleich();
                          }}
                        />
                        <Button
                          size="small"
                          variant="contained"
                          disableElevation
                          sx={{
                            textTransform: 'none',
                            whiteSpace: 'nowrap',
                            height: 40,
                            px: 2,
                            fontWeight: 600,
                            bgcolor: '#0177b3',
                            '&:hover': { bgcolor: '#016192' },
                            '& .MuiButton-startIcon': { mr: 0.75 }
                          }}
                          startIcon={
                            regLaedt ? (
                              <Icon icon="line-md:loading-loop" width={16} />
                            ) : (
                              <Icon icon="tabler:search" width={16} />
                            )
                          }
                          disabled={regLaedt}
                          onClick={registerAbgleich}>
                          Register abgleichen
                        </Button>
                      </Stack>
                      {regFehler ? (
                        <Typography fontSize={12.5} color="var(--ef-ton-text-rot)" mt={0.5}>
                          {regFehler}
                        </Typography>
                      ) : null}
                      {Array.isArray(regTreffer) ? (
                        regTreffer.length === 0 ? (
                          <Typography fontSize={12.5} color="text.secondary" mt={0.5}>
                            Keine Treffer im Handelsregister.
                          </Typography>
                        ) : (
                          <Stack mt={1} gap={0.5}>
                            {regTreffer.slice(0, 5).map((t, i) => (
                              <Button
                                key={t.companyId ?? i}
                                size="small"
                                variant="text"
                                sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                                onClick={() => registerUebernehmen(t)}>
                                {t.name} {t.hrNummer ? `· ${t.hrNummer}` : ''}{' '}
                                {t.ort ? `· ${t.ort}` : ''}
                                {t.aktiv === false ? ' · (inaktiv)' : ''}
                              </Button>
                            ))}
                          </Stack>
                        )
                      ) : null}
                      {regHinweis ? (
                        <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={0.5}>
                          ⚠ {regHinweis}
                        </Typography>
                      ) : null}
                    </Grid>

                    {/* Beteiligungsstruktur — Erfassung; Bewertung im
                        Prüfungen-Tab (Auftrag Martin). */}
                    <Grid item xs={12}>
                      <BeteiligungsBlock
                        proPfad={proPfad}
                        daten={daten}
                        aendere={aendere}
                        vorname={liesPfad(daten, p('personData.person.firstName'))}
                        nachname={liesPfad(daten, p('personData.person.lastName'))}
                      />
                    </Grid>
                  </>
                ) : null}
              </Grid>
            </Box>
          ) : null}

          <FeldKatalog
            felder={einkommenFelder}
            daten={daten}
            onAenderung={einkommenAendere}
            spalten={spalten}
          />
          {brancheQuelle === 'ki' || brancheQuelle === 'katalog' || brancheQuelle === 'gelernt' ? (
            <Chip
              size="small"
              variant="outlined"
              icon={<Icon icon="mdi:auto-fix" width={14} />}
              onDelete={() => {
                aendere(branchePfad, undefined);
                aendere(brancheQuellePfad, undefined);
              }}
              deleteIcon={<Icon icon="mdi:close" width={14} />}
              label={
                brancheQuelle === 'ki'
                  ? 'Branche automatisch aus dem Beruf ermittelt … (KI) — verwerfen'
                  : 'Branche automatisch aus dem Beruf ermittelt … (Katalog) — verwerfen'
              }
              sx={{ mt: -1.5, mb: 1.5, fontSize: 12.5 }}
            />
          ) : brancheMatchLaedt ? (
            <Typography fontSize={12.5} color="text.secondary" sx={{ mt: -1.5, mb: 1.5 }}>
              Branche wird ermittelt …
            </Typography>
          ) : null}
        </>
      ) : null}

      {voll ? (
        <>
          <Divider sx={{ my: 2 }} />
          <FeldKatalog
            titel="Legitimation"
            felder={legitimationFelder}
            daten={daten}
            onAenderung={aendere}
            spalten={spalten}
          />
        </>
      ) : (
        <FeldKatalog
          titel="Legitimation"
          felder={legitimationFelder.slice(0, 2)}
          daten={daten}
          onAenderung={aendere}
          spalten={spalten}
        />
      )}
    </Box>
  );
}

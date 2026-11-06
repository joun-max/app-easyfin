// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben (Klassik) · bankindividuelle Abfragen wie in Europace2
//
// Ersetzt die fünf Einzelsektionen AdditionalInfoING / AdditionalInformation /
// AdditionalInfoMHB / AdditionlInfoCar / AdditionInfoNoLiving in der Klassik-
// Fallakte (Martin 02.09.2026: Klassik = EP2-Ansicht, fehlende Felder im
// Antragsteller ergänzen). Zeilen, Bausteine und Wertelisten kommen aus
// zusatzangabenKlassikKatalog.js (Quelle: Europace Kundenangaben-API).
//
// Optik bewusst Klassik: dieselbe MUI-Akkordeon-Mechanik wie bisher („+" links,
// Logoleiste), Antragsteller 1 | Antragsteller 2 nebeneinander, darunter der
// Haushaltsblock — genau wie EP2 die Zeilen aufbaut.
//
// Datenfluss: Die bestehenden Formulare Ing.jsx (ING-Kunde) und
// AditionalInfoForm.jsx (Legitimationsdaten) bleiben Formik-Formulare mit
// Commit beim Speichern (submitForms). Alle NEUEN Felder schreiben kontrolliert
// direkt nach applicantData (wie AdditionlInfoCar es tat) und setzen formDirty
// — das Autosave der Fallakte übernimmt den Rest.
//
// haushaltIndex: JEDER Haushalt bekommt seine eigenen Zusatzangaben (bisher
// waren Ing.jsx/MhbSector.jsx/AditionalInfoForm.jsx fest auf households[0]
// verdrahtet — Audit mapping-klassik.md Punkt 9).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { styled } from '@mui/material/styles';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import {
  Box,
  FormControl,
  FormControlLabel,
  Grid,
  InputAdornment,
  Radio,
  RadioGroup,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import ErrorBoundary from '@/services/ErrorBoundary';
import Translations from '@/layouts/components/Translations';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { industriesMHBEnum } from '@/utils/LoanAppEnums';
import Ing from '@/views/components/forms/additionInfoHaushold/Ing';
import AditionalInfoForm from '@/views/components/forms/banks/AditionalInfoForm';
import IngLogo from '@/images/providers/img.svg';
import SparkasseLogo from '@/images/providers/sltery.svg';
import DkbLogo from '@/images/providers/dkb.svg';
import DslLogo from '@/images/providers/dslbank-logo.svg';
import BhwLogo from '@/images/providers/bhw.svg';
import AllianzLogo from '@/images/providers/allianz-logo.svg';
import {
  BAUSTEINE,
  MHB_BRANCHE_OPTIONEN,
  PEP_STATUS_OPTIONEN,
  SANTANDER_VERBINDLICHKEITEN,
  SANTANDER_VERMOEGEN,
  ZUSATZ_ZEILEN
} from './zusatzangabenKlassikKatalog';

/* ═══════════════════════════════════════════════════════════════════════════
   Logos — lokale SVGs, wo die Suite sie schon hat; sonst der Bankenkatalog
   (/api/bibi/banken/logo, ohne Sitzungsprüfung, wie in Pro/BankZeile.jsx).
   ═══════════════════════════════════════════════════════════════════════════ */
const LOKALE_LOGOS = {
  ING: IngLogo,
  Sparkasse: SparkasseLogo,
  DKB: DkbLogo,
  'DSL Bank': DslLogo,
  'BHW Bausparkasse': BhwLogo,
  Allianz: AllianzLogo
  // Münchener Hyp: das lokale munchi.svg rendert in 20 px nur als Strich —
  // bewusst der Bankenkatalog-Fallback (Browser-Check 02.09.2026).
};

function logoQuelle(name) {
  const lokal = LOKALE_LOGOS[name];
  if (lokal) return typeof lokal === 'string' ? lokal : lokal.src;

  return `/api/bibi/banken/logo?name=${encodeURIComponent(name)}`;
}

function BankLogo({ name }) {
  return (
    <Tooltip title={name}>
      <Box
        component="img"
        src={logoQuelle(name)}
        alt={name}
        loading="lazy"
        sx={{ width: 20, height: 20, objectFit: 'contain', display: 'block' }}
      />
    </Tooltip>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Pfad-Helfer — unveränderliche Updates auf applicantData
   ═══════════════════════════════════════════════════════════════════════════ */

/** Wert an einem Punkt-Pfad in einer Kopie des Objekts setzen. */
function mitPfad(objekt, pfad, wert) {
  const teile = Array.isArray(pfad) ? pfad : String(pfad).split('.');
  if (teile.length === 0) return wert;
  const [kopf, ...rest] = teile;
  const basis = objekt && typeof objekt === 'object' ? objekt : {};

  return { ...basis, [kopf]: rest.length ? mitPfad(basis[kopf], rest, wert) : wert };
}

function liesPfad(objekt, pfad) {
  return String(pfad)
    .split('.')
    .reduce((akt, teil) => (akt == null ? undefined : akt[teil]), objekt);
}

/** Provider-Block (@type-diskriminiert) in einer Liste finden. */
function providerBlock(liste, typ) {
  return Array.isArray(liste) ? liste.find((e) => e && e['@type'] === typ) : undefined;
}

/** Feld in einem Provider-Block setzen; Block wird bei Bedarf angelegt. */
function mitProviderFeld(liste, typ, pfad, wert) {
  const alt = Array.isArray(liste) ? liste : [];
  const index = alt.findIndex((e) => e && e['@type'] === typ);
  const block = mitPfad(index >= 0 ? alt[index] : { '@type': typ }, pfad, wert);

  return index >= 0 ? alt.map((e, i) => (i === index ? block : e)) : [...alt, block];
}

const zahlOderLeer = (roh, ganz = false) => {
  if (roh === '' || roh == null) return undefined;
  const n = ganz ? parseInt(roh, 10) : Number(roh);

  return Number.isFinite(n) ? n : undefined;
};

/* ═══════════════════════════════════════════════════════════════════════════
   Schreibzugriffe (ein Hook, damit alle Bausteine dieselbe Mechanik nutzen)
   ═══════════════════════════════════════════════════════════════════════════ */
function useZusatzSchreiber(hh) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

  const haushalt = applicantData?.households?.[hh];

  const aendereHaushalt = React.useCallback(
    (umformer) => {
      setApplicantData((prev) => ({
        ...prev,
        households: (prev?.households ?? []).map((h, i) => (i === hh ? umformer(h ?? {}) : h))
      }));
      setFormDirty(true);
    },
    [hh, setApplicantData, setFormDirty]
  );

  /** households[hh].additionInfo.<feld> */
  const setzeHaushaltFeld = (feld, wert) =>
    aendereHaushalt((h) => ({ ...h, additionInfo: { ...(h.additionInfo ?? {}), [feld]: wert } }));

  /** households[hh].additionInfo.additional_informationProProduct_provider[@type].<pfad> */
  const setzeHaushaltProvider = (typ, pfad, wert) =>
    aendereHaushalt((h) => ({
      ...h,
      additionInfo: {
        ...(h.additionInfo ?? {}),
        additional_informationProProduct_provider: mitProviderFeld(
          h.additionInfo?.additional_informationProProduct_provider,
          typ,
          pfad,
          wert
        )
      }
    }));

  /** households[hh].applicants[at].additionalInfo.<feld> */
  const setzeKundeFeld = (at, feld, wert) =>
    aendereHaushalt((h) => ({
      ...h,
      applicants: {
        ...(h.applicants ?? {}),
        [at]: {
          ...(h.applicants?.[at] ?? {}),
          additionalInfo: { ...(h.applicants?.[at]?.additionalInfo ?? {}), [feld]: wert }
        }
      }
    }));

  /** households[hh].applicants[at].additionalInfo.additional_informationProProduct_provider[@type].<pfad> */
  const setzeKundeProvider = (at, typ, pfad, wert) =>
    aendereHaushalt((h) => ({
      ...h,
      applicants: {
        ...(h.applicants ?? {}),
        [at]: {
          ...(h.applicants?.[at] ?? {}),
          additionalInfo: {
            ...(h.applicants?.[at]?.additionalInfo ?? {}),
            additional_informationProProduct_provider: mitProviderFeld(
              h.applicants?.[at]?.additionalInfo?.additional_informationProProduct_provider,
              typ,
              pfad,
              wert
            )
          }
        }
      }
    }));

  return { haushalt, setzeHaushaltFeld, setzeHaushaltProvider, setzeKundeFeld, setzeKundeProvider };
}

function atName(haushalt, at) {
  const person = haushalt?.applicants?.[at]?.personData?.person;
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(' ').trim();

  return name || (at === 'firstApplicant' ? 'Antragsteller 1' : 'Antragsteller 2');
}

/** AT2 zählt, sobald er angelegt ist (Referenz aus dem Backend oder ein Name). */
function hatAt2(haushalt) {
  const at2 = haushalt?.applicants?.secondApplicant;

  return Boolean(
    at2 &&
    (at2.referenceId || at2.personData?.person?.firstName || at2.personData?.person?.lastName)
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Kleine Feld-Bausteine (Klassik-Optik: Label als Typography label4, dann Feld)
   ═══════════════════════════════════════════════════════════════════════════ */
function Feld({ label, children, sm = 6 }) {
  return (
    <Grid item xs={12} sm={sm}>
      {label ? (
        <Typography as="p" variant="label4" mb={1}>
          {label}
        </Typography>
      ) : null}
      <FormControl fullWidth>{children}</FormControl>
    </Grid>
  );
}

function BetragFeld({ label, wert, onChange, sm = 6, ganz = false, breite = '100%' }) {
  return (
    <Feld label={label} sm={sm}>
      <CsTextFieldSM
        type="number"
        size="small"
        value={wert ?? ''}
        sx={{ width: breite }}
        onChange={(e) => onChange(zahlOderLeer(e.target.value, ganz))}
        InputProps={
          ganz ? undefined : { endAdornment: <InputAdornment position="end">€</InputAdornment> }
        }
      />
    </Feld>
  );
}

function TextFeld({ label, wert, onChange, sm = 6, mehrzeilig = false }) {
  return (
    <Feld label={label} sm={sm}>
      <CsTextFieldSM
        size="small"
        value={wert ?? ''}
        multiline={mehrzeilig}
        minRows={mehrzeilig ? 2 : undefined}
        onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)}
      />
    </Feld>
  );
}

function AuswahlFeld({ label, wert, optionen, onChange, sm = 6 }) {
  return (
    <Feld label={label} sm={sm}>
      <CsSelectSM
        size="small"
        native
        value={wert ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)}
      >
        <option value="">Wähle bitte ...</option>
        {optionen.map((o) => (
          <option key={o.wert} value={o.wert}>
            {o.label}
          </option>
        ))}
      </CsSelectSM>
    </Feld>
  );
}

function JaNeinFeld({ label, wert, onChange, sm = 6 }) {
  return (
    <Grid item xs={12} sm={sm}>
      <Typography as="p" variant="label4" mb={1}>
        {label}
      </Typography>
      <RadioGroup
        row
        value={wert === true ? 'ja' : wert === false ? 'nein' : ''}
        onChange={(e) => onChange(e.target.value === 'ja')}
      >
        <FormControlLabel
          value="ja"
          control={<Radio />}
          label={<Translations text="COMMON.YES" />}
        />
        <FormControlLabel
          value="nein"
          control={<Radio />}
          label={<Translations text="COMMON.NO" />}
        />
      </RadioGroup>
    </Grid>
  );
}

function AtKopf({ haushalt, at }) {
  return (
    <Typography as="p" variant="label3" mb={4}>
      Antragsteller: {atName(haushalt, at)}
    </Typography>
  );
}

function HaushaltKopf({ hh }) {
  return (
    <Grid item xs={12}>
      <Typography as="p" variant="label3" mb={1}>
        <Translations text="HOUSEHOLD.HOUSEHOLD" />
        {hh > 0 ? ` ${hh + 1}` : ''}
      </Typography>
    </Grid>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Bausteine je Antragsteller
   ═══════════════════════════════════════════════════════════════════════════ */

/** Kunde-Branche (ZusatzangabenKunde.branche, 15 Werte) → additionalInfo.industry */
function BrancheBaustein({ at, schreiber }) {
  const wert = schreiber.haushalt?.applicants?.[at]?.additionalInfo?.industry;
  const optionen = Object.keys(industriesMHBEnum).map((k) => ({
    wert: k,
    label: industriesMHBEnum[k]
  }));

  return (
    <>
      <AtKopf haushalt={schreiber.haushalt} at={at} />
      <Grid container columnSpacing={4} rowSpacing={2}>
        <AuswahlFeld
          label="Branche"
          wert={wert}
          optionen={optionen}
          sm={12}
          onChange={(v) => schreiber.setzeKundeFeld(at, 'industry', v)}
        />
      </Grid>
    </>
  );
}

/** ZUSATZANGABEN_KUNDE_DSL — Beschäftigung im öffentlichen Dienst, Brutto-Vorjahreseinkommen */
function DslKundeBaustein({ at, schreiber }) {
  const typ = 'ZUSATZANGABEN_KUNDE_DSL';
  const block = providerBlock(
    schreiber.haushalt?.applicants?.[at]?.additionalInfo?.additional_informationProProduct_provider,
    typ
  );

  return (
    <>
      <AtKopf haushalt={schreiber.haushalt} at={at} />
      <Grid container columnSpacing={4} rowSpacing={2}>
        <JaNeinFeld
          label="Beschäftigung im öffentlichen Dienst? (nur für Angestellte)"
          wert={block?.beschaeftigungImOeffentlichenDienst}
          sm={12}
          onChange={(v) =>
            schreiber.setzeKundeProvider(at, typ, 'beschaeftigungImOeffentlichenDienst', v)
          }
        />
        <BetragFeld
          label="Brutto-Vorjahreseinkommen"
          wert={block?.bruttoVorjahresEinkommen}
          sm={12}
          onChange={(v) => schreiber.setzeKundeProvider(at, typ, 'bruttoVorjahresEinkommen', v)}
        />
      </Grid>
    </>
  );
}

/** ZUSATZANGABEN_KUNDE_MHB — Branche (sechs MHB-Werte) */
function MhbKundeBaustein({ at, schreiber }) {
  const typ = 'ZUSATZANGABEN_KUNDE_MHB';
  const block = providerBlock(
    schreiber.haushalt?.applicants?.[at]?.additionalInfo?.additional_informationProProduct_provider,
    typ
  );

  return (
    <>
      <AtKopf haushalt={schreiber.haushalt} at={at} />
      <Grid container columnSpacing={4} rowSpacing={2}>
        <AuswahlFeld
          label="Branche (nur für Beschäftigte)"
          wert={block?.branche}
          optionen={MHB_BRANCHE_OPTIONEN}
          sm={12}
          onChange={(v) => schreiber.setzeKundeProvider(at, typ, 'branche', v)}
        />
      </Grid>
    </>
  );
}

/** ZUSATZANGABEN_KUNDE_IBSH — politisch exponierte Person */
function IbshKundeBaustein({ at, schreiber }) {
  const typ = 'ZUSATZANGABEN_KUNDE_IBSH';
  const block = providerBlock(
    schreiber.haushalt?.applicants?.[at]?.additionalInfo?.additional_informationProProduct_provider,
    typ
  );
  const pep = block?.politischExponiertePerson ?? {};
  const setze = (pfad, v) =>
    schreiber.setzeKundeProvider(at, typ, `politischExponiertePerson.${pfad}`, v);

  return (
    <>
      <AtKopf haushalt={schreiber.haushalt} at={at} />
      <Grid container columnSpacing={4} rowSpacing={2}>
        <AuswahlFeld
          label="Politisch exponierte Person (PEP)"
          wert={pep.status}
          optionen={PEP_STATUS_OPTIONEN}
          sm={12}
          onChange={(v) => setze('status', v)}
        />
        {pep.status === 'POLITISCH_EXPONIERTE_PERSON_SELBST' ? (
          <TextFeld
            label="Ausgeübtes Amt"
            wert={pep.ausgeuebtesAmt}
            sm={12}
            onChange={(v) => setze('ausgeuebtesAmt', v)}
          />
        ) : null}
        {pep.status === 'POLITISCH_EXPONIERTE_PERSON_NAHESTEHEND' ? (
          <>
            <TextFeld
              label="Nahestehende Person — Vorname"
              wert={pep.nahestehendePerson?.vorname}
              onChange={(v) => setze('nahestehendePerson.vorname', v)}
            />
            <TextFeld
              label="Nahestehende Person — Nachname"
              wert={pep.nahestehendePerson?.nachname}
              onChange={(v) => setze('nahestehendePerson.nachname', v)}
            />
          </>
        ) : null}
      </Grid>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Bausteine je Haushalt
   ═══════════════════════════════════════════════════════════════════════════ */

/** kfzAnzahl / lebenshaltungskostenMonatlich → additionInfo.noOfCars / costOfLivingMonthly */
function HaushaltFelderBaustein({ hh, schreiber, kfz, lhk }) {
  const info = schreiber.haushalt?.additionInfo ?? {};

  return (
    <Grid container columnSpacing={4} rowSpacing={2} mt={1}>
      <HaushaltKopf hh={hh} />
      {kfz ? (
        <BetragFeld
          label={<Translations text="HOUSEHOLD.ADDITIONAL_INFORMATION.CARS" />}
          wert={info.noOfCars}
          ganz
          sm={3}
          breite="100px"
          onChange={(v) => schreiber.setzeHaushaltFeld('noOfCars', v)}
        />
      ) : null}
      {lhk ? (
        <BetragFeld
          label={<Translations text="HOUSEHOLD.ADDITIONAL_INFORMATION.COSTOFLIVING" />}
          wert={info.costOfLivingMonthly}
          sm={3}
          breite="140px"
          onChange={(v) => schreiber.setzeHaushaltFeld('costOfLivingMonthly', v)}
        />
      ) : null}
    </Grid>
  );
}

/** ZUSATZANGABEN_HAUSHALT_ING — Erwachsene im Haushalt, Kinder nicht im Haushalt */
function IngHaushaltBaustein({ hh, schreiber }) {
  const typ = 'ZUSATZANGABEN_HAUSHALT_ING';
  const block = providerBlock(
    schreiber.haushalt?.additionInfo?.additional_informationProProduct_provider,
    typ
  );

  return (
    <Grid container columnSpacing={4} rowSpacing={2} mt={1}>
      <HaushaltKopf hh={hh} />
      <BetragFeld
        label="Anzahl der im Haushalt lebenden Erwachsenen"
        wert={block?.anzahlErwachseneImHaushalt}
        ganz
        sm={4}
        breite="100px"
        onChange={(v) => schreiber.setzeHaushaltProvider(typ, 'anzahlErwachseneImHaushalt', v)}
      />
      <BetragFeld
        label="Anzahl Kinder, die nicht im Haushalt leben"
        wert={block?.anzahlKinderNichtImHaushalt}
        ganz
        sm={4}
        breite="100px"
        onChange={(v) => schreiber.setzeHaushaltProvider(typ, 'anzahlKinderNichtImHaushalt', v)}
      />
    </Grid>
  );
}

/** ZUSATZANGABEN_HAUSHALT_SANTANDER — Bemerkungen, Verbindlichkeiten, Vermögen */
function SantanderHaushaltBaustein({ hh, schreiber }) {
  const typ = 'ZUSATZANGABEN_HAUSHALT_SANTANDER';
  const block = providerBlock(
    schreiber.haushalt?.additionInfo?.additional_informationProProduct_provider,
    typ
  );
  const setze = (pfad, v) => schreiber.setzeHaushaltProvider(typ, pfad, v);

  return (
    <Box mt={2}>
      <Typography as="p" variant="label3" mb={1}>
        Santander — Haushalt{hh > 0 ? ` ${hh + 1}` : ''}
      </Typography>
      <Grid container columnSpacing={4} rowSpacing={2}>
        <TextFeld
          label="Bemerkungen"
          wert={block?.bemerkungen}
          sm={12}
          mehrzeilig
          onChange={(v) => setze('bemerkungen', v)}
        />
        <Grid item xs={12}>
          <Typography as="p" variant="label4" mb={1}>
            Verbindlichkeiten (Höhe · Kontonummer · Anrechnung für Blankoanteil)
          </Typography>
        </Grid>
        {SANTANDER_VERBINDLICHKEITEN.map((p) => (
          <React.Fragment key={p.schluessel}>
            <Grid item xs={12} sm={3}>
              <Typography as="p" variant="label4" mt={1}>
                {p.label}
              </Typography>
            </Grid>
            <BetragFeld
              label=""
              sm={3}
              wert={liesPfad(block, `verbindlichkeiten.${p.schluessel}.hoehe`)}
              onChange={(v) => setze(`verbindlichkeiten.${p.schluessel}.hoehe`, v)}
            />
            <TextFeld
              label=""
              sm={3}
              wert={liesPfad(block, `verbindlichkeiten.${p.schluessel}.kontonummer`)}
              onChange={(v) => setze(`verbindlichkeiten.${p.schluessel}.kontonummer`, v)}
            />
            <BetragFeld
              label=""
              sm={3}
              wert={liesPfad(block, `verbindlichkeiten.${p.schluessel}.anrechnungFuerBlankoanteil`)}
              onChange={(v) =>
                setze(`verbindlichkeiten.${p.schluessel}.anrechnungFuerBlankoanteil`, v)
              }
            />
          </React.Fragment>
        ))}
        <Grid item xs={12}>
          <Typography as="p" variant="label4" mb={1} mt={2}>
            Vermögenswerte (Guthaben · Kontonummer)
          </Typography>
        </Grid>
        {SANTANDER_VERMOEGEN.map((p) => (
          <React.Fragment key={p.schluessel}>
            <Grid item xs={12} sm={4}>
              <Typography as="p" variant="label4" mt={1}>
                {p.label}
              </Typography>
            </Grid>
            <BetragFeld
              label=""
              sm={4}
              wert={liesPfad(block, `vermoegen.${p.schluessel}.guthaben`)}
              onChange={(v) => setze(`vermoegen.${p.schluessel}.guthaben`, v)}
            />
            <TextFeld
              label=""
              sm={4}
              wert={liesPfad(block, `vermoegen.${p.schluessel}.kontonummer`)}
              onChange={(v) => setze(`vermoegen.${p.schluessel}.kontonummer`, v)}
            />
          </React.Fragment>
        ))}
      </Grid>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Zeile rendern: Bausteine je AT nebeneinander, Haushaltsbausteine darunter
   ═══════════════════════════════════════════════════════════════════════════ */
function KundeBaustein({ name, hh, at, schreiber, submitForms, setSubmitForms }) {
  switch (name) {
    case 'ING_KUNDE':
      return (
        <Ing
          submitForms={submitForms}
          setSubmitForms={setSubmitForms}
          name={at}
          haushaltIndex={hh}
          occupation={schreiber.haushalt?.applicants?.[at]?.financialData?.occupation?.['@type']}
        />
      );
    case 'AUSWEIS':
      return (
        <AditionalInfoForm
          submitForms={submitForms}
          setSubmitForms={setSubmitForms}
          name={at}
          haushaltIndex={hh}
        />
      );
    case 'BRANCHE':
      return <BrancheBaustein at={at} schreiber={schreiber} />;
    case 'DSL_KUNDE':
      return <DslKundeBaustein at={at} schreiber={schreiber} />;
    case 'MHB_KUNDE':
      return <MhbKundeBaustein at={at} schreiber={schreiber} />;
    case 'IBSH_KUNDE':
      return <IbshKundeBaustein at={at} schreiber={schreiber} />;
    default:
      return null;
  }
}

function HaushaltBaustein({ name, hh, schreiber, kfz, lhk }) {
  switch (name) {
    case 'KFZ':
    case 'LHK':
      return <HaushaltFelderBaustein hh={hh} schreiber={schreiber} kfz={kfz} lhk={lhk} />;
    case 'ING_HAUSHALT':
      return <IngHaushaltBaustein hh={hh} schreiber={schreiber} />;
    case 'SANTANDER_HAUSHALT':
      return <SantanderHaushaltBaustein hh={hh} schreiber={schreiber} />;
    default:
      return null;
  }
}

function ZusatzZeile({ zeile, hh, schreiber, submitForms, setSubmitForms }) {
  const [offen, setOffen] = React.useState(false);
  const kundeBausteine = zeile.bausteine.filter((b) => BAUSTEINE[b]?.ebene === 'kunde');
  const haushaltBausteine = zeile.bausteine.filter((b) => BAUSTEINE[b]?.ebene === 'haushalt');
  const kfz = haushaltBausteine.includes('KFZ');
  const lhk = haushaltBausteine.includes('LHK');
  // KFZ und LHK teilen sich EINEN Haushaltsblock (wie in EP2 eine Zeile).
  const haushaltEinzeln = haushaltBausteine.filter((b) => b !== 'KFZ' && b !== 'LHK');
  const at2 = hatAt2(schreiber.haushalt);

  return (
    <Accordion expanded={offen} onChange={(_e, o) => setOffen(o)}>
      <AccordionSummary aria-controls={`${zeile.id}-content`} id={`${zeile.id}-header`}>
        <Tooltip title={zeile.titel}>
          <Box
            sx={{
              marginLeft: '8px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            {zeile.banken.map((bank) => (
              <BankLogo key={`${zeile.id}-${bank}`} name={bank} />
            ))}
          </Box>
        </Tooltip>
      </AccordionSummary>
      <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
        {kundeBausteine.map((name) => (
          <Grid container spacing={4} key={name} mb={2}>
            <Grid item xs={12} sm={6}>
              <ErrorBoundary>
                <KundeBaustein
                  name={name}
                  hh={hh}
                  at="firstApplicant"
                  schreiber={schreiber}
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                />
              </ErrorBoundary>
            </Grid>
            <Grid item xs={12} sm={6}>
              {at2 ? (
                <ErrorBoundary>
                  <KundeBaustein
                    name={name}
                    hh={hh}
                    at="secondApplicant"
                    schreiber={schreiber}
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                  />
                </ErrorBoundary>
              ) : null}
            </Grid>
          </Grid>
        ))}
        {kfz || lhk ? (
          <ErrorBoundary>
            <HaushaltBaustein name="KFZ" hh={hh} schreiber={schreiber} kfz={kfz} lhk={lhk} />
          </ErrorBoundary>
        ) : null}
        {haushaltEinzeln.map((name) => (
          <ErrorBoundary key={name}>
            <HaushaltBaustein name={name} hh={hh} schreiber={schreiber} />
          </ErrorBoundary>
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

/**
 * Zusatzangaben eines Haushalts — alle EP2-Zeilen untereinander.
 *
 * Props: { submitForms, setSubmitForms, haushaltIndex = 0 }
 */
export default function ZusatzangabenKlassik({ submitForms, setSubmitForms, haushaltIndex = 0 }) {
  const hh = Number(haushaltIndex) || 0;
  const schreiber = useZusatzSchreiber(hh);

  return (
    <Box bgcolor={'var(--ef-karte)'} mb={3}>
      {ZUSATZ_ZEILEN.map((zeile) => (
        <ZusatzZeile
          key={zeile.id}
          zeile={zeile}
          hh={hh}
          schreiber={schreiber}
          submitForms={submitForms}
          setSubmitForms={setSubmitForms}
        />
      ))}
    </Box>
  );
}

/* Akkordeon-Optik unverändert aus den bisherigen Sektionen übernommen. */
const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  '&:not(:last-child)': {
    borderBottom: 0
  },
  '&::before': {
    display: 'none'
  }
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<Icon icon="ph:plus-bold" width="1.2em" height="1.2em" />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, .05)' : 'rgba(0, 0, 0, .03)',
  flexDirection: 'row-reverse',
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)'
  },
  '& .MuiAccordionSummary-content': {
    marginLeft: theme.spacing(1)
  }
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: '1px solid rgba(0, 0, 0, .125)'
}));

// ─────────────────────────────────────────────────────────────────────────────
// Gütertrennung — Beratung & Notar-Vorbereitung (vollständige Strecke, nativ)
//
// Nativer Nachbau des Gütertrennungs-Moduls aus
// C:/dev/easyhypo-cowork/public/easybaufi-workflow.html (Z. 27060–27687).
// Aus dem 7-Tab-Modal des Originals ist hier ein 8-Schritt-Stepper im
// Prüfungen-Reiter geworden — Vorbild ist das große Unter-Modul
// module/pruefungen/foerderung/ (Wizard + reiner Rechenkern + Textdatei).
//
//   1 Überblick · 2 Vergleich · 3 Eignungs-Check · 4 Baufinanzierung
//   5 Steuer & Veranlagung · 6 Ablauf & Kosten · 7 Notar-Anfrage
//   8 Häufige Fragen      ← im Original TOTE DATEN (GT_KB.faq wurde nirgends
//                            gerendert); das war Martins „noch nicht vollständig".
//
// Rechenkern:       guetertrennungRechnen.js  (GNotKG Tabelle B verbatim)
// Rechtstexte:      guetertrennungTexte.js    — jur. Freigabe OFFEN
// Druck/PDF:        guetertrennungDruck.js    (window.open, iframe-Fallback)
// KI-Notarsuche:    POST /api/pro/pruefungen/notar-guetertrennung
//
// ⚠ KEIN VERSAND: Das Modul verschickt nichts. Die Voranfrage wird erzeugt und
// als Text/PDF/mailto bereitgestellt; abgeschickt wird sie vom Berater selbst.
// ⚠ KEINE Anbindung an den parallel entstehenden Dokumentgenerator — der
// Druckweg ist eigenständig; ein späterer Anschluss ist möglich.
//
// DATENSTAND (EIN Stand, keine Doppelerfassung):
//   • Radio „Gütertrennung vereinbart" schreibt — wie im AT-Tab —
//     <at>.personData.maritalStatus.separateGoodAgreed (Boolean)
//   • zusätzlich wird daraus <at>.personData.maritalPropertyRegime (String-Enum)
//     mitgeschrieben, weil votumPruefung.js:202 und sparkassenFormular.js:221
//     NUR diesen Pfad lesen (Votum-Badge „Gütertrennung", Feld GUETERSTAND<nr>).
//     Führend bleibt separateGoodAgreed; maritalPropertyRegime ist die Ableitung.
//   • Beratungsergebnis liegt additiv unter proAnalyse.guetertrennung
//
// Props: { daten, aendere, at2Vorhanden }
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  Snackbar,
  Stack,
  Step,
  StepButton,
  Stepper,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../../feldWerkzeuge';
import { FARBEN } from '../rechtstexte';
import {
  GT_BADGE,
  GT_BETEILIGTE_PLATZHALTER,
  GT_EIGNUNG_FUSSNOTE,
  GT_EIGNUNG_MYTHOS_WARNUNG,
  GT_FAMILIENSTAND_PLATZHALTER,
  GT_FARBEN,
  GT_KB,
  GT_KERNSATZ_BAUFI,
  GT_KOSTEN_BODEN_HINWEIS,
  GT_KOSTEN_FUSSZEILE,
  GT_LEITKASTEN_UEBERBLICK,
  GT_MAIL_BETREFF,
  GT_NOTARSUCHE_FEHLER,
  GT_NOTAR_GEBUEHRENFREI_KASTEN,
  GT_SCHRITTE,
  GT_TITEL,
  GT_UEBERNAHME_HINWEIS,
  GT_WUNSCH_OPTIONEN,
  anschreibenText
} from './guetertrennungTexte';
import {
  atName,
  beispielTabelle,
  beteiligtenZeile,
  eignungsTendenz,
  eur,
  eur0,
  kostenSchaetzung,
  num,
  vermoegenAusSelbstauskunft
} from './guetertrennungRechnen';
import { drucke, ergebnisHtml, notarAnfrageHtml } from './guetertrennungDruck';

const AT1 = 'households.0.applicants.firstApplicant';
const AT2 = 'households.0.applicants.secondApplicant';
const GT = 'proAnalyse.guetertrennung';
const P = 'proAnalyse';

/** Güterstands-Enum wie in sparkassenFormular.js (GUETERSTAND-Mapping). */
const GUETERSTAND_OPTIONEN = [
  { wert: 'ZUGEWINNGEMEINSCHAFT', label: 'Zugewinngemeinschaft (gesetzlicher Normalfall)' },
  { wert: 'GUETERTRENNUNG', label: 'Gütertrennung (§ 1414 BGB)' },
  { wert: 'GUETERGEMEINSCHAFT', label: 'Gütergemeinschaft (§§ 1415 ff. BGB)' },
  { wert: 'AUSLAENDISCHER_GUETERSTAND', label: 'Ausländischer Güterstand' }
];

const liste = (daten, pfad) => {
  const v = liesPfad(daten, pfad);
  return Array.isArray(v) ? v : [];
};

/** Antragstellerdaten für Anschreiben/PDF — dieselben EP2-Pfade wie der AT-Tab. */
function leseAt(daten, basis) {
  const tel = [
    liesPfad(daten, `${basis}.contactInfo.telephone.phonePrefix`),
    liesPfad(daten, `${basis}.contactInfo.telephone.phoneNumber`)
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
  return {
    vorname: liesPfad(daten, `${basis}.personData.person.firstName`) ?? '',
    nachname: liesPfad(daten, `${basis}.personData.person.lastName`) ?? '',
    geburtsdatum: String(liesPfad(daten, `${basis}.personData.dob`) ?? '').slice(0, 10),
    strasse: liesPfad(daten, `${basis}.livingSituation.address.street`) ?? '',
    hausnummer: liesPfad(daten, `${basis}.livingSituation.address.houseNo`) ?? '',
    plz: liesPfad(daten, `${basis}.livingSituation.address.plz`) ?? '',
    ort: liesPfad(daten, `${basis}.livingSituation.address.ort`) ?? '',
    telefon: tel,
    email: liesPfad(daten, `${basis}.contactInfo.email`) ?? ''
  };
}

const KASTEN = (bg, brd) => ({
  background: bg,
  border: `1px solid ${brd}`,
  borderRadius: 1,
  p: 1.75,
  mb: 2
});

function Abschnitt({ titel, unter, children }) {
  return (
    <Box>
      <Typography fontSize={16} fontWeight={800} color={FARBEN.g700}>
        {titel}
      </Typography>
      {unter && (
        <Typography fontSize={14} color={FARBEN.g500} mb={1.75}>
          {unter}
        </Typography>
      )}
      {children}
    </Box>
  );
}

/** Begriffskarte mit Fundstellen-Chip (Original: lila Pill hinter dem Begriff). */
function BegriffsKarte({
  begriff,
  rg,
  text,
  chipFarbe = GT_FARBEN.lilaAktion,
  chipBg = '#EDE9FE'
}) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, mb: 1 }}>
      <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center">
        <Typography fontSize={14} fontWeight={700} color={FARBEN.g700}>
          {begriff}
        </Typography>
        <Chip
          size="small"
          label={rg}
          sx={{ fontSize: 12, fontWeight: 600, color: chipFarbe, bgcolor: chipBg }}
        />
      </Stack>
      <Typography fontSize={13.5} color={FARBEN.g600} mt={0.5} lineHeight={1.55}>
        {text}
      </Typography>
    </Paper>
  );
}

/** Wirkungs-/Hinweis-Karte (Baufi + Steuer-Baufi). */
function WirkungsKarte({ thema, wirkung, hinweis, hinweisFarbe, hinweisBg }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, mb: 1 }}>
      <Typography fontSize={14} fontWeight={700} color={FARBEN.g700} mb={0.5}>
        🏦 {thema}
      </Typography>
      <Typography fontSize={13.5} color={FARBEN.g600} lineHeight={1.55}>
        {wirkung}
      </Typography>
      <Box
        sx={{ bgcolor: hinweisBg, borderRadius: 1, px: 1.25, py: 0.9, mt: 0.9 }}
        fontSize={12.5}
        color={hinweisFarbe}
        lineHeight={1.5}
      >
        💡 {hinweis}
      </Box>
    </Paper>
  );
}

function Tabelle({ kopf, zeilen, akzentSpalte }) {
  return (
    <Box sx={{ overflowX: 'auto', border: `1px solid ${FARBEN.border}`, borderRadius: 1 }}>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
        <Box component="thead">
          <Box component="tr" sx={{ bgcolor: FARBEN.g50 }}>
            {kopf.map((k, i) => (
              <Box
                component="th"
                key={k}
                sx={{
                  p: '9px 10px',
                  textAlign: 'left',
                  fontSize: 12.5,

                  letterSpacing: '.04em',
                  color: i === akzentSpalte ? GT_FARBEN.lilaAktion : FARBEN.g500,
                  bgcolor: i === akzentSpalte ? 'rgba(124,58,237,.07)' : 'transparent',
                  whiteSpace: 'nowrap'
                }}
              >
                {k}
              </Box>
            ))}
          </Box>
        </Box>
        <Box component="tbody">
          {zeilen.map((z, zi) => (
            // eslint-disable-next-line react/no-array-index-key
            <Box component="tr" key={zi} sx={{ bgcolor: zi % 2 ? '#FAFAFD' : 'var(--ef-karte)' }}>
              {z.map((zelle, si) => (
                <Box
                  component="td"
                  // eslint-disable-next-line react/no-array-index-key
                  key={si}
                  sx={{
                    p: '8px 10px',
                    verticalAlign: 'top',
                    borderBottom: `1px solid ${FARBEN.g100}`,
                    fontWeight: si === 0 ? 600 : 400,
                    color: si === 0 ? FARBEN.g700 : FARBEN.g600,
                    bgcolor: si === akzentSpalte ? 'rgba(124,58,237,.05)' : 'transparent'
                  }}
                >
                  {zelle}
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default function GuetertrennungsBeratung({ daten, aendere, at2Vorhanden = false }) {
  const [schritt, setSchritt] = React.useState(0);
  const [toast, setToast] = React.useState('');
  const [notarLaedt, setNotarLaedt] = React.useState(false);
  const [notarFehler, setNotarFehler] = React.useState(null);
  const [notarTreffer, setNotarTreffer] = React.useState(null);
  const [uebernahme, setUebernahme] = React.useState('');

  // ── gespeicherter Stand ────────────────────────────────────────────────────
  const wunsch = liesPfad(daten, `${GT}.wunsch`) ?? 'guetertrennung';
  const antworten = liesPfad(daten, `${GT}.antworten`) ?? {};
  const v1 = liesPfad(daten, `${GT}.vermoegen.v1`) ?? '';
  const s1 = liesPfad(daten, `${GT}.vermoegen.s1`) ?? '';
  const v2 = liesPfad(daten, `${GT}.vermoegen.v2`) ?? '';
  const s2 = liesPfad(daten, `${GT}.vermoegen.s2`) ?? '';
  const notarAn = liesPfad(daten, `${GT}.notarAn`) ?? '';
  const notarOrt = liesPfad(daten, `${GT}.notarOrt`) ?? '';
  const anschreibenGespeichert = liesPfad(daten, `${GT}.anschreiben`) ?? '';

  const at1 = React.useMemo(() => leseAt(daten, AT1), [daten]);
  const at2 = React.useMemo(() => leseAt(daten, AT2), [daten]);
  const familienstand = liesPfad(daten, `${AT1}.personData.maritalStatus.@type`) ?? '';

  // ── Rechnen ───────────────────────────────────────────────────────────────
  const zahlen = {
    v1: num(v1),
    s1: num(s1),
    v2: num(v2),
    s2: num(s2)
  };
  const kosten = React.useMemo(
    () => kostenSchaetzung(zahlen.v1, zahlen.s1, zahlen.v2, zahlen.s2),
    [zahlen.v1, zahlen.s1, zahlen.v2, zahlen.s2]
  );
  const tendenz = React.useMemo(() => eignungsTendenz(GT_KB.eignung, antworten), [antworten]);
  const beispiele = React.useMemo(() => beispielTabelle(), []);

  const paar = [atName(at1), atName(at2)].filter(Boolean).join(' & ') || '—';

  // ── Anschreiben (gtBuildAnschreiben) ──────────────────────────────────────
  const anschreibenErzeugt = React.useMemo(() => {
    const z1 = beteiligtenZeile(at1, 1);
    const z2 = beteiligtenZeile(at2, 2);
    const beteiligte = [z1, z2].filter(Boolean).join('\n') || GT_BETEILIGTE_PLATZHALTER;
    let vermoegensBlock = '';
    if (zahlen.v1 || zahlen.v2 || zahlen.s1 || zahlen.s2) {
      vermoegensBlock =
        '\nGrobe Vermögensübersicht (für den Geschäftswert):\n' +
        `- Partner 1: Vermögen ca. ${eur0(zahlen.v1)}, Verbindlichkeiten ca. ${eur0(zahlen.s1)}\n` +
        `- Partner 2: Vermögen ca. ${eur0(zahlen.v2)}, Verbindlichkeiten ca. ${eur0(zahlen.s2)}\n`;
    }
    return anschreibenText({
      beteiligte,
      familienstand: familienstand || GT_FAMILIENSTAND_PLATZHALTER,
      wunsch,
      vermoegensBlock,
      namen: [atName(at1), atName(at2)].filter(Boolean).join(' · ')
    });
  }, [at1, at2, familienstand, wunsch, zahlen.v1, zahlen.s1, zahlen.v2, zahlen.s2]);

  const anschreiben = anschreibenGespeichert || anschreibenErzeugt;

  // ── Schreiben ─────────────────────────────────────────────────────────────
  const setzeGt = (feld, wert) => aendere(`${GT}.${feld}`, wert);

  const antworten1 = (index, wert) => {
    setzeGt('antworten', { ...antworten, [index]: wert });
  };

  const setzeWunsch = (wert) => {
    setzeGt('wunsch', wert);
    // Anschreiben neu bauen lassen: gespeicherten Text verwerfen.
    setzeGt('anschreiben', undefined);
  };

  /**
   * Güterstand je Antragsteller: schreibt das Kreuz (separateGoodAgreed) UND
   * die daraus abgeleitete Enum-Fassung (maritalPropertyRegime), damit
   * Votum-Badge und Sparkassen-Vordruck denselben Stand sehen.
   */
  const setzeGueterstand = (basis, vereinbart) => {
    aendere(`${basis}.personData.maritalStatus.separateGoodAgreed`, vereinbart);
    aendere(
      `${basis}.personData.maritalPropertyRegime`,
      vereinbart ? 'GUETERTRENNUNG' : 'ZUGEWINNGEMEINSCHAFT'
    );
  };

  const setzeRegime = (basis, enumWert) => {
    aendere(`${basis}.personData.maritalPropertyRegime`, enumWert || undefined);
    aendere(
      `${basis}.personData.maritalStatus.separateGoodAgreed`,
      enumWert === 'GUETERTRENNUNG' ? true : enumWert ? false : undefined
    );
  };

  /** Autofill „↧ Vermögen aus Selbstauskunft übernehmen" (gtUebernehmeVermoegen). */
  const uebernehmeVermoegen = () => {
    const quelle = {
      bankKonten: liste(daten, `${P}.bankKonten`),
      bausparVertraege: liste(daten, `${P}.bausparVertraege`),
      lvVertraege: liste(daten, `${P}.lvVertraege`),
      depotVermoegen: liste(daten, `${P}.depotVermoegen`),
      sachwertVermoegen: liste(daten, `${P}.sachwertVermoegen`),
      fahrzeuge: liste(daten, `${P}.fahrzeuge`),
      beteiligungen: liste(daten, `${P}.beteiligungen`),
      immobilien: [
        ...liste(
          daten,
          'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'
        ),
        ...liste(daten, `${P}.objektZusatz`)
      ],
      immoDarlehen: liste(daten, `${P}.immoDarlehen`),
      verbindlichkeiten: liste(daten, `${P}.verbindlichkeiten`)
    };
    const { vermoegen, schulden } = vermoegenAusSelbstauskunft(quelle);
    setzeGt('vermoegen.v1', vermoegen ? String(Math.round(vermoegen)) : '');
    setzeGt('vermoegen.s1', schulden ? String(Math.round(schulden)) : '');
    setUebernahme(GT_UEBERNAHME_HINWEIS(eur0(vermoegen), eur0(schulden)));
    setToast('Vermögen aus Selbstauskunft übernommen');
  };

  /** KI-Notarsuche (gtNotarSuche) — eng geschnittene Suite-Route, kein AI-Proxy. */
  const notarSuche = async () => {
    if (!String(notarOrt).trim()) {
      setNotarFehler('Bitte PLZ oder Ort eingeben');
      return;
    }
    setNotarLaedt(true);
    setNotarFehler(null);
    setNotarTreffer(null);
    try {
      const antwort = await fetch('/api/pro/pruefungen/notar-guetertrennung', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ort: notarOrt })
      });
      const d = await antwort.json().catch(() => null);
      const treffer = d?.data?.notare;
      if (!antwort.ok || !Array.isArray(treffer) || !treffer.length) {
        throw new Error(d?.error || 'leer');
      }
      setNotarTreffer(treffer);
    } catch {
      setNotarFehler(GT_NOTARSUCHE_FEHLER);
    } finally {
      setNotarLaedt(false);
    }
  };

  const notarUebernehmen = (n) => {
    setzeGt('notarAn', n?.email ?? '');
    setzeGt('notar', {
      kanzlei: n?.kanzlei ?? '',
      adresse: n?.adresse ?? '',
      email: n?.email ?? '',
      telefon: n?.telefon ?? '',
      hinweis: n?.hinweis ?? ''
    });
    setNotarTreffer(null);
    setToast('Notar übernommen');
  };

  const kopiereAnschreiben = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(anschreiben).then(
      () => setToast('Voranfrage kopiert'),
      () => setToast('Kopieren nicht möglich')
    );
  };

  const mailto = () => {
    const href =
      `mailto:${encodeURIComponent(notarAn)}` +
      `?subject=${encodeURIComponent(GT_MAIL_BETREFF)}` +
      `&body=${encodeURIComponent(anschreiben)}`;
    if (typeof window !== 'undefined') window.location.href = href;
  };

  const druckeNotar = () => {
    // Fenster MUSS im Klick-Kontext geöffnet werden (Popup-Blocker).
    const fenster =
      typeof window !== 'undefined' ? window.open('', '_blank', 'width=820,height=1000') : null;
    drucke(notarAnfrageHtml({ anschreiben }), fenster);
  };

  const exportPdf = () => {
    const fenster =
      typeof window !== 'undefined' ? window.open('', '_blank', 'width=900,height=1200') : null;
    let heute = '';
    try {
      heute = new Date().toLocaleDateString('de-DE');
    } catch {
      heute = '';
    }
    drucke(
      ergebnisHtml({
        paar,
        wunsch,
        tendenz: tendenz.leer ? 'Nicht ausgefüllt' : tendenz.tendenz,
        vermoegen: zahlen,
        anschreiben,
        heute
      }),
      fenster
    );
    // Ergebnis in der Akte festhalten (additiv, kein Versand).
    setzeGt('ergebnis', {
      paar,
      wunsch,
      tendenz: tendenz.leer ? null : tendenz.tendenz,
      geschaeftswert: kosten.geschaeftswert,
      gebuehrNetto: kosten.gebuehr20,
      bruttoCa: kosten.brutto,
      erstelltAm: new Date().toISOString()
    });
    setToast('PDF-Export geöffnet — im Druckdialog „Als PDF speichern" wählen');
  };

  // ── Schritte ──────────────────────────────────────────────────────────────
  const schrittUeberblick = (
    <Abschnitt
      titel="Worum geht es?"
      unter="Die wichtigsten Güterstände im Überblick — verständlich erklärt."
    >
      <Box
        sx={{
          ...KASTEN(GT_FARBEN.lilaBg, GT_FARBEN.lilaBrd),
          borderLeft: `4px solid ${GT_FARBEN.lila}`
        }}
      >
        <Typography fontSize={14} color={GT_FARBEN.lilaText} lineHeight={1.6}>
          {GT_LEITKASTEN_UEBERBLICK}
        </Typography>
      </Box>

      {/* Güterstand-Erfassung — derselbe Datenstand wie im Antragsteller-Tab */}
      <Paper variant="outlined" sx={{ p: 1.75, mb: 2 }}>
        <Typography fontSize={14} fontWeight={700} mb={1}>
          Güterstand der Beteiligten (wird in die Akte geschrieben)
        </Typography>
        <Grid container spacing={2}>
          {[
            { basis: AT1, label: 'Antragsteller 1' },
            ...(at2Vorhanden ? [{ basis: AT2, label: 'Antragsteller 2' }] : [])
          ].map(({ basis, label }) => {
            const gueter = liesPfad(daten, `${basis}.personData.maritalStatus.separateGoodAgreed`);
            const regime = liesPfad(daten, `${basis}.personData.maritalPropertyRegime`) ?? '';
            return (
              <Grid item xs={12} md={at2Vorhanden ? 6 : 12} key={basis}>
                <Typography fontSize={13.5} fontWeight={600} color={FARBEN.g600}>
                  {label}
                </Typography>
                <Stack direction="row" alignItems="center" gap={1.5} sx={{ minHeight: 40 }}>
                  <Typography fontSize={14} color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                    Gütertrennung vereinbart
                  </Typography>
                  <RadioGroup
                    row
                    value={gueter === true ? 'ja' : 'nein'}
                    onChange={(e) => setzeGueterstand(basis, e.target.value === 'ja')}
                  >
                    <FormControlLabel value="ja" control={<Radio size="small" />} label="ja" />
                    <FormControlLabel value="nein" control={<Radio size="small" />} label="nein" />
                  </RadioGroup>
                </Stack>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Güterstand (Bankvordruck)"
                  value={regime}
                  onChange={(e) => setzeRegime(basis, e.target.value)}
                >
                  <MenuItem value="">
                    <em>—</em>
                  </MenuItem>
                  {GUETERSTAND_OPTIONEN.map((o) => (
                    <MenuItem key={o.wert} value={o.wert}>
                      {o.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            );
          })}
        </Grid>
        <Typography fontSize={12.5} color={FARBEN.g500} mt={1}>
          Das Kreuz entspricht dem Feld im Antragsteller-Tab
          (personData.maritalStatus.separateGoodAgreed); der Güterstand wird daraus für Kreditvotum
          und Sparkassen-Selbstauskunft (personData.maritalPropertyRegime) mitgeschrieben.
        </Typography>
      </Paper>

      {GT_KB.definitionen.map((d) => (
        <BegriffsKarte key={d.begriff} {...d} />
      ))}

      <Box sx={{ ...KASTEN(GT_FARBEN.gelbBg, GT_FARBEN.gelbBrd), mt: 1.75, mb: 0 }}>
        <Typography fontSize={14} fontWeight={800} color={GT_FARBEN.gelbTitel} mb={0.75}>
          ⚠️ Häufige Irrtümer
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
          {GT_KB.mythen.map((m) => (
            <Box component="li" key={m} sx={{ mb: 0.75 }}>
              <Typography fontSize={13.5} color={GT_FARBEN.gelbText} lineHeight={1.55}>
                {m}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Abschnitt>
  );

  const schrittVergleich = (
    <Abschnitt
      titel="Güterstände im Vergleich"
      unter="Zugewinngemeinschaft vs. Gütertrennung vs. modifizierte Zugewinngemeinschaft."
    >
      <Tabelle
        kopf={['Merkmal', 'Zugewinngemeinschaft', 'Gütertrennung', 'Modifizierte ZG']}
        akzentSpalte={2}
        zeilen={GT_KB.vergleich.map((r) => [r.m, r.z, r.g, r.mo])}
      />
    </Abschnitt>
  );

  const schrittEignung = (
    <Abschnitt
      titel="Eignungs-Check"
      unter="Ein paar Ja/Nein-Fragen für eine erste, unverbindliche Tendenz — keine Empfehlung im Rechtssinn."
    >
      {GT_KB.eignung.map((q, i) => (
        <Paper variant="outlined" sx={{ p: 1.5, mb: 1 }} key={q.f}>
          <Stack direction="row" justifyContent="space-between" gap={1.5} alignItems="flex-start">
            <Typography fontSize={14} fontWeight={600} color={FARBEN.g700} lineHeight={1.45}>
              {q.f}
            </Typography>
            <Stack direction="row" gap={0.5} flexShrink={0}>
              <Button
                size="small"
                variant={antworten[i] === 1 ? 'contained' : 'outlined'}
                sx={{
                  textTransform: 'none',
                  minWidth: 56,
                  ...(antworten[i] === 1
                    ? { bgcolor: GT_FARBEN.lilaAktion, '&:hover': { bgcolor: GT_FARBEN.lilaTief } }
                    : {})
                }}
                onClick={() => antworten1(i, 1)}
              >
                Ja
              </Button>
              <Button
                size="small"
                variant={antworten[i] === 0 ? 'contained' : 'outlined'}
                sx={{
                  textTransform: 'none',
                  minWidth: 56,
                  ...(antworten[i] === 0
                    ? { bgcolor: GT_FARBEN.lilaAktion, '&:hover': { bgcolor: GT_FARBEN.lilaTief } }
                    : {})
                }}
                onClick={() => antworten1(i, 0)}
              >
                Nein
              </Button>
            </Stack>
          </Stack>
          {antworten[i] === 1 && (
            <Box
              sx={{ bgcolor: GT_FARBEN.lilaBg, borderRadius: 1, px: 1.25, py: 0.9, mt: 1 }}
              fontSize={12.5}
              color={GT_FARBEN.lilaText}
              lineHeight={1.5}
            >
              {q.i}
            </Box>
          )}
        </Paper>
      ))}

      {!tendenz.leer && (
        <Box
          sx={{
            border: `1.5px solid ${tendenz.farbe}`,
            borderRadius: 1,
            p: 1.75,
            bgcolor: 'var(--ef-karte)',
            mt: 1
          }}
        >
          <Typography
            fontSize={12.5}
            fontWeight={700}
            color={FARBEN.g400}
            sx={{ letterSpacing: '.05em' }}
          >
            Erste Tendenz (unverbindlich)
          </Typography>
          <Typography fontSize={15} fontWeight={800} color={tendenz.farbe} mt={0.4} mb={0.75}>
            {tendenz.tendenz}
          </Typography>
          <Typography fontSize={14} color={FARBEN.g700} lineHeight={1.55}>
            {tendenz.text}
          </Typography>
          {tendenz.mythos && (
            <Box sx={{ ...KASTEN(GT_FARBEN.gelbBg, GT_FARBEN.gelbBrd), mt: 1, mb: 0 }}>
              <Typography fontSize={12.5} color={GT_FARBEN.gelbText} lineHeight={1.5}>
                <strong>Bitte beachten:</strong> {GT_EIGNUNG_MYTHOS_WARNUNG}
              </Typography>
            </Box>
          )}
          <Typography fontSize={12.5} color={FARBEN.g400} mt={1}>
            {GT_EIGNUNG_FUSSNOTE}
          </Typography>
        </Box>
      )}
    </Abschnitt>
  );

  const schrittBaufi = (
    <Abschnitt
      titel="Auswirkungen auf die Baufinanzierung"
      unter="Warum die Bank nach dem Güterstand fragt — und was er für Haftung, Eigentum und Sicherheiten bedeutet."
    >
      <Box sx={KASTEN(GT_FARBEN.blauBg, GT_FARBEN.blauBrd)}>
        <Typography fontSize={14} color={GT_FARBEN.blauText} lineHeight={1.6}>
          {GT_KERNSATZ_BAUFI}
        </Typography>
      </Box>
      {GT_KB.baufi.map((x) => (
        <WirkungsKarte
          key={x.th}
          thema={x.th}
          wirkung={x.w}
          hinweis={x.h}
          hinweisFarbe={GT_FARBEN.blauHinweis}
          hinweisBg={GT_FARBEN.blauBg}
        />
      ))}
    </Abschnitt>
  );

  const schrittSteuer = (
    <Abschnitt
      titel="Steuer & Veranlagung"
      unter="Wie sich Zusammen-/Einzelveranlagung und das Ehegattensplitting auswirken — und warum der Güterstand dafür keine Rolle spielt."
    >
      <Box
        sx={{
          ...KASTEN(GT_FARBEN.gruenBg, GT_FARBEN.gruenBrd),
          borderLeft: '4px solid #10B981'
        }}
      >
        <Typography fontSize={14} color={GT_FARBEN.gruenText} lineHeight={1.6}>
          <strong>Das Wichtigste zuerst:</strong> {GT_KB.steuer.leit}
        </Typography>
      </Box>

      <Box sx={KASTEN(GT_FARBEN.gelbBg, GT_FARBEN.gelbBrd)}>
        <Typography fontSize={14} fontWeight={800} color={GT_FARBEN.gelbTitel} mb={0.75}>
          📌 Kernpunkte
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
          {GT_KB.steuer.kern.map((k) => (
            <Box component="li" key={k} sx={{ mb: 0.75 }}>
              <Typography fontSize={13.5} color={GT_FARBEN.gelbText} lineHeight={1.55}>
                {k}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Typography fontSize={14} fontWeight={800} color={FARBEN.g700} mb={0.75}>
        ⚖ Gestaltungsentscheidungen — Haftung &amp; Steuerlast
      </Typography>
      <Typography fontSize={13.5} color={FARBEN.g500} mb={1}>
        Gegenüberstellung der wichtigsten Entscheidungen und ihrer Wirkung auf Haftung (zivil- und
        steuerrechtlich) sowie Steuerlast.
      </Typography>
      <Box mb={2}>
        <Tabelle
          kopf={['Gestaltungsentscheidung', 'Auswirkung auf Haftung', 'Auswirkung auf Steuerlast']}
          zeilen={GT_KB.steuer.gestaltung.map((r) => [r.entscheidung, r.haftung, r.steuer])}
        />
      </Box>

      <Typography fontSize={14} fontWeight={800} color={FARBEN.g700} mb={1}>
        Begriffe
      </Typography>
      {GT_KB.steuer.defs.map((d) => (
        <BegriffsKarte
          key={d.begriff}
          {...d}
          chipFarbe={GT_FARBEN.tealText}
          chipBg={GT_FARBEN.tealChip}
        />
      ))}

      <Typography fontSize={14} fontWeight={800} color={FARBEN.g700} mt={2} mb={1}>
        Bedeutung für die Baufinanzierung
      </Typography>
      {GT_KB.steuer.baufi.map((x) => (
        <WirkungsKarte
          key={x.thema}
          thema={x.thema}
          wirkung={x.wirkung}
          hinweis={x.hinweis}
          hinweisFarbe={GT_FARBEN.tealText}
          hinweisBg={GT_FARBEN.tealBg}
        />
      ))}

      <Typography fontSize={14} fontWeight={800} color={FARBEN.g700} mt={2} mb={1}>
        Häufige Fragen
      </Typography>
      {GT_KB.steuer.faq.map((q) => (
        <Box
          component="details"
          key={q.frage}
          sx={{
            border: `1px solid ${FARBEN.border}`,
            borderRadius: 1,
            mb: 0.75,
            bgcolor: 'var(--ef-karte)'
          }}
        >
          <Box
            component="summary"
            sx={{
              cursor: 'pointer',
              px: 1.5,
              py: 1.25,
              fontSize: 14,
              fontWeight: 600,
              color: FARBEN.g700
            }}
          >
            {q.frage}
          </Box>
          <Typography fontSize={13.5} color={FARBEN.g600} lineHeight={1.55} px={1.5} pb={1.4}>
            {q.antwort}
          </Typography>
        </Box>
      ))}

      <Alert severity="warning" icon={false} sx={{ fontSize: 12, mt: 1.75, lineHeight: 1.5 }}>
        <strong>⚠️ Keine Steuerberatung:</strong> {GT_KB.steuer.disclaimer}
      </Alert>
    </Abschnitt>
  );

  const schrittAblauf = (
    <Abschnitt
      titel="Ablauf beim Notar & Kosten"
      unter="So läuft die Beurkundung ab — mit Kostenrechner nach GNotKG (Tabelle B)."
    >
      {GT_KB.ablauf.map((s, i) => (
        <Stack direction="row" gap={1.4} mb={1.25} key={s.t}>
          <Box
            sx={{
              flexShrink: 0,
              width: 26,
              height: 26,
              borderRadius: '50%',
              bgcolor: GT_FARBEN.lilaAktion,
              color: '#fff',
              fontSize: 13.5,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {i + 1}
          </Box>
          <Box flex={1}>
            <Typography fontSize={14} fontWeight={700} color={FARBEN.g700}>
              {s.t}
            </Typography>
            <Typography fontSize={13.5} color={FARBEN.g600} lineHeight={1.55}>
              {s.b}
            </Typography>
          </Box>
        </Stack>
      ))}

      <Divider sx={{ my: 2 }} />

      <Typography fontSize={14} fontWeight={800} color={FARBEN.g700} mb={1}>
        💶 Kostenrechner (Schätzung)
      </Typography>
      <Typography fontSize={12.5} color={FARBEN.g500} mb={1.25} lineHeight={1.5}>
        {GT_KB.kosten.regel}
      </Typography>

      <Box mb={1.25}>
        <Button
          size="small"
          variant="contained"
          startIcon={<Icon icon="tabler:arrow-down-to-arc" />}
          sx={{
            textTransform: 'none',
            bgcolor: GT_FARBEN.lilaAktion,
            '&:hover': { bgcolor: GT_FARBEN.lilaTief }
          }}
          onClick={uebernehmeVermoegen}
        >
          ↧ Vermögen aus Selbstauskunft übernehmen
        </Button>
        {uebernahme && (
          <Alert severity="success" sx={{ fontSize: 12.5, mt: 0.75 }}>
            {uebernahme}
          </Alert>
        )}
      </Box>

      <Grid container spacing={1.25} mb={1.25}>
        {[
          { label: 'Vermögen Partner 1', feld: 'v1', wert: v1 },
          { label: 'Schulden Partner 1', feld: 's1', wert: s1 },
          { label: 'Vermögen Partner 2', feld: 'v2', wert: v2 },
          { label: 'Schulden Partner 2', feld: 's2', wert: s2 }
        ].map((f) => (
          <Grid item xs={12} sm={6} key={f.feld}>
            <TextField
              size="small"
              fullWidth
              label={f.label}
              placeholder="0"
              value={f.wert}
              inputProps={{ inputMode: 'numeric' }}
              InputProps={{ endAdornment: <Typography fontSize={13.5}>€</Typography> }}
              onChange={(e) => setzeGt(`vermoegen.${f.feld}`, e.target.value)}
            />
          </Grid>
        ))}
      </Grid>

      <Box sx={KASTEN(GT_FARBEN.lilaBg, GT_FARBEN.lilaBrd)}>
        <Stack
          direction="row"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
          alignItems="baseline"
        >
          <Box>
            <Typography
              fontSize={12.5}
              fontWeight={700}
              color={FARBEN.g500}
              sx={{ letterSpacing: '.04em' }}
            >
              Geschäftswert (§ 100 GNotKG)
            </Typography>
            <Typography fontSize={18} fontWeight={800} color={GT_FARBEN.lilaTief}>
              {eur0(kosten.geschaeftswert)}
            </Typography>
            {kosten.bodenGegriffen && (
              <Typography fontSize={12} color={FARBEN.g500}>
                {GT_KOSTEN_BODEN_HINWEIS}
              </Typography>
            )}
          </Box>
          <Box textAlign="right">
            <Typography
              fontSize={12.5}
              fontWeight={700}
              color={FARBEN.g500}
              sx={{ letterSpacing: '.04em' }}
            >
              2,0-Gebühr (KV 21100)
            </Typography>
            <Typography fontSize={18} fontWeight={800} color={FARBEN.g700}>
              {eur(kosten.gebuehr20)}
              <Typography component="span" fontSize={12.5} fontWeight={600} color={FARBEN.g500}>
                {' '}
                netto
              </Typography>
            </Typography>
            <Typography fontSize={14} color={FARBEN.g600}>
              ≈ {eur(kosten.brutto)} inkl. Auslagen &amp; 19 % USt
            </Typography>
          </Box>
        </Stack>
        <Typography fontSize={12} color={FARBEN.g400} mt={1}>
          {GT_KOSTEN_FUSSZEILE}
        </Typography>
      </Box>

      <Box mb={1.25}>
        <Tabelle
          kopf={['Geschäftswert', '2,0-Gebühr (netto)', 'inkl. USt + Auslagen']}
          zeilen={beispiele.map((b) => [
            eur0(b.geschaeftswert),
            eur0(b.gebuehr20),
            `ca. ${eur0(b.brutto)}`
          ])}
        />
      </Box>

      <Box sx={{ bgcolor: FARBEN.g50, borderRadius: 1, p: 1.4 }}>
        <Typography fontSize={12.5} fontWeight={700} color={FARBEN.g600}>
          {GT_KB.kosten.satz}
        </Typography>
        <Box component="ul" sx={{ m: '6px 0 0', pl: 2 }}>
          {GT_KB.kosten.hinweise.map((hw) => (
            <Box component="li" key={hw} sx={{ mb: 0.5 }}>
              <Typography fontSize={12.5} color={FARBEN.g500} lineHeight={1.5}>
                {hw}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Abschnitt>
  );

  const schrittNotar = (
    <Abschnitt
      titel="Anfrage an einen Notar vorbereiten"
      unter="Erzeugt eine unverbindliche Voranfrage aus den erfassten Antragsteller-Daten — Sie prüfen und versenden."
    >
      <Box sx={KASTEN(GT_FARBEN.gelbBg, GT_FARBEN.gelbBrd)}>
        <Typography fontSize={13.5} color={GT_FARBEN.gelbText} lineHeight={1.55}>
          {GT_NOTAR_GEBUEHRENFREI_KASTEN}
        </Typography>
      </Box>

      <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g600} mb={0.5}>
        Gewünschte Regelung
      </Typography>
      <RadioGroup value={wunsch} onChange={(e) => setzeWunsch(e.target.value)} sx={{ mb: 1.75 }}>
        {GT_WUNSCH_OPTIONEN.map((o) => (
          <FormControlLabel
            key={o.wert}
            value={o.wert}
            control={<Radio size="small" />}
            label={<Typography fontSize={14}>{o.label}</Typography>}
          />
        ))}
      </RadioGroup>

      <Grid container spacing={1.25} alignItems="flex-end" mb={1}>
        <Grid item xs={12} md={6}>
          <TextField
            size="small"
            fullWidth
            label="An (Notariat / E-Mail)"
            placeholder="z.B. info@notariat-musterstadt.de"
            value={notarAn}
            onChange={(e) => setzeGt('notarAn', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            label="Region (PLZ/Ort)"
            placeholder="PLZ/Ort"
            value={notarOrt}
            onChange={(e) => setzeGt('notarOrt', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            fullWidth
            variant="outlined"
            disabled={notarLaedt}
            startIcon={notarLaedt ? <CircularProgress size={14} /> : <Icon icon="tabler:search" />}
            sx={{
              textTransform: 'none',
              color: GT_FARBEN.lilaAktion,
              borderColor: GT_FARBEN.lilaAktion
            }}
            onClick={notarSuche}
          >
            Notar finden (KI)
          </Button>
        </Grid>
      </Grid>

      {notarFehler && (
        <Alert severity="error" sx={{ fontSize: 13.5, mb: 1 }}>
          {notarFehler}
        </Alert>
      )}

      {Array.isArray(notarTreffer) && notarTreffer.length > 0 && (
        <Box mb={1.5}>
          <Typography
            fontSize={12.5}
            fontWeight={700}
            color={FARBEN.g500}
            sx={{ letterSpacing: '.04em' }}
            mb={0.75}
          >
            {notarTreffer.length} Notare gefunden — auswählen
          </Typography>
          {notarTreffer.map((n) => (
            <Paper
              key={n.id ?? n.email ?? n.kanzlei}
              variant="outlined"
              sx={{
                p: 1.25,
                mb: 0.75,
                cursor: 'pointer',
                '&:hover': { borderColor: GT_FARBEN.lilaAktion }
              }}
              onClick={() => notarUebernehmen(n)}
            >
              <Typography fontSize={14} fontWeight={700} color={FARBEN.g700}>
                {n.kanzlei || 'Notariat'}
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g500}>
                {n.adresse || ''}
              </Typography>
              <Typography fontSize={12.5} color={GT_FARBEN.lilaAktion}>
                {[n.email, n.telefon, n.hinweis].filter(Boolean).join(' · ')}
              </Typography>
            </Paper>
          ))}
        </Box>
      )}

      <Typography fontSize={12.5} fontWeight={600} color={FARBEN.g600} mb={0.5}>
        Voranfrage (bearbeitbar)
      </Typography>
      <TextField
        multiline
        minRows={14}
        fullWidth
        value={anschreiben}
        onChange={(e) => setzeGt('anschreiben', e.target.value)}
        inputProps={{ style: { fontSize: 13.5, lineHeight: 1.6 } }}
      />
      <Stack direction="row" gap={1} flexWrap="wrap" mt={1.25}>
        <Button
          size="small"
          variant="outlined"
          sx={{ textTransform: 'none' }}
          onClick={kopiereAnschreiben}
        >
          📋 Kopieren
        </Button>
        <Button
          size="small"
          variant="contained"
          sx={{
            textTransform: 'none',
            bgcolor: GT_FARBEN.lilaAktion,
            '&:hover': { bgcolor: GT_FARBEN.lilaTief }
          }}
          onClick={mailto}
        >
          📧 In Mail-Client öffnen
        </Button>
        <Button
          size="small"
          variant="outlined"
          sx={{ textTransform: 'none' }}
          onClick={druckeNotar}
        >
          🖨️ Anschreiben + Checkliste drucken
        </Button>
        <Button
          size="small"
          variant="outlined"
          sx={{ textTransform: 'none' }}
          onClick={() => setzeGt('anschreiben', undefined)}
        >
          ↺ Text neu aus Akte erzeugen
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ mt: 2, overflow: 'hidden' }}>
        <Box
          sx={{
            bgcolor: FARBEN.g50,
            px: 1.75,
            py: 1.15,
            borderBottom: `1px solid ${FARBEN.border}`
          }}
        >
          <Typography fontSize={14} fontWeight={700} color={FARBEN.g700}>
            ✅ Vorbereitungs-Checkliste für den Notartermin
          </Typography>
        </Box>
        <Box component="ul" sx={{ m: 0, px: 3.75, py: 1.4 }}>
          {GT_KB.checkliste.map((c) => (
            <Box component="li" key={c} sx={{ mb: 0.6 }}>
              <Typography fontSize={13.5} color={FARBEN.g600}>
                {c}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Abschnitt>
  );

  const schrittFaq = (
    <Abschnitt
      titel="Häufige Fragen"
      unter="Die zehn Fragen, die im Beratungsgespräch am häufigsten kommen."
    >
      {GT_KB.faq.map((q) => (
        <Box
          component="details"
          key={q.q}
          sx={{ border: `1px solid ${FARBEN.border}`, borderRadius: 1, mb: 0.75, bgcolor: 'var(--ef-karte)' }}
        >
          <Box
            component="summary"
            sx={{
              cursor: 'pointer',
              px: 1.5,
              py: 1.25,
              fontSize: 14,
              fontWeight: 600,
              color: FARBEN.g700
            }}
          >
            {q.q}
          </Box>
          <Typography fontSize={13.5} color={FARBEN.g600} lineHeight={1.55} px={1.5} pb={1.4}>
            {q.a}
          </Typography>
        </Box>
      ))}
    </Abschnitt>
  );

  const inhalte = [
    schrittUeberblick,
    schrittVergleich,
    schrittEignung,
    schrittBaufi,
    schrittSteuer,
    schrittAblauf,
    schrittNotar,
    schrittFaq
  ];

  return (
    <Box>
      {/* Kopfzeile im Modulfarbverlauf des Originals (#5B21B6 → #7C3AED) */}
      <Box
        sx={{
          background: '#0177b3',
          borderRadius: 1,
          px: 2,
          py: 1.4,
          mb: 2
        }}
      >
        <Stack direction="row" alignItems="center" gap={1.25} flexWrap="wrap">
          <Typography fontSize={15} fontWeight={800} color="#fff">
            {GT_TITEL}
          </Typography>
          <Chip
            size="small"
            label={GT_BADGE}
            sx={{ fontSize: 12, color: 'rgba(255,255,255,.9)', bgcolor: 'rgba(255,255,255,.16)' }}
          />
        </Stack>
      </Box>

      <Stepper
        nonLinear
        activeStep={schritt}
        alternativeLabel
        sx={{ mb: 2.5, '& .MuiStepLabel-label': { fontSize: 12.5 } }}
      >
        {GT_SCHRITTE.map((s, i) => (
          <Step key={s} completed={false}>
            <StepButton onClick={() => setSchritt(i)}>{s}</StepButton>
          </Step>
        ))}
      </Stepper>

      {inhalte[schritt]}

      <Divider sx={{ mt: 2.5, mb: 1.5 }} />

      <Typography fontSize={12} color={FARBEN.g500} lineHeight={1.5} mb={1.25}>
        ℹ️ {GT_KB.disclaimer}
      </Typography>

      <Stack direction="row" justifyContent="space-between" gap={1} flexWrap="wrap">
        <Button
          size="small"
          variant="outlined"
          disabled={schritt === 0}
          sx={{ textTransform: 'none' }}
          onClick={() => setSchritt((s) => Math.max(0, s - 1))}
        >
          ← Zurück
        </Button>
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:file-text" />}
            sx={{
              textTransform: 'none',
              color: GT_FARBEN.lilaAktion,
              borderColor: GT_FARBEN.lilaAktion
            }}
            onClick={exportPdf}
          >
            Ergebnis als PDF
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={schritt === GT_SCHRITTE.length - 1}
            sx={{
              textTransform: 'none',
              bgcolor: GT_FARBEN.lilaAktion,
              '&:hover': { bgcolor: GT_FARBEN.lilaTief }
            }}
            onClick={() => setSchritt((s) => Math.min(GT_SCHRITTE.length - 1, s + 1))}
          >
            Weiter →
          </Button>
        </Stack>
      </Stack>

      <Snackbar
        open={!!toast}
        autoHideDuration={4000}
        onClose={() => setToast('')}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

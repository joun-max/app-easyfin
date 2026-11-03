// ─────────────────────────────────────────────────────────────────────────────
// Firmenblock der Antragstellerspalte (juristische Person).
// Original: easybaufi-workflow.html
//   • Firmenblock-HTML ............ Z. 3287–3345
//   • openFirmaCheck() ............ Z. 11270–11290
//   • firmaWaehlen() .............. Z. 11292–11310 (hier: uebernehmeTreffer())
//   • firmaBeziehungVorschlag() ... Z. 11346–11404
//   • firmaBeziehungManuell() ..... Z. 11408–11414 (Guard __beziehungAutofill 11333)
//   • firmaBeziehungAtSet() ....... Z. 11425–11429
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import FeldKatalog from '../../FeldKatalog';
import { liesPfad } from '../../feldWerkzeuge';
import { firmenFelder } from './felderBasis';
import {
  BEZIEHUNG_MANUELL_HINT,
  BEZIEHUNG_STD_HINT,
  beziehungVorschlag,
  FIRMA_BEZIEHUNG_OPTS,
  FIRMA_ONBOARDING
} from './firmaDaten';
import { ALLE_SLOTS, atAnzeigeName, atHatName } from './atSlots';
import { firmenDetail, firmenSuche } from './dienste';
import FirmaBeteiligte from './FirmaBeteiligte';

const BLAU = '#0177b3';
const DUNKEL = '#016192';

// ── Herkunft der Firmendaten sichtbar machen (Auftrag Martin 11.08.2026) ─────
// Der Firmen-Check läuft seit heute über die dreistufige easyRegister-Kette
// (MongoDB heiß → S3-Artefakt kalt → openregister.de). Die Route gibt die
// tatsächlich bedienende Stufe als `quelle` zurück; ohne Anzeige wüsste der
// Vermittler nicht, ob er einen eigenen, ggf. älteren Bestandssatz oder einen
// tagesaktuellen Fremdabruf vor sich hat.
const QUELLE_TEXT = {
  'easyregister-cache': 'aus eigenem Bestand (easyRegister/MongoDB)',
  's3-artefakt': 'aus easyRegister (S3-Artefakt)',
  'openregister.de': 'aus openregister.de (Fremdabruf)',
  easyregister: 'aus easyRegister'
};

function quelleText(quelle) {
  return QUELLE_TEXT[quelle] || 'Herkunft unbekannt';
}

/** Anzeigenamen der Firmenfelder — für die Übernahme-Bilanz unter dem Block. */
const FELD_LABEL = {
  rechtsform: 'Rechtsform',
  handelsregister: 'Handelsregister',
  vertreterName: 'Gesetzl. Vertreter / GF',
  ustId: 'USt-IdNr.'
};

export default function FirmenBlock({
  slot,
  basis,
  proPfad,
  daten,
  aendere,
  onSpringeZuAt,
  // ADDITIV: > 0 = Spalte eines Zusatzhaushalts. Die AT-Slot-Algebra
  // (AT1–AT4) gilt nur für Haushalt 1 — siehe FirmaBeteiligte.
  haushaltIndex = 0
}) {
  const [treffer, setTreffer] = React.useState([]);
  const [suchStatus, setSuchStatus] = React.useState(null); // 'laeuft' | 'fehler' | 'leer' | null
  // Klartext zum Fehlerfall — ersetzt die pauschale Zeile „openregister.de
  // nicht erreichbar." (Auftrag Martin 11.08.2026: die eigene Quelle benennen).
  const [suchHinweis, setSuchHinweis] = React.useState('');
  const [detailLaeuft, setDetailLaeuft] = React.useState(false);
  // Bilanz der letzten Übernahme: was wurde befüllt, was blieb stehen, was hat
  // keine Quelle. Macht die automatische Befüllung nachvollziehbar.
  const [uebernahme, setUebernahme] = React.useState(null);
  const autofillRef = React.useRef(false);

  const firma = liesPfad(daten, `${proPfad}.company`) ?? {};
  const register = firma.register ?? null;
  const beziehung = firma.beziehung ?? '';
  const beziehungQuelle = firma.beziehungQuelle ?? '';
  const beziehungHinweis = firma.beziehungHinweis ?? BEZIEHUNG_STD_HINT;
  const beziehungAt = firma.beziehungAt ?? '';

  /**
   * Einen Treffer in die Firmenfelder übernehmen.
   *
   * `automatisch = true` = eindeutiger Einzeltreffer, ohne Bestätigungsklick
   * (Auftrag Martin 11.08.2026: „bitte automatisch hinterlegen").
   *
   * NUR-LEER-REGEL (feste Projektregel „Akten maximal vollständig befüllen —
   * aber nie überschreiben"): erfasste Werte des Vermittlers bleiben stehen.
   * Bis heute überschrieb die Übernahme Rechtsform und Handelsregister
   * bedingungslos; das ist jetzt gedreht.
   */
  const uebernehmeTreffer = async (t, { automatisch = false } = {}) => {
    if (!t) return;
    setDetailLaeuft(true);
    try {
      let detail = null;
      let detailHinweis = '';
      try {
        const j = await firmenDetail(t.companyId);
        if (j?.gefunden) detail = j;
        else if (j?.hinweis) detailHinweis = j.hinweis;
      } catch (fehler) {
        // Kein stiller Abbruch mehr: der Grund wandert in die Bilanz unten.
        detailHinweis = `Detailabruf nicht möglich (${fehler?.message || 'unbekannter Fehler'}) — es gelten die Angaben aus der Trefferliste.`;
      }
      if (!detail) {
        // Ersatzsatz aus dem Suchtreffer: Name, Rechtsform und HR-Nummer stehen
        // dort bereits, es geht also nichts verloren.
        detail = {
          gefunden: true,
          name: t.name,
          rechtsform: t.rechtsform,
          hrNummer: t.hrNummer,
          registerGericht: t.ort,
          companyId: t.companyId
        };
      }
      detail.companyId = detail.companyId || t.companyId;
      // Die Stufe hängt am Suchergebnis; bei einem Ersatzsatz kommt sie von dort.
      detail.quelle = detail.quelle || t.quelle || null;
      detail.abgefragtAm = new Date().toISOString();

      // Technischer Snapshot des Registersatzes — kein Nutzerfeld, wird immer
      // aktualisiert (er trägt Abfragezeitpunkt und Herkunft).
      aendere(`${proPfad}.firma.register`, detail);

      // Firmenname: der Klick auf eine Trefferkarte IST die Nutzerentscheidung
      // für genau diese Firma, deshalb gilt dort der kanonische Registername.
      // Bei der automatischen Übernahme bleibt die Eingabe unangetastet — sonst
      // würde der Text unter den Händen des Vermittlers ausgetauscht.
      if (!automatisch && detail.name) aendere(`${proPfad}.firma.name`, detail.name);

      const gefuellt = [];
      const uebersprungen = [];
      const ohneQuelle = [];
      const setzeWennLeer = (feld, wertNeu) => {
        const sauber = wertNeu === null || wertNeu === undefined ? '' : String(wertNeu).trim();
        if (!sauber) {
          ohneQuelle.push(FELD_LABEL[feld]);

          return;
        }
        const vorhanden = String(liesPfad(daten, `${proPfad}.firma.${feld}`) ?? '').trim();
        if (vorhanden) {
          uebersprungen.push(FELD_LABEL[feld]);

          return;
        }
        aendere(`${proPfad}.firma.${feld}`, sauber);
        gefuellt.push(FELD_LABEL[feld]);
      };

      setzeWennLeer('rechtsform', detail.rechtsform);
      // „Handelsregister" ist EIN Textfeld; das Persistenzmodell
      // (Antragsteller.js) sieht dort „HRB 12345, AG München" vor — also Nummer
      // UND Gericht, soweit die Quelle beides führt. Bisher landete nur die
      // Nummer im Feld, das Registergericht ging verloren.
      setzeWennLeer(
        'handelsregister',
        [detail.hrNummer, detail.registerGericht].filter(Boolean).join(', ')
      );
      setzeWennLeer(
        'vertreterName',
        (Array.isArray(detail.vertreter) ? detail.vertreter : [])
          .map((v) => v?.name)
          .filter(Boolean)
          .join(', ')
      );
      // USt-IdNr.: bleibt leer und wird NICHT geraten — kein Steuermerkmal in
      // MongoDB, S3-Artefakt oder openregister.de (siehe felderBasis.js).
      ohneQuelle.push(FELD_LABEL.ustId);

      // Beziehung ableiten — manuell gesetzte Auswahl bleibt unangetastet.
      if (!(beziehung && beziehungQuelle === 'manuell')) {
        const vorschlag = beziehungVorschlag({
          vertreter: detail.vertreter,
          vorname: liesPfad(daten, `${basis}.personData.person.firstName`),
          nachname: liesPfad(daten, `${basis}.personData.person.lastName`)
        });
        if (vorschlag) {
          autofillRef.current = true;
          aendere(`${proPfad}.firma.beziehung`, vorschlag.wert);
          aendere(`${proPfad}.firma.beziehungQuelle`, vorschlag.quelle);
          aendere(`${proPfad}.firma.beziehungHinweis`, vorschlag.hinweis);
          autofillRef.current = false;
        }
      }

      setTreffer([]);
      setUebernahme({
        automatisch,
        quelle: detail.quelle,
        name: detail.name || t.name || '',
        gefuellt,
        uebersprungen,
        ohneQuelle,
        hinweis: detailHinweis
      });
    } finally {
      // finally statt Zeile am Ende: kein Dauer-Ladekringel, auch wenn eine
      // aendere()-Schreiboperation wirft.
      setDetailLaeuft(false);
    }
  };

  // ── Firmen-Check: Firmensuche über easyRegister (Mongo → S3 → openregister) ─
  const firmaCheck = async () => {
    const name = String(firma.name ?? '').trim();
    if (!name) {
      setSuchStatus('kein-name');

      return;
    }
    setSuchStatus('laeuft');
    setSuchHinweis('');
    setUebernahme(null);
    setTreffer([]);
    try {
      const json = await firmenSuche(name, 8);
      const quelle = json?.quelle ?? null;
      // Die Stufe gilt für das ganze Ergebnis. Sie wird an jeden Treffer
      // geheftet, damit die Übernahme sie ohne zweiten Render-Durchlauf kennt
      // (ein State-Wert wäre im selben Tick noch der alte).
      const liste = (Array.isArray(json?.treffer) ? json.treffer : []).map((eintrag) => ({
        ...eintrag,
        quelle
      }));

      // AUTOMATISCH HINTERLEGEN: genau ein Treffer ist eindeutig und wird ohne
      // zweiten Klick übernommen. Ab zwei Treffern bleibt die Bestätigungsliste,
      // weil die Auswahl dann eine fachliche Entscheidung ist.
      if (liste.length === 1) {
        setSuchStatus(null);
        await uebernehmeTreffer(liste[0], { automatisch: true });

        return;
      }

      setTreffer(liste);
      if (liste.length) {
        setSuchStatus(null);

        return;
      }

      // Kein Treffer. „Fehler" nur, wenn ZUSÄTZLICH die Fremdquelle ausfiel —
      // die Route meldet das über `fremdquelleFehler`. Ein reines Nichtfinden
      // ist kein Fehler und darf nicht mehr als solcher aussehen.
      setSuchStatus(json?.fremdquelleFehler ? 'fehler' : 'leer');
      setSuchHinweis(json?.hinweis || '');
    } catch (fehler) {
      // Der echte Serverfehler steht jetzt in der Meldung statt pauschal
      // „openregister.de nicht erreichbar." — dienste.js#auswerten() reicht
      // hint/error der Route durch.
      setSuchStatus('fehler');
      setSuchHinweis(
        `Firmen-Check nicht möglich: ${fehler?.message || 'unbekannter Fehler'} — bitte die Firmenangaben von Hand erfassen.`
      );
    }
  };

  // firmaBeziehungManuell(): echte Nutzerauswahl markieren.
  const beziehungGeaendert = (wert) => {
    aendere(`${proPfad}.firma.beziehung`, wert);
    if (autofillRef.current) return;
    aendere(`${proPfad}.firma.beziehungQuelle`, 'manuell');
    aendere(
      `${proPfad}.firma.beziehungHinweis`,
      wert ? BEZIEHUNG_MANUELL_HINT : BEZIEHUNG_STD_HINT
    );
  };

  return (
    <Box
      mb={2}
      px={1.75}
      py={1.75}
      border={1}
      borderColor="#bfdbfe"
      sx={{ background: 'var(--ef-ton-blau)', borderRadius: '6px' }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} mb={1.5}>
        <Typography
          fontSize={12.5}
          fontWeight={700}
          color={BLAU}

          letterSpacing=".05em"
        >
          Antragsteller-Firma
        </Typography>
        <Stack direction="row" gap={1}>
          <Button
            size="small"
            variant="contained"
            sx={{ background: BLAU, textTransform: 'none' }}
            startIcon={
              // Der Kringel muss auch die automatische Übernahme abdecken
              // (Suche + Detailabruf in einem Rutsch), sonst wirkt der Knopf
              // frei, während im Hintergrund noch geschrieben wird.
              suchStatus === 'laeuft' || detailLaeuft ? (
                <CircularProgress size={13} color="inherit" />
              ) : (
                <Icon icon="tabler:search" />
              )
            }
            disabled={suchStatus === 'laeuft' || detailLaeuft}
            onClick={firmaCheck}
          >
            Firmen-Check
          </Button>
        </Stack>
      </Stack>

      <FeldKatalog
        felder={firmenFelder(proPfad)}
        daten={daten}
        onAenderung={aendere}
        spalten={{ xs: 12, sm: 6 }}
      />

      {suchStatus === 'kein-name' ? (
        <Alert severity="warning" sx={{ fontSize: 13.5, mb: 1.5 }}>
          Bitte zuerst Firmenname eingeben
        </Alert>
      ) : null}
      {/* Ehrlicher Fehlertext statt pauschal „openregister.de nicht erreichbar."
          (Auftrag Martin 11.08.2026): openregister ist nur noch die dritte
          Stufe — die Meldung nennt jetzt die eigene Quelle zuerst. */}
      {suchStatus === 'fehler' ? (
        <Alert severity="warning" sx={{ fontSize: 13.5, mb: 1.5 }}>
          {suchHinweis || 'Firmen-Check nicht möglich — bitte Firmenangaben von Hand erfassen.'}
        </Alert>
      ) : null}
      {suchStatus === 'leer' ? (
        <Alert severity="info" sx={{ fontSize: 13.5, mb: 1.5 }}>
          Kein Treffer für „{firma.name}" — weder im eigenen easyRegister-Bestand (MongoDB +
          S3-Artefakt) noch bei openregister.de. Bitte Schreibweise prüfen oder die Angaben von Hand
          erfassen.
        </Alert>
      ) : null}

      {treffer.length ? (
        <Box
          mb={1.5}
          px={1.5}
          py={1.25}
          border={1}
          borderColor="divider"
          sx={{ background: 'var(--ef-ton-blau)', borderRadius: '8px' }}
        >
          <Typography fontSize={12.5} fontWeight={700} color="text.secondary" mb={1}>
            Bitte die zutreffende Firma bestätigen ({treffer.length} Treffer ·{' '}
            {quelleText(treffer[0]?.quelle)}):
          </Typography>
          <Grid container spacing={1}>
            {treffer.map((t, i) => (
              <Grid item xs={12} sm={6} md={4} key={t.companyId ?? i}>
                <ButtonBase
                  sx={{
                    width: '100%',
                    textAlign: 'left',
                    display: 'block',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: '8px',
                    background: 'var(--ef-karte)',
                    px: 1.25,
                    py: 1
                  }}
                  disabled={detailLaeuft}
                  onClick={() => uebernehmeTreffer(t)}
                >
                  <Typography fontSize={14} fontWeight={700}>
                    {t.name}
                  </Typography>
                  <Typography fontSize={12.5} color="text.secondary" mt={0.4}>
                    {[t.ort, t.hrNummer, t.rechtsform ? String(t.rechtsform).toUpperCase() : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                </ButtonBase>
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : null}

      {register ? (
        <Alert
          severity="success"
          sx={{ fontSize: 13.5, mb: 1.5 }}
          icon={<Icon icon="tabler:building" />}
        >
          <strong>{register.name}</strong>
          {register.hrNummer ? ` · ${register.hrNummer}` : ''}
          {register.sitz ? ` · ${register.sitz}` : ''}
          {register.gegenstand ? (
            <Typography fontSize={12.5} color="text.secondary" mt={0.5}>
              {register.gegenstand}
            </Typography>
          ) : null}
          {Array.isArray(register.vertreter) && register.vertreter.length ? (
            <Typography fontSize={12.5} color="text.secondary" mt={0.5}>
              Vertretung: {register.vertreter.map((v) => `${v.name} (${v.rolle})`).join(' · ')}
            </Typography>
          ) : null}
        </Alert>
      ) : null}

      {/* Übernahme-Bilanz — macht die automatische Befüllung nachvollziehbar
          (Auftrag Martin 11.08.2026). Sie nennt die Stufe, die tatsächlich
          geliefert hat, sowie ehrlich die Felder, die mangels Quelle leer
          bleiben (USt-IdNr. immer, Vertreter je nach Stufe). */}
      {uebernahme ? (
        <Alert
          severity="info"
          sx={{ fontSize: 13.5, mb: 1.5 }}
          icon={<Icon icon="tabler:database-import" />}
        >
          <strong>
            {uebernahme.automatisch
              ? 'Eindeutiger Treffer — automatisch hinterlegt'
              : 'Treffer übernommen'}
          </strong>
          {uebernahme.name ? ` · ${uebernahme.name}` : ''} · {quelleText(uebernahme.quelle)}
          <Typography fontSize={12.5} color="text.secondary" mt={0.5}>
            {uebernahme.gefuellt.length
              ? `Befüllt: ${uebernahme.gefuellt.join(', ')}.`
              : 'Keine Felder befüllt — die Angaben waren bereits erfasst und werden nie überschrieben.'}
            {uebernahme.uebersprungen.length
              ? ` Unverändert gelassen (bereits erfasst): ${uebernahme.uebersprungen.join(', ')}.`
              : ''}
            {uebernahme.ohneQuelle.length
              ? ` Ohne Quelle und deshalb leer geblieben: ${uebernahme.ohneQuelle.join(', ')} — hier wird nichts geraten.`
              : ''}
          </Typography>
          {uebernahme.hinweis ? (
            <Typography fontSize={12.5} color="text.secondary" mt={0.5}>
              {uebernahme.hinweis}
            </Typography>
          ) : null}
        </Alert>
      ) : null}

      {/* Onboarding: warum die Personen hinter der Firma erfasst werden */}
      <Accordion
        disableGutters
        elevation={0}
        sx={{ background: 'var(--ef-karte)', border: '1px solid #bfdbfe', borderRadius: '6px', mb: 1.5 }}
      >
        <AccordionSummary expandIcon={<Icon icon="tabler:chevron-down" />}>
          <Typography fontSize={12.5} fontWeight={700} color={BLAU}>
            {FIRMA_ONBOARDING.titel}
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography fontSize={12.5} lineHeight={1.55} color="var(--ef-tinte)">
            {FIRMA_ONBOARDING.einleitung}
          </Typography>
          <Box component="ul" sx={{ pl: 2.5, m: '5px 0 0' }}>
            {FIRMA_ONBOARDING.punkte.map((p) => (
              <Typography component="li" key={p} fontSize={12.5} lineHeight={1.55} color="var(--ef-tinte)">
                {p}
              </Typography>
            ))}
          </Box>
          <Typography fontSize={12.5} lineHeight={1.55} color="var(--ef-tinte)" mt={0.6}>
            {FIRMA_ONBOARDING.schluss}
          </Typography>
        </AccordionDetails>
      </Accordion>

      {/* Beziehung zur Firma — zwei Angaben: welche Funktion, welcher AT */}
      <Box pt={1.25} sx={{ borderTop: '1px dashed #bfdbfe' }}>
        <Grid container spacing={1.5}>
          <Grid item xs={12} md={6}>
            <TextField
              select
              size="small"
              fullWidth
              label="Beziehung zur Firma"
              value={beziehung}
              onChange={(e) => beziehungGeaendert(e.target.value)}
            >
              <MenuItem value="">
                <em>— bitte wählen / aus Firmencheck —</em>
              </MenuItem>
              {FIRMA_BEZIEHUNG_OPTS.map((o) => (
                <MenuItem key={o} value={o}>
                  {o}
                </MenuItem>
              ))}
            </TextField>
            <Typography fontSize={12} color="text.secondary" mt={0.5}>
              {beziehungHinweis}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              select
              size="small"
              fullWidth
              label="Ausgeübt von"
              value={beziehungAt}
              onChange={(e) => aendere(`${proPfad}.firma.beziehungAt`, e.target.value)}
            >
              <MenuItem value="">Hauptperson dieser Spalte (Standard)</MenuItem>
              {/* Haushalt 1 wählt aus AT1–AT4; ein Zusatzhaushalt kennt per
                  EP2-Regel nur seine eigenen zwei Antragsteller. */}
              {(haushaltIndex > 0 ? [1, 2] : ALLE_SLOTS)
                .filter((n) => atHatName(daten, n, haushaltIndex))
                .map((n) => (
                  <MenuItem key={n} value={`at${n}`}>
                    {haushaltIndex > 0 ? `AT${n} (Haushalt ${haushaltIndex + 1})` : `AT${n}`} ·{' '}
                    {atAnzeigeName(daten, n, haushaltIndex)}
                  </MenuItem>
                ))}
            </TextField>
            <Typography fontSize={12} color="text.secondary" mt={0.5}>
              Zwei Angaben nötig: welche Funktion (links) und welcher Antragsteller sie ausübt —
              relevant, wenn z. B. AT2 die Geschäftsführung innehat.
            </Typography>
          </Grid>
        </Grid>
      </Box>

      <FirmaBeteiligte
        slot={slot}
        basis={basis}
        proPfad={proPfad}
        daten={daten}
        aendere={aendere}
        onSpringeZuAt={onSpringeZuAt}
        haushaltIndex={haushaltIndex}
        setBeziehungAutofill={(v) => {
          autofillRef.current = v;
        }}
      />

      {/* Fußzeile nennt die tatsächlich bedienende Stufe statt pauschal
          openregister.de (Auftrag Martin 11.08.2026). */}
      <Typography fontSize={12} color={DUNKEL} mt={1.5}>
        {register?.quelle
          ? `Quelle Firmendaten: ${quelleText(register.quelle)}`
          : 'Quelle Firmendaten: easyRegister — eigener Bestand, dann S3-Artefakt, zuletzt openregister.de'}
        {register?.abgefragtAm
          ? ` · abgefragt am ${new Date(register.abgefragtAm).toLocaleDateString('de-DE')}`
          : ''}
      </Typography>
    </Box>
  );
}

import { Icon } from '@iconify/react';
import { Box, Button, Stack, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import BiberIcon from '../../../../pro/native/BiberIcon';

import {
  BAUARTEN,
  BESCHAEFTIGUNGEN,
  BEZIEHUNGEN,
  EIGENKAPITAL_QUELLEN,
  IMMOBILIEN_TYPEN,
  KAUFPREIS_KONSTELLATIONEN,
  KFW_OPTIONEN,
  NUTZUNGSARTEN,
  SELBSTSTAENDIG,
  SELBSTSTAENDIG_SEIT,
  SECTION_LABELS,
  SONDERFAELLE,
  STAATSANGEHOERIGKEITEN,
  STEPS,
  VORGANG_TYPEN,
  abloesungGesperrt,
  anzahlPositionen,
  effektiverStand,
  generateChecklist,
  leererInterviewStand,
  schrittVollstaendig
} from '../../../../moduleNativ/easydocs/interviewRegeln';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — Onboarding-Interview (nativer Port).
 *
 * Vorlage: easyhypo/components/gesamtsoftware.jsx, Funktion `OnboardingInterview`
 * (Z. 5049–5470). Fragenkatalog, Reihenfolge, Hilfetexte, Warnhinweise und
 * Validierung sind 1:1 übernommen; die deutschen Beschriftungen stehen WÖRTLICH
 * so wie im Original. Geändert ist nur die Darstellung: MUI statt Inline-CSS,
 * Hausfarbe #0177b3 statt der Mock-Palette.
 *
 * Regelwerk und Ableitung liegen in @/moduleNativ/easydocs/interviewRegeln —
 * dieselbe Datei benutzt die API-Route, damit Vorschau und Serverergebnis nie
 * auseinanderlaufen.
 *
 * Der Aufrufer bekommt über `onComplete(stand, checkliste)` beides: den
 * Interview-Stand (wird am Fall gespeichert) und die abgeleitete Checkliste.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const BLAU = '#0177b3';
const BLAU_HELL = '#e8f4fb';
const RAND = '#e0e0e0';
const GRAU_TEXT = '#616161';
const GRAU_HELL = '#f5f5f5';
const AMBER_HELL = '#fff8e1';
const AMBER = '#ffb300';

/* ─── Piktogramme (Kredithaus24-Biber statt Emoji) ────────────────────────── */

/**
 * MARTINS AUFTRAG (wörtlich): „hier die Sympole von Kredithaus24 nutzen nicht die
 * von Claude, falls wir noch nicht alle haben dann google ai studio nutzen"
 *
 * Deshalb steht je Vorgangstyp AUSDRÜCKLICH da, welches Piktogramm gilt —
 * `biber` verweist auf ein Motiv, das als PNG in public/biber-icons/ LIEGT
 * (Zuordnung Emoji → Datei in src/pro/nativ/biberIcons.js), `tabler` ist die
 * Zwischenlösung in Suite-Blau, solange das Biber-Motiv noch nicht generiert ist.
 *
 * Bewusst KEIN blinder Aufruf von <BiberIcon> für alle sechs Typen: BiberIcon
 * fällt bei fehlender Datei auf das Emoji zurück, und genau das bunte Emoji soll
 * hier verschwinden.
 *
 * NOCH FEHLENDE BIBER-MOTIVE (Grafik-Team): „Kalender" (Forward-Darlehen),
 * „Geldsack" (Kapitalbeschaffung, geldsack.png ist in biberIcons.js gemappt,
 * aber nicht generiert), „Warnung" (Hinweisboxen weiter unten).
 */
const VORGANG_PIKTOGRAMM = {
  kauf: { biber: '🏠' }, // haus.png
  neubau: { biber: '🏗️' }, // kran.png
  anschluss: { biber: '🔄' }, // kreispfeile.png
  // Das Werkzeug-Motiv liegt unter dem Emoji 🛠️; 🔧 ist in biberIcons.js nicht
  // gemappt — deshalb hier bewusst das gemappte Zeichen.
  modernisierung: { biber: '🛠️' }, // werkzeug.png
  forward: { tabler: 'tabler:calendar-clock' },
  kapital: { tabler: 'tabler:coins' }
};

/** Piktogramm einer Option: Biber-Motiv, sonst tabler-Icon in Suite-Blau. */
function Piktogramm({ zeichen, groesse = 20, farbe = BLAU, titel }) {
  const eintrag = VORGANG_PIKTOGRAMM[zeichen] ?? { tabler: 'tabler:file-description' };

  if (eintrag.biber) {
    return <BiberIcon zeichen={eintrag.biber} groesse={groesse} alt={titel ?? ''} />;
  }

  return <Icon icon={eintrag.tabler} width={groesse} color={farbe} />;
}

/* ─── UI-Bausteine (Port von OptionCard/Toggle) ───────────────────────────── */

function OptionCard({ selected, onClick, title, subtitle, icon }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        background: selected ? BLAU_HELL : 'var(--ef-karte)',
        border: `1.5px solid ${selected ? BLAU : RAND}`,
        borderRadius: '10px',
        padding: '13px 16px',
        cursor: 'pointer',
        fontFamily: 'inherit',
        textAlign: 'left',
        transition: 'all .12s'
      }}
    >
      {icon && <Box sx={{ fontSize: 20, flexShrink: 0 }}>{icon}</Box>}
      <Box sx={{ flex: 1 }}>
        <Typography
          as="p"
          sx={{ fontSize: 14, fontWeight: 600, color: selected ? BLAU : '#212121' }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography as="p" sx={{ fontSize: 11, color: GRAU_TEXT, mt: '1px' }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Box
        sx={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          flexShrink: 0,
          border: `2px solid ${selected ? BLAU : '#bdbdbd'}`,
          background: selected ? BLAU : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 11,
          fontWeight: 800
        }}
      >
        {selected ? '✓' : ''}
      </Box>
    </Box>
  );
}

function Toggle({ value, onChange, label, hint, locked }) {
  return (
    <Stack direction="row" alignItems="center" gap="12px" sx={{ py: '10px' }}>
      <Box sx={{ flex: 1 }}>
        <Typography as="p" sx={{ fontSize: 13, fontWeight: 600, color: '#212121' }}>
          {label}
        </Typography>
        {hint && (
          <Typography as="p" sx={{ fontSize: 11, color: 'var(--ef-text-sehr-leise)', mt: '1px' }}>
            {hint}
          </Typography>
        )}
      </Box>
      <Box
        component="button"
        type="button"
        disabled={locked}
        onClick={() => !locked && onChange(!value)}
        sx={{
          width: 44,
          height: 24,
          borderRadius: '99px',
          border: 'none',
          background: value ? BLAU : '#bdbdbd',
          cursor: locked ? 'not-allowed' : 'pointer',
          position: 'relative',
          transition: 'all .15s',
          flexShrink: 0,
          opacity: locked ? 0.6 : 1
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 3,
            left: value ? 23 : 3,
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: 'var(--ef-karte)',
            transition: 'all .15s'
          }}
        />
      </Box>
    </Stack>
  );
}

function Frage({ titel, hilfe, children, mb = 24 }) {
  return (
    <Box sx={{ mb: `${mb}px` }}>
      <Typography as="p" sx={{ fontSize: 15, fontWeight: 700, mb: '4px' }}>
        {titel}
      </Typography>
      {hilfe && (
        <Typography as="p" sx={{ fontSize: 12, color: GRAU_TEXT, mb: '10px' }}>
          {hilfe}
        </Typography>
      )}
      {children}
    </Box>
  );
}

const RASTER_2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' };

function Warnung({ children }) {
  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      gap="8px"
      sx={{
        mt: '8px',
        background: AMBER_HELL,
        border: `1px solid ${AMBER}40`,
        borderRadius: '8px',
        padding: '8px 12px',
        fontSize: 11,
        color: 'var(--ef-tinte)'
      }}
    >
      {/* Zwischenlösung: tabler-Icon in der Warnfarbe des Kastens — das
          Biber-Motiv „Warnung" ist noch nicht generiert (warnung.png fehlt in
          public/biber-icons). */}
      <Box sx={{ flexShrink: 0, mt: '1px' }}>
        <Icon icon="tabler:alert-triangle" width={13} color={AMBER} />
      </Box>
      <Box>{children}</Box>
    </Stack>
  );
}

/* ─── Hauptkomponente ─────────────────────────────────────────────────────── */

function OnboardingInterview({ onComplete, onCancel, startStand, speichern = false }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [state, setState] = useState(() => startStand ?? leererInterviewStand());

  const set = (pfad, wert) => {
    setState((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = pfad.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = wert;

      return next;
    });
  };

  // AT-Anzahl ändern → Array anpassen (Original setAtAnzahl)
  const setAtAnzahl = (n) => {
    setState((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next.vorgang.atAnzahl = n;
      if (n === 2 && next.antragsteller.length === 1) {
        next.antragsteller.push({
          name: 'Antragsteller 2',
          beschaeftigung: null,
          selbststaendigSeit: null,
          staatsangehoerigkeit: null
        });
      } else if (n === 1) {
        next.antragsteller = [next.antragsteller[0]];
        next.vorgang.beziehung = null;
      }

      return next;
    });
  };

  const setBeschaeftigung = (idx, wert) => {
    setState((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next.antragsteller[idx].beschaeftigung = wert;
      if (!SELBSTSTAENDIG.includes(wert)) next.antragsteller[idx].selbststaendigSeit = null;

      return next;
    });
  };

  const setAtFeld = (idx, feld, wert) => {
    setState((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next.antragsteller[idx][feld] = wert;

      return next;
    });
  };

  const gesperrt = abloesungGesperrt(state);
  const effState = useMemo(() => effektiverStand(state), [state]);
  const checklist = useMemo(() => generateChecklist(effState), [effState]);
  const totalItems = anzahlPositionen(checklist);

  const canNext = () => schrittVollstaendig(step, state);

  const wrap = { maxWidth: 720, margin: '0 auto', padding: '20px', color: '#212121' };

  /* ─── Ergebnis-Ansicht ─── */
  if (done) {
    return (
      <Box sx={wrap}>
        <Box sx={{ textAlign: 'center', mb: '24px' }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              background: 'var(--ef-ton-gruen)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
              fontSize: 24
            }}
          >
            ✓
          </Box>
          <Typography as="p" sx={{ fontSize: 20, fontWeight: 700 }}>
            Checkliste erstellt
          </Typography>
          <Typography as="p" sx={{ fontSize: 13, color: GRAU_TEXT, mt: '4px' }}>
            {totalItems} Dokumente über {Object.values(checklist).filter((a) => a.length).length}{' '}
            Sektionen
          </Typography>
        </Box>

        {Object.entries(checklist).map(
          ([sec, items]) =>
            items.length > 0 && (
              <Box
                key={sec}
                sx={{
                  mb: '16px',
                  background: 'var(--ef-karte)',
                  border: `1px solid ${RAND}`,
                  borderRadius: '10px',
                  overflow: 'hidden'
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  sx={{
                    padding: '10px 16px',
                    background: GRAU_HELL,
                    borderBottom: `1px solid ${RAND}`,
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--ef-tinte)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em'
                  }}
                >
                  <span>{SECTION_LABELS[sec]}</span>
                  <span style={{ color: BLAU }}>{items.length}</span>
                </Stack>
                {items.map((item, i) => (
                  <Stack
                    key={item.name}
                    direction="row"
                    alignItems="center"
                    gap="8px"
                    sx={{
                      padding: '9px 16px',
                      borderBottom: i < items.length - 1 ? '1px solid #f0f0f0' : 'none',
                      fontSize: 13,
                      color: 'var(--ef-tinte)'
                    }}
                  >
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: '3px',
                        border: '1.5px solid #bdbdbd',
                        flexShrink: 0
                      }}
                    />
                    {item.name}
                  </Stack>
                ))}
              </Box>
            )
        )}

        <Box
          sx={{
            background: BLAU_HELL,
            borderRadius: '10px',
            padding: '12px 16px',
            fontSize: 12,
            color: 'var(--ef-tinte)',
            mb: '20px',
            lineHeight: 1.5
          }}
        >
          <strong>Hinweis:</strong> Bank-spezifische Anforderungen (Alter, Format, Fristen) werden
          bei der Bank-Auswahl im Easybaufi-Antrag ergänzt. Diese Liste ist nach dem Interview frei
          editierbar.
        </Box>

        <Stack direction="row" gap="10px">
          <Button
            variant="outlined"
            onClick={() => {
              setDone(false);
              setStep(0);
            }}
            sx={{
              flex: 1,
              textTransform: 'none',
              borderColor: RAND,
              color: 'var(--ef-tinte)',
              fontWeight: 600
            }}
          >
            Interview wiederholen
          </Button>
          <Button
            variant="contained"
            disabled={speichern}
            onClick={() => onComplete?.(effState, checklist)}
            sx={{ flex: 2, textTransform: 'none', background: BLAU, fontWeight: 700 }}
          >
            {speichern ? 'Wird übernommen …' : 'Checkliste übernehmen & EasyDocs öffnen'}
          </Button>
        </Stack>
      </Box>
    );
  }

  /* ─── Interview-Ansicht ─── */
  return (
    <Box sx={wrap}>
      {/* Kopfzeile mit Abbrechen */}
      <Stack direction="row" alignItems="center" sx={{ mb: '18px' }}>
        <Box sx={{ flex: 1 }}>
          <Typography as="p" sx={{ fontSize: 17, fontWeight: 700 }}>
            Neuer Antrag
          </Typography>
          <Typography as="p" sx={{ fontSize: 12, color: GRAU_TEXT }}>
            Kurz-Interview zur Checklisten-Erstellung
          </Typography>
        </Box>
        <Box
          component="button"
          type="button"
          onClick={onCancel}
          sx={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 13,
            color: 'var(--ef-text-sehr-leise)',
            textDecoration: 'underline'
          }}
        >
          Abbrechen
        </Box>
      </Stack>

      {/* Stepper */}
      <Stack direction="row" gap="6px" sx={{ mb: '24px' }}>
        {STEPS.map((label, i) => (
          <Box key={label} sx={{ flex: 1 }}>
            <Box
              sx={{
                height: 4,
                borderRadius: '2px',
                background: i <= step ? BLAU : '#eeeeee',
                mb: '6px',
                transition: 'all .2s'
              }}
            />
            <Typography
              as="p"
              sx={{
                fontSize: 10,
                fontWeight: i === step ? 700 : 500,
                color: i === step ? BLAU : i < step ? GRAU_TEXT : '#bdbdbd',
                textAlign: 'center'
              }}
            >
              {label}
              {i > 2 && <span style={{ color: 'var(--ef-text-sehr-leise)' }}> (opt.)</span>}
            </Typography>
          </Box>
        ))}
      </Stack>

      <Box sx={{ minHeight: 340 }}>
        {/* SCHRITT 1: Vorgang */}
        {step === 0 && (
          <Box>
            <Frage
              titel="Was möchten Sie finanzieren?"
              hilfe="Der Vorgangstyp bestimmt die meisten Vorhaben-Unterlagen."
            >
              <Box sx={RASTER_2}>
                {VORGANG_TYPEN.map(([v, label]) => (
                  <OptionCard
                    key={v}
                    // Piktogramm statt des Emojis aus dem Regelwerk (VORGANG_TYPEN
                    // trägt es weiter, wird hier aber nicht mehr angezeigt).
                    icon={<Piktogramm zeichen={v} titel={label} />}
                    title={label}
                    selected={state.vorgang.typ === v}
                    onClick={() => set('vorgang.typ', v)}
                  />
                ))}
              </Box>
            </Frage>

            {state.vorgang.typ === 'neubau' && (
              <Frage
                titel="Wie wird gebaut?"
                hilfe="Beim Bauträger kommt ein notarieller Vertrag samt Freistellung, in Eigenregie einzelne Werkverträge."
              >
                <Stack direction="row" gap="8px">
                  {BAUARTEN.map(([v, label, sub]) => (
                    <OptionCard
                      key={v}
                      title={label}
                      subtitle={sub}
                      selected={state.vorgang.bauart === v}
                      onClick={() => set('vorgang.bauart', v)}
                    />
                  ))}
                </Stack>
              </Frage>
            )}

            <Frage titel="Wie viele Antragsteller?" mb={state.vorgang.atAnzahl === 2 ? 24 : 0}>
              <Stack direction="row" gap="8px">
                <OptionCard
                  title="Einer"
                  selected={state.vorgang.atAnzahl === 1}
                  onClick={() => setAtAnzahl(1)}
                />
                <OptionCard
                  title="Zwei"
                  selected={state.vorgang.atAnzahl === 2}
                  onClick={() => setAtAnzahl(2)}
                />
              </Stack>
            </Frage>

            {state.vorgang.atAnzahl === 2 && (
              <Frage titel="Beziehung der Antragsteller?" mb={0}>
                <Box sx={RASTER_2}>
                  {BEZIEHUNGEN.map(([v, label]) => (
                    <OptionCard
                      key={v}
                      title={label}
                      selected={state.vorgang.beziehung === v}
                      onClick={() => set('vorgang.beziehung', v)}
                    />
                  ))}
                </Box>
              </Frage>
            )}
          </Box>
        )}

        {/* SCHRITT 2: Beschäftigung */}
        {step === 1 && (
          <Box>
            {state.antragsteller.map((at, idx) => (
              <Box key={at.name} sx={{ mb: '20px' }}>
                <Frage titel={`Berufliche Situation — ${at.name}`} mb={0}>
                  <Box sx={RASTER_2}>
                    {BESCHAEFTIGUNGEN.map(([v, label]) => (
                      <OptionCard
                        key={v}
                        title={label}
                        selected={at.beschaeftigung === v}
                        onClick={() => setBeschaeftigung(idx, v)}
                      />
                    ))}
                  </Box>
                </Frage>

                {SELBSTSTAENDIG.includes(at.beschaeftigung) && (
                  <Box sx={{ mt: '10px' }}>
                    <Typography
                      as="p"
                      sx={{ fontSize: 12, fontWeight: 600, color: 'var(--ef-tinte)', mb: '6px' }}
                    >
                      Seit wann selbstständig?
                    </Typography>
                    <Stack direction="row" gap="8px">
                      {SELBSTSTAENDIG_SEIT.map(([v, label]) => (
                        <OptionCard
                          key={v}
                          title={label}
                          selected={at.selbststaendigSeit === v}
                          onClick={() => setAtFeld(idx, 'selbststaendigSeit', v)}
                        />
                      ))}
                    </Stack>
                    {at.selbststaendigSeit === '<2j' && (
                      <Warnung>
                        Bei kurzer Selbstständigkeit verlangen viele Banken zusätzliche Nachweise —
                        Business Plan und Liquiditätsplanung werden ergänzt.
                      </Warnung>
                    )}
                  </Box>
                )}

                {at.beschaeftigung && (
                  <Box sx={{ mt: '10px' }}>
                    <Typography
                      as="p"
                      sx={{ fontSize: 12, fontWeight: 600, color: 'var(--ef-tinte)', mb: '6px' }}
                    >
                      Staatsangehörigkeit?
                    </Typography>
                    <Stack direction="row" gap="8px">
                      {STAATSANGEHOERIGKEITEN.map(([v, label]) => (
                        <OptionCard
                          key={v}
                          title={label}
                          selected={at.staatsangehoerigkeit === v}
                          onClick={() => setAtFeld(idx, 'staatsangehoerigkeit', v)}
                        />
                      ))}
                    </Stack>
                    {at.staatsangehoerigkeit === 'drittstaat' && (
                      <Warnung>
                        Bei Staatsangehörigkeit außerhalb EU/EWR verlangen Banken einen
                        Aufenthaltstitel oder eine Niederlassungserlaubnis — wird ergänzt.
                      </Warnung>
                    )}
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        )}

        {/* SCHRITT 3: Immobilie */}
        {step === 2 && (
          <Box>
            <Frage titel="Immobilientyp?" mb={20}>
              <Box sx={RASTER_2}>
                {IMMOBILIEN_TYPEN.map(([v, label]) => (
                  <OptionCard
                    key={v}
                    title={label}
                    selected={state.immobilie.typ === v}
                    onClick={() => set('immobilie.typ', v)}
                  />
                ))}
              </Box>
            </Frage>

            <Frage titel="Nutzung?" mb={state.immobilie.nutzung === 'miete' ? 20 : 0}>
              <Stack direction="row" gap="8px">
                {NUTZUNGSARTEN.map(([v, label]) => (
                  <OptionCard
                    key={v}
                    title={label}
                    selected={state.immobilie.nutzung === v}
                    onClick={() => set('immobilie.nutzung', v)}
                  />
                ))}
              </Stack>
            </Frage>

            {state.immobilie.nutzung === 'miete' && (
              <Box sx={{ mb: state.vorgang.typ === 'kauf' ? '20px' : 0 }}>
                <Typography
                  as="p"
                  sx={{ fontSize: 13, fontWeight: 600, color: 'var(--ef-tinte)', mb: '6px' }}
                >
                  Bestehende Mietverträge vorhanden?
                </Typography>
                <Stack direction="row" gap="8px">
                  <OptionCard
                    title="Ja"
                    selected={state.immobilie.mietvertrag === true}
                    onClick={() => set('immobilie.mietvertrag', true)}
                  />
                  <OptionCard
                    title="Nein, noch zu vermieten"
                    selected={state.immobilie.mietvertrag === false}
                    onClick={() => set('immobilie.mietvertrag', false)}
                  />
                </Stack>
              </Box>
            )}

            {state.vorgang.typ === 'kauf' && (
              <Frage
                titel="Besondere Kaufpreis-Konstellation?"
                hilfe="Bei Familienverkauf oder einem Kaufpreis unter Verkehrswert prüft die Bank die Werthaltigkeit — dann wird der notarielle Kaufvertrag angefordert."
                mb={0}
              >
                <Stack direction="column" gap="8px">
                  {KAUFPREIS_KONSTELLATIONEN.map(([v, label, sub]) => (
                    <OptionCard
                      key={v}
                      title={label}
                      subtitle={sub}
                      selected={state.immobilie.kaufpreisKonstellation === v}
                      onClick={() => set('immobilie.kaufpreisKonstellation', v)}
                    />
                  ))}
                </Stack>
              </Frage>
            )}
          </Box>
        )}

        {/* SCHRITT 4: Förderung */}
        {step === 3 && (
          <Box>
            <Frage
              titel="Finanzierungs-Spezifika"
              hilfe="Optional — überspringbar, wenn unklar."
              mb={16}
            >
              <Typography
                as="p"
                sx={{ fontSize: 13, fontWeight: 600, color: 'var(--ef-tinte)', mb: '6px' }}
              >
                KfW-Förderung gewünscht?
              </Typography>
              <Box sx={RASTER_2}>
                {KFW_OPTIONEN.map(([v, label]) => (
                  <OptionCard
                    key={v}
                    title={label}
                    selected={state.finanzierung.kfw === v}
                    onClick={() => set('finanzierung.kfw', v)}
                  />
                ))}
              </Box>
            </Frage>

            <Typography as="p" sx={{ fontSize: 13, fontWeight: 600, color: 'var(--ef-tinte)', mb: '2px' }}>
              Woher stammt das Eigenkapital?
            </Typography>
            <Typography as="p" sx={{ fontSize: 11, color: 'var(--ef-text-sehr-leise)', mb: '8px' }}>
              Mehrfachauswahl — jede Quelle braucht eigene Nachweise.
            </Typography>
            <Box sx={{ ...RASTER_2, mb: '16px' }}>
              {EIGENKAPITAL_QUELLEN.map(([v, label]) => {
                const sel = (state.finanzierung.eigenkapital || []).includes(v);

                return (
                  <OptionCard
                    key={v}
                    title={label}
                    selected={sel}
                    onClick={() =>
                      setState((prev) => {
                        const n = JSON.parse(JSON.stringify(prev));
                        const arr = n.finanzierung.eigenkapital || [];
                        n.finanzierung.eigenkapital = arr.includes(v)
                          ? arr.filter((x) => x !== v)
                          : [...arr, v];

                        return n;
                      })
                    }
                  />
                );
              })}
            </Box>

            <Box sx={{ borderTop: '1px solid #f0f0f0', pt: '4px' }}>
              <Toggle
                label="Bestehender Bausparvertrag wird eingebracht"
                value={state.finanzierung.bauspar}
                onChange={(v) => set('finanzierung.bauspar', v)}
              />
              <Toggle
                label="Bestehende Darlehen werden abgelöst"
                hint={
                  gesperrt ? 'Bei Anschluss-/Forward-Finanzierung automatisch aktiv' : undefined
                }
                value={effState.finanzierung.abloesung}
                locked={gesperrt}
                onChange={(v) => set('finanzierung.abloesung', v)}
              />
            </Box>
          </Box>
        )}

        {/* SCHRITT 5: Sonderfälle */}
        {step === 4 && (
          <Box>
            <Typography as="p" sx={{ fontSize: 15, fontWeight: 700, mb: '4px' }}>
              Sonderkonstellationen
            </Typography>
            <Typography as="p" sx={{ fontSize: 12, color: GRAU_TEXT, mb: '14px' }}>
              Optional — aktiviere nur, was zutrifft. Jede Auswahl ergänzt spezielle Unterlagen.
            </Typography>
            {SONDERFAELLE.map(([key, label]) => (
              <Stack
                key={key}
                component="label"
                direction="row"
                alignItems="center"
                gap="10px"
                onClick={() => set(`sonder.${key}`, !state.sonder[key])}
                sx={{ py: '9px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
              >
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: '5px',
                    flexShrink: 0,
                    border: `2px solid ${state.sonder[key] ? BLAU : '#bdbdbd'}`,
                    background: state.sonder[key] ? BLAU : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 800
                  }}
                >
                  {state.sonder[key] ? '✓' : ''}
                </Box>
                <Typography as="span" sx={{ fontSize: 13, color: 'var(--ef-tinte)' }}>
                  {label}
                </Typography>
              </Stack>
            ))}
          </Box>
        )}
      </Box>

      {/* Live-Vorschau-Zähler */}
      <Stack
        direction="row"
        alignItems="center"
        gap="8px"
        flexWrap="wrap"
        sx={{
          mt: '16px',
          padding: '10px 14px',
          background: GRAU_HELL,
          borderRadius: '8px',
          fontSize: 12,
          color: GRAU_TEXT
        }}
      >
        {/* Klemmbrett-Motiv des Biber-Sets (public/biber-icons/klemmbrett.png) */}
        <BiberIcon zeichen="📋" groesse={14} alt="Checkliste" />
        Aktuelle Checkliste: <strong style={{ color: BLAU }}>{totalItems} Dokumente</strong>
        {Object.entries(checklist)
          .filter(([, a]) => a.length)
          .map(([sec, a]) => (
            <Box
              key={sec}
              sx={{
                fontSize: 11,
                padding: '1px 7px',
                borderRadius: '99px',
                background: 'var(--ef-karte)',
                border: `1px solid ${RAND}`,
                color: GRAU_TEXT
              }}
            >
              {SECTION_LABELS[sec]} {a.length}
            </Box>
          ))}
      </Stack>

      {/* Footer-Navigation */}
      <Stack direction="row" gap="10px" sx={{ mt: '20px' }}>
        {step > 0 && (
          <Button
            variant="outlined"
            onClick={() => setStep((s) => s - 1)}
            sx={{ textTransform: 'none', borderColor: RAND, color: 'var(--ef-tinte)', fontWeight: 600 }}
          >
            Zurück
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        {step < STEPS.length - 1 ? (
          <Button
            variant="contained"
            disabled={!canNext()}
            onClick={() => canNext() && setStep((s) => s + 1)}
            sx={{ textTransform: 'none', background: BLAU, fontWeight: 700, px: '28px' }}
          >
            Weiter
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={() => setDone(true)}
            sx={{ textTransform: 'none', background: BLAU, fontWeight: 700, px: '28px' }}
          >
            Checkliste erstellen ({totalItems})
          </Button>
        )}
      </Stack>

      {/* Skip-Hinweis bei optionalen Schritten */}
      {step >= 3 && (
        <Box sx={{ textAlign: 'center', mt: '10px' }}>
          <Box
            component="button"
            type="button"
            onClick={() => (step < STEPS.length - 1 ? setStep((s) => s + 1) : setDone(true))}
            sx={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 12,
              color: 'var(--ef-text-sehr-leise)',
              textDecoration: 'underline'
            }}
          >
            Diesen Schritt überspringen
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default OnboardingInterview;

// ─────────────────────────────────────────────────────────────────────────────
// Gemeinsame Bausteine „Analyse & Berechnung" — Klassik-Darlehenserfassung
// (DarlehenAnalyseKlassik) UND Pro-Darlehenskarte (DarlehenEditor) nutzen
// dieselben Teile (Martin 01.10.2026: „klassik und pro").
// Reine Darstellung: gerechnet wird ausschliesslich in darlehenLive().
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { euro2 } from '@/pro/nativ/proAnalyseRechnen';
import { InfoTip } from './BilanzBausteine';
import { FELDHERKUNFT, HerkunftMarke } from './feldHerkunft';

const MONO = "'IBM Plex Mono', ui-monospace, monospace";

// ── Darstellung „Zonen + Herkunft-Filter" (Martin 30.09.2026, Vorschlag A mit
// Filter aus Vorschlag B) ─────────────────────────────────────────────────────
//  • Links die Eingaben (weiss, gestrichelt solange offen), rechts die blau
//    getoente Ergebnis-Zone — die FLAECHE zeigt, ob man tippen muss.
//  • Eine Herkunfts-Marke erscheint nur, wenn sie vom Standard der Zone
//    abweicht (Eingabe = erfasst/offen, Ergebnis = live): EP2, EasyDocs,
//    Manuell, Demo.
//  • Die Legende ist zugleich Filter: Klick hebt alle Felder dieser Herkunft
//    hervor und blendet die uebrigen ab.

/** ISO-Datum → TT.MM.JJJJ; alles andere unveraendert (z. B. „–"). */
export const datumDe = (iso) =>
  /^\d{4}-\d{2}-\d{2}/.test(String(iso ?? ''))
    ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`
    : iso || '–';

export const zahlDe = (n, stellen) =>
  Number(n).toLocaleString('de-DE', {
    minimumFractionDigits: stellen,
    maximumFractionDigits: stellen
  });

// Hebt Felder der gefilterten Herkunft hervor, blendet die uebrigen ab.
export function filterStil(filter, herkunft) {
  if (!filter) return {};
  if (filter === herkunft) {
    return {
      outline: '3px solid rgba(1, 119, 179, 0.4)',
      outlineOffset: '4px',
      borderRadius: '10px'
    };
  }

  return { opacity: 0.3 };
}

export const ZONEN_STANDARD = { eingabe: ['eb', 'erfasst'], ergebnis: ['live'] };

/** Eingabefeld der linken Zone: Label ueber dem Feld, 44 px hoch, 16 px Schrift. */
export function EingabeFeld({
  id,
  label,
  wert,
  typ = 'zahl',
  einheit,
  platzhalter,
  info,
  herkunft,
  filter,
  onCommit
}) {
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  const istZahl = typ === 'zahl';
  const offen = herkunft === 'eb';
  const rahmen = FELDHERKUNFT[herkunft]?.feldRahmen;
  const zeigeMarke = !ZONEN_STANDARD.eingabe.includes(herkunft);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        transition: 'opacity .15s',
        ...filterStil(filter, herkunft)
      }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        minHeight={22}>
        <Typography
          component="label"
          htmlFor={id}
          fontSize={13.5}
          fontWeight={500}
          color="var(--ef-tinte)">
          {label}
          <InfoTip text={info} />
        </Typography>
        {zeigeMarke ? <HerkunftMarke art={herkunft} /> : null}
      </Stack>
      <TextField
        id={id}
        size="small"
        fullWidth
        value={typ === 'datum' ? String(entwurf ?? '').slice(0, 10) : (entwurf ?? '')}
        placeholder={platzhalter}
        type={typ === 'datum' ? 'date' : istZahl ? 'number' : 'text'}
        InputProps={{
          endAdornment: einheit ? (
            <InputAdornment position="end">
              <Typography fontSize={14} color="var(--ef-text-leise)">
                {einheit}
              </Typography>
            </InputAdornment>
          ) : undefined
        }}
        sx={{
          '& .MuiInputBase-root': {
            height: 44,
            fontSize: 16,
            bgcolor: 'var(--ef-feld)',
            borderRadius: '8px'
          },
          '& input::placeholder': { color: 'var(--ef-text-leise)', opacity: 1 },
          ...(offen || rahmen
            ? {
                '& fieldset': {
                  borderStyle: rahmen?.art ?? 'dashed',
                  borderWidth: rahmen?.art === 'solid' ? 2 : 1.5,
                  borderColor: rahmen?.art === 'solid' ? rahmen.farbe : '#7fbde0'
                }
              }
            : {})
        }}
        onChange={(e) => setEntwurf(e.target.value)}
        onBlur={() => {
          const alt = typ === 'datum' ? String(wert ?? '').slice(0, 10) : (wert ?? '');
          if (String(entwurf ?? '') === String(alt ?? '')) return;
          if (entwurf === '' || entwurf === null || entwurf === undefined)
            return onCommit(undefined);
          onCommit(istZahl ? Number(entwurf) : entwurf);
        }}
      />
    </Box>
  );
}

/** Kachel der blauen Ergebnis-Zone. `gross` = Kennzahl in der Kopfreihe. */
export function ErgebnisKachel({
  label,
  wert,
  herkunft = 'live',
  info,
  unter,
  gross,
  mono,
  leer,
  filter
}) {
  const zeigeMarke = !ZONEN_STANDARD.ergebnis.includes(herkunft);

  return (
    <Box
      sx={{
        bgcolor: 'var(--ef-karte)',
        border: '1px solid var(--ef-marke-rand)',
        borderRadius: '10px',
        p: gross ? '14px 16px' : '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        minWidth: 0,
        transition: 'opacity .15s',
        ...filterStil(filter, herkunft)
      }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
        <Typography fontSize={13.5} fontWeight={500} color="var(--ef-text-leise)" lineHeight="20px">
          {label}
          <InfoTip text={info} />
        </Typography>
        {zeigeMarke ? <HerkunftMarke art={herkunft} /> : null}
      </Stack>
      <Typography
        fontSize={gross ? 22 : 19}
        lineHeight={gross ? '30px' : '26px'}
        fontWeight={600}
        fontFamily={mono ? MONO : undefined}
        color={leer ? 'var(--ef-text-leise)' : gross ? 'var(--ef-marke)' : 'var(--ef-tinte)'}
        sx={{
          fontVariantNumeric: 'tabular-nums',
          ...(gross ? { whiteSpace: 'nowrap' } : { overflowWrap: 'anywhere' })
        }}>
        {wert}
      </Typography>
      {unter ? (
        <Typography fontSize={13.5} color="var(--ef-text-leise)" lineHeight="19px">
          {unter}
        </Typography>
      ) : null}
    </Box>
  );
}

/** ISO-Datum + n Monate → ISO-Datum (für die Anzeige des Ablösetermins). */
export function monatZuDatum(bindStart, m) {
  const s = String(bindStart ?? '');
  if (!/^\d{4}-\d{2}/.test(s) || !Number.isFinite(Number(m))) return '';
  const y = Number(s.slice(0, 4));
  const mo = Number(s.slice(5, 7)) - 1 + Number(m);
  const tag = s.slice(8, 10) || '01';
  const jj = y + Math.floor(mo / 12);
  const mm = ((mo % 12) + 12) % 12;

  return `${jj}-${String(mm + 1).padStart(2, '0')}-${tag}`;
}

/** 'JJJJ-MM' (input type=month) → Monat ab Zinsbindungsbeginn, sonst null. */
export function datumZuMonat(bindStart, jjjjmm) {
  const s = String(bindStart ?? '');
  const z = String(jjjjmm ?? '');
  if (!/^\d{4}-\d{2}/.test(s) || !/^\d{4}-\d{2}/.test(z)) return null;

  return (
    (Number(z.slice(0, 4)) - Number(s.slice(0, 4))) * 12 +
    (Number(z.slice(5, 7)) - Number(s.slice(5, 7)))
  );
}

const HEUTE_FARBE = '#0177b3';
const STREIFEN = (b) =>
  `repeating-linear-gradient(135deg, rgba(255,255,255,.45) 0 ${b}px, transparent ${b}px ${2 * b}px)`;

/**
 * Zeitachse Beginn → Heute → Bindungsende (→ Ablösung) → Laufzeitende.
 * Balken proportional in Monaten; die Stationen stehen darunter als Liste,
 * damit sich Beschriftungen bei nahen Terminen nie überlagern.
 *
 * Martin 01.10.2026: „noch nicht deutlich was heute sein soll" — Heute trägt
 * jetzt ein Fähnchen über dem Balken plus Punkt auf dem Balken, der
 * vergangene Teil ist grau gestreift, eine Legende benennt die Abschnitte und
 * die Heute-Station ist in der Liste hervorgehoben.
 */
export function Zeitachse({ live }) {
  const gesamt = Math.max(
    live.monateLaufzeitLive || live.monateLaufzeit || 0,
    live.monateBindung || 0,
    live.mPast || 0,
    live.monateAbloese || 0
  );
  if (!live.bindStart || gesamt <= 0) {
    return (
      <Typography fontSize={13.5} color="var(--ef-text-leise)">
        Die Zeitachse erscheint, sobald ein (auch abgeleiteter) Zinsbindungsbeginn vorliegt.
      </Typography>
    );
  }

  const anteil = (m) => Math.min(100, Math.max(0, (m / gesamt) * 100));
  const pct = (m) => `${anteil(m)}%`;
  const heute = Math.min(live.mPast, gesamt);
  const bindung = Math.min(live.monateBindung || 0, gesamt);
  const rel = (m) => {
    const d = m - live.mPast;
    if (d === 0) return 'jetzt';
    const betrag = Math.abs(d);
    const jahre = Math.floor(betrag / 12);
    const rest = betrag % 12;
    const text = betrag < 24 ? `${betrag} M` : rest ? `${jahre} J ${rest} M` : `${jahre} J`;

    return d > 0 ? `in ${text}` : `vor ${text}`;
  };
  const heuteIso = new Date().toISOString().slice(0, 10);
  // Fähnchen am Rand nicht über die Karte hinausragen lassen
  const fahne =
    anteil(heute) < 12
      ? 'translateX(-6px)'
      : anteil(heute) > 88
        ? 'translateX(calc(-100% + 6px))'
        : 'translateX(-50%)';

  const stationen = [
    { key: 'beginn', label: 'Zinsbindungsbeginn', datum: live.bindStart, m: 0 },
    { key: 'heute', label: 'Heute', datum: heuteIso, m: live.mPast, heute: true },
    {
      key: 'bindung',
      label: 'Zinsbindungsende',
      datum: live.zinsbindungBis,
      m: live.monateBindung
    },
    ...(live.monateAbloese
      ? [
          {
            key: 'abloese',
            label: live.monateAbloeseAbgeleitet ? 'Ablösung (abgeleitet)' : 'Ablösung',
            datum: monatZuDatum(live.bindStart, live.monateAbloese),
            m: live.monateAbloese,
            farbe: '#d97706',
            blitz: true
          }
        ]
      : []),
    {
      key: 'ende',
      label: 'Laufzeitende (live)',
      datum: live.laufzeitendeLive || live.laufzeitende,
      m: live.monateLaufzeitLive || live.monateLaufzeit
    }
  ].sort((x, y) => x.m - y.m);

  return (
    <Box>
      <Box
        position="relative"
        height={56}
        role="img"
        aria-label={`Zeitachse: heute ${datumDe(heuteIso)}, Monat ${live.mPast} seit Zinsbindungsbeginn, noch ${Math.max(0, bindung - heute)} Monate bis Bindungsende`}>
        {/* Fähnchen „Heute" über dem Balken */}
        <Box
          position="absolute"
          left={pct(heute)}
          top={0}
          sx={{ transform: fahne, whiteSpace: 'nowrap' }}>
          <Box
            sx={{
              px: 1,
              py: '2px',
              borderRadius: '6px',
              bgcolor: HEUTE_FARBE,
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              lineHeight: '18px',
              boxShadow: '0 1px 3px rgba(1, 119, 179, .35)'
            }}>
            Heute · {datumDe(heuteIso)}
          </Box>
        </Box>
        {/* Grundbalken = gesamte Laufzeit */}
        <Box
          position="absolute"
          left={0}
          right={0}
          top={32}
          height={14}
          borderRadius="7px"
          bgcolor="var(--ef-flaeche-stark)"
        />
        {/* vergangen: grau gestreift */}
        <Box
          position="absolute"
          left={0}
          width={pct(heute)}
          top={32}
          height={14}
          borderRadius="7px 0 0 7px"
          sx={{ backgroundColor: '#9fb3c4', backgroundImage: STREIFEN(4) }}
        />
        {/* Restzinsbindung: heute → Zinsbindungsende */}
        {bindung > heute ? (
          <Box
            position="absolute"
            left={pct(heute)}
            width={`calc(${pct(bindung)} - ${pct(heute)})`}
            top={32}
            height={14}
            bgcolor="#8cc4e3"
          />
        ) : null}
        {/* übrige Stationen als feine Ticks */}
        {stationen
          .filter((st) => !st.heute && st.key !== 'abloese')
          .map((st) => (
            <Box
              key={st.key}
              position="absolute"
              left={pct(st.m)}
              top={29}
              width={2}
              height={20}
              ml="-1px"
              borderRadius="1px"
              bgcolor="var(--ef-tinte)"
              sx={{ opacity: 0.55 }}
            />
          ))}
        {/* Ablösung als Blitz */}
        {live.monateAbloese ? (
          <Box
            position="absolute"
            left={pct(live.monateAbloese)}
            top={30}
            ml="-8px"
            width={16}
            height={18}
            display="grid"
            sx={{ placeItems: 'center', color: '#d97706' }}>
            <Icon icon="tabler:bolt-filled" width={16} />
          </Box>
        ) : null}
        {/* Heute: Linie vom Fähnchen + Punkt auf dem Balken */}
        <Box
          position="absolute"
          left={pct(heute)}
          top={20}
          width={2}
          height={34}
          ml="-1px"
          bgcolor={HEUTE_FARBE}
        />
        <Box
          position="absolute"
          left={pct(heute)}
          top={32}
          width={14}
          height={14}
          ml="-7px"
          borderRadius="50%"
          bgcolor="#fff"
          border={`3px solid ${HEUTE_FARBE}`}
        />
      </Box>

      {/* Legende der Abschnitte */}
      <Stack direction="row" gap={2} flexWrap="wrap" mt={0.5} mb={1.25}>
        {[
          { text: 'vergangen', sx: { backgroundColor: '#9fb3c4', backgroundImage: STREIFEN(3) } },
          { text: 'Restzinsbindung', sx: { bgcolor: '#8cc4e3' } },
          { text: 'nach Zinsbindung', sx: { bgcolor: 'var(--ef-flaeche-stark)' } }
        ].map((l) => (
          <Stack key={l.text} direction="row" alignItems="center" gap={0.75}>
            <Box width={18} height={8} borderRadius="4px" sx={l.sx} />
            <Typography fontSize={12} color="var(--ef-text-leise)">
              {l.text}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Box
        display="grid"
        gap="10px 16px"
        sx={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        {stationen.map((st) => (
          <Box
            key={st.key}
            sx={{
              minWidth: 0,
              pl: 1.25,
              py: st.heute ? 0.75 : 0.25,
              pr: st.heute ? 1 : 0,
              borderLeft: `${st.heute ? 3 : 2}px solid ${
                st.heute ? HEUTE_FARBE : st.farbe || 'var(--ef-rahmen-stark)'
              }`,
              borderRadius: st.heute ? '0 8px 8px 0' : 0,
              bgcolor: st.heute ? 'var(--ef-ton-blau)' : 'transparent'
            }}>
            <Typography
              fontSize={13}
              fontWeight={st.heute ? 700 : 500}
              color={st.heute ? HEUTE_FARBE : 'var(--ef-text-leise)'}
              display="flex"
              alignItems="center"
              gap={0.5}>
              {st.blitz ? <Icon icon="tabler:bolt" width={13} color="#d97706" /> : null}
              {st.heute ? <Icon icon="tabler:map-pin-filled" width={13} /> : null}
              {st.label}
            </Typography>
            <Typography
              fontSize={15}
              fontWeight={st.heute ? 700 : 600}
              color="var(--ef-tinte)"
              sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {st.datum ? datumDe(st.datum) : `Monat ${st.m}`}
              {!st.heute ? (
                <Box
                  component="span"
                  fontSize={13}
                  fontWeight={400}
                  color="var(--ef-text-leise)"
                  ml={0.75}>
                  {rel(st.m)}
                </Box>
              ) : null}
            </Typography>
            {st.heute ? (
              <Typography fontSize={12} color="var(--ef-text-leise)">
                Monat {live.mPast} seit Zinsbindungsbeginn
              </Typography>
            ) : null}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** Legende = Filter: Marke + Anzahl je Herkunft, Klick hebt hervor. */
export function HerkunftFilter({ zaehler, filter, setFilter }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1}
      flexWrap="wrap"
      p="10px 12px"
      borderRadius="10px"
      bgcolor="var(--ef-flaeche)">
      <Typography fontSize={13.5} fontWeight={700} color="var(--ef-text-leise)" mr={0.5}>
        Herkunft filtern
      </Typography>
      {Object.keys(FELDHERKUNFT).map((art) => {
        const n = zaehler[art] || 0;
        const aktiv = filter === art;

        return (
          <Box
            key={art}
            component="button"
            type="button"
            disabled={n === 0}
            aria-pressed={aktiv}
            title={`${FELDHERKUNFT[art].label} = ${FELDHERKUNFT[art].hinweis}`}
            onClick={() => setFilter(aktiv ? null : art)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              height: 36,
              pl: '5px',
              pr: '10px',
              borderRadius: '999px',
              border: aktiv ? '2px solid #0177b3' : '1px solid var(--ef-rahmen-stark)',
              bgcolor: 'var(--ef-karte)',
              font: 'inherit',
              cursor: n === 0 ? 'default' : 'pointer',
              opacity: n === 0 ? 0.45 : filter && !aktiv ? 0.6 : 1,
              '& > span': { pointerEvents: 'none' }
            }}>
            <HerkunftMarke art={art} titel="" />
            <Typography component="span" fontSize={13.5} fontWeight={600} color="var(--ef-tinte)">
              {n}
            </Typography>
          </Box>
        );
      })}
      {filter ? (
        <Button
          size="small"
          onClick={() => setFilter(null)}
          sx={{ textTransform: 'none', fontWeight: 600, ml: 0.5 }}>
          Alle zeigen
        </Button>
      ) : (
        <Typography fontSize={13.5} color="var(--ef-text-leise)" ml={0.5}>
          Herkunft anklicken, um die Felder hervorzuheben.
        </Typography>
      )}
    </Stack>
  );
}

/**
 * Zeitachse in eigener Karte. „jetzt ergänzen" öffnet die Eingabe DIREKT in
 * der Karte (Monat/Jahr oder „Zum Zinsbindungsende") und schreibt über
 * `onAbloeseSetzen(monat)`. Martin 01.10.2026: der frühere Link setzte nur den
 * Fokus auf ein Feld weiter unten und wirkte dadurch wirkungslos. Ohne
 * Callback bleibt als Rückfall der Sprung ins Feld (scrollen + hervorheben).
 */
export function ZeitachseKarte({ live, abloeseFehlt, abloeseFeldId, onAbloeseSetzen }) {
  const [offen, setOffen] = React.useState(false);
  const [wert, setWert] = React.useState('');

  const zumFeld = () => {
    const el = document.getElementById(abloeseFeldId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus({ preventScroll: true });
    const rahmen = el.closest('.MuiInputBase-root');
    if (rahmen) {
      rahmen.style.transition = 'box-shadow .2s';
      rahmen.style.boxShadow = '0 0 0 3px rgba(217, 119, 6, .45)';
      setTimeout(() => {
        rahmen.style.boxShadow = '';
      }, 1800);
    }
  };

  const monat = datumZuMonat(live.bindStart, wert);
  const ungueltig = Boolean(wert) && (monat == null || monat < 0);
  const uebernehmen = (m) => {
    if (m == null || m < 0) return;
    onAbloeseSetzen(m);
    setOffen(false);
    setWert('');
  };

  return (
    <Box
      border="1px solid var(--ef-rahmen)"
      borderRadius="12px"
      p={{ xs: '14px', md: '16px 20px' }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        flexWrap="wrap"
        mb={1.25}>
        <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)">
          Zeitachse Darlehen
        </Typography>
        {abloeseFehlt && !offen ? (
          <Typography fontSize={13.5} color="var(--ef-text-leise)">
            Ablösetermin nicht gesetzt —{' '}
            <Box
              component="button"
              type="button"
              onClick={() => (onAbloeseSetzen ? setOffen(true) : zumFeld())}
              sx={{
                p: 0,
                border: 0,
                background: 'none',
                cursor: 'pointer',
                font: 'inherit',
                color: 'var(--ef-marke, #0177b3)',
                fontWeight: 600,
                '&:hover': { textDecoration: 'underline' }
              }}>
              jetzt ergänzen
            </Box>
          </Typography>
        ) : null}
      </Stack>

      {offen ? (
        <Stack
          direction="row"
          alignItems="center"
          gap={1.25}
          flexWrap="wrap"
          mb={1.5}
          p={1.25}
          borderRadius="8px"
          bgcolor="var(--ef-ton-orange)"
          border="1px solid #fed7aa">
          <Icon icon="tabler:bolt" width={16} color="#d97706" />
          <Typography fontSize={13.5} fontWeight={600} color="var(--ef-tinte)">
            Ablösung zum
          </Typography>
          <TextField
            size="small"
            type="month"
            value={wert}
            autoFocus
            onChange={(e) => setWert(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !ungueltig) uebernehmen(monat);
              if (e.key === 'Escape') setOffen(false);
            }}
            error={ungueltig}
            helperText={ungueltig ? 'liegt vor dem Zinsbindungsbeginn' : undefined}
            inputProps={{ 'aria-label': 'Ablösetermin (Monat und Jahr)' }}
            sx={{ width: 170, '& .MuiInputBase-root': { bgcolor: 'var(--ef-feld)' } }}
          />
          <Button
            size="small"
            variant="contained"
            disabled={!wert || ungueltig}
            onClick={() => uebernehmen(monat)}
            sx={{ boxShadow: 'none' }}>
            Übernehmen
          </Button>
          {live.monateBindung ? (
            <Button size="small" variant="outlined" onClick={() => uebernehmen(live.monateBindung)}>
              Zum Zinsbindungsende
            </Button>
          ) : null}
          <Button size="small" color="secondary" onClick={() => setOffen(false)}>
            Abbrechen
          </Button>
          {wert && !ungueltig ? (
            <Typography fontSize={12} color="var(--ef-text-leise)" width="100%">
              = Monat {monat} ab Zinsbindungsbeginn
            </Typography>
          ) : null}
        </Stack>
      ) : null}

      <Zeitachse live={live} />
    </Box>
  );
}

/** Linke Zone: Eingaben mit Fortschritt („n von m ergänzt“). */
export function EingabeZone({ ergaenzt, gesamt, untertitel, children }) {
  return (
    <Box
      border="1px solid var(--ef-rahmen)"
      borderRadius="12px"
      p="16px 18px"
      display="flex"
      flexDirection="column"
      gap="16px">
      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography fontSize={16} fontWeight={700} color="var(--ef-tinte)">
            Eingaben
          </Typography>
          <Typography fontSize={13.5} fontWeight={600} color="var(--ef-marke)">
            {ergaenzt} von {gesamt} ergänzt
          </Typography>
        </Stack>
        <Box mt={0.75} height={6} borderRadius="3px" bgcolor="var(--ef-ton-blau)">
          <Box
            height={6}
            borderRadius="3px"
            bgcolor="#0177b3"
            width={`${Math.max(3, (ergaenzt / Math.max(1, gesamt)) * 100)}%`}
          />
        </Box>
        <Typography fontSize={13.5} color="var(--ef-text-leise)" mt={0.75}>
          {untertitel}
        </Typography>
      </Box>
      <Box
        display="grid"
        gap="16px 14px"
        sx={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
        {children}
      </Box>
    </Box>
  );
}

/** Herkunft der Ergebniskacheln in Kachel-Reihenfolge (fuer Filter-Zaehler). */
export const ergebnisHerkunftArten = (hk) => [
  'live', // Restschuld heute
  'live', // Akt. Tilgungssatz
  hk.bindBis,
  hk.beginn,
  'live', // Laufzeit
  'live', // Laufzeitende
  'live', // Vergangene Monate
  'live', // Bis Bindungsende
  'live', // Bis Ablösemonat
  'live', // § 489
  hk.rsAbloese
];

/**
 * Rechte Zone: Live-Ergebnisse (blau getoent). Rechnet nichts selbst — liest
 * nur darlehenLive()-Werte. hk = { bindBis, beginn, rsAbloese }.
 */
export function ErgebnisZone({ live, hk, filter, beginnWegText, restschuldUnter }) {
  const monateBisBindung = Math.max(0, live.monateBindung - live.mPast);
  const monateBisAbloese = Math.max(0, live.monateAbloese - live.mPast);
  const par489 = live.par489Moeglich;
  const abloeseFehlt = !live.monateAbloese && live.restschuldAbloeseQuelle !== 'erfasst';
  // Der aktuelle Tilgungssatz bezieht sich auf die AKTUELLE Restschuld und
  // steigt gegen Laufzeitende steil an — der Untertitel nennt deshalb den
  // Anfangswert und die Restmonate mit.
  const restMonate = Math.max(0, (live.monateLaufzeitLive || 0) - live.mPast);
  const tilgungUnter = [
    'auf die aktuelle Restschuld',
    live.tilgungssatzStart != null ? `anfangs ${zahlDe(live.tilgungssatzStart, 2)} %` : null,
    live.tilgungssatzAktuell != null && restMonate > 0 && restMonate <= 60
      ? `hoch, weil in ${restMonate} M getilgt`
      : null
  ]
    .filter(Boolean)
    .join(' · ');
  const kachelRaster = {
    display: 'grid',
    gap: '12px',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))'
  };

  return (
    <Box
      border="1px solid var(--ef-marke-rand)"
      borderRadius="12px"
      p="16px 18px"
      bgcolor="var(--ef-marke-ton)"
      display="flex"
      flexDirection="column"
      gap="12px">
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        flexWrap="wrap">
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography fontSize={16} fontWeight={700} color="var(--ef-tinte)">
            Ergebnisse
          </Typography>
          <HerkunftMarke art="live" />
        </Stack>
        <Typography fontSize={13.5} color="var(--ef-text-leise)">
          Marke nur, wenn ein Wert nicht live berechnet ist
        </Typography>
      </Stack>
      <Box
        display="grid"
        gap="12px"
        sx={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        <ErgebnisKachel
          gross
          mono
          filter={filter}
          label="Restschuld heute (live)"
          wert={euro2(live.rsTheoretisch)}
          unter={restschuldUnter ?? `nach ${live.mPast} vergangenen Monaten`}
          info="Live aus dem Tilgungsverlauf berechnet. Die oben erfasste aktuelle Restschuld bleibt führend — die Differenz zeigt Sondertilgungen."
        />
        <ErgebnisKachel
          gross
          filter={filter}
          label="Akt. Tilgungssatz"
          wert={live.tilgungssatzAktuell != null ? `${zahlDe(live.tilgungssatzAktuell, 3)} %` : '–'}
          leer={live.tilgungssatzAktuell == null}
          unter={tilgungUnter}
          info="Tilgungsanteil der aktuellen Rate bezogen auf die AKTUELLE Restschuld — steigt bei Annuitätendarlehen über die Laufzeit, weil der Zinsanteil sinkt. Immer live berechnet aus Rate, Sollzins und aktueller Restschuld."
        />
        <ErgebnisKachel
          gross
          filter={filter}
          herkunft={hk.bindBis}
          label="Zinsbindung bis"
          wert={datumDe(live.zinsbindungBis)}
          leer={!live.zinsbindungBis}
          unter={`noch ${monateBisBindung} Monate`}
          info="Aus dem bestätigten Zinsbindungsbeginn + Zinsbindung abgeleitet; ein per EP2 gelieferter Vertragswert bleibt führend."
        />
      </Box>
      <Box sx={kachelRaster}>
        <ErgebnisKachel
          filter={filter}
          herkunft={hk.beginn}
          label="Beginn (abgeleitet)"
          wert={datumDe(live.bindStart)}
          leer={!live.bindStart}
          info={`Zinsbindungsbeginn, mit dem alle Live-Werte rechnen — ${
            beginnWegText
          }. Ein erfasster bzw. von der Bank bestätigter Beginn (Feld links) bleibt führend.`}
        />
        <ErgebnisKachel
          filter={filter}
          label="Laufzeit (berechnet)"
          wert={
            live.monateLaufzeitLive
              ? `${(Math.round((live.monateLaufzeitLive / 12) * 10) / 10).toLocaleString('de-DE')} J. · ${live.monateLaufzeitLive} M`
              : '–'
          }
          leer={!live.monateLaufzeitLive}
          info="Gesamtlaufzeit bis zur Volltilgung — live aus dem Tilgungsverlauf: vergangene Monate plus Restmonate, bis die aktuelle Restschuld mit Rate und Sollzins getilgt ist."
        />
        <ErgebnisKachel
          filter={filter}
          label="Laufzeitende (live)"
          wert={datumDe(live.laufzeitendeLive || live.laufzeitende)}
          leer={!(live.laufzeitendeLive || live.laufzeitende)}
          info="Das Vertrags-Laufzeitende ist kalkulatorisch — Sondertilgungen verändern es. Der Live-Wert rechnet ab heute mit der aktuellen Restschuld bis zur Volltilgung; weicht die erfasste Restschuld ab, verschiebt er sich."
        />
        <ErgebnisKachel
          filter={filter}
          label="Vergangene Monate"
          wert={`${live.mPast} M`}
          info="Bereits vergangene Monate seit Darlehens-/Zinsbindungsbeginn (m_past) — automatisch aus dem (auch hergeleiteten) Zinsbindungsbeginn bis heute."
        />
        <ErgebnisKachel
          filter={filter}
          label="Bis Bindungsende"
          wert={`${monateBisBindung} M`}
          info="Verbleibende Monate der Sollzinsbindung — Zeitfenster bis zur Anschlussfinanzierung."
        />
        <ErgebnisKachel
          filter={filter}
          label="§ 489 Sonderkündigung"
          wert={par489 ? 'möglich' : 'entfällt'}
          unter={par489 ? 'Zinsbindung über 10 Jahre' : 'Zinsbindung bis 10 Jahre'}
          info="§ 489 Abs. 1 Nr. 2 BGB: Bei mehr als 10 Jahren Zinsbindung ist das Darlehen 10 Jahre nach vollständigem Empfang mit 6 Monaten Frist OHNE Vorfälligkeitsentschädigung kündbar."
        />
        <ErgebnisKachel
          filter={filter}
          label="Bis Ablösemonat"
          wert={live.monateAbloese ? `${monateBisAbloese} M` : '–'}
          leer={!live.monateAbloese}
          unter={live.monateAbloese ? null : 'wartet auf Ablösemonat'}
          info="Verbleibende Monate von heute bis zum gewählten Ablösemonat."
        />
        <ErgebnisKachel
          filter={filter}
          mono
          herkunft={hk.rsAbloese}
          label="Restschuld z. Ablösetermin"
          wert={
            live.monateAbloese || live.restschuldAbloeseQuelle === 'erfasst'
              ? euro2(live.restschuldAbloese)
              : '–'
          }
          leer={abloeseFehlt}
          unter={abloeseFehlt ? 'wartet auf Ablösemonat' : null}
          info="Restschuld zum Ablösemonat — Basis für Vorfälligkeit und Anschlussfinanzierung. Ein oben erfasster Vertragswert (Restschuld zum Ablösetermin) bleibt führend, sonst live berechnet."
        />
      </Box>
    </Box>
  );
}

/** Zwei Zonen nebeneinander (ab lg), darunter untereinander. */
export function ZonenRaster({ children }) {
  return (
    <Box
      display="grid"
      gap="18px"
      alignItems="start"
      sx={{ gridTemplateColumns: { xs: '1fr', lg: 'minmax(340px, 5fr) 7fr' } }}>
      {children}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ModulKopf — der eine Seitenkopf für alle Module der EasyFin-Suite.
//
// Vorher trug jedes Modul eine eigene Kopie: mal ein blaues Verlaufsband, mal
// eine nackte Überschrift, mal gar keinen Kopf. Seit 18.08.2026 laufen alle
// Module über diese Datei — ein Designwechsel ist deshalb ein Umbau NUR hier,
// die Aufrufstellen bleiben unangetastet.
//
// ── Biberband (Martin, 18.08.2026) ──────────────────────────────────────────
// „jedes modul soll einen solchen Biberheader bekommen … wie die Header in
// Kredithaus24 auf der neuen Website" und „button ins bild integrieren, sodass
// sie sich überlappen".
//
// Der Kopf ist jetzt ein Vollbreiten-Markenband: Hintergrund ist eine je Modul
// erzeugte Grafik (Google AI Studio, `scripts/modulHeaderGrafik.mjs`), darüber
// liegt ein Leseschleier von links, und darauf sitzen Titel, Chips, Aktionen
// und Reiter — die Bedienelemente überlappen das Motiv bewusst.
//
// Der MODULNAME steckt seit 18.08.2026 in der Grafik (Martin: „das wort EasyBiz
// EasyBaufi EasyKredit mit im bild designen lassen"). Der Kopf blendet seinen
// eigenen Titel deshalb aus, solange ein Bild geladen ist — sonst stünde der
// Name doppelt. Fehlt das Bild, schreibt er ihn wieder selbst.
// Alles andere (Untertitel, Chips, Knöpfe, Reiter) bleibt HTML.
//
// Zwei Bildwelten liegen vor, umschaltbar über VARIANTE eine Zeile weiter unten:
//   'v1' — schmales Band, Biber freigestellt auf Markenblau (Standard)
//   'v2' — fotorealistische Szene wie kredithaus24.com, deutlich höher
//
// Fehlt für ein Modul die Grafik, blendet sich das Bild still aus und der
// Blauverlauf trägt das Band allein — der Kopf bricht also nie.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Stack, Tab, Tabs, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import { leistenLage } from './leistenLage';

/** Marken-Blau der Suite — identisch zu SUITE_PRIMAER der Einzelmodule. */
export const SUITE_PRIMAER = '#0177b3';
const SUITE_PRIMAER_TIEF = '#016192';

/**
 * Welche Bildwelt das Band trägt. Ein Wechsel auf 'v2' ändert Grafik UND Höhe
 * für alle Module gleichzeitig — die Dateien dazu erzeugt
 * `node scripts/modulHeaderGrafik.mjs --alle --nur=v2`.
 */
const VARIANTE = 'v1';

/**
 * Feste Bandhöhen. Bewusst KEIN Seitenverhältnis: das Band soll auf jedem
 * Schirm gleich schmal bleiben (Martin, 18.08.2026: „wesentlich schmaler den
 * header in der höhe"). Die Grafiken sind als Büste komponiert — Kopf und
 * Schultern —, damit dieser flache Ausschnitt das Motiv nicht zerschneidet.
 */

const HOEHEN = {
  v1: { normal: { xs: 190, sm: 280, md: 340 }, dicht: { xs: 150, sm: 220, md: 260 } },
  v2: { normal: { xs: 150, sm: 208, md: 264 }, dicht: { xs: 120, sm: 150, md: 180 } }
};

/**
 * Chip-Töne im Band. Alle drei sitzen auf dem Motiv, deshalb sind es helle
 * Schleier statt Flächenfarben — sonst stanzen sie Löcher ins Bild.
 */
const CHIP_TON = {
  neutral: { bgcolor: 'rgba(255,255,255,.20)', color: '#fff' },
  live: { bgcolor: 'rgba(126,226,168,.28)', color: '#d9ffec' },
  warnung: { bgcolor: 'rgba(255,206,110,.30)', color: '#ffeec4' }
};

/**
 * @param {object}   p
 * @param {string}   [p.modul]         Kennung für die Bandgrafik, z. B. "easykredit"
 *                                     → /images/modulheader/easykredit-v1.webp.
 *                                     Fehlt sie, trägt der Blauverlauf allein.
 * @param {string}   [p.icon]          Iconify-Name — nur noch Rückfallebene, wenn
 *                                     keine Bandgrafik geladen werden kann
 * @param {string}   [p.emoji]         Alternative zum Icon
 * @param {string}    p.titel          Pflicht — der Modulname
 * @param {string}   [p.untertitel]    eine Zeile Klartext
 * @param {Array}    [p.chips]         [{ text, ton?: 'neutral'|'live'|'warnung' }]
 * @param {ReactNode}[p.aktionen]      0–3 Knöpfe; liegen rechts oben IM Band
 * @param {ReactNode}[p.werkzeuge]     Umschalter, Suche, Filter — liegen unten IM Band
 * @param {Array}    [p.reiter]        [{ wert, label }] — sitzen auf der Unterkante
 * @param {*}        [p.aktiverReiter] aktueller Reiter-Wert
 * @param {Function} [p.onReiter]      (event, wert) => void
 * @param {Function} [p.onZurueck]     blendet eine Zurück-Zeile über dem Titel ein
 * @param {string}   [p.zurueckText]   Beschriftung der Zurück-Zeile
 * @param {boolean}  [p.dicht]         kompakteres Band für Detailansichten
 * @param {object}   [p.sx]            zusätzliche Styles für den Rahmen
 */
export default function ModulKopf({
  modul,
  icon,
  emoji,
  titel,
  untertitel,
  chips = [],
  aktionen = null,
  werkzeuge = null,
  reiter = [],
  aktiverReiter,
  onReiter,
  onZurueck,
  zurueckText = 'zurück zur Liste',
  dicht = false,
  sx
}) {
  // Erst wenn die Grafik wirklich fehlt, tritt das Signet an ihre Stelle.
  const [ohneBild, setOhneBild] = React.useState(!modul);
  React.useEffect(() => setOhneBild(!modul), [modul]);

  // Malt der Banner selbst eine Glasleiste?
  //
  // DAUERREGEL (Martin, 21.08.2026): „immer wenn kein button in eine Grafik
  // eingebaut werden soll, dann ohne diese Glassuchfenster." Die gemalte
  // Leiste ist der GRUND fuer die Werkzeugzeile — traegt ein Modul keine
  // `werkzeuge`, stand sie leer im Bild und sah aus wie ein totes Suchfeld.
  // Seitdem malen die Generatoren sie nur noch fuer Module mit Werkzeugzeile
  // (`leiste: true` in scripts/modulHeaderGrafik.mjs). Der Waechter dazu:
  // node scripts/modulKopfLeisteAssertions.mjs
  //
  // Wo eine Leiste gemalt ist, liegt sie auf UNTERSCHIEDLICHER Hoehe, weil die
  // Motive aus einzelnen Generatorlaeufen stammen (gemessen: Oberkante
  // 66–85 %). Liegt eine Messung vor, setzt sich
  // die Werkzeugzeile genau darauf und lässt ihren eigenen Glasgrund weg —
  // sonst entstünde die gemeldete Doppelleiste. Ohne Messung bleibt es bei der
  // selbst gezeichneten Leiste am unteren Bandrand.
  // Messen/auffrischen: node scripts/leistenLage.mjs
  const gemalteLeiste = ohneBild ? null : leistenLage(modul);

  // Bandhöhe je Breakpoint — wird zweimal gebraucht: als Höhe des Rahmens und
  // als Maßstab für den waagerechten Versatz der Werkzeugzeile (siehe unten).
  const bandHoehe = HOEHEN[VARIANTE][dicht ? 'dicht' : 'normal'];

  // Wo die gemalte Leiste beginnt, in Pixeln je Breakpoint. Das Bild hängt
  // höhenfüllend links am Band, deshalb ist `links` × Bandhöhe der echte
  // Abstand — bei „Verträge" fängt die Leiste erst bei 0,35 Bandhöhen an.
  // Ohne diesen Versatz stand der erste Knopf neben der Leiste auf blankem
  // Blau und war unsichtbar (Martin 20.08.2026). 10 px Luft zur Leistenkante.
  // Bei xs bleibt es beim Randabstand: dort ist das Motiv gedimmt, die Zeile
  // bringt ihren eigenen Grund mit und braucht jeden Pixel Breite.
  const werkzeugLinks = gemalteLeiste?.links
    ? {
        xs: 12,
        sm: Math.round(bandHoehe.sm * gemalteLeiste.links) + 10,
        md: Math.round(bandHoehe.md * gemalteLeiste.links) + 10
      }
    : { xs: 12, sm: 24 };

  // Farbwelt der Werkzeugzeile — der Untergrund entscheidet. Die gemalte
  // Leiste ist fast weiß, dort trägt Weiß auf Weiß nicht.
  const TON = gemalteLeiste
    ? {
        schrift: SUITE_PRIMAER_TIEF,
        blass: 'rgba(1,97,146,.72)',
        fuellung: 'rgba(255,255,255,.62)',
        fuellungLeise: 'rgba(1,119,179,.10)',
        aktiv: 'rgba(1,119,179,.20)',
        aktivStark: 'rgba(1,119,179,.30)',
        rand: 'rgba(1,97,146,.26)',
        randStark: 'rgba(1,97,146,.48)'
      }
    : {
        schrift: '#fff',
        blass: 'rgba(255,255,255,.82)',
        fuellung: 'rgba(255,255,255,.22)',
        fuellungLeise: 'rgba(255,255,255,.16)',
        aktiv: 'rgba(255,255,255,.42)',
        aktivStark: 'rgba(255,255,255,.5)',
        rand: 'rgba(255,255,255,.34)',
        randStark: 'rgba(255,255,255,.55)'
      };

  return (
    <Box
      component="header"
      sx={{
        position: 'relative',
        width: '100%',
        mb: dicht ? 2 : 2.5,
        borderRadius: '12px',
        overflow: 'hidden',
        // Feste Höhe: die Bildskala hängt NICHT mehr an der Fensterbreite.
        // Bei md=340 zeigt das Band die Entwurfszone in 77 % — Wortmarke,
        // Biber und Glasleiste stehen damit an festen Pixelpositionen, auf
        // die sich die Werkzeugzeile verlassen kann.
        height: bandHoehe,
        display: 'flex',
        // Mit Bild wandern Chips/Zurück nach oben links in die leere Zone;
        // ohne Bild bleibt alles mittig wie zuvor.
        alignItems: ohneBild ? 'center' : 'flex-start',
        // Fallback- und Ladefarbe, deckungsgleich mit dem Bildverlauf
        background: `linear-gradient(90deg, ${SUITE_PRIMAER} 0%, ${SUITE_PRIMAER_TIEF} 100%)`,
        ...sx
      }}
    >
      {modul && !ohneBild ? (
        // Overflow-Käfig um die Bandgrafik (24.08.2026). Das Bild ist mit
        // 3200 px breiter als jedes Band; ohne diesen Wrapper ragte es aus dem
        // Kopf heraus und machte den Kopf selbst zu einer Scrollbox
        // (scrollWidth 2467 bei clientWidth 2258, gemessen auf /easydocs).
        // `overflow: hidden` versteckt so einen Überhang zwar, verhindert aber
        // NICHT, dass der Browser die Box scrollt, um ein fokussiertes Kind
        // sichtbar zu machen: ein Klick in die Suche der Werkzeugzeile schob
        // dann Wortmarke, Biber und Umschalter um gut 200 px nach links.
        // Der Wrapper deckt exakt die Kopffläche ab (inset: 0) und trägt den
        // Überhang allein — er hat keine fokussierbaren Kinder, ihn scrollt
        // niemand. Am Bild selbst ändert sich nichts.
        <Box
          aria-hidden
          sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}
        >
          <Box
            component="img"
            src={`/images/modulheader/${modul}-${VARIANTE}.webp`}
            alt=""
            loading="lazy"
            onError={() => setOhneBild(true)}
            sx={{
              // Native Höhe, Breite folgt: die Bildskala ist damit KONSTANT,
              // egal wie breit das Fenster ist (Martin 19.08.: „die grafik muss
              // zu der suchleiste passen"). Die 3200er-Verlängerung des Banners
              // deckt Fenster bis ~2500 px; dahinter trägt der CSS-Verlauf.
              position: 'absolute',
              left: 0,
              top: 0,
              // Beide Bildebenen (Rückebene hier, Pfoten-Vorderebene unten) sind
              // Edits DESSELBEN Quellbilds in voller Framegröße — mit identischen
              // Maßen liegen sie deckungsgleich, ganz ohne Kalibrierung.
              height: '100%',
              width: 'auto',
              maxWidth: 'none',
              display: 'block',
              // Auf schmalen Geräten trägt das Motiv nichts mehr bei
              opacity: { xs: 0.38, sm: 1 }
            }}
          />
        </Box>
      ) : null}

      {/* Leseschleier — sehr zurückhaltend, siehe Kommentar unten. */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            // Nur noch ein leichter Schleier: der Modulname steckt jetzt in der
            // Grafik, verdunkeln würde ihn stumpf machen. Rechts oben etwas
            // dichter, damit die Knöpfe dort sicher lesbar bleiben.
            'linear-gradient(200deg, rgba(1,80,122,.42) 0%, rgba(1,80,122,0) 38%), ' +
            'linear-gradient(90deg, rgba(1,97,146,.34) 0%, rgba(1,97,146,0) 46%)'
        }}
      />

      {/* ── Text ──────────────────────────────────────────────────────────── */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          maxWidth: { xs: '100%', sm: '58%' },
          pt: ohneBild ? 0 : 1.5,
          px: { xs: 2, sm: 3.5 },
          py: reiter.length ? { xs: 1.5, sm: 2 } : 0,
          pb: reiter.length ? { xs: 5, sm: 5.5 } : 0,
          color: '#fff'
        }}
      >
        {onZurueck ? (
          <Box
            component="button"
            type="button"
            onClick={onZurueck}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              mb: 0.75,
              px: 0,
              py: 0.25,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              font: 'inherit',
              fontSize: 14,
              color: 'rgba(255,255,255,.8)',
              '&:hover': { color: '#fff' },
              '&:focus-visible': { outline: '2px solid #fff', outlineOffset: 2 }
            }}
          >
            <Icon icon="tabler:chevron-left" width={16} />
            {zurueckText}
          </Box>
        ) : null}

        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          {/* Signet nur, solange keine Bandgrafik da ist — sonst doppelte Bildsprache. */}
          {ohneBild && (icon || emoji) ? (
            <Box
              aria-hidden
              sx={{
                width: dicht ? 30 : 36,
                height: dicht ? 30 : 36,
                flexShrink: 0,
                borderRadius: '9px',
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(255,255,255,.18)',
                fontSize: dicht ? 16 : 19
              }}
            >
              {icon ? <Icon icon={icon} width={dicht ? 17 : 21} /> : emoji}
            </Box>
          ) : null}

          {/* Der Modulname steht in der Grafik. Nur wenn sie fehlt, muss ihn
              der Kopf selbst schreiben — sonst stünde er doppelt. */}
          {/* Die Wortmarke steckt im Bild (Design 2). Der HTML-Titel bleibt
              als Rückfallebene, falls die Grafik fehlt. */}
          <Typography
            component="h1"
            sx={{
              display: ohneBild ? 'block' : 'none',
              // Ausdrücklich Weiß: das Theme färbt Typography sonst in
              // text.primary — dunkler Titel auf Blau (gesehen 25.09. bei To-dos).
              color: '#fff',
              fontSize: dicht ? { xs: 17, sm: 19 } : { xs: 19, sm: 22, md: 24 },
              fontWeight: 700,
              letterSpacing: '-.015em',
              lineHeight: 1.2,
              textShadow: '0 1px 2px rgba(1,60,92,.35)'
            }}
          >
            {titel}
          </Typography>

          {chips.map((c, i) => (
            <Chip
              key={`${c.text}-${i}`}
              label={c.text}
              size="small"
              sx={{
                height: 22,
                fontSize: 12.5,
                fontWeight: 600,
                border: 'none',
                ...CHIP_TON[c.ton || 'neutral']
              }}
            />
          ))}
        </Stack>

        {untertitel ? (
          <Typography
            sx={{
              // Nur zeigen, wenn die Grafik fehlt: sonst ueberlagert der
              // Untertitel den Namen, der im Bild steht.
              mt: 0.5,
              fontSize: dicht ? 12.5 : { xs: 12.5, sm: 13.5 },
              lineHeight: 1.45,
              color: 'rgba(255,255,255,.86)',
              textShadow: '0 1px 2px rgba(1,60,92,.3)',
              display: ohneBild ? { xs: 'none', sm: 'block' } : 'none'
            }}
          >
            {untertitel}
          </Typography>
        ) : null}
      </Box>

      {/* ── Aktionen: rechts oben IM Band ─────────────────────────────────── */}
      {aktionen ? (
        <Stack
          direction="row"
          alignItems="center"
          gap={0.75}
          flexWrap="nowrap"
          sx={{
            position: 'absolute',
            zIndex: 2,
            // Auf schmalen Schirmen sassen die Aktionen bisher unten rechts —
            // genau dort, wo eine Werkzeugzeile liegt. Traegt der Kopf beide,
            // bleiben die Aktionen deshalb auch dort oben.
            top: { xs: werkzeuge ? 10 : 'auto', sm: dicht ? 10 : 14 },
            bottom: { xs: werkzeuge ? 'auto' : 12, sm: 'auto' },
            right: { xs: 12, sm: 20 },
            // Nie über die halbe Bandbreite hinaus nach links wandern: dort
            // beginnt die Wortmarke. Passt die Reihe nicht, schiebt sie sich
            // in sich selbst, statt eine zweite Zeile über den Biberkopf zu
            // legen (Martin 20.08.2026: „button oben im logo nicht zu
            // erkennen"). Vorher stand hier flexWrap: 'wrap'.
            maxWidth: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 40px)' },
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            // Eigener dunkler Glasträger unter der ganzen Gruppe. Ohne ihn
            // lagen weiße Knöpfe auf hellen Bildteilen (Biberkopf, Requisiten)
            // praktisch unsichtbar — 16 % Weiß auf Weiß trägt nicht. Der
            // Träger bringt den Kontrast MIT, egal was das Motiv darunter tut.
            //
            // KONTRASTSTUFE 2 (Martin 30.08.2026: „ansicht noch nicht optimiert
            // schlecht lesbar button oben rechts", zu EasyMod/EasyBiz/EasyImmo):
            // Der Träger lief mit 55 % Deckung, die Knöpfe mit 14 % Weiß darauf
            // — auf dem ohnehin blauen Band ergab das Weiß auf Blaugrau ohne
            // Kante. Seitdem trägt er 82 % und die Knöpfe sitzen als klar
            // abgegrenzte Flächen darin. Suchfelder (EasyBiz, EasyImmo) kamen
            // sogar ungestylt an: dunkle Schrift auf dunklem Glas, faktisch
            // unlesbar — deshalb tragen sie hier jetzt hellen Grund mit
            // Markenblau, dieselbe Farbwelt wie die gemalte Werkzeugleiste.
            px: 0.85,
            py: 0.65,
            borderRadius: 999,
            bgcolor: 'rgba(1,52,80,.82)',
            backdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,.34)',
            boxShadow: '0 16px 36px -18px rgba(1,30,50,.95)',
            // Beschriftungen über/neben den Knöpfen (z. B. das „SSO" der
            // Verträge) kommen aus den Modulen mit ihrer Seitenfarbe an —
            // auf dem Band wäre das Grau auf Blau. Hier zentral aufgehellt.
            '& .MuiTypography-root': { color: 'rgba(255,255,255,.95)' },
            // ALLE Knöpfe auf dem Motiv liegen in Glas — auch die Hauptaktion
            // (Martin 19.08.2026: „neu hinzufügen oben auch in glasfarbe").
            // Die Rangfolge trägt der Platz ganz rechts UND seit 30.08. wieder
            // eine deckende Füllung: reines Glas macht die Hauptaktion auf dem
            // Motiv unauffindbar.
            '& .MuiButton-root, & .MuiIconButton-root': {
              color: '#fff',
              border: '1px solid rgba(255,255,255,.30)',
              borderRadius: 999,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: 14,
              minHeight: 34,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              bgcolor: 'rgba(255,255,255,.20)',
              '&:hover': { bgcolor: 'rgba(255,255,255,.36)' }
            },
            // Hauptaktion: deckendes Weiß mit Markenblau. Sie ist der eine
            // Knopf, den der Nutzer im Band sucht („+ Neu hinzufügen").
            '& .MuiButton-contained': {
              bgcolor: '#fff',
              color: SUITE_PRIMAER_TIEF,
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: 'none',
              '&:hover': { bgcolor: 'rgba(255,255,255,.88)', boxShadow: 'none' }
            },
            // Suchfelder/Eingaben im Aktionsträger: heller Grund, blaue
            // Schrift. Ohne diese Regel erbte das Feld die Seitenfarben
            // (dunkelgrauer Text, unsichtbarer Rahmen) und verschwand im Band.
            '& .MuiOutlinedInput-root': {
              bgcolor: 'rgba(255,255,255,.94)',
              color: SUITE_PRIMAER_TIEF,
              borderRadius: 999,
              minHeight: 34,
              fontSize: 13.5,
              '& fieldset': { borderColor: 'rgba(255,255,255,.6)' },
              '&:hover fieldset': { borderColor: '#fff' },
              '&.Mui-focused fieldset': { borderColor: SUITE_PRIMAER },
              '& input': { py: 0.75 },
              '& input::placeholder': { color: 'rgba(1,97,146,.75)', opacity: 1 },
              '& .MuiSvgIcon-root, & svg': { color: SUITE_PRIMAER_TIEF }
            },
            // Ansichtsumschalter (List | Pipeline | Relevant) — inaktive
            // Schalter blieben als hellgraue Schrift auf Blau unlesbar.
            '& .MuiToggleButtonGroup-root': {
              bgcolor: 'rgba(255,255,255,.14)',
              borderRadius: 999,
              p: 0.4,
              gap: 0.4,
              flexShrink: 0
            },
            '& .MuiToggleButton-root': {
              border: 'none',
              borderRadius: '999px !important',
              px: 1.6,
              py: 0.5,
              fontSize: 14,
              fontWeight: 700,
              textTransform: 'none',
              color: 'rgba(255,255,255,.88)',
              '&:hover': { bgcolor: 'rgba(255,255,255,.24)' },
              '&.Mui-selected': {
                bgcolor: '#fff',
                color: SUITE_PRIMAER_TIEF,
                '&:hover': { bgcolor: 'rgba(255,255,255,.9)' }
              }
            }
          }}
        >
          {aktionen}
        </Stack>
      ) : null}

      {/* ── Werkzeuge: auf der Glasleiste am unteren Bandrand ─────────────── */}
      {werkzeuge ? (
        <Stack
          direction="row"
          alignItems="center"
          gap={1.25}
          sx={{
            position: 'absolute',
            zIndex: 2,
            left: werkzeugLinks,
            right: { xs: 12, sm: 24 },
            // Zwei Fälle. (a) Der Banner MALT eine Leiste: die Zeile legt sich
            // per Prozentmaß genau darauf — das Bild hängt links an voller
            // Bandhöhe, deshalb entspricht ein Bildanteil unmittelbar einem
            // Anteil der Bandhöhe. Der eigene Glasgrund entfällt, die gemalte
            // Leiste IST der Grund. (b) Kein Motiv oder keine gemalte Leiste:
            // die Zeile zeichnet ihre eigene Glasleiste wie bisher.
            ...(gemalteLeiste
              ? {
                  top: `${(gemalteLeiste.oben * 100).toFixed(2)}%`,
                  height: `${(gemalteLeiste.hoehe * 100).toFixed(2)}%`,
                  // Auf schmalen Schirmen läuft das Motiv nur mit 38 % Deckung
                  // (siehe Bild oben) — die gemalte Leiste trägt dort nicht
                  // mehr, die Markenblau-Schrift stünde auf dunklem Blau.
                  // Deshalb zeichnet die Zeile dort ihren eigenen hellen
                  // Glasgrund und gibt ihn ab sm wieder an das Bild ab.
                  bgcolor: { xs: 'rgba(255,255,255,.72)', sm: 'transparent' },
                  backdropFilter: { xs: 'blur(12px)', sm: 'none' }
                }
              : {
                  bottom: reiter.length ? { xs: 44, sm: 50, md: 60 } : { xs: 10, sm: 22, md: 27 },
                  height: { xs: 44, sm: 53, md: 64 },
                  bgcolor: 'rgba(255,255,255,.26)',
                  backdropFilter: 'blur(12px)',
                  boxShadow: '0 10px 26px -14px rgba(1,60,92,.5)'
                }),
            px: { xs: 1, md: 1.5 },
            borderRadius: 999,
            // Eine Zeile; auf schmalen Schirmen scrollt sie quer, statt aus
            // der Leiste zu laufen.
            flexWrap: 'nowrap',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            // Farbwelt der Bedienelemente richtet sich nach dem UNTERGRUND.
            // Auf der selbst gezeichneten Leiste (dunkles Band) tragen sie
            // Weiss; auf der GEMALTEN Leiste ist der Grund fast weiss — dort
            // war weisse Schrift praktisch unsichtbar (Martin 19.08.2026 zu
            // EasyImmo: „kaum sichtbar"). Deshalb dort Markenblau auf hellem
            // Glas. TON haelt beide Faelle an EINER Stelle zusammen.
            '& .MuiOutlinedInput-root': {
              bgcolor: TON.fuellung,
              backdropFilter: 'blur(8px)',
              color: TON.schrift,
              borderRadius: 999,
              height: { xs: 32, sm: 38, md: 44 },
              fontSize: 14,
              px: 1,
              '& fieldset': { borderColor: TON.rand },
              '&:hover fieldset': { borderColor: TON.randStark },
              '&.Mui-focused fieldset': { borderColor: TON.schrift },
              '& input::placeholder': { color: TON.blass, opacity: 1 },
              '& .MuiSvgIcon-root, & svg': { color: TON.schrift }
            },
            '& .MuiToggleButtonGroup-root': {
              bgcolor: TON.fuellungLeise,
              backdropFilter: 'blur(8px)',
              borderRadius: 999,
              p: 0.5,
              gap: 0.5,
              flexShrink: 0
            },
            '& .MuiToggleButton-root': {
              border: 'none',
              borderRadius: '999px !important',
              px: 2,
              py: 0.6,
              fontSize: 13.5,
              fontWeight: 600,
              textTransform: 'none',
              color: TON.blass,
              '&:hover': { bgcolor: TON.fuellung },
              // Aktiver Reiter in Glasoptik statt deckend weiss (Martin
              // 19.08.), nur heller als die inaktiven.
              '&.Mui-selected': {
                bgcolor: TON.aktiv,
                color: TON.schrift,
                fontWeight: 700,
                '&:hover': { bgcolor: TON.aktivStark }
              }
            },
            '& .MuiButton-root': {
              color: TON.schrift,
              border: 'none',
              borderRadius: 999,
              height: { xs: 32, sm: 38, md: 44 },
              px: 2.5,
              fontSize: 13.5,
              fontWeight: 600,
              textTransform: 'none',
              bgcolor: TON.fuellungLeise,
              backdropFilter: 'blur(8px)',
              flexShrink: 0,
              '&:hover': { bgcolor: TON.aktiv }
            }
          }}
        >
          {werkzeuge}
        </Stack>
      ) : null}

      {/* ── Reiter: sitzen auf der Unterkante und ragen ins Band ───────────── */}
      {reiter.length > 0 ? (
        <Tabs
          value={aktiverReiter}
          onChange={onReiter}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            position: 'absolute',
            zIndex: 2,
            left: { xs: 8, sm: 20 },
            right: { xs: 8, sm: 20 },
            bottom: 0,
            minHeight: 0,
            '& .MuiTabs-indicator': { display: 'none' },
            '& .MuiTabs-flexContainer': { gap: 0.5 },
            '& .MuiTabs-scrollButtons': { color: '#fff' },
            '& .MuiTab-root': {
              textTransform: 'none',
              minHeight: 0,
              borderRadius: '9px 9px 0 0',
              px: 1.85,
              py: 1,
              fontSize: 14,
              fontWeight: 600,
              color: 'rgba(255,255,255,.92)',
              bgcolor: 'rgba(255,255,255,.16)',
              backdropFilter: 'blur(8px)',
              transition: 'background-color .15s, color .15s'
            },
            '& .MuiTab-root:hover': { bgcolor: 'rgba(255,255,255,.3)' },
            // Der aktive Reiter greift die Inhaltsfläche auf und verbindet
            // Band und Seite optisch miteinander.
            '& .Mui-selected': {
              color: `${SUITE_PRIMAER} !important`,
              bgcolor: 'background.paper'
            }
          }}
        >
          {reiter.map((r) => (
            <Tab key={r.wert} value={r.wert} label={r.label} disableRipple />
          ))}
        </Tabs>
      ) : null}
    </Box>
  );
}

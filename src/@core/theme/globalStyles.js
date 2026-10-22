const GlobalStyles = theme => {

   const hell = theme.palette.mode === 'light';
  return {
    ':root': {
      // Schrift — EINE Schrift fuer die ganze Suite (Martin 30.08.2026,
      // verbatim: „bitte im gesamten easyfin die gleiche schriftart"). Die
      // CSS-Module (portal, webhook, …) hatten eigene Familien, u. a.
      // 'IBM Plex Mono'/monospace — deren Null ist durchgestrichen. Sie greifen
      // jetzt auf dieses Token zu, JS-Komponenten auf fontFamily: 'inherit'.
      '--ef-schrift': theme.typography.fontFamily,
      // Flaechen
      '--ef-karte': hell ? '#FFFFFF' : theme.palette.background.paper,
      '--ef-flaeche': hell ? '#F6F8FA' : '#282C41',
      '--ef-flaeche-stark': hell ? '#EEF2F7' : '#353A52',
      // Eingabefelder: hell weiss wie bisher, dunkel als eingelassene Flaeche
      // (dunkler als die Karte #2F3349, damit sich Felder ohne Rahmen absetzen)
      '--ef-feld': hell ? '#FFFFFF' : '#282C41',
      // Linien
      '--ef-rahmen': hell ? '#E2E6EC' : 'rgba(228, 230, 244, 0.16)',
      '--ef-rahmen-stark': hell ? '#CBD5E1' : 'rgba(228, 230, 244, 0.28)',
      // Schrift
      '--ef-tinte': hell ? '#1A2430' : 'rgba(228, 230, 244, 0.92)',
      '--ef-text-leise': hell ? '#5A6A7A' : 'rgba(228, 230, 244, 0.62)',
      '--ef-text-sehr-leise': hell ? '#9AA3B0' : 'rgba(228, 230, 244, 0.42)',
      // Pastell-Toenungen fuer Chips, Banner und Statusflaechen
      '--ef-ton-blau': hell ? '#E6F3FA' : 'rgba(1, 136, 204, 0.22)',
      '--ef-ton-gruen': hell ? '#F0FDF4' : 'rgba(34, 197, 94, 0.18)',
      '--ef-ton-rot': hell ? '#FEF2F2' : 'rgba(239, 68, 68, 0.18)',
      '--ef-ton-gelb': hell ? '#FEFCE8' : 'rgba(234, 179, 8, 0.18)',
      '--ef-ton-orange': hell ? '#FFF7ED' : 'rgba(249, 115, 22, 0.18)',
      '--ef-ton-lila': hell ? '#FAF5FF' : 'rgba(139, 92, 246, 0.22)',
      '--ef-ton-teal': hell ? '#ECFEFF' : 'rgba(14, 165, 183, 0.20)',
      // Status-TEXT auf den Ton-Flaechen: hell die dunklen 800er-Toene wie
      // bisher, dunkel helle Gegenstuecke — sonst steht Dunkel auf Dunkel.
      '--ef-ton-text-blau': hell ? '#1e40af' : '#93C5FD',
      '--ef-ton-text-gruen': hell ? '#166534' : '#86EFAC',
      '--ef-ton-text-rot': hell ? '#991b1b' : '#FCA5A5',
      '--ef-ton-text-gelb': hell ? '#92400e' : '#FCD34D',
      '--ef-ton-text-orange': hell ? '#9a3412' : '#FDBA74',
      '--ef-ton-text-lila': hell ? '#5b21b6' : '#C4B5FD',
      '--ef-ton-text-teal': hell ? '#0f766e' : '#5EEAD4',
      // Markenblau-Zone fuer live berechnete Werte (Feldherkunft, 30.09.2026):
      // Text in AA-Kontrast, Flaeche + Linie als zarte Toenung.
      '--ef-marke': hell ? '#0177b3' : '#7CC4EC',
      '--ef-marke-ton': hell ? '#F2F8FC' : 'rgba(1, 136, 204, 0.12)',
      '--ef-marke-rand': hell ? '#CFE5F2' : 'rgba(1, 136, 204, 0.34)'
    },
    '.demo-space-x > *': {
      marginTop: '1rem !important',
      marginRight: '1rem !important',
      'body[dir="rtl"] &': {
        marginRight: '0 !important',
        marginLeft: '1rem !important'
      }
    },
    '.demo-space-y > *:not(:last-of-type)': {
      marginBottom: '1rem'
    },
    '.MuiGrid-container.match-height .MuiCard-root': {
      height: '100%'
    },
    '.ps__rail-y': {
      zIndex: 1,
      right: '0 !important',
      left: 'auto !important',
      '&:hover, &:focus, &.ps--clicking': {
        backgroundColor: theme.palette.mode === 'light' ? '#F1F0F5 !important' : '#393D55 !important'
      },
      '& .ps__thumb-y': {
        right: '3px !important',
        left: 'auto !important',
        backgroundColor:
          theme.palette.mode === 'light' ? 'rgba(93, 89, 108, 0.2) !important' : 'rgba(207, 211, 236, 0.3) !important'
      },
      '.layout-vertical-nav &': {
        '& .ps__thumb-y': {
          width: 4
        },
        '&:hover, &:focus, &.ps--clicking': {
          backgroundColor: 'transparent !important',
          '& .ps__thumb-y': {
            width: 6
          }
        }
      }
    },
    '#nprogress': {
      pointerEvents: 'none',
      '& .bar': {
        left: 0,
        top: 0,
        height: 3,
        width: '100%',
        zIndex: 2000,
        position: 'fixed',
        backgroundColor: theme.palette.primary.main
      }
    }
  }
}

export default GlobalStyles

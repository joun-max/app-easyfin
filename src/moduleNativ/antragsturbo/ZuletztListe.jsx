// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — „Zuletzt bearbeitete Vorgänge".
//
// Martin 30.08.2026, verbatim: „die zuletzt bearbeiteten Vorgänge müssen hier in
// der Listenansicht ebenfalls ersichtlich sein".
//
// Datenquelle ist EXAKT die Liste, die der Vorgangs-Picker ohnehin lädt
// (GET /api/antragsturbo/faelle): bereits `updatedAt` absteigend sortiert,
// mandantengescoped und ohne Antragsturbo-Varianten-Vorgänge (serverseitiger
// Filter `turboVariante: { $exists: false }`). Kein eigener Abruf, kein eigener
// State — die Oberfläche warf die Felder bisher nur weg, weil eine <option>
// einzeilig ist.
//
// ⚑ WAS „ZULETZT" HIER WIRKLICH HEISST: angezeigt wird `Case.updatedAt` —
// die letzte Änderung am VORGANGSDOKUMENT selbst. Arbeit an Antragsteller-,
// Dokument- oder Antragsturbo-Daten hebt diesen Zeitstempel NICHT (die Routen
// schreiben die jeweiligen Kind-Dokumente), ein EP2-Export oder ein
// EasyImmo-Workflow-Lauf dagegen schon. Deshalb heißt die Spalte „Zuletzt
// geändert" und nicht „Zuletzt bearbeitet von" — der Tooltip am Spaltenkopf
// sagt es dem Nutzer ebenso deutlich.
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';

import { stageFarbe, stageLabel } from '@/utils/stageKatalog';

import { caseLabel, Panel } from './Bausteine';
import { genauerZeitpunkt, relativZeit } from './zuletztFormat';
import { C, FARBE, HINWEIS } from './texte';

/* Zellenstil 1:1 wie in VariantenTabelle.jsx — die Datei exportiert ihn nicht,
   deshalb bewusst eine kleine Kopie statt eines Umbaus am Nachbarbauteil. */
const zelle = {
  padding: '10px 12px',
  borderBottom: `1px solid ${C.g100}`,
  verticalAlign: 'top'
};

const kopfZelle = {
  padding: '11px 12px',
  borderBottom: `1px solid ${C.border}`,
  fontWeight: 700
};

/**
 * Stage als Rahmen-Plakette. `stageFarbe` liefert Hex — bewusst NUR als Text-
 * und Rahmenfarbe auf transparentem Grund verwendet; als Füllfläche bricht der
 * Kontrast im Dunkelmodus.
 */
function StagePlakette({ stage }) {
  const label = stageLabel(stage);
  if (!label) return null;
  const farbe = stageFarbe(stage);

  return (
    <Box
      component="span"
      sx={{
        fontSize: 12,
        fontWeight: 800,
        color: farbe,
        border: `1px solid ${farbe}`,
        borderRadius: '99px',
        padding: '1px 8px',
        whiteSpace: 'nowrap'
      }}
    >
      {label}
    </Box>
  );
}

/**
 * @param {object}   p
 * @param {Array}    p.faelle       Fallliste (bereits updatedAt-absteigend)
 * @param {string}   p.aktuelleId   gewählter Vorgang — wird markiert
 * @param {string}   p.suche        aktive Suche; schaltet Titel und Leertext um
 * @param {number}   p.max          Höchstzahl angezeigter Zeilen
 * @param {string}   p.untertitel   ersetzt den Standard-Fußtext im Kopf
 * @param {Function} p.onWaehlen    (id) => void — MUSS waehleCase aufrufen
 * @param {Function} [p.onSchliessen] blendet den Schließen-Knopf ein
 */
export default function ZuletztListe({
  faelle = [],
  aktuelleId = '',
  suche = '',
  max = 8,
  untertitel = '',
  onWaehlen = () => {},
  onSchliessen,
  sx
}) {
  const suchModus = Boolean(suche);
  const zeilen = faelle.slice(0, max);
  const mehr = faelle.length - zeilen.length;

  return (
    <Panel
      titel={suchModus ? `${HINWEIS.listeSuchTitel} (${faelle.length})` : HINWEIS.listeTitel}
      kopfRechts={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1, flexWrap: 'wrap' }}>
          <Box sx={{ fontSize: 12.5, color: C.g500 }}>
            {untertitel || (suchModus ? HINWEIS.listeSuchFuss : HINWEIS.listeFuss)}
          </Box>
          <Box sx={{ flex: 1 }} />
          {onSchliessen ? (
            <Box
              component="button"
              type="button"
              onClick={onSchliessen}
              sx={{
                border: `1px solid ${C.g300}`,
                background: C.white,
                borderRadius: '6px',
                padding: '3px 10px',
                fontSize: 12.5,
                fontWeight: 700,
                color: C.g700,
                fontFamily: 'inherit',
                cursor: 'pointer'
              }}
            >
              schließen ▲
            </Box>
          ) : null}
        </Box>
      }
      sx={sx}
    >
      <Box sx={{ overflowX: 'auto' }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <Box component="thead">
            <Box
              component="tr"
              sx={{
                textAlign: 'left',
                color: C.g500,
                fontSize: 12,

                letterSpacing: '0.05em'
              }}
            >
              {['Vorgang', 'Name / Antragsteller', 'Adresse', 'Zweck', 'Status'].map((h) => (
                <Box key={h} component="th" sx={kopfZelle}>
                  {h}
                </Box>
              ))}
              <Box
                component="th"
                title={HINWEIS.listeZeitTitel}
                sx={{ ...kopfZelle, textAlign: 'right', whiteSpace: 'nowrap' }}
              >
                Zuletzt geändert
              </Box>
            </Box>
          </Box>
          <Box component="tbody">
            {zeilen.map((c) => {
              const id = String(c._id);
              const ist = id === String(aktuelleId);

              return (
                <Box
                  key={id}
                  component="tr"
                  tabIndex={0}
                  onClick={() => onWaehlen(id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onWaehlen(id);
                    }
                  }}
                  sx={{
                    cursor: 'pointer',
                    background: ist ? C.g50 : 'transparent',
                    '&:hover': { background: C.g50 }
                  }}
                >
                  <Box
                    component="td"
                    sx={{ ...zelle, whiteSpace: 'nowrap', fontWeight: 700, color: FARBE.primaer }}
                  >
                    {c.vorgangsnummer ? `#${c.vorgangsnummer}` : '—'}
                  </Box>
                  <Box component="td" sx={{ ...zelle, fontWeight: 700, color: C.g900 }}>
                    {caseLabel(c)}
                    {ist ? (
                      <Box
                        component="span"
                        sx={{
                          ml: 0.75,
                          fontSize: 12,
                          fontWeight: 800,
                          color: C.g600,
                          background: C.g100,
                          padding: '1px 7px',
                          borderRadius: '99px'
                        }}
                      >
                        aktuell
                      </Box>
                    ) : null}
                  </Box>
                  <Box component="td" sx={{ ...zelle, color: C.g600 }}>
                    {c.adresse || '—'}
                  </Box>
                  <Box component="td" sx={{ ...zelle, color: C.g600 }}>
                    {c.zweck || '—'}
                  </Box>
                  <Box component="td" sx={zelle}>
                    <StagePlakette stage={c.stage} />
                  </Box>
                  <Box
                    component="td"
                    title={genauerZeitpunkt(c.updatedAt)}
                    sx={{ ...zelle, textAlign: 'right', whiteSpace: 'nowrap', color: C.g600 }}
                  >
                    {relativZeit(c.updatedAt)}
                  </Box>
                </Box>
              );
            })}
            {!zeilen.length ? (
              <Box component="tr">
                <Box
                  component="td"
                  colSpan={6}
                  sx={{ padding: 4, textAlign: 'center', color: C.g500 }}
                >
                  {suchModus ? HINWEIS.listeSuchLeer : HINWEIS.listeLeer}
                </Box>
              </Box>
            ) : null}
          </Box>
        </Box>
      </Box>
      {/* Ehrlich bleiben: die Liste zeigt einen Ausschnitt. Ohne diese Zeile
          sähe sie aus, als gäbe es nur acht Vorgänge. */}
      {mehr > 0 ? (
        <Box sx={{ fontSize: 12.5, color: C.g500, mt: 1 }}>
          {`… ${mehr} weitere${suchModus ? ' Treffer' : ''} — über Suche oder Auswahlfeld erreichbar`}
        </Box>
      ) : null}
    </Panel>
  );
}

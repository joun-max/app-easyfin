// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Optimierungsstrategie-Katalog als durchsuchbare Übersicht.
//
// Martin 30.08.2026, verbatim: „Erstelle eine Optimierungsstrategie übersicht
// Kombinations Strategien als Tabelle oder Kacheloptik je nachdem was dir hier
// sinnvoller erscheint direkt im Antragsturoheader, sodass man sich die
// Strategien im allgemeinen anschauen kann … §14 Kombinations-Strategien ·
// 9 Idee(n) · 1 matchen diesen Fall".
//
// TABELLE, nicht Kacheln — die Entscheidung in zwei Sätzen: 79 Strategien in
// 13 Kategorien sind ein Nachschlagewerk, und wonach man darin sucht, ist
// kategorial und kurz (Kategorie, Konfidenz, Freigabestatus). In Spalten steht
// das auf immer gleicher Bildschirmposition; als 79 Karten liegt „Konfidenz
// mittel" bei jeder woanders und der Vergleich wird zum Suchspiel — außerdem
// braucht der Katalog als Kacheln rund zwölf Bildschirme statt drei.
//
// Das KARTENFORMAT bleibt trotzdem das Leseformat der EINZELNEN Strategie: die
// aufgeklappte Zeile rendert die vorhandene `StrategieCard` unverändert — samt
// Bibi-Chatfeld. So gibt es einen Renderpfad statt zwei Ansichten, die
// auseinanderlaufen.
//
// Die Gruppenkopfzeile ist genau die Zeile, die Martin zitiert hat.
// ─────────────────────────────────────────────────────────────────────────────
import { Fragment, useMemo, useState } from 'react';

import Box from '@mui/material/Box';

import { eingabeStil, FlachKnopf, Panel } from './Bausteine';
import { StrategieCard } from './StrategiePanel';
import { ausloeserKlartext, C, HINWEIS } from './texte';

/* Zellenmaße 1:1 wie VariantenTabelle.jsx — eine Tabelle im Modul, ein Maß. */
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

/** Zweizeilig klemmen statt abschneiden — der volle Satz steht im title. */
const geklemmt = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden'
};

const KONFIDENZ_TON = {
  hoch: { farbe: '#1B5E20', flaeche: 'var(--ef-ton-gruen)', rahmen: '#A5D6A7' },
  mittel: { farbe: '#6D4C00', flaeche: 'var(--ef-ton-gelb)', rahmen: '#FFE082' },
  niedrig: { farbe: C.g500, flaeche: C.g50, rahmen: C.g200 }
};

function Pille({ text, ton, gefuellt }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        fontSize: 12,
        fontWeight: 800,
        padding: '1px 8px',
        borderRadius: '99px',
        whiteSpace: 'nowrap',
        color: gefuellt ? '#fff' : ton.farbe,
        background: gefuellt ? ton.farbe : ton.flaeche,
        border: gefuellt ? 'none' : `1px solid ${ton.rahmen}`
      }}
    >
      {text}
    </Box>
  );
}

/** Freigabe-Status — wortgleich zu den drei Zuständen der Karte. */
function FreigabePille({ v }) {
  if (v.autoAnlageEffektiv) {
    return <Pille text="Auto-Anlage" ton={KONFIDENZ_TON.hoch} gefuellt />;
  }
  if (v.nurMitBankfreigabe) {
    return (
      <Pille
        text="Nur mit Bank-Freigabe"
        ton={{ farbe: '#B71C1C', flaeche: 'var(--ef-ton-rot)', rahmen: '#FFCDD2' }}
      />
    );
  }

  return <Pille text="Freigabe" ton={KONFIDENZ_TON.mittel} />;
}

/** Kleiner Pflegeknopf in der Zeile. */
function PflegeKnopf({ onClick, disabled, farbe, children }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      disabled={disabled}
      sx={{
        border: `1px solid ${C.g300}`,
        background: C.white,
        borderRadius: '6px',
        padding: '2px 8px',
        marginLeft: '5px',
        fontSize: 12,
        fontWeight: 700,
        color: farbe ?? C.g600,
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        fontFamily: 'inherit'
      }}
    >
      {children}
    </Box>
  );
}

/** Eine Katalogzeile + optional die aufgeklappte Karte darunter. */
function KatalogZeile({
  v,
  offen,
  onToggle,
  caseId,
  spalten,
  busy,
  onAnpassen,
  onAbschalten,
  onEinschalten,
  onVerwerfen
}) {
  const ausloeser = ausloeserKlartext(v.anwendbarWenn);
  const anzahlBedingungen = (v.anwendbarWenn ?? []).length;

  return (
    <Fragment>
      <Box
        component="tr"
        onClick={onToggle}
        sx={{
          cursor: 'pointer',
          background: offen ? C.g50 : 'transparent',
          '&:hover': { background: C.g50 }
        }}
      >
        <Box component="td" sx={{ ...zelle, width: 28, color: C.g500 }}>
          {offen ? '▾' : '▸'}
        </Box>
        <Box component="td" sx={zelle}>
          <Box sx={{ fontWeight: 700, color: C.g900 }}>
            {v.name}
            {/* Angepasst oder selbst angelegt — ohne diese Plakette wüsste
                niemand, was vom geprüften Basiskatalog abweicht. */}
            {v.herkunft && v.herkunft !== 'basis' ? (
              <Box
                component="span"
                sx={{
                  ml: 0.75,
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#4527A0',
                  background: 'var(--ef-ton-lila)',
                  border: '1px solid #D1C4E9',
                  borderRadius: '99px',
                  padding: '1px 7px',
                  whiteSpace: 'nowrap'
                }}
                title={
                  v.herkunft === 'basis-angepasst'
                    ? `Angepasst gegenüber dem Basiskatalog: ${(v.angepassteFelder ?? []).join(', ')}`
                    : 'Selbst angelegte Strategie'
                }
              >
                {v.herkunft === 'basis-angepasst' ? 'angepasst' : 'eigen'}
              </Box>
            ) : null}
          </Box>
          {v.kurz ? (
            <Box sx={{ fontSize: 12.5, color: C.g500, mt: 0.25, ...geklemmt }} title={v.kurz}>
              {v.kurz}
            </Box>
          ) : null}
        </Box>
        <Box component="td" sx={zelle}>
          <Box sx={{ fontSize: 13.5, color: C.g600, ...geklemmt }} title={ausloeser}>
            {ausloeser || '—'}
          </Box>
          <Box sx={{ fontSize: 12, color: C.g500, mt: 0.25 }}>
            {`${anzahlBedingungen} Bedingung(en)`}
          </Box>
        </Box>
        <Box component="td" sx={{ ...zelle, whiteSpace: 'nowrap' }}>
          <Pille
            text={v.confidence || 'mittel'}
            ton={KONFIDENZ_TON[v.confidence] ?? KONFIDENZ_TON.niedrig}
          />
        </Box>
        <Box component="td" sx={{ ...zelle, whiteSpace: 'nowrap' }}>
          <FreigabePille v={v} />
        </Box>
        {/* Match-Spalte nur, wenn ein Fall gewählt ist — ohne Fall wäre
            „kein Match" eine Falschaussage (ohne Signale prüft die Engine
            defensiv auf false). */}
        {spalten.match ? (
          <Box component="td" sx={{ ...zelle, whiteSpace: 'nowrap' }}>
            {v.matcht ? (
              <Pille text="✓ matcht" ton={KONFIDENZ_TON.hoch} />
            ) : (
              <Box component="span" sx={{ fontSize: 12, color: C.g500 }}>
                —
              </Box>
            )}
          </Box>
        ) : null}
        {/* Pflege — der Klick darf die Zeile nicht mit aufklappen. */}
        {spalten.pflege ? (
          <Box
            component="td"
            onClick={(e) => e.stopPropagation()}
            sx={{ ...zelle, textAlign: 'right', whiteSpace: 'nowrap' }}
          >
            <PflegeKnopf onClick={() => onAnpassen?.(v)} disabled={busy}>
              {v.herkunft === 'basis-angepasst' ? 'Anpassung bearbeiten' : 'Anpassen'}
            </PflegeKnopf>
            {v.herkunft === 'basis-angepasst' ? (
              <PflegeKnopf onClick={() => onVerwerfen?.(v)} disabled={busy}>
                verwerfen
              </PflegeKnopf>
            ) : null}
            <PflegeKnopf onClick={() => onAbschalten?.(v)} disabled={busy} farbe="#B71C1C">
              abschalten
            </PflegeKnopf>
          </Box>
        ) : null}
      </Box>

      {offen ? (
        <Box component="tr">
          <Box
            component="td"
            colSpan={spalten.anzahl}
            sx={{
              padding: '2px 14px 14px',
              background: C.g50,
              borderBottom: `1px solid ${C.g100}`
            }}
          >
            {/* Unverändert die Karte aus dem Panel — ein Leseformat für die
                einzelne Strategie, inklusive Bibi-Chatfeld. Ohne caseId sperrt
                sich das Feld selbst ab und sagt das dem Nutzer. */}
            <StrategieCard v={v} caseId={caseId} />
            <Box
              sx={{
                display: 'flex',
                gap: 1.5,
                flexWrap: 'wrap',
                mt: 1,
                fontSize: 12.5,
                color: C.g500
              }}
            >
              <Box component="code">{v.id}</Box>
              {v.effektArt ? <Box component="span">{`Wirkung: ${v.effektArt}`}</Box> : null}
            </Box>
          </Box>
        </Box>
      ) : null}
    </Fragment>
  );
}

/**
 * @param {object}   p
 * @param {Array}    p.eintraege   Katalogeinträge (aus /strategie-katalog)
 * @param {Array}    p.kategorien  [{ kategorie, anzahl, autoAnlage, matcht }]
 * @param {object}   p.zaehler
 * @param {object}   p.meta        { stand, quelle }
 * @param {string}   [p.caseId]    Fall für Match-Spalte und Bibi-Chatfeld
 */
export default function StrategieKatalog({
  eintraege = [],
  kategorien = [],
  zaehler = {},
  meta = {},
  caseId = '',
  // Pflege (Martin 30.08.2026) — nur sichtbar mit Compliance-Recht.
  darfPflegen = false,
  pflegeBusy = '',
  onAnpassen,
  onAnlegen,
  onAbschalten,
  onEinschalten,
  onVerwerfen
}) {
  const [suche, setSuche] = useState('');
  const [kategorie, setKategorie] = useState('');
  const [nurAuto, setNurAuto] = useState(false);
  const [nurMatch, setNurMatch] = useState(false);
  const [offen, setOffen] = useState({});

  const mitMatch = eintraege.some((e) => e.matcht !== undefined);
  const spalten = { match: mitMatch, pflege: darfPflegen, anzahl: 5 + (mitMatch ? 1 : 0) + (darfPflegen ? 1 : 0) };

  const gefiltert = useMemo(() => {
    const q = suche.trim().toLowerCase();

    return eintraege.filter((e) => {
      if (kategorie && e.kategorie !== kategorie) return false;
      if (nurAuto && !e.autoAnlageEffektiv) return false;
      if (nurMatch && !e.matcht) return false;
      if (!q) return true;

      return [e.name, e.kurz, e.effektBeschreibung, e.bankKandidatenTyp, e.id]
        .filter(Boolean)
        .some((feld) => String(feld).toLowerCase().includes(q));
    });
  }, [eintraege, suche, kategorie, nurAuto, nurMatch]);

  /* Gruppierung nach Kategorie — die Gruppenkopfzeile ist genau die Zeile aus
     der Musterfall-Ansicht, nur seitenfüllend statt eingeklappt. */
  const gruppen = useMemo(() => {
    const proKat = new Map();
    for (const e of gefiltert) {
      const k = e.kategorie || 'Ohne Kategorie';
      if (!proKat.has(k)) proKat.set(k, []);
      proKat.get(k).push(e);
    }

    return [...proKat.entries()]
      .sort((a, b) => a[0].localeCompare(b[0], 'de'))
      .map(([kat, liste]) => ({
        kategorie: kat,
        eintraege: liste.slice().sort((a, b) => a.name.localeCompare(b.name, 'de'))
      }));
  }, [gefiltert]);

  const filterAktiv = Boolean(suche.trim() || kategorie || nurAuto || nurMatch);

  return (
    <>
      {/* Filterzeile */}
      <Box sx={{ display: 'flex', gap: 1.25, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box
          component="input"
          placeholder="Strategie suchen: Name, Wirkung, Bank…"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          sx={{ ...eingabeStil, width: 280 }}
        />
        <Box
          component="select"
          value={kategorie}
          onChange={(e) => setKategorie(e.target.value)}
          sx={{ ...eingabeStil, maxWidth: 420 }}
        >
          <option value="">{`Alle Kategorien (${zaehler.gesamt ?? eintraege.length})`}</option>
          {kategorien.map((k) => (
            <option key={k.kategorie} value={k.kategorie}>
              {`${k.kategorie} (${k.anzahl})`}
            </option>
          ))}
        </Box>
        <FlachKnopf
          onClick={() => setNurAuto((a) => !a)}
          title={HINWEIS.katalogFilterAuto}
          sx={nurAuto ? { borderColor: '#2E7D32', color: '#2E7D32' } : undefined}
        >
          {`Auto-Anlage (${zaehler.autoAnlage ?? 0})`}
        </FlachKnopf>
        {mitMatch ? (
          <FlachKnopf
            onClick={() => setNurMatch((a) => !a)}
            title={HINWEIS.katalogFilterMatch}
            sx={nurMatch ? { borderColor: '#2E7D32', color: '#2E7D32' } : undefined}
          >
            {`Matcht diesen Fall (${zaehler.matcht ?? 0})`}
          </FlachKnopf>
        ) : null}
        {filterAktiv ? (
          <FlachKnopf
            onClick={() => {
              setSuche('');
              setKategorie('');
              setNurAuto(false);
              setNurMatch(false);
            }}
          >
            Filter zurücksetzen
          </FlachKnopf>
        ) : null}
        {darfPflegen && onAnlegen ? (
          <FlachKnopf
            onClick={onAnlegen}
            sx={{ borderColor: '#2E7D32', color: '#2E7D32' }}
            title="Eigene Strategie anlegen — gilt firmenweit."
          >
            + Eigene Strategie
          </FlachKnopf>
        ) : null}
        <Box sx={{ flex: 1 }} />
        <Box sx={{ fontSize: 12.5, color: C.g500 }}>
          {`${gefiltert.length} von ${eintraege.length} Ideen` +
            `${meta.stand ? ` · Katalogstand ${meta.stand}` : ''}`}
        </Box>
      </Box>

      {gruppen.length === 0 ? (
        <Panel sx={{ textAlign: 'center', color: C.g500, padding: '40px' }}>
          {HINWEIS.katalogLeer}
        </Panel>
      ) : (
        gruppen.map((g) => (
          <Box key={g.kategorie} sx={{ mb: 2.5 }}>
            {/* Martins zitierte Zeile: „§14 Kombinations-Strategien · 9 Idee(n)".
                Der Zusatz „· N matchen diesen Fall" erscheint NUR mit Fall. */}
            <Box
              sx={{
                fontSize: 12.5,
                fontWeight: 800,
                color: C.g700,
                margin: '0 0 8px',
                letterSpacing: '0.02em'
              }}
            >
              {`${g.kategorie} · ${g.eintraege.length} Idee(n)` +
                (mitMatch
                  ? ` · ${g.eintraege.filter((e) => e.matcht).length} matchen diesen Fall`
                  : '')}
            </Box>
            <Box
              sx={{
                background: C.white,
                border: `1px solid ${C.border}`,
                borderRadius: '10px',
                overflow: 'auto'
              }}
            >
              <Box
                component="table"
                sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}
              >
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
                    <Box component="th" sx={{ ...kopfZelle, width: 28 }} />
                    <Box component="th" sx={kopfZelle}>
                      Strategie
                    </Box>
                    <Box component="th" sx={kopfZelle} title={HINWEIS.katalogGiltWenn}>
                      Gilt wenn
                    </Box>
                    <Box component="th" sx={kopfZelle}>
                      Konfidenz
                    </Box>
                    <Box component="th" sx={kopfZelle} title={HINWEIS.katalogFreigabe}>
                      Freigabe
                    </Box>
                    {spalten.match ? (
                      <Box component="th" sx={kopfZelle}>
                        Fall
                      </Box>
                    ) : null}
                    {spalten.pflege ? (
                      <Box component="th" sx={{ ...kopfZelle, textAlign: 'right' }}>
                        Pflege
                      </Box>
                    ) : null}
                  </Box>
                </Box>
                <Box component="tbody">
                  {g.eintraege.map((v) => (
                    <KatalogZeile
                      key={v.id}
                      v={v}
                      offen={!!offen[v.id]}
                      onToggle={() => setOffen((o) => ({ ...o, [v.id]: !o[v.id] }))}
                      caseId={caseId}
                      spalten={spalten}
                      busy={pflegeBusy === v.id}
                      onAnpassen={onAnpassen}
                      onAbschalten={onAbschalten}
                      onEinschalten={onEinschalten}
                      onVerwerfen={onVerwerfen}
                    />
                  ))}
                </Box>
              </Box>
            </Box>
          </Box>
        ))
      )}
    </>
  );
}

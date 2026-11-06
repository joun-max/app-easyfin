// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Varianten-Tabelle inkl. aufklappbarem Compliance-Diff.
//
// Der Diff zeigt je Variante: bankspezifische Strategien, den Kurz-Übergabetext
// (Copy-Button), jede Änderung am EP2-Body (alt → neu, Regel, Quelle,
// Begründung) und die Prüf-Flags des letzten Plan-Laufs.
//
// Strategie × Bankwissen (S7, Martin 25.09.2026): beim ersten Aufklappen lädt
// die Zeile EINMAL die Bewertung aller Strategien für ihre Bank
// (GET /api/antragsturbo/strategie-bankmatch) und zeigt drei Gruppen:
//   · „Passt laut Bankwissen"  (Chip wissen, grün)  — mit Belegen
//   · „Offen — Bank fragen"    (Chip wissen-offen, gelb) — offene Fragen mit
//     Antwortknöpfen; die Aussage geht per POST an dieselbe Route und die
//     Bewertung kommt neu berechnet zurück
//   · „Ausgeschlossen"          (eingeklappt, grau) — verletztes Kriterium + Aussage
// Strategien ohne Bank-Voraussetzungen laufen weiter über die Katalog-Heuristik
// (name/kategorie/alle). Bis die Antwort da ist, bei Fehler und bei Banken ohne
// hinterlegtes Wissen gilt die bisherige Anzeige (strategienFuerBank ohne Profil).
//
// caseId: optionales Prop der Tabelle; fehlt es, gilt `v.caseId` der Variante
// (api/antragsturbo/status liefert die Varianten-Dokumente vollständig).
// ─────────────────────────────────────────────────────────────────────────────
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { empfohlenerEinreichungsweg } from './einreichungsweg';

import Box from '@mui/material/Box';

import { fmtWert, StatusBadge } from './Bausteine';
import StrategieDialogFeld from './StrategieDialogFeld';
import * as quelle from './datenquelle';
import { strategienFuerBank } from './strategieBankMatch';
import { BANK_ANTWORT_KNOEPFE, BANK_STATUS_LABEL, C, HINWEIS, MATCH_GRUND_META } from './texte';

/** Stabile leere Liste — ein frisches `[]` je Render würde den Dialogverlauf zurücksetzen. */
const LEER = [];

const zelle = {
  padding: '10px 12px',
  borderBottom: `1px solid ${C.g100}`,
  verticalAlign: 'top'
};

function TabellenKnopf({ onClick, disabled, title, farbe, children }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      sx={{
        border: `1px solid ${C.g300}`,
        background: C.white,
        borderRadius: '6px',
        padding: '4px 10px',
        fontSize: 12.5,
        cursor: disabled ? 'default' : 'pointer',
        color: farbe ?? C.g700,
        fontWeight: farbe ? 700 : 400,
        opacity: disabled ? 0.5 : 1,
        marginRight: '6px',
        fontFamily: 'inherit'
      }}>
      {children}
    </Box>
  );
}

/** Empfohlener Einreichungsweg als Plaketten-Chip (Grund im Tooltip). */
export function Plakette({ bankName, kategorie, einreichungsweg }) {
  const p = empfohlenerEinreichungsweg({ bankName, kategorie, einreichungsweg });

  return (
    <Box
      component="span"
      title={`${p.grund}${p.quelle === 'bank' ? '' : ' (Regel Kredithaus24, 06.09.2026)'}`}
      sx={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '6px',
        fontSize: 12.5,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        color: '#0D47A1',
        background: 'rgba(25,118,210,0.10)'
      }}>
      {p.label}
    </Box>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Strategie × Bankwissen (S7) — Bausteine der aufgeklappten Zeile
// ═════════════════════════════════════════════════════════════════════════════

/** Stand einer Bankaussage kurz: ISO-Datum → TT.MM.JJJJ, sonst wörtlich. */
function standKurz(stand) {
  const s = String(stand ?? '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
  }

  return s;
}

function kuerze(text, max = 90) {
  const t = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();

  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

/** Zähler aus `profilStand` — die Route darf Zahl, Liste oder Objekt liefern. */
function zaehle(x) {
  if (Array.isArray(x)) return x.length;
  if (x && typeof x === 'object') return Object.keys(x).length;
  const n = Number(x);

  return Number.isFinite(n) ? n : 0;
}

/** Beleg kompakt: `Kriterium · Status · Stand · Text (gekürzt)`. */
export function belegZeile(b) {
  const status = b?.status ? (BANK_STATUS_LABEL[b.status] ?? String(b.status)) : '';
  const wert =
    b?.wert !== undefined && b?.wert !== null && String(b.wert) !== '' ? `Wert ${b.wert}` : '';
  const ohneAussage =
    b?.erfuellt === null || b?.erfuellt === undefined ? HINWEIS.belegKeineAussage : '';

  return [
    `${b?.kriterium ?? ''}${b?.pflicht ? ' (Pflicht)' : ''}`,
    status || wert || ohneAussage,
    standKurz(b?.stand),
    kuerze(b?.text)
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Tooltip eines Belegs: voller Text, Erwartung, Hinweis, Quelle. */
function belegTitel(b) {
  const erwartet = Array.isArray(b?.erwartet) ? b.erwartet.join(' / ') : String(b?.erwartet ?? '');

  return [
    b?.text ? String(b.text) : '',
    erwartet ? `Erwartet: ${erwartet}` : '',
    b?.hinweis ? `Hinweis: ${b.hinweis}` : '',
    b?.quelleDetail || b?.quelle ? `Quelle: ${b.quelleDetail || b.quelle}` : ''
  ]
    .filter(Boolean)
    .join('\n');
}

/** Offene Fragen aus den Strategien ableiten, falls die Route keine Sammelliste schickt. */
function fragenAusStrategien(liste) {
  const proKriterium = new Map();
  for (const s of liste ?? []) {
    for (const f of s?.bankBewertung?.offeneFragen ?? []) {
      const alt = proKriterium.get(f.kriterium);
      if (alt) {
        if (!alt.strategien.includes(s.name)) alt.strategien.push(s.name);
      } else {
        proKriterium.set(f.kriterium, {
          kriterium: f.kriterium,
          frage: f.frage,
          strategien: [s.name]
        });
      }
    }
  }

  return [...proKriterium.values()];
}

/** Chip je matchGrund — Farben aus texte.js#MATCH_GRUND_META, Tooltip aus HINWEIS. */
function GrundChip({ grund }) {
  const [farbe, flaeche, rahmen] = MATCH_GRUND_META[grund] ?? MATCH_GRUND_META.alle;

  return (
    <Box
      component="span"
      title={HINWEIS.matchGrundTitel[grund] ?? ''}
      sx={{
        fontSize: 13.5,
        fontWeight: 800,
        color: farbe,
        background: flaeche,
        border: `1px solid ${rahmen}`,
        padding: '1px 8px',
        borderRadius: '99px',
        whiteSpace: 'nowrap',
        flexShrink: 0
      }}>
      {grund}
    </Box>
  );
}

/** erfuellt true/false/null → Symbol + Farbe. */
const BELEG_ICON = {
  true: ['✓', '#1B5E20'],
  false: ['✗', '#B71C1C'],
  null: ['?', '#6D4C00']
};

/** Eine Strategie in der Variantenzeile — optional mit Belegen und Bank-Dialog. */
function StrategieZeile({ s, grund, belege = LEER, gedaempft = false, dialog = null }) {
  return (
    <Box sx={{ color: gedaempft ? C.g500 : C.g700 }}>
      <Box
        sx={{
          fontSize: 13.5,
          display: 'flex',
          gap: 0.75,
          alignItems: 'baseline',
          flexWrap: 'wrap'
        }}>
        <GrundChip grund={grund} />
        <b>{s.name}</b>
        {s.kurz ? (
          <Box component="span" sx={{ color: C.g500 }}>
            {s.kurz}
          </Box>
        ) : null}
        {s.autoAnlageEffektiv && !gedaempft ? (
          <Box
            component="span"
            sx={{
              fontSize: 13.5,
              fontWeight: 800,
              color: '#1B5E20',
              background: 'var(--ef-ton-gruen)',
              padding: '0 7px',
              borderRadius: '99px'
            }}>
            auto-anlagefähig
          </Box>
        ) : null}
        {dialog?.knopf ?? null}
      </Box>
      {belege.length > 0 ? (
        <Box component="ul" sx={{ margin: '3px 0 0', paddingLeft: '22px', listStyle: 'none' }}>
          {belege.map((b, i) => {
            const [icon, farbe] = BELEG_ICON[String(b?.erfuellt ?? null)] ?? BELEG_ICON.null;

            return (
              <Box
                component="li"
                key={`${b?.kriterium ?? 'beleg'}-${i}`}
                title={belegTitel(b)}
                sx={{ fontSize: 14, lineHeight: 1.45, color: gedaempft ? C.g500 : C.g600 }}>
                <Box
                  component="span"
                  sx={{ fontWeight: 800, color: gedaempft ? C.g500 : farbe, marginRight: '6px' }}>
                  {icon}
                </Box>
                {belegZeile(b)}
              </Box>
            );
          })}
        </Box>
      ) : null}
      {dialog?.feld ?? null}
    </Box>
  );
}

/** Gruppenkopf + Liste. */
function Gruppe({ titel, farbe, anzahl, children }) {
  return (
    <Box sx={{ mt: 1.25 }}>
      <Box sx={{ fontSize: 13.5, fontWeight: 800, color: farbe, mb: 0.6 }}>
        {`${titel} (${anzahl})`}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.9 }}>{children}</Box>
    </Box>
  );
}

/** Eine offene Frage an die Bank mit Antwortknöpfen und kurzem Textfeld. */
function BankFrage({ frage, onAussage }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState('');
  const [fehler, setFehler] = useState('');

  const antworten = async (status) => {
    setBusy(status);
    setFehler('');
    try {
      await onAussage(frage.kriterium, status, text.trim());
      setText('');
    } catch (f) {
      setFehler(f?.message || 'Speichern fehlgeschlagen.');
    } finally {
      setBusy('');
    }
  };

  const betrifft = Array.isArray(frage.strategien) ? frage.strategien.filter(Boolean) : [];

  return (
    <Box
      sx={{
        background: C.white,
        border: '1px solid #FFE082',
        borderLeft: '4px solid #FFE082',
        borderRadius: '7px',
        padding: '8px 10px'
      }}>
      <Box sx={{ fontSize: 13.5, fontWeight: 700, color: C.g900, lineHeight: 1.45 }}>
        {frage.frage || frage.kriterium}
      </Box>
      <Box sx={{ fontSize: 14, color: C.g500, mt: 0.25 }}>
        {[frage.kriterium, betrifft.length ? HINWEIS.bankFrageBetrifft(betrifft.join(', ')) : '']
          .filter(Boolean)
          .join(' · ')}
      </Box>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center', mt: 0.75 }}>
        <Box
          component="input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={HINWEIS.bankAntwortPlatzhalter}
          disabled={Boolean(busy)}
          aria-label={`Bankaussage zu ${frage.kriterium}`}
          sx={{
            flex: '1 1 240px',
            minWidth: 180,
            fontSize: 14,
            fontFamily: 'inherit',
            color: C.g900,
            background: C.white,
            border: `1px solid ${C.g300}`,
            borderRadius: '6px',
            padding: '5px 8px'
          }}
        />
        {BANK_ANTWORT_KNOEPFE.map(([status, label, farbe, flaeche, rahmen]) => (
          <Box
            key={status}
            component="button"
            type="button"
            disabled={Boolean(busy)}
            onClick={() => antworten(status)}
            title={HINWEIS.bankAntwortTitel}
            sx={{
              border: `1px solid ${rahmen}`,
              background: flaeche,
              color: farbe,
              fontWeight: 800,
              fontSize: 14,
              borderRadius: '6px',
              padding: '4px 10px',
              cursor: busy ? 'default' : 'pointer',
              opacity: busy && busy !== status ? 0.5 : 1,
              whiteSpace: 'nowrap',
              fontFamily: 'inherit'
            }}>
            {busy === status ? 'Speichert…' : label}
          </Box>
        ))}
      </Box>
      {fehler ? <Box sx={{ mt: 0.5, fontSize: 14, color: '#B71C1C' }}>{fehler}</Box> : null}
    </Box>
  );
}

/** „Ausgeschlossen" — eingeklappt, grau, mit verletztem Kriterium und Bankaussage. */
function AusgeschlossenGruppe({ liste }) {
  const [auf, setAuf] = useState(false);
  if (!liste.length) return null;

  return (
    <Box sx={{ mt: 1.25 }}>
      <Box
        component="button"
        type="button"
        onClick={() => setAuf((a) => !a)}
        title={HINWEIS.matchGrundTitel.ausgeschlossen}
        sx={{
          border: 'none',
          background: 'transparent',
          color: C.g600,
          fontWeight: 800,
          fontSize: 13.5,
          cursor: 'pointer',
          padding: 0,
          fontFamily: 'inherit',
          textAlign: 'left'
        }}>
        {`${HINWEIS.bankwissenGruppe.ausgeschlossen} (${liste.length}) · ${
          auf ? HINWEIS.ausgeschlossenZu : HINWEIS.ausgeschlossenAuf(liste.length)
        }`}
      </Box>
      {auf ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.9, mt: 0.6 }}>
          {liste.map((s) => (
            <StrategieZeile
              key={s.id}
              s={s}
              grund="ausgeschlossen"
              gedaempft
              belege={(s.bankBewertung?.belege ?? []).filter(
                (b) => b?.pflicht && b?.erfuellt === false
              )}
            />
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

/**
 * Strategie-Block der aufgeklappten Zeile. Mit Bankwissen die drei Gruppen,
 * sonst (lädt / Fehler / kein Profil) die bisherige Heuristik-Liste.
 * Exportiert für Render-Prüfungen ohne Browser (Zustand kommt als Props).
 */
export function BankStrategienBlock({
  bankName,
  bankStrategien,
  bmStatus,
  bmFehler,
  bmMeldung,
  bankmatch,
  wissenAktiv,
  onAussage,
  dialogFuer
}) {
  const passend = bankmatch?.passend ?? LEER;
  const offen = bankmatch?.unbekannt ?? LEER;
  const ausgeschlossen = bankmatch?.ausgeschlossen ?? LEER;
  // Strategien OHNE Bank-Voraussetzungen: weiter über den Katalogtext.
  const heuristik = wissenAktiv
    ? strategienFuerBank(bankmatch?.ohneVoraussetzung ?? [], {
        name: bankmatch?.bank?.name || bankName,
        kategorie: bankmatch?.bank?.kategorie
      })
    : LEER;
  let fragen = LEER;
  if (wissenAktiv) {
    fragen = bankmatch?.offeneFragen?.length ? bankmatch.offeneFragen : fragenAusStrategien(offen);
  }
  const anzahl = wissenAktiv
    ? passend.length + offen.length + heuristik.length
    : bankStrategien.length;

  if (!wissenAktiv && !bankStrategien.length && bmStatus !== 'laedt') return null;

  const ps = bankmatch?.profilStand;
  let hinweisZeile = '';
  if (bmStatus === 'laedt') hinweisZeile = HINWEIS.bankwissenLaedt;
  else if (bmStatus === 'fehler') hinweisZeile = HINWEIS.bankwissenFehler(bmFehler);
  else if (bmStatus === 'fertig' && !wissenAktiv) hinweisZeile = HINWEIS.bankwissenKeinProfil;

  return (
    <Box
      sx={{
        background: C.white,
        border: '1px solid #D1C4E9',
        borderRadius: '7px',
        padding: '10px 12px',
        mt: 0.75
      }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <Box sx={{ fontSize: 13.5, fontWeight: 800, color: '#4527A0' }}>
          {`Optimierungs-Strategien für ${bankName || 'diese Bank'} (${anzahl})`}
        </Box>
        {wissenAktiv && ps ? (
          <Box sx={{ fontSize: 14, color: C.g500 }}>
            {HINWEIS.bankwissenProfilStand(
              zaehle(ps.ep2Kriterien),
              zaehle(ps.regeln),
              zaehle(ps.qp)
            )}
          </Box>
        ) : null}
        {bmMeldung ? (
          <Box sx={{ fontSize: 14, fontWeight: 700, color: '#1B5E20' }}>{bmMeldung}</Box>
        ) : null}
      </Box>
      {hinweisZeile ? (
        <Box sx={{ fontSize: 14, color: C.g500, mt: 0.5 }}>{hinweisZeile}</Box>
      ) : null}

      {wissenAktiv ? (
        <>
          {passend.length > 0 ? (
            <Gruppe
              titel={HINWEIS.bankwissenGruppe.passend}
              farbe="#1B5E20"
              anzahl={passend.length}>
              {passend.map((s) => (
                <StrategieZeile
                  key={s.id}
                  s={s}
                  grund="wissen"
                  belege={s.bankBewertung?.belege ?? LEER}
                  dialog={dialogFuer(s)}
                />
              ))}
            </Gruppe>
          ) : null}

          {offen.length > 0 || fragen.length > 0 ? (
            <Gruppe titel={HINWEIS.bankwissenGruppe.offen} farbe="#6D4C00" anzahl={offen.length}>
              {offen.map((s) => (
                <StrategieZeile
                  key={s.id}
                  s={s}
                  grund="wissen-offen"
                  belege={s.bankBewertung?.belege ?? LEER}
                  dialog={dialogFuer(s)}
                />
              ))}
              {fragen.length > 0 ? (
                <Box sx={{ mt: 0.5 }}>
                  <Box sx={{ fontSize: 14, fontWeight: 800, color: '#6D4C00', mb: 0.6 }}>
                    {HINWEIS.bankFragenTitel(bankName)}
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {fragen.map((f) => (
                      <BankFrage key={f.kriterium} frage={f} onAussage={onAussage} />
                    ))}
                  </Box>
                </Box>
              ) : null}
            </Gruppe>
          ) : null}

          {heuristik.length > 0 ? (
            <Gruppe
              titel={HINWEIS.bankwissenGruppe.heuristik}
              farbe="#4527A0"
              anzahl={heuristik.length}>
              {heuristik.map((s) => (
                <StrategieZeile key={s.id} s={s} grund={s.matchGrund} />
              ))}
            </Gruppe>
          ) : null}

          <AusgeschlossenGruppe liste={ausgeschlossen} />

          {anzahl === 0 && ausgeschlossen.length === 0 ? (
            <Box sx={{ fontSize: 14, color: C.g500, mt: 0.75 }}>{HINWEIS.bankwissenLeer}</Box>
          ) : null}
        </>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 0.75 }}>
          {bankStrategien.map((s) => (
            <StrategieZeile key={s.id} s={s} grund={s.matchGrund} />
          ))}
        </Box>
      )}

      <Box sx={{ fontSize: 13.5, color: C.g500, mt: 1, lineHeight: 1.45 }}>
        {wissenAktiv ? HINWEIS.bankwissenFuss : HINWEIS.strategieMatchFuss}
      </Box>
    </Box>
  );
}

/** Eine Varianten-Zeile + (optional) der aufgeklappte Diff. */
function VariantenZeile({
  id,
  v,
  fl,
  gewaehlt,
  offen,
  onSelect,
  onToggle,
  onUebergabe,
  uebergabeBusy,
  bankStrategien,
  caseId,
  vorgang,
  vorgangBusy,
  onVorgangAnlegen,
  onVorgangOeffnen
}) {
  const anz = (v.aenderungen ?? []).length;
  const bankId = v.bankId ? String(v.bankId) : '';

  // ── Bankwissen (S7): einmal beim ersten Aufklappen laden ──────────────────
  // '' = noch nicht angefragt · 'laedt' · 'fertig' · 'fehler'
  const [bmStatus, setBmStatus] = useState('');
  const [bmFehler, setBmFehler] = useState('');
  const [bmMeldung, setBmMeldung] = useState('');
  const [bankmatch, setBankmatch] = useState(null);
  const angefragt = useRef(false);
  const lebt = useRef(true);
  // Bank-Dialog je Strategie (höchstens einer offen) + geladene Verläufe.
  const [dialogOffen, setDialogOffen] = useState('');
  const [verlaeufe, setVerlaeufe] = useState({});

  useEffect(() => {
    lebt.current = true;

    return () => {
      lebt.current = false;
    };
  }, []);

  const ladeBankwissen = useCallback(async () => {
    setBmStatus('laedt');
    setBmFehler('');
    try {
      const d = await quelle.strategieBankmatchLaden(caseId, bankId);
      if (!lebt.current) return;
      setBankmatch(d?.data ?? null);
      setBmStatus('fertig');
    } catch (f) {
      if (!lebt.current) return;
      setBmFehler(f?.message || 'unbekannter Fehler');
      setBmStatus('fehler');
    }
  }, [caseId, bankId]);

  useEffect(() => {
    if (!offen || !caseId || !bankId || angefragt.current) return;
    angefragt.current = true;
    ladeBankwissen();
  }, [offen, caseId, bankId, ladeBankwissen]);

  // Bankaussage festhalten → Route rechnet neu und liefert dieselbe Form zurück.
  const speichereAussage = useCallback(
    async (kriterium, status, text) => {
      setBmMeldung('');
      const d = await quelle.bankAussageSpeichern(caseId, bankId, { kriterium, status, text });
      if (!lebt.current) return;
      if (d?.data) {
        setBankmatch(d.data);
        setBmStatus('fertig');
      } else {
        await ladeBankwissen();
      }
      setBmMeldung(HINWEIS.bankAntwortGespeichert);
    },
    [caseId, bankId, ladeBankwissen]
  );

  const ps = bankmatch?.profilStand;
  // Ohne hinterlegtes Bankwissen wäre alles „offen" — dann gilt die Heuristik.
  // Fehlt profilStand in der Antwort, zählt jede belegte Entscheidung als Profil.
  const hatProfil = ps
    ? zaehle(ps.ep2Kriterien) + zaehle(ps.regeln) + zaehle(ps.qp) > 0
    : (bankmatch?.passend?.length ?? 0) + (bankmatch?.ausgeschlossen?.length ?? 0) > 0;
  const wissenAktiv = bmStatus === 'fertig' && Boolean(bankmatch) && hatProfil;

  const dialogUmschalten = (s) => {
    if (dialogOffen === s.id) {
      setDialogOffen('');

      return;
    }
    setDialogOffen(s.id);
    if (verlaeufe[s.id] || !caseId) return;
    quelle
      .strategieDialogLaden(caseId, s.id)
      .then((d) => {
        if (lebt.current) setVerlaeufe((m) => ({ ...m, [s.id]: d?.dialog?.[s.id] ?? [] }));
      })
      .catch(() => {
        // Ohne gespeicherten Verlauf startet das Feld leer — kein Grund zu blockieren.
      });
  };

  const verlaufMerken = useCallback((strategieId, neu) => {
    setVerlaeufe((m) => ({ ...m, [strategieId]: neu }));
  }, []);

  // Knopf + (bei Bedarf) das bankbezogene Dialogfeld unter einer Strategie.
  const dialogFuer = (s) =>
    caseId && bankId
      ? {
          knopf: (
            <Box
              component="button"
              type="button"
              onClick={() => dialogUmschalten(s)}
              title={HINWEIS.dialogBelegbasis(v.bankName)}
              sx={{
                border: 'none',
                background: 'transparent',
                color: '#4527A0',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                padding: 0,
                fontFamily: 'inherit'
              }}>
              {dialogOffen === s.id
                ? HINWEIS.bankDialogSchliessen
                : HINWEIS.bankDialogOeffnen(v.bankName)}
            </Box>
          ),
          feld:
            dialogOffen === s.id ? (
              <StrategieDialogFeld
                strategie={s}
                caseId={caseId}
                bankId={bankId}
                bankName={v.bankName}
                verlauf={verlaeufe[s.id] ?? LEER}
                onVerlauf={verlaufMerken}
                startOffen
              />
            ) : null
        }
      : null;

  // Plakette in der zugeklappten Zeile: mit Bankwissen „x passen · y offen".
  const wissenPassend = wissenAktiv ? (bankmatch.passend?.length ?? 0) : 0;
  const wissenOffen = wissenAktiv ? (bankmatch.unbekannt?.length ?? 0) : 0;
  const plaketteTitel = (
    wissenAktiv ? [...(bankmatch.passend ?? []), ...(bankmatch.unbekannt ?? [])] : bankStrategien
  )
    .slice(0, 5)
    .map((s) => s.name)
    .join(' · ');
  let plaketteText = '';
  if (wissenAktiv && wissenPassend + wissenOffen > 0) {
    plaketteText = `⚡ ${wissenPassend} passen · ${wissenOffen} offen`;
  } else if (bankStrategien.length > 0) {
    plaketteText = `⚡ ${bankStrategien.length} Strategie(n)`;
  }

  return (
    <Fragment>
      <Box component="tr" sx={{ background: offen ? C.g50 : 'transparent' }}>
        <Box component="td" sx={{ ...zelle, width: 34 }}>
          {v.status === 'geplant' ? (
            <input
              type="checkbox"
              checked={gewaehlt}
              onChange={(e) => onSelect(e.target.checked)}
            />
          ) : null}
        </Box>
        <Box component="td" sx={zelle}>
          <Box sx={{ fontWeight: 700, color: C.g900 }}>{v.bankName || String(v.bankId)}</Box>
          <Box sx={{ fontSize: 12.5, color: C.g500 }}>
            {[v.bankKategorie, v.produktKey].filter(Boolean).join(' · ') || '—'}
          </Box>
        </Box>
        {/* Spalte „Einreichung" — empfohlene Plakette (Martin 06.09.2026: Sparkassen/LBS → Forum,
            VR-Banken → Baufinex, ING → Prohyp, Drittbanken → Concordia). */}
        <Box component="td" sx={zelle}>
          <Plakette bankName={v.bankName} kategorie={v.bankKategorie} />
        </Box>
        <Box component="td" sx={zelle}>
          <StatusBadge status={v.status} />
        </Box>
        <Box component="td" sx={zelle}>
          {v.machbarkeit ? (
            <Box
              component="span"
              title={
                v.machbarkeit.koGesperrt
                  ? `K.O.: ${(v.machbarkeit.koKriterien ?? []).map((k) => k.kriterium).join(', ')}`
                  : `Abdeckung ${v.machbarkeit.abdeckung?.prozent ?? 0} %`
              }
              sx={{
                marginRight: '8px',
                fontSize: 12,
                fontWeight: 800,
                padding: '1px 8px',
                borderRadius: '99px',
                color:
                  v.machbarkeit.ampel === 'rot'
                    ? '#B71C1C'
                    : v.machbarkeit.ampel === 'gelb'
                      ? '#6D4C00'
                      : '#1B5E20',
                background:
                  v.machbarkeit.ampel === 'rot'
                    ? '#FFEBEE'
                    : v.machbarkeit.ampel === 'gelb'
                      ? '#FFF8E1'
                      : '#E8F5E9'
              }}>
              {v.machbarkeit.koGesperrt ? 'K.O.' : `Score ${v.machbarkeit.machbarkeitScore}`}
            </Box>
          ) : null}
          {v.ranking?.rang ? (
            <Box
              component="span"
              title={v.ranking.begruendung || ''}
              sx={{
                marginRight: '8px',
                fontSize: 12,
                fontWeight: 800,
                padding: '1px 8px',
                borderRadius: '99px',
                color: '#4527A0',
                background: 'var(--ef-ton-lila, #EDE7F6)'
              }}>
              {`#${v.ranking.rang} · ${v.ranking.punkte} P.${
                v.ranking.kondition?.effektivzins
                  ? ` · ${Number(v.ranking.kondition.effektivzins).toFixed(2)} %`
                  : ''
              }`}
            </Box>
          ) : null}
          <Box component="span" sx={{ fontWeight: 700, color: anz ? '#1976D2' : C.g500 }}>
            {anz}
          </Box>
          <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
            {' Anpassung(en)'}
          </Box>
          {plaketteText ? (
            <Box
              component="span"
              title={plaketteTitel}
              sx={{
                marginLeft: '8px',
                fontSize: 12,
                fontWeight: 800,
                color: '#4527A0',
                background: 'var(--ef-ton-lila)',
                padding: '1px 8px',
                borderRadius: '99px'
              }}>
              {plaketteText}
            </Box>
          ) : null}
          {fl.length > 0 ? (
            <Box
              component="span"
              sx={{
                marginLeft: '8px',
                fontSize: 12,
                fontWeight: 800,
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                border: '1px solid #FFE082',
                padding: '1px 8px',
                borderRadius: '99px'
              }}>
              {`⚠ ${fl.length} Prüf-Flag(s)`}
            </Box>
          ) : null}
        </Box>
        {/* Eigener EasyBaufi-Pro-Vorgang dieser Bankvariante (Martin 30.08.2026).
            Der Vorgang existiert NUR im Antragsturbo — deshalb steht sein
            Einstieg hier in der Zeile und nicht in der EasyBaufi-Fallliste. */}
        <Box component="td" sx={{ ...zelle, whiteSpace: 'nowrap' }}>
          {vorgang ? (
            <>
              <TabellenKnopf
                onClick={() => onVorgangOeffnen(vorgang._id)}
                title={HINWEIS.workflowOeffnenTitel}
                farbe="#6D28D9">
                ⚡ Felder im Workflow →
              </TabellenKnopf>
              <Box sx={{ fontSize: 12, color: C.g500, mt: 0.4 }}>
                {`${vorgang.vorgangsnummer}${
                  vorgang.anpassungen ? ` · ${vorgang.anpassungen} Anpassung(en)` : ''
                }`}
              </Box>
            </>
          ) : (
            <TabellenKnopf
              onClick={() => onVorgangAnlegen(id)}
              disabled={vorgangBusy}
              title={HINWEIS.vorgangAnlegenTitel}>
              {vorgangBusy ? 'Legt an…' : '+ Pro-Vorgang'}
            </TabellenKnopf>
          )}
        </Box>
        <Box component="td" sx={{ ...zelle, textAlign: 'right', whiteSpace: 'nowrap' }}>
          <TabellenKnopf
            onClick={onUebergabe}
            disabled={uebergabeBusy}
            title={HINWEIS.uebergabeTitel}
            farbe="#7B1FA2">
            {uebergabeBusy
              ? 'Erstellt…'
              : v.uebergabeschreiben?.kurzText
                ? 'Übergabe neu'
                : 'Übergabe'}
          </TabellenKnopf>
          <TabellenKnopf onClick={onToggle}>
            {offen ? 'Diff schließen ▲' : 'Diff anzeigen ▼'}
          </TabellenKnopf>
        </Box>
      </Box>

      {offen ? (
        <Box component="tr">
          <Box
            component="td"
            colSpan={7}
            sx={{
              padding: '2px 14px 14px',
              background: C.g50,
              borderBottom: `1px solid ${C.g100}`
            }}>
            <BankStrategienBlock
              bankName={v.bankName}
              bankStrategien={bankStrategien}
              bmStatus={bmStatus}
              bmFehler={bmFehler}
              bmMeldung={bmMeldung}
              bankmatch={bankmatch}
              wissenAktiv={wissenAktiv}
              onAussage={speichereAussage}
              dialogFuer={dialogFuer}
            />

            {v.uebergabeschreiben?.kurzText ? (
              <Box
                sx={{
                  background: C.white,
                  border: `1px solid ${C.g200}`,
                  borderRadius: '7px',
                  padding: '8px 10px',
                  mt: 0.75
                }}>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                  <Box component="span" sx={{ fontSize: 12, fontWeight: 800, color: '#7B1FA2' }}>
                    KURZ-ÜBERGABETEXT (für das Europace-2-Übergabefeld)
                  </Box>
                  <Box
                    component="button"
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(v.uebergabeschreiben.kurzText)}
                    sx={{
                      border: `1px solid ${C.g300}`,
                      background: C.white,
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: 12,
                      cursor: 'pointer',
                      color: C.g700,
                      fontFamily: 'inherit'
                    }}>
                    Kopieren
                  </Box>
                  <Box component="span" sx={{ fontSize: 12, color: C.g500 }}>
                    {`Erklärversion (Kreditvotum) liegt in der Akte · erstellt ${
                      v.uebergabeschreiben.erstelltAm
                        ? new Date(v.uebergabeschreiben.erstelltAm).toLocaleString('de-DE')
                        : ''
                    }`}
                  </Box>
                </Box>
                <Box
                  component="pre"
                  sx={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    fontSize: 12.5,
                    fontFamily: 'inherit',
                    color: C.g700
                  }}>
                  {v.uebergabeschreiben.kurzText}
                </Box>
              </Box>
            ) : null}

            {anz === 0 && fl.length === 0 ? (
              <Box sx={{ fontSize: 13.5, color: C.g500, padding: '8px 0' }}>{HINWEIS.diffLeer}</Box>
            ) : null}

            {(v.aenderungen ?? []).map((a, i) => (
              <Box
                key={`${a.feld}-${i}`}
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1.25,
                  alignItems: 'baseline',
                  padding: '7px 10px',
                  background: C.white,
                  border: `1px solid ${C.g200}`,
                  borderRadius: '7px',
                  mt: 0.75,
                  fontSize: 12
                }}>
                <Box component="code" sx={{ fontWeight: 700, color: C.g900 }}>
                  {a.feld}
                </Box>
                <Box component="span" sx={{ color: C.g600 }}>
                  {`${fmtWert(a.alt)} → `}
                  <b style={{ color: '#1976D2' }}>{fmtWert(a.neu)}</b>
                </Box>
                {a.regelId != null ? (
                  <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
                    {`Regel ${String(a.regelId)}`}
                  </Box>
                ) : null}
                {a.quelle ? (
                  <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
                    {`Quelle: ${a.quelle}`}
                  </Box>
                ) : null}
                {a.begruendung ? (
                  <Box component="span" sx={{ flexBasis: '100%', color: C.g600 }}>
                    {a.begruendung}
                  </Box>
                ) : null}
              </Box>
            ))}

            {fl.map((f, i) => (
              <Box
                key={`flag-${i}`}
                sx={{
                  padding: '7px 10px',
                  background: 'var(--ef-ton-gelb)',
                  border: '1px solid #FFE082',
                  borderLeft: '4px solid #FBC02D',
                  borderRadius: '7px',
                  mt: 0.75,
                  fontSize: 13.5,
                  color: '#6D4C00'
                }}>
                <b>{`Prüf-Flag · ${f.kriterium}`}</b>
                {` — ${f.hinweisText}`}
                {f.feldPfad ? (
                  <>
                    {' · '}
                    <Box component="code">{f.feldPfad}</Box>
                  </>
                ) : null}
                {f.quelle ? ` · Quelle: ${f.quelle}` : null}
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}
    </Fragment>
  );
}

export default function VariantenTabelle({
  varianten,
  strategieVorschlaege,
  // Vorgang für das Bankwissen je Zeile (S7). Optional: ohne Prop gilt
  // `v.caseId` der Variante — Modul.jsx muss dafür nicht angefasst werden.
  caseId = '',
  flags,
  sel,
  setSel,
  offen,
  setOffen,
  dokuBusy,
  onUebergabe,
  // Varianten-Vorgänge: varianteId → { _id, vorgangsnummer, anpassungen, … }
  vorgangProVariante = {},
  vorgangBusy = '',
  onVorgangAnlegen = () => {},
  onVorgangOeffnen = () => {}
}) {
  const geplantIds = varianten.filter((v) => v.status === 'geplant').map((v) => String(v._id));
  const alleGewaehlt = geplantIds.length > 0 && geplantIds.every((id) => sel[id]);

  return (
    <Box
      sx={{
        background: C.white,
        border: `1px solid ${C.border}`,
        borderRadius: '10px',
        overflow: 'auto'
      }}>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <Box component="thead">
          <Box
            component="tr"
            sx={{
              textAlign: 'left',
              color: C.g500,
              fontSize: 12,

              letterSpacing: '0.05em'
            }}>
            <Box
              component="th"
              sx={{ padding: '11px 12px', borderBottom: `1px solid ${C.border}`, width: 34 }}>
              <input
                type="checkbox"
                checked={alleGewaehlt}
                disabled={geplantIds.length === 0}
                onChange={(e) => {
                  const an = e.target.checked;
                  setSel(an ? Object.fromEntries(geplantIds.map((id) => [id, true])) : {});
                }}
              />
            </Box>
            {['Bank', 'Einreichung', 'Status', 'Anpassungen', 'Pro-Vorgang', ''].map((h, i) => (
              <Box
                key={h || `leer-${i}`}
                component="th"
                sx={{
                  padding: '11px 12px',
                  borderBottom: `1px solid ${C.border}`,
                  fontWeight: 700
                }}>
                {h}
              </Box>
            ))}
          </Box>
        </Box>
        <Box component="tbody">
          {varianten.map((v) => {
            const id = String(v._id);

            return (
              <VariantenZeile
                key={id}
                id={id}
                v={v}
                fl={flags[id] ?? []}
                gewaehlt={!!sel[id]}
                offen={!!offen[id]}
                uebergabeBusy={dokuBusy === id}
                bankStrategien={strategienFuerBank(strategieVorschlaege ?? [], {
                  name: v.bankName,
                  kategorie: v.bankKategorie
                })}
                caseId={String(caseId || v.caseId || '')}
                onSelect={(an) => setSel((s) => ({ ...s, [id]: an }))}
                onToggle={() => setOffen((o) => ({ ...o, [id]: !o[id] }))}
                onUebergabe={() => onUebergabe(id)}
                vorgang={vorgangProVariante[id]}
                vorgangBusy={vorgangBusy === id}
                onVorgangAnlegen={onVorgangAnlegen}
                onVorgangOeffnen={onVorgangOeffnen}
              />
            );
          })}
          {!varianten.length ? (
            <Box component="tr">
              <Box
                component="td"
                colSpan={7}
                sx={{ padding: 4, textAlign: 'center', color: C.g500 }}>
                {HINWEIS.variantenLeer}
              </Box>
            </Box>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
}

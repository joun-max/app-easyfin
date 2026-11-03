// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Fallübersicht (alle Cases mit modul: 'biz').
//
// Portiert aus easyhypo-cowork/pages/easybiz.jsx: Kopfzeile mit Zähler
// „<n> Vorgänge", 350 ms entprelltes Suchfeld, Button „+ Neu hinzufügen",
// Spalten Case ID · Firma / Antragsteller · Kontakt · Zweck · Kundenbetreuer ·
// Adresse · Aktualisiert am · (Bearbeiten). Leerzustand und Relativzeit
// unverändert.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { KLEIN } from './bausteine';
import FallUebernahmeDialog from './FallUebernahmeDialog';
import { aktualisiereVorgang, holeVorgaenge, legeVorgangAn } from './datenquelle';
import { FARBE, LISTE_KOPF } from './konstanten';
import { rel } from './rechnen';
// EasyBaufi-Ansichtsleiste (List | Pipeline | Relevant) + Spaltenbrett —
// Auftrag Martin 07.08.2026: „die Easybiz und easymod Fallübersicht genauso
// designen wie Easybaufi Ansicht" / „über diese vier module die pipe einführen
// individualisiert jeweils für das geschäft".
import { AnsichtsUmschalter, PipelineBoard } from '@/moduleNativ/fallansicht/FallAnsicht';
import { istRelevant, pipelineSpalten } from '@/moduleNativ/fallansicht/pipelineKatalog';
import { FynbizZeichen } from '@/views/components/FynbizLogo';
import ModulKopf from '@/moduleNativ/gemeinsam/ModulKopf';

const th = {
  fontWeight: 700,
  fontSize: 12,

  color: 'text.secondary',
  py: 1.25
};

const td = { fontSize: 14, py: 1.1 };

/**
 * Kopfleiste der Fallliste.
 *
 * `mitKopf` = eigenes Biberband (ModulKopf) — so nutzt EasyBiz die Liste als
 * Modul-Startseite. Ohne Band stehen Titel, Zähler und dieselben Bedienelemente
 * in einer schlanken Zeile: EasyMod hängt die Liste in ein Modul, das oben schon
 * einen ModulKopf trägt, und zwei Bänder übereinander sind ein Doppelkopf.
 */
function Leiste({ mitKopf, modul, titel, anzahl, aktionen }) {
  if (mitKopf) {
    return (
      <ModulKopf
        modul={modul === 'biz' ? 'easybiz' : 'easymod'}
        icon={modul === 'biz' ? 'tabler:building-bank' : 'tabler:tools'}
        titel={titel}
        chips={[{ text: `${anzahl} Vorgänge` }]}
        aktionen={aktionen}
      />
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mb: 2 }}>
      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{`${anzahl} Vorgänge`}</Typography>
      <Box sx={{ flex: 1 }} />
      {aktionen}
    </Box>
  );
}

export default function VorgangsListe({
  onOeffnen,
  onNeu,
  onImport,
  aktualisierung,
  suchVorgabe = '',
  // 'biz' (Standard) oder 'mod' — bestimmt Datenfilter, Titel und die
  // geschäftsspezifischen Pipeline-Spalten (pipelineKatalog.js).
  modul = 'biz',
  titel = 'EasyBiz',
  /**
   * Eigenes Biberband zeigen. EasyBiz rendert die Liste als Modul-Startseite und
   * braucht es; EasyMod hängt sie in ein Modul, das oben bereits einen ModulKopf
   * samt Scope-Band trägt — zwei Bänder übereinander sind ein Doppelkopf. Mit
   * `mitKopf={false}` bleiben Zähler, Umschalter, Suche und „+ Neu" in einer
   * schlanken Leiste, ohne das Band ein zweites Mal zu setzen.
   */
  mitKopf = true
}) {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState(suchVorgabe);
  const [fehler, setFehler] = useState('');
  const [hinweis, setHinweis] = useState('');
  const [ansicht, setAnsicht] = useState('list');
  // Dialog „Fall übernehmen" (Martin 30.08.2026: „in easymod fehlt die
  // übernahme der Fälle aus den anderen modulen, man kann nur neu anlegen" ·
  // „bei easybiz dasselbe"). Er holt Fälle aus ALLEN Modulen — das ⇄ in der
  // Zeile bleibt als Schnellweg für die Gegenrichtung biz ↔ mod daneben.
  const [uebernahmeOffen, setUebernahmeOffen] = useState(false);
  const debounce = useRef();
  const spalten = pipelineSpalten(modul);

  // Gegenrichtung der Export-Reiter (Auftrag 12.08.2026: „jeweils gegenseitig
  // die vorgänge in die easy anträge überspielen"): aus der biz-Liste nach
  // EasyMod, aus der mod-Liste nach EasyBiz — dieselbe Case-Collection, nur
  // anderes modul. Der Ausgangsvorgang bleibt unverändert.
  const zielModul = modul === 'biz' ? 'mod' : 'biz';
  const zielTitel = modul === 'biz' ? 'EasyMod' : 'EasyBiz';

  const fallName = (c) =>
    c.firmaRegister?.name ||
    (c.antragsteller ?? [])
      .map((a) => a.name)
      .filter(Boolean)
      .join(', ') ||
    c.name ||
    c.vorgangsnummer;

  const uebernehmen = async (c) => {
    const name = fallName(c);
    // eslint-disable-next-line no-alert
    if (!window.confirm(`„${name}" als NEUEN ${zielTitel}-Vorgang anlegen?`)) return;
    try {
      await legeVorgangAn({
        name,
        adresse: c.adresse || '',
        bearbeiter: c.bearbeiter || '',
        ...(c.zweck ? { zweck: c.zweck } : {}),
        modul: zielModul
      });
      setHinweis(`„${name}" wurde als ${zielTitel}-Vorgang angelegt.`);
      setFehler('');
    } catch (e) {
      setFehler(`Übernahme nach ${zielTitel} fehlgeschlagen: ${e.message}`);
    }
  };

  const laden = useCallback(async () => {
    try {
      setRows(await holeVorgaenge({ q, limit: 100, modul }));
      setFehler('');
    } catch (e) {
      setRows([]);
      setFehler(`Vorgänge konnten nicht geladen werden: ${e.message}`);
    }
  }, [q, modul]);

  /** Kartenmenü der Pipeline: Stage schreiben, dann neu laden. */
  const stageWechseln = async (fall, stage) => {
    try {
      await aktualisiereVorgang(fall._id, { stage });
      await laden();
    } catch (e) {
      setFehler(`Phase konnte nicht gespeichert werden: ${e.message}`);
    }
  };

  useEffect(() => {
    laden();
  }, [laden, aktualisierung]);

  // Deep-Link ?firma=<name>: Suchfeld vorbelegen. Einstieg aus dem Baufi-Fall,
  // damit der passende EasyBiz-Vorgang nicht von Hand gesucht werden muss.
  useEffect(() => {
    setQ(suchVorgabe);
  }, [suchVorgabe]);

  useEffect(() => () => clearTimeout(debounce.current), []);

  return (
    <Box>
      {/* Kopf: gemeinsamer ModulKopf der Suite. Der Vorgangszähler steht als
          Chip neben dem Titel, Umschalter/Suche/Aktionen in der Aktionspille.
          Ohne eigenes Band (mitKopf={false}) stehen dieselben Bedienelemente in
          einer schlanken Leiste über der Tabelle. */}
      <Leiste
        mitKopf={mitKopf}
        modul={modul}
        titel={titel}
        anzahl={rows.length}
        aktionen={
          <>
            <AnsichtsUmschalter ansicht={ansicht} onWechsel={setAnsicht} />
            <TextField
              {...KLEIN}
              // key erzwingt die Neuübernahme des Deep-Link-Werts; das Feld bleibt
              // ansonsten unkontrolliert (entprellte Übergabe nach 350 ms).
              key={suchVorgabe}
              defaultValue={suchVorgabe}
              placeholder="Suche: Case-ID, Firma, Adresse…"
              sx={{ width: 240 }}
              onChange={(e) => {
                const v = e.target.value;
                clearTimeout(debounce.current);
                debounce.current = setTimeout(() => setQ(v), 350);
              }}
            />
            {/* Fall aus einem ANDEREN Modul übernehmen. Steht links neben
            „+ Neu hinzufügen", weil es der erste Griff ist, wenn der Kunde
            schon in der Suite liegt: aus dem Baufi- oder Kreditfall wird ein
            Vorgang hier, mit Antragstellern statt leerer Maske. */}
            <Button
              variant="outlined"
              onClick={() => setUebernahmeOffen(true)}
              title={`Bestehenden Fall aus EasyBaufi, EasyKredit oder ${zielTitel} nach ${titel} übernehmen`}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                fontSize: 14,
                height: 34,
                color: FARBE.primaer,
                borderColor: FARBE.primaer,
                '&:hover': { borderColor: FARBE.dunkel, background: FARBE.tealHell }
              }}
            >
              ⇄ Fall übernehmen
            </Button>
            {/* Unternehmen aus einem fynbiz-Export übernehmen (Martin 06.08.2026) —
            steht bewusst direkt neben „Neu hinzufügen", weil es der zweite Weg
            in denselben Vorgang ist. Nur im Gewerbegeschäft (biz) — EasyMod
            hat keinen fynbiz-Bestand. */}
            {modul === 'biz' && (
              <Button
                variant="outlined"
                onClick={onImport}
                startIcon={<FynbizZeichen groesse={16} />}
                title="Unternehmen aus einem fynbiz-/FinCompare-Export (CSV, TSV oder JSON) übernehmen"
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: 14,
                  height: 34,
                  color: FARBE.primaer,
                  borderColor: FARBE.primaer,
                  '&:hover': { borderColor: FARBE.dunkel, background: FARBE.tealHell }
                }}
              >
                Import fynbiz
              </Button>
            )}
            <Button
              variant="contained"
              onClick={onNeu}
              sx={{
                textTransform: 'none',
                background: FARBE.primaer,
                '&:hover': { background: FARBE.dunkel },
                fontWeight: 700,
                fontSize: 14,
                height: 34
              }}
            >
              + Neu hinzufügen
            </Button>
          </>
        }
      />

      <FallUebernahmeDialog
        offen={uebernahmeOffen}
        zielModul={modul}
        zielTitel={titel}
        onClose={() => setUebernahmeOffen(false)}
        onUebernommen={(caseId, ergebnis) => {
          const n = ergebnis?.uebernommen?.antragsteller ?? 0;
          setHinweis(
            ergebnis?.dublette
              ? `„${ergebnis?.quelle?.anzeigeName || ergebnis?.quelle?.name}" war bereits übernommen — Vorgang ${ergebnis.vorgangsnummer} geöffnet.`
              : `Vorgang ${ergebnis?.vorgangsnummer} aus ${ergebnis?.herkunft?.quellModulLabel || 'dem Quellmodul'} übernommen (${n} Antragsteller${ergebnis?.uebernommen?.objekt ? ', Objektdaten' : ''}).`
          );
          setFehler('');
          laden();
          // Direkt in die neue Akte: die Übernahme ist der Anfang der Arbeit,
          // nicht ihr Ende.
          onOeffnen?.(caseId);
        }}
      />

      {fehler ? (
        <Typography sx={{ mb: 1.5, fontSize: 14, color: '#C62828' }}>{fehler}</Typography>
      ) : null}
      {hinweis ? (
        <Typography sx={{ mb: 1.5, fontSize: 14, color: '#2E7D32' }}>{hinweis}</Typography>
      ) : null}

      {/* Pipeline: Spaltenbrett über die Case-Stages, Spaltentitel je Geschäft
          (pipelineKatalog.js). Karte anklicken öffnet den Vorgang, das ⋮-Menü
          verschiebt die Phase (PATCH stage über aktualisiereVorgang). */}
      {ansicht === 'pipeline' && (
        <PipelineBoard
          spalten={spalten}
          faelle={rows}
          stageVon={(c) => c.stage}
          onOeffnen={(c) => onOeffnen(c._id)}
          onStageWechsel={(c, stage) => stageWechseln(c, stage)}
          karteTitel={(c) =>
            c.firmaRegister?.name ||
            (c.antragsteller ?? [])
              .map((a) => a.name)
              .filter(Boolean)
              .join(', ') ||
            c.name ||
            c.vorgangsnummer
          }
          karteUntertitel={(c) => `${c.vorgangsnummer ?? ''} · ${rel(c.updatedAt)}`}
        />
      )}

      {ansicht !== 'pipeline' && (
        <Paper variant="outlined" sx={{ borderRadius: 2.5, overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow>
                {LISTE_KOPF.map((h, i) => (
                  <TableCell key={i} sx={th}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {(ansicht === 'relevant' ? rows.filter((c) => istRelevant(c)) : rows).map((c) => {
                const k = c.antragsteller?.[0] ?? {};

                return (
                  <TableRow key={c._id} hover>
                    <TableCell sx={td}>
                      <Box
                        component="a"
                        onClick={() => onOeffnen(c._id)}
                        sx={{ color: FARBE.primaer, fontWeight: 700, cursor: 'pointer' }}
                      >
                        {c.vorgangsnummer}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ ...td, fontWeight: 600 }}>
                      {c.firmaRegister?.name ||
                        (c.antragsteller ?? [])
                          .map((a) => a.name)
                          .filter(Boolean)
                          .join(', ') ||
                        c.name}
                    </TableCell>
                    <TableCell sx={td}>
                      {k.email ? (
                        <Box
                          component="a"
                          href={`mailto:${k.email}`}
                          sx={{ textDecoration: 'none', mr: 0.75 }}
                        >
                          ✉️
                        </Box>
                      ) : null}
                      {k.telefon ? (
                        <Box
                          component="a"
                          href={`tel:${k.telefon}`}
                          sx={{ textDecoration: 'none' }}
                        >
                          📞
                        </Box>
                      ) : null}
                      {!k.email && !k.telefon ? (
                        <Box component="span" sx={{ color: 'text.disabled' }}>
                          —
                        </Box>
                      ) : null}
                    </TableCell>
                    <TableCell sx={td}>{c.zweck}</TableCell>
                    <TableCell sx={{ ...td, color: FARBE.primaer, fontWeight: 600 }}>
                      {c.bearbeiter || '—'}
                    </TableCell>
                    <TableCell sx={td}>{c.adresse || '—'}</TableCell>
                    <TableCell sx={td}>{rel(c.updatedAt)}</TableCell>
                    <TableCell sx={td}>
                      <Box
                        component="button"
                        type="button"
                        aria-label="Vorgang öffnen"
                        onClick={() => onOeffnen(c._id)}
                        sx={{ border: 'none', background: 'none', cursor: 'pointer' }}
                      >
                        ✏️
                      </Box>
                      <Box
                        component="button"
                        type="button"
                        aria-label={`Als ${zielTitel}-Vorgang übernehmen`}
                        title={`Als ${zielTitel}-Vorgang übernehmen`}
                        onClick={() => uebernehmen(c)}
                        sx={{ border: 'none', background: 'none', cursor: 'pointer' }}
                      >
                        ⇄
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
              {!rows.length ? (
                <TableRow>
                  <TableCell
                    colSpan={LISTE_KOPF.length}
                    sx={{ ...td, textAlign: 'center', py: 3.5, color: 'text.secondary' }}
                  >
                    {/* Der Leertext hing am festen EasyBiz-Wortlaut — in EasyMod
                        stand deshalb „Keine EasyBiz-Vorgänge." (Screenshot
                        Martin 30.08.2026). Jetzt trägt ihn der Modultitel, und
                        er nennt beide Wege aus dem Leerzustand heraus. */}
                    {`Keine ${titel}-Vorgänge.`}
                    <Box sx={{ mt: 0.75, fontSize: 13.5 }}>
                      Neuen Vorgang anlegen — oder einen bestehenden Fall aus EasyBaufi, EasyKredit
                      {` oder ${zielTitel} übernehmen.`}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Seite „Optimierungs-Strategien · Katalog".
//
// Fallunabhängiges Nachschlagewerk aller Optimierungsstrategien, erreichbar
// über den Knopf im Antragsturbo-Kopf (Martin 30.08.2026: „direkt im
// Antragsturoheader, sodass man sich die Strategien im allgemeinen anschauen
// kann").
//
// Mit `?caseId=` im Aufruf — so springt der Knopf aus einem geöffneten Vorgang
// hierher — kommen zwei Dinge dazu: die Spalte „Fall" zeigt, was auf diesen
// Vorgang matcht, und das Bibi-Chatfeld unter jeder Strategie ist bedienbar
// (ohne Vorgang sperrt es sich selbst ab).
//
// LESEND. Diese Seite schreibt nichts.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/compat/router';

import Box from '@mui/material/Box';

import { Knopf } from './Bausteine';
import StrategieKatalog from './StrategieKatalog';
import StrategiePflegeDialog from './StrategiePflegeDialog';
import * as quelle from './datenquelle';
import { C, HINWEIS } from './texte';
import ModulKopf from '../gemeinsam/ModulKopf';

export default function StrategieKatalogSeite() {
  const router = useRouter();
  const caseId = typeof router?.query?.caseId === 'string' ? router.query.caseId : '';

  const [daten, setDaten] = useState(null);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const [meldung, setMeldung] = useState(null);
  // Pflege: Rechte, Overlays und der offene Dialog.
  const [pflege, setPflege] = useState({ darfPflegen: false, overlays: [] });
  const [pflegeBusy, setPflegeBusy] = useState('');
  const [dialog, setDialog] = useState(null); // { modus, basis?, vorhanden? }

  const laden = useCallback(async () => {
    setLaedt(true);
    setFehler('');
    try {
      const [katalog, regeln] = await Promise.allSettled([
        quelle.strategieKatalogLaden(caseId),
        quelle.strategieRegelnLaden()
      ]);
      if (katalog.status === 'rejected') throw katalog.reason;
      setDaten(katalog.value);
      // Ohne Pflegerechte bleibt der Katalog lesbar — die Knöpfe fehlen dann.
      setPflege(
        regeln.status === 'fulfilled'
          ? { darfPflegen: regeln.value?.darfPflegen === true, overlays: regeln.value?.overlays ?? [] }
          : { darfPflegen: false, overlays: [] }
      );
    } catch (e) {
      setDaten(null);
      setFehler(e?.message || 'Katalog konnte nicht geladen werden.');
    } finally {
      setLaedt(false);
    }
  }, [caseId]);

  useEffect(() => {
    laden();
  }, [laden]);

  /** Overlay-Dokument zu einer Katalogzeile finden (für „bearbeiten"). */
  function overlayZu(v) {
    return pflege.overlays.find(
      (o) => (v.herkunft === 'basis-angepasst' ? o.basisId === v.id : o.regelId === v.id)
    );
  }

  /** Ein Schreibvorgang, ein Weg: speichern → neu laden → melden. */
  async function schreibe(aktion, koerper, erfolgstext, schluessel = 'sammel') {
    setPflegeBusy(schluessel);
    setMeldung(null);
    try {
      const d = await quelle.strategieRegelSchreiben(aktion, koerper);
      await laden(); // nie optimistisch patchen — der Merge entscheidet
      setDialog(null);
      setMeldung({ typ: 'ok', text: d?.hinweis || erfolgstext });
    } catch (e) {
      setMeldung({
        typ: 'fehler',
        text: e?.status === 403 ? HINWEIS.pflegeKeinRecht : e?.message || 'Speichern fehlgeschlagen.'
      });
    } finally {
      setPflegeBusy('');
    }
  }

  function abschalten(v) {
    const grund = window.prompt(HINWEIS.pflegeAbschaltenFrage);
    if (grund === null) return;
    const o = overlayZu(v);
    schreibe(
      'abschalten',
      o && !o.basisId ? { regelDocId: o._id, begruendung: grund } : { basisId: v.id, begruendung: grund },
      'Strategie abgeschaltet.',
      v.id
    );
  }

  function verwerfen(v) {
    const o = overlayZu(v);
    if (!o) {
      setMeldung({ typ: 'fehler', text: 'Zu dieser Zeile gibt es keine Anpassung.' });

      return;
    }
    schreibe('verwerfen', { regelDocId: o._id }, 'Anpassung zurückgenommen.', v.id);
  }

  const z = daten?.zaehler ?? {};
  const untertitel = daten
    ? `${z.gesamt ?? 0} Ideen · ${z.kategorien ?? 0} Kategorien · ${z.autoAnlage ?? 0} auto-anlagefähig` +
      `${z.nurMitBankfreigabe ? ` · ${z.nurMitBankfreigabe} nur mit Bank-Freigabe` : ''}` +
      `${z.matcht !== undefined ? ` · ${z.matcht} matchen den gewählten Fall` : ''}`
    : 'Nachschlagewerk aller Optimierungsstrategien';

  return (
    <Box sx={{ background: C.g50, padding: '22px', boxSizing: 'border-box', minHeight: '100%' }}>
      <ModulKopf
        modul="antragsturbo"
        icon="tabler:bulb"
        titel="Optimierungs-Strategien · Katalog"
        untertitel={untertitel}
      />

      <Box sx={{ display: 'flex', gap: 1.25, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Knopf
          farbe="#455A64"
          onClick={() =>
            router?.push?.(caseId ? `/pro/antragsturbo?caseId=${caseId}` : '/pro/antragsturbo')
          }
        >
          ← Zurück zur Antragsarena
        </Knopf>
        {daten?.meta?.quelle ? (
          <Box sx={{ fontSize: 12.5, color: C.g500 }}>{`Quelle: ${daten.meta.quelle}`}</Box>
        ) : null}
      </Box>

      {fehler ? (
        <Box
          sx={{
            background: '#FFEBEE',
            border: '1px solid #EF9A9A',
            borderRadius: '8px',
            padding: '9px 14px',
            mb: 1.75,
            fontSize: 14,
            color: '#B71C1C'
          }}
        >
          {fehler}
        </Box>
      ) : null}

      {/* Ehrlich: ohne gewählten Vorgang ist der Bibi-Dialog unter den Karten
          gesperrt. Das sagt das Feld zwar selbst, aber erst beim Aufklappen. */}
      {!caseId && daten ? (
        <Box
          sx={{
            background: 'var(--ef-ton-blau)',
            border: '1px solid #BBDEFB',
            borderRadius: '8px',
            padding: '9px 14px',
            mb: 1.75,
            fontSize: 13.5,
            color: '#0D47A1'
          }}
        >
          {HINWEIS.katalogOhneFall}
        </Box>
      ) : null}

      {meldung ? (
        <Box
          sx={{
            background: meldung.typ === 'ok' ? '#E8F5E9' : '#FFEBEE',
            border: `1px solid ${meldung.typ === 'ok' ? '#A5D6A7' : '#EF9A9A'}`,
            borderRadius: '8px',
            padding: '9px 14px',
            mb: 1.75,
            fontSize: 14,
            color: meldung.typ === 'ok' ? '#1B5E20' : '#B71C1C'
          }}
        >
          {meldung.text}
        </Box>
      ) : null}

      {/* Was am Basiskatalog verändert wurde — ehrlich ausgewiesen, statt
          Anpassungen als Katalogwahrheit auszugeben. */}
      {daten?.overlay?.angepasst || daten?.overlay?.eigen ? (
        <Box sx={{ fontSize: 12.5, color: C.g500, mb: 1.5 }}>
          {`${daten.overlay.basis} unverändert aus dem Basiskatalog · ` +
            `${daten.overlay.angepasst} angepasst · ${daten.overlay.eigen} selbst angelegt`}
        </Box>
      ) : null}

      {(daten?.overlayMeldungen ?? []).map((m, i) => (
        <Box
          key={`${m.art}-${i}`}
          sx={{
            background: 'var(--ef-ton-gelb)',
            border: '1px solid #FFE082',
            borderRadius: '7px',
            padding: '7px 12px',
            mb: 1,
            fontSize: 12.5,
            color: '#6D4C00'
          }}
        >
          {m.text}
        </Box>
      ))}

      {laedt && !daten ? (
        <Box sx={{ color: C.g500, padding: '30px' }}>Lädt…</Box>
      ) : daten ? (
        <StrategieKatalog
          eintraege={daten.eintraege ?? []}
          kategorien={daten.kategorien ?? []}
          zaehler={daten.zaehler ?? {}}
          meta={daten.meta ?? {}}
          caseId={caseId}
          darfPflegen={pflege.darfPflegen}
          pflegeBusy={pflegeBusy}
          onAnlegen={() => setDialog({ modus: 'anlegen' })}
          onAnpassen={(v) =>
            setDialog({ modus: 'anpassen', basis: v, vorhanden: overlayZu(v) })
          }
          onAbschalten={abschalten}
          onVerwerfen={verwerfen}
        />
      ) : null}

      <StrategiePflegeDialog
        offen={Boolean(dialog)}
        modus={dialog?.modus ?? 'anlegen'}
        basis={dialog?.basis}
        vorhanden={dialog?.vorhanden}
        busy={pflegeBusy !== ''}
        onSchliessen={() => setDialog(null)}
        onSpeichern={(nutzlast) =>
          schreibe(
            nutzlast.aktion,
            nutzlast,
            nutzlast.aktion === 'anpassen' ? 'Anpassung gespeichert.' : 'Strategie angelegt.'
          )
        }
      />
    </Box>
  );
}

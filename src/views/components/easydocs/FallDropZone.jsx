'use client';
// ─────────────────────────────────────────────────────────────────────────────
// Fall-Drop-Zone — Dateien auf eine Fallansicht ziehen → EasyDocs-Eingangskorb.
//
// MARTINS AUFTRAG (30.09.2026): „Wenn ich Dokumente einfach per Drag and Drop
// in den Fall reinziehen will, muss das gehen, sodass sie direkt in dem
// zugehörigen EasyDocs-Fall hochgeladen und gespeichert werden." Bis dahin
// öffnete der Browser die Datei oder es passierte nichts. Eingebunden in
// EasyBaufi (Klassik + Pro), EasyKredit, EasyBiz und EasyMod.
//
// WIE ES FUNKTIONIERT
//   • Lauscht auf dem App-Wurzelknoten (#__next, Bubble-Phase). Reacts eigener
//     Listener sitzt am selben Knoten und ist VOR unserem registriert — jede
//     innere Drop-Zone (EasyDocs-Slots, react-dropzone, Pro-Slotpanels) hat
//     ihren Handler also schon gehabt, wenn wir entscheiden.
//   • Innere Zonen haben Vorrang: hat eine davon preventDefault gerufen
//     (Pflicht für jede Datei-Dropzone) oder die Ausbreitung gestoppt, lädt
//     die Fall-Zone NICHT zusätzlich — kein Doppel-Upload.
//   • Nur Datei-Drags (dataTransfer.types ∋ 'Files'). Kanban, Sortierlisten,
//     Text-Drags bleiben völlig unberührt (kein preventDefault).
//   • Fenster-Ebene: Datei-Drags über Portalen außerhalb #__next (MUI-Dialoge,
//     Drawer, Popover) oder freier Fläche landen ebenfalls im Fall, sofern
//     keine innere Zone sie angenommen hat (02.10.2026 — vorher wurden sie
//     nur geschluckt). Nie öffnet der Browser die Datei.
//   • Speicherweg: eingangskorbUpload.js — derselbe wie der EasyDocs-
//     Eingangskorb (signierte Adresse → S3 → upload-doc-case). Danach
//     EasyDocs-Zähler aktualisieren (Redux fetchLoading + Fenster-Ereignis
//     'easydocs:eingangskorb-aktualisiert').
//   • Zuordnung je Modul und Typ-/Größenprüfung: fallDropZone.js (reine Logik,
//     npm run test:falldropzone).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, IconButton, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

import configs from '@/configs/config';
import { useAuth } from '@/hooks/useAuth';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { inEingangskorbHochladen } from '../../../moduleNativ/easydocs/eingangskorbUpload';
import {
  dropZiel,
  groesseText,
  innereZoneHatVorrang,
  istDateiDrag,
  laufBilanz,
  MAX_BYTES_STANDARD,
  pruefeDateien,
  TYPEN_TEXT
} from '@/moduleNativ/easydocs/fallDropZone';

/** Gleichzeitige Uploads (Leitung des Beraters, nicht der Server, begrenzt). */
const PARALLEL = 3;
/** Ohne neues dragover so lange → Overlay aus (Drag hat das Fenster verlassen). */
const AUS_NACH_MS = 450;
/** Erfolgreiche Läufe blenden sich nach dieser Zeit aus. */
const AUSBLENDEN_MS = 6000;

const BLAU = '#0177b3';

export const AKTUALISIERT_EREIGNIS = 'easydocs:eingangskorb-aktualisiert';

/**
 * @param {object} p
 * @param {'baufi'|'kredit'|'biz'|'mod'} p.modul
 * @param {string} [p.fallId]        EasyFin-Antrags-Id (baufi/kredit)
 * @param {string} [p.fallNummer]    Anzeige-Nummer (baufi/kredit)
 * @param {object} [p.vorgang]       easyhypo-Case (biz/mod)
 * @param {(text:string, art:'ok'|'warn'|'fehler')=>void} [p.onMeldung]
 *        Eigene Meldungsleiste des Moduls; ohne Angabe react-toastify.
 * @param {(caseId:string, anzahl:number)=>void} [p.onHochgeladen]
 * @param {boolean} [p.aus]          true = Zone inaktiv
 */
export default function FallDropZone({
  modul,
  fallId,
  fallNummer,
  vorgang,
  onMeldung,
  onHochgeladen,
  aus = false
}) {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const ziel = useMemo(
    () => dropZiel({ modul, fallId, fallNummer, vorgang }),
    [modul, fallId, fallNummer, vorgang]
  );
  const maxBytes = Number(configs?.maxFileSizeInKB) || MAX_BYTES_STANDARD;

  const [sichtbar, setSichtbar] = useState(false);
  const [laeufe, setLaeufe] = useState([]);

  const timer = useRef();
  const ausblenden = useRef();
  const lebt = useRef(true);
  // Aktueller Stand für die (einmal gebundenen) DOM-Listener.
  const stand = useRef({});
  stand.current = {
    ziel,
    companyId: user?.roleData?.companyId,
    maxBytes,
    onMeldung,
    onHochgeladen
  };

  useEffect(
    () => () => {
      lebt.current = false;
      clearTimeout(timer.current);
      clearTimeout(ausblenden.current);
    },
    []
  );

  const melde = useCallback((text, art = 'ok') => {
    const eigene = stand.current.onMeldung;

    if (eigene) return eigene(text, art);
    if (art === 'fehler') return toast.error(text);
    if (art === 'warn') return toast.warning(text);

    return toast.success(text);
  }, []);

  const aendere = useCallback((lid, patch) => {
    if (!lebt.current) return;
    setLaeufe((alt) => alt.map((l) => (l.id === lid ? { ...l, ...patch } : l)));
  }, []);

  const verarbeiten = useCallback(
    async (dateien) => {
      const { ziel: z, companyId, maxBytes: grenze } = stand.current;

      if (!z?.ok) {
        melde(z?.grund || 'Kein EasyDocs-Fall zugeordnet.', 'fehler');

        return;
      }

      const { gueltig, abgelehnt } = pruefeDateien(dateien, { maxBytes: grenze });

      if (abgelehnt.length) {
        melde(
          `Nicht hochgeladen: ${abgelehnt.map((a) => `${a.name} — ${a.grund}`).join('; ')}`,
          'fehler'
        );
      }
      if (!gueltig.length) return;

      clearTimeout(ausblenden.current);
      const stempel = Date.now();
      const neu = gueltig.map((g, i) => ({
        id: `${stempel}-${i}`,
        name: g.name,
        groesse: g.groesse,
        prozent: 0,
        status: 'wartet',
        grund: ''
      }));
      setLaeufe((alt) => [...alt.filter((l) => l.status !== 'ok'), ...neu]);

      const ergebnisse = [];
      for (let i = 0; i < gueltig.length; i += PARALLEL) {
        // eslint-disable-next-line no-await-in-loop
        const teil = await Promise.all(
          gueltig.slice(i, i + PARALLEL).map(async (g, j) => {
            const lid = neu[i + j].id;
            aendere(lid, { status: 'laedt' });
            const erg = await inEingangskorbHochladen({
              caseId: z.caseId,
              companyId,
              datei: g.datei,
              name: g.name,
              typ: g.typ,
              onFortschritt: (prozent) => aendere(lid, { prozent })
            });
            aendere(
              lid,
              erg.ok
                ? { status: 'ok', prozent: 100 }
                : { status: 'fehler', grund: erg.grund || 'Fehler' }
            );

            return erg;
          })
        );
        ergebnisse.push(...teil);
      }

      const bilanz = laufBilanz(ergebnisse, z.fallNummer);
      melde(bilanz.text, bilanz.art);

      const anzahl = ergebnisse.filter((e) => e.ok).length;
      if (anzahl) {
        // EasyDocs-Ansichten laden bei fetchLoading neu (documentSlice).
        dispatch(setFetchLoading(true));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent(AKTUALISIERT_EREIGNIS, { detail: { caseId: z.caseId, anzahl } })
          );
        }
        stand.current.onHochgeladen?.(z.caseId, anzahl);
      }

      if (ergebnisse.every((e) => e.ok)) {
        ausblenden.current = setTimeout(() => {
          if (lebt.current) setLaeufe((alt) => alt.filter((l) => l.status !== 'ok'));
        }, AUSBLENDEN_MS);
      }
    },
    [aendere, dispatch, melde]
  );

  // ── DOM-Listener ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (aus || typeof document === 'undefined') return undefined;

    const wurzel = document.getElementById('__next') || document.body;

    const zeigen = () => {
      setSichtbar(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => lebt.current && setSichtbar(false), AUS_NACH_MS);
    };
    const verbergen = () => {
      clearTimeout(timer.current);
      setSichtbar(false);
    };

    const beiUeber = (e) => {
      if (!istDateiDrag(e.dataTransfer)) return;
      if (innereZoneHatVorrang(e)) {
        // Über einer inneren Zone: die ist zuständig — Overlay aus.
        verbergen();

        return;
      }
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = stand.current.ziel?.ok ? 'copy' : 'none';
      zeigen();
    };

    const beiDrop = (e) => {
      if (!istDateiDrag(e.dataTransfer)) return;
      verbergen();
      if (innereZoneHatVorrang(e)) return;
      e.preventDefault();
      const dateien = Array.from(e.dataTransfer?.files ?? []);
      if (dateien.length) verarbeiten(dateien);
    };

    // Fenster-Ebene (läuft nach allen anderen Lauschern):
    //  • Ziel INNERHALB #__next → dort schon entschieden; nur Sicherheitsnetz,
    //    damit der Browser die Datei nie öffnet.
    //  • Ziel AUSSERHALB #__next (MUI-Dialoge/Popover/Drawer als Portal am
    //    body, freie Fläche unter kurzem Inhalt) → bisher wurde der Drag hier
    //    nur geschluckt und es passierte nichts (02.10.2026). Jetzt gilt: hat
    //    keine innere Zone ihn angenommen, gehört er dem Fall.
    const ausserhalb = (e) => !(e.target instanceof Node && wurzel.contains(e.target));
    const netzUeber = (e) => {
      if (!istDateiDrag(e.dataTransfer)) return;
      if (ausserhalb(e)) {
        beiUeber(e);

        return;
      }
      if (!e.defaultPrevented) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
      }
    };
    const netzDrop = (e) => {
      if (!istDateiDrag(e.dataTransfer)) return;
      if (ausserhalb(e)) {
        beiDrop(e);

        return;
      }
      verbergen();
      if (!e.defaultPrevented) e.preventDefault();
    };
    const netzVerlassen = (e) => {
      if (!e.relatedTarget) verbergen();
    };

    wurzel.addEventListener('dragenter', beiUeber);
    wurzel.addEventListener('dragover', beiUeber);
    wurzel.addEventListener('drop', beiDrop);
    window.addEventListener('dragenter', netzUeber);
    window.addEventListener('dragover', netzUeber);
    window.addEventListener('drop', netzDrop);
    window.addEventListener('dragleave', netzVerlassen);
    window.addEventListener('dragend', verbergen);

    return () => {
      wurzel.removeEventListener('dragenter', beiUeber);
      wurzel.removeEventListener('dragover', beiUeber);
      wurzel.removeEventListener('drop', beiDrop);
      window.removeEventListener('dragenter', netzUeber);
      window.removeEventListener('dragover', netzUeber);
      window.removeEventListener('drop', netzDrop);
      window.removeEventListener('dragleave', netzVerlassen);
      window.removeEventListener('dragend', verbergen);
      clearTimeout(timer.current);
    };
  }, [aus, verarbeiten]);

  const laeuftNoch = laeufe.some((l) => l.status === 'wartet' || l.status === 'laedt');

  return (
    <>
      {sichtbar && !aus ? (
        <Box
          data-testid="fall-dropzone-overlay"
          aria-hidden
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 1350,
            pointerEvents: 'none',
            bgcolor: ziel.ok ? 'rgba(1, 119, 179, 0.14)' : 'rgba(198, 40, 40, 0.10)',
            border: `3px dashed ${ziel.ok ? BLAU : '#c62828'}`,
            borderRadius: '14px',
            m: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(1px)'
          }}>
          <Paper
            elevation={6}
            sx={{
              px: 4,
              py: 3,
              borderRadius: '14px',
              textAlign: 'center',
              maxWidth: 460,
              bgcolor: 'var(--ef-karte, #fff)'
            }}>
            <Icon
              icon={ziel.ok ? 'tabler:file-upload' : 'tabler:file-off'}
              width={40}
              color={ziel.ok ? BLAU : '#c62828'}
            />
            {ziel.ok ? (
              <>
                <Typography sx={{ fontSize: 18, fontWeight: 800, mt: 1 }}>
                  Dateien hier ablegen
                </Typography>
                <Typography sx={{ fontSize: 14, color: BLAU, fontWeight: 700, mt: 0.5 }}>
                  → EasyDocs-Eingangskorb Fall {ziel.fallNummer}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 1 }}>
                  {TYPEN_TEXT} · bis {groesseText(maxBytes)} je Datei · mehrere Dateien möglich
                </Typography>
              </>
            ) : (
              <>
                <Typography sx={{ fontSize: 16, fontWeight: 800, mt: 1 }}>
                  Ablage nicht möglich
                </Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>
                  {ziel.grund}
                </Typography>
              </>
            )}
          </Paper>
        </Box>
      ) : null}

      {laeufe.length ? (
        <Paper
          data-testid="fall-dropzone-fortschritt"
          elevation={8}
          sx={{
            position: 'fixed',
            right: 16,
            bottom: 16,
            zIndex: 1340,
            width: 'min(360px, calc(100vw - 32px))',
            borderRadius: '12px',
            overflow: 'hidden',
            bgcolor: 'var(--ef-karte, #fff)'
          }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ px: 1.75, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
              EasyDocs-Eingangskorb{ziel.ok ? ` · Fall ${ziel.fallNummer}` : ''}
            </Typography>
            {!laeuftNoch ? (
              <IconButton size="small" aria-label="Schließen" onClick={() => setLaeufe([])}>
                <Icon icon="tabler:x" width={16} />
              </IconButton>
            ) : null}
          </Stack>
          <Box sx={{ maxHeight: 260, overflowY: 'auto', px: 1.75, py: 1 }}>
            {laeufe.map((l) => (
              <Box key={l.id} sx={{ py: 0.75 }}>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Icon
                    icon={
                      l.status === 'ok'
                        ? 'tabler:circle-check'
                        : l.status === 'fehler'
                          ? 'tabler:alert-circle'
                          : 'tabler:file-upload'
                    }
                    width={16}
                    color={l.status === 'ok' ? '#2e7d32' : l.status === 'fehler' ? '#c62828' : BLAU}
                  />
                  <Typography
                    title={l.name}
                    sx={{
                      fontSize: 12,
                      flex: 1,
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                    {l.name}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                    {l.status === 'fehler' ? 'Fehler' : `${l.prozent}%`} · {groesseText(l.groesse)}
                  </Typography>
                </Stack>
                {l.status === 'fehler' ? (
                  <Typography sx={{ fontSize: 11, color: '#c62828', pl: 3 }}>{l.grund}</Typography>
                ) : (
                  <LinearProgress
                    variant={l.status === 'wartet' ? 'indeterminate' : 'determinate'}
                    value={l.prozent}
                    color={l.status === 'ok' ? 'success' : 'primary'}
                    sx={{ mt: 0.5, ml: 3, height: 4, borderRadius: 2 }}
                  />
                )}
              </Box>
            ))}
          </Box>
        </Paper>
      ) : null}
    </>
  );
}

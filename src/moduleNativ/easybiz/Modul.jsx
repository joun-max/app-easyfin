// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — NATIVES Suite-Modul (kein iframe).
//
// Einstiegspunkt für die zentrale Verdrahtung: <EasyBizModul /> rendert die
// komplette Modul-UI und schaltet intern zwischen Fallliste und Vorgang um.
// Damit entfallen die drei Bausteine des Originals (pages/easybiz.jsx,
// pages/easybiz/[id].jsx als iframe-Schale und public/easybiz-modul.html).
//
// Navigation: der geöffnete Vorgang steht als Query-Parameter `vorgang` in der
// URL (shallow routing, Pfad bleibt unverändert) — damit funktionieren Reload
// und Deep-Link unabhängig davon, unter welcher Route der Orchestrator das
// Modul einhängt. Ohne Router-Kontext greift ein reiner State-Fallback.
//
// Datenzugriff ausschließlich über ./datenquelle.js.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Box } from '@mui/material';
import FynbizImportDialog from './FynbizImportDialog';
import NeuVorgangModal from './NeuVorgangModal';
import VorgangDetail from './VorgangDetail';
import VorgangsListe from './VorgangsListe';

export default function EasyBizModul() {
  const router = useRouter();
  const [vorgangId, setVorgangId] = useState(null);
  const [neuOffen, setNeuOffen] = useState(false);
  const [importOffen, setImportOffen] = useState(false);
  const [listenStand, setListenStand] = useState(0);
  const [suchVorgabe, setSuchVorgabe] = useState('');

  // Query → State (Deep-Link / Reload / Zurück-Taste)
  useEffect(() => {
    if (!router?.isReady) return;
    const q = router.query?.vorgang;
    setVorgangId(typeof q === 'string' && q ? q : null);
  }, [router?.isReady, router?.query?.vorgang]);

  // Zusätzlicher Einstieg ?firma=<name>: belegt die Suche der Fallliste vor
  // (Überleitung aus dem Baufi-Fall, wenn dort nur der Firmenname bekannt ist).
  useEffect(() => {
    if (!router?.isReady) return;
    const f = router.query?.firma;
    setSuchVorgabe(typeof f === 'string' ? f : '');
  }, [router?.isReady, router?.query?.firma]);

  const oeffne = (id) => {
    setVorgangId(id);
    setNeuOffen(false);
    if (router?.isReady) {
      router.push(
        { pathname: router.pathname, query: { ...router.query, vorgang: id } },
        undefined,
        {
          shallow: true
        }
      );
    }
  };

  const zurueck = () => {
    setVorgangId(null);
    setListenStand((n) => n + 1);
    if (router?.isReady) {
      const rest = { ...router.query };
      delete rest.vorgang;
      router.push({ pathname: router.pathname, query: rest }, undefined, { shallow: true });
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.75 } }}>
      {vorgangId ? (
        <VorgangDetail id={vorgangId} onZurueck={zurueck} />
      ) : (
        <VorgangsListe
          onOeffnen={oeffne}
          onNeu={() => setNeuOffen(true)}
          onImport={() => setImportOffen(true)}
          aktualisierung={listenStand}
          suchVorgabe={suchVorgabe}
        />
      )}

      <NeuVorgangModal offen={neuOffen} onClose={() => setNeuOffen(false)} onGeoeffnet={oeffne} />

      {/* Import aus fynbiz: der Dialog bleibt nach dem Lauf offen (Protokoll),
          die Liste dahinter wird trotzdem sofort neu geladen. */}
      <FynbizImportDialog
        offen={importOffen}
        onClose={() => setImportOffen(false)}
        onFertig={() => setListenStand((n) => n + 1)}
      />
    </Box>
  );
}

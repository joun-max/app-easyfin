/**
 * ── Immobilienplakette — Chip der Fallansicht (Hauptreiter Immobilie) ────────
 *
 * HANDOVER-bestandsobjekte-plakette.md, Teil 3: „Hauptreiter Immobilie zeigt
 * den Plaketten-Chip, wenn der adressSlug auf ein KundenObjekt matcht
 * (lesend)." — NUR Anzeige; erzeugt wird die Plakette ausschließlich vom
 * Importlauf der Kundenobjekt-Zentrale (Reiter Bestandsobjekte des Kunden).
 *
 * Der Chip verlinkt auf den Bestandsobjekte-Reiter des zugehörigen Kunden.
 * Kein Treffer / Fehler / fehlende Straße → es wird NICHTS gerendert (der
 * Immobilie-Reiter bleibt unverändert, wo es keine Zentrale gibt).
 */
import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Chip, Tooltip } from '@mui/material';

import { plaketteSuchen } from './datenquelle';

const ART_LABEL = { bestand: 'Bestandsobjekt', projekt: 'Projekt' };

const BESTAETIGT_LABEL = {
  offen: 'Besitz unbestätigt',
  broker: 'Besitz bestätigt (Vermittler)',
  grundbuch: 'Besitz bestätigt (Grundbuchauszug)'
};

export default function PlakettenChip({ strasse, hausnr, plz, ort }) {
  const [treffer, setTreffer] = useState(null);

  // Schlüssel als String — sonst löste jedes Objekt-Literal den Effekt neu aus.
  const schluessel = [strasse, hausnr, plz, ort].map((t) => String(t ?? '').trim()).join('|');

  useEffect(() => {
    const [s, h, p, o] = schluessel.split('|');
    if (!s) {
      setTreffer(null);

      return undefined;
    }
    let abgebrochen = false;
    plaketteSuchen({ strasse: s, hausnr: h, plz: p, ort: o })
      .then((d) => {
        if (!abgebrochen) setTreffer(d?.treffer ?? null);
      })
      .catch(() => {
        // lesende Zusatzinfo — Fehler blockieren die Fallansicht nicht
        if (!abgebrochen) setTreffer(null);
      });

    return () => {
      abgebrochen = true;
    };
  }, [schluessel]);

  if (!treffer?.plakette) return null;

  const status = treffer.besitzBestaetigt?.status ?? 'offen';

  return (
    <Tooltip
      title={`${ART_LABEL[treffer.art] ?? treffer.art} · ${treffer.quellenAnzahl} Fall/Fälle · ${
        BESTAETIGT_LABEL[status] ?? status
      }`}>
      <Chip
        size="small"
        color={treffer.art === 'bestand' ? 'primary' : 'default'}
        variant={status === 'offen' ? 'outlined' : 'filled'}
        icon={<Icon icon="mdi:home-badge-outline" width={16} />}
        label={`${treffer.plakette} · ${ART_LABEL[treffer.art] ?? treffer.art}`}
        component="a"
        href={`/customers/${treffer.kundeId}/bestandsobjekte`}
        clickable
        sx={{ fontWeight: 600 }}
      />
    </Tooltip>
  );
}

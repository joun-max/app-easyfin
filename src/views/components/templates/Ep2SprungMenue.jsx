// ─────────────────────────────────────────────────────────────────────────────
// EP2-Sprungmenü der Aktenleiste — den Fall im passenden Europace-Account öffnen.
//
// Martin 10.09.2026: „füge oben neben Easydocs einen dropdownmenü ordner hin,
// sodass man direkt von dem jeweiligen case immer in den Fall in EP2 jumpt in
// den jeweils richtigen account" und „bei einem absprung in einen neuen EP2
// vorgang [soll] ich in einem anderen browserprofil den vorgang geöffnet
// haben".
//
// Je Europace-Export (Pool) eine Zeile: Account/Plakette, Partner-ID, Vorgangs-
// nummer. Klick, zwei Wege:
//   1. Companion gekoppelt und erreichbar → Vorgang im Browserprofil der
//      Plakette (moduleNativ/companion/client.js: Profil je Partner-ID wird
//      bei Bedarf angelegt). Mehrere Accounts bleiben parallel angemeldet.
//   2. sonst → Einmalpasswort für GENAU diese Integration (POST /integrations/
//      :id/europace/silent-login) → Silent-Sign-In mit Rücksprung auf den
//      Vorgang im aktuellen Browser (ep2SprungLogik). Kommt kein OTP, öffnet
//      der Klick den direkten Vorgangslink und sagt das dazu.
//
// Pools und Companion-Zustand werden erst beim ersten Öffnen geladen.
// Neuer Tab bzw. Safari-Regel wie überall: navigatorCheck().
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

import { companionZustand, vorgangImProfilOeffnen } from '@/moduleNativ/companion/client';
import { profilZurPlakette } from '@/moduleNativ/companion/plaketten';
import { EuropaceLogin, ExportImportPools } from '@/services/api/private/Intigrations';
import { navigatorCheck } from '@/utils/hepler';
import {
  ep2SilentSignInUrl,
  ep2VorgangUrl,
  otpAusAntwort,
  poolsAusAntwort
} from './ep2SprungLogik';
import { aktenKnopfSx } from './aktenLeisteStil';

/**
 * @param {{ fallId: string, onExportieren?: () => void, exportListePfad?: string }} props
 *   fallId          Plattform-Fall (loanApplicationId)
 *   onExportieren   öffnet den Export-Dialog, wenn noch kein Export existiert
 *   exportListePfad Seite mit allen Exporten/Ereignissen (Fußzeile des Menüs)
 */
export default function Ep2SprungMenue({ fallId, onExportieren, exportListePfad }) {
  const [anker, setAnker] = useState(null);
  const [zeilen, setZeilen] = useState(null); // null = noch nicht geladen
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState('');
  const [anmeldungFuer, setAnmeldungFuer] = useState(''); // poolId, für den gerade geöffnet wird
  const [companion, setCompanion] = useState(null); // { health, profile } | null

  const offen = Boolean(anker);

  const laden = async (erzwingen = false) => {
    if (!fallId || laedt || (zeilen && !erzwingen)) return;
    setLaedt(true);
    setFehler('');
    try {
      const [antwort, zustand] = await Promise.all([
        ExportImportPools(fallId),
        companionZustand().catch(() => null)
      ]);
      const erg = poolsAusAntwort(antwort);
      setZeilen(erg.zeilen);
      setFehler(erg.fehler);
      setCompanion(zustand && !zustand.kopplungUngueltig ? zustand : null);
    } catch {
      setZeilen([]);
      setFehler('Europace-Exporte konnten nicht geladen werden.');
    } finally {
      setLaedt(false);
    }
  };

  const oeffnen = (e) => {
    setAnker(e.currentTarget);
    laden();
  };
  const schliessen = () => setAnker(null);

  /** Weg 1: Browserprofil der Plakette im Companion. true = erledigt. */
  const imCompanionOeffnen = async (z, direkt) => {
    if (!companion) return false;
    try {
      const erg = await vorgangImProfilOeffnen(
        {
          partnerId: z.partnerId,
          label: z.label,
          url: direkt,
          integrationId: z.integrationId,
          vorgangsnummer: z.vorgangsnummer
        },
        companion.profile
      );
      const anmeldung = erg.angemeldet
        ? ' Anmeldung lief automatisch über die Plakette.'
        : ' Keine automatische Anmeldung möglich — dort einmal bei Europace anmelden.';
      toast.success(
        `${erg.neu ? 'Profil angelegt und ' : ''}Vorgang ${z.vorgangsnummer} im Companion-Profil „${erg.profil?.name}" geöffnet.${anmeldung}`
      );
      if (erg.neu) setCompanion((c) => (c ? { ...c, profile: [...c.profile, erg.profil] } : c));

      return true;
    } catch (e) {
      if (e?.code !== 'COMPANION_OFFLINE') {
        toast.warn(`Companion: ${e?.message || 'Fehler'} — Rückfall auf Silent-Sign-In.`);
      }

      return false;
    }
  };

  /** Weg 2: Silent-Sign-In im aktuellen Browser, sonst direkter Link. */
  const perSilentSignIn = async (z, direkt) => {
    if (!z.integrationId || !z.partnerId) {
      navigatorCheck(direkt);
      toast.info(
        `„${z.label}" hat keine Plakette (Partner-ID) — Vorgang ${z.vorgangsnummer} direkt geöffnet.`
      );

      return;
    }
    try {
      const antwort = await EuropaceLogin(z.integrationId);
      const otp = otpAusAntwort(antwort);
      const url = otp
        ? ep2SilentSignInUrl({ partnerId: z.partnerId, otp, vorgangsnummer: z.vorgangsnummer })
        : '';
      if (url) {
        navigatorCheck(url);
      } else {
        navigatorCheck(direkt);
        toast.warn(
          `Anmeldung bei „${z.label}" nicht möglich — Vorgang ${z.vorgangsnummer} direkt geöffnet. ` +
            'Bitte ggf. im richtigen Europace-Account anmelden.'
        );
      }
    } catch (e) {
      navigatorCheck(direkt);
      toast.warn(
        `Anmeldung bei „${z.label}" fehlgeschlagen (${e?.message || 'unbekannt'}) — Vorgang ${z.vorgangsnummer} direkt geöffnet.`
      );
    }
  };

  const springe = async (z) => {
    const direkt = ep2VorgangUrl(z.vorgangsnummer);
    setAnmeldungFuer(z.poolId);
    try {
      if (!(await imCompanionOeffnen(z, direkt))) await perSilentSignIn(z, direkt);
    } finally {
      setAnmeldungFuer('');
      schliessen();
    }
  };

  const kopieren = (e, z) => {
    e.stopPropagation();
    const clip = typeof navigator !== 'undefined' ? navigator.clipboard : null;
    if (!clip?.writeText) {
      toast.error('Zwischenablage nicht verfügbar.');

      return;
    }
    clip
      .writeText(z.vorgangsnummer)
      .then(() => toast.success(`Vorgangsnummer ${z.vorgangsnummer} kopiert.`))
      .catch(() => toast.error('Kopieren nicht möglich.'));
  };

  const profilText = (z) => {
    if (!companion) return '';
    const profil = profilZurPlakette(companion.profile, z);

    return profil ? ` · Profil „${profil.name}"` : ' · Profil wird angelegt';
  };

  const inhalt = () => {
    if (laedt || zeilen === null) {
      return (
        <MenuItem disabled>
          <ListItemIcon>
            <CircularProgress size={16} />
          </ListItemIcon>
          <ListItemText primary="Europace-Exporte werden geladen…" />
        </MenuItem>
      );
    }
    if (fehler) {
      return [
        <MenuItem key="fehler" disabled>
          <ListItemIcon>
            <Icon icon="tabler:alert-triangle" width={18} />
          </ListItemIcon>
          <ListItemText primary={fehler} />
        </MenuItem>,
        <MenuItem key="neu" onClick={() => laden(true)}>
          <ListItemIcon>
            <Icon icon="tabler:refresh" width={18} />
          </ListItemIcon>
          <ListItemText primary="Erneut laden" />
        </MenuItem>
      ];
    }
    if (!zeilen.length) {
      return [
        <MenuItem key="leer" disabled>
          <ListItemIcon>
            <Icon icon="tabler:folder-off" width={18} />
          </ListItemIcon>
          <ListItemText primary="Noch nicht nach Europace exportiert." />
        </MenuItem>,
        onExportieren ? (
          <MenuItem
            key="export"
            onClick={() => {
              schliessen();
              onExportieren();
            }}>
            <ListItemIcon>
              <Icon icon="tabler:upload" width={18} />
            </ListItemIcon>
            <ListItemText primary="Jetzt nach Europace exportieren…" />
          </MenuItem>
        ) : null
      ];
    }

    return zeilen.map((z) => (
      <MenuItem
        key={z.poolId}
        onClick={() => springe(z)}
        disabled={Boolean(anmeldungFuer)}
        sx={{ alignItems: 'center', gap: 1, pr: 1 }}>
        <ListItemIcon>
          {anmeldungFuer === z.poolId ? (
            <CircularProgress size={16} />
          ) : (
            <Icon icon={companion ? 'tabler:browser' : 'tabler:folder-symlink'} width={18} />
          )}
        </ListItemIcon>
        <ListItemText
          primary={z.label}
          secondary={`Vorgang ${z.vorgangsnummer}${
            z.partnerId ? ` · Plakette ${z.partnerId}` : ' · ohne Plakette'
          }${profilText(z)}`}
          primaryTypographyProps={{ fontWeight: 700, fontSize: 13.5 }}
          secondaryTypographyProps={{ fontSize: 12 }}
        />
        <Tooltip title="Vorgangsnummer kopieren">
          <IconButton
            size="small"
            onClick={(e) => kopieren(e, z)}
            aria-label="Vorgangsnummer kopieren">
            <Icon icon="tabler:copy" width={16} />
          </IconButton>
        </Tooltip>
      </MenuItem>
    ));
  };

  const wegText =
    zeilen === null || laedt
      ? ''
      : companion
        ? 'Companion aktiv · je Plakette ein Browserprofil'
        : 'ohne Companion · Silent-Sign-In im aktuellen Browser';

  return (
    <>
      <Tooltip
        arrow
        placement="top"
        title="Fall in Europace (EP2) öffnen — angemeldet im Account der jeweiligen Plakette">
        {/* Einheitliche Aktenleisten-Form (01.10.2026): MUI outlined in
            Primärblau, Tabler-Icon links, Chevron rechts für das Menü. */}
        <Button
          variant="outlined"
          onClick={oeffnen}
          aria-haspopup="menu"
          aria-expanded={offen ? 'true' : 'false'}
          aria-label="Fall in Europace öffnen"
          startIcon={<Icon icon="tabler:external-link" width={18} />}
          endIcon={<Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />}
          sx={{ ...aktenKnopfSx, ...(offen ? { bgcolor: 'var(--ef-ton-blau, #eff6ff)' } : null) }}>
          EP2
        </Button>
      </Tooltip>
      <Menu
        anchorEl={anker}
        open={offen}
        onClose={schliessen}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        MenuListProps={{ dense: true, 'aria-label': 'Europace-Exporte dieses Falls' }}
        PaperProps={{ sx: { minWidth: 320, maxWidth: 460 } }}>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            px: 2,
            pt: 1,
            pb: 0.5,
            color: 'text.secondary',
            fontWeight: 700
          }}>
          Fall in Europace öffnen
        </Typography>
        {wegText ? (
          <Typography
            variant="caption"
            sx={{ display: 'block', px: 2, pb: 0.75, color: 'text.disabled' }}>
            {wegText}
          </Typography>
        ) : null}
        {inhalt()}
        {exportListePfad ? (
          <Box>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem component={Link} href={exportListePfad} onClick={schliessen}>
              <ListItemIcon>
                <Icon icon="tabler:list-details" width={18} />
              </ListItemIcon>
              <ListItemText primary="Alle Exporte und Ereignisse" />
            </MenuItem>
          </Box>
        ) : null}
      </Menu>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Reiter „Spezialfinanzierungen" („Wer macht was?").
//
// Nachbau von SpezialfinanzierungTab() aus easyhypo/public/bibi-modul.html:
// Kundenart / Objektart suchen → passende Institute.
//
// Datenquelle: der bereits portierte Katalog
// src/moduleNativ/bibi/lib/spezialfinanzierungen.js (8 Kategorien,
// 19 eindeutige Institute, Stand 2026-07-20). Rein statisch, kein Netzzugriff.
//
// ⚑ Die gelbe Hinweisbox (SPEZIALFIN_HINWEIS aus den Katalogdaten) ist
//   kundenschutzrelevant: kuratierte Empfehlung, KEIN Konditions- oder
//   Zusageversprechen. Sie muss sichtbar bleiben.
//
// Ein Klick auf einen Bank-Chip springt in die Bank-Akte (Reiter
// „Produktanbieter"); dafür reicht die Ansicht `onOpenBank(bankId)` nach oben.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import {
  SPEZIALFIN_HINWEIS,
  SPEZIALFIN_KATEGORIEN,
  SPEZIALFIN_STAND
} from '@/moduleNativ/bibi/lib/spezialfinanzierungen';

import { FilterPille, Karte, KennzahlKarte, LeerHinweis, SeitenRahmen } from './Bausteine';
import {
  anzahlEindeutigerBanken,
  initialen,
  kategorienFiltern,
  spezFindeBank
} from './spezialfinSuche';
import { SPEZIALFIN_TITEL, SPEZIALFIN_UNTERTITEL } from './texte';

/** Ein Institut als klickbare Pille mit Logo bzw. Initialen. */
function BankChip({ eintrag, banken, onOpenBank }) {
  // Wunschname des Vermittlers (Standard 'Bibi') für die Tooltip-Texte.
  const { name: biberName } = useBiberName();
  const bank = React.useMemo(() => spezFindeBank(banken, eintrag), [banken, eintrag]);
  const bankId = bank ? String(bank._id ?? bank.id ?? '') : '';
  const klickbar = Boolean(bankId) && typeof onOpenBank === 'function';

  return (
    <Box
      component={klickbar ? 'button' : 'div'}
      type={klickbar ? 'button' : undefined}
      onClick={klickbar ? () => onOpenBank(bankId) : undefined}
      title={
        klickbar
          ? `Zur Bank-Akte in ${biberName}`
          : `Noch nicht als Institut in ${biberName} hinterlegt`
      }
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 11px 6px 6px',
        border: `0.5px solid ${eintrag.unsicher ? '#fbd38d' : '#e1e5ea'}`,
        borderRadius: '999px',
        background: eintrag.unsicher ? '#fffbeb' : 'var(--ef-karte)',
        cursor: klickbar ? 'pointer' : 'default',
        textAlign: 'left'
      }}
    >
      {bank?.logoUrl ? (
        <Box
          component="img"
          src={bank.logoUrl}
          alt=""
          sx={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            objectFit: 'contain',
            background: 'var(--ef-karte)',
            border: '0.5px solid #eef1f4'
          }}
        />
      ) : (
        <Box
          component="span"
          sx={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: bank?.farbe || bank?.color || '#1f3b66',
            color: '#fff',
            fontSize: '9.5px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          {initialen(eintrag.roh)}
        </Box>
      )}

      <Box component="span" sx={{ fontSize: '12.5px', fontWeight: 600, color: '#1a2332' }}>
        {eintrag.roh}
      </Box>

      {eintrag.region ? (
        <Box
          component="span"
          sx={{
            fontSize: '10px',
            fontWeight: 600,
            color: 'var(--ef-ton-text-gruen)',
            background: 'var(--ef-ton-gruen)',
            border: '0.5px solid #bbf7d0',
            borderRadius: '5px',
            padding: '1px 6px'
          }}
        >
          {eintrag.region}
        </Box>
      ) : null}

      {eintrag.unsicher ? (
        <Box
          component="span"
          title={eintrag.hinweis || 'Bezeichnung prüfen'}
          sx={{
            fontSize: '10px',
            fontWeight: 600,
            color: 'var(--ef-ton-text-gelb)',
            background: 'var(--ef-ton-orange)',
            border: '0.5px solid #fed7aa',
            borderRadius: '5px',
            padding: '1px 6px'
          }}
        >
          prüfen
        </Box>
      ) : null}

      {klickbar ? (
        <Box component="span" sx={{ color: '#9aa3b0', display: 'inline-flex' }}>
          <Icon icon="tabler:chevron-right" width={12} />
        </Box>
      ) : null}
    </Box>
  );
}

/**
 * @param {{banken?: object[], onOpenBank?: (bankId: string) => void}} props
 *   banken     Bibi-Bankbestand (für Logo, Farbe und den Sprung in die Akte)
 *   onOpenBank Wechsel auf den Reiter „Produktanbieter" mit dieser Bank
 */
export default function SpezialfinanzierungenTab({ banken = [], onOpenBank }) {
  const [suche, setSuche] = React.useState('');
  const [aktivKat, setAktivKat] = React.useState('');

  const kategorien = SPEZIALFIN_KATEGORIEN ?? [];
  const bankAnzahl = React.useMemo(() => anzahlEindeutigerBanken(kategorien), [kategorien]);
  const treffer = React.useMemo(
    () => kategorienFiltern(kategorien, { suche, kategorieKey: aktivKat }),
    [kategorien, suche, aktivKat]
  );

  return (
    <SeitenRahmen>
      <Box sx={{ marginBottom: '14px' }}>
        <Typography component="h1" sx={{ fontSize: '19px', fontWeight: 600, marginBottom: '3px' }}>
          {SPEZIALFIN_TITEL}
        </Typography>
        <Typography sx={{ fontSize: '12px', color: '#5a6a7a' }}>
          {SPEZIALFIN_UNTERTITEL}
          {SPEZIALFIN_STAND || '–'}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(3,1fr)' },
          gap: '9px',
          marginBottom: '14px'
        }}
      >
        <KennzahlKarte label="Kategorien" wert={kategorien.length} />
        <KennzahlKarte label="Banken gelistet" wert={bankAnzahl} />
        <KennzahlKarte label="Treffer" wert={treffer.length} ton="#1d4ed8" />
      </Box>

      {SPEZIALFIN_HINWEIS ? (
        <Box
          sx={{
            fontSize: '11.5px',
            color: 'var(--ef-ton-text-gelb)',
            background: 'var(--ef-ton-gelb)',
            border: '0.5px solid #fde68a',
            borderRadius: '7px',
            padding: '9px 12px',
            marginBottom: '12px',
            lineHeight: 1.5
          }}
        >
          {SPEZIALFIN_HINWEIS}
        </Box>
      ) : null}

      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        flexWrap="wrap"
        alignItems="center"
        sx={{ marginBottom: '10px' }}
      >
        <TextField
          size="small"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Kundenart suchen (z. B. Kapitalanleger)…"
          sx={{ flex: 1, minWidth: 200, maxWidth: 320, background: 'var(--ef-karte)' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon icon="tabler:search" width={16} color="#9aa3b0" />
              </InputAdornment>
            )
          }}
        />
        {suche ? (
          <Button
            size="small"
            onClick={() => setSuche('')}
            sx={{ textTransform: 'none', color: '#9aa3b0', fontSize: '12px' }}
          >
            Suche leeren
          </Button>
        ) : null}
      </Stack>

      <Stack direction="row" spacing={0.6} useFlexGap flexWrap="wrap" sx={{ marginBottom: '16px' }}>
        <FilterPille label="Alle" aktiv={aktivKat === ''} onClick={() => setAktivKat('')} />
        {kategorien.map((k) => (
          <FilterPille
            key={k.key}
            label={`${k.label} (${(k.banken ?? []).length})`}
            aktiv={aktivKat === k.key}
            onClick={() => setAktivKat(aktivKat === k.key ? '' : k.key)}
          />
        ))}
      </Stack>

      {treffer.length === 0 ? (
        <LeerHinweis>
          {kategorien.length === 0
            ? 'Katalog nicht geladen – Spezialfinanzierungsdaten fehlen.'
            : `Keine Spezialfinanzierung zu „${suche}" gefunden.`}
        </LeerHinweis>
      ) : null}

      {treffer.map((k) => (
        <Karte key={k.key} sx={{ marginBottom: '10px', padding: '14px 16px' }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            flexWrap="wrap"
            spacing={1.2}
            sx={{ marginBottom: '4px' }}
          >
            <Typography sx={{ fontSize: '14.5px', fontWeight: 700, color: '#1a2332' }}>
              {k.label}
            </Typography>
            <Typography sx={{ fontSize: '11px', color: '#9aa3b0' }}>
              {`${(k.banken ?? []).length} ${(k.banken ?? []).length === 1 ? 'Institut' : 'Institute'}`}
            </Typography>
          </Stack>

          {k.beschreibung ? (
            <Typography
              sx={{ fontSize: '12px', color: '#5a6a7a', marginBottom: '10px', lineHeight: 1.5 }}
            >
              {k.beschreibung}
            </Typography>
          ) : null}

          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {(k.banken ?? []).map((b, i) => (
              <BankChip key={`${b.roh}-${i}`} eintrag={b} banken={banken} onOpenBank={onOpenBank} />
            ))}
          </Stack>

          {(k.kriterienBezug ?? []).length > 0 ? (
            <Typography sx={{ marginTop: '11px', fontSize: '11px', color: '#9aa3b0' }}>
              {`Verwandte EP2-Kriterien: ${(k.kriterienBezug ?? []).join(' · ')}`}
            </Typography>
          ) : null}
        </Karte>
      ))}
    </SeitenRahmen>
  );
}

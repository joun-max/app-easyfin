// ─────────────────────────────────────────────────────────────────────────────
// Kontaktleiste der Kundenakte — Kanal-Kacheln mit Hover-Vorschau.
//
// Vorher: sechs <Dcard>-Kacheln, deren Daten erst nach einem KLICK auftauchten,
// und die Werte selbst waren nur `tel:`/`sms:`-Links. Man sah also nie auf einen
// Blick, welche Nummern hinterlegt sind, und konnte nichts herausziehen, ohne
// die Akte zu wechseln.
//
// Jetzt:
//   • HOVER (oder Fokus/Klick — Hover allein wäre per Tastatur unerreichbar)
//     zeigt die dahinterliegenden Daten.
//   • Klick auf den WERT kopiert ihn in die Zwischenablage.
//   • Der Aktionsknopf daneben startet den Kanal in EasyConnect
//     (Anruf, WhatsApp-Chat, SMS, E-Mail).
//
// Die Kanäle und ihre Typ-Filter sind 1:1 aus der alten Leiste übernommen —
// insbesondere nutzen SMS UND WhatsApp bewusst nur MOBILE, Festnetz wäre dort
// sinnlos. Wer die Filter ändert, ändert damit auch, welche Kacheln gefüllt
// aussehen.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { Icon } from '@iconify/react';
import {
  Badge,
  Box,
  Divider,
  IconButton,
  Popper,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { formatPhoneNumber } from '@/utils/hepler';
import { plattformDef } from '@/moduleNativ/gemeinsam/social';
import {
  SOCIAL_LEER,
  kundeSocialLaden,
  socialAbonnieren
} from '@/views/components/customers/socialDaten';

/** Route des EasyConnect-Moduls; `kanal` wählt dort den Reiter vor. */
const EASYCONNECT_ROUTE = '/pro/easyconnect';

/**
 * Kanal-Definitionen. `typen` filtert contacts['@type'], `gruppen` gibt der
 * Vorschau Zwischentitel (die Telefon-Kachel trennt Festnetz und Mobil).
 * `aktion: null` = kein EasyConnect-Kanal vorhanden, dann nur kopieren.
 */
const KANAELE = [
  {
    id: 'telefon',
    titel: 'Telefon',
    icon: 'tabler:phone',
    typen: ['TELEPHONE', 'MOBILE'],
    gruppen: [
      { typ: 'TELEPHONE', titel: 'Telefon' },
      { typ: 'MOBILE', titel: 'Mobil' }
    ],
    telefonisch: true,
    aktion: { kanal: 'telefonie', icon: 'tabler:phone-outgoing', label: 'Anruf starten' }
  },
  {
    id: 'email',
    titel: 'E-Mail',
    icon: 'mdi-light:email',
    typen: ['EMAIL'],
    telefonisch: false,
    aktion: { kanal: 'email', icon: 'tabler:mail-forward', label: 'E-Mail schreiben' }
  },
  {
    id: 'sms',
    titel: 'SMS',
    icon: 'fa6-solid:comment-sms',
    typen: ['MOBILE'],
    telefonisch: true,
    aktion: { kanal: 'sms', icon: 'tabler:message-2-share', label: 'SMS schreiben' }
  },
  {
    id: 'whatsapp',
    titel: 'WhatsApp',
    icon: 'ic:baseline-whatsapp',
    typen: ['MOBILE'],
    telefonisch: true,
    aktion: { kanal: 'whatsapp', icon: 'ic:baseline-whatsapp', label: 'WhatsApp-Chat öffnen' }
  },
  {
    id: 'fax',
    titel: 'Fax',
    icon: 'icon-park-twotone:phone-one',
    typen: ['FAX'],
    telefonisch: true,
    // EasyConnect hat (noch) keinen Fax-Kanal — deshalb hier nur kopieren.
    aktion: null
  },
  {
    id: 'website',
    titel: 'Website',
    icon: 'ph:file-light',
    typen: ['WEBSITE'],
    telefonisch: false,
    aktion: { extern: true, icon: 'tabler:external-link', label: 'Website öffnen' }
  }
];

/** Zwischenablage mit Fallback für Kontexte ohne Clipboard-API. */
async function inZwischenablage(text) {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);

      return true;
    }
  } catch {
    // Fällt unten auf execCommand zurück.
  }

  try {
    const feld = document.createElement('textarea');
    feld.value = text;
    feld.setAttribute('readonly', '');
    feld.style.position = 'fixed';
    feld.style.opacity = '0';
    document.body.appendChild(feld);
    feld.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(feld);

    return ok;
  } catch {
    return false;
  }
}

/** http(s) ergänzen — sonst landet ein "www.x.de" relativ auf der Suite. */
function alsUrl(wert) {
  const w = String(wert ?? '').trim();

  return /^https?:\/\//i.test(w) ? w : `https://${w}`;
}

export default function KontaktLeiste({ contacts, kundeId }) {
  const router = useRouter();
  const [offen, setOffen] = useState(null); // Kanal-ID der offenen Vorschau
  const [anker, setAnker] = useState(null);
  const [hinweis, setHinweis] = useState('');
  const schliessTimer = useRef(null);

  // Bestätigte Social-Profile (Stufe 1): eckige Plattform-Badges neben den
  // Kanälen — Klick öffnet das Profil (Deeplink), die 🔍-Kachel springt in
  // den Social-Media-Reiter. Daten aus der Direkt-Route (socialDaten.js).
  const [social, setSocial] = useState(SOCIAL_LEER);
  useEffect(() => {
    let aktiv = true;
    setSocial(SOCIAL_LEER);
    if (!kundeId) return undefined;
    kundeSocialLaden(kundeId).then((d) => {
      if (aktiv) setSocial(d);
    });
    const ab = socialAbonnieren(kundeId, (d) => setSocial(d));

    return () => {
      aktiv = false;
      ab();
    };
  }, [kundeId]);

  // Einträge je Kanal einmal vorsortieren; Favoriten (stared) nach oben.
  const eintraege = useMemo(() => {
    const liste = Array.isArray(contacts) ? contacts : [];
    const karte = {};

    KANAELE.forEach((k) => {
      karte[k.id] = liste
        .filter((c) => c && k.typen.includes(c['@type']) && String(c.value ?? '').trim())
        .sort((a, b) => Number(Boolean(b.stared)) - Number(Boolean(a.stared)));
    });

    return karte;
  }, [contacts]);

  // Kurze Schonzeit beim Verlassen: sonst klappt die Vorschau zu, während die
  // Maus vom Knopf zum Popper wandert.
  const abbrechenSchliessen = useCallback(() => {
    if (schliessTimer.current) {
      clearTimeout(schliessTimer.current);
      schliessTimer.current = null;
    }
  }, []);

  const oeffnen = useCallback(
    (kanalId, ziel) => {
      abbrechenSchliessen();
      if (!eintraege[kanalId]?.length) return;
      setAnker(ziel);
      setOffen(kanalId);
    },
    [abbrechenSchliessen, eintraege]
  );

  const spaeterSchliessen = useCallback(() => {
    abbrechenSchliessen();
    schliessTimer.current = setTimeout(() => {
      setOffen(null);
      setAnker(null);
    }, 180);
  }, [abbrechenSchliessen]);

  const kopieren = useCallback(async (wert, was) => {
    const ok = await inZwischenablage(wert);
    setHinweis(ok ? `${was} kopiert: ${wert}` : 'Kopieren hat nicht funktioniert');
  }, []);

  /** Kanal in EasyConnect starten. Nummer/Adresse gehen als Query mit. */
  const easyconnectStarten = useCallback(
    async (kanal, wert) => {
      // Bis die Panels eine Vorbelegung annehmen, liegt der Wert zusätzlich in
      // der Zwischenablage — sonst müsste man ihn im Kanal neu abtippen.
      await inZwischenablage(wert);
      const query = { kanal, ...(kundeId ? { kundeId } : {}) };
      query[kanal === 'email' ? 'adresse' : 'nummer'] = wert;
      router.push({ pathname: EASYCONNECT_ROUTE, query });
    },
    [kundeId, router]
  );

  const aktiverKanal = KANAELE.find((k) => k.id === offen);

  return (
    <>
      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
        {KANAELE.map((kanal) => {
          const werte = eintraege[kanal.id] ?? [];
          const leer = werte.length === 0;

          return (
            <Tooltip
              key={kanal.id}
              title={leer ? `${kanal.titel}: nicht hinterlegt` : ''}
              disableInteractive
            >
              <Box
                onMouseEnter={(e) => oeffnen(kanal.id, e.currentTarget)}
                onMouseLeave={spaeterSchliessen}
                onFocus={(e) => oeffnen(kanal.id, e.currentTarget)}
                onBlur={spaeterSchliessen}
                onClick={(e) => oeffnen(kanal.id, e.currentTarget)}
                tabIndex={leer ? -1 : 0}
                role={leer ? undefined : 'button'}
                aria-label={`${kanal.titel} – ${werte.length} Eintrag/Einträge`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 3,
                  py: 1.5,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: leer ? 'divider' : '#bbb',
                  color: leer ? 'text.disabled' : 'primary.main',
                  opacity: leer ? 0.45 : 1,
                  cursor: leer ? 'default' : 'pointer',
                  transition: 'border-color .15s ease, box-shadow .15s ease',
                  '&:hover': leer
                    ? {}
                    : { borderColor: 'primary.main', boxShadow: '0 1px 6px rgba(0,131,202,.18)' },
                  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' }
                }}
              >
                <Badge
                  badgeContent={werte.length > 1 ? werte.length : 0}
                  color="primary"
                  overlap="circular"
                >
                  <Icon icon={kanal.icon} width={32} />
                </Badge>
              </Box>
            </Tooltip>
          );
        })}

        {/* ── Social Media: bestätigte Profile + Suche ─────────────────────── */}
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        {social.socialLinks.map((profil) => {
          const def = plattformDef(profil.plattform);

          return (
            <Tooltip
              key={profil.url}
              title={`${def?.label ?? 'Profil'} öffnen: ${profil.handle || profil.url} — Kontaktanfrage dort selbst klicken`}
              disableInteractive
            >
              <Box
                component="button"
                type="button"
                onClick={() => window.open(profil.url, '_blank', 'noopener,noreferrer')}
                aria-label={`${def?.label ?? 'Social-Profil'} von diesem Kunden öffnen`}
                sx={{
                  width: 44,
                  height: 44,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 0,
                  borderRadius: '6px', // eckig — EasyFin-Design, keine Kreise
                  background: def?.farbe ?? '#546e7a',
                  color: def?.textFarbe ?? '#fff',
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'box-shadow .15s ease',
                  '&:hover': { boxShadow: '0 1px 6px rgba(0,0,0,.35)' }
                }}
              >
                {def?.icon ? <Icon icon={def.icon} width={26} /> : (def?.badge ?? '🌐')}
              </Box>
            </Tooltip>
          );
        })}
        <Tooltip title="Social-Media-Profile suchen und verknüpfen" disableInteractive>
          <Box
            component="button"
            type="button"
            onClick={() => router.push(`/customers/${kundeId}/social-media`)}
            aria-label="Social-Media-Reiter öffnen"
            sx={{
              width: 44,
              height: 44,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              border: '1px solid',
              borderColor: '#bbb',
              background: 'transparent',
              color: 'primary.main',
              cursor: 'pointer',
              transition: 'border-color .15s ease, box-shadow .15s ease',
              '&:hover': { borderColor: 'primary.main', boxShadow: '0 1px 6px rgba(0,131,202,.18)' }
            }}
          >
            <Icon icon="tabler:zoom" width={24} />
          </Box>
        </Tooltip>
      </Stack>

      <Popper
        open={Boolean(offen && anker)}
        anchorEl={anker}
        placement="bottom-start"
        sx={{ zIndex: 1300 }}
        modifiers={[{ name: 'offset', options: { offset: [0, 6] } }]}
      >
        <Paper
          elevation={6}
          onMouseEnter={abbrechenSchliessen}
          onMouseLeave={spaeterSchliessen}
          sx={{ minWidth: 268, maxWidth: 380, py: 2, borderRadius: 1.5 }}
        >
          {aktiverKanal && (
            <>
              <Typography
                sx={{
                  px: 3,
                  pb: 1,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '.06em',
                  textTransform: 'uppercase',
                  color: 'text.secondary'
                }}
              >
                {aktiverKanal.titel}
              </Typography>

              {(eintraege[aktiverKanal.id] ?? []).map((kontakt, i, alle) => {
                const wert = String(kontakt.value);
                const anzeige = aktiverKanal.telefonisch ? formatPhoneNumber(wert) : wert;

                // Zwischentitel nur bei Kacheln mit mehreren Typen (Telefon).
                const gruppe = aktiverKanal.gruppen?.find((g) => g.typ === kontakt['@type']);
                const ersterDerGruppe =
                  gruppe && (i === 0 || alle[i - 1]['@type'] !== kontakt['@type']);

                return (
                  <Box key={`${wert}_${i}`}>
                    {ersterDerGruppe && (
                      <>
                        {i > 0 && <Divider sx={{ my: 1 }} />}
                        <Typography sx={{ px: 3, fontSize: 11, color: 'text.secondary' }}>
                          {gruppe.titel}
                        </Typography>
                      </>
                    )}

                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{
                        px: 2,
                        py: 0.5,
                        borderRadius: 1,
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      {/* Der Wert selbst kopiert — der häufigste Wunsch. */}
                      <Tooltip title="Klicken kopiert in die Zwischenablage" disableInteractive>
                        <Box
                          component="button"
                          type="button"
                          onClick={() => kopieren(wert, aktiverKanal.titel)}
                          sx={{
                            flex: 1,
                            minWidth: 0,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: 0.5,
                            border: 0,
                            background: 'none',
                            font: 'inherit',
                            fontSize: 14,
                            textAlign: 'left',
                            cursor: 'pointer',
                            color: 'text.primary',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {anzeige}
                          {kontakt.stared && <Icon icon="material-symbols-light:star" width={18} />}
                        </Box>
                      </Tooltip>

                      <Tooltip title="Kopieren" disableInteractive>
                        <IconButton
                          size="small"
                          onClick={() => kopieren(wert, aktiverKanal.titel)}
                          aria-label={`${aktiverKanal.titel} kopieren`}
                        >
                          <Icon icon="tabler:copy" width={17} />
                        </IconButton>
                      </Tooltip>

                      {aktiverKanal.aktion && (
                        <Tooltip title={aktiverKanal.aktion.label} disableInteractive>
                          <IconButton
                            size="small"
                            color="primary"
                            aria-label={aktiverKanal.aktion.label}
                            onClick={() => {
                              if (aktiverKanal.aktion.extern) {
                                window.open(alsUrl(wert), '_blank', 'noopener,noreferrer');

                                return;
                              }
                              easyconnectStarten(aktiverKanal.aktion.kanal, wert);
                            }}
                          >
                            <Icon icon={aktiverKanal.aktion.icon} width={17} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </Box>
                );
              })}
            </>
          )}
        </Paper>
      </Popper>

      <Snackbar
        open={Boolean(hinweis)}
        autoHideDuration={2600}
        onClose={() => setHinweis('')}
        message={hinweis}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      />
    </>
  );
}

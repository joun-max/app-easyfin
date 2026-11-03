// ─────────────────────────────────────────────────────────────────────────────
// „Unterschrift einholen" — Nativ-Port von openSignaturModal /
// renderSignaturBody / signaturLinkSenden / __sigErfolg
// (easybaufi-workflow.html 21983–22136).
//
// Vier Ergebniszustände der Statusbox werden 1:1 übernommen, damit der
// Vorschau-Modus NICHT als Erfolg gelesen wird:
//   1. echt versendet   2. Vorschau ohne Gateway/Freischaltung
//   3. HTTP-Fehler      4. Server nicht erreichbar
//
// SICHERHEIT/KOSTEN: Der reale SMS-Versand ist serverseitig zusätzlich hinter
// PRO_SIGNATUR_VERSAND_AKTIV='true' gesperrt (Standard AUS) — ohne Freischaltung
// antwortet die Route immer im Vorschau-Modus, es geht nichts raus.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import {
  SIGNATUR_DOKUMENTE,
  SIGNATUR_ERFOLG_ERLAEUTERUNG,
  SIGNATUR_HINWEIS,
  SIGNATUR_TEXT_EMAIL,
  SIGNATUR_TEXT_SMS
} from './texte';
import { MAIL_MUSTER, MOBIL_MUSTER, at1Kontakt, buildSignaturLink } from './signaturLink';
import { bearerKopf } from '@/moduleNativ/easyimmo/suiteToken';

const TEAL = '#0177b3';
const API = '/api/pro/dokumente-abschluss';
/** Online-Selbstauskunft (01.10.2026): PDF + Session serverseitig, Felder auf der Linie. */
export const SA_SIGNATUR_API = '/api/pro/selbstauskunft/signatur';
export const SA_SIGNATUR_TEXT =
  'Die vollständige Selbstauskunft wird serverseitig als PDF im Briefbogen erzeugt, ' +
  'mit Unterschriftsfeldern versehen und dem Kunden als persönlicher Link bereitgestellt. ' +
  'Nach der Unterschrift (SMS-Code als Identitätsnachweis) landet das signierte PDF ' +
  'automatisch in der EasyDocs-Akte des Falls (Fach „Selbstauskunft").';

function KanalTab({ aktiv, onClick, children }) {
  return (
    <Button
      onClick={onClick}
      sx={{
        flex: 1,
        textTransform: 'none',
        fontWeight: 700,
        fontSize: 13.5,
        border: '1px solid',
        borderColor: aktiv ? TEAL : 'divider',
        bgcolor: aktiv ? TEAL : 'var(--ef-karte)',
        color: aktiv ? '#fff' : 'text.secondary',
        '&:hover': { bgcolor: aktiv ? '#016192' : '#f8fafc' }
      }}>
      {children}
    </Button>
  );
}

/**
 * `dokumentVorwahl`/`kanalVorwahl` (optional): welcher Eintrag beim Öffnen
 * vorgewählt ist — der Versanddialog der Angebotspräsentation startet damit
 * direkt auf „Selbstauskunft" + SMS (Martin 19.08.2026). Ohne die Props
 * bleibt alles beim bisherigen Verhalten (erstes Dokument, E-Mail).
 *
 * `onlineSelbstauskunft` (01.10.2026, Menüeintrag „Online-Selbstauskunft zur
 * Signatur"): Dokument fest „Selbstauskunft"; Schritt 1 ruft statt sign-create
 * die Route /api/pro/selbstauskunft/signatur (PDF + Session + Felder), Schritt 2
 * (Versand per SMS/E-Mail) bleibt derselbe Weg wie bisher.
 */
export default function SignaturModal({
  offen,
  onSchliessen,
  daten,
  caseId,
  ep2Nr,
  dokumentVorwahl,
  kanalVorwahl,
  onlineSelbstauskunft = false
}) {
  const kontakt = useMemo(() => at1Kontakt(daten), [daten]);
  const [dokument, setDokument] = useState(
    onlineSelbstauskunft
      ? 'Selbstauskunft'
      : SIGNATUR_DOKUMENTE.includes(dokumentVorwahl)
        ? dokumentVorwahl
        : SIGNATUR_DOKUMENTE[0]
  );
  const [kanal, setKanal] = useState(kanalVorwahl === 'sms' ? 'sms' : 'email');
  const [email, setEmail] = useState(kontakt.email);
  const [mobil, setMobil] = useState(kontakt.telefon);
  const [laeuft, setLaeuft] = useState(false);
  const [warnung, setWarnung] = useState('');
  const [ergebnis, setErgebnis] = useState(null); // {kanalLabel, empfaenger, link, hinweis}

  // Beim (erneuten) Öffnen zur Vorwahl zurückkehren — das Modal bleibt
  // gemountet, der Initialwert des useState greift nur beim ersten Mal.
  useEffect(() => {
    if (!offen) return;
    if (onlineSelbstauskunft) setDokument('Selbstauskunft');
    else if (SIGNATUR_DOKUMENTE.includes(dokumentVorwahl)) setDokument(dokumentVorwahl);
    if (kanalVorwahl === 'sms' || kanalVorwahl === 'email') setKanal(kanalVorwahl);
    setErgebnis(null);
    setWarnung('');
  }, [offen, dokumentVorwahl, kanalVorwahl, onlineSelbstauskunft]);

  // Kontakt des Antragstellers nachziehen, wenn die Falldaten erst nach dem
  // Öffnen eintreffen (Leads-Liste lädt den Fall beim Klick).
  useEffect(() => {
    if (!offen) return;
    setEmail((alt) => alt || kontakt.email);
    setMobil((alt) => alt || kontakt.telefon);
  }, [offen, kontakt.email, kontakt.telefon]);

  // Offene EasyDocs-Ablagen signierter Selbstauskünfte dieses Falls beim
  // Berater nachholen (best effort — die Kundenstrecke hat keine Beratersitzung).
  useEffect(() => {
    if (!offen || !onlineSelbstauskunft || !caseId) return;
    fetch('/api/pro/selbstauskunft/signatur-nachlegen', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...bearerKopf() },
      body: JSON.stringify({ caseId })
    }).catch(() => {});
  }, [offen, onlineSelbstauskunft, caseId]);

  const zuruecksetzen = () => {
    setErgebnis(null);
    setWarnung('');
  };

  const link = (via) => buildSignaturLink({ daten, dokument, caseId, ep2Nr, via });

  const senden = async () => {
    zuruecksetzen();
    const via = kanal === 'sms' ? 'sms' : 'email';
    const empfaenger = via === 'sms' ? mobil.trim() : email.trim();

    if (via === 'sms' && !MOBIL_MUSTER.test(empfaenger)) {
      setWarnung('Bitte gültige Mobilnummer angeben');
      return;
    }
    if (via === 'email' && !MAIL_MUSTER.test(empfaenger)) {
      setWarnung('Bitte gültige E-Mail angeben');
      return;
    }

    setLaeuft(true);
    let kundenLink = link(via);
    try {
      if (onlineSelbstauskunft) {
        // 1) Online-Selbstauskunft: PDF + Signier-Session mit Feldern serverseitig.
        //    Ohne Session gibt es hier bewusst KEINEN Klartext-Rückfall — der
        //    Kunde soll die echte Selbstauskunft unterschreiben, nicht die Vorlage.
        const cr = await fetch(SA_SIGNATUR_API, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json', ...bearerKopf() },
          body: JSON.stringify({ caseId, kanal: via, empfaenger })
        });
        const cj = await cr.json().catch(() => ({}));
        if (!cr.ok || !cj?.data?.link) {
          setErgebnis({
            kanalLabel: via === 'sms' ? 'SMS' : 'E-Mail',
            empfaenger,
            link: '',
            hinweis: `Selbstauskunft konnte nicht erzeugt werden: ${cj?.error || `HTTP ${cr.status}`}`,
            erfolg: false
          });

          return;
        }
        kundenLink = cj.data.link;
      } else {
        // 1) Signier-Session mit Identitätsnachweis anlegen; gelingt das, ersetzt
        //    der tokenisierte Link den Klartext-Link (sonst Fallback ohne OTP).
        try {
          const cr = await fetch(`${API}/sign-create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ to: empfaenger, doc: dokument, case: caseId, ep2: ep2Nr, via })
          });
          if (cr.ok) {
            const cj = await cr.json().catch(() => ({}));
            if (cj?.data?.url) kundenLink = cj.data.url;
          }
        } catch {
          /* Fallback: Klartext-Link ohne OTP */
        }
      }

      // 2) Versand über den gewählten Kanal.
      const route = via === 'sms' ? `${API}/sms-send` : `${API}/signatur-mail`;
      const r = await fetch(route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: empfaenger, link: kundenLink, doc: dokument, case: caseId })
      });
      const j = await r.json().catch(() => ({}));

      if (r.ok) {
        const vorschau = !!j?.data?.preview;
        setErgebnis({
          kanalLabel: via === 'sms' ? 'SMS' : 'E-Mail',
          empfaenger,
          link: kundenLink,
          hinweis: vorschau
            ? via === 'sms'
              ? SIGNATUR_HINWEIS.smsVorschau
              : SIGNATUR_HINWEIS.mailVorschau
            : via === 'sms'
              ? SIGNATUR_HINWEIS.smsEcht
              : SIGNATUR_HINWEIS.mailEcht,
          erfolg: !vorschau
        });
      } else {
        setErgebnis({
          kanalLabel: via === 'sms' ? 'SMS' : 'E-Mail',
          empfaenger,
          link: kundenLink,
          hinweis: SIGNATUR_HINWEIS.smsFehler(j?.error || `HTTP ${r.status}`),
          erfolg: false
        });
      }
    } catch {
      setErgebnis({
        kanalLabel: via === 'sms' ? 'SMS' : 'E-Mail',
        empfaenger,
        link: kundenLink,
        hinweis: SIGNATUR_HINWEIS.serverWeg,
        erfolg: false
      });
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <Stack direction="row" alignItems="center" gap={1.5} p={2} sx={{ background: '#0177b3' }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '8px',
            bgcolor: 'rgba(255,255,255,.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20
          }}>
          ✍️
        </Box>
        <Box>
          <Typography color="#fff" fontSize={15} fontWeight={800}>
            {onlineSelbstauskunft ? 'Online-Selbstauskunft zur Signatur' : 'Unterschrift einholen'}
          </Typography>
          <Typography fontSize={12.5} color="rgba(255,255,255,.75)">
            {onlineSelbstauskunft
              ? 'Vollständige Selbstauskunft als PDF — Unterschrift per Link, Ablage in EasyDocs'
              : 'Rechtsverbindliche E-Signatur — Link per E-Mail oder SMS'}
          </Typography>
        </Box>
        <IconButton onClick={onSchliessen} sx={{ ml: 'auto', color: '#fff' }} size="small">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </Stack>

      <DialogContent sx={{ pt: 2 }}>
        <Typography
          fontSize={12.5}
          fontWeight={700}
          color="text.secondary"
          letterSpacing=".04em"
          mb={0.5}>
          Was soll unterschrieben werden?
        </Typography>
        <TextField
          select
          size="small"
          fullWidth
          value={dokument}
          disabled={onlineSelbstauskunft}
          onChange={(e) => {
            setDokument(e.target.value);
            zuruecksetzen();
          }}
          sx={{ mb: 1.5 }}>
          {SIGNATUR_DOKUMENTE.map((d) => (
            <MenuItem key={d} value={d}>
              {d}
            </MenuItem>
          ))}
        </TextField>
        {onlineSelbstauskunft && (
          <Typography fontSize={12.5} color="text.secondary" lineHeight={1.55} mb={1.5}>
            {SA_SIGNATUR_TEXT}
          </Typography>
        )}

        <Stack direction="row" gap={0.75} mb={1.75}>
          <KanalTab
            aktiv={kanal === 'email'}
            onClick={() => {
              setKanal('email');
              zuruecksetzen();
            }}>
            ✉ Per E-Mail · 0 €
          </KanalTab>
          <KanalTab
            aktiv={kanal === 'sms'}
            onClick={() => {
              setKanal('sms');
              zuruecksetzen();
            }}>
            📱 Per SMS
          </KanalTab>
        </Stack>

        <Typography fontSize={13.5} color="text.secondary" lineHeight={1.6} mb={1.5}>
          {kanal === 'email' ? SIGNATUR_TEXT_EMAIL : SIGNATUR_TEXT_SMS}
        </Typography>

        {kanal === 'email' ? (
          <TextField
            size="small"
            fullWidth
            label="E-Mail des Unterzeichners"
            placeholder="kunde@example.de"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        ) : (
          <TextField
            size="small"
            fullWidth
            label="Mobilnummer"
            placeholder="+49 170 1234567"
            value={mobil}
            onChange={(e) => setMobil(e.target.value)}
          />
        )}

        <Button
          fullWidth
          disabled={laeuft}
          onClick={senden}
          sx={{
            mt: 1.5,
            py: 1.25,
            textTransform: 'none',
            fontWeight: 700,
            color: '#fff',
            background: '#0177b3'
          }}>
          {kanal === 'email'
            ? '✉ Signatur-Link per E-Mail senden'
            : '📱 Signatur-Link per SMS senden'}
        </Button>

        {warnung && (
          <Typography fontSize={13.5} color="var(--ef-ton-text-gelb)" mt={1}>
            {warnung}
          </Typography>
        )}

        {ergebnis && !ergebnis.link && (
          <Typography fontSize={13.5} color="var(--ef-ton-text-gelb)" fontWeight={700} mt={1}>
            {ergebnis.hinweis}
          </Typography>
        )}

        {ergebnis && ergebnis.link && (
          <Box
            mt={1.5}
            border="1px solid #86efac"
            bgcolor="var(--ef-ton-gruen)"
            borderRadius="7px"
            p="11px 13px"
            fontSize={13.5}
            color="var(--ef-ton-text-gruen)">
            <Typography fontSize={13.5} color="var(--ef-ton-text-gruen)" lineHeight={1.6}>
              ✓ Link zur Unterschriftslösung für <strong>{dokument}</strong> per{' '}
              {ergebnis.kanalLabel} an <strong>{ergebnis.empfaenger}</strong> bereitgestellt.
            </Typography>
            <Typography fontSize={12.5} color="text.secondary" lineHeight={1.6}>
              {SIGNATUR_ERFOLG_ERLAEUTERUNG}
            </Typography>
            <Stack direction="row" gap={0.75} alignItems="center" mt={1.25} flexWrap="wrap">
              <TextField
                size="small"
                value={ergebnis.link}
                InputProps={{ readOnly: true, style: { fontSize: 12.5 } }}
                onFocus={(e) => e.target.select()}
                sx={{ flex: 1, minWidth: 180 }}
              />
              <Button
                size="small"
                variant="outlined"
                onClick={() => window.open(ergebnis.link, '_blank', 'noopener')}
                sx={{ textTransform: 'none' }}>
                Vorschau öffnen
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={() => navigator.clipboard?.writeText(ergebnis.link)}
                sx={{ textTransform: 'none' }}>
                Kopieren
              </Button>
            </Stack>
            <Typography
              fontSize={12}
              mt={0.75}
              color={ergebnis.erfolg ? 'var(--ef-ton-text-gruen)' : 'var(--ef-ton-text-gelb)'}
              fontWeight={ergebnis.erfolg ? 400 : 700}>
              {ergebnis.hinweis}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onSchliessen} sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

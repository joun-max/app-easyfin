// ─────────────────────────────────────────────────────────────────────────────
// Gesammelte Kunden-Nachforderung für GELBE Positionen — der Versandschritt des
// Ampel-Konzepts (bestätigt 24.08.2026, Punkt 2; Martins Zurufe verbatim:
// „bei gelb direkt beim kunden neues dokument anfordern in der checkliste den
// hinweis setzen" · „am besten über whatsapp direkt den kunden anschreiben
// gesammelt nach dem checklauf").
//
// GRUNDSATZ: Versand NUR auf Klick. Die KI stellt zusammen, der Broker
// entscheidet — jede Position ist abwählbar, Empfängerdaten sind editierbar
// (die KI kann sich bei „Name weicht ab" irren; genau dann darf keine
// automatische Kundenmail entstehen).
//
// KANÄLE: WhatsApp über den bestehenden EasyConnect-Proxy mit dem Meta-Template
// `unterlagen_nachforderung` (neutraler Text, Details nur im Portal-Link —
// DSGVO + Template-Starrheit). Ist keine WABA verbunden oder keine Nummer da,
// trägt der Mail-Zweig (/api/easydocs/nachforderung) denselben Inhalt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

import { apiFetch } from '../../../../moduleNativ/easydocs/datenquelle';
import { portalLinkBauen } from '@/utils/portalLink';
import LocalServices from '@/services/LocalServices';

const TEMPLATE_NAME = 'unterlagen_nachforderung';

function suiteToken() {
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

/** Deutsche Nummer grob auf WhatsApp-Format bringen (49…, nur Ziffern). */
function waNummer(roh) {
  const ziffern = String(roh ?? '').replace(/\D/g, '');
  if (!ziffern) return '';
  if (ziffern.startsWith('49')) return ziffern;
  if (ziffern.startsWith('0')) return `49${ziffern.slice(1)}`;

  return ziffern;
}

/**
 * @param {object} props
 * @param {string} props.fallId
 * @param {Array}  props.positionen  [{ name, grund }]
 * @param {{name?:string, email?:string, telefon?:string}} [props.kontakt]
 * @param {Function} props.onSchliessen
 */
export default function NachforderungDialog({
  fallId,
  positionen = [],
  kontakt = {},
  onSchliessen
}) {
  const [gewaehlt, setGewaehlt] = useState(() => positionen.map((_, i) => i));
  const [name, setName] = useState(kontakt.name ?? '');
  const [email, setEmail] = useState(kontakt.email ?? '');
  const [telefon, setTelefon] = useState(kontakt.telefon ?? '');
  const [sendet, setSendet] = useState(false);
  // Vorlagenlage bei Meta: 'APPROVED' | 'PENDING' | 'FEHLT' | 'KEINE_WABA' | null (lädt).
  const [vorlage, setVorlage] = useState(null);

  useEffect(() => {
    let aktiv = true;
    (async () => {
      try {
        const r = await apiFetch('/api/whatsapp/templates');
        const j = await r.json().catch(() => null);
        if (!aktiv) return;
        if (!j?.data?.bereit && j?.data?.hinweis) {
          setVorlage('KEINE_WABA');

          return;
        }
        const t = (j?.data?.vorlagen ?? []).find((v) => v.name === TEMPLATE_NAME);
        setVorlage(t ? String(t.status).toUpperCase() : 'FEHLT');
      } catch {
        if (aktiv) setVorlage('KEINE_WABA');
      }
    })();

    return () => {
      aktiv = false;
    };
  }, []);

  const umschalten = (i) =>
    setGewaehlt((alt) => (alt.includes(i) ? alt.filter((x) => x !== i) : [...alt, i]));

  const aktive = positionen.filter((_, i) => gewaehlt.includes(i));
  const link = portalLinkBauen({ id: fallId });
  const nummer = waNummer(telefon);
  const whatsappBereit = vorlage === 'APPROVED' && Boolean(nummer);

  /** Vorlage bei Meta anlegen — einmalig, danach wartet sie auf Freigabe. */
  const vorlageAnlegen = async () => {
    try {
      const r = await apiFetch('/api/whatsapp/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: TEMPLATE_NAME,
          language: 'de',
          category: 'UTILITY',
          bodyText:
            'Guten Tag {{1}}, für Ihre Finanzierung fehlen noch {{2}} Unterlagen. Details und sicherer Upload: {{3}}',
          beispiel: ['Omid Mirani', '2', 'https://app.easyfin.io/portal/abc123']
        })
      });
      const j = await r.json().catch(() => null);
      if (!r.ok) throw new Error(j?.error || 'Anlage fehlgeschlagen');
      setVorlage('PENDING');
      toast.success('Vorlage bei Meta eingereicht — sie wartet jetzt auf die Freigabe.');
    } catch (e) {
      toast.error(e?.message ?? 'Vorlagen-Anlage fehlgeschlagen');
    }
  };

  const senden = async () => {
    if (!aktive.length) return;
    setSendet(true);
    try {
      let kanal = '';

      if (whatsappBereit) {
        const r = await apiFetch('/api/whatsapp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: nummer,
            template: TEMPLATE_NAME,
            lang: 'de',
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: name || 'Kundin/Kunde' },
                  { type: 'text', text: String(aktive.length) },
                  { type: 'text', text: link }
                ]
              }
            ]
          })
        });
        const j = await r.json().catch(() => null);
        if (r.ok) kanal = 'WhatsApp';
        else toast.warn(`WhatsApp fehlgeschlagen (${j?.error ?? r.status}) — versuche E-Mail.`);
      }

      if (!kanal) {
        const token = suiteToken();
        const r = await fetch('/api/easydocs/nachforderung', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ fallId, an: { email, name }, link, positionen: aktive })
        });
        const j = await r.json().catch(() => null);
        if (!r.ok) throw new Error(j?.error || 'Versand fehlgeschlagen');
        kanal = 'E-Mail';
      }

      toast.success(
        `Nachforderung (${aktive.length} Position${aktive.length === 1 ? '' : 'en'}) per ${kanal} versendet.`
      );
      onSchliessen?.();
    } catch (e) {
      toast.error(e?.message ?? 'Versand fehlgeschlagen');
    } finally {
      setSendet(false);
    }
  };

  if (!positionen.length) return null;

  return (
    <Dialog open onClose={sendet ? undefined : onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography component="div" fontSize={16} fontWeight={700}>
          Unterlagen beim Kunden nachfordern
        </Typography>
        <Typography component="div" fontSize={12.5} color="text.secondary">
          Gesammelt aus dem Checklauf — versendet wird erst auf deinen Klick.
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Stack gap={0.5} mt={0.5}>
          {positionen.map((p, i) => (
            <Stack key={`${p.name}-${i}`} direction="row" alignItems="flex-start" gap={0.5}>
              <Checkbox
                size="small"
                checked={gewaehlt.includes(i)}
                onChange={() => umschalten(i)}
                sx={{ p: 0.5 }}
              />
              <Box>
                <Typography fontSize={12.5} fontWeight={600}>
                  {p.name}
                </Typography>
                {p.grund && (
                  <Typography fontSize={11.5} color="text.secondary">
                    {p.grund}
                  </Typography>
                )}
              </Box>
            </Stack>
          ))}
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} mt={2}>
          <TextField
            size="small"
            fullWidth
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            size="small"
            fullWidth
            label="E-Mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            size="small"
            fullWidth
            label="WhatsApp-Nummer"
            value={telefon}
            onChange={(e) => setTelefon(e.target.value)}
          />
        </Stack>

        {vorlage === 'KEINE_WABA' && (
          <Alert severity="info" sx={{ mt: 2, fontSize: 12 }}>
            Kein WhatsApp-Konto verbunden — der Versand läuft per E-Mail. WhatsApp aktiviert sich,
            sobald in EasyConnect eine WABA verknüpft ist.
          </Alert>
        )}
        {vorlage === 'FEHLT' && (
          <Alert
            severity="info"
            sx={{ mt: 2, fontSize: 12 }}
            action={
              <Button size="small" onClick={vorlageAnlegen} sx={{ textTransform: 'none' }}>
                Vorlage anlegen
              </Button>
            }>
            Die WhatsApp-Vorlage „{TEMPLATE_NAME}&quot; existiert noch nicht bei Meta.
          </Alert>
        )}
        {vorlage === 'PENDING' && (
          <Alert severity="warning" sx={{ mt: 2, fontSize: 12 }}>
            Die WhatsApp-Vorlage wartet auf Metas Freigabe — bis dahin geht der Versand per E-Mail.
          </Alert>
        )}

        <Typography fontSize={11.5} color="text.secondary" mt={2}>
          Der Kunde erhält den Link {link || '—'} mit den Details und dem Upload — in der WhatsApp
          stehen bewusst keine Dokumentnamen.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onSchliessen} disabled={sendet} sx={{ textTransform: 'none' }}>
          Später
        </Button>
        <Button
          variant="contained"
          disabled={sendet || !aktive.length || (!whatsappBereit && !email)}
          onClick={senden}
          startIcon={
            sendet ? (
              <CircularProgress size={14} />
            ) : (
              <Icon icon={whatsappBereit ? 'tabler:brand-whatsapp' : 'tabler:mail'} width={15} />
            )
          }
          sx={{ textTransform: 'none', bgcolor: whatsappBereit ? '#25d366' : '#0177b3' }}>
          {aktive.length} per {whatsappBereit ? 'WhatsApp' : 'E-Mail'} senden
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Beziehungsansicht der Kundenakte — für Personen UND Firmen (juristische
 * Personen). Auftrag Martin 30.09.2026: „Beziehungen müssen pflegbar sein
 * auch für die juristischen Personen in der Beziehungsansicht."
 *
 *   • Liste: an DIESER Akte erfasste Beziehungen (Firmen mit Firmenname +
 *     Rechtsform + Kundennummer, klickbar zur Akte; nie mehr „—"), je Zeile die
 *     Gegenrichtung, falls der Partner zurückzeigt. Ändern der Art (technisch
 *     neu anlegen + alte löschen) und Löschen mit Rückfrage.
 *   • „Verweise aus anderen Akten": Beziehungen, die nur beim Partner erfasst
 *     sind (z. B. „Geschäftsführer: Franc" in der Firmenakte) — lesend, mit
 *     „erfasst bei <Name>" und „Gegenrichtung hier anlegen".
 *   • Dialog: Auswahl findet Personen und Firmen (auch per Firmenname und
 *     Kundennummer), angeboten werden nur Beziehungsarten, die das Backend
 *     speichert — gruppiert und passend zur Konstellation.
 *
 * Regelwerk (Namensauflösung, Arten je Konstellation, Dubletten, Typwechsel):
 * src/moduleNativ/kunden/beziehungen.js — getestet in
 * scripts/beziehungenAssertions.mjs.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Drawer,
  FormControl,
  FormHelperText,
  IconButton,
  Select,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

import { CsFormLabel } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import { customersListApi } from '@/services/api/private';
import {
  CustomerOverview,
  CustomerRelationshipApi,
  RemoveRelationship,
  getRelatedCustomer
} from '@/services/api/private/Customer';
import { serverToken } from '@/utils/sucheRelevanz';
import {
  FIRMA,
  PERSON,
  SONSTIGES,
  aktenTyp,
  beziehungsAnsicht,
  beziehungsGruppen,
  fehlerGrund,
  filtereOptionen,
  gruppenMitAktuellem,
  idVon,
  kundenOptionen,
  partnerAusOverview,
  partnerAusRelated,
  partnerAusRoute,
  partnerOhneNamen,
  partnerTabelle,
  profilName,
  pruefeEingabe,
  typAendern,
  typLabel
} from '@/moduleNativ/kunden/beziehungen';

import { suiteFetch } from './suiteFetch';

/**
 * Overview je Partner nur als Rückfall für Partner OHNE Namen (weder
 * Suite-Route noch relatedCustomers kennen ihn), gedeckelt. Eine fehlende
 * Kundennummer allein lädt nichts nach (partnerOhneNamen, Review 30.09.2026).
 */
const MAX_OVERVIEW_NACHLADEN = 10;
/**
 * Zwischenspeicher der Rückfall-Overviews je Profil-Id, für die Sitzung im
 * Browser: nach Anlegen/Löschen (neue Signatur) wird nicht erneut je Partner
 * gefragt. Auch Fehlschläge (z. B. 409 für fremde Makler-Kunden) werden
 * gemerkt, sonst liefe derselbe Aufruf bei jeder Änderung wieder.
 */
const OVERVIEW_CACHE_MS = 10 * 60 * 1000;
const overviewCache = new Map();

function partnerUeberOverview(profilId) {
  const jetzt = Date.now();
  const treffer = overviewCache.get(profilId);
  if (treffer && jetzt - treffer.zeit < OVERVIEW_CACHE_MS) return treffer.antwort;
  const antwort = CustomerOverview(profilId)
    .then((r) => (r?.success && r?.data?.profile ? partnerAusOverview(r.data.profile) : null))
    .catch(() => null);
  overviewCache.set(profilId, { zeit: jetzt, antwort });

  return antwort;
}
/** Firmenliste für die Auswahl (auch Firmen ohne E-Mail, die /customers/all weglässt). */
const FIRMEN_LIMIT = 2000;
const SUCHE_LIMIT = 25;
const SUCHE_VERZOEGERUNG_MS = 350;

const R = (schluessel) => `CUSTOMERS.RELATIONS.${schluessel}`;

/** MUI reicht `key` in den Option-Props mit — React 18.3 warnt, wenn er gespreizt wird. */
const ohneKey = (props) => {
  const rest = { ...props };
  delete rest.key;

  return rest;
};

const typIcon = (typ) =>
  typ === FIRMA ? 'tabler:building' : typ === PERSON ? 'tabler:user' : 'tabler:user-question';

function TypSymbol({ typ, t }) {
  const titel = typ === FIRMA ? t(R('FIRMA')) : typ === PERSON ? t(R('PERSON')) : '';

  return (
    <Tooltip title={titel}>
      <Box component="span" sx={{ display: 'inline-flex', color: 'text.secondary', mt: '2px' }}>
        <Icon icon={typIcon(typ)} width={20} />
      </Box>
    </Tooltip>
  );
}

/** Rückfrage vor Löschen/Ändern/Zusatzbeziehung. */
function Rueckfrage({ frage, onClose, t }) {
  const [arbeitet, setArbeitet] = useState(false);
  if (!frage) return null;
  const bestaetigen = async () => {
    setArbeitet(true);
    try {
      await frage.aktion();
    } finally {
      setArbeitet(false);
      onClose();
    }
  };

  return (
    <Dialog open onClose={arbeitet ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{frage.titel}</DialogTitle>
      <DialogContent>
        <DialogContentText>{frage.text}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={arbeitet}>
          {t('COMMON.CANCEL')}
        </Button>
        <Button
          variant="contained"
          color={frage.gefaehrlich ? 'error' : 'primary'}
          onClick={bestaetigen}
          disabled={arbeitet}
          startIcon={arbeitet ? <CircularProgress size={14} color="inherit" /> : null}>
          {frage.knopf}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function BeziehungsZeile({
  zeile,
  letzte,
  laedt,
  eingehend,
  eigenerName,
  t,
  onBearbeiten,
  onLoeschen,
  onGegenrichtung
}) {
  const nameText = (
    <Typography
      component="span"
      color={zeile.nameFehlt ? 'text.secondary' : 'primary'}
      sx={{
        fontStyle: zeile.nameFehlt ? 'italic' : 'normal',
        ...(zeile.partnerProfilId ? { '&:hover': { textDecoration: 'underline' } } : {})
      }}>
      {zeile.name}
    </Typography>
  );

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      justifyContent="space-between"
      gap={1}
      sx={{ px: 1.5, py: 1, borderBottom: letzte ? 'unset' : '1px solid #ccc' }}>
      <Stack direction="row" gap={1.25} alignItems="flex-start" sx={{ minWidth: 0, flex: 1 }}>
        <TypSymbol typ={zeile.partnerTyp} t={t} />
        <Box sx={{ minWidth: 0 }}>
          {laedt && zeile.nameFehlt ? (
            <Skeleton width={180} />
          ) : zeile.partnerProfilId ? (
            <Link href={`/customers/${zeile.partnerProfilId}/overview`}>{nameText}</Link>
          ) : (
            nameText
          )}
          {zeile.kundennummer && (
            <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
              {t(R('KDNR'), { nr: zeile.kundennummer })}
            </Typography>
          )}
          {eingehend ? (
            <Typography variant="caption" color="text.secondary" component="div">
              {t(R('ERFASST_BEI_ZEILE'), { name: zeile.name, akte: eigenerName, typ: zeile.label })}
            </Typography>
          ) : (
            (zeile.gegenrichtung ?? []).map((g) => (
              <Typography
                key={g._id || g.relationshipType}
                variant="caption"
                color="text.secondary"
                component="div">
                <Icon
                  icon="tabler:arrows-exchange"
                  width={13}
                  style={{ verticalAlign: '-2px', marginRight: 4 }}
                />
                {t(R('GEGENRICHTUNG_ZEILE'), { name: zeile.name, akte: eigenerName, typ: g.label })}
              </Typography>
            ))
          )}
        </Box>
      </Stack>
      <Stack direction="row" alignItems="center" gap={0.5} sx={{ flexShrink: 0 }}>
        <Chip
          size="small"
          label={zeile.label || t('COMMON.RELATION.SONSTIGES')}
          sx={{ borderRadius: '4px', background: eingehend ? '#8a8a8a' : '#666', color: '#fff' }}
        />
        {eingehend ? (
          <Button
            size="small"
            variant="text"
            onClick={() => onGegenrichtung(zeile)}
            sx={{ textTransform: 'none' }}
            startIcon={<Icon icon="tabler:arrow-back-up" width={16} />}>
            {t(R('GEGENRICHTUNG_ANLEGEN'))}
          </Button>
        ) : (
          <>
            <Tooltip title={t(R('BEARBEITEN'))}>
              <IconButton size="small" onClick={() => onBearbeiten(zeile)}>
                <Icon icon="tabler:pencil" />
              </IconButton>
            </Tooltip>
            <Tooltip title={t(R('LOESCHEN'))}>
              <IconButton size="small" onClick={() => onLoeschen(zeile)}>
                <Icon icon="tabler:trash" style={{ color: '#f00' }} />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Stack>
    </Stack>
  );
}

/**
 * Anlegen/Bearbeiten einer Beziehung (Drawer rechts, wie bisher).
 * modus 'neu' (optional mit vorbelegtem Partner) oder 'bearbeiten' (Partner fest).
 */
function BeziehungsDialog({
  auftrag,
  onClose,
  onGespeichert,
  kundeId,
  eigenerTyp,
  eigenerName,
  beziehungen,
  partner,
  customers,
  t
}) {
  const offen = Boolean(auftrag);
  const modus = auftrag?.modus ?? 'neu';
  const zeile = auftrag?.zeile ?? null;

  const [auswahl, setAuswahl] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLaedt, setDetailLaedt] = useState(false);
  const [typ, setTyp] = useState('');
  const [wert, setWert] = useState('');
  const [eingabe, setEingabe] = useState('');
  // Nur echte Tipp-Eingaben lösen die Serversuche aus (nicht das Einsetzen
  // des gewählten Namens durch das Autocomplete).
  const [suchbegriff, setSuchbegriff] = useState('');
  const [firmen, setFirmen] = useState([]);
  const [firmenOk, setFirmenOk] = useState(false);
  const [treffer, setTreffer] = useState([]);
  const [sucheLaeuft, setSucheLaeuft] = useState(false);
  const [fehler, setFehler] = useState('');
  const [frage, setFrage] = useState(null);
  const [speichert, setSpeichert] = useState(false);
  const firmenAngefragt = useRef(false);

  // Beim Öffnen zurücksetzen bzw. vorbelegen.
  useEffect(() => {
    if (!offen) return;
    setFehler('');
    setFrage(null);
    setEingabe('');
    setSuchbegriff('');
    setDetail(null);
    if (modus === 'bearbeiten' && zeile) {
      setAuswahl({
        profilId: zeile.partnerProfilId,
        rolleId: zeile.rolleId,
        typ: zeile.partnerTyp,
        name: zeile.name,
        kundennummer: zeile.kundennummer,
        rechtsform: '',
        email: '',
        beziehungen: [],
        verknuepft: []
      });
      setTyp(zeile.relationshipType ?? '');
      setWert(zeile.relationshipType === SONSTIGES ? String(zeile.value ?? '') : '');
    } else {
      setAuswahl(auftrag?.partner ?? null);
      setTyp('');
      setWert('');
    }
  }, [offen, auftrag]);

  // Firmenliste einmalig laden: findet Firmen per Firmenname, auch ohne E-Mail.
  useEffect(() => {
    if (!offen || modus !== 'neu' || firmenAngefragt.current) return;
    firmenAngefragt.current = true;
    customersListApi(1, '', { type: FIRMA }, FIRMEN_LIMIT)
      .then((res) => {
        if (res?.success && Array.isArray(res?.data?.customers)) {
          setFirmen(res.data.customers);
          setFirmenOk(res.data.customers.length < FIRMEN_LIMIT);
        } else {
          firmenAngefragt.current = false;
        }
      })
      .catch(() => {
        firmenAngefragt.current = false;
      });
  }, [offen, modus]);

  // Namens-/Nummernsuche am Server (Personen ohne E-Mail, Kundennummer).
  useEffect(() => {
    if (!offen || modus !== 'neu') return undefined;
    const q = suchbegriff.trim();
    if (q.length < 2) return undefined;
    let abgebrochen = false;
    const timer = setTimeout(() => {
      setSucheLaeuft(true);
      customersListApi(1, serverToken(q), {}, SUCHE_LIMIT)
        .then((res) => {
          if (abgebrochen || !res?.success) return;
          const neu = Array.isArray(res?.data?.customers) ? res.data.customers : [];
          setTreffer((alt) => {
            const karte = new Map(alt.map((z) => [idVon(z?.userProfileId), z]));
            for (const z of neu) karte.set(idVon(z?.userProfileId), z);

            return [...karte.values()].slice(-300);
          });
        })
        .catch(() => {})
        .finally(() => {
          if (!abgebrochen) setSucheLaeuft(false);
        });
    }, SUCHE_VERZOEGERUNG_MS);

    return () => {
      abgebrochen = true;
      clearTimeout(timer);
    };
  }, [suchbegriff, offen, modus]);

  const optionen = useMemo(
    () =>
      kundenOptionen({
        alle: customers,
        firmen,
        treffer,
        firmenVollstaendig: firmenOk,
        eigeneProfilId: kundeId,
        beziehungen,
        t
      }),
    [customers, firmen, treffer, firmenOk, kundeId, beziehungen, t]
  );

  // Partnertyp/Rollen-Id/Gegenrichtung nachladen, wo die Auswahl sie nicht kennt.
  const auswahlId = auswahl?.profilId ?? '';
  useEffect(() => {
    setDetail(null);
    if (!offen || !auswahlId) return undefined;
    if (auswahl?.typ && (auswahl?.rolleId || partner?.[auswahlId]?.rolleId)) return undefined;
    let abgebrochen = false;
    setDetailLaedt(true);
    CustomerOverview(auswahlId)
      .then((r) => {
        if (!abgebrochen && r?.success && r?.data?.profile)
          setDetail(partnerAusOverview(r.data.profile));
      })
      .catch(() => {})
      .finally(() => {
        if (!abgebrochen) setDetailLaedt(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [auswahlId, offen]);

  const partnerTyp = auswahl?.typ ?? detail?.typ ?? partner?.[auswahlId]?.typ ?? null;
  const rolleId =
    auswahl?.rolleId ||
    partner?.[auswahlId]?.rolleId ||
    optionen.find((o) => o.profilId === auswahlId)?.rolleId ||
    detail?.rolleId ||
    '';
  const gruppen = useMemo(
    () =>
      gruppenMitAktuellem(
        beziehungsGruppen(eigenerTyp, partnerTyp),
        modus === 'bearbeiten' ? zeile?.relationshipType : null
      ),
    [eigenerTyp, partnerTyp, modus, zeile]
  );
  // Gewählte Art passt nicht mehr zur Konstellation (Partner gewechselt) → leeren.
  useEffect(() => {
    if (typ && !gruppen.some((g) => g.schluessel.includes(typ))) setTyp('');
  }, [gruppen]);

  const gegen = [
    ...(partner?.[auswahlId]?.beziehungen ?? []),
    ...(detail?.beziehungen ?? []),
    ...(auswahl?.beziehungen ?? [])
  ].filter(
    (b, i, alle) =>
      b.relatedCustomerId === kundeId &&
      alle.findIndex(
        (x) =>
          x.relationshipType === b.relationshipType && x.relatedCustomerId === b.relatedCustomerId
      ) === i
  );
  const bereits =
    modus === 'neu'
      ? ((auswahl?.verknuepft?.length
          ? auswahl.verknuepft
          : optionen.find((o) => o.profilId === auswahlId)?.verknuepft) ?? [])
      : [];
  const aktuellesLabel = typ ? typLabel(t, { relationshipType: typ, value: wert }) : '';

  const schliessen = () => {
    if (speichert) return;
    onClose();
  };

  const fertig = (meldung, art = 'success') => {
    toast[art](meldung);
    onClose();
    onGespeichert();
  };

  const anlegen = async () => {
    const res = await CustomerRelationshipApi(kundeId, {
      customer: rolleId,
      relationshipType: typ,
      ...(typ === SONSTIGES ? { value: wert.trim() } : {})
    });
    if (res?.success) fertig(t(R('GESPEICHERT')));
    else setFehler(t(R('FEHLER_SPEICHERN'), { grund: fehlerGrund(t, res) }));
  };

  const aendern = async () => {
    const ergebnis = await typAendern({
      anlegen: (neuerTyp, neuerWert) =>
        CustomerRelationshipApi(kundeId, {
          customer: rolleId,
          relationshipType: neuerTyp,
          ...(neuerWert !== undefined ? { value: neuerWert } : {})
        }),
      entfernen: (relationId) => RemoveRelationship(kundeId, relationId),
      alt: { _id: zeile.relationId, relationshipType: zeile.relationshipType, value: zeile.value },
      neu: { relationshipType: typ, value: wert }
    });
    const grund = ergebnis.antwort ? fehlerGrund(t, ergebnis.antwort) : '';
    if (ergebnis.status === 'OK') fertig(t(R('GEAENDERT')));
    else if (ergebnis.status === 'UNVERAENDERT') {
      toast.info(t(R('KEINE_AENDERUNG')));
      onClose();
    } else if (ergebnis.status === 'DOPPELT')
      fertig(t(R('FEHLER_AENDERN_ALT'), { grund }), 'warning');
    else if (ergebnis.status === 'VERLOREN')
      fertig(t(R('FEHLER_AENDERN_VERLOREN'), { grund, alt: zeile.label }), 'error');
    else {
      setFehler(t(R('FEHLER_SPEICHERN'), { grund }));
      if (ergebnis.status === 'WIEDERHERGESTELLT') onGespeichert();
    }
  };

  const speichern = async (bestaetigt = false) => {
    setFehler('');
    if (
      modus === 'bearbeiten' &&
      typ === zeile?.relationshipType &&
      (typ !== SONSTIGES || wert.trim() === String(zeile?.value ?? '').trim())
    ) {
      toast.info(t(R('KEINE_AENDERUNG')));
      onClose();

      return;
    }
    const pruefung = pruefeEingabe({
      eigeneProfilId: kundeId,
      eigenerTyp,
      partner: auswahl ? { profilId: auswahlId, typ: partnerTyp } : null,
      typ,
      wert,
      beziehungen,
      ausser: zeile?.relationId,
      aktuellerTyp: modus === 'bearbeiten' ? zeile?.relationshipType : null
    });
    if (!pruefung.ok) {
      setFehler(
        t(R(pruefung.fehler), {
          name: auswahl?.name ?? '',
          typ: aktuellesLabel
        })
      );

      return;
    }
    if (!rolleId) {
      setFehler(t(R('FEHLER_ROLLE'), { name: auswahl?.name ?? '' }));

      return;
    }
    if (!bestaetigt && modus === 'bearbeiten') {
      setFrage({
        titel: t(R('AENDERN_FRAGE_TITEL')),
        text: t(R('AENDERN_FRAGE'), {
          name: auswahl?.name ?? '',
          alt: zeile?.label ?? '',
          neu: aktuellesLabel
        }),
        knopf: t(R('AENDERN')),
        aktion: () => speichern(true)
      });

      return;
    }
    if (!bestaetigt && modus === 'neu' && pruefung.frage) {
      setFrage({
        titel: t(R('FRAGE_ANDERER_TYP_TITEL')),
        text: t(R('FRAGE_ANDERER_TYP'), {
          name: auswahl?.name ?? '',
          typen: pruefung.dublette.vorhandene.map((b) => typLabel(t, b)).join(', '),
          typ: aktuellesLabel
        }),
        knopf: t(R('TROTZDEM_ANLEGEN')),
        aktion: () => speichern(true)
      });

      return;
    }
    setSpeichert(true);
    try {
      if (modus === 'bearbeiten') await aendern();
      else await anlegen();
    } catch (f) {
      setFehler(t(R('FEHLER_SPEICHERN'), { grund: f?.message || String(f) }));
    } finally {
      setSpeichert(false);
    }
  };

  const typGesperrt = !auswahl || (detailLaedt && !partnerTyp);

  return (
    <>
      <Drawer
        anchor="right"
        open={offen}
        onClose={schliessen}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography component="p" variant="h6">
            {modus === 'bearbeiten' ? t(R('DIALOG_BEARBEITEN')) : t(R('DIALOG_NEU'))}
          </Typography>
          <IconButton onClick={schliessen} aria-label={t('COMMON.CANCEL')}>
            <Icon icon="tabler:circle-x" width={28} />
          </IconButton>
        </Stack>

        <Box mt={4}>
          <CsFormLabel className="required">{t(R('PARTNER'))}</CsFormLabel>
          {modus === 'bearbeiten' ? (
            <Stack direction="row" gap={1} alignItems="center" sx={{ py: 1 }}>
              <TypSymbol typ={partnerTyp} t={t} />
              <Typography>{auswahl?.name}</Typography>
              {auswahl?.kundennummer && (
                <Typography variant="caption" color="text.secondary">
                  {t(R('KDNR'), { nr: auswahl.kundennummer })}
                </Typography>
              )}
            </Stack>
          ) : (
            <FormControl size="small" fullWidth>
              <Autocomplete
                size="small"
                disablePortal
                id="beziehung-partner"
                options={
                  auswahl && !optionen.some((o) => o.profilId === auswahl.profilId)
                    ? [auswahl, ...optionen]
                    : optionen
                }
                value={auswahl}
                onChange={(_, neu) => {
                  setAuswahl(neu ?? null);
                  setFehler('');
                }}
                inputValue={eingabe}
                onInputChange={(_, neu, grund) => {
                  setEingabe(neu ?? '');
                  if (grund === 'input') setSuchbegriff(neu ?? '');
                }}
                filterOptions={(liste, { inputValue }) => filtereOptionen(liste, inputValue)}
                isOptionEqualToValue={(a, b) => a?.profilId === b?.profilId}
                getOptionLabel={(o) => o?.name ?? ''}
                noOptionsText={t(R('KEINE_TREFFER'))}
                loading={sucheLaeuft}
                renderOption={(props, o) => (
                  <Box
                    component="li"
                    key={o.profilId}
                    {...ohneKey(props)}
                    sx={{ gap: 1, alignItems: 'flex-start !important' }}>
                    <TypSymbol typ={o.typ} t={t} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="div" sx={{ lineHeight: 1.3 }}>
                        {o.name}
                      </Typography>
                      <Typography component="div" variant="caption" color="text.secondary">
                        {[
                          o.kundennummer ? t(R('KDNR'), { nr: o.kundennummer }) : '',
                          o.email,
                          o.verknuepft?.length
                            ? t(R('BEREITS_VERKNUEPFT'), { typen: o.verknuepft.join(', ') })
                            : ''
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </Typography>
                    </Box>
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={t(R('PARTNER_SUCHE'))}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {sucheLaeuft ? <CircularProgress size={16} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      )
                    }}
                  />
                )}
              />
            </FormControl>
          )}
          {bereits.length > 0 && (
            <FormHelperText>
              {t(R('BEREITS_VERKNUEPFT'), { typen: bereits.join(', ') })}
            </FormHelperText>
          )}
        </Box>

        <FormControl sx={{ mt: 3 }} fullWidth size="small">
          <CsFormLabel className="required">{t(R('ART'))}</CsFormLabel>
          <Select
            size="small"
            native
            name="relationshipType"
            value={typ}
            disabled={typGesperrt}
            onChange={(e) => {
              setTyp(e.target.value);
              setFehler('');
            }}>
            <option value="" disabled>
              {typGesperrt && auswahl
                ? t(R('PARTNER_LAEDT'))
                : typGesperrt
                  ? t(R('ERST_PARTNER'))
                  : t('COMMON.SELECT')}
            </option>
            {gruppen.map((gruppe) => (
              <optgroup key={gruppe.titelKey} label={t(gruppe.titelKey)}>
                {gruppe.schluessel.map((s) => (
                  <option key={s} value={s}>
                    {t(`COMMON.RELATION.${s}`)}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </FormControl>

        {typ === SONSTIGES && (
          <FormControl fullWidth sx={{ mt: 2 }}>
            <CsFormLabel className="required">{t(R('FREITEXT'))}</CsFormLabel>
            <TextField
              size="small"
              value={wert}
              placeholder={t(R('FREITEXT_BEISPIEL'))}
              onChange={(e) => {
                setWert(e.target.value);
                setFehler('');
              }}
            />
          </FormControl>
        )}

        {auswahl && eigenerTyp === PERSON && partnerTyp === FIRMA && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {t(R('HINWEIS_ORGAN'), { name: auswahl.name })}
          </Alert>
        )}
        {auswahl && gegen.length > 0 && (
          <Alert severity="success" icon={<Icon icon="tabler:arrows-exchange" />} sx={{ mt: 2 }}>
            {gegen
              .map((g) =>
                t(R('GEGENRICHTUNG_ZEILE'), {
                  name: auswahl.name,
                  akte: eigenerName,
                  typ: typLabel(t, g)
                })
              )
              .join(' · ')}
          </Alert>
        )}
        {auswahl && typ && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {t(R('VORSCHAU'), { partner: auswahl.name, akte: eigenerName, typ: aktuellesLabel })}
          </Typography>
        )}
        {fehler && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {fehler}
          </Alert>
        )}

        <Stack direction="row" gap={1} sx={{ mt: 3 }}>
          <Button
            variant="contained"
            onClick={() => speichern(false)}
            disabled={speichert || !auswahl || !typ}
            startIcon={speichert ? <CircularProgress size={14} color="inherit" /> : null}>
            {t('COMMON.SAVE')}
          </Button>
          <Button onClick={schliessen} disabled={speichert}>
            {t('COMMON.CANCEL')}
          </Button>
        </Stack>
      </Drawer>
      <Rueckfrage frage={frage} onClose={() => setFrage(null)} t={t} />
    </>
  );
}

export default function KundenBeziehungen({ kundeId, overview, onGeaendert }) {
  const { t } = useTranslation();
  const { customers } = useAuth();
  const geladen = Boolean(kundeId) && idVon(overview?._id) === String(kundeId);
  const eigeneData = geladen ? (overview?.data ?? {}) : {};
  const eigenerTyp = aktenTyp(eigeneData) ?? PERSON;
  const eigenerName = profilName(eigeneData) || t(R('DIESE_AKTE'));
  const beziehungen = useMemo(
    () => (Array.isArray(eigeneData.relationships) ? eigeneData.relationships : []),
    [eigeneData.relationships]
  );

  const [partner, setPartner] = useState({});
  const [partnerLaedt, setPartnerLaedt] = useState(true);
  const [auftrag, setAuftrag] = useState(null);
  const [frage, setFrage] = useState(null);

  const signatur = beziehungen
    .map((b) => `${idVon(b?._id)}:${idVon(b?.relatedCustomerId)}:${b?.relationshipType}`)
    .join('|');

  // Partnerdaten beider Richtungen: Suite-Route (Kundennummer, Verweise aus
  // anderen Akten) + relatedCustomers des Backends (Firmenname, Rollen-Id,
  // Gegenrichtung). Nur wer danach noch KEINEN Namen hat, wird einzeln über
  // die Overview nachgeladen (zwischengespeichert, s. partnerUeberOverview).
  useEffect(() => {
    if (!geladen) return undefined;
    let abgebrochen = false;
    (async () => {
      setPartnerLaedt(true);
      const [related, route] = await Promise.all([
        getRelatedCustomer(kundeId).catch(() => null),
        suiteFetch(`/api/kunden/beziehungen-partner?kundeId=${encodeURIComponent(kundeId)}`)
      ]);
      const ausRoute =
        route?.ok && Array.isArray(route?.daten?.partner)
          ? route.daten.partner.map(partnerAusRoute)
          : [];
      const ausRelated =
        related?.success && Array.isArray(related?.data) ? related.data.map(partnerAusRelated) : [];
      let tabelle = partnerTabelle(ausRoute, ausRelated);
      const offen = partnerOhneNamen(beziehungen, tabelle, kundeId, MAX_OVERVIEW_NACHLADEN);
      if (offen.length) {
        const details = await Promise.all(offen.map(partnerUeberOverview));
        tabelle = partnerTabelle(Object.values(tabelle), details.filter(Boolean));
      }
      if (!abgebrochen) {
        setPartner(tabelle);
        setPartnerLaedt(false);
      }
    })();

    return () => {
      abgebrochen = true;
    };
  }, [kundeId, geladen, signatur]);

  const ansicht = useMemo(
    () =>
      beziehungsAnsicht({
        t,
        eigeneProfilId: kundeId,
        eigeneData,
        beziehungen,
        partner,
        kundenListe: customers
      }),
    [t, kundeId, eigeneData, beziehungen, partner, customers]
  );

  const geaendert = () => {
    if (typeof onGeaendert === 'function') onGeaendert();
  };

  const loeschen = (zeile) =>
    setFrage({
      titel: t(R('LOESCHEN_FRAGE_TITEL')),
      text: t(R('LOESCHEN_FRAGE'), { typ: zeile.label, name: zeile.name }),
      knopf: t(R('LOESCHEN')),
      gefaehrlich: true,
      aktion: async () => {
        const res = await RemoveRelationship(kundeId, zeile.relationId);
        if (res?.success) {
          toast.success(t(R('GELOESCHT')));
          geaendert();
        } else {
          toast.error(t(R('FEHLER_LOESCHEN'), { grund: fehlerGrund(t, res) }));
        }
      }
    });

  const gegenrichtung = (zeile) =>
    setAuftrag({
      modus: 'neu',
      partner: {
        profilId: zeile.partnerProfilId,
        rolleId: zeile.rolleId,
        typ: zeile.partnerTyp,
        name: zeile.name,
        kundennummer: zeile.kundennummer,
        rechtsform: '',
        email: '',
        beziehungen: partner?.[zeile.partnerProfilId]?.beziehungen ?? [],
        verknuepft: []
      }
    });

  const { ausgehend, eingehend } = ansicht;

  return (
    <Box>
      <Stack direction="row" alignItems="center" mt={8} justifyContent="space-between">
        <Typography variant="h5">{t('CUSTOMERS.OVERVIEW.RELATIONSHIP')}</Typography>
        <Button
          variant="contained"
          onClick={() => setAuftrag({ modus: 'neu' })}
          disabled={!geladen}>
          <Icon icon="ic:round-plus" width={25} /> {t('CUSTOMERS.OVERVIEW.NEW_RELATIONSHIP')}
        </Button>
      </Stack>

      {ausgehend.length === 0 ? (
        <Box
          mt={3}
          sx={{
            border: '1px solid #ccc',
            padding: '2.5rem 1rem',
            display: 'flex',
            borderRadius: '4px',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
          {geladen ? (
            <Typography>{t('CUSTOMERS.OVERVIEW.NO_RELATIONSHIP')}</Typography>
          ) : (
            <Skeleton width={260} />
          )}
        </Box>
      ) : (
        <Box mt={3} sx={{ border: '1px solid #ccc', borderRadius: '4px', minHeight: '100px' }}>
          {ausgehend.map((zeile, i) => (
            <BeziehungsZeile
              key={zeile.relationId || `${zeile.partnerProfilId}_${i}`}
              zeile={zeile}
              letzte={i === ausgehend.length - 1}
              laedt={partnerLaedt}
              eigenerName={eigenerName}
              t={t}
              onBearbeiten={(z) => setAuftrag({ modus: 'bearbeiten', zeile: z })}
              onLoeschen={loeschen}
            />
          ))}
        </Box>
      )}

      {eingehend.length > 0 && (
        <Box mt={4}>
          <Typography variant="h6">{t(R('EINGEHEND_TITEL'))}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {t(R('EINGEHEND_HINWEIS'))}
          </Typography>
          <Box sx={{ border: '1px dashed #bbb', borderRadius: '4px' }}>
            {eingehend.map((zeile, i) => (
              <BeziehungsZeile
                key={`${zeile.partnerProfilId}_${zeile.relationId || i}`}
                zeile={zeile}
                letzte={i === eingehend.length - 1}
                laedt={partnerLaedt}
                eingehend
                eigenerName={eigenerName}
                t={t}
                onGegenrichtung={gegenrichtung}
              />
            ))}
          </Box>
        </Box>
      )}

      <BeziehungsDialog
        auftrag={auftrag}
        onClose={() => setAuftrag(null)}
        onGespeichert={geaendert}
        kundeId={kundeId}
        eigenerTyp={eigenerTyp}
        eigenerName={eigenerName}
        beziehungen={beziehungen}
        partner={partner}
        customers={customers}
        t={t}
      />
      <Rueckfrage frage={frage} onClose={() => setFrage(null)} t={t} />
    </Box>
  );
}

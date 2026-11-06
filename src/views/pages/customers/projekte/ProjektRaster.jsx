// ─────────────────────────────────────────────────────────────────────────────
// Projekt-Kachelraster der Kundenansicht — lädt Fälle, EasyImmo-Objekte und
// gespeicherte Verknüpfungen und baut daraus die Kacheln.
//
// DATENFLUSS (alle Endpunkte belegt, siehe projektGruppierung.js Kopf):
//   Projekte        … kommen als Prop von der Seite (ListProjects)
//   Fälle (Liste)   … loanApplications(kundeId)
//                     → /customers/:id/loan-applications
//   Fälle (Objekt)  … showLoanApplicationApi(fallId)
//                     → /loan-applications/:id/show
//                     NUR für REAL_ESTATE-Fälle und nur, weil die Listenantwort
//                     keine Objektadresse enthält — ohne sie gibt es keine
//                     Projekt↔Case-Verbindung. Gedeckelt (MAX_DETAILS) und
//                     parallelisiert (PARALLEL), Fehler einzelner Fälle sind
//                     nicht fatal.
//   EasyImmo        … immoObjekteLaden() → /api/easyimmo/hypo/immo-objekte
//   Verknüpfungen   … verknuepfungenLaden() → /api/kundenprojekte/verknuepfung
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Card, Chip, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { toast } from 'react-toastify';

import { loanApplications } from '@/services/api/private/Customer';
import { showLoanApplicationApi } from '@/services/api/private';

import ProjektKachel from './ProjektKachel';
import { exposeErzeugen } from './exposeDaten';
import {
  immoObjekteLaden,
  verknuepfungLoesen,
  verknuepfungSetzen,
  verknuepfungenLaden
} from './dienste';
import { fallEintrag, projektKachelnBauen } from './projektGruppierung';

/** Deckel für die Detailabrufe — verhindert Anfragefluten bei Sammelakten.
 *  60 statt 25: ohne Detail hat ein Fall keine Objektadresse und kann keiner
 *  Kachel zugeordnet werden (Auftrag 05.08.: automatisch zuordnen). */
const MAX_DETAILS = 60;
const PARALLEL = 4;

/** Kleine Parallelisierung ohne Zusatzpaket (Muster: zinsAnalyse.js parallel()). */
async function parallel(liste, grenze, fn) {
  const ergebnis = new Array(liste.length);
  let naechster = 0;
  const arbeiter = Array.from({ length: Math.min(grenze, liste.length) }, async () => {
    for (;;) {
      const i = naechster++;
      if (i >= liste.length) return;
      ergebnis[i] = await fn(liste[i], i);
    }
  });
  await Promise.all(arbeiter);

  return ergebnis;
}

function KachelSkeleton() {
  return (
    <Card variant="outlined" sx={{ border: '1px solid #ccc', borderRadius: '4px', p: 2 }}>
      <Skeleton variant="text" width="70%" height={26} />
      <Skeleton variant="text" width="45%" height={18} />
      <Stack direction="row" gap={1} mt={1.5}>
        <Skeleton variant="rounded" width={110} height={24} />
        <Skeleton variant="rounded" width={70} height={24} />
      </Stack>
      <Stack direction="row" gap={3} mt={2}>
        <Skeleton variant="text" width={70} height={34} />
        <Skeleton variant="text" width={70} height={34} />
      </Stack>
      <Skeleton variant="rounded" width="100%" height={48} sx={{ mt: 1.5 }} />
    </Card>
  );
}

/**
 * Kundenobjekt der Objekt-Zentrale (art 'projekt') auf die Kachel-Form bringen.
 *
 * Martin 21.08.2026: „bitte projekte aus easyfin fällen und geplante projekte
 * komplett in geplante projekte zusammenfassen, screenshot zwei design ist
 * besser" — die Plaketten-Objekte erscheinen daher NICHT mehr als eigenes
 * Raster, sondern als ganz normale Kacheln unter „Geplante Projekte".
 * Plakette, Besitzstatus und Eigentümer gehen dabei nicht verloren: sie laufen
 * als `plakette`, `marktwert` und `zusatzChips` in dieselbe Kachel.
 */
function plaketteAlsKachel(o) {
  const anschrift = o?.anschrift ?? {};
  const titel =
    [
      [anschrift.strasse, anschrift.hausnr].filter(Boolean).join(' '),
      [anschrift.plz, anschrift.ort].filter(Boolean).join(' ')
    ]
      .filter(Boolean)
      .join(', ') ||
    o?.plakette ||
    'Objekt';
  const s = o?.stammdaten ?? {};
  const status = o?.besitzBestaetigt?.status ?? 'offen';
  const zusatzChips = [];
  if (o?.eigentuemer?.name) {
    zusatzChips.push({ label: `Eigentümer: ${o.eigentuemer.name}`, icon: 'tabler:user-star' });
  }
  if (status !== 'offen') {
    zusatzChips.push({
      label: status === 'grundbuch' ? 'Besitz (Grundbuch)' : 'Besitz (Vermittler)',
      icon: 'tabler:user-check',
      farbe: 'success'
    });
  }
  if (o?.eigentuemerLage === 'abgegeben') {
    zusatzChips.push({
      label: 'Im Bestand des Eigentümers',
      icon: 'tabler:arrow-up-right',
      farbe: 'warning'
    });
  }

  return {
    id: `plakette-${o.id}`,
    titel,
    adressZeile: titel,
    projektartLabel: s.objektart ? String(s.objektart) : 'Objekt-Zentrale',
    plakette: o?.plakette || '',
    marktwert: s.marktwert || 0,
    wohnflaeche: s.flaeche || 0,
    kaufpreis: s.kaufpreis || 0,
    anzahlFaelle: (o?.quellen ?? []).length,
    mehrfachWarnung: false,
    zusatzChips,
    schluessel: { stark: o?.adressSlug ?? '', schwach: o?.adressSlugSchwach ?? '' },
    immoKandidaten: [],
    loeschbar: false,
    faelle: (o?.quellen ?? []).map((q) => ({
      caseId: q.caseId || '',
      artLabel: 'EasyBaufi',
      stageText: q.stage || '',
      datum: '',
      href: q.fallId ? `/easybaufi/${q.fallId}` : ''
    }))
  };
}

export default function ProjektRaster({
  kundeId,
  projekte = [],
  projekteLaden = false,
  betreuerName = '',
  /** Kundenobjekte der Objekt-Zentrale mit art 'projekt' (Zusammenführung). */
  plaketten = [],
  aufLoeschen
}) {
  const [faelle, setFaelle] = useState([]);
  const [immoObjekte, setImmoObjekte] = useState([]);
  const [verknuepfungen, setVerknuepfungen] = useState({});
  const [laden, setLaden] = useState(true);
  const [arbeitetAn, setArbeitetAn] = useState('');

  const alles = useCallback(async () => {
    if (!kundeId) return;
    setLaden(true);
    try {
      const [listeRes, immoListe, verk] = await Promise.all([
        loanApplications(kundeId).catch(() => null),
        immoObjekteLaden(),
        verknuepfungenLaden(kundeId).catch(() => ({ verknuepfungen: {} }))
      ]);

      setImmoObjekte(Array.isArray(immoListe) ? immoListe : []);
      setVerknuepfungen(verk?.verknuepfungen ?? {});

      const roh = Array.isArray(listeRes?.data?.applications) ? listeRes.data.applications : [];

      // Objektadresse steckt nur in der Vollakte → nur Baufi-Fälle nachladen.
      const nachzuladen = roh
        .filter((r) => String(r?.['@type'] ?? '').toUpperCase() === 'REAL_ESTATE')
        .slice(0, MAX_DETAILS);

      const details = new Map();
      await parallel(nachzuladen, PARALLEL, async (r) => {
        const id = String(r?._id ?? r?.id ?? '');
        if (!id) return;
        try {
          const res = await showLoanApplicationApi(id);
          const akte = res?.data?.loanApplication ?? res?.data?.application ?? res?.data ?? null;
          if (akte && typeof akte === 'object') details.set(id, akte);
        } catch {
          /* Einzelner Fall ohne Detail bleibt unzugeordnet — kein Abbruch. */
        }
      });

      setFaelle(roh.map((r) => fallEintrag(r, details.get(String(r?._id ?? r?.id ?? '')) ?? null)));
    } catch (e) {
      toast.error('Vorgänge des Kunden konnten nicht geladen werden');
    } finally {
      setLaden(false);
    }
  }, [kundeId]);

  useEffect(() => {
    alles();
  }, [alles]);

  const {
    kacheln,
    geplant: geplantRoh,
    bestand,
    ohneZuordnung
  } = useMemo(
    () => projektKachelnBauen({ projekte, faelle, immoObjekte, verknuepfungen }),
    [projekte, faelle, immoObjekte, verknuepfungen]
  );

  /**
   * Plaketten-Objekte in „Geplante Projekte" einreihen — aber nur die, deren
   * Adresse dort nicht ohnehin schon steht. Sonst stünde dieselbe Immobilie
   * zweimal im Raster (Fröhlichstraße-Befund aus Martins Screenshot).
   */
  const geplant = useMemo(() => {
    const bekannt = new Set(
      [...geplantRoh, ...bestand]
        .flatMap((k) => [k?.schluessel?.stark, k?.schluessel?.schwach])
        .filter(Boolean)
    );
    const zusatz = (plaketten ?? [])
      .map(plaketteAlsKachel)
      .filter((k) => !(k.schluessel.stark && bekannt.has(k.schluessel.stark)))
      .filter((k) => !(k.schluessel.schwach && bekannt.has(k.schluessel.schwach)));

    return [...geplantRoh, ...zusatz];
  }, [geplantRoh, bestand, plaketten]);

  /** Verknüpfung speichern — läuft NUR aus diesem Klick heraus. */
  const verknuepfen = async ({ kachel, immoObjektId, quelle }) => {
    setArbeitetAn(kachel.id);
    try {
      await verknuepfungSetzen({
        kundeId,
        projektId: kachel.id,
        immoObjektId,
        quelle,
        adressSchluessel: kachel.schluessel?.stark ?? ''
      });
      setVerknuepfungen((v) => ({ ...v, [kachel.id]: String(immoObjektId) }));
      toast.success('EasyImmo-Objekt verknüpft');
    } catch (e) {
      toast.error(e?.message || 'Verknüpfung fehlgeschlagen');
    } finally {
      setArbeitetAn('');
    }
  };

  const loesen = async ({ kachel }) => {
    setArbeitetAn(kachel.id);
    try {
      await verknuepfungLoesen({ kundeId, projektId: kachel.id });
      setVerknuepfungen((v) => {
        const neu = { ...v };
        delete neu[kachel.id];

        return neu;
      });
      toast.success('Verknüpfung gelöst');
    } catch (e) {
      toast.error(e?.message || 'Verknüpfung konnte nicht gelöst werden');
    } finally {
      setArbeitetAn('');
    }
  };

  const expose = async (kachel) => {
    setArbeitetAn(kachel.id);
    try {
      const { quelle } = await exposeErzeugen(kachel, betreuerName);
      toast.success(
        quelle === 'easyimmo'
          ? 'Exposé aus dem verknüpften EasyImmo-Objekt erzeugt'
          : 'Exposé aus den Projekt- und Falldaten erzeugt (ohne EasyImmo-Objekt)'
      );
    } catch (e) {
      toast.error('Exposé konnte nicht erzeugt werden');
    } finally {
      setArbeitetAn('');
    }
  };

  const wartet = projekteLaden || laden;

  if (wartet && projekte.length === 0) {
    return (
      <Grid container spacing={4} sx={{ mt: 2 }}>
        {[0, 1, 2, 3].map((i) => (
          <Grid item xs={12} md={6} key={i}>
            <KachelSkeleton />
          </Grid>
        ))}
      </Grid>
    );
  }

  const kachelRaster = (liste) => (
    <Grid container spacing={4} sx={{ mt: 0 }}>
      {liste.map((k) => (
        <Grid item xs={12} md={6} key={k.id}>
          <ProjektKachel
            kachel={k}
            immoObjekte={immoObjekte}
            arbeitet={arbeitetAn === k.id}
            aufVerknuepfen={verknuepfen}
            aufLoesen={loesen}
            aufExpose={expose}
            aufLoeschen={k.loeschbar ? aufLoeschen : null}
          />
        </Grid>
      ))}
    </Grid>
  );

  return (
    <>
      {kacheln.length === 0 ? (
        <Box
          mt={4}
          sx={{
            border: '1px solid #ccc',
            borderRadius: '4px',
            padding: '3rem 1rem',
            textAlign: 'center'
          }}
        >
          <Icon icon="tabler:home-plus" width={38} color="#7d99b3" />
          <Typography as="p" variant="h6" mt={1}>
            Noch keine Projekte angelegt
          </Typography>
          <Typography as="p" sx={{ fontSize: '13.5px', color: 'text.secondary', mt: 0.5 }}>
            {'Legen Sie über „Neues Projekt" das Vorhaben des Kunden an. Vorgänge am selben ' +
              'Objekt erscheinen anschließend automatisch in der Projektkachel.'}
          </Typography>
        </Box>
      ) : (
        <>
          {/* ── Geplante Projekte (Vorhaben ohne abgeschlossenen Vorgang) ── */}
          <Stack direction="row" alignItems="center" gap={1.5} mt={4}>
            <Typography as="h6" variant="h6" sx={{ fontSize: '16px' }}>
              Geplante Projekte
            </Typography>
            <Chip size="small" label={geplant.length} sx={{ borderRadius: '4px', height: 22 }} />
          </Stack>
          {geplant.length === 0 ? (
            <Typography as="p" sx={{ fontSize: '12.5px', color: 'text.secondary', mt: 1 }}>
              Kein geplantes Projekt — alle Objekte des Kunden liegen im Bestand.
            </Typography>
          ) : (
            kachelRaster(geplant)
          )}

          {/* ── Bestandsobjekte: mind. ein Vorgang am Objekt ist abgeschlossen ── */}
          {bestand.length > 0 ? (
            <>
              <Stack direction="row" alignItems="center" gap={1.5} mt={6}>
                <Typography as="h6" variant="h6" sx={{ fontSize: '16px' }}>
                  Bestandsobjekte
                </Typography>
                <Chip
                  size="small"
                  label={bestand.length}
                  sx={{ borderRadius: '4px', height: 22 }}
                />
              </Stack>
              <Typography as="p" sx={{ fontSize: '12.5px', color: 'text.secondary', mt: 0.5 }}>
                Objekte im Bestand des Kunden — mindestens ein Vorgang am Objekt ist abgeschlossen.
                Abgeschlossene Vorgänge stehen in der Fall-Liste oben.
              </Typography>
              {kachelRaster(bestand)}
            </>
          ) : null}
        </>
      )}

      {/* Fälle ohne passende Projektadresse dürfen nicht still verschwinden. */}
      {ohneZuordnung.length > 0 ? (
        <Box mt={6}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={1.5}>
            <Typography as="h6" variant="h6" sx={{ fontSize: '16px' }}>
              Vorgänge ohne Projektzuordnung
            </Typography>
            <Chip
              size="small"
              label={ohneZuordnung.length}
              sx={{ borderRadius: '4px', height: 22 }}
            />
          </Stack>
          <Typography as="p" sx={{ fontSize: '12.5px', color: 'text.secondary', mb: 1 }}>
            Diese Vorgänge tragen gar keine Objektadresse (EasyKredit-Fälle haben planmäßig keine).
            Sobald im Fall eine Objektadresse erfasst ist, erscheint der Vorgang automatisch als
            Projekt- oder Bestandsobjekt-Kachel.
          </Typography>
          <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }}>
            {ohneZuordnung.map((f, i) => {
              const zeile = (
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{
                    padding: '8px 12px',
                    borderBottom: i === ohneZuordnung.length - 1 ? 'unset' : '1px solid #eee',
                    '&:hover': { backgroundColor: 'var(--ef-ton-blau)' }
                  }}
                >
                  <Typography
                    as="p"
                    color={f.href ? 'primary' : 'text.primary'}
                    sx={{ fontSize: '14px', fontWeight: 600, minWidth: 96 }}
                  >
                    {f.caseId || '—'}
                  </Typography>
                  <Chip
                    size="small"
                    label={f.artLabel}
                    sx={{ borderRadius: '4px', height: 22, fontSize: '11px' }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography as="p" sx={{ fontSize: '13px', color: 'text.secondary' }}>
                      {f.stageText || 'Status nicht gesetzt'}
                    </Typography>
                  </Box>
                  {f.href ? <Icon icon="tabler:chevron-right" width={16} /> : null}
                </Stack>
              );

              return f.href ? (
                <Link
                  key={f.id || i}
                  href={f.href}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {zeile}
                </Link>
              ) : (
                <Box key={f.id || i}>{zeile}</Box>
              );
            })}
          </Box>
        </Box>
      ) : null}
    </>
  );
}

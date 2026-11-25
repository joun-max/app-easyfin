import { Icon } from '@iconify/react';
import { Avatar, Box, Stack, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import Translations from '@/layouts/components/Translations';
import { CustomerOverview } from '@/services/api/private/Customer';
import { setSingleCustomer } from '@/redux/slices/customerSlice';
import {
  SOCIAL_LEER,
  kundeSocialLaden,
  socialAbonnieren
} from '@/views/components/customers/socialDaten';

function CustomerMenu({ id }) {
  // Kundenkopf im blauen Panel (Martin 18.08.2026): Name, Kundennummer und
  // Profilbild immer sichtbar, damit klar ist, in welchem Kunden man steht.
  // Nicht jede Unterseite lädt das Profil — fehlt es (oder gehört es zu einem
  // anderen Kunden), holt das Menü es selbst und legt es in den Redux-Store.
  const dispatch = useDispatch();
  const kunde = useSelector((state) => state.customer?.customer);
  const passtZurSeite = kunde && (kunde._id === id || kunde.id === id);

  useEffect(() => {
    let aktiv = true;
    if (!id || passtZurSeite) return undefined;
    CustomerOverview(id).then((res) => {
      if (aktiv && res?.success && res.data?.profile) {
        dispatch(setSingleCustomer(res.data.profile));
      }
    });
    return () => {
      aktiv = false;
    };
  }, [id, passtZurSeite, dispatch]);

  // Social-Media-Stand (Stufe 1, 20.08.2026): Zähler am Menüpunkt + Profilbild
  // im Kundenkopf. Die EasyFin-API kennt die Felder nicht — sie kommen aus der
  // Direkt-Route (socialDaten.js, gecacht; das Event hält den Zähler aktuell,
  // wenn der Social-Reiter speichert).
  const [social, setSocial] = useState(SOCIAL_LEER);
  useEffect(() => {
    let aktiv = true;
    setSocial(SOCIAL_LEER);
    if (!id) return undefined;
    kundeSocialLaden(id).then((d) => {
      if (aktiv) setSocial(d);
    });
    const ab = socialAbonnieren(id, (d) => setSocial(d));

    return () => {
      aktiv = false;
      ab();
    };
  }, [id]);

  const stamm = passtZurSeite ? (kunde.data ?? kunde) : null;
  const name = stamm
    ? [stamm.firstName, stamm.lastName].filter(Boolean).join(' ') || stamm.companyName || ''
    : '';
  // Kundennummer: user_profile führt die 60xxx-Nummer im Top-Level-Feld
  // `profileId` (DB-verifiziert 18.08.2026); customerId als Listen-Fallback.
  const kundenNr = passtZurSeite
    ? (kunde.profileId ?? kunde.customerId ?? stamm?.customerId ?? '')
    : '';
  const bild =
    social.profilePicture ||
    (passtZurSeite && (stamm?.profilePicture || stamm?.photo || kunde?.profilePicture)) ||
    null;
  const initialen = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((t) => t[0]?.toUpperCase())
    .join('');
  // „Akte (neues Design)" wieder entfernt (Martin 12.08.2026, verbatim:
  // „akte neu design kann wieder weg. ich wollte, dass du das bestehende
  // design so wie es ist optimierst") — optimiert wird die BESTEHENDE
  // Ansicht, kein Parallel-Design.
  //
  // KATEGORIEN statt einer 17-Punkte-Liste (Martin 13.08.2026, verbatim:
  // „vielleicht kann man das etwas kategorisieren. beim ersten mal
  // draufblicken ist man etwas erschlagen") — die Reihenfolge innerhalb der
  // Gruppen entspricht der bisherigen Liste, kein Link hat sich geändert.
  const gruppen = [
    {
      titel: 'Kunde',
      eintraege: [
        {
          icon: 'flowbite:home-outline',
          name: <Translations text="MENU.OVERVIEW" />,
          link: `/customers/${id}/overview`
        },
        // {
        //   // Paket 3 (07.08.2026): DIN-77230-Spiegel aus easyhypo — Position wie
        //   // dort direkt nach der Übersicht.
        //   icon: 'mdi:home-analytics',
        //   name: <Translations text="MENU.FINANZANALYSE" />,
        //   link: `/customers/${id}/finanzanalyse`
        // },
        {
          icon: 'mdi:contact-outline',
          name: <Translations text="MENU.CONTACT_DATA" />,
          link: `/customers/${id}/kontaktdaten`
        },
        {
          // Social Media (Stufe 1, 20.08.2026): Deeplink-Suche + Vernetzt-
          // Status + Profilbild. Roher String wie „Bestandsobjekte" — der
          // Begriff ist in allen 19 Sprachen identisch.
          icon: 'tabler:social',
          name: 'Social Media',
          link: `/customers/${id}/social-media`,
        },
        {
          icon: 'la:address-card-solid',
          name: <Translations text="MENU.ADDRESSES" />,
          link: `/customers/${id}/adressen`
        },
        {
          icon: 'gg:details-more',
          name: <Translations text="MENU.DETAILS" />,
          link: `/customers/${id}/details`
        }
      ]
    },
    {
      titel: 'Immobilien & Projekte',
      eintraege: [
        {
          icon: 'carbon:copy-file',
          name: <Translations text="MENU.PROJECTS" />,
          link: `/customers/${id}/projects`
        },
        {
          // Martins Auftrag 07.08.2026: Objekte aus dem EasyBaufi-Antragsteller-
          // Bestand inkl. Grundschulden + Vermögensübersicht (eigener Reiter).
          icon: 'mdi:home-city-outline',
          name: 'Bestandsobjekte',
          link: `/customers/${id}/bestandsobjekte`
        }
      ]
    },
    {
      titel: 'Finanzen & Verträge',
      eintraege: [
        {
          icon: 'maki:bank',
          name: <Translations text="MENU.BANK_ACCOUNTS" />,
          link: `/customers/${id}/bankkonten`
        },
        {
          icon: 'carbon:copy-file',
          name: <Translations text="MENU.CONTRACTS" />,
          link: `/customers/${id}/vertrage`
        },
        {
          icon: 'bxs:offer',
          name: <Translations text="MENU.OFFERS" />,
          link: `/customers/${id}/angebote`
        },
        {
          icon: 'raphael:chat',
          name: <Translations text="MENU.REQUESTS" />,
          link: `/customers/${id}/anfragen`
        },
        {
          icon: 'gravity-ui:face-robot',
          name: <Translations text="MENU.ROBOSAVE_PRIVATE_LOAN" />,
          link: `/customers/${id}/robosave-privatkredit`
        },
        {
          icon: 'lucide:edit',
          name: <Translations text="MENU.CONTRACT_DATA_CHANGES" />,
          link: `/customers/${id}/vertragsdatenanderungen`
        }
      ]
    },
    {
      titel: 'Kommunikation & Verwaltung',
      eintraege: [
        {
          icon: 'tabler:puzzle',
          name: <Translations text="MENU.INTEGRATIONS" />,
          link: `/customers/${id}/integrationen`
        },
        {
          icon: 'mdi:file-cancel-outline',
          name: <Translations text="MENU.NOTIFICATIONS" />,
          link: `/customers/${id}/benachrichtigungen`
        },
        {
          icon: 'mdi:sign',
          name: <Translations text="MENU.E_SIGNATURES" />,
          link: `/customers/${id}/e-signaturen`
        },
        {
          icon: 'uil:compress-alt',
          name: <Translations text="MENU.CUSTOMER_MERGE" />,
          link: `/customers/${id}/kundenzusammenfuhrung`
        }
      ]
    }
  ];

  return (
    <Stack
      direction="column"
      pt={2}
      pb={3}
      sx={{ backgroundColor: 'primary.dark', borderRadius: '4px' }}>
      <Link href={`/customers/${id}/overview`}>
        <Stack
          direction="row"
          gap={2.5}
          alignItems="center"
          sx={(theme) => ({
            padding: '4px 1rem 12px',
            borderBottom: '1px solid rgba(255,255,255,.18)',
            '&:hover': { backgroundColor: theme.palette.primary.light },
            cursor: 'pointer'
          })}>
          <Avatar
            src={bild || undefined}
            variant="rounded"
            sx={{
              width: 44,
              height: 44,
              borderRadius: '4px', // EasyFin ist kantig (Martin 18.08.)
              bgcolor: 'rgba(255,255,255,.22)',
              color: '#fff',
              fontSize: 16,
              fontWeight: 700
            }}>
            {initialen || <Icon icon="mdi:account" width={24} />}
          </Avatar>
          <Box minWidth={0}>
            <Typography
              as="p"
              color="#fff"
              sx={{ fontSize: 15.5, fontWeight: 700, lineHeight: 1.25 }}
              noWrap>
              {name || '…'}
            </Typography>
            <Typography as="p" sx={{ color: 'rgba(255,255,255,.7)', fontSize: 12.5 }} noWrap>
              {kundenNr ? `Kd.-Nr. ${kundenNr}` : ''}
            </Typography>
          </Box>
        </Stack>
      </Link>
      {gruppen.map((gruppe, gi) => (
        <Box key={`gruppe_${gruppe.titel}`}>
          <Typography
            as="p"
            sx={{
              color: 'rgba(255,255,255,.55)',
              fontSize: 11.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              padding: '14px 1rem 4px',
              ...(gi > 0 ? { borderTop: '1px solid rgba(255,255,255,.12)', marginTop: '10px' } : {})
            }}>
            {gruppe.titel}
          </Typography>
          {gruppe.eintraege.map((item) => (
            <Link href={item.link} key={`menu_${item.link}`} style={{display:"block"}}>
              <Stack
                direction="row"
                gap={2}
                alignItems="center"
                sx={(theme) => ({
                  '&:hover': { backgroundColor: theme.palette.primary.light },
                  padding: '8px 1rem'
                })}>
                <Box sx={{ display: 'flex' }}>
                  <Icon icon={item.icon} color="#fff" width={22} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography as="p" color="#fff" sx={{ fontSize: '16px' }}>
                    {item.name}
                  </Typography>
                </Box>
                {item.zaehler != null && (
                  // Zähler-Pille (bisher nur Social Media): gefüllt = blau,
                  // leer = dezent — Muster der cowork-Kundenakte-NAV.
                  <Box
                    component="span"
                    sx={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      minWidth: 18,
                      textAlign: 'center',
                      color: '#fff',
                      background: item.zaehler ? '#2a5fa0' : 'rgba(255,255,255,0.12)',
                      borderRadius: '4px',
                      padding: '1px 7px'
                    }}>
                    {item.zaehler}
                  </Box>
                )}
              </Stack>
            </Link>
          ))}
        </Box>
      ))}
    </Stack>
  );
}

export default CustomerMenu;

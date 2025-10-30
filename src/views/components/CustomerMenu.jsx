import { Icon } from '@iconify/react';
import { Box, Stack, Typography } from '@mui/material';
import React from 'react';
import Link from 'next/link';

function CustomerMenu({ id }) {
  const menu = [
    {
      icon: 'flowbite:home-outline',
      name: 'Übersicht',
      badge: '',
      link: `/customers/${id}/overview`
    },
    {
      icon: 'mdi:contact-outline',
      name: 'Kontaktdaten',
      badge: '',
      link: `/customers/${id}/kontaktdaten`
    },
    {
      icon: 'la:address-card-solid',
      name: 'Adressen',
      badge: '',
      link: `/customers/${id}/adressen`
    },
    {
      icon: 'carbon:copy-file',
      name: 'Projects',
      badge: '',
      link: `/customers/${id}/projects`
    },
    {
      icon: 'maki:bank',
      name: 'Bankkonten / Bank API',
      badge: '',
      link: `/customers/${id}/bankkonten`
    },
    {
      icon: 'gg:details-more',
      name: 'Details',
      badge: '',
      link: `/customers/${id}/details`
    },
    {
      icon: 'carbon:copy-file',
      name: 'Verträge',
      badge: '',
      link: `/customers/${id}/vertrage`
    },
    {
      icon: 'bxs:offer',
      name: 'Angebote',
      badge: '',
      link: `/customers/${id}/angebote`
    },
    {
      icon: 'raphael:chat',
      name: 'Anfragen',
      badge: '',
      link: `/customers/${id}/anfragen`
    },

    {
      icon: 'gravity-ui:face-robot',
      name: 'Robosave PrivatKredit',
      badge: '',
      link: `/customers/${id}/robosave-privatkredit`
    },
    {
      icon: 'tabler:puzzle',
      name: 'Integrationen',
      badge: '',
      link: `/customers/${id}/integrationen`
    },
    {
      icon: 'lucide:edit',
      name: 'Vertragsdatenänderungen',
      badge: '',
      link: `/customers/${id}/vertragsdatenanderungen`
    },
    {
      icon: 'mdi:file-cancel-outline',
      name: 'Benachrichtigungen',
      badge: '',
      link: `/customers/${id}/benachrichtigungen`
    },
    {
      icon: 'mdi:sign',
      name: 'E-Signaturen',
      badge: '',
      link: `/customers/${id}/e-signaturen`
    },
    {
      icon: 'uil:compress-alt',
      name: 'Kundenzusammenführung',
      badge: '',
      link: `/customers/${id}/kundenzusammenfuhrung`
    }
  ];
  return (
    <Stack
      direction="column"
      pt={3}
      pb={3}
      sx={{ backgroundColor: 'primary.dark', borderRadius: '4px' }}>
      {menu.map((item) => (
        <Link href={item.link} key={`menu_${item?.name}`}>
          <Stack
            direction="row"
            gap={2}
            sx={(theme) => ({
              '&:hover': { backgroundColor: theme.palette.primary.light },
              padding: '10px 1rem'
            })}>
            <Box>
              <Icon icon={item.icon} color="#fff" width={25} />
            </Box>
            <Box>
              <Typography as="p" color="#fff" sx={{ fontSize: '18px' }}>
                {item.name}
              </Typography>
            </Box>
          </Stack>
        </Link>
      ))}
    </Stack>
  );
}

export default CustomerMenu;

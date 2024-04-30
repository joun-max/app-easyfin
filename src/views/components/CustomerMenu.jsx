import { Icon } from '@iconify/react';
import { Box, Stack, Typography } from '@mui/material';
import React from 'react';
import Link from 'next/link';

function CustomerMenu({id}) {
  const menu = [
    {
      icon: 'flowbite:home-outline',
      name: 'Übersicht',
      badge: '',
      link: `/dashboard/customers/${id}/overview`
    },
    {
      icon: 'mdi:contact-outline',
      name: 'Kontaktdaten',
      badge: '',
      link: `/dashboard/customers/${id}/kontaktdaten`
    },
    {
      icon: 'la:address-card-solid',
      name: 'Adressen',
      badge: '',
      link: `/dashboard/customers/${id}/adressen`
    },
    {
      icon: 'carbon:copy-file',
      name: 'Projects',
      badge: '',
      link: `/dashboard/customers/${id}/projects`
    },
    {
      icon: 'maki:bank',
      name: 'Bankkonten / Bank API',
      badge: '',
      link: `/dashboard/customers/${id}/bankkonten`
    },
    {
      icon: 'gg:details-more',
      name: 'Details',
      badge: '',
      link: `/dashboard/customers/${id}/details`
    },
    {
      icon: 'carbon:copy-file',
      name: 'Verträge',
      badge: '',
      link: `/dashboard/customers/${id}/vertrage`
    },
    {
      icon: 'bxs:offer',
      name: 'Angebote',
      badge: '',
      link: `/dashboard/customers/${id}/angebote`
    },
    {
      icon: 'raphael:chat',
      name: 'Anfragen',
      badge: '',
      link: `/dashboard/customers/${id}/anfragen`
    },
    
    {
      icon: 'gravity-ui:face-robot',
      name: 'Robosave PrivatKredit',
      badge: '',
      link: `/dashboard/customers/${id}/robosave-privatkredit`
    },
    {
      icon: 'tabler:puzzle',
      name: 'Integrationen',
      badge: '',
      link: `/dashboard/customers/${id}/integrationen`
    },
    {
      icon: 'lucide:edit',
      name: 'Vertragsdatenänderungen',
      badge: '',
      link: `/dashboard/customers/${id}/vertragsdatenanderungen`
    },
    {
      icon: 'mdi:file-cancel-outline',
      name: 'Benachrichtigungen',
      badge: '',
      link: `/dashboard/customers/${id}/benachrichtigungen`
    },
    {
      icon: 'mdi:sign',
      name: 'E-Signaturen',
      badge: '',
      link: `/dashboard/customers/${id}/e-signaturen`
    },
    {
      icon: 'uil:compress-alt',
      name: 'Kundenzusammenführung',
      badge: '',
      link: `/dashboard/customers/${id}/kundenzusammenfuhrung`
    },
  ];
  return (
    <Stack
      direction="column"
      pt={3}
      pb={3}
      sx={{ backgroundColor: 'primary.dark', borderRadius: '4px' }}
      >
      {menu.map((item) => (
        <Link href={item.link}>
          <Stack direction="row" gap={2} sx={(theme)=>({"&:hover":{backgroundColor:theme.palette.primary.light},padding:"10px 1rem"})} >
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

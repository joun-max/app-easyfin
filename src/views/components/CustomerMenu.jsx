import { Icon } from '@iconify/react';
import { Box, Stack, Typography } from '@mui/material';
import React from 'react';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';

function CustomerMenu({ id }) {
  const menu = [
    {
      icon: 'flowbite:home-outline',
      name: <Translations text="MENU.OVERVIEW" />,
      badge: '',
      link: `/customers/${id}/overview`
    },
    {
      icon: 'mdi:contact-outline',
      name: <Translations text="MENU.CONTACT_DATA" />,
      badge: '',
      link: `/customers/${id}/kontaktdaten`
    },
    {
      icon: 'la:address-card-solid',
      name: <Translations text="MENU.ADDRESSES" />,
      badge: '',
      link: `/customers/${id}/adressen`
    },
    {
      icon: 'carbon:copy-file',
      name: <Translations text="MENU.PROJECTS" />,
      badge: '',
      link: `/customers/${id}/projects`
    },
    {
      icon: 'maki:bank',
      name: <Translations text="MENU.BANK_ACCOUNTS" />,
      badge: '',
      link: `/customers/${id}/bankkonten`
    },
    {
      icon: 'gg:details-more',
      name: <Translations text="MENU.DETAILS" />,
      badge: '',
      link: `/customers/${id}/details`
    },
    {
      icon: 'carbon:copy-file',
      name: <Translations text="MENU.CONTRACTS" />,
      badge: '',
      link: `/customers/${id}/vertrage`
    },
    {
      icon: 'bxs:offer',
      name: <Translations text="MENU.OFFERS" />,
      badge: '',
      link: `/customers/${id}/angebote`
    },
    {
      icon: 'raphael:chat',
      name: <Translations text="MENU.REQUESTS" />,
      badge: '',
      link: `/customers/${id}/anfragen`
    },

    {
      icon: 'gravity-ui:face-robot',
      name: <Translations text="MENU.ROBOSAVE_PRIVATE_LOAN" />,
      badge: '',
      link: `/customers/${id}/robosave-privatkredit`
    },
    {
      icon: 'tabler:puzzle',
      name: <Translations text="MENU.INTEGRATIONS" />,
      badge: '',
      link: `/customers/${id}/integrationen`
    },
    {
      icon: 'lucide:edit',
      name: <Translations text="MENU.CONTRACT_DATA_CHANGES" />,
      badge: '',
      link: `/customers/${id}/vertragsdatenanderungen`
    },
    {
      icon: 'mdi:file-cancel-outline',
      name: <Translations text="MENU.NOTIFICATIONS" />,
      badge: '',
      link: `/customers/${id}/benachrichtigungen`
    },
    {
      icon: 'mdi:sign',
      name: <Translations text="MENU.E_SIGNATURES" />,
      badge: '',
      link: `/customers/${id}/e-signaturen`
    },
    {
      icon: 'uil:compress-alt',
      name: <Translations text="MENU.CUSTOMER_MERGE" />,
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

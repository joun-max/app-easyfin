import { FormatNumber } from '@/utils/Formator';
import { Icon } from '@iconify/react';
import { Stack, Box, Typography, Button } from '@mui/material';
import Image from 'next/image';
import React from 'react';

const OfferBlock = ({ offer, key, index }) => {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      gap={2}
      key={`${offer?.bausparAngebote?.['0']?.id}`}
      sx={{
        border: '1px solid #E0E0E0',
        borderRadius: '2px',
        padding: '16px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
        width: '100%',
        marginBottom: '16px'
      }}>
      <Box sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" gap={2}>
          <Box>
            <Stack direction="column" justifyContent={'space-between'} gap={4}>
              <Box>
                <Typography as="p" variant="label2">
                  {index + 1}. {offer?.bausparAngebote?.['0']?.bausparkasse?.name}
                </Typography>
              </Box>
              <Box>
                <Image
                  src={offer?.bausparAngebote?.['0']?.bausparkasse?._links?.logo?.href}
                  width={60}
                  height={60}
                  //   sx={{ width: '100%', height: 'auto' }}
                  alt={`${offer?.bausparAngebote?.['0']?.bausparkasse?.name}`}
                />
              </Box>
              {/* <Box>3</Box> */}
            </Stack>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Stack direction="column" justifyContent={'space-between'} gap={2}>
              <Stack direction="row" gap={2} alignItems="center">
                <Box>
                  <Icon icon="icon-park-outline:check-one" width="20" height="20" color="green" />
                </Box>
                <Box>
                  <Typography as="p" variant="label3">
                    {offer?.bausparAngebote?.['0']?.text1}
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" gap={2} alignItems="center">
                <Box>
                  <Icon icon="iconamoon:clock" width="20" height="20" />
                </Box>
                <Box>
                  <Typography as="p" variant="label3">
                    {offer?.bausparAngebote?.['0']?.text2}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </Box>
          <Box>
            <Icon icon="lucide:heart" width="25" height="25" />
          </Box>
        </Stack>
      </Box>
      <Box
        sx={{
          borderLeft: '1px solid #E0E0E0',
          paddingLeft: '16px',
          paddingRight: '16px',
          borderRight: '1px solid #E0E0E0',
          flex: 0.3
        }}>
        <Typography as="p" variant="label3" mb={3} textAlign={'end'}>
          geb. Sollzins p.a. ab
        </Typography>
        <Typography as="h3" variant="h3" textAlign={'end'}>
          {FormatNumber(offer?.sollZins)} %
        </Typography>
      </Box>
      <Box sx={{ flex: 0.3 }}>
        <Stack direction="column" justifyContent={'space-between'} gap={8} alignItems={'end'}>
          <Box>
            <Typography as="p" variant="label3" mb={3} textAlign={'end'}>
              monatl. Rate ab
            </Typography>
            <Typography as="h3" variant="h3" textAlign={'end'}>
              {FormatNumber(offer?.rateMonatlich)} €
            </Typography>
          </Box>
          <Box>
            <Box sx={{ width: 'fit-content' }}>
              <Stack
                direction="row"
                alignItems={'center'}
                gap={1}
                sx={{ border: '1px solid #E0E0E0', padding: '4px 8px', borderRadius: '4px' }}>
                <Typography variant="label4">Baufischutz</Typography>
                <Icon icon="cuida:info-outline" width="18" height="18" />
              </Stack>
            </Box>
          </Box>
          <Box>
            <Button variant="contained" fullWidth>
              weitere Details
            </Button>
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
};

export default OfferBlock;

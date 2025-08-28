import configs from '@/configs/config';
import { getTitle } from '@/utils/hepler';
import { Box, Stack, Typography, Tooltip } from '@mui/material';
import Image from 'next/image';
import React from 'react';

function FinanceDetailsTab({ offer }) {
  return (
    <>
      {offer?.darlehen.map((loan, index) => {
        return (
          <Box mb={5}>
            <Box mb={2} sx={{ borderBottom: '1px solid #ddd' }}>
              <Stack
                direction={'row'}
                alignItems={'center'}
                gap={2}
                data-productProviderId={loan?.produktAnbieter?.produktAnbieterId}>
                <Box flexShrink={0}>
                  <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                    <Image
                      src={loan?.produktAnbieter?._links?.logo?.href}
                      width={40}
                      height={40}
                      //   sx={{ width: '100%', height: 'auto' }}
                      alt={`${loan?.produktAnbieter?.produktAnbieterId}`}
                    />
                  </Box>
                </Box>
                <Box>
                  <Tooltip placement="top" title={loan?.produktAnbieter?.name}>
                    <Typography as="h5" variant="h6">
                      {getTitle(loan?.typ)}
                    </Typography>
                  </Tooltip>
                </Box>
              </Stack>
            </Box>
            <Box>
              <Stack direction="column" alignItems="start" flexWrap={'wrap'} gap={2}>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Soll / Effektiv
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.sollZins}% / {loan?.effektivZins}%
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Monatliche Rate
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.rateMonatlich} {configs.currency}
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Provision
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.provisionKundenbetreuerRelativ} %
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Darlehenssumme
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.darlehensBetrag} {configs.currency}
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Zinsbindung
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.zinsBindung?.jahre} jahre
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Anf. Tilgung
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.tilgung?.anfaenglicheTilgung} % (ausgesetzt){' '}
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      Sondertilgung
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.tilgung?.sonderTilgungJaehrlich} %
                    </Typography>
                  </Stack>
                </Box>
                <Box>
                  <Stack direction={'row'} gap={1}>
                    <Typography as="p" variant="label4" sx={{ minWidth: '200px' }}>
                      BZ frei
                    </Typography>
                    <Typography as="p" variant="label3">
                      {loan?.bereitstellung?.bereitstellungsZinsfreieZeitInMonaten} Monate
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </Box>
          </Box>
        );
      })}
    </>
  );
}

export default FinanceDetailsTab;

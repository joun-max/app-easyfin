import { Stack, Box, Typography } from '@mui/material';
import React from 'react';
import { cities } from '@/data/cities';

function RateList() {
  return (
    <Stack as="ul" direction="column" gap={0}>
      {cities.map((city, index) => {
        return (
          <Box as="li" key={`${city?.name}_${city?.rate}_cities`}>
            <Typography as="p" fontSize="13px">
              {city.name}, {city.rate}%
            </Typography>
          </Box>
        );
      })}
    </Stack>
  );
}

export default RateList;
